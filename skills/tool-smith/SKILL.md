---
name: tool-smith
description: Design and build tools, CLIs, and MCP servers specifically for AI agents (Agent-Computer Interface). Use when creating or refactoring agent tools, MCP servers, or deciding between Bash, CodeMode, and dedicated typed tools.
---

# Tool Smith (Agent-Computer Interface)

**Core rule:** Tools for LLMs are not REST wrappers for software engineers. Build the **fewest, sharpest desk tools** that expand what the agent can perceive or safely act on.

**Will people use it through their own agents?** This skill shapes the tools; [ai-native-app](../ai-native-app/SKILL.md) shapes everything around them, from the pasted line to payment and feedback.

## 1. The Affordance Test

Before adding any tool, answer two questions:
1. *Would a skilled human at a desk reach for this to see evidence or take a concrete action?*
2. *Does this tool expand perception/action without smuggling a domain decision?*

If the tool name sounds like a judgment (`classify_*`, `rank_*`, `guess_*`, `match_*`), reject it — expose raw scoped evidence instead.

## 2. Choose the right execution surface

| Situation | Best surface | Why |
|---|---|---|
| Local files, code, repos, data analysis, Unix/SQL | **Minimal primitives** (`read`, `edit`, `bash`) or a clean **CLI with `--help` + `--json`** | LLMs are deeply RL-trained on Unix/CLIs. Zero upfront schema bloat; progressive discovery via `--help`. |
| Many read-only domain endpoints (ERP, DATEV, CRM, APIs with 15+ ops) | **CodeMode / programmatic tool calling** (sandboxed JS/Python calling typed read stubs with `Promise.allSettled`) | 1 turn instead of 15 turns; filters data locally before it enters context; avoids 80-tool schema overload. |
| High-frequency core ops or **any external write / human approval** | **Dedicated typed tools** (`codemode: false`) with strict schemas | Easy to validate, audit, and render as clean human-readable approval cards (never show raw bash/code to non-technical approvers). |
| Huge tool catalog (>20 tools, no CodeMode) | **Tool Search / Deferred loading** or **Domain Tool Bundles** | Keeps active schema catalog small (<15–20 tools) and prefix-cache stable. |

## 3. Five rules for every tool contract

1. **Domain language, clean namespacing:** Name tools from the worker's world (`open_belegeingang_item`, `lookup_vendor`), prefixed cleanly by domain (`datev_*`, `mail_*`) so the model never confuses overlapping actions.
2. **Scope before the model sees a single byte:** Enforce `tenant_id`, `mandant_id`, auth, and path roots inside the tool executor (never trust a model-passed tenant ID; resolve real paths with `O_NOFOLLOW` / realpath checks against symlinks).
3. **Token-frugal, high-signal returns:**
   - Return structured, readable Markdown or compact JSON — strip useless internal UUIDs, null fields, and HTML noise.
   - If an output exceeds ~6–10 KB, **write the full payload to a workspace file** and return only `{ file, count, fields, preview_rows }`.
   - Always paginate list endpoints (`limit`, `cursor`, `total_count`).
4. **Self-healing error messages:** Every error tells the agent *what failed* and *the exact next move*.
   - Bad: `400 Bad Request: invalid_param`
   - Good: `Unknown account "492". Valid SKR03 accounts are 4 digits (e.g. "4920"). Call search_accounts(query="Telefon") to find the exact code.`
5. **Side-effect safety (Sandbox / Pending Actions):**
   - Tools that send messages, post bookings, mutate billing, or delete data return a structured **pending action / approval card** (human summary, exact diff/target, idempotency key) unless explicitly pre-approved by policy.
   - Make every mutating tool **idempotent** by construction (same request key cannot double-send or double-book).

## 4. MCP & CLI Craft Checklist

Before shipping a tool or MCP server:
- [ ] **Tool count:** Can 5 overlapping endpoints collapse into 1 parameterized read tool (`list`/`search`/`get`)?
- [ ] **Schema size:** Description is 1–3 crisp sentences stating *when to use it*, *key constraints*, and *what it returns* (zero filler).
- [ ] **Live agent test:** Run a real agent (not just a unit test) against 3 realistic tasks + 2 error cases; inspect the actual tool calls and wasted turns.
- [ ] **`--help`:** The one command that matters stands alone on its own line at the top, no version banner. Help and unknown flags never execute anything.
- [ ] **No secret leakage:** Credentials live in env/vault/gateway, never returned in tool results or shell env.
