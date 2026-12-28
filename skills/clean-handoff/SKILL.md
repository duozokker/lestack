---
name: clean-handoff
description: Gate that proves an agent leaves nothing running or lying around. Use before every handoff, PR, or final report, and before starting temporary servers, containers, VMs, worktrees or temp directories.
---

# Clean Handoff

Run the gate as its own command, last thing before you hand off. It changes nothing without `--apply`.

```bash
node <this skill's folder>/clean-handoff.mjs
```

| Exit | Meaning | You do |
|---|---|---|
| 0 | clean | passed, hand off |
| 1 | something is left, or was refused | clear or keep it, run again |
| 2 | nothing found, but a check could not run (no `/proc`, docker down) | passed only if you name it under `Nicht geprüft:` |

## Start things so they can be found

- **Containers:** `docker run $(node …/clean-handoff.mjs --labels) …` marks them as yours and disposable. Add `--rm` only when the data may vanish too.
- **Extra worktrees and temp directories:** `node …/clean-handoff.mjs --claim <path>` right after creating them.
- **Processes and VMs** started from your shell carry your session ID by themselves. If the gate reports no session ID, `export AGENT_RUN_ID=<unique>` before starting anything.

What you never marked, the gate cannot count against you. Clear it by its exact ID yourself.

## Clear them

```bash
node …/clean-handoff.mjs --stop <pid|container-id> --remove <path>           # preview
node …/clean-handoff.mjs --stop <pid|container-id> --remove <path> --apply   # do it
node …/clean-handoff.mjs --keep <id>="dev server for the review"             # stays on purpose
```

Name only what **you** started. Subagents can share the session ID of their parent, so the gate may show you things that are not yours. Keep those with a reason.

A refusal is an answer: commit, push or ask. Never work around it with `--force`, `kill`, or `rm -rf`.

## The old leftover

Each `--apply` also clears at most one thing somebody else left behind, and only when removing it loses nothing:

- an exited container whose worktree is gone (its volumes stay), or
- a worktree of this repo that is unlocked, clean, pushed, untouched for 14 days, used by no process or container, and claimed by no live session. Its branch stays.

Everything else it only reports. Pass its `REPORT` lines on in your handoff.

Not covered: VMs run by a system service, Kubernetes, remote machines. Name those yourself.
