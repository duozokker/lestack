# Real use: end-to-end proof

Parts can all be green while a person cannot do the first thing. Start this with the first version that runs, not at the end, and use the same build people will get. Break things, rehearse migrations and load it with data only in an isolated copy with made-up data; on the live address, check the version and do safe journeys with a test account.

## 1. Walk every action that changes something

List them from the screens, commands and tools. Do each one in the real client against your own running copy of the real server, with made-up data and outside services in test mode, so no real person gets a mail or a bill. Read the result back another way (API, second client), restart that copy and look again. Sample data and mocks prove the picture, not the action. Test the joins too: run each part as its own process, as shipped, start a second one and restart in the middle of a job.

Keep the list in `design/DONE.md` or the run's own checklist, one row each: `action | platform and state | owner | expected result | proof and commit | gap`. Replay the affected rows after every merge.

## 2. Give the roles to fresh testers who built none of it

Testers are fresh agents or people. A role gets the product and its task, no code, no earlier reports and no hint what was fixed.

| Role | What they do | What it catches |
|---|---|---|
| **New colleague** | Only the invitation: install, first result, a working day, find something old, undo, uninstall. Notes every moment of guessing or waiting, then explains the product in three sentences. | Dead ends, missing first step, words nobody understands |
| **Hands and eyes** | Real window, mouse and keyboard. Moves the pointer in steps, drags and lets go outside, right-clicks at the edges, presses every shortcut on every screen. Small and large window, light and dark. | Cut-off buttons, overlaps, a key that acts on the wrong item |
| **Returning person** | Old version and old data installed, second computer, expired sign-in, two windows; data migration and the way back on a realistic copy without real client data | Failed updates, lost data, links that only work on one machine |
| **Real agents** | Each supported client, weakest to strongest model, given only the line to paste. Count starts and messages: twice is as bad as never. A scripted model tests only the transport, not the understanding. Blinding: `harness-lab` | Unclear tool texts, sessions that never wake |
| **Bad day** | Kill your own test process before, during and after a write; hand a running job to a second process: exactly one result; offline, slow server, double click, realistic amount of data; full disk only in a container or small test volume | Lost or doubled work, slowness |
| **Outsider** | Other account, removed member, old link, agent key in place of a person | Access that is too wide |

Pick the roles the change can hurt. A first release needs all that apply.

## 3. Keep one story as a test

Write the product's main promise as one short black-box test, by someone who did not build it: real server, real client, outcome counted. Break the product on purpose in a few places; the test must go red each time. If a clever test misses a fault that a simple one catches, keep the simple one. A product that works on things outside it (websites, files, devices) also needs a list of real targets with known answers, plus some its builders never saw.

## 4. Turn a finding into a fix

1. Repeat it slowly, and save steps, picture and commit.
2. Look for the same mistake elsewhere and fix it as one class, inside your scope. List the owner's other products that share the code or provider instead of changing them unasked.
3. Add the test that fails before and passes after.
4. Replay the steps in the joined build. Show before and after in the same size and state.

**Red now and then is a bug until shown otherwise.** Run it many times under load and find the cause before blaming the test.

## 5. Prove what was delivered

Take what the release mode allows: the built file, the preview, or after an authorised release the published file and the live address. Compare its version with the commit and do the first safe journey once more on each system you name. No such machine here? Use a CI runner with a real window and say so.

Report one line per action or role: `works | fault | not reached`, with a picture or output. Never write “works” about something nobody saw. Sort faults by harm: lost data or wrong access, person stuck, ugly, taste.

Use test accounts, a home folder, database and display of your own, and stop only processes you started.
