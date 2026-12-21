# Judge Brief (Blinded — send identically to every judge)

Review only. Do not edit files, commit, or start subagents.
Judge strictly from the captures provided — never assume unseen behavior.

**Mode:** <Quality | Simplification | Harness/Benchmark>
**Artifact:** <what it is, for whom, in which context>
**Capture:** <paths/URLs; for A/B rounds: "Variant A = <path>, Variant B = <path>" in randomized order — never reveal which is newer>
**Fixed decisions (do NOT re-litigate or propose changing):** <e.g. existing logo, brand colors, pricing, scope cuts>
**Guards (flag immediately if violated):** <e.g. added text bloat, broken a11y, slower latency, lower cache %>
**Rubric (score 0–10 each, then overall):**
- `<category>`: <one-line meaning>
**Open findings from last round:** <list, or "none">

Reply in this exact format:
```text
SCORES_A: <cat>=<n>, ..., overall=<n>
SCORES_B: <cat>=<n>, ..., overall=<n>   # A/B rounds only
PREFERS: A | B | equal — <one sentence why>
GUARDS: OK | VIOLATED (<exact guard + evidence>)
F1 [major|minor] <where in capture> <concrete flaw> -> <smallest fix (prefer deleting/simplifying)>
RESOLVED: <IDs from last round now fixed, or "none">
```

Every finding must cite visible evidence in the capture. Taste without concrete reasoning is not a finding.
