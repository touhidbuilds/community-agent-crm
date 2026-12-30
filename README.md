# Community Agent CRM

A custom CRM for selling a paid-community automation agent to crypto
Discord / Telegram admins found on X (Twitter).

It tracks prospects from first research to founding client: who they
are, how hot they are, which contact channels are public, what to say
next, and when to follow up.

> **Public demo build.** Every lead in this repo is fictional sample
> data. Real prospect lists, contact details and client information
> are kept in a private system and are never committed here.

## Features

- **Dashboard** — total leads, Tier A count, reply rate, pipeline
  value, founding-client goal progress
- **Pipeline funnel** — not contacted → contacted → replied →
  interested → demo sent → price sent → test booked → client
- **Smart score + auto tiers** — rewards manual-payment pain, recent
  activity, public contact channels and open DMs; penalizes an
  existing checkout system and inactivity (Tier A / B / C)
- **Next-action engine** — every lead shows the exact next step
- **Top hot leads + follow-ups due** — who to work today
- **DM Center** — prepare a personalized message, copy it, open the
  lead's X or Telegram profile, mark contacted. A human always sends;
  there is no automated DM sending
- **Multi-channel contacts** — X, Telegram, email and WhatsApp fields
  for publicly shown contact details
- **Add lead, search, tier/status filters**
- **CSV import/export** — import merges duplicates by handle
- **localStorage persistence** — no backend needed for the demo

## Run it

No build step. Open `index.html` in a browser, or serve the folder:

```bash
npx serve .
```

It also works as-is on GitHub Pages.

## How it fits the system

1. [crypto-twitter-lead-gen](https://github.com/touhidbuilds/crypto-twitter-lead-gen)
   finds and scores admin prospects on X.
2. This CRM manages outreach: pipeline, DM preparation, follow-ups.
3. The community agent automates paid memberships for clients:
   invoice → on-chain payment check → role unlock → reminders → expiry.

## Outreach rules baked in

- Research uses public information only
- No bots, no automated DMs, one human sender
- Personalize every first line
- Ask member count and payment method before quoting a price
- Follow up on day 2, 5 and 9, then stop
