---
name: dial-in
description: Nail a product vision with clickable prototypes and synthetic data before writing product code. “Erst mal zeigen”, “lass uns brainstormen”, “Design nailen”, “Entwürfe”, “A, aber mit der Suche aus B”. Also (go to §5) when a demo, prototype or second design should go into an existing app, “übernimm die Demo”, “zwei Designs”.
---

# Dial in

Let the user touch working alternatives, mix what works, and freeze the winner as the build contract. Keep production files, services and release workflows untouched until they ask to build.

## 1. Read first

If `design/VISION.md` names another integrator, log the wish in `design/FEEDBACK.md` and stop here, no variants. Only the user can hand you that role.

Read the brief, latest corrections, screenshots, existing UI and [taste.md](taste.md). State the goal in one sentence: who opens this, what they want, what they feel afterwards. Keep existing assets and surfaces they already liked.

If the idea has a fatal flaw (cheaper rival, no demand, provider terms forbid it), say so in one sentence with evidence, then continue their way.

## 2. Build clickable alternatives

Pick the visual lead from [design.md](design.md). Build **3–4 clickable variants** around **the same task and believable sample data**. Each variant is a different product idea (e.g. ready-actions inbox vs. list vs. composer) **in its own visual world**: own layout, type and colour. The user picks idea and look separately, so make “Aussehen” a part on the board. Include the liked existing UI as Variant A when redesigning; an existing design system fixes the look and only the idea varies.

- Use [board.html](board.html) for multi-variant comparison (per-part picks, reset, `phone: true` for phone products, at most 3 preselected questions). For a quick single-screen check, a standalone self-contained HTML prototype works too.
- Every visible control must work with local state, including a plausible failure and recovery. Label sample data; no remote writes or real accounts.
- Exercise every variant end to end at desktop and phone width before showing it. Then put the first screens side by side: with the text blurred, a stranger still tells them apart. Redo any that could swap places.
- Show it via `html_preview` then `html_render` in T3 Code; elsewhere deliver the local HTML file. Give a 10-second task to try, name your pick in one line, and **stop and wait**.

## 3. Mix

Treat the newest reply as ground truth. Build the exact mix requested as Variant A of the next round; keep earlier liked variants reachable on the board and vary only what stays open. Stop once the user approves the whole direction (“das ist es”, “leg los”).

## 4. Freeze the contract

Save in `design/`:
- `approved.html` — the approved prototype
- `approved/` — desktop and phone screenshots of key/changed states
- `VISION.md` (<40 lines) — first line `Integrator: <one name or thread>. Everyone else builds to this file and only logs wishes in FEEDBACK.md, no drafts of their own. Demos enter only through dial-in §5.`, then goal sentence, what was picked and why, what was rejected and why, what stays untouched, open hypotheses, and one acceptance task
- `FEEDBACK.md` — the one inbox for team wishes (Slack, calls): date, who, screen, wish. A wish is not an approval; the integrator takes it into the contract or declines it there

Save durable project preferences in `design/VISION.md` (only edit shared [taste.md](taste.md) when explicitly asked to update global `lestack` defaults). Hand off to `build-full-app` when asked to implement.

## 5. Reconcile a demo or second design

Only the integrator does this, before any of the fork's code reaches the app. Pick the base (the running app unless the user says otherwise), list the fork's winners, get them approved like any mix (user away: deliver the list, leave the app alone), and update the contract. Mark the fork archived in `VISION.md` with its last commit and build nothing on it again; the app is built from the contract only. Its branches, PRs and files stay until cleanup is asked.
