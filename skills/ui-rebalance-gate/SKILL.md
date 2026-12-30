---
name: ui-rebalance-gate
description: Fit new features into an existing screen by the job they do there instead of stacking them on top, and catch the drift many small additions cause. Use when adding a feature, card, banner, section or control to an existing screen, and on “nicht einfach oben drauf”, “das Neue ist zu prominent”, “schon wieder ein Banner”, “die Seite ist überladen”, “bring die Seite wieder ins Gleichgewicht”, “feature slop”, “too prominent”, “rebalance the UI”.
---

# UI rebalance gate

Attention on a screen is a fixed sum, and it belongs to the job its user came to do. A request says what to build and maybe where, never how loud. So an addition gets the weight of whatever does the same job there; anything more is taken from something else.

Every single step looks fine, only the pile does not. Always compare with the **last state the user approved**, never with your last turn. Nothing approved on record: use the version before this run of requests, or today's, and say so.

*(Does the feature belong in the product at all: `ten-steps-back`. Fewer clicks: `zero-friction`. Restyling: `impeccable`.)*

## 1. Place it by job, before code

Name the screen's job. Then ask: **which decision or answer on this screen changes if the addition disappears?**

- **One does.** Put it among the things that do that job, in their form, size and order. PayPal is one more row under payment methods. Looking alike is not doing the same job.
- **None does** (setup, settings, promotion, a tool for elsewhere). It lives where its kind lives. “Add it here” means reachable from here, through **one** quiet entry in an existing menu or after the content. The screen has at most one such entry: if there is already a line or link for another feature like this, merge both into it (“More: payments, referrals”) instead of adding a second. Tell the user in one sentence where the feature lives.

An on-job addition with an obvious place and room for it: build it like its siblings and stop here.

## 2. Count against the approved state

Same data and state, at the smallest and largest supported size:

| Count | Limit |
|---|---|
| Where the job's first content starts | not later |
| Elements in the screen's loudest form (solid buttons, banners, badges) | not more |
| Sections visible by default | only more if step 1 named a decision |
| Groups that fit before | none wraps, scrolls or truncates |

If the user explicitly wants it prominent, that is a swap: name what gets quieter or leaves, and the counts still hold. A state that blocks the job (failed payment, missing consent) may lead while it lasts.

## 3. Cold read

A fresh judge gets **only the new screenshots** under neutral file names, no code, chat or old version:

> What is this page for? What on it does not serve that, or looks bolted on, and why? “Nothing” is a valid answer.

## 4. Verdict

**Fail** if a count breaks its limit, the judge misses the job, or the judge calls anything added since the approved state off-job or bolted on. The shared entry is exempt. Then move, merge or demote it; a recolored banner is still a banner. Never pay with status, undo, confirmations, labels people would have to guess, or data experts compare.

Still failing after three rounds: hand it over labelled failed. No separate judge: labelled unverified.

Asked to rebalance without a new feature? Put every section through the question in step 1; the judge's answer then counts for every element. For a whole app, also list each recurring thing (menu, list, form, dialog, accent colour) with every form it takes across screens, and keep one.

Report per screen: `approved → now for each count | the judge's words | what moved where`, with both screenshots.
