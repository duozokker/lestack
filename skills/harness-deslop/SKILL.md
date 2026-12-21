---
name: harness-deslop
description: Audit and de-slop an existing AI agent, harness, prompt, toolset, or MCP server. Use when an agent has regex/heuristic crutches, too many tools, bloated prompts, broken prompt caching, slow/expensive runs, or over-engineered guardrails.
---

# Harness Deslop

**Core rule:** Subtract before you add. Most broken AI systems fail because host code fights the model or floods its context window.

## 1. Inspect the wire first (no guessing)

Before reading all business code, inspect **what the model actually receives** on a real request:
- Exact serialized system prompt (character/token count, foreign/leaked boilerplate).
- Full tool schema catalog (tool count, total bytes, overlapping or dead tools).
- Diff of system prompt + tool catalog between turn 1, turn N, and compaction.
- One real full trace (input → tool calls → tool outputs → final response → latency & cache hit rate).

If no trace/capture exists, build a 20-line mock-endpoint capture test first. Never audit prompts only by reading source templates.

## 2. Hunt the 5 Slop Classes

Scan the codebase and wire capture against these five classes (run the concrete grep commands in [`references/audit-greps.md`](references/audit-greps.md)):

| Slop Class | What it looks like | Cure |
|---|---|---|
| **1. Decision Smugglers** | Host regexes, keyword maps, candidate scoring/ranking (`_score`, `_rank`, `guess_*`, `detect_*`, `heuristic_fallback`), host overriding or promoting model IDs/statuses. | **Delete completely.** Expose raw readable evidence (OCR Markdown, scoped list/search/open tools) and let the model decide. Retry or fail closed. |
| **2. Cage Scaffolds** | Forced multi-step pipelines in code, 1,000-line gate scripts policing the agent, mandatory no-op CoT tools (`note_review_step`), forced `confidence: float` thresholds, rigid 3-outcome forms where a workspace loop fits better. | Replace rigid orchestration code with clear prose/skills and deterministic **physics** checks at the boundary (IDs exist, tests pass, schema valid). |
| **3. Tool & Prompt Bloat** | 25–100 micro-tools mirroring every REST endpoint; leaked coding-agent system prompts in non-coding apps; massive raw JSON dumps (>6 KB) returned straight into context; duplicate rules repeated 3–4×; huge `AGENTS.md`. | Consolidate to minimal desk primitives (or CodeMode for read-heavy APIs); offload large tool results to files; prune every sentence that fails the **No-Op test** (model does it anyway). |
| **4. Prefix-Cache Killers** | Timestamps, dynamic task lists, or hooks mutating the system prompt mid-run; dynamically adding/removing tools mid-session; compaction requests with a different prefix/tool list than chat requests. | Freeze prefix + tool catalog per session. Move every mid-turn update to a user message or tool result. Add a regression test asserting prefix byte-equality. |
| **5. Fake Evals & Unverified Claims** | Unit tests using mocked model outputs as proof; testing only JSON shape; same-context self-review; uncalibrated judges that never caught a planted bug. | Replace with live behavioral cases (`pass^3`), adversarial traps, and a separate evaluator tested red on planted bugs (`harness-lab`). |

## 3. Triage and cut in strict order

Produce a ranked **Deletion & Simplification Plan** before editing:

| # | Target (`file:line`) | Slop Class | Action (`DELETE` / `MERGE` / `REPLACE`) | Expected impact (tokens / latency / accuracy) |
|---|---|---|---|---|

Execute cuts in order of leverage:
1. **Delete** dead/foreign tools, semantic helpers, and heuristic fallbacks first.
2. **Fix** prefix-cache mutations and raw-payload context dumps.
3. **Consolidate** overlapping tools (apply `tool-smith`) and prune prompts/skills (apply `writing-for-agents`).
4. **Verify** before vs. after on the wire capture and at least 3 real behavioral cases (`pass^3`, tokens, cache hit %, latency, cost).

## 4. Done criteria

- Wire-capture diff shows concrete reductions (tool count, catalog bytes, system-prompt bytes, or cache hit rate).
- Zero semantic regex/scoring/fallback helpers remain in production agent paths.
- Every surviving harness constraint is either a **physics wall** (auth, tenant, sandbox, idempotency) or logged in `docs/crutch-register.md` with measured proof.
