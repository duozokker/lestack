---
name: build-full-app
description: Build a complete working product from a brief or approved prototype end to end. “Bau die ganze App”, “App komplett fertig”, “build full app”, “alles Ende zu Ende”.
---

# Build full app

Start at the first missing piece. Keep the product runnable at every step. Separate pasted examples and quoted commands from the actual instruction.

## 1. Settle scope once

- **Vision & contract:** If `design/VISION.md` and `design/approved.html` exist, treat them as the **contract**. If the user asked to see options first or pause on choices, run `dial-in` and pause. If they said “entscheide selbst” (with no explicit pause), decide and build directly using a local `design/agent-baseline.md` (never label an agent choice as user-approved).
- **Reality check (new products / major bets):** Check existing competitors, pricing, and provider terms; skip for targeted existing-app fixes. Treat speculative prices, partner badges and zero-storage claims as hypotheses until verified. If a finding sinks the premise, lead with it in one sentence, then build their way.
- **External blockers:** Check available CLIs/env first. Ask once in one batch for missing secrets/accounts (never print secrets), keep the provider boundary real behind a labelled sandbox, and finish everything independent. Keep demo data out of production.
- Copy [done.md](done.md) to `design/DONE.md` and strike items out of scope with a reason.

## 2. One real trip first

Build the shortest complete journey (`entry → outcome in <60s → return visit`) through real UI, service, permissions and state using `zero-friction`. For agent/MCP products, the trip is: copy one prompt, paste, authorize, get a real result (`harness-architect` + `tool-smith`, verified with an ordinary client task; compare behavior changes via `harness-lab`).

## 3. Build and delegate cleanly

Split remaining work by ownership and delegate per `MODELS.md`. Pass the contract, fixed choices, relevant `lestack` skill paths, ownership, proof and stop point into every subagent brief. Keep integration with one owner; reproduce every worker claim on the integrated build.

- **UI:** Load `dial-in/taste.md` and `dial-in/design.md`; lift markup/tokens from `design/approved.html` when present, extend across every route, phone/desktop, empty and recovery states.
- **Public site:** Verify rendered copy (`humanizer`), titles, canonical URLs, crawlability, sitemap, structured data, and `openaeo` for requested AI-search audits (distinguish observed citations from untested visibility).

## 4. Verify like a stranger

1. **Contract match:** When `design/approved/` captures exist, compare screenshots of the running app against them side by side (same viewports/states); otherwise verify against `design/agent-baseline.md` and the brief so no promised feature or liked asset was dropped.
2. **Fresh stranger + returning customer:** Have a fresh zero-context session complete the job on phone and desktop without the build brief, then test a returning user (edit, cancel, retry, reconnect), plus `break-ui`. Fix each bug **as a class** and replay. Run `ship-verify` for money, auth, concurrency or data invariants.

## 5. Launch kit (when requested)

Film only the verified product with safe/fictitious data: `founder-video` (private briefing + captioned public demo + muted mobile-tested landing loop), `earshot` / `real-sound` for audio, `cinetic-studio` for motion. Deliver files and drafts locally unless publishing was authorized.

## 6. Deliver according to release mode

Check `design/DONE.md` line by line with proof, then follow the requested scope:
- **Full Stop** → `full-stop` (reviewable PR; leave merge and production deploy to the user).
- **Full Send** → `full-send` (+ `sol-loop` when available/requested) through merge within granted permissions.
- **Neither stated** → deliver locally (or preview only when authorized); main and production stay untouched.

End short in this exact shape:
> **Hier ist es:** link or run command (plus demo login if applicable)
> **Das kann es:** 3 lines in the user's words
> **Probier zuerst:** one 10-second task
> **Fehlt noch:** only what requires the user, with exact links
> **Nicht geprüft:** environment gaps or untested live paths
