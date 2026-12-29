---
title: "The job crashed. That doesn't mean the GPU is broken."
description: "Use GPUMend to reason about failures across jobs and nodes before isolating GPU capacity, and keep recovery separate from saved progress."
---

A training job fails on a GPU node. It restarts there and fails again. An automated rule counts two errors, removes the node, and sends the job somewhere else.

The next node gets the same treatment.

If the problem follows the program, that rule is turning an application bug into a capacity shortage. If the hardware really is failing, leaving the node available can waste the next job's work. Both mistakes are expensive, and an error count alone may not distinguish them.

This is an illustrative scenario. GPUMend explores the decision behind that response; its current evidence comes from simulated nodes, not physical GPU failures.

## Ask what stayed the same

Some NVIDIA XID errors, including 13 and 31, can appear with hardware problems or faulty programs. The useful observation is not just that an error repeated, but which job and GPU were involved each time.

Different jobs failing on the same GPU support a hardware explanation. The same job failing across different nodes supports an application explanation. A single ambiguous observation may support neither decision strongly enough.

GPUMend uses those relationships to classify failures. An undecided node remains `suspect` and in use; the operator can recreate the job away from it to collect another observation. A node classified as failed receives an unhealthy taint that prevents ordinary scheduling onto it.

Those are decision rules, not proof of causation. Two differently named jobs carrying the same bug can look like independent evidence against one GPU. A flaky program can be stopped even though another retry might have completed.

Before automating the response, check how the system identifies jobs and associates device errors with their workloads. GPUMend's process-ID association is best-effort: by inspection time, the process may already be gone.

## Recreating workers does not restore training progress

For a distributed job, restarting one failed pod can leave the other workers waiting for a peer that no longer belongs to the same execution.

GPUMend coordinates recovery of the job's pods and persists a recovery plan before acting. Its JobSet integration instead lets JobSet recreate the workers. These paths need different expectations; JobSet recovery does not receive the project's recovered-priority annotation.

Neither path creates application checkpoints. A job that saved nothing may start from zero. On a suspect node, GPUMend can wait for a newly reported checkpoint when the workload supplies the documented timestamp annotation, but a timestamp does not establish that the saved state is usable.

Test recovery with a checkpoint the application can actually load. Confirm where it is stored, whether replacement workers can access it, and which work will be repeated.

## Try the decision before enabling the action

From an existing checkout, the attribution and controller unit tests need no cluster:

```sh
go test ./internal/...
```

The documented end-to-end path needs Go 1.26 or later, Docker and kubectl. It creates a local KWOK environment with simulated nodes and keeps its kubeconfig under `.kwok/`:

```sh
hack/cluster.sh up
GPUMEND_E2E=1 go test -v ./test/e2e
hack/cluster.sh down
```

Run cleanup after inspecting any test failure too. This exercise runs against a real Kubernetes API, but it does not exercise a physical GPU, driver reset, or hardware repair.

For live evaluation, the manifests start in dry run. Review the proposed decisions before enabling changes. If another system already quarantines the same nodes, resolve that overlapping responsibility first.

## Put limits around a wrong decision

A recovery policy needs a cluster-wide disruption budget and a rack-level one. Otherwise, a correlated error can remove the capacity needed to recover anything.

GPUMend includes both limits, but its recovery ignores PodDisruptionBudgets. It also waits rather than force-deleting pods when a dead kubelet leaves them terminating. These are operational constraints to review, not details to discover during an incident.

Judge a trial by false isolations, incorrectly stopped jobs, recovery progress and time spent undecided. Faster classification is not automatically better classification. Simulation can compare policies under chosen assumptions; it cannot establish detection accuracy on your hardware.

The [GPUMend website](https://alejandrosanchezacosta.com/gpumend/) introduces the recovery cycle; the [source and evaluation notes](https://github.com/asancheza/gpumend) document the attribution rules, simulated tests and current limitations.
