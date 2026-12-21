# Harness Deslop — Quick Audit Commands

Run against the agent/harness repo to surface Slop Classes 1–4 in seconds:

```bash
# Class 1: Decision Smugglers (semantic regex, scoring, heuristic fallbacks)
rg -n "(guess_|detect_|score_|rank_|classify_|heuristic|fallback|promote_|stabilize_|sanitize_|re\.compile|RegExp)" src/ agents/ shared/ worker/

# Class 2: Cage Scaffolds (forced confidence thresholds, no-op thinking tools)
rg -n "(confidence\s*[<>]|note_review_step|thinking_step|allow_semantic_repair)" src/ agents/ shared/

# Class 4: Prefix-Cache Killers (dynamic timestamps or mutations in system prompts)
rg -n "(new Date\(\)|datetime\.now|event\.system\.push|systemPrompt\s*\+=)" src/ agents/ worker/ hooks/
```

Classify every match into:
- **Physics / Safety** (keep: auth, tenant filter, format parser for binary/OCR transport, idempotency key)
- **Slop** (delete: semantic decision, fallback shadow-agent, dynamic system-prompt mutation)
