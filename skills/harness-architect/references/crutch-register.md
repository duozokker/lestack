# Crutch Register Template

Every harness rule or tool added to compensate for a model limitation belongs here.
**Rule:** A crutch without a measured proof is suspect. On every model upgrade, re-run the proof and delete every crutch that no longer earns its keep.

```markdown
# Crutch Register

| Crutch | Location | Model weakness it compensates for | Measured proof (with vs. without) | Target model | Removal trigger |
|---|---|---|---|---|---|
| Tool output file-offload >6 KB | `hooks/tool-after.ts` | Long JSON lists cause counting errors (3/3 failed on 62 items) | 3/3 pass with file-offload vs 0/3 raw | DeepSeek V4.1 Flash | Target model passes 60+ row extraction 3/3 raw |
| Separate recalculation evaluator | `hooks/idle-eval.ts` | Arithmetic slips in generated spreadsheets | Caught 4/4 planted errors; +0.08€ / +25s | Budget tier | Generator passes 3/3 on planted-error suite solo |
```
