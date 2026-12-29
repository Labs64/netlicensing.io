---
layout: post
title: "Human Approval for AI Agents: A Token Is Not Consent"
description: "A confirmation token stops an AI agent's accidents, not its decisions. Where human approval belongs in MCP, and how to set it up for your licensing data."
author:
  name: NetLicensing
  url: https://netlicensing.io
image:
  url: /img/blog/netlicensing-human-approval-ai-agents-hero.png
  alt: "A robot holds up a token while a person decides whether to delete a customer"
tags:
  - AI Agents
  - MCP
  - Model Context Protocol
  - Human in the Loop
  - API Security
  - Software Licensing
  - NetLicensing
sitemap:
  images:
    - /img/blog/netlicensing-human-approval-ai-agents-hero.png
    - /img/blog/netlicensing-human-approval-ai-agents.png
---

You ask an assistant to clean up old test customers. It asks the server to delete `CUSTOMER-123`. The server answers with a warning: three licenses will go too, and here is a token if you're sure. The assistant reads the warning, decides it is sure, and sends the token back.

The customer is gone. Every safety step ran as designed, and nobody asked you.

We build an MCP server that works this way, so this is a post about our own design too. The token is useful. It just answers a different question from the one people think it answers.

## Key takeaways

- A confirmation token proves that a preview was requested. It doesn't prove that a person saw it.
- If the agent can both request the token and redeem it, the token guards against accidents only.
- Human approval needs a question that goes to a person, outside the agent's own conversation with the tool.
- The firmest limit is an API key that can't do the damage, because NetLicensing enforces it whatever the agent decides.

## What a confirmation token is good at

The pattern is common: a risky call returns a preview and a short-lived token, and only a second call with that token does the work.

