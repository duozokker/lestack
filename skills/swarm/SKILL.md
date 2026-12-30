---
name: swarm
description: Run one large job with many agents and bring it back as one working product. Covers cutting the work, briefs, worktrees, machine and CI limits, cross-family review, merging, clean-up and status for the person. Use for a large job with several independent parts, or when asked for a swarm, an orchestrator or work through the night. Not for one or two helpers.
---

# Swarm

**Core rule:** One session owns the design, the merging and the promise to the person. Everyone else owns one piece. Agents are cheap; the machine, CI, review and merging are not, so start only as many as those can keep up with.

Do it alone when the job is small or its parts touch the same files. Roles, models and the brief's contract lines come from `MODELS.md`.

## 1. Before anyone builds

1. **List the wishes.** Every request in the person's words gets one owner and a state: `open → building → review → joined → seen working`. Nothing else decides what is done. Before a rewrite or deep clean, recover earlier wishes with `ten-steps-back`. Write down how far this run may go: local files (the default), PR, merge or live.
2. **For a build, freeze the seams.** One agent builds the thin skeleton that compiles, starts and passes one real journey: types, routes, data shapes, names, settings and default ports. Where streams need each other it includes a simple stand-in for each interface, so everyone can build and test at once. Looking and test design start at once; building fans out when the seams it needs are fixed.
3. **Record the start:** tests, speed, size, screenshots, known faults.
4. **Measure the machine.** Run one build and note time, memory and disk; read the core count instead of assuming it. From that set how many heavy jobs run at once and the free disk below which nobody builds. If several heavy jobs compete, put them behind one queue command. Let CI build when it is faster.

## 2. Cut the work

| Round | Cut by | Who |
|---|---|---|
| **Look** | Angle: intent, use, looks, data and rights, speed, code | Read-only, many at once (`improve` for code) |
| **Build** | Stream: one result a person notices, with its own files | One builder each, own worktree and build folder |
| **Join** | The whole | The integrator |
| **Use** | Role | Fresh testers, agents or people, who built none of it ([real-use.md](../ship-verify/real-use.md)); one of them keeps the coverage list and writes no product code |

- **A file has one owner.** Navigation, lockfiles, generated files, translations and migration numbers belong to the integrator, who hands them out.
- Whoever needs a change outside their files asks for it. They do not make it.

## 3. Brief with files, not chat

Put the rules for everyone in one file (goal in the owner's words, what stays, what is forbidden) and each order in its own. An order fits on a page:

```text
Result: what a person can do afterwards. Wishes covered: …
Read first: rules file, contract, the few files that matter
Role limits, contract, integrator, skill paths: as MODELS.md asks
You own: paths. Not yours: paths, live systems, other people's processes
Copy and adapt from: repo@commit or existing module (open-source-first)
Proof: the action in the running product, plus one test that fails without the change
Stop when: handed over as the release mode allows (file, branch or draft PR), never merged. No subagents unless this order says so; then pass these skill paths on.
Last lines: works / proof / lines added and removed / not checked / others must know / PR, commit, state of each check
```

A new decision goes into the rules file with its time, and replaces the old line. A finding that would change what the person decided, or cut agreed scope, goes to the person first.

## 4. Keep it moving

- **Join early.** Take each finished stream as soon as it passes review. When CI is the bottleneck, join several finished ones in one branch, test exactly that state and hand it over as one PR; merge only if the release mode allows. A clean text merge can still break the build, so the integrator repeats each stream's proof on the joined state, with real parts instead of stand-ins, and owns every connection still missing. A report alone proves nothing.
- **An open PR is unfinished work.** Before starting new streams, finish or update the PRs this run owns; list all others for their owners. Join first what speeds up everyone. If all wait for CI, measure the largest wait before adding builders. Change CI or drop a test only inside your scope, and only after another check catches the same fault.
- **Stay reachable.** An open foreground command can hold back messages, for you and for workers. Put waiting in the background and end the turn if something will wake you; otherwise wait in short steps. On silence, look for a commit, a file or a running process.
- **Read green job by job, for the current commit and base.** Skipped, cancelled and queued are not green, and “required checks passed” covers only the required ones. Name every job that did not run. If a required check cannot run, report that with your local proof and leave the merge to the repo's release gate; never bypass branch protection.
- **Keep one state file** with who owns what, the commit, the decision and the next step, so the job survives a lost session or a used-up limit. An order counts as running once the worker confirms it or you see it work. Resume every interrupted piece from there; none stays silently dead. Leave alone what the person cancelled or whose budget is used up.
- **Tell the person without being asked:** what works now, where to try it, what comes next, what is stuck. Use product words, not agent names. Close finished agents so that nothing done still looks busy.

## 5. Review until it is safe, not until it is silent

- A different model family reviews the exact commit (`sol-loop` runs one such review). For risky work use two reviewers with separate questions: does it work, and who can misuse it or lose data. A declined, empty or cut-off review is no review: say so and give it to another family.
- The integrator checks each finding; the author repairs it or answers with evidence. The next look covers the old findings and what the repair touched. After a major change, a fresh reviewer gets the original task without earlier verdicts.
- A stream may join when no open finding means a missed intent, a wrong result, data loss, wrong access, a crash or a person getting stuck. Smaller points go on the list.
- **The same kind of fault for the third time points at the design.** Stop patching, find the root cause, write down who owns which state and rebuild that part smaller if that is the cause. Scored rounds and when they stop: `hillclimb`.

## 6. Keep it lean

Growth is a question, not a limit: when a stream is much larger than its result, have someone who did not write it look for two ways to do one thing, unused code, options nobody asked for, and slow tests that never catch a real fault, and mark each keep, shrink or remove. Before deleting, check who uses it; afterwards replay the affected journeys. Finish every long run with this pass over the whole product.

## 7. Leave it clean

- Each agent works in one folder, database, home and port range made for this run and noted when it is made. Once its work is joined or dropped and no process, ignored file, open PR or unsaved change needs it, exactly those noted are deleted, by full name; what existed before stays. Never delete by pattern or age, never stop processes by name. What is shared or still needed stays and is reported with its owner.
- Close with the wish list: done and seen, changed and why, missing. Name what nobody checked.

**Done when** every wish has a final state, the joined product passed real use, and nothing the run started is left without an owner and a reason.
