# lestack

Leo's personal agent & harness engineering skill stack — zero bloat, always synced, multi-harness ready (Claude Code, Codex, OpenCode, Antigravity, T3 Code).

## What's Inside

### 1. Own Core Skills (`skills/`)

| Skill | Purpose |
|---|---|
| `ask-leo` | Zero-context-load router over the full stack (`/ask-leo`) |
| `harness-architect` | Build general & specialized AI harnesses (*Männchen am Schreibtisch*, Freehand baseline, Model-Tier Flip, Prefix-Cache, Split-Surface approvals, Crutch Register) |
| `harness-deslop` | Live wire-check + hunt & delete the 5 Slop Classes (Decision Smugglers, Cage Scaffolds, Tool/Prompt Bloat, Prefix-Cache Killers, Fake Evals) |
| `tool-smith` | Build tools, CLIs & MCPs **for** agents (Affordance Test, Bash/CLI vs. CodeMode vs. typed approval cards, file-offload, self-healing errors) |
| `domain-to-skill` | Turn textbooks, manuals & Fachwissen into portable, hot-swappable Markdown brains (`SKILL.md` + `references/`, zero Negative Transfer) |
| `harness-lab` | Blinded T3 subagent dogfooding, calibrated judges, `pass^3` benchmarks, and SkillOpt / Harvey optimization loops with Held-Out gates |
| `zero-friction` | 7-Year-Old / Apple AirPods 1-click simplification + "10 Steps Back" + HTML prototypes |
| `founder-video` | 3–6 min Founder Briefing walkthroughs (`FOUNDER_BRIEFING.md`) & Social Demo videos + mandatory frame/audio QA |
| `ship-verify` | Formal Verification + `anomalyco/tear` + live E2E bug hunt → clean fixes to `main` |
| `hillclimb` | Multi-judge blinded A/B optimization (Quality, Simplification/Deslop, and Benchmark modes) |

### 2. Synced Upstream Skills (`vendor/`, via `upstream.json`)

- **1:1 always up-to-date:** `t3dotgg/tstack` (`full-send`, `sol-loop`, `council`, `file-pr`, `babysit-pr`, …), `mattpocock/skills` (`writing-for-agents`, `grilling`, `grill-me`, `diagnosing-bugs`), `emilkowalski/skills` (full Design/Motion/Break-UI suite), `pbakaus/impeccable`, `Leonxlnx/taste-skill`, `anomalyco/tear`, `ayghri/i-have-adhd`.
- **Transformed cleanly on sync:** `garrytan/gstack` (`office-hours`, `plan-ceo-review`) — automatically stripped of `{{PREAMBLE}}`, telemetry, `gstack-skill-load`, and `gbrain` runtime boilerplate via `scripts/transforms/strip-gstack.mjs`.
- **Zack:** Kept intentionally decoupled (`zack skills install`) until the Zack rewrite.

### 3. Home / Starter Repo Template (`starter/`)

Copy [`starter/AGENTS.md`](starter/AGENTS.md), [`starter/CLAUDE.md`](starter/CLAUDE.md), and [`starter/MODELS.md`](starter/MODELS.md) into any new project (or keep as your personal Home Repo root) so every agent starts with your exact model matrix, orchestration defaults, design bar, and ADHD-first communication style.

## Commands

```bash
npm run sync:update   # Pull latest upstream skills + strip gstack preamble + pin SHAs
npm run validate      # Check frontmatter, links, line budgets, zero gstack leftovers
npm run install:dry   # Preview symlinks across Claude, Codex, Agents, OpenCode, Gemini
npm run install:skills # Symlink all skills into your local agent harnesses
npm run status        # Check which harnesses are linked
```
