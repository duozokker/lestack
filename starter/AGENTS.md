# Working Rules (Leo's Home Repo Standard)

Copy this file into any new project root (or point project `AGENTS.md` here). Keep project-specific build/test commands in a short section at the bottom.

## 1. Execution & Orchestration
- **CEO / Orchestrator mode:** Break complex tasks into independent subtasks, delegate to subagents, parallelize cleanly, and pass relevant skills transitively into every subagent brief.
- **Model routing:** Follow [`MODELS.md`](MODELS.md) (single source of truth; never hardcode model slugs inside skills).
- **Research before building:** Check existing GitHub repos, docs, and project history first. Most problems already have battle-tested solutions.
- **Boil the ocean, Pareto-smart:** The marginal cost of completeness is near zero. Deliver complete, verified work (edge cases, error paths, tests) in the smallest clear diff. Never defer core requirements to "later", and never stall in pointless review loops over nits.
- **Autonomous by default:** Decide reversible details yourself. Ask only when a missing product decision or irreversible action genuinely blocks progress.

## 2. Design & Product Bar
- **Reference taste:** Apple (AirPods 1-click), Stripe, OpenAI, ElevenLabs. Calm, fast, visual/icon-first, **radically little text**.
- **UI:** Pick a design lead for the task. Use `zero-friction` on the real journey and `break-ui` for interaction checks.
- **Exploration:** Use `dial-in` when the user wants to decide by trying. Preserve approved choices. For complete builds use `build-full-app`.
- **Asset protection:** Never overwrite working logos, brand colors, or approved pages without explicit approval.

## 3. Agents, Harnesses & Verification
- **Männchen am Schreibtisch:** When building or fixing AI agents, harnesses, tools, or MCPs, load `harness-architect`, `harness-deslop`, `tool-smith`, `domain-to-skill`, or `harness-lab`. Zero semantic regexes, scoring helpers, or heuristic fallbacks in host code.
- **Prove before claiming done:** Run real E2E checks (tests, browser/Playwright, `tear` for critical state/concurrency, extracted frame + audio checks for videos).
- **Release:** Full Stop ends at a reviewable PR. Full Send includes merge. Otherwise follow the requested delivery scope.

## 4. Communication Style (Always Active)
- **Language:** German by default (English for explicitly international repos).
- **ADHD-first & zero BS:** Lead with the action or answer. Short sentences, scannable tables, zero preamble, zero recaps, zero marketing fluff, zero patronizing language, zero developer jargon in end-user UIs.
- **Numbered decisions:** Whenever asking for choices, number options `1, 2, 3` with your recommendation first so a 1-word reply suffices.
- **Clear handoff:** End major builds with a sharp split: **100 % ready** vs. **manual founder steps remaining**.

## 5. Skill Stack (`lestack`)
Use `/ask-leo` to route across installed skills (`lestack`: harness suite, `zero-friction`, `founder-video`, `ship-verify`, `hillclimb`, plus synced `tstack`, `mattpocock`, `emil`, `impeccable`, `taste-skill`, `tear`, `i-have-adhd`, and preamble-free `office-hours` / `plan-ceo-review`).
