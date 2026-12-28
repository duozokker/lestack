---
name: ship-verify
description: Deep bug hunt using Formal Verification, model/property-based testing (anomalyco/tear / "Reaper"), and live E2E browser verification, then fix all verified bugs and ship clean to main/prod. Use when asked to "find all bugs", run "formal verification", run "tear"/"reaper", or ship production-hardened changes.
---

# Ship Verify (Formal + Tear + E2E → Main)

**Core rule:** Passing unit tests only prove what someone remembered to check. Hunt the bugs nobody anticipated, fix every confirmed bug cleanly, and ship proven work.

For a specific issue, use the same starting data, action and expected state before and after the patch. Record the failing observation first and replay on the integrated revision in the requested environment. For UI work compare the same viewport and state with redacted screenshots or a short clip; check persisted state separately. Give a fresh non-believer verifier the task and expected result while withholding the proposed fix (if solo, replay in a clean session and label it self-verified). Stop at proof for verification-only requests.

## 1. Map the critical invariants first

List the 3–7 invariants that must NEVER break in this codebase (money/math accuracy, tenant isolation, state-machine transitions, concurrency/double-submit, auth/permissions, data loss, silent swallows).

## 2. Three-layer bug hunt (parallelize via subagents when available)

1. **Formal Verification:** Model critical state machines, access rules, or financial/scheduling invariants formally (Z3 / SMT / exhaustive state check) to find unreachable states, race conditions, or contradictory transitions.
2. **Model-Based & Property Testing (`tear` / "Reaper"):** Load the `tear` skill (`anomalyco/tear`) when installed. Write focused `*.tear.ts` / PBT models driving the **real app** under shuffled concurrency and shrunk inputs. Prove the test catches a planted bug first, then capture exact replay tokens (`tpbt1_…` / `tpbt2_…`) for every real failure.
3. **Live E2E & Semantic Check:** Drive the real surface (Playwright browser / CLI / API) as a first-time user. Hunt contradictions on screen (header vs. counts, silent `return None`, wrong labels, buttons doing more/less than claimed).

## 3. Fix only confirmed bugs (zero slop)

- Reproduce every finding before editing. Unreproduced guesses are not bugs.
- Make the **smallest root-cause fix** plus a focused regression test (or saved `tear` replay case).
- Never add speculative guards, broad refactors, or redundant test bloat.
- For web apps, verify essentials before shipping: favicon, page title/OG metadata, basic SEO/GEO hygiene, and console-error-free load.

## 4. Ship clean to `main` (when full-send / ship is requested)

- Run full local verification suite (typecheck, unit, `tear`, E2E).
- Use `sol-loop` / `full-send` when appropriate; if remote CI stalls on an infra issue while local verification is 100 % green, report the local proof clearly and proceed per repo policy.
- Pass `clean-handoff`; bug hunts leave servers, browsers and databases behind.
- End with a crisp table: **Confirmed Bugs Found & Fixed** (`file:line`, root cause, replay/test proof) + **Deploy/Commit status**.
