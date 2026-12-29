---
layout: post
title: "License Check Failed? Valid, Invalid and Unknown Are Three Answers"
description: "A timeout is not a missing license. How to separate valid, invalid and unknown in your license check, with a grace policy and Python code you can run."
author:
  name: NetLicensing
  url: https://netlicensing.io
image:
  url: /img/blog/netlicensing-license-check-unknown-hero.png
  alt: "Three doors for a license check: open for valid, closed for invalid, half open for unknown"
tags:
  - License Validation
  - Error Handling
  - Offline Licensing
  - Python
  - Software Licensing
  - NetLicensing
sitemap:
  images:
    - /img/blog/netlicensing-license-check-unknown-hero.png
    - /img/blog/netlicensing-license-check-unknown.png
---

It is Monday morning and a customer can't open your application. The message says "No valid license". Their license is fine. A firewall change over the weekend blocked one outgoing address, your check timed out, and somewhere in your code a timeout became a "no".

The opposite bug is quieter. The check fails, the code shrugs and lets everyone in. Nobody complains about that one, so it can stay for years.

Both come from the same line: a function that returns `true` or `false` when the honest answer is sometimes "I don't know".

## Key takeaways

- A license check has three outcomes: valid, invalid and unknown.
- Only an answer from the license service may be valid or invalid. Everything else is unknown.
- Unknown needs a policy you chose in advance: use the cached result, then a grace period, then limited mode.
- A rejected API key is your problem. Don't show it to customers as a license problem.

## What each response tells you

This is how the outcomes map when you call NetLicensing:

| What you get back | Outcome | What to do |
| --- | --- | --- |
| `valid` is true | Valid | Open the feature, cache the result |
| `valid` is false | Invalid | Explain why, offer a renewal |
| Customer doesn't exist | Invalid | Check the customer number |
| `401` or `403` | Unknown | Alert your own team |
| `429` or `503` | Unknown | Retry later, use the cache |
| Timeout, no network | Unknown | Use the cache |

Two rows deserve a second look.

An unknown customer number comes back as HTTP `400` with the error `NotFoundException`. It looks like a technical error and it is a real answer: there is no such customer.

