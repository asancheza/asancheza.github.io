---
title: "You tested the commit. Did you deploy the same artifact?"
description: "Follow Gitlane's delivery evidence from source revision to image digest, reviewed plan and rollout checks without treating a successful build as a healthy release."
---

Staging passes. Production rebuilds the same commit, pushes a familiar tag, and rolls out successfully. Later, someone asks whether the running image is the one that passed the earlier checks.

The commit matches. The artifact might not.

A rebuild can resolve a different base image or dependency. A tag can move. Even when the source is unchanged, producing another image is another build, not evidence that the earlier artifact reached production.

The useful chain connects a source revision, an immutable artifact, a target environment and the observations made after deployment.

## Promote the output, not another attempt to produce it

Gitlane is an independent Kubernetes-native CI/CD engine in early single-replica alpha. It runs CI from a pinned Git revision and can use a separate BuildKit client Job to build an image through an operator-managed remote builder.

For build-enabled projects, it records the image repository and digest alongside the revision and build run. The configured Deployment container is then updated to use `repository@sha256:...`, rather than relying on a mutable tag.

Promotion to the next configured environment reuses that artifact and revision. It does not rebuild or rerun CI.

That is useful precisely because it has a boundary: CI ran once against a particular source and setup. Promotion still needs environment-specific verification. A digest identifies image content; it does not establish that the database schema, permissions or runtime configuration are appropriate.

Keep the other containers in view too. Gitlane rewrites the configured target container, not every sidecar.

## Start with the offline model

From a checkout with Go 1.25 or later:

```sh
go build -o gitlane ./cmd/gitlane
./gitlane --demo
```

Open `http://127.0.0.1:8080`. The demo uses synthetic data and actions. It contacts neither Git nor Kubernetes, and its role selector is not authentication.

Use it to follow the relationship between a run, its artifact, an environment and a plan. It cannot establish that a real registry is reachable, that your builder credentials work, or that cluster RBAC permits the intended deployment.

Live mode requires those integrations and a reviewed Kubernetes context. Application writes remain disabled unless explicitly enabled. There is no reason to grant deployment access just to understand the console.

## Approval should name the proposed change

An approval attached only to a branch name leaves a question: what exactly did the approver inspect?

Gitlane stores semantic resource differences and previous snapshots in a plan with an immutable hash. Protected environments require an approver other than the initiator. Applying the plan checks the live baseline again, and plans expire.

That prevents an old approval from silently authorizing a different desired-state change. It does not make Kubernetes application transactional. Earlier resources may remain changed if a later resource fails.

When that happens, inspect the partial state before retrying. "The pipeline failed" does not mean "nothing changed."

## Readiness is one part of delivery evidence

Gitlane's progressive path creates a separate replica canary, isolated from the stable Service's traffic. Configured HTTP or Prometheus checks run before stable rollout and again afterward.

This is not weighted production traffic splitting. A successful response from that canary establishes only what the selected request exercised. A metric gate is useful only if its query measures the intended workload in the intended environment.

Prometheus gates reject empty, stale, non-finite or multi-series results rather than treating them as success. That makes missing evidence visible, but it does not make an unsuitable query meaningful.

Choose checks that can expose the release's likely failure modes. If the change affects checkout, a generic health endpoint is insufficient.

## A rollback does not erase the failed release

Optional rollback restores existing resource snapshots and verifies them. Gitlane keeps the delivery failed even if that restoration succeeds.

That distinction matters. Restoring Kubernetes objects does not reverse database migrations, external writes or requests already handled by the new version. Initial deployments also have no prior baseline to restore.

Evaluate the chain by asking another operator to identify the exact image, approved plan and observed result without reconstructing them from a tag and chat history.

The [Gitlane website](https://alejandrosanchezacosta.com/gitlane/) links to its offline console and delivery guide; the [source repository](https://github.com/asancheza/gitlane) documents supported resources, configuration and the alpha's operational boundaries.
