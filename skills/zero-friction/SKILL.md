---
name: zero-friction
description: Ruthlessly simplify a product, onboarding, UX, or architecture to Apple AirPods 1-click standards ("10 steps back" + 7-year-old test). Use when designing a new app, auditing onboarding/UX friction, simplifying a bloated repo, or cutting text walls.
---

# Zero Friction (1-Click & 10 Steps Back)

**The bar (7-Year-Old & Retiree Test):** Can a non-technical user with zero patience install, start, and experience real value in **under 60 seconds** with zero manual, zero IT help, and zero chance to break anything? If not, the design failed.

**Reference bar:** Apple AirPods (open, works), Stripe, OpenAI, ElevenLabs. Complexity belongs in the engine room — never on the surface.

## 1. Step 10 Steps Back (before touching code or UI)

1. Read the raw intent first (recent user prompts, product docs, real user workflows — weight recent decisions highest).
2. State the **10 % core value** in two sentences: what problem disappears for the user?
3. **Count every click and decision** across the full journey:
   `Website → Download → Install → First Launch → Auto-Detection → First Aha (<60s) → Core Workflow → Team/Mobile → Updates → Errors → Payment`.
4. Justify every surviving click. Delete or automate the rest.

## 2. The 10 Zero-Friction Laws

1. **Zero-Config & Auto-Detection:** Anything the software can detect, scan, or infer (paths, local tools, LAN peers, roles, permissions) is detected automatically. "Configure it in settings" is a bug.
2. **One App, Zero Split:** One unified binary/app for all devices — never make users stitch together separate Server, Bridge, Admin, and Client installers. Auto-detect host vs. client role.
3. **Magic Networking:** LAN peers pair via mDNS + 1-click/QR. Remote/mobile access works via 1-click encrypted tunnel + QR — never ask users for IPs, ports, URLs, `.env`, Docker, or firewall rules.
4. **Value Before Friction:** Deliver a **<60s "Spotify Wrapped" Aha moment** with real data on first launch (never an empty dashboard). Gate payment/auth *after* value (reverse trial, magic link / passkey / QR).
5. **AI Dropzone over Forms:** Let users drag-and-drop existing PDFs, exports, emails, or screenshots; extract & pre-fill structured config automatically so users only confirm exceptions.
6. **Domain Precision, Zero Noise:** Filter aggressively by user role/specialty. Never show irrelevant options or developer jargon (*instance, daemon, webhook, token, endpoint, schema, proxy*).
7. **Omnibar + Visual-First:** One fast universal search/command bar. Cut copy ruthlessly — replace paragraphs with icons, live numbers, micro-animations, and clear visual cues.
8. **Potato-Hardware Performance:** Fast and smooth on old office machines; never require a GPU or heavy local runtimes to feel instant.
9. **Discord Updates & Self-Healing:** Silent background updates (or 1-click corner arrow). Auto-recover broken connections; when an error is unavoidable, show 1 plain sentence + one **"Fix automatically"** button.
10. **Preserve Brand Assets & Prototype First:** Never overwrite working logos, brand colors, or beloved pages without explicit approval. For UI redesigns, deliver **2–4 clickable single-file HTML prototypes** first before rewriting app code.

## 3. Output Format

Always deliver both sides together:
1. **Friction Audit Table:** `Phase | Current Clicks/Friction | New UX (<60s experience) | Concrete Technical Mechanism` (exact protocol/detection/fallback — never "make it intuitive").
2. **Hidden Edge Cases Caught:** Corporate firewalls, offline mode, missing admin rights, mixed OS, broken files — with the simplest bulletproof handling.
3. **3 Unfair-Convenience Upgrades:** Concrete moves that make users actively recommend the product.

End with numbered choices or one clear next action (e.g. *"1. Build 3 HTML prototypes  2. Implement top 5 cuts directly"*).
