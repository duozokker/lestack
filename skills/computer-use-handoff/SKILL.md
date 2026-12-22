---
name: computer-use-handoff
description: Generate one self-contained, goal-driven prompt for a laptop Computer-Use agent (Codex/Claude) to buy domains, create portal-only keys, wire DNS/OAuth/Stripe/Clerk and close the loop with zero manual clicks. “Computer Use Prompt”, “hol die Keys und Domain”, “Setup-Prompt für meinen Laptop”.
---

# Computer-Use Handoff

Turn every remaining external/browser setup step into **one copy-paste-ready prompt** for the user's laptop Computer-Use agent, so the user does almost nothing by hand.

## 1. Exhaust this machine first

Before writing the handoff, check every local CLI, account, env and sister repo (`railway`, `wrangler`/Cloudflare, `stripe`, `gh`, `vercel`, `resend`, Clerk/DNS configs, local notes/Zack). **Provision everything this machine can already do.** Put only genuine browser/portal/purchase blockers into the handoff.

## 2. Collect exact specs (no guesswork)

For every remaining external step, resolve the exact technical contract from the codebase first:
- **Domain & DNS:** ranked domain candidates, registrar preference, exact DNS records / CNAME / Cloudflare target.
- **Auth / OAuth / Billing / APIs:** exact app name, callback/redirect URLs, webhook endpoint URL + required events, required scopes/permissions, plan/price tiers, and **exact env variable names**.
- **Secret delivery sink:** exact secure command or target (`railway variables set`, `wrangler secret put`, `gh secret set`, or local untracked `.env`). **Never instruct the agent to paste raw secrets into chat, git commits or shared wikis.**
- **Spend & safety boundaries:** state the pre-authorized budget/domain ceiling and explicit pause triggers (irreversible purchases above ceiling, 2FA/CAPTCHA/human verification, or legal sign-off). Never instruct bypassing CAPTCHAs or access controls.

## 3. Write goal-first, portal-resilient instructions

Portals change weekly — never write brittle “click button 3 on the left” scripts. For each task block state:
1. **Goal & Why:** what must exist when done and why the app needs it (so the Computer-Use agent can adapt or look up current docs if the UI moved).
2. **Exact Values:** URLs, variable names, scopes, events, domain targets.
3. **Secret Sink:** where the secret goes directly upon creation.
4. **Live Smoke Check:** one command or check proving the credential/domain/webhook works right now.

## 4. Close the loop automatically

End the generated prompt with a **handoff-back step**:
- Write **non-secret** completion facts (bought domain, verified env var names present, webhook/OAuth status, any remaining blocker) to the project's `SETUP_HANDOFF.md` (or linked Zack task / builder thread) so the build agent can immediately run live end-to-end verification and flip from sandbox to production.

## 5. Output format

Reply with:
1. Two lines max: what you already set up yourself vs. what this Computer-Use prompt finishes.
2. **One single fenced prompt block** (in the user's language, direct, generous autonomy within stated limits, zero filler) ready to copy-paste straight into the laptop Computer-Use agent.
