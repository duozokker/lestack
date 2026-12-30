# Model Routing Sheet (Single Source of Truth)

Update models here when new generations drop — never hardcode model names inside skills. Quality over speed. Last checked: 2026-12-30. If that is over a month ago, or a major model has come out since, say so in one line and offer to compare the sheet with independent rankings and your own finished work. Never switch it unasked. Where a skill names its own reviewer or worker model, this sheet wins.

| Role | Default Model | Effort / Mode | Notes |
|---|---|---|---|
| **Orchestrator, only design owner** | Claude Opus 5.6 | High | Decides design and architecture, writes the briefs, integrates, reads every fast-subagent diff |
| **Implementer** | Claude Opus 5.6 or GPT 6.3 Astra | High | Coding, bug-hunting, video/frame QA. UI work also gets `dial-in/taste.md` and `design.md` |
| **Reviewer** | GPT 6.3 Astra, Gemini 4 Neon or Claude Opus 5.6 | High | Never the author's family, `sol-loop` included. Gemini 4 Neon for architecture, performance, UX friction and copy |
| **Council** | All seven: Claude Opus 5.6, Claude Fable 5.2, GPT 6.3 Astra, Gemini 4 Neon, plus Kimi, DeepSeek and GLM in their strongest variant on Artificial Analysis (now `opencode-go/kimi-k3.2-flash`, `opencode-go/deepseek-v4.1-flash-fast`, `opencode-go/glm-5.4`) | High | The default for every council, also where a skill says three. No weak fillers. Each reads the sources and answers alone first, then all debate directly with each other. Zero edits. A seat that cannot run is named with its reason, never filled silently. A verdict from the author's family is no independent review |
| **Hillclimb Judges** | Claude + GPT + Gemini, minus the author's family | High | Blinded, zero edits. The empty seat goes to another strong family the user approved; none, then judge with two and say so |
| **Fast Subagent** | `opencode-go/deepseek-v4.1-flash-fast` (no other DeepSeek) or Claude Sonnet | Fast | Only read-only exploration, codebase mapping, CI logs or tightly scoped mechanical edits. Returns evidence (`file:line`, raw output, diff), not a summary. No design or architecture decisions |
| **Production Runtime (EU / Budget)** | DeepSeek V4.1 Flash / Claude Sonnet | Medium | In shipped products, not for delegation. Paired with `domain-to-skill` + `harness-lab` `pass^3` |

**Fallback.** On a rate limit or false-positive refusal, give the same brief to another provider allowed in that role and say so. The reviewer still differs from the author. For a council, retry the same model through another provider; if that fails, report the missing seat and never seat a member twice. Nobody left: report the role as blocked.

**Design owner.** Named in line 1 of `design/VISION.md`, or of `design/agent-baseline.md` until a design is approved. Nobody named, and the user asked this session to build or design the product: take it if you run the orchestrator model, otherwise hand the design to one delegate that does. Write the name down before splitting work. Unless you are the recorded or explicitly assigned integrator, do what the user orders inside the contract, and log teammates' wishes and your own ideas instead of drafting or building them.

**Every brief** (a subagent sees nothing else):
- Its role's limits from the table, skill paths (passed on again with every further handover), fixed choices, ownership, proof, stop point.
- `Contract: design/VISION.md + design/approved.html. Integrator: <name>.` Then `You own design.` or `You do not own design; return design conflicts to the integrator.` If a file is missing, say so and name `design/agent-baseline.md`. Outside a product: `Contract: none`.
