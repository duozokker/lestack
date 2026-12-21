---
name: domain-to-skill
description: Convert domain knowledge (textbooks, tax/legal manuals, PDFs, SOPs, repos, expert interviews) into portable, hot-swappable agent skill packages. Use when turning Fachwissen or books into skills so smaller/cheaper models outperform raw frontier models.
---

# Domain to Skill (Hot-Swappable Expert Brains)

**Core rule:** Never dump textbooks into prompts or trap expertise inside heavy opaque RAG servers. Compile domain expertise into a **portable filesystem brain** any model and harness can read, search, update, and swap in seconds.

## 1. Split knowledge into three layers

Every domain source mixes three distinct kinds of knowledge. Separate them cleanly:

| Layer | What belongs here | Where it lives | Loaded when |
|---|---|---|---|
| **1. Procedural thinking** | Decision trees, diagnostic order, domain heuristics, edge-case traps, output standards | `SKILL.md` (**100–350 lines max**) | Triggered by task |
| **2. Reference facts** | Laws, paragraphs (§), tables, formulas, chart-of-accounts rules, edge-case commentaries | `references/<topic>.md` (plain Markdown, `[[wikilinks]]`, TOC if >200 lines) | Opened on demand via pointer / `rg` / search |
| **3. Case memory** | Client/tenant specifics, recurring vendors, approved exceptions | Scoped `memory/` with source date + provenance | Loaded per tenant/case |

**Rule of thumb:** *Thinking goes in `SKILL.md`. Facts go in `references/`. Client exceptions go in memory.* Updating a tax law becomes a 1-file Markdown edit, never a code deploy or model retrain.

## 2. Extract from source material (`Resource2Skill` + `Brain Clone`)

### Path A: From textbooks, PDFs, manuals, or repos
1. **Ingest cleanly:** Convert PDFs/DOCX to clean structure-preserving Markdown first (Docling / Azure Layout / pdftotext). Keep headings, tables, and section citations intact.
2. **Map the domain:** List the 5–12 real operational workflows a professional actually executes with this material (e.g. *Bewirtungsbeleg prüfen*, *Bescheid prüfen*, *GWG vs. Anlagevermögen*).
3. **Distill procedures (NOT book summaries):** For each workflow, extract:
   - **Intake cues:** What facts must be visible on the document/case first?
   - **Decision tree:** Branching conditions with exact thresholds, legal citations, and exceptions.
   - **Verification formula:** Deterministic calculations or scripts (`scripts/`) where math must never hallucinate.
   - **Common beginner traps:** 3–5 concrete *Bad → Good* case chains showing how an expert thinks.
4. **File reference tables separately:** Move lookup tables, full paragraphs, and rare edge cases into `references/<topic>.md` and point to them from `SKILL.md` with crisp **context pointers** (*"For reverse-charge EU invoices (§13b UStG), read `references/reverse-charge.md`"*).

### Path B: From a human domain expert (when no book covers tacit judgment)
Run a focused interview extracting **how they think**, not facts:
1. *"Walk me through your last 3 real cases step by step — first 3 thoughts when it lands on your desk?"*
2. *"Where do you hesitate and look something up vs. decide immediately?"*
3. *"Give me 1 routine case, 1 clarification case, 1 rejection/escalation case, and 1 trap beginners always fall into."*

## 3. Write with `writing-for-agents` + prevent Negative Transfer

Empirical research (`SkillsBench`, `SkillLens`) shows curated skills boost accuracy by **+15–25 points** (letting budget models beat raw frontier models), **but** naive generated skills cause **Negative Transfer in 25–47 % of cases** by turning checklists into rigid mandatory pipelines.

Apply these four anti-slop rules to every generated skill:
- **Positive, declarative guidance:** State how to decide, using domain **leading words** (`§14 UStG`, `Vorsteuerabzug`, `Anlagevermögen`). Avoid long `NEVER` lists.
- **Decision rules, not mechanical scripts:** Give criteria for *when* to check a reference or run a calculation — let the model skip irrelevant branches.
- **Tiered disclosure when context is tight:** Keep `SKILL.md` concise (`mini` tier, ~300–1,500 tokens); deep tables and edge cases live in `references/` (`full` tier).
- **Executable math over prose math:** Any complex tax/interest/deadline calculation belongs in a tiny, unit-tested script in `scripts/` that the agent invokes directly.

## 4. Validate the brain (before shipping)

Hand the new skill package to `harness-lab`:
1. Run **at least 5 real + 3 adversarial cases** on your target budget model (e.g. DeepSeek) **with vs. without** the skill (`pass^3`).
2. Confirm **zero Negative Transfer**: every case improves or holds; latency and tokens stay within budget.
3. Optimize the `SKILL.md` via `harness-lab`'s **SkillOpt loop** (bounded edits accepted only on strict held-out improvement).
4. Once thousands of verified trajectories exist, optionally distill into weights (Phase 2) — never fine-tune weights before the skill brain beats baseline!
