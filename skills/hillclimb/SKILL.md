---
name: hillclimb
description: Iteratively optimize any artifact (UI, landing page, video, copy, prompt, skill, or AI harness) via blinded cross-model judges and frozen rubrics until target score or plateau. Use when the user says "hillclimb", "bis Note 9", "simplification hillclimb", or wants measured multi-round optimization.
---

# Hillclimb

Improve one artifact through disciplined rounds of **measure → smallest change → blinded A/B re-measure** against a **frozen rubric**. Every kept round must raise the score (or cut complexity/cost at equal quality) without tripping a guard. You climb; you never wander.

Keep a **ledger** for the whole run ([`ledger.md`](ledger.md)). Every step ends by updating it.

## Pick the mode

| Mode | Goal | Primary guard |
|---|---|---|
| **Quality / Design** | Raise craft, UX, clarity, copy, or video quality to target (default median ≥ 9/10) | Zero bloat; brand assets/logos/fixed decisions untouched |
| **Simplification / Deslop** | Cut clicks, words, abstractions, tools, or LoC by 2–4× while keeping/raising clarity | Zero feature/correctness regression; smaller diff wins |
| **Harness / Benchmark** | Raise `pass^3` / accuracy and cut cost/latency on a frozen case set (pair with `harness-lab`) | Held-Out split held back; prefix-cache % and deterministic oracles stay green |

## 1. Frame (write into ledger before touching anything)

- **Artifact & reproducible capture:** Fixed viewports/themes, scripted browser click-through, extracted video frames, or exact benchmark command.
- **Rubric:** 5–8 concrete criteria scored 0–10 + overall score (1-line meaning each).
- **Target & budget:** Default median ≥ 9/10, max **4 rounds** (Pareto rule: never burn rounds chasing 9.1 → 9.2).
- **Fixed decisions & guards:** Explicit things judges must NEVER change (logos, brand colors, pricing, scope cuts) + hard guards (word count, bloat, performance, a11y, tests, cost, cache %).
- **Judges:** At least **3 independent judges** from different model families (via `delegate_task` in T3 Code per `MODELS.md` / `AGENTS.md`). Review only; never edit; never share reasoning between judges.

## 2. Baseline (round 0)

Capture the artifact, send [`judge-brief.md`](judge-brief.md) to all judges in parallel, and log round-0 scores + findings in the ledger.
*(For Harness/Benchmark mode, also license judges against 1 known-good + 2 planted-bug captures first.)*

## 3. Climb (one round)

1. **Aggregate:** Compute median per category and overall. Rank findings: **consensus first** (≥ 2 judges), then highest impact on the weakest category.
2. **Select & decline:** Pick only substantive findings for this round. Reject findings that violate a guard, a fixed decision, or a taste split — log each as *declined* with a 1-line reason.
3. **Edit (smallest lever):** Prefer **deleting, merging, and tightening** over adding UI, words, or layers. Run repo checks/tests; they stay green.
4. **Re-capture** with identical fixed inputs.
5. **Blinded A/B score:** Send judges both the new capture and the previous one in **randomized unlabeled order (`A` / `B`)** — never tell judges which is "new" or which model built it — plus open findings. Ask `PREFERS: A|B|equal` and fresh scores on one unified scale.
6. **Keep or revert:** Keep ONLY if overall median rose (or held while a weak category improved or Simplification target shrank materially) AND zero guards regressed. Otherwise **revert** and record the failed attempt so later rounds never repeat it.

## 4. Stop

Stop at the first of:
- **Target reached** and zero consensus major findings remain
- **Plateau** (2 consecutive rounds without median gain)
- **Taste split** (judges contradict each other with nothing substantive left → keep the simpler version)
- **Budget reached** (budget end is NOT success — report the remaining gap plainly)

*(For Harness/Benchmark mode: run the **Held-Out split** before promoting the final winner.)*

## 5. Report

Show: (1) Round-by-round score table per judge + median, (2) exact accepted changes with before/after proof, (3) declined findings + reasons, (4) total model cost if paid models ran, and (5) remaining gap if target was not hit.
