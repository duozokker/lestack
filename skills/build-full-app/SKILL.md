---
name: build-full-app
description: Build a complete working product from a brief or approved prototype end to end, automating setup and generating a Computer-Use handoff prompt for any remaining portal steps. “Bau die ganze App”, “Eine App erstellen”, “App komplett fertig”, “build full app”, “alles Ende zu Ende”.
---

# Build full app

Take the product as far toward live as the release mode and this machine allow, with minimal founder effort. Start at the first missing piece, keep the product runnable at every step, and separate pasted examples or quoted commands from the actual instruction.

## 1. Exhaust local context & settle scope once

- **Resume on receipt:** If a `SETUP_HANDOFF.md` receipt exists, start there: verify each item, replace its sandbox within the authorized release scope, and rerun the affected journey.
- **Vision & contract:** If `design/VISION.md` and `design/approved.html` exist, treat them as the **contract**. If the user asked to see options first or pause on choices, run `dial-in` and pause. Otherwise decide and build directly using a local `design/agent-baseline.md` (never label an agent choice as user-approved).
- **Reality & prior-art check (new products / major bets):** Check competitors, real vendor costs (from local notes/contracts if present), provider terms, and public user feedback from sister launches (e.g. Reddit threads). Skip competitor research for targeted existing-app fixes. Treat speculative prices, partner badges and zero-storage claims as hypotheses until verified. If a finding sinks the premise, lead with it in one sentence, then build their way.
- **Check authorized setup first:** Resolve release mode first (default local; `Full Stop` leaves production untouched). Check only relevant authorized project accounts, CLI status and config names (`railway`, `wrangler`/Cloudflare, `stripe`, `gh`, `resend`); reuse sister-repo **patterns** only (e.g. Clerk/Google auth flow), never cross-project secrets. Provision only explicitly authorized targets within scope. Keep missing external providers behind a real, labelled sandbox (zero demo data in production) and defer portal-only steps to `computer-use-handoff` at the end.
- Copy [done.md](done.md) to `design/DONE.md` and strike out-of-scope items with a reason.

## 2. One real trip + Zero-Friction Loop

Build the shortest complete journey (`entry → outcome in <60s → return visit`) through real UI, service, permissions and state. Then run **`zero-friction` (loop mode)** across entry, sign-in, core task and return visit on phone and desktop to cut clicks, fields and copy until the flow is dead simple without losing capability.

For agent/MCP products, the trip is: copy one prompt, paste, authorize, get a real answer (`harness-architect` + `tool-smith`). Verify the 1-prompt flow on **two fresh agents of different tiers** (one small/fast model + one frontier model) and compare behavior changes via `harness-lab`.

## 3. Build and delegate cleanly

Split remaining work by ownership and delegate per `MODELS.md`. Pass the contract, fixed choices, relevant `lestack` skill paths, ownership, proof and stop point into every subagent brief. Keep integration with one owner; reproduce every worker claim on the integrated build.

- **UI:** Load `dial-in/taste.md` and `dial-in/design.md`; lift markup/tokens from `design/approved.html` when present, extend across every route, phone/desktop, empty and recovery states.
- **Public site:** Verify rendered copy (`humanizer`), titles, canonical URLs, crawlability, sitemap, structured data, and `openaeo` for requested AI-search audits (distinguish observed citations from untested visibility).

## 4. Verify like a stranger (before filming)

1. **Contract match:** When `design/approved/` captures exist, compare screenshots of the running app against them side by side (same viewports/states); otherwise verify against `design/agent-baseline.md` and the brief so no promised feature or liked asset was dropped.
2. **Fresh stranger + returning customer:** Have a fresh zero-context session complete the job on phone and desktop without the build brief, then test a returning user (edit, cancel, retry, reconnect), plus `break-ui`. Fix each bug **as a class** and replay. Run `ship-verify` for money, auth, concurrency or data invariants.

## 5. Show it (only after palette, logo & UX are locked)

Every finished app or larger visible change ends with a short real-UI video; the full launch kit only when asked.

Film only the verified, visually locked product with safe/fictitious data — never render final videos before colors, logo and zero-friction flow are settled: `founder-video` (private briefing + captioned public demo + muted mobile-tested landing loop), `earshot` / `real-sound` for audio, `cinetic-studio` for motion. Deliver files and launch post drafts locally unless publishing was authorized.

## 6. Deliver & zero-touch handoff

Check `design/DONE.md` line by line with proof, then follow the requested scope:
- **Full Stop** → `full-stop` (reviewable PR; leave merge and production deploy to the user).
- **Full Send** → `full-send` (+ `sol-loop` when available/requested) through merge within granted permissions.
- **Neither stated** → deliver locally (or preview only when authorized); main and production stay untouched.

Whenever portal-only steps remain (domain purchase, third-party API keys, live Stripe/Clerk/OAuth clicks), automatically run **`computer-use-handoff`** and put only its inner copy-paste prompt into the slot below.

End short in this exact shape:
> **Hier ist es:** link or run command (plus demo login if applicable)
> **Das kann es:** 3 lines in the user's words
> **Probier zuerst:** one 10-second task
> **Computer-Use-Prompt:** ready-to-paste block for remaining portal/key/domain steps (or “keiner nötig”)
> **Nicht geprüft:** environment gaps or untested live paths
