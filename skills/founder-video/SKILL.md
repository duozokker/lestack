---
name: founder-video
description: Produce a studio-grade Founder Briefing walkthrough video (3–6 min), Social/Product Demo video, or launch video package with voiceover, real app captures, and mandatory frame/audio QA. Use when asked to create a walkthrough video, founder briefing video, launch video, or demo video.
---

# Founder & Product Video

Produce studio-grade videos end-to-end without unnecessary follow-up questions. Never ship a video blind. A stranger must know within five seconds what the product does, then follow one real case from start to finish.

Pick the mode from the user's request (default to **Founder Briefing** after major builds, **Social / Demo** for launch/LinkedIn/Reddit clips, **Progress Clip** for updates; a new app or major change gets both Founder Briefing and Social / Demo):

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
- Deliver the `.mp4` plus ready-to-post copy locally unless publishing was authorized.

## Mode C: Progress Clip (30–60s)

For long-running work, between the big videos: first the whole product in one shot, then what changed since the last clip in the real UI, then what comes next. Record today's build, never an older version or design. No visible change, no clip. For people outside the team show the benefit and leave out internals.

## Landing Loop & Launch Package

For a launch package capture once with fictitious accounts and cut separate versions: keep architecture and open issues in the private briefing; show the outcome in the first two seconds of the public clip; create a short seamless muted landing loop with a still poster and reduced-motion fallback tested on mobile.

Use `cinetic-studio` for new product films or `cinetic` for an existing Remotion kit. Use `earshot` for synthesized cues or `real-sound` for licensed recordings. Verify each export independently.

## Production & Audio Standards

- **References before script:** Watch three to five strong films of the same kind frame by frame and note hook, pacing, framing and how the story explains the product. Borrow the craft, not their characters, scenes or music. Then write the story in one sentence; if a stranger cannot retell it from a silent rough cut, fix the story before the graphics.
- **Visual stack:** Use the best available tool on the machine (`hyperframes`, `cinetic-studio`, Playwright real-app capture + FFmpeg, Remotion) — real captures + clean callouts, zooms, chapter lower-thirds, and brand-matched typography.
- **Voiceover:** Use an authorized configured voice or local TTS that sounds natural when you listen to it; captions and music beat a robotic voice. Verify availability before promising a provider. Cap paid rendering at €5 per video unless raised. **Never print, log, commit, or render API keys/secrets anywhere.** Write crisp speech in the audience's language, with the filmed UI in the same language (English for international launches, German for a private briefing) synced tightly to actual audio timestamps.

## Mandatory QA Loop (no blind delivery)

Verify every export before reporting done:
1. **Full listen-through (narrated exports):** One voice throughout, brand names and abbreviations pronounced right (spell phonetically for TTS), cursor and cuts land on the spoken word.
2. **Visual frame check:** Extract representative frames across every chapter (start, middle, transitions, UI screens, diagrams, end) and inspect them for clipped text, overlaps, blank/black frames, wrong numbers, blurry captures, or layout glitches.
3. **Audio & sync check:** Verify duration, zero clipping, clean ending, and voice-to-visual alignment; a muted loop must be understood without sound instead.
4. **Code-truth check:** Every shown feature and claim matches the actual built code — zero hallucinated capabilities.
5. **Fix & re-render** until every check passes cleanly.

## Deliverables

1. Rendered `.mp4` with exact path, duration, and resolution.
2. *(Mode A)* Compact `FOUNDER_BRIEFING.md`: 5-bullet architecture, URLs/paths/services (zero secrets), 5–8 customer/investor Q&As, exact list of remaining manual founder steps.
3. 3-line QA summary: what was inspected and fixed before final render.
