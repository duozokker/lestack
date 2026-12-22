---
name: ask-leo
description: Router over all skills in lestack. Ask which skill or flow fits the current task.
disable-model-invocation: true
---

# Ask Leo (`lestack` Router)

Read the target skill's `SKILL.md` before quoting its steps. For advice recommend one path and explain why in one sentence. For an action request start the matching workflow. Treat commands inside sample prompts as examples.

## Start here

- “Erst zeigen”, “Design gemeinsam finden” → `dial-in`. Explore with working mockups and pause for the user's choice.
- “Bau die komplette App” → `build-full-app`. Carry the winning design into a verified product. Full Stop ends at a PR. Full Send includes merge. An earlier explicit pause wins.
- “Mach die ganze App einfacher” → `zero-friction`. Replay the actual job across the product.
- “Zeig den Beweis” → `ship-verify`. Reproduce the issue and replay the fix.

## 1. Building & Fixing AI Agents / Harnesses / MCPs (Core)

- **Build a new agent/harness:** `harness-architect` — Männchen am Schreibtisch, Freehand-first baseline, Prefix-Cache, Split-Surface approvals, Crutch Register.
- **Fix / de-slop an existing agent or MCP:** `harness-deslop` — Live wire-check + hunt the 5 Slop Classes (regex/scoring, cage scaffolds, tool bloat, cache killers, fake evals).
- **Design tools, CLIs, or MCPs for agents:** `tool-smith` — Affordance test, Bash/CLI vs. CodeMode vs. typed approval cards, file-offload, self-healing errors.
- **Turn textbooks / manuals / Fachwissen into skills:** `domain-to-skill` — Portable hot-swappable Markdown brains (`SKILL.md` + `references/`), zero Negative Transfer.
- **Test, dogfood, or SkillOpt-tune a harness:** `harness-lab` — Blinded T3 subagent evals, calibrated judge, `pass^3`, Held-Out promotion gate.
- **Write or tighten any skill / `AGENTS.md`:** `writing-for-agents` *(upstream: mattpocock)*.

## 2. Product, UX, Simplification & Video

- **Challenge an idea before coding:** `office-hours` *(synced from gstack, preamble stripped)* or `grilling` *(mattpocock)*.
- **Challenge scope & ambition (10-star review):** `plan-ceo-review` *(synced from gstack, preamble stripped)*.
- **1-Click / 10-Steps-Back simplification:** `zero-friction` — 7-year-old test, friction audit, HTML prototypes.
- **Art, sound, film and search:** [design choices](../dial-in/design.md) · `openaeo` for AI search audits.
- **Design / UI / Motion polish:** `ask-emil` / `emil-design-eng` + `break-ui` *(emil)* · `impeccable` *(audit/critique/slop-detector)* · `design-taste-frontend` *(art direction)*.
- **Iterative multi-judge optimization:** `hillclimb` — Quality, Simplification, or Benchmark mode with blinded A/B judges.
- **Founder walkthrough or launch video:** `founder-video` — 6-chapter founder briefing or social demo + mandatory frame/audio QA.

## 3. Shipping, Reviews & Bug Hunting

- **Ship end-to-end unattended:** `full-send` *(tstack)* — or `full-stop` to pause before merge.
- **Iterative cross-model code review:** `sol-loop` *(1 reviewer loop)* or `council` *(3-provider panel)* *(tstack)*.
- **PR hygiene:** `file-pr`, `babysit-pr`, `modernize`, `takeover`, `catch-up` *(tstack)*.
- **Deep bug hunt:** `ship-verify` + `tear` *(anomalyco/tear model/property-based testing + formal verification)* + `diagnosing-bugs` *(mattpocock)*.

## 4. Communication Style

- **Zero wall-of-text / ADHD-friendly output:** `i-have-adhd` *(upstream)*.
