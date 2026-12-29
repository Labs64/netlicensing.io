---
layout: post
title: "What an AI Agent Should Never Decide in Software Licensing"
description: "Let AI agents explain licenses, not grant them. Where to draw the line, what to record, and a small Python example that replays an entitlement decision."
author:
  name: NetLicensing
  url: https://netlicensing.io
image:
  url: /img/blog/netlicensing-ai-agent-decisions-hero.png
  alt: "A gavel strikes a rule book while an AI agent asks why"
tags:
  - AI Agents
  - Entitlement Management
  - License Validation
  - Auditability
  - Software Licensing
  - NetLicensing
sitemap:
  images:
    - /img/blog/netlicensing-ai-agent-decisions-hero.png
    - /img/blog/netlicensing-ai-agent-decisions.png
---

"Why was I blocked on the 4th of March?"

It is a fair question. A customer hit a limit, lost an afternoon and wants to know why. If a rule made that decision, you look up the numbers and answer in a minute. If a language model made it, you can ask the model again, and it may give you a different answer from the one it gave in March.

That difference is a good place to draw the line between what an agent may do in licensing and what it may not.

## Key takeaways

- If you may have to explain a decision months later, let code make it.
- Agents are good at the work around the decision: explaining, summarizing, preparing a change.
- Store the validation result you acted on. A new check tells you about today, not about March.
- Record the version of your own rules next to every decision.

## One test: could you replay it?

Take any decision and imagine running it again next year with the same input. If the answer has to be the same, it belongs in ordinary code.

Entitlements pass that test every time. "Does this customer have the export module?" has one correct answer. So do "is the quota used up?" and "when does the subscription end?".

A model works differently. Its answer can shift with the wording of the question, the rest of the conversation or a model update you didn't schedule. That is fine for a summary. For a refusal that a customer will dispute, it is a problem.

The security community reaches the same conclusion from another direction. OWASP's 2026 guidance on [excessive agency](https://genai.owasp.org/llm2026/llm032026-excessive-agency/){:target="_blank"}{:rel="noopener nofollow"} says to "implement authorization in logic rather than relying on an LLM to decide if an action is allowed or not".

## Who does what

| Task | Agent | Code or a person |
| --- | --- | --- |
| Is this customer licensed? | Explains the result | The license check decides |
| Is the quota used up? | Warns early | Code compares two numbers |
| Which plan fits? | Suggests one | The customer chooses |
| Discount or refund | Prepares the case | A person approves |
| Delete a customer | Lists candidates | A person approves |
| "Why was I blocked?" | Writes the reply | The stored record supplies the facts |

The left column is real work, and most support teams would be glad to hand it over. The agent just never becomes the reason why somebody has access.

![The agent asks and explains. The license check and your own rule decide, and every decision is written to a record that the agent reads when it explains]({{ "/img/blog/netlicensing-ai-agent-decisions.png" | relative_url }})

## How this looks with NetLicensing

In NetLicensing, the validation evaluates a customer's licenses with the rules of the [licensing model](https://netlicensing.io/wiki/licensing-models) you configured. Your application asks and gets a result for each product module. No language model is involved in that answer.

