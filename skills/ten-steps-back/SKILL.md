---
name: ten-steps-back
description: Recover the user's real product intent from raw history, prune drifted scope and simplify architecture. “10 Schritte zurück”, “lies alle meine Prompts”, “du bist abgedriftet”, “deeper, not bigger”.
---

# Ten steps back

Projects drift because every patch made sense locally. Recover the 10 % that actually carries the goal and cut the accumulated scope. *(For measured UX/click-reduction loops, hand off to `zero-friction`.)*

## 1. Recover the real intent

Read raw sources first: project docs, `design/VISION.md`, recent git history, and—when the user asks or opts in—their raw local prompt history:

```bash
python3 <this skill>/prompts.py --list
python3 <this skill>/prompts.py --project NAME > <scratch>/prompts.txt
```

Outside T3 Code, use the current harness's own transcripts. Keep prompt exports strictly in a private scratch directory (never commit them).

Weigh by recency: newer corrections override older ones unless clearly a one-off. Mentioned once is an observation; repeated across threads is a requirement. Write the **north star** in at most three sentences in the user's wording, citing the newest source date.

## 2. Audit scope against the north star

Inspect the running product cold, then classify every part:
- **Carries the north star** → protect it.
- **Requested and missing or regressed** → list with source quote.
- **Unrequested or unused** → deletion candidate (burden of proof is on keeping).
- **Two ways to do one thing** → keep one, delete the other.
- **Patch on a patch** → go one level up and fix the abstraction.

Ask for the 50× simpler design that deletes the work (reuse an existing tool, collapse to one model call, delete a screen).

## 3. Go deeper, not bigger

Pick the smallest end-to-end slice proving the north star. Name: (1) what a top specialist does here that wasn't asked, (2) the rawest primary source to start from, and (3) what external check proves the result right.

## 4. Report or execute

Summarize crisply:
1. **North star** (≤3 sentences)
2. **Deletions & simplifications** with real before/after numbers
3. **Missing requirements** with quotes
4. **Disagreements** (one sentence each)

If this was an audit/review request, end with `“Soll ich das alles direkt umsetzen?”` and keep doing independent read-only prep. If implementation was already requested, execute the reversible cuts directly and prove before → after behavior.
