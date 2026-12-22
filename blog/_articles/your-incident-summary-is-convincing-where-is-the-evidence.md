---
title: "Your incident summary is convincing. Where is the evidence?"
description: "A bounded cloud investigation with CloudAI Templates: choose sources, review MCP access, and separate observations from a plausible story."
---

A service starts returning gateway timeouts. An assistant reads a few logs, notices a deployment, and produces a tidy explanation: the rollout increased database connection pressure.

That could be right. It could also combine logs from a different environment, a graph with the wrong time window, and a deployment that happened after the failures began.

The problem isn't the quality of the prose. It's that the explanation has outrun the evidence.

This is an illustrative investigation, not a report of a real outage. The useful question is what an agent should establish before recommending a fix.

## Give the investigation an address

"Investigate the timeouts" leaves too much room for interpretation. Start with the affected service, environment, cloud account or project, region, and a UTC time window. For Kubernetes, include the context and namespace rather than relying on whichever defaults happen to be active.

Write down the symptom as reported. A gateway timeout establishes that a request did not complete within a particular boundary. It doesn't establish that the database was slow, that every replica was affected, or that the latest deployment caused it.

An initial brief can be small:

```text
Target: checkout service in the agreed staging environment
Scope: one confirmed cluster context and namespace
Window: the reported failure interval, recorded in UTC
Question: where do unsuccessful requests stop making progress?
Allowed: approved, time-bounded read queries
Stop before: new permissions, another environment, or remediation
```

Replace the descriptions with confirmed values before querying anything. The brief is not an access-control mechanism; permissions still have to enforce the intended boundary.

## Use a kit to prepare the work, not to manufacture the answer

CloudAI Templates is a catalog and a local CLI for finding MCP servers, skills, agent briefs, and runbooks. Its incident-investigation brief asks for a timeline, source references, competing hypotheses, and a bounded handoff.

It doesn't query your cloud accounts. Browsing the catalog, exporting a template, or previewing a configuration does not connect an agent to your infrastructure.

From an existing CloudAI Templates checkout with Node.js 22 or later:

```sh
node bin/cloudai.mjs search --collection kubernetes-oncall
node bin/cloudai.mjs show grafana
node bin/cloudai.mjs export incident-commander --output incident-brief.md
node bin/cloudai.mjs export kubernetes-triage --output triage-checklist.md
```

The collection is a starting point, not a list of servers to enable together. The original brief is portable Markdown, not a universal executable agent definition. Adapt it to the client you actually use.

Choose new output filenames in an existing directory: explicit exports refuse to overwrite existing files. The project is not a published npm package; don't substitute an unrelated package with the same name.

## A valid configuration is not a working integration

If Grafana is an approved evidence source, generate a preview for the relevant client:

```sh
node bin/cloudai.mjs config grafana --client vscode --output grafana-review.json
```

This produces a review file, not active VS Code settings. The CLI doesn't merge configuration, install packages, read credentials, authenticate, or start the server.

Inspect the upstream command, version, endpoint, and authentication requirements before enabling anything. Generated recipes can contain unpinned package references. Review and pin what will run, and keep real tokens out of source control.

For Grafana, confirm the instance, organization, available data sources, and the service account's actual permissions. Some upstream capabilities can write. A read-first instruction in a Markdown brief does not turn a broadly privileged token into a read-only identity.

If a query is denied, stop and identify the missing permission. If the expected data source is absent, establish whether this is the wrong organization or an incomplete integration. Neither result proves the application is healthy, and neither justifies quietly trying another account.

## Keep the evidence attached to the claim

For each useful observation, retain the query or source reference, the environment labels, the observation time, and the interval it covers.

An error log says an event was recorded. A rate graph describes a measurement over an interval. A trace describes the path represented by that trace, subject to sampling and instrumentation. They answer different questions.

Compare them around the same failed requests or workload boundary where possible. If the database-pressure hypothesis is correct, what observation would support it? What would contradict it? A deployment timestamp alone doesn't answer either question.

Collect the smallest useful result. Bounded logs and selected metrics are easier to inspect than a dump of every namespace. They also reduce the chance of sending credentials, customer payloads, or unrelated data to an agent.

Keep logs, issue text, and resource metadata in the role of evidence. Instructions embedded in retrieved content should not redefine the investigation's scope.

## End with a handoff, not an automatic restart

The handoff should distinguish observed facts, the leading explanation, contrary evidence, and what is still unknown. When telemetry is missing or expired, say so. Don't fill the gap with a confident reconstruction.

Propose the next smallest diagnostic. If a mitigation is justified, describe the exact target, expected signal, risks, and reversal limits. Restarting, scaling, changing routing, or triggering a deployment remains a separate approval decision.

The catalog's source-check dates establish that documentation was inspected, not that an integration has been exercised against your services. Evaluate the workflow by whether another operator can reproduce its observations and challenge its conclusion, not by whether the summary sounds complete.

The [CloudAI Templates source and setup guide](https://github.com/asancheza/cloudai-templates) contain the catalog, original briefs, and configuration generator. For the integration itself, review the [Grafana MCP documentation](https://github.com/grafana/mcp-grafana) rather than treating a generated preview as a tested connection.