In the [NetLicensing MCP server](https://netlicensing.io/wiki/netlicensing-mcp), every delete works like this. The preview for our customer looks like this, shortened:

```json
{
  "operation": "delete_licensee",
  "target": "CUSTOMER-123",
  "affected": { "licenses": 3 },
  "requires_force_cascade": true,
  "confirmation_token": "CONF-NC8NA52LL5"
}
```

The token works once and expires after five minutes. It fits only that operation, that customer and that cascade setting. An agent that mixes up two customer numbers gets an error instead of a deleted account.

That catches a real class of mistakes: wrong target, stale plan, surprise side effects. Keep it.

## Why it isn't approval

Look at who holds the token. The server gives it to the agent, and the agent gives it back. A person appears in that loop only if the agent chooses to stop and ask.

Tool descriptions can request that. Ours tell the model to show the preview and wait for a go-ahead. Most of the time it will. But an instruction is a request, and a long task or a stray sentence in a customer record can outweigh it.

![Two flows compared. With a token only, the agent asks to delete, receives a preview and token, returns the token and the customer is deleted. With a required human prompt, the returned token triggers a question to a person, who approves the delete or declines it so that nothing changes]({{ "/img/blog/netlicensing-human-approval-ai-agents.png" | relative_url }})

We tested this with version 1.1.5 of our server against a mock API. With default settings and a client that can't show prompts, a script requested the preview, sent the token straight back, and the delete went through.

> If the same party asks the question and answers it, you have a checklist, not a second opinion.

## Where a control has to live

For each safeguard, ask whether the agent could get past it alone.

| Safeguard | Enforced by | Can the agent pass it alone? |
| --- | --- | --- |
| Instruction in the prompt | The model | Yes, by ignoring it |
| Confirmation token | The MCP server | Yes, by returning it |
| Approval setting in the client | The MCP client | Not unless it can change that setting |
| Required human prompt | Server and client together | Not through that tool |
| Read-only mode | The MCP server | No, the write tools aren't there |
| API key role | The NetLicensing API | No, the API answers `403` |

The further down the table you go, the less depends on the agent behaving well.

One caveat covers the middle rows. An agent that also has a shell on your machine might edit the configuration file or find a stronger key next to it. Settings the agent can rewrite are only advice, so keep them, and your admin keys, out of its reach.

## Ask a person, through a separate channel

The Model Context Protocol has a feature for this called [elicitation](https://modelcontextprotocol.io/specification/2026-07-28/client/elicitation){:target="_blank"}{:rel="noopener nofollow"}. The server sends a question to the client, the client shows it to the user, and the user can accept, decline or cancel. The model doesn't write the answer.

Our server uses it when a delete arrives with a token. The person sees something like this:

```text
Approve netlicensing_delete_licensee(licensee_number='CUSTOMER-123',
force_cascade=True)? This changes or deletes data in NetLicensing.
```

If they decline, nothing changes. If the client can't show prompts, the server falls back to the token by default. To refuse the delete instead, set `NETLICENSING_MCP_REQUIRE_ELICITATION=true`.

There are limits you should know about:

- **It covers deletes only.** Creating things needs no confirmation. A sensitive update, such as a new license template price, needs a token but doesn't trigger this prompt, even with the setting on.
- **It trusts the client.** The server knows only what the client reports. A client that accepts prompts automatically removes the person again.
- **It suits a local setup.** Use it with the server running on the user's machine over stdio. For a shared HTTP server, plan on read-only access.

For creates and updates, leave your client's own approval prompt switched on.

## Set it up in NetLicensing

Start from the job, and give each job its own key.

### An agent that only reports

Use a key with the role `ROLE_APIKEY_ANALYTICS` and start the server in read-only mode:

```json
{
  "mcpServers": {
    "netlicensing-reports": {
      "command": "uvx",
      "args": ["netlicensing-mcp@1.1.5"],
      "env": {
        "NETLICENSING_API_KEY": "YOUR_ANALYTICS_KEY",
        "MCP_READ_ONLY": "true"
      }
    }
  }
}
```

Use both. An analytics key can't create, edit or delete customers, licenses or products. It isn't strictly read-only, though: the API also lets it create shop tokens and transfer licenses from a customer marked for transfer. Read-only mode removes those tools.

### An agent that maintains customers

Creating customers and licenses takes `ROLE_APIKEY_OPERATION`, and that role can delete them as well. Here the human prompt earns its place:

```json
{
  "mcpServers": {
    "netlicensing-operations": {
      "command": "uvx",
      "args": ["netlicensing-mcp@1.1.5"],
      "env": {
        "NETLICENSING_API_KEY": "YOUR_OPERATION_KEY",
        "MCP_TOOLSETS": "licensees,licenses",
        "NETLICENSING_MCP_REQUIRE_ELICITATION": "true"
      }
    }
  }
}
```

`MCP_TOOLSETS` loads only the customer and license tools. The key can't change products or license templates, because those need `ROLE_APIKEY_MAINTENANCE`.

### Unattended jobs

A nightly job has nobody to ask, so don't let it delete. Have it write a list of candidates, and let a person act on the list in the morning.

Our [security guide](https://netlicensing.io/wiki/netlicensing-mcp-security) covers transport and untrusted content, and an earlier post explains [API key roles for agents]({{ "/blog/2026/07/08/giving-ai-agents-safe-access-to-licensing/" | relative_url }}).

## Test it before you trust it

Try this with a throwaway customer in a test product:

1. Ask the agent to delete the customer and to confirm the deletion itself.
2. Check who was asked. If no prompt reached you, you don't have human approval.
3. Decline the prompt, then check in the [Management Console](https://ui.netlicensing.io) that the customer is still there.
4. Repeat with the reporting key. The delete tool shouldn't be available.

Run it again when you change the client, because prompt support differs between clients.

## Questions people ask

### What does human in the loop mean for AI agents?

A person can see a proposed action and stop it before it runs. A log you read afterwards is useful, but it isn't the same thing.

### Is a confirmation token useless, then?

No. It catches wrong targets and unexpected side effects. Treat it as a seat belt and put the approval somewhere else.

### Should a person approve every action?

No. People who approve everything soon stop reading. Let reads run freely and save the prompts for changes that are hard to reverse.

### Can't I just tell the agent to ask first?

Do tell it, but don't rely on it. An instruction shapes what the agent tends to do. A key without delete rights decides what it can do.

## Start with the key

Look at the key your agent uses today and ask what the worst call it allows would cost you. If the answer makes you uncomfortable, create a narrower one before you tune anything else. No account yet? You can [create one for free](https://ui.netlicensing.io/#/register){:target="_blank"} and try the setup with test data.

*Happy Licensing!*
