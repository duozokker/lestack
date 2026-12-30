---
name: ai-native-app
description: Design low-friction, AI-native products that people and their agents use together. Covers one-paste setup, sign-in, payment and feedback in the chat, handing work between people, agents and devices, and a measured growth loop. Use for new AI apps, MCP products and agent platforms, and on “ein Prompt und es läuft”, “Agents sollen sich selbst onboarden”, “mehr Nutzer”, “SEO”, “mehr Sichtbarkeit” for a product.
---

# AI-native app

**Core rule:** The person says once what they want. The agent does the work, the product keeps the context, and either of them can continue anywhere.

Only growth or search visibility for something that exists? Read [growth.md](growth.md) and skip the rest.

## 1. Choose where the person works

| Place | Choose it when | Build |
|---|---|---|
| **In the background** | A chore comes back and its right result is clear | Access once, then finished work and a short list of exceptions. |
| **Their own agent** | The value is data or an action inside a chat | Tools and a setup page, no dashboard. Follow [self-serve.md](self-serve.md). |
| **Your app** | They must see, compare, draw or decide | Screens with ready jobs; the agent works behind them. |
| **Both** | A team or lasting work | One account, one state, the same actions in both. |

Take the highest row that does the job. Add a second place when a real task needs it, not for completeness.

## 2. Give the agent the work

- **The person gives the goal, taste, sign-in, money and the final yes to what cannot be undone.** Setup, lookup, filling in, retrying and cleaning up belong to the agent. For anything else inside the given scope, decide, say it in one line and keep it reversible.
- **Take over the whole chore.** Start from the event itself (a mail arrives, money moves), work through the past once where the person allowed it, with a preview before anything is sent or changed, and ask only for what nobody can look up; then remember the answer. Interrupt only when the person is needed, but always show the last run, what it did and what failed. Report the share of cases finished without them, and what keeps the rest open.
- **Create no new upkeep.** A tool that must be fed, prompted or watched has only moved the work. It notices a broken connection itself, repairs what it can and asks for one click when only the person can help. Accounts connect with a button and the provider's own consent page, not with pasted tokens. Test a second cycle in which nobody opens the app; a missed event, a silently expired sign-in or a needed nudge fails it.
- **One general way instead of a script per site.** For many portals, formats or vendors, give the agent good tools and let it read what is there (`harness-architect`). Test it on unseen sites (`harness-lab`), with authorised test accounts and within each site's terms.
- **Agents get the same actions as people,** under their own name, with their own limited rights and the same approval steps. A button without a matching action leaves the agent stuck.
- **Show the work, not the machinery:** what runs now, for whom, what waits for a person, and a stop button. Many people cannot write a good prompt, so `zero-friction` replaces the empty box with the next useful job.

## 3. Let the context travel

- **The task carries everything:** goal, decisions and their reasons, files, state, next step. A colleague, another agent or another device continues from it without asking again. Test it with a fresh agent that sees only the task.
- **Every client is complete for its job.** A phone or tablet needs no paired computer and keeps a draft through a lost connection. Add offline work where the job needs it.
- **An event wakes the agent.** A message sent in the product that waits until someone types “continue” in the chat is a broken product. Where a client cannot be woken, use the fallback in [self-serve.md](self-serve.md), section 3.
- **Stay neutral.** Use open protocols and plain files, so any agent, model and machine fits. Handing over work never hands over secrets or more access than the receiver has.

## 4. Stay light

- **Set a ceiling for what an agent must load:** number of tools and characters of instructions. Measure it on the wire. A new feature fits into an existing tool, replaces something, or shows with a real task why it needs its own (`tool-smith`).
- **New features do not go on top.** Place them with `ui-rebalance-gate`. A long autonomous run ends with a pass that removes proven dead code and duplicates, never a working feature only because no test uses it.
- **React at once,** even when the work takes longer, and compare speed before and after on the slowest supported device.

## 5. Install like normal software

One download or one command. It has a real name, icon and signature, opens no stray terminal, updates itself, and replaces its own older copies instead of refusing to install beside them, keeping user data, settings and a way back. Show the correct logo of each connected product, within its brand rules.

## 6. Build it in this order

1. Write the lazy path: what they paste, click and see until the first result, then the next day.
2. Copy and adapt existing parts with `open-source-first`.
3. Build that one path for real (`build-full-app`), then cut it with the `zero-friction` loop.
4. Test the whole way, including failures, in every client you name ([self-serve.md](self-serve.md), section 7).
5. When people come back on their own, start the [growth loop](growth.md).

**Done when** a stranger gets a first result from one paste or click, a fresh agent can take over a half-finished task, and the agent-facing size is under its ceiling.
