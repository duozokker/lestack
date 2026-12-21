# Model Routing Sheet (Single Source of Truth)

Update models here when new generations drop — never hardcode model names inside skills.

| Role | Default Model | Effort / Mode | Notes |
|---|---|---|---|
| **Orchestrator / CEO** | Claude Fable / Opus / GPT Astra | High | Delegates execution, synthesizes decisions |
| **Core Builder / Worker** | GPT 6.3 Astra | Medium–High (Fast) | Default coding, bug-hunting, video/frame QA |
| **Fast / Trivial Execution** | Claude Sonnet | Default | Boilerplate, small edits, simple lookups |
| **High-Taste UI / Design** | Claude Opus 5.5 | High / XHigh | Always pass Emil + Impeccable + Taste skills |
| **UX Friction / Copy / Perf Review** | Gemini 4 Neon | High | Zero-friction audits, copy tightness, perf |
| **Code Review (`sol-loop`)** | GPT Sol / Astra | High | Cross-family independent diff reviewer |
| **Council / Hillclimb Judges** | 3 distinct families (Claude + GPT + Gemini) | High | Blinded A/B judging, zero edits |
| **Production Runtime (EU / Budget)** | DeepSeek V4.1 Flash / Claude Sonnet | Medium | Paired with `domain-to-skill` + `harness-lab` `pass^3` |
