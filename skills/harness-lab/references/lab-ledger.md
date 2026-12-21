# Harness Lab Ledger

## Experiment Frame
- **Target:** `<harness / skill / tool / repo>`
- **Candidate A (Baseline):** `<model + commit/version>`
- **Candidate B (Challenger):** `<model + variant>`
- **Train cases (N):** `<paths/ids>`
- **Held-Out cases (M):** `<paths/ids — never read by optimizer>`
- **Judge model & license check:** `<model> — passed 1/1 good, caught 2/2 planted bugs`
- **Guards:** cache hit % >= baseline, no deterministic oracle regression, net complexity/cost bounded

## Iteration Log
| Iter | Change (1 line) | Train `pass^3` | Cache % | Avg s | Avg € | Guards | Decision |
|---:|---|---:|---:|---:|---:|---|---|
| 0 | Baseline | | | | | — | BASELINE |

## Rejected-Edit Buffer (do not retry)
- `<edit summary>` — reverted because `<exact failure/guard trip>`

## Held-Out Promotion Gate
| Split | Baseline `pass^3` | Winner `pass^3` | Delta Cost | Delta Latency | Promote? |
|---|---:|---:|---:|---:|---|
| Train | | | | | |
| Held-Out | | | | | |
