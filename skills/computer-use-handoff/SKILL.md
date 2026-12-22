---
name: computer-use-handoff
description: Generate one self-contained, goal-driven prompt for a laptop Computer-Use agent (Codex/Claude) to buy domains, create portal-only keys, wire DNS/OAuth/Stripe/Clerk and close the loop with zero manual clicks. “Computer Use Prompt”, “hol die Keys und Domain”, “Setup-Prompt für meinen Laptop”.
---

# Computer-Use Handoff

Turn remaining external/browser setup steps into **one copy-paste-ready prompt** for the user's laptop Computer-Use agent, so the user does almost nothing by hand.

## 1. Respect release mode & check authorized scope first

Resolve release mode first (default local; `Full Stop` leaves production untouched). Check only relevant authorized project accounts, CLI status and config names (`railway`, `wrangler`/Cloudflare, `stripe`, `gh`, `vercel`, `resend`); reuse sister-repo **patterns** only, never cross-project secrets. Provision only explicitly authorized targets within scope, and put only genuine browser/portal/purchase steps into the handoff.

## 2. Collect exact specs (no guesswork)

For every remaining external step, resolve the exact technical contract from the codebase first:
- **Target identity:** exact account, project and target environment (preview/staging vs. production).
- **Domain & DNS:** ranked domain candidates, registrar preference, exact DNS records / CNAME / Cloudflare target.
- **Auth / OAuth / Billing / APIs:** exact app name, callback/redirect URLs, webhook endpoint URL + required events, required scopes/permissions, plan/price tiers, and **exact env variable names**.
- **Secret delivery sink:** exact secure command or target (`railway variables set`, `wrangler secret put`, `gh secret set`, or local untracked `.env`). **Never instruct pasting raw secrets into chat, git commits or shared wikis.**
- **Spend & safety boundaries:** state the exact authorized account/project/environment and spend ceiling inside the generated prompt. Require the Computer-Use agent to **pause before any purchase or recurring charge unless explicitly approved with a matching ceiling**, and pause for 2FA, CAPTCHAs or legal sign-off (never instruct bypassing CAPTCHAs or access controls).

## 3. Write goal-first, portal-resilient instructions

Portals change weekly — never write brittle “click button 3 on the left” scripts. For each task block state:
1. **Goal & Why:** what must exist when done and why the app needs it (so the Computer-Use agent adapts if the UI moved).
2. **Exact Values:** account/project/environment, URLs, variable names, scopes, events, domain targets.
3. **Secret Sink:** where the secret goes directly upon creation.
4. **Live Smoke Check:** one check proving the credential, domain or webhook works in the authorized environment.

## 4. Close the loop safely

End the generated prompt with a **handoff-back step**:
- Write **non-secret** completion facts (bought domain, env var names verified present, webhook/OAuth status, any remaining blocker) to the project's `SETUP_HANDOFF.md` (or linked Zack task / builder thread) so the build agent can **verify in the authorized environment and report readiness**. Never treat a handoff receipt as implicit production authorization.

## 5. Output format

- **Standalone:** two lines max (what is already done vs. what this prompt finishes), followed by **one single fenced prompt block** (in the user's language, zero filler).
- **Inside `build-full-app`:** place **only the inner prompt** into `build-full-app`'s `Computer-Use-Prompt` slot.
