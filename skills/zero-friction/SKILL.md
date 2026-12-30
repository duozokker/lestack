---
name: zero-friction
description: Simplify onboarding, workflows, agent products and UX to Apple AirPods 1-click standards, including iterative simplification loops and UX hillclimbs. “Zero friction”, “Zero friction loop”, “einfacher”, “weniger Text”, “die Nutzer wissen nicht, was sie prompten sollen”.
---

# Zero friction

**AirPods test.** Can someone who missed the demo get a useful result without help? Aim for under 60 seconds from the real entry point to usable evidence. Track first preview and first real result separately.

*(For recovering drifted product scope from past prompts, run `ten-steps-back` first. For visual exploration with clickable alternatives, use `dial-in`. To design a new product around agents, start with `ai-native-app`; this skill measures and cuts what exists.)*

## 1. Measure the real journey

Walk a cold start and a return visit. For a whole-app pass, map routes from navigation and code including secondary entry points, settings and failure paths. Mark what you actually exercised — a polished dashboard proves one screen. Protect approved layouts, workflows and brand assets.

Count decisions, typed fields, clicks, waits and context switches. Note where the user needs outside knowledge. Measure on the same device, data and starting state; label estimates. An extra click that prevents an expensive mistake can earn its place.

## 2. Remove one obstacle at a time

- **Delete the task before shortening it.** Reuse an existing connection, infer a reversible default or accept a familiar document via drag-and-drop. Ask only for uncertain exceptions; keep an override within reach.
- **Replace the blank prompt.** Show the highest-value next job with real context (“3 Belege fehlen · Entwurf prüfen” beats an empty chat). Keep free input for unusual work; offer one labelled example or 1-click import when empty.
- **Separate preview from commitment.** Show who, what changes, destination and consequence. Allow edit and cancel. Bind approval to the reviewed version. Keep required consent, identity checks and access boundaries.
- **Remove explanations by changing behavior.** One clear primary action; details beside the exception. Keep actions labelled, keyboard reachable and clear without motion, sound or color.
- **Design the second visit.** Resume unfinished work, show what changed and shorten repeat jobs. Preserve input through reconnects; offer the next useful recovery action in place.

For setup, team rollout, payments or recovery use [journey probes](journeys.md). When asked to implement, make the highest-impact cut directly.

## 3. Zero friction loop (and UX hillclimb)

For “loop” or “immer weiter vereinfachen”, run successive passes without pausing between rounds. For an explicit UX hillclimb, pair with [hillclimb](../hillclimb/SKILL.md) in Simplification mode using the same tasks, round budget and stop rules — a preference score never overrides a failed task.

1. **Freeze tasks & baseline:** Cover the common path, a returning user and one power-feature exception. Rank obstacles by frequency × effort; label guesses.
2. **Cut from the best verified version:** Remove the largest remaining piece of user work. For an agent tool, derive inputs from authorized context and do the lookup internally while keeping choices inspectable and editable.
3. **Replay & stress-test:** Replay from the same starting state, interrupt and resume, check phone width and realistic data. Count the **whole job** (prompts, retries, later corrections) and verify persisted state. Moving three clicks into settings or support is a regression.
4. **Keep or revert:** Keep only when effort drops or a demonstrated confusion disappears while every required capability stays reachable. Otherwise revert only this attempt and target the next obstacle. Log one line per round (`task | before → after | evidence | keep/drop`).
5. **Repeat until plateau:** Stop when no concrete obstacle remains, two consecutive attempts fail to improve, or the round budget ends. On whole-app passes, check untouched journeys before declaring a plateau.

Replay the winner against the original baseline. Report the biggest cut, before → after with evidence, remaining friction and untested paths. Distinguish your own walkthrough from observed user behavior.
