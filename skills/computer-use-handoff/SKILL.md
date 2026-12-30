---
name: computer-use-handoff
description: Generate one self-contained, goal-driven prompt for a laptop Computer-Use agent (Codex/Claude) to buy domains, create portal-only keys, wire DNS/OAuth/Stripe/Clerk and close the loop with minimal manual steps. “Computer Use Prompt”, “hol die Keys und Domain”, “Setup-Prompt für meinen Laptop”.
---

# Computer-Use Handoff

Turn remaining external/browser setup steps into **one copy-paste-ready prompt** for the user's laptop Computer-Use agent, so the user does as little as possible by hand.

## 1. Scope to genuine portal blockers

Resolve release mode first (default local; `Full Stop` leaves production untouched). Provision only explicitly authorized targets within scope on this machine; put only genuine browser, portal or purchase steps into the handoff. If a single key is all that is missing, finish everything else first, then ask for it in a private input field or the provider's secret page, naming the exact key, rights and place.

## 2. Collect exact specs (no guesswork)

For every remaining external step, resolve the exact technical contract from the codebase first:
- **Target identity:** exact account, project and target environment (preview/staging vs. production).
- **Domain & DNS:** ranked domain candidates, registrar preference, exact DNS records / CNAME / Cloudflare target.
- **Auth / OAuth / Billing / APIs:** exact app name, callback/redirect URLs, webhook endpoint URL + required events, required scopes/permissions, plan/price tiers, and **exact env variable names**.
- **Secret delivery sink:** a sink reachable from the laptop, passed via stdin or hidden prompt and never as a CLI argument (`railway variable set KEY --stdin`, `wrangler secret put KEY`, `gh secret set KEY -R owner/repo` with explicit project/service/environment flags; untracked `.env` only when the build runs on that same machine). First check that CLI's login and target, else use the provider's secret UI. Use portal copy buttons; **never type, echo, screenshot, log or paste raw secrets into chat, git commits or shared wikis.**
- **Spend & safety boundaries:** state the exact authorized account/project/environment and spend ceiling inside the generated prompt. Require the Computer-Use agent to **pause before any purchase or recurring charge unless explicitly approved with a matching ceiling**, and pause for 2FA, CAPTCHAs or legal sign-off (never instruct bypassing CAPTCHAs or access controls).

## 3. Write idempotent, goal-first instructions

Portals change weekly — never write brittle “click button 3 on the left” scripts. For each task block state:
1. **Existing state first:** check whether the domain, key, webhook or OAuth app already exists; reuse it, never create a second (safe on re-run after 2FA pauses).
2. **Goal & Why:** what must exist when done and why the app needs it (so the agent adapts if the UI moved).
3. **Exact Values & Secret Sink:** account/project/environment, URLs, variable names, scopes, events, domain targets and secure sink.
4. **Live Smoke Check:** one check proving the credential, domain or webhook works in the authorized environment.

## 4. Close the loop safely

End the generated prompt with a **handoff-back step**:
- Write **non-secret** completion facts (bought domain, env var names verified present, webhook/OAuth status, any remaining blocker) to `SETUP_HANDOFF.md` (or linked Zack task / builder thread) where the builder can read it; otherwise print it as one block to paste back. The builder resumes from the receipt, **verifies in the authorized environment and reports readiness** — never treat a receipt as implicit production authorization.

## 5. Output format

- **Standalone:** two lines max (what is already done vs. what this prompt finishes), followed by **one single fenced prompt block** (in the user's language, zero filler).
- **Inside `build-full-app`:** place **only the inner prompt** into `build-full-app`'s `Computer-Use-Prompt` slot.
