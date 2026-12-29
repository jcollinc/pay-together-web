# PayTogether Home Page

> See who owes what at a glance

The official home page for [PayTogether](https://paytogether.io) - a bill-splitting app that makes tracking shared expenses easy.

## What is PayTogether? 

PayTogether helps friends, roommates, and travel groups split bills without the difficult math. Create a group, add expenses in seconds, and get clear balances with smart settle-up suggestions.

### Key Features

- **Unlimited Groups** - Keep trips, roommates, and projects separate
- **Smart Splitting** - Equal, custom, or percentage shares
- **Favorites & Templates** - One-click entry for recurring expenses
- **Balance Summaries** - See who's up or down at a glance
- **Settle-Up Suggestions** - Minimize the number of payments needed
- **Receipt Scanning** - Scan a receipt and split it line by line (Plus, or a scan pack)
- **Analytics & Export** - Track spending patterns (Plus feature)
- **Search & Filter** - Find any transaction quickly (Plus feature)

## About This Site

This is the landing page for PayTogether, plus its legal pages. It is plain HTML, CSS and JavaScript with no build step. A push to `main` deploys it on Vercel.

- `index.html`, `privacy/`, `terms/`, `refund-policy/`, `404.html` - the pages
- `analytics.js` - visit counts in PostHog, sent only from paytogether.io with no cookies, through the `/ingest` proxy in `vercel.json`
- `carousel.js`, `utm.js` - the screenshot carousel, and UTM tags carried onto app links
- `phone-store.js` - on phones, shows one store badge and sends "Get started free" to that store
- `assets/vendor/` - pinned copies of Glide and PostHog, one folder per version

## Current Status

PayTogether is live on the [App Store](https://apps.apple.com/us/app/paytogether-split-expenses/id6759358041), [Google Play](https://play.google.com/store/apps/details?id=app.paytogether) and the [web](https://app.paytogether.io).

- **Free Forever** - Unlimited groups, unlimited expenses, up to 5 favorites
- **Plus ($2.99/mo or $29.99/yr)** - Receipt scanning, unlimited favorites, advanced analytics, CSV export, search and filter
- **Scan pack ($1.99)** - 20 receipt scans that never expire

## Contributing

If you spot a typo or have a suggestion for the site, feel free to open an issue or PR.

## Contact

- General: hello@paytogether.io
- Support: support@paytogether.io
- Feedback: feedback@paytogether.io

## License

© 2026 MajaLabs LLC. All rights reserved.

---

[Visit PayTogether](https://paytogether.io) | [Try the App](https://app.paytogether.io)
