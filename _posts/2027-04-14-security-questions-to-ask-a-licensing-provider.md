---
layout: post
title: "Software Vendor Security: 10 Questions for a Licensing Provider"
description: "Ten security questions to ask before a licensing service goes into your product, how to check the answers yourself, and what NetLicensing answers today."
author:
  name: NetLicensing
  url: https://netlicensing.io
image:
  url: /img/blog/netlicensing-vendor-security-questions-hero.png
  alt: "Clipboard with security questions for a licensing provider, some answered and some still open"
tags:
  - Vendor Security
  - Security Questionnaire
  - Procurement
  - Cyber Resilience Act
  - Software Licensing
  - NetLicensing
sitemap:
  images:
    - /img/blog/netlicensing-vendor-security-questions-hero.png
    - /img/blog/netlicensing-vendor-security-questions.png
---

A licensing service sits in an awkward spot. It runs inside your product, it knows who your customers are, and on a bad day it can stop all of them from working. Many teams pick one after comparing features and prices, and meet the security questions later, when a large customer sends a questionnaire with 200 rows.

You can get most of the way with ten good questions. We'll ask them here and answer them for NetLicensing too, including the ones where the answer is "only on some plans" or "ask us".

## Key takeaways

- Ask what a stolen key can do, what happens in an outage and how you leave.
- Prefer answers you can test in a trial account to answers on a slide.
- Check which plan includes a security feature. "Available" and "included" are different words.
- EU reporting duties under the Cyber Resilience Act have applied since September 11, 2026.

## Why buyers should ask

In its [Secure by Demand guide](https://www.cisa.gov/resources-tools/resources/secure-demand-guide){:target="_blank"}{:rel="noopener nofollow"}, the US cybersecurity agency CISA lists questions that software customers can put to manufacturers, on topics such as sign-in, security logs, software components and vulnerability reporting. The idea is that vendors improve what customers ask about.

European rules add pressure. Under the [Cyber Resilience Act](https://digital-strategy.ec.europa.eu/en/policies/cra-reporting){:target="_blank"}{:rel="noopener nofollow"}, manufacturers of products with digital elements must report actively exploited vulnerabilities and severe incidents. An early warning is due within 24 hours of becoming aware. If your product is covered, you'll need fast answers from the services inside it. Whether it is covered is a question for your lawyer.

![A license check passes from your application through an API key to the licensing service and its data. The ten questions belong to four places: the key, the answer, the service and the way out]({{ "/img/blog/netlicensing-vendor-security-questions.png" | relative_url }})

## The key

**1. What can someone do with the key in our application?**
Anyone with your installer can look for it. A good answer names a role that can check licenses and not much else.

**2. Can we give each job its own key?**
A reporting script shouldn't be able to delete customers.

## The answer

**3. How do we know an answer is genuine?**
Encryption protects the connection. It doesn't help when a user redirects your application to a fake server on their own machine. For that, the response needs a signature your application can check.

**4. What happens when your service is down?**
Listen for something specific: how long a result stays usable, and who sets that.

## The service

**5. Which personal data do you need, and where is it?**
The best answer to the first half is "very little". The second half should name a country.

**6. How do your own users sign in?**
Ask about two-factor authentication and single sign-on, and what they cost.

**7. Which logs can we see?**
CISA's guide asks cloud providers to keep security logs available to customers for at least six months at no additional charge. Few vendors volunteer how close they are.

**8. How do you report vulnerabilities, and what is your software made of?**
Ask for the disclosure contact and for a software bill of materials (SBOM), the list of components inside the product.

## The way out

**9. How do we export our data and have it deleted?**
Ask for the steps. A promise is easy to give.

**10. What if you go out of business?**
Your product may outlive your supplier. Escrow and self-hosting are the usual answers.

> A vendor who says "not on that plan" has told you more than one who says "of course".

## Our answers

These come from our [Trust page]({{ "/trust/" | relative_url }}) and documentation. Check them again before you decide, because plans change.

| Question | NetLicensing today |
| --- | --- |
| 1. Key in the app | Licensee role: validate, transfer, create shop tokens |
| 2. Key per job | Five [roles](https://netlicensing.io/wiki/security), from Licensee to Admin |
| 3. Genuine answers | [Signed responses](https://netlicensing.io/wiki/signing-the-response), once you set them up |
| 4. Outage | Last result works until its `ttl`; you set the interval |
| 5. Data and place | A customer number is enough; AWS in Ireland |
| 6. Sign-in | Two-factor on offer; single sign-on with Enterprise |
| 7. Logs | Audit log of admin changes with Enterprise |
| 8. Vulnerabilities, SBOM | Advisories per public repository; SBOM: ask us |
| 9. Leaving | [Export](https://netlicensing.io/wiki/how-to-export-licensee-data) and [delete](https://netlicensing.io/wiki/how-to-delete-licensee-data) customers yourself |
| 10. Continuity | Escrow and self-hosting with Enterprise |

Some of these need a comment.

**Signing isn't automatic.** You create a key pair, attach the private key to an API key and verify responses in your application. The Java, C#, PHP, Python and Kotlin client libraries can do the checking. Until you set it up, you rely on the encrypted connection alone.

**Single sign-on and the audit log are Enterprise features.** Measured against CISA's questions, that is a weaker answer than including them in every plan. If you need them, put them on your list before you compare prices.

**The uptime commitment** is 99.5% a month and applies to Select and Enterprise.

## Test three answers yourself

A trial account and an hour will tell you more than a long call.

1. **Try to misuse the key.** Create a key with the Licensee role and use it to list your products. The API should answer `403`.
2. **Unplug the network.** Validate once, disconnect and restart your application. It should keep working for as long as you planned. If it doesn't, that is often a gap in the integration, and we wrote about [how to close it]({{ "/blog/2027/02/04/license-check-failed-valid-invalid-unknown/" | relative_url }}).
3. **Leave.** Export a test customer, delete it and look for what remains.

## Questions people ask

### What is a vendor security questionnaire?

A list of questions a buyer sends to find out how a supplier protects data and handles incidents. Ten questions you'll follow up on are worth more than 200 you'll file.

### Does the Cyber Resilience Act apply to a licensing service?

The Act covers products with digital elements that are made available in the EU. How it treats a particular cloud service depends on the case, so get legal advice. This article is general information.

### Can we sign a data processing agreement with NetLicensing?

Yes. Every vendor who asks gets one under Article 28 GDPR, free of charge. The [wiki explains how](https://netlicensing.io/wiki/data-processing-agreement-dpa).

### Who is responsible for our customers' data?

You are the controller and we process it on your instructions. That makes question 5 partly yours: send only what licensing needs.

## Send us your list

Copy the ten questions, add the three that keep you awake and send them to every provider you're considering. That includes us: the [contact form]({{ "/contact/" | relative_url }}) reaches people who will answer.

*Happy Licensing!*
