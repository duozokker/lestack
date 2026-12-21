---
name: harness-architect
description: Build a general or specialized AI agent harness from scratch. Use when designing an agent loop, workspace, prompt layout, compaction, approvals, or model-tier architecture for any domain (tax, legal, ops, coding, tools).
---

# Harness Architect

**Core rule:** The LLM is the professional sitting at a desk (**Männchen am Schreibtisch**). Code is the desk and the walls — never a shadow worker.

Start from the **Freehand baseline** (minimal prompt, raw primitives, transparent state). Every added tool, guardrail, or rule must earn its place with a real failure or safety boundary and go into the **Crutch Register**.

## 1. Classify the target before writing code

State four choices in writing before creating files:

| Axis | Options | What it changes |
|---|---|---|
| **Model tier** | Frontier vs. Fast/Budget (e.g. DeepSeek, Flash, Haiku) | **Model-Tier Flip:** Frontier thrives with minimal scaffolding (crutches become cages). Budget models need curated skills, tighter tool budgets, and explicit verification hooks. |
| **Runtime shape** | Single-turn structured output vs. Multi-turn workspace loop | Default to a **workspace loop** whenever the task requires reading multiple sources, searching, computing, or iterating. Use single-turn schema output only for narrow classification/extraction leaves. |
| **Side-effect risk** | Read-only vs. External writes (emails, bookings, DB mutations, deploys) | External writes require **Split-Surface Approvals** (Section 4). |
| **Domain knowledge** | General vs. Regulated/Specialized (tax, law, medicine) | Facts live in portable skill/reference folders (load `domain-to-skill`), never hardcoded in Python/TS. |

Done when all four axes have concrete values.

## 2. Draw the Semantic Ownership Boundary

- **Model owns semantics:** interpreting documents/OCR, matching entities, judging completeness, choosing accounts/rules, drafting human communication, deciding when to ask or escalate.
- **Host owns physics:** auth, tenant isolation, filesystem/network sandbox (Landlock/containers), secret scrubbing, ID existence checks, idempotency, rate/budget meters, observability.

If a proposed helper function decides a domain fact (`guess_*`, `score_*`, `rank_*`, `extract_*`, `heuristic_fallback`), delete the idea and give the model a read/search tool showing the raw evidence instead. On model failure: **retry or fail closed to review** — never fall back to heuristics.

## 3. Design the desk (minimal primitives + Prefix-Cache safety)

For tool and MCP design, load [`../tool-smith/SKILL.md`](../tool-smith/SKILL.md).

**Prefix-Cache Invariant (byte-stable front):**
Order every API request into three tiers:
1. **Stable prefix** (byte-identical across the whole session): core system identity, workspace description, static tool catalog.
2. **Session context** (frozen at session start): tenant/project metadata, `AGENTS.md`, memory snapshot.
3. **Volatile tail** (appended only): conversation turns, tool outputs, mid-turn skill loads, reminders, and the **1-line resource meter** (turn, context size, cost, elapsed time).

Mid-turn injections (skills, sub-directory instructions, post-compaction state, nudges) ride a **user message or tool result**, never a system-prompt edit. Keep the tool list invariant; mask availability via policy/state instead of mutating schemas mid-run.

**Context & Compaction:**
- Offload large tool outputs (>6–10 KB) to workspace files; return only structure, row count, short preview, and file path.
- Compact losslessly first (prune stale tool results), summarize only as fallback, and preserve IDs, amounts, dates, file paths, and open approval state.
- Isolate noisy exploration in **fresh-context subagents** that return only synthesized findings.

## 4. Split-Surface Approvals (CodeMode + Human UX)

Non-technical end users (tax advisors, doctors, operators) cannot audit raw shell commands or JS scripts. Split the action surface cleanly:

- **Read & compute surface:** runs freely in **CodeMode** (batching independent reads with `Promise.allSettled` in one turn) or sandboxed shell/Python. Zero approval prompts, zero latency drag.
- **Write & external-action surface:** mark every irreversible or external tool `codemode: false` (or route through `propose_*` sandbox actions). Each call produces a **typed, plain-language approval card** (recipient, amount, document, diff, one-click Approve/Reject) verified server-side against tenant scope and idempotency keys.

## 5. Independent Verification & Crutch Register

Never ask the generator to grade its own work in the same context. For high-stakes artifacts (files, bookings, legal/tax outputs), spawn a **separate skeptic evaluator** in a fresh context with:
- Input prompt, raw source attachments, and final artifact — **never** the generator's reasoning chain.
- Minimal read-only/compute tools (e.g. `read` + deterministic `recalculate`), zero write/network tools.
- One clear binary verdict (`PASS` / `FAIL`) plus concrete evidence lines; cap repair loops at 2 rounds.

Create `docs/crutch-register.md` in the target project using [`references/crutch-register.md`](references/crutch-register.md). Every workaround compensating for a model weakness gets one row: **assumption, measured proof, removal trigger**. Re-test and delete crutches on every model upgrade.

## 6. Wire-Check before declaring done

Capture one real serialized API request from the running harness (mock or live) and inspect it byte-for-byte:
- Total system prompt + tool catalog characters match expectations (no leaked vendor coding prompts or unused internal tools).
- System prompt and tool schemas are byte-identical across turns and across compaction requests.
- Real tenant isolation holds (cross-tenant ID rejected server-side).

Hand off to `harness-lab` to prove behavior on real and adversarial cases (`pass^3`).
