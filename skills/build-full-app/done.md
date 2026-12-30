# Done checklist

Copy to `design/DONE.md`. Strike anything out of scope with a one-line reason; prove every remaining item on the integrated build.

**It runs cleanly**
- [ ] Opens in a clean browser/session and serves the exact built revision
- [ ] Old brand, stale copy and dead placeholders are gone
- [ ] Release matches the requested mode (local / preview / Full Stop PR / Full Send merge)

**A stranger succeeds**
- [ ] First real value in under 60 seconds without instructions
- [ ] Phone and desktop viewports verified; zero overflow or broken navigation
- [ ] Every action that changes data done in the real client against an own copy of the real server (outside services in test mode), read back another way, still there after a restart; after a release, the live version matches the merged commit
- [ ] Low-friction sign-in (or zero-auth start); resettable demo data clearly labelled
- [ ] Empty, slow, broken and reconnect states offer the next useful action
- [ ] Feedback and bug reports can be sent from where people get stuck, even signed out; they see and approve what is sent

**Payments & external boundaries (if applicable)**
- [ ] Displayed price matches checkout; pay, return, change and cancel exercised in test mode
- [ ] Outbound emails/webhooks match product branding and sender rules

**Visual & craft match**
- [ ] Screens match `design/approved/` (or `design/agent-baseline.md`) side by side
- [ ] Favicon, page titles, OG/share metadata, crisp logos
- [ ] Calm motion (respects reduced motion); UI audio subtle and mutable

**Trust & search**
- [ ] Every published claim and partner/storage statement matches verified reality
- [ ] Secrets stay out of code, logs, screenshots and videos
- [ ] Rendered HTML crawlable with sitemap and accurate structured data (`openaeo` if requested)

**Video & launch assets**
- [ ] Videos of the current real UI delivered: briefing and demo for a new app or major change, otherwise one progress clip (landing loop if requested); each watched/listened in full (frame + audio QA)
- [ ] Social/launch drafts delivered locally; nothing published without explicit authorization