Agents can still take part. The [NetLicensing MCP server](https://netlicensing.io/wiki/netlicensing-mcp) has a read-only tool, `netlicensing_explain_validation`, that runs a trial validation and returns the result in plain language. The agent can use it to answer "why doesn't my export button work?" and can't change anything with it.

Agents that write need more care. We covered that in [human approval for AI agents]({{ "/blog/2027/02/17/human-approval-ai-agents-mcp-confirmation-token/" | relative_url }}).

> Let the agent tell the story. Let the record supply the facts.

## Keep the evidence

A validation always reflects the licenses as they are now. If a customer upgraded in April, checking again in May won't show you what was true in March. So keep three things whenever a decision matters:

1. the validation result you received,
2. the request, such as the module and the amount,
3. the version of your own rules.

With those you can replay the decision. The following example does it with the Python standard library. Save it as `replay.py`:

```python
import hashlib
import json

RULES = "2027-05"


def decide(validation, request):
    """The rule. Same input, same answer: no clock, no network, no model."""
    module = validation.get(request["module"])
    if module is None:
        return "deny", "MODULE_NOT_LICENSED"
    if not module["valid"]:
        return "deny", "LICENSE_NOT_VALID"
    if "quota" in module and request["used"] + request["wanted"] > module["quota"]:
        return "deny", "QUOTA_EXCEEDED"
    return "allow", "LICENSED"


def fingerprint(record):
    body = {k: record[k] for k in ("rules", "validation", "request", "decision", "reason")}
    return hashlib.sha256(json.dumps(body, sort_keys=True).encode()).hexdigest()[:12]


def record(validation, request):
    decision, reason = decide(validation, request)
    entry = {"rules": RULES, "validation": validation, "request": request,
             "decision": decision, "reason": reason}
    return entry | {"fingerprint": fingerprint(entry)}


def replay(entry):
    if entry["rules"] != RULES:
        return "load rules " + entry["rules"] + " first"
    if fingerprint(entry) != entry["fingerprint"]:
        return "record was changed"
    same = decide(entry["validation"], entry["request"]) == (entry["decision"], entry["reason"])
    return "same answer" if same else "different answer"


if __name__ == "__main__":
    validation = {"M-PROJECTS": {"valid": True, "quota": 10}}
    entry = record(validation, {"customer": "CUSTOMER-123", "module": "M-PROJECTS", "used": 9, "wanted": 2})
    stored = json.dumps(entry)                      # what you keep in your log
    print(entry["decision"], entry["reason"])
    print("replay:", replay(json.loads(stored)))
    edited = json.loads(stored)
    edited["validation"]["M-PROJECTS"]["quota"] = 20
    print("after an edit:", replay(edited))
```

Run `python3 replay.py`:

```text
deny QUOTA_EXCEEDED
replay: same answer
after an edit: record was changed
```

The customer had used 9 of 10 projects and asked for two more, so the rule refused. Months later you can show exactly that, with the numbers from the day.

`decide` has no clock, no network and no model in it. That is what makes the replay work. If you need the current time, pass it in as part of the request, so that it ends up in the record.

A word about the fingerprint. It catches accidental edits, such as a careless database script. It doesn't stop someone who can also recompute it. If you need proof against that, sign the records or keep them in storage that the application can't rewrite.

In a real integration, the `validation` dictionary comes from the validation response: the module number, whether it is valid and, with the [Quota](https://netlicensing.io/wiki/quota) model, the limit. NetLicensing returns the limit, and your application counts the usage.

## Where the line gets blurry

Some cases are less tidy.

**Fraud signals.** A model may notice that one license is suddenly active in five countries. Let it raise a flag. Blocking the customer should take a written rule or a person, because you'll have to justify it.

**Goodwill.** A support agent who gives a customer three extra days is doing something sensible that no rule covers. If you want your AI assistant to do that too, write the rule first: who qualifies, how many days, how often. Then the assistant applies a policy and doesn't invent one.

**Price quotes.** An assistant that improvises a discount in a chat has made a promise on your behalf. Have it read prices from your price list and send anything unusual to sales.

## Questions people ask

### Can AI manage software licenses?

It can do much of the work around them: finding customers, explaining results, preparing changes. The decision to grant or refuse access should stay with rules you can repeat.

### Isn't a low temperature setting enough to make a model repeatable?

It reduces variation. It doesn't give you a rule you can read, and a changed prompt or a new model version can still change the answer.

### How long should I keep decision records?

As long as customers can dispute them, and no longer than you need. Keep a customer number instead of a name, and set a deletion date.

### Does this slow the application down?

Hardly. The rule is a few comparisons, and you can reuse a validation result until its `ttl`.

## Try the question on your own system

Pick one customer who was refused something last month. Try to say why, using only what you stored. If you can't, start with the record; the agent can wait. A [free NetLicensing account](https://ui.netlicensing.io/#/register){:target="_blank"} is enough to see what a validation returns and decide what to keep.

*Happy Licensing!*
