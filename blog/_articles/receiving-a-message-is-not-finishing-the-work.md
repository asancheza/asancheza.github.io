---
title: "Receiving a message is not finishing the work."
description: "Practice queue visibility and redelivery with Cloud Dojo, then separate what a local simulator demonstrates from the guarantees your real consumer needs."
---

A worker receives an order message. Before it records the result, the process exits.

Should the message return to the queue? What if the worker recorded the result and exited before acknowledging it? Can another worker process it while the first is still running?

These are not rare edge cases around an otherwise finished integration. They determine whether a queue consumer loses work or repeats it.

It is easier to reason about them when you can pause between operations and inspect the state, rather than copying a complete cloud deployment and hoping its successful output explains the mechanism.

## Make the operations visible

For an SQS-style queue, receiving a message does not delete it. A visibility timeout temporarily hides the received message from other consumers. Successful processing and acknowledgement are separate operations.

If the visibility interval expires before deletion, the message can become available again. That can happen after a crash, but also when processing simply takes longer than expected.

The opposite ordering is dangerous too: deleting before the durable work completes removes the opportunity for ordinary redelivery.

The consumer needs a deliberate relationship between its side effect, its acknowledgement and the way it recognizes repeated work.

## Use a local exercise to slow the sequence down

Cloud Dojo is an educational cloud simulator with local persistent state and guided labs. It implements a documented subset of native S3, SQS, SNS and DynamoDB operations; other services use educational APIs.

It needs no cloud account. With Go 1.23 or later, from an existing checkout:

```sh
go run ./cmd/awslab
```

Open `http://127.0.0.1:4566/console/`, select AWS and find the message redelivery and visibility lab.

Starting the lab creates its guide and progress record, not its resources. Run each generated command yourself, then use **Check step**. Verification observes the expected operation and its result; the button does not execute the command.

For AWS CLI examples, use the guide's dedicated practice-terminal setup: dummy credentials, no inherited session token or profile, and the explicit localhost endpoint on every command. Do not reuse real credentials.

The public website is documentation, not the simulator. The local process must stay running while you work.

## Predict the next receive

Follow the lab one operation at a time. Before each receive, predict which message should be visible. Afterward, compare that prediction with the returned message and receipt handle.

The exercise covers immediate redelivery with zero visibility and temporarily invisible messages. A later receive can issue a new receipt handle. Do not confuse that handle, used for a particular receipt, with a durable identity for the business operation.

The guided exercise leaves messages unacknowledged for inspection. After completing it, a separate playground extension can delete a received message using its current receipt handle. Observe the backlog again.

Do not repeatedly publish or receive while trying to understand a failed check: those operations change the experiment. Read its expected parameters first. Verification concerns current state, so removing a message can also change a final-state check that previously passed.

## Redelivery asks an application question

Suppose recording an order succeeds but deleting its message does not. Reprocessing must not blindly create another order.

An application-level idempotency key and a durable record of the completed operation can help. The exact design depends on where the side effect lives and whether the record and effect can commit together.

The important exercise is to name the interruption points:

```text
receive -> begin work -> commit effect -> delete message
```

At each boundary, ask what another attempt would observe. A queue visibility setting cannot by itself make an external payment or database update happen exactly once.

## Keep the simulator's boundary in the result

Cloud Dojo persists actual local messages and progress, but its timing and service behavior are a model. Its SQS subset has no FIFO, long polling, batch operations or dead-letter queues. It does not model real cloud authentication or account separation.

Keep it on loopback and use synthetic payloads. Its direct endpoints are unauthenticated, and its state API can expose message bodies and other saved content.

Finishing this lab demonstrates an understood sequence of local operations, not a production-ready consumer. Follow it with controlled tests against the actual queue service, including worker interruption and processing that outlasts visibility.

The [Cloud Dojo website](https://alejandrosanchezacosta.com/cloud-dojo/) provides the local setup guide; the [source repository](https://github.com/asancheza/cloud-dojo) lists supported operations, guided verification rules and simulator limits.
