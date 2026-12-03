# DailyLog

One calm page per day. Journal entries, todos with deadlines, photos and highlights all live on that day's page, instead of being scattered across a notes app, a to-do app and a camera roll.

[**Live at daily-log.app**](https://daily-log.app) · [Full write-up on jimmylijunyu.com](https://jimmylijunyu.com/projects/dailylog)

![DailyLog day page](docs/hero.jpg)

<p>
  <img src="docs/calendar.jpg" width="49%" alt="Calendar view with todos, journals and highlights across the month">
  <img src="docs/dark-mode.jpg" width="49%" alt="Today page in the Midnight dark theme">
</p>

## Features

- **Day pages:** journal, todos with due dates, photos and highlights for each day.
- **Journals grid and calendar:** two other views of the same data. The calendar lays the whole month out at a glance.
- **Real-time autosave** while you write.
- **Themes:** light, dark or system appearance, nine accent colours, and eight one-click presets.
- **Streaks:** derived from your entries rather than stored as a counter, so they can't drift out of sync.
- **Subscriptions:** a 24-hour free trial with no card required, then Stripe billing with a customer portal.

## Engineering notes

**The paywall is enforced by the database, not the browser.** The trial window is set once, server-side, at signup. Row-level security on the data tables enforces it. The client-side hook only mirrors that value for the UI.

**Checkout races the webhook.** Stripe redirects back the moment checkout succeeds, but the webhook that marks the subscription active can land a moment later, and in production it took longer than in local testing with the Stripe CLI. After checkout, the app polls the subscription status every 1.5 s for up to 45 s, then offers a manual retry. Someone who has just paid never sees a false paywall.

**Optimistic UI, with one exception.** Checking off a todo or deleting a highlight updates instantly and writes to Supabase in the background. If the write fails, a banner appears and the app re-syncs from the database. Journal writing is the exception. Saves are debounced 600 ms after the last keystroke, with one automatic retry, and a failed save does *not* re-sync, because that would overwrite whatever you've typed since.

## Tech stack

| Layer | Technology |
|---|---|
| App | Next.js, React, TypeScript, Tailwind CSS |
| Database & storage | Supabase (Postgres, Storage) with row-level security |
| Payments | Stripe (subscriptions, webhooks, customer portal) |
| Monitoring | Sentry |
| Deployment | Vercel |

## Running locally

```bash
cp .env.example .env.local   # Supabase, Stripe and Sentry keys
npm install
npm run dev
```

To test billing locally, forward Stripe webhooks with `stripe listen --forward-to localhost:3000/api/stripe/webhook`. Set `NEXT_PUBLIC_PAYWALL_ENABLED=false` to skip the paywall entirely.

---

Built solo by [Jimmy (Junyu) Li](https://jimmylijunyu.com).
