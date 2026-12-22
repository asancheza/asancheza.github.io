---
title: "You deleted the log. Why is the disk still full?"
description: "Use LinuxScope to connect an unlinked file to live process descriptors, understand what a snapshot can prove, and choose a safer next step than a blind restart."
---

A log directory looks smaller after cleanup, but the filesystem is still nearly full. The old pathname is gone. The application is still running.

One possible explanation is an open file that has been unlinked. Removing a filename doesn't necessarily end the lifetime of the underlying file. A process can continue reading or writing through a descriptor it already holds.

That is a hypothesis to check, not an explanation for every disagreement between disk-usage tools. First establish which filesystem is full, what was removed, and whether the measurements refer to the same mount and environment.

## The pathname is not the open file

Three objects matter here.

A file descriptor is an entry in a process's descriptor table. An open file description is a kernel object that records state such as the current offset and file status flags. The filesystem object has its own identity, including an inode.

Opening a file creates an open file description. Duplicating a descriptor can create another reference to that same description. Opening the pathname again can instead create a separate open file description for the same underlying file.

Unlinking removes a directory entry. As the Linux [unlink documentation](https://man7.org/linux/man-pages/man2/unlink.2.html) explains, an open file can remain in existence after its last filename is removed. Recreating the old pathname doesn't reconnect an application's existing descriptor to the new file.

That is why deleting more names can fail to solve the problem. It can also make the investigation harder by removing useful context.

## Start with the process you have a reason to inspect

LinuxScope is a development-stage Rust tool with a CLI, TUI, and embedded local web interface over a shared read-only collector. Its live inspection requires Linux and a mounted `/proc`.

The examples here describe its development CLI, not a released distribution package or hosted monitoring service. From an existing checkout, after building the release binary:

```sh
pid=1234
./target/release/linuxscope process "$pid"
./target/release/linuxscope fd "$pid" --json
./target/release/linuxscope graph --pid "$pid"
```

Replace `1234` with the confirmed target process. Prefer the same user as the application, and use only the access you are authorized to have.

Look at the descriptor's kind, target, device and inode identity, position, and `unlinked` value. LinuxScope derives the unlinked indication from link-count metadata, rather than assuming that a filename ending in `(deleted)` proves the case.

For a selected candidate, an existing system tool provides another view:

```sh
lsof -nP -a -p "$pid" +L1
```

On Linux, descriptor metadata is also available in `/proc/PID/fdinfo/FD`, replacing both placeholders with the observed values. Inspecting metadata is different from reading `/proc/PID/fd/FD` as a file, which can expose application data or interact with the underlying object.

An unavailable descriptor count or a permission warning is not evidence that the process holds no files. The process may also exit or close the descriptor while you are inspecting it.

Read-only doesn't mean an export is safe to share unchanged. Snapshots can include visible process names, paths, and socket endpoints; review and redact them before attaching them to a ticket or sending them to an agent.

## A graph is not proof of shared kernel state

LinuxScope can connect a process to its descriptors and their observed targets. That is useful for noticing several descriptors that lead to the same filesystem object.

It does not prove that those descriptors share one open file description. Matching inode numbers alone is insufficient; filesystem/device identity matters too. Even matching identity, flags, and offsets doesn't establish shared offsets.

The collector is best-effort and non-atomic. File descriptors can be reused between reads. PIDs and inodes can be reused over time. LinuxScope checks the selected process's start ticks during collection, but doesn't promise process-lifetime identity across independent snapshots.

Nor does its graph reconstruct all kernel references or calculate how much disk space would be reclaimed. Several descriptors for one object are not several copies of its storage. A matching unlinked file is evidence for further investigation, not a measured savings estimate.

## Reproduce the mechanism without filling a disk

The bounded FD lab demonstrates the distinction using a tiny file owned by the lab itself:

```sh
./target/release/linuxscope lab run fd-relations --hold 120
```

In another terminal on the same Linux machine, use the PID printed by the lab:

```sh
./target/release/linuxscope fd PID
./target/release/linuxscope graph --pid PID
```

The lab opens a ten-byte temporary file, duplicates a descriptor, and opens it independently. It demonstrates shared versus independent offsets, a Linux fork inheriting the open file description, and continued readability after unlink.

The hold happens while the descriptors are still open. On normal completion, they are closed and the temporary directory is cleaned up. The hold is capped at 300 seconds; the lab doesn't change resource limits, target an application's files, or induce exhaustion.

On macOS, the portable part of the lab runs, but the Linux fork demonstration and live `/proc` inspection do not. A container only reveals its visible namespace view; it is not a substitute for inspecting the intended host.

## Choose the operational fix separately

If an application still owns an unlinked log, check how that application is meant to reopen or rotate logs. A documented, approved reopen operation may be more appropriate than a restart. Confirm the behavior for the actual service; don't guess a signal.

Do not blindly kill the process or truncate a descriptor through `/proc`. Those actions can lose data, interrupt requests, or act on a descriptor that has changed since the snapshot.

After an approved intervention, check both the descriptor state and free space on the affected filesystem. If the evidence doesn't fit, revisit other explanations such as another mount, filesystem snapshots, retained storage references, or a different process. Finding one unlinked file doesn't establish that it accounts for the missing space.

The LinuxScope workflow makes the descriptor relationships easier to inspect; it doesn't provide historical tracing or automatic diagnosis. For the underlying semantics and access restrictions, use the Linux documentation for [open file descriptions](https://man7.org/linux/man-pages/man2/open.2.html) and [/proc/PID/fd](https://man7.org/linux/man-pages/man5/proc_pid_fd.5.html).
