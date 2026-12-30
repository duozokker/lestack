# Growth loop

For a product that already gives strangers a first result. It runs every week with little of the owner's time, keeps what brings people who stay, and stops the rest.

## 1. The limit comes first

**Nothing here may risk a penalty from a search engine or an AI answer system.** If the safe answer is “leave it as it is”, that is a good result. Before publishing, check the current [Google spam policies](https://developers.google.com/search/docs/essentials/spam-policies) and [Bing guidelines](https://www.bing.com/webmasters/help/webmaster-guidelines-30fba23a). In practice:

- **No page exists only to rank.** Add one when it answers a question none of your pages answers, with a tested setup, result or data of your own. Swapping only the tool, platform or language is not a new question: extend the existing page. Never generate a tool × platform × language matrix or set a page quota; that is how scaled content and doorway abuse look. Google's [guide for AI search](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide) applies the same rule to pages made for every wording of a question, and says `llms.txt` does not affect its ranking: write it for the agents that read it.
- **The same facts for everyone.** Never switch content because the visitor is a crawler or an AI. Instructions to agents live only on the public setup page; indexed pages hold facts for readers. Structured data states only what the page shows.
- **Nothing reworded, nothing written for the machine.** Do not republish or lightly rewrite other people's text. No repeated keywords, no phrases made to trigger citations.
- **One address per content.** HTML variants, also tagged ones (`/?from=`), carry a canonical tag; a moved page gets a 301. The setup page with its `setup.md?from=` addresses and `.md` copies send `X-Robots-Tag: noindex` instead, never both, and stay open to crawlers, or nobody reads the header. An address people read never sends `noindex`, not even when it answers an agent in Markdown. Only live canonical pages go into the sitemap (drop removed or redirected ones; change `lastmod` only on real changes); send added, changed or removed canonical URLs to [IndexNow](https://www.indexnow.org).
- **Translate what already works,** when people use that language and you can serve them: checked by a fluent person, not only by the model that wrote it, setup tried there, marked as a language version.
- **No automated queries to search engines.** Google lists them, rank checks included, as spam. Use Search Console, Bing Webmaster Tools and your own counts.
- **Small batches.** Someone other than the author checks every page before it goes online. If a warning comes or visibility falls afterwards, stop and look at that batch before adding anything.
- **No bought or mass links, and no bought, traded or automated likes, followers, stars or votes.** Only directories where your users really look, each entry written for that place, within its rules, and checked again later. No routine that creates entries or links in bulk, no daily quota. No credit, money or free product for a link or review. A link your widget or badge places on other people's sites carries `rel="nofollow"`; that does not make a bad tactic good.
- **No false voices.** No fake accounts, reviews, users or hidden advertising, and no text, hidden or visible, made to steer what an AI recommends. Follow each site's rules and say who you are.
- **Protect what works.** Change pages that already bring people one at a time, with a way back.

## 2. Fix the leak before adding visitors

Count five steps: arrived, first result, came back, paid, brought someone. Sources and privacy as in [self-serve.md](self-serve.md), section 6. Count different approved accounts by the week of their first result; keep orders and revenue apart. Work on the largest drop first. With few users, percentages mislead: read the failed first tries, and ask returning users inside the product what they use it for and where they heard of it.

## 3. Build loops, not only posts

| Loop | How use brings the next user | Watch out |
|---|---|---|
| **Result** | An output worth sharing carries a small mention | The person sees it before sharing and can remove it on every plan. |
| **Invite** | Both sides get something useful | Credit it after the guest's first real result, with a cap against abuse; never for a public link, post or review. |
| **Agent** | Agents find it, explain it and offer to set it up | One tested setup page; facts, price and limits instead of praise. Name only clients you tried. |
| **Answer** | A page answers a real question with your own data | One plain sentence as the hook (“read X in Y”), on the main page, not one page per pair. `openaeo` shows what is cited: run it only when asked, never on a schedule or against Google, and hold every page it suggests to section 1. |
| **Built in** | Another product or template includes it | Start with one partner whose users have the job today. |

Invitations per user × share that becomes active = the loop's factor. Below 1 it strengthens other channels but does not grow alone, so report the measured factor, not a hoped-for curve.

**A public repo is a shop window:** one sentence, a video that opens on click, the line to paste into an agent, one real result, and plainly what is open, hosted, free or paid. Ask for a star at most once, after a useful result; the agent never gives it by itself.

## 4. Run the week

1. Check that everything published is really online and every setup link works. A stopped pipeline looks like a quiet week.
2. Read the counts and last week's ledger. Pick the largest drop or the best channel, and one change with an expected number.
3. Ship it, or prepare it where a yes is missing.
4. After the set time keep, change or stop. Judge by people who came back, not by clicks. Too few cases: write “unclear”. When nothing safe is worth doing, keep what runs; that week is complete.

Ledger, one line each: `date | channel | change | cost | arrived → first result → back → paid | keep/stop`. Inside the mandate below, schedule the run instead of waiting to be asked.

## 5. A written mandate instead of questions

The owner sets it once: channels, accounts, monthly budget, what may be published without asking, and what always needs a yes (messages to people, new spending, legal terms). Inside it, act without questions, but never against section 1. Outside it, prepare a finished draft.

Existing users keep a working product and hear news inside it first. Recommend one plan, state the renewal, and make cancelling as easy as buying: people who forgot they pay are churn you have not measured yet.
