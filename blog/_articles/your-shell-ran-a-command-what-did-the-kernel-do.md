---
title: "Your shell ran a command. What did the kernel do?"
description: "Follow a small command through Minik's shell, executable loader and syscall boundary to make operating-system concepts concrete without assuming Linux compatibility."
---

You type a command, get a line of output, and return to the prompt.

Explaining that as "the shell ran a program" is usually enough to get work done. It is less useful when you want to understand who found the executable, created its address space, connected its output and collected its exit status.

Those responsibilities are easy to blur when the system has layers you have never followed. A small educational operating system offers a more bounded place to trace them.

Minik is an experimental x86_64 OS with a Rust kernel and its own user space. The point of this exercise is not to replace your workstation. It is to connect a visible command to the code that makes it possible.

## Know which machine is doing the work

From a checkout with Git, Make and a running Docker environment:

```sh
make run
```

The container supplies the build tools and runs QEMU. QEMU emulates the guest machine, including on an ARM Mac. Minik supplies the guest kernel and user programs.

That distinction matters. Docker does not boot Minik by itself, and the guest is not a Linux container. A command in the Minik shell does not automatically invoke a program installed on the host.

The default command-line guest uses two CPUs and 128 MiB of assigned RAM. The website's desktop captures can come from separate development builds; `make run` is the documented command-line starting point.

## Begin with a command whose output you can explain

At the guest prompt:

```text
help
ls /bin
ps
mem
```

Use `help` to establish the commands available in that build. Then choose an explicit external executable from `/bin` for the trace, rather than assuming every familiar command launches a new process.

For example:

```text
/bin/echo hello
```

The explicit path matters because a shell can handle an operation as a builtin. Similar output does not imply the same execution path.

Do not infer process behavior from a single `ps` snapshot either. A short-lived command may finish before the next inspection.

## Follow the handoffs in the source

Start in the shell's command-dispatch code. Find the branch that handles an external executable and the runtime call it uses to request a child process.

Then follow that request into the kernel's process and ELF-loading implementation. Ask where the executable bytes come from, how loadable segments are checked, how user mappings are created, and which entry address receives control.

Minik's native programs use its own ABI. Its documented syscall boundary uses `int 0x80`; recognizing that instruction does not make the syscall numbers or calling convention interchangeable with Linux.

Continue from the program's output routine to the write request, its descriptor and the serial console path. Finally, find how exit and wait connect the child's completion to the parent shell.

A useful trace has evidence for each arrow:

```text
shell dispatch -> spawn request -> executable loading
              -> user entry -> write -> exit -> parent wait
```

Record source locations from the revision you built. If the implementation has changed, update the explanation instead of fitting the code to an older diagram.

## Use errors to test your model

Try a nonexistent executable path in the disposable guest. Predict which layer should reject it and what should remain running.

Then compare that with a normal child's exit. Does the shell continue? Where is the error returned? Which resources need releasing even though the program never reached its entry point?

This asks more than whether an error message appears. It checks whether you can explain the failure path as well as the successful one.

Use the project's existing guest tests for more invasive experiments. Do not improvise memory faults or filesystem corruption against a disk image containing work you want to keep.

## Learn the mechanism, not a compatibility promise

The native loader and runtime are a deliberately bounded design. Familiar command names do not establish full POSIX support or general Linux-binary compatibility. Experimental compatibility paths are separate from this native execution trace.

Use disposable virtual machines. Minik's permissions and isolation mechanisms are experimental, not a production boundary for untrusted code. Type `halt` for a normal guest shutdown, or use QEMU's `Ctrl-a`, then `x`, to exit.

The result worth keeping is your explanation of one complete execution path, including its failure behavior. A working prompt is the starting observation, not the explanation.

The [Minik website](https://alejandrosanchezacosta.com/minik/) links to the field guide and source-level implementation notes; the [source repository](https://github.com/asancheza/minik) contains the kernel, user runtime, shell and guest tests.
