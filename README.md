# `lestack` — Leo's Lean Agent, UX & App Skill Stack

A compact, zero-slop skill stack for **AI harnesses**, **zero-friction UX**, **interactive prototyping**, **end-to-end app builds**, and **curated upstream skills** synced automatically into `vendor/`.

## Structure

```text
lestack/
├── skills/        # 18 lean, original skills (≤ 75 lines each)
├── vendor/        # Curated upstream skills (auto-synced via upstream.json)
├── starter/       # Personal Home Repo rules (AGENTS.md, CLAUDE.md, MODELS.md)
├── scripts/       # sync.mjs, validate.mjs, install.mjs (+ --rules), transforms/
└── upstream.json  # Pinned upstream repos + SHAs + license files
```

### 1. Own Skills (`skills/`)

| Skill | Purpose |
|---|---|
| `ask-leo` | Zero-context-load router across the full stack (`/ask-leo`) |
| `dial-in` | Clickable HTML prototypes (`board.html` + `taste.md` + `design.md`) → freeze `design/approved.html` + `VISION.md` contract |
| `build-full-app` | End-to-end product delivery: exhaust local CLIs, Zero-Friction Loop, multi-tier agent test, launch kit, Full Stop PR vs Full Send merge |
| `open-source-first` | Copy good open-source code and adapt it instead of rebuilding it: search, licence gate (permissive ones such as MIT, Apache-2.0, BSD, ISC, 0BSD, Unlicense, CC0), quality bar, notices kept |
| `ai-native-app` | Design products people and their agents use together: one paste, sign-in, payment and feedback in the chat (`self-serve.md`), context that travels, weekly growth loop (`growth.md`) |
| `swarm` | One large job, many agents, one integrator: frozen seams, owned files, page-long briefs, machine and CI limits, cross-family review, joined merges, clean finish |
| `computer-use-handoff` | Generate one goal-driven copy-paste prompt for a laptop Computer-Use agent (domains, portal keys, DNS/OAuth/Stripe, secure secret sinks, closed loop) |
| `zero-friction` | Apple AirPods 1-click simplification, measured journeys (`journeys.md`), iterative **Zero-Friction Loop & UX Hillclimb** |
| `ui-rebalance-gate` | Place new features by the job they do on the screen instead of stacking them on top; count against the last approved state so drift over many prompts shows, then a cold read by a judge who sees only the screenshot |
| `ten-steps-back` | Recover real intent from raw history (`prompts.py`), prune drifted scope, “deeper, not bigger” |
| `harness-architect` | Build general & specialized AI harnesses (*Männchen am Schreibtisch*, Prefix-Cache, Split-Surface approvals, Crutch Register) |
| `harness-deslop` | Live wire-check + hunt & delete the 5 Slop Classes |
| `tool-smith` | Build tools, CLIs & MCPs **for** agents (Affordance Test, Bash/CLI vs CodeMode vs typed approval cards) |
| `domain-to-skill` | Turn textbooks, manuals & Fachwissen into portable, hot-swappable Markdown brains |
| `harness-lab` | Blinded subagent dogfooding, calibrated judges, `pass^3`, SkillOpt / Harvey loops, and **Learn mode**: repeated corrections become one proven change to an existing rule or skill |
| `founder-video` | Founder Briefing (3–6 min), Social Demo & muted Landing Loop + mandatory listen-through & frame QA |
| `ship-verify` | Non-believer repro + Formal Verification + `anomalyco/tear` + live E2E |
| `hillclimb` | Multi-judge blinded A/B optimization (Quality, Simplification/UX, Benchmark) |

### 2. Synced Upstream Skills (`vendor/`, via `upstream.json`)

- **Workflow & review:** `t3dotgg/tstack` (`full-send`, `full-stop`, `sol-loop`, `council`, `file-pr`, …), `mattpocock/skills` (`writing-for-agents`, `grilling`, `grill-me`, `diagnosing-bugs`), `shadcn/improve`, `anomalyco/tear`, `ayghri/i-have-adhd`, preamble-stripped `garrytan/gstack` (`office-hours`, `plan-ceo-review`).
- **Design, copy, audio, video & search:** `emilkowalski/skills`, `pbakaus/impeccable`, `Leonxlnx/taste-skill`, `anthropics/skills` (`frontend-design`, `algorithmic-art`), `jakubkrehel/skills` (`better-ui`, `better-colors`), `ibelick/skills` (`extract-taste`, `create-design-md`), `Dammyjay93/interface-design`, `blader/humanizer`, `Leonxlnx/earshot` (`earshot`, `real-sound`), `Leonxlnx/cinetic` (`cinetic`, `cinetic-studio`), `wespreadjam/openaeo`.

### 3. Global Working Rules (`starter/`)

Install `starter/AGENTS.md` into your global Claude/Codex/Gemini files between bounded markers (`<!-- lestack:begin -->` … `<!-- lestack:end -->`) without touching existing rules:

```bash
npm run install:rules -- --dry-run   # preview
npm run install:rules                # write (creates .before-lestack backup once)
node scripts/install.mjs --rules --status     # read-only status check
node scripts/install.mjs --rules --uninstall  # byte-preserving removal
```

## Commands

```bash
npm run sync:update    # Pull latest upstream skills + pin SHAs + copy licenses + strip gstack
npm run validate       # Validate frontmatter, links, size budgets, no model names in skills, zero gstack leftovers
npm run install:dry    # Preview skill symlinks across Claude, Codex, Agents, OpenCode, Gemini
npm run install:skills # Symlink all skills into your local agent harnesses
npm run status         # Check linked skills
```
