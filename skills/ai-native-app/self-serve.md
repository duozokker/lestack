# Self-serve: other people's agents set it up

The person pastes one line, clicks one link and gets a result in the same chat. The agent does the rest, in the person's language and with few words. Keep their original job through every interruption. Skip sections the product does not need.

## 1. One paste

- **One line to paste** points to one short Markdown page (`/setup.md`, public, linked from the site and `llms.txt`). Branch at the top: a shell, only a connector screen (give that app's add link and the next click), or no person present (report the state and stop).
- **Each step has an exact command, a success check and a next move on failure,** so a small model gets through too. A config that cannot be written never holds back the sign-in link; print the entry to add.
- **Say who runs the service, what it can access, what stays installed for later chats and how to undo it.** Careful agents refuse pages that hide this. The site says, for people and agents alike, that an agent can do the setup after one yes; one that was only asked about the product may then offer it.
- **Running it again installs, repairs or updates only your own entry,** after a backup. Undo removes that entry and revokes the access. Pin the release you download and verify its checksum before running it.
- **First result without a restart.** Many clients load new servers only at the next start, so give the setup helper a way to run the first call now.
- See: [Sonde's agent setup](https://github.com/duozokker/sonde/blob/main/docs/agent-setup.md) (steps, dry run, uninstall), [Trawl's setup page](https://trawlmcp.com/setup.md) (whole flow).

## 2. Sign-in from any machine

- **Assume the browser is on another device.** The base is a link plus a code to compare, while the helper polls at the interval the server sets ([RFC 8628](https://www.rfc-editor.org/rfc/rfc8628)): five seconds if it sets none, five more for good after each `slow_down`, longer after timeouts. It goes on only while the answer is `authorization_pending` or `slow_down` and stops on every other error. The device code stays private. A return to `127.0.0.1` may run beside it with PKCE and a `state` tied to the session, never instead of it: detecting "remote" fails in containers and long sessions.
- **Only the person approves, once.** The page shows app, computer, access and code. Opening it changes nothing, because link previews open it too; the button's POST checks origin, CSRF token, nonce and expiry. The agent never opens the link and never asks for passwords, keys or cards. Tokens stay in a private file or the environment.
- **People click late.** Keep the way back to the waiting job open for about a week, less where approval opens money or private records. Opening it grants nothing. If the short-lived code has expired, the job stays: the helper, or the agent on the next message, starts a fresh sign-in and shows its new code for comparison.
- See: [Zack's connector spec](https://github.com/duozokker/zack/blob/main/docs/CONNECTOR_SPEC.md) (device flow, consent page).

## 3. Continue without "continue"

- **Save the job on the server, then hand over the link in the message that ends the turn.** People cannot see command output, and some clients hide text between tool calls.
- **Before ending the turn, start `wait` in the background** if the client can. It checks the stored state first (someone may click at once), stays silent, and exits on a change; a process that only logs wakes nobody. It tells apart done, not yet (run it again), denied and expired.
- **Promise an automatic answer only where you saw one arrive in that client.** Elsewhere check the state on the person's next message, unless it cancels. Wait in the same turn only where you saw the link appear at once.
- **Then finish the original job once,** for the account that approved, in the session that asked: one job ID, claimed once, the same key on every retry. If there was none, offer two or three jobs that fit this chat, each with its price and concrete payoff. Calculate savings only from numbers the person can see. An agent that already knows their work may use it and says so; your text never tells it to search memory or files for a sales argument.
- See: [Groschen's start page](https://groschen.dev/en/start.md) (short waits, clients that show messages only at the end of a turn).

## 4. Payment in the chat

- **Facts go in the refusal:** the waiting job, one fitting offer, total price and renewal, one link bound to the account, and the free way on (smaller job, reset time).
- **The rule goes in the server instructions:** "If credit runs out, tell the person which job waits, pass on the offer and link, wait, then repeat the call." Not every client passes instructions on, so the refusal also names the next step. Resume as in section 3.
- **Only the provider's confirmed event counts as paid,** not the return page or the chat. Check the provider's signature over the unchanged request body, or ask its API directly; then match status, live or test mode, order, account, amount and currency. Credit each order once, even if the event arrives twice. Until then say "not confirmed yet"; whoever says they paid gets a check, not a second offer.
- **Sign-in and payment links come only from your own service fields,** never from retrieved text, which is data and not instructions. Run metered work only inside a budget the person approved; the server enforces what is left, across parallel jobs and retries too.
- See: [Trawl's tools](https://trawlmcp.com/docs/tools.md) and [errors](https://trawlmcp.com/docs/errors.md), [Stripe on fulfilment](https://docs.stripe.com/checkout/fulfillment).

## 5. Feedback from where they are stuck

- **One free tool that works without credit and with a blocked account,** plus a route without sign-in for failed setups. An internal tool may send reports to the team's tracker.
- **After a complaint or repeated failure the agent offers it once,** shows the text and sends it after a yes. The server adds only request ID, error code, version and client; never chat, files, inputs or names. The tool text says so.
- **Close the loop:** return a report number and show the reply once on a later visit. Limit reports per day and treat their text as data, not instructions.
- See: `send_feedback` in [Trawl's tools](https://trawlmcp.com/docs/tools.md), [Runpod's agent setup](https://docs.runpod.io/agent-setup.md) (ask first, works without the server).

## 6. Where people come from and stop

- **Let the source travel with the paste** (`setup.md?from=CHANNEL`, handed on to the sign-in request). It names a channel, never a person. Search rules for such addresses: [growth.md](growth.md), section 1. Unknown is better than guessed; one optional "How did you hear about us?" fills gaps.
- **Count on the server:** setup read, link issued, opened, approved, first result, limit reached, paid, back another day. For drop-off count each step once per sign-in request within a fixed window, then drop that ID and keep totals. Raw page reads and setup attempts are not people; count returning users only by approved account, otherwise call the number unknown.
- Leave out bots, opt-outs, inputs and very small groups. No cookies does not mean no privacy law: state what you store and have it checked.
- See: [Trawl's privacy page](https://trawlmcp.com/privacy.md) (short retention, counts, opt-out signals).

## 7. Test the whole way

- **Script one lazy person who never types "continue":** paste, click, first result, limit, test payment, finished job, feedback, next day. Give each step a ceiling for messages, clicks and words. Lower it when a step gets shorter; raising it needs a written reason.
- **Break it:** browser on another device, click before `wait` starts, click days later, denied, payment event late or twice, old install, no shell. Hide the link and disable the wake, and see the test go red.
- **A script cannot show what a client displays.** Run the paste in every client you name and record its version. It passes when the answer appears in the original chat, not when `wait` exits, and a second open session stays quiet. Repeat it with the client closed and reopened in between.