A `401` looks like a refusal and tells you nothing about the customer. The [API answers 401](https://netlicensing.io/wiki/security) when *your* credentials are wrong. If somebody rotates the key and forgets one server, every customer on that server would suddenly be "unlicensed".

## Check in one place, decide in another

It helps to split the work. One function finds out what is true. A second one decides what to do about it.

![A license check leads to three outcomes. Valid opens the feature and invalid offers a renewal. Unknown goes to your policy: cached result, grace period, then limited mode]({{ "/img/blog/netlicensing-license-check-unknown.png" | relative_url }})

The example uses the [NetLicensing Python client](https://github.com/Labs64/NetLicensingClient-python) and needs Python 3.12 or newer. You don't need an account: it feeds the real client six prepared responses, so you can watch every branch.

```bash
python3 -m venv .venv
.venv/bin/pip install netlicensing-client==1.1.1
```

Save this as `entitlement.py`:

```python
from datetime import datetime, timedelta, timezone

import httpx
from netlicensing import NetLicensingClient, exceptions as nl

VALID, INVALID, UNKNOWN = "valid", "invalid", "unknown"
RETRY = {408, 425, 429, 500, 502, 503, 504}


def check(client, customer, module):
    """Return (outcome, reason). Only a real answer may be valid or invalid."""
    try:
        result = client.validate(customer).by_product_module(module)
    except nl.NetLicensingNotFoundError:
        return INVALID, "no such customer"
    except nl.NetLicensingAuthError:
        return UNKNOWN, "our API key was refused: alert us, not the customer"
    except nl.NetLicensingHTTPError as error:
        kind = "try later" if error.status_code in RETRY else "check the request"
        return UNKNOWN, f"HTTP {error.status_code}: {kind}"
    except nl.NetLicensingError as error:
        return UNKNOWN, type(error).__name__
    if result is None or result.valid is None:
        return UNKNOWN, "the answer does not cover this module"
    return (VALID, "licensed") if result.valid else (INVALID, "not licensed")


def allow(outcome, last_valid_until, now, grace=timedelta(days=3)):
    """Turn an outcome into access. `last_valid_until` is the ttl of the last valid result."""
    if outcome != UNKNOWN:
        return outcome == VALID, "answered"
    if last_valid_until is None:
        return False, "never validated: ask the user to go online"
    if now <= last_valid_until:
        return True, "using the cached result"
    if now <= last_valid_until + grace:
        return True, "grace period: warn the user"
    return False, "grace period over: read-only mode"


def answer(status, valid=None, error=None):
    """Build one API response in the documented shape."""
    items, infos = [], []
    if valid is not None:
        items = [{"type": "ProductModuleValidation", "property": [
            {"name": "productModuleNumber", "value": "M-APP"},
            {"name": "valid", "value": valid}]}]
    if error:
        infos = [{"id": error, "type": "ERROR", "value": error}]
    body = {"ttl": "2027-02-03T12:00:00Z", "items": {"item": items}, "infos": {"info": infos}}
    return lambda request: httpx.Response(status, json=body)


def offline(request):
    raise httpx.ConnectError("no route to host", request=request)


if __name__ == "__main__":
    now = datetime(2027, 2, 4, tzinfo=timezone.utc)
    ttl = datetime(2027, 2, 3, 12, tzinfo=timezone.utc)
    cases = {
        "valid license": answer(200, valid="true"),
        "expired license": answer(200, valid="false"),
        "unknown customer": answer(400, error="NotFoundException"),
        "bad API key": answer(401, error="Unauthorized"),
        "service busy": answer(503),
        "no network": offline,
    }
    for name, handler in cases.items():
        with NetLicensingClient(api_key="test", retries=0, transport=httpx.MockTransport(handler)) as client:
            outcome, reason = check(client, "CUSTOMER-123", "M-APP")
        allowed, why = allow(outcome, ttl, now)
        print(f"{name:17} {outcome:8} {'open' if allowed else 'closed':7} {reason if why == 'answered' else reason + '; ' + why}")
```

Run it with `.venv/bin/python entitlement.py`:

```text
valid license     valid    open    licensed
expired license   invalid  closed  not licensed
unknown customer  invalid  closed  no such customer
bad API key       unknown  open    our API key was refused: alert us, not the customer; grace period: warn the user
service busy      unknown  open    HTTP 503: try later; grace period: warn the user
no network        unknown  open    NetLicensingNetworkError; grace period: warn the user
```

The last three customers keep working, and nobody got a free license. Compare that with a plain `true` or `false`: the last three lines would have locked out paying customers.

To use it for real, create the client with your API key and without the `transport` argument, then pass your own customer and module numbers to `check`.

> "I couldn't find out" is a sentence your code should be able to say.

## Choose the policy before the outage

`allow` holds the business decision, and it is short enough to discuss with your product manager. Three things to settle:

**How long is the cached result good for?** Every validation response carries a [`ttl`](https://netlicensing.io/wiki/faq-offline-validation-ttl). You set the interval in the Management Console, from one minute to several days. A short one makes renewals and revocations show up sooner. A long one survives longer outages.

**How long is the grace period?** The three days in the example are ours, not a NetLicensing default. A desktop tool used on trains may want two weeks. A service that costs you money per call may want none.

**What happens after that?** Read-only mode is usually kinder than a locked door. People can still reach their data while they sort out the connection.

## Close the loophole

If unknown is friendlier than invalid, someone will try to turn one into the other by pulling the network cable. These four habits keep that in check:

1. When an invalid answer arrives, delete the cached valid result. Otherwise going offline brings the license back.
2. Store the cached response in its [signed form](https://netlicensing.io/wiki/signing-the-response) and check the signature when you load it.
3. Remember the latest time you have seen. If the clock [jumps backwards](https://netlicensing.io/wiki/faq-clock-tampering), ask for an online check.
4. Limit the grace period, and tell the user it is running.

For metered features the balance is different. If each call costs you money, reserving credits first and refusing on unknown is reasonable. Our [API licensing guide]({{ "/blog/2027/01/28/api-licensing-in-practice-keys-metering-entitlements/" | relative_url }}) shows that version.

## Tell people which one it is

The message matters as much as the logic. "Your license is invalid" sends a paying customer to your support queue, angry. Compare:

- **Invalid:** "Your license ended on 3 February. Renew it here."
- **Unknown:** "We couldn't reach the license service. You can keep working until 6 February."
- **Your own fault:** "Something is wrong on our side. We've been notified."

Count the three separately in your monitoring too. A rise in invalid is a sales topic. A rise in unknown is an incident, and you want to hear about it before Monday morning.

## Questions people ask

### Should software fail open or fail closed when the license server is down?

Neither, as a blanket rule. Use the last valid result while it lasts, then a limited grace period, then close. Metered or high-risk features can close sooner.

### Does NetLicensing have a second address?

Yes. If `go.netlicensing.io` doesn't resolve, send the same request to `netlicensing.labs64.com`. The [FAQ on outages](https://netlicensing.io/wiki/faq-service-unreachable) explains when that helps.

### How often should I validate?

At start-up and when a licensed feature opens, then reuse the result until its `ttl`. Checking on every function call only makes your application slower.

### What about customers who are never online?

A grace period is the wrong tool for them. Use signed offline validation files or the [NetLicensing Agent](https://netlicensing.io/wiki/netlicensing-agent), which is available with Select and Enterprise.

## Find the line in your code

Search your code for the place where the license check catches an exception. Read what it returns. If the answer is `true` or `false`, you have found your Monday morning. You can [create a free account](https://ui.netlicensing.io/#/register){:target="_blank"} and test the fix against a product of your own.

*Happy Licensing!*
