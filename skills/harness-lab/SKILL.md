---
name: harness-lab
description: Evaluate, dogfood, and iteratively optimize an AI harness, agent, toolset, or skill using blinded subagents, calibrated judges, pass^3 benchmarks, and SkillOpt/Hillclimb loops. Use when testing or improving Sachbearbeiter, ZACK, MCPs, skills, or comparing budget models + skills vs frontier models.
---

# Harness Lab (Dogfooding, Blinded Evals & SkillOpt)

**Core rule:** Never trust a harness change, new skill, or prompt tweak without measured proof on real cases and a **held-out validation split**.

## 1. Build the benchmark split first

Before changing a single line of harness or skill code, assemble a frozen case set:
- **Train split (~70 %):** Real cases + adversarial failure cases (the exact traps that break agents). The optimizer may inspect traces from this split.
- **Held-out split (~30 %):** Never shown to the optimizer during tuning. Only used to accept/reject promotions and prevent overfitting.
- **Metrics recorded every run:** `pass^3` (a case counts as passed only when 3/3 runs succeed — or `pass@k` where noted), median latency, total tokens, **prompt cache hit %**, total €/$ cost, and tool-call count.

## 2. Strict Blinding (kill the Observer Effect)

An agent that knows it is being tested behaves differently. Enforce strict blinding for every candidate run:
- **Zero meta-words** in directories, filenames, or candidate prompts: never use `eval`, `test`, `judge`, `experiment`, `rubric`, `score`, `benchmark`, `candidate`, or `arena`.
- **Organic prompts only:** Send realistic user/production inputs, never *"show how you follow skill X"*.
- **Clean workspaces:** Each candidate runs in its own isolated temp directory/worktree via `delegate_task` (in T3 Code) or isolated subprocesses.
- **No self-reporting:** Grade behavior from real outputs, tool traces, and files actually opened — never from the agent's own claims.

## 3. Two-Stage Verification (Deterministic + Calibrated Judge)

1. **Deterministic Oracles first (cheap, zero hallucination):**
   - Schema/ID validity, exact numbers/sums recalculated by script, file existence, wire-level prefix-cache byte equality, forbidden-string checks (e.g. no raw Python/JSON jargon in client-facing copy).
2. **Calibrated Independent Judge (for semantic quality):**
   - Runs in a **fresh context** on a **different model family** than the candidate (check `MODELS.md` / `AGENTS.md`).
   - Sees ONLY: task input, raw source evidence, final output (with sanitized labels `A`/`B`, never model names), and the rubric. Never sees the candidate's chain-of-thought.
   - **Judge License (mandatory before first run):** Run the judge against 1 known-good output (must pass) AND 2 **deliberately broken outputs** (must catch both bugs). A judge that has never caught a planted bug is not licensed.

## 4. Two Lab Modes

### Mode A: Harness / Model Shootout (Dogfooding & Crutch Testing)
Compare two setups on the exact same frozen cases in parallel via `delegate_task`:
- **Budget + Skill Brain vs. Raw Frontier:** e.g. `DeepSeek + skills` vs `Frontier raw` — measure accuracy, speed, and cost side-by-side.
- **Crutch Ablation:** Run `with crutch` vs `without crutch` (or `Freehand baseline`). If removing a crutch holds accuracy or cuts cost/latency, **delete the crutch** and update `docs/crutch-register.md`.

### Mode B: Automated SkillOpt / Harness Hillclimb Loop
Inspired by Microsoft `SkillOpt` + Harvey Autoresearch + `hillclimb`. Keep a ledger ([`references/lab-ledger.md`](references/lab-ledger.md)) and loop up to budget (default: 5 iterations):

1. **Rollout:** Run the target harness/skill on the **Train split** (`pass^3` or `pass^1` for fast inner exploration, `pass^3` before keep).
2. **Reflect on failures:** Inspect the actual failed traces (wire payload, tool calls, tool errors, judge findings). Diagnose *root cause*: missing tool affordance, bloated context, negative-transfer procedure, or unclear decision rule.
3. **One bounded edit:** Propose **one small, reversible change** (add/delete/replace a skill section, simplify a tool return, fix a hook). Prefer **deleting or tightening** over adding lines. Log rejected edits in a *Rejected-Edit Buffer* so the loop never repeats dead ends.
4. **Re-measure + Guards:** Re-run Train split. Keep the edit ONLY if:
   - Primary score improved (or held while cost/latency dropped meaningfully), AND
   - **Zero guard regressions:** prompt/skill length did not bloat without gain, prefix-cache hit % did not drop, deterministic oracles stay 100 % green, no previously passing case regressed.
5. **Held-Out Gate:** Before merging/shipping the winning candidate, run the **Held-Out split** (`pass^3`). Promote ONLY if Held-Out improves or holds with lower cost/complexity.

## 5. Final Lab Report

Output a scannable decision table:
- Baseline vs. Winner on **Train** and **Held-Out** (`pass^3`, latency, cache hit %, €/$ cost, lines/tools delta).
- Accepted changes (1 line each with measured delta) + Rejected edits (why reverted).
- Remaining failure cases and exact next lever (knowledge gap vs. tool gap vs. model ceiling).
