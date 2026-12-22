---
name: founder-video
description: Produce a studio-grade Founder Briefing walkthrough video (3–6 min) or Social/Product Demo video with voiceover, real app captures, and mandatory frame/audio QA. Use when asked to create a walkthrough video, founder briefing video, launch video, or demo video.
---

# Founder & Product Video

Produce studio-grade videos end-to-end without unnecessary follow-up questions. Never ship a video blind.

Pick the mode from the user's request (default to **Founder Briefing** after major builds, **Social / Demo** for launch/LinkedIn/marketing clips):

## Mode A: Founder Briefing Walkthrough (3–6 min)

Goal: The founder was not watching every implementation detail and must never feel "lost" explaining the product to customers, team, or investors.

**Six chapters (tight, zero filler):**
1. **Executive Summary (30–45s):** What the product is, core problem solved, what changed.
2. **Real Customer Journey End-to-End (60–120s):** Website → Download/Start → Onboarding → First Aha using **real screens/recordings** of the running app.
3. **Feature & Power Tour (45–90s):** Key workflows, AI features, team/roles, updates — always **user benefit first**, UI click second.
4. **Under the Hood (45–60s):** Clean animated architecture diagram (stack, local vs. cloud, data flow, security) + the 3–5 key decisions and **why**.
5. **Quality, Tests & Fixed Pitfalls (20–30s):** What was verified, which real bugs/edge cases were killed.
6. **Founder Handoff (20–30s):** Clean split between **100 % ready** vs. the few remaining manual founder steps (live keys, DNS, signing, go-live).

## Mode B: Social / Product Demo Video (30–90s)

- Open with a **3-second visual + verbal hook** showing the pain disappearing.
- Show real UI + motion graphics (Apple keynote meets modern SaaS launch — zero static slides, zero terminal scroll).
- Deliver the `.mp4` plus ready-to-post copy (and optional asset ZIP if requested).

## Landing loop and launch package

For a launch package capture once with fictitious accounts. Cut separate versions. Keep architecture and open issues in the private briefing. Show the outcome in the first two seconds of the public clip. For the landing page create a short seamless muted loop with a still poster and reduced-motion fallback. Test it in place on mobile.

Use `cinetic-studio` for new product films or `cinetic` for an existing Remotion kit. Use `earshot` for synthesized cues or `real-sound` for recorded audio with documented rights. Verify each export independently.

## Production & Audio Standards

- **Visual stack:** Use the best available tool on the machine (`hyperframes`, Playwright real-app capture + FFmpeg, Remotion) — real screenshots/recordings + clean callouts, zooms, chapter lower-thirds, and readable typography matching the product's brand.
- **Voiceover (autonomous key lookup):**
  - Use an authorized configured voice or local TTS. Check availability before promising a provider.
  - For authorized paid rendering stay within the user budget, capped at €5 per video unless raised.
  - **Never print, log, commit, or render API keys/secrets anywhere.**
  - Write crisp spoken German (or English for English products): short sentences, direct, energized, zero marketing fluff. Sync visual cuts tightly to actual audio timestamps.

## Mandatory QA Loop (no blind delivery)

After rendering, verify every video before reporting done:
1. **Visual frame check:** Extract representative frames across every chapter (start, middle, transitions, UI screens, diagrams, end) and inspect them (directly or via a native video-capable model) for clipped text, overlaps, blank/black frames, wrong numbers, blurry captures, or layout glitches.
2. **Audio & sync check:** Verify duration, non-silent audio track, zero clipping, clean ending, and voice-to-visual alignment.
3. **Code-truth check:** Every shown feature and claim matches the actual built code — zero hallucinated capabilities.
4. **Fix & re-render** until every check passes cleanly.

## Deliverables

1. Rendered `.mp4` with exact path, duration, and resolution.
2. *(Mode A)* Compact `FOUNDER_BRIEFING.md`: 5-bullet architecture, URLs/paths/services (zero secrets), 5–8 customer/investor Q&As, exact list of remaining manual founder steps.
3. 3-line QA summary: what was inspected and fixed before final render.
