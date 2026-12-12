# BronkoMarket — Render-deployable version

SellAuth-style marketplace for digital products. Standalone Node + Express app, no build step, JSON-file storage. This is a fresh rebuild for Render — it is **not** an export of the Muse artifact.

## What it includes
- Public shop: products, cart (auto-saved), promo coupons, order lookup, best-sellers, recently viewed, filters/sort, grid/list, NOUVEAU/TOP badges, currency converter, receipt/delivery .txt, 3-step order tracking, FAQ.
- Currencies: USD, EUR, CAD, GBP, CHF, AUD, JPY, BRL, MXN, SEK, NZD, AED, INR, PLN, TRY (indicative conversion).
- Languages: FR, EN, ES, PT, DE, IT, NL, AR (FR/EN fully, others key strings).
- Payments: card (payment link), crypto BTC/ETH/LTC/USDT (0/6 → 6/6, unlock only at 6/6), bank transfer (3 codes only), transfer (email only, shown only after a real order).
- Hidden owner dashboard (small dot, bottom-right): secret code, revenue stats/graph data, products/stock, orders, coupons, payments (mark received, refunds, payouts, CSV), clients, activity log, maintenance mode, launch checklist, 30-day sales goal, settings.
- Support: rule-based AI chat (shop questions only, escalates to a human), tickets (8 categories, 4 priorities), separate employee dashboard (chat + tickets only).

## Run locally
```bash
npm install
npm start
# open http://localhost:3000
```

## Push to GitHub (repo BRONKOLOKO23/bronkomarket)
From inside this folder:
```bash
git init
git add .
git commit -m "BronkoMarket Render version"
git branch -M main
git remote add origin https://github.com/BRONKOLOKO23/bronkomarket.git
git push -u origin main
```
If the repo already exists on GitHub (empty), the commands above are enough. Do **not** commit `data/*.json` or `.env` — they are gitignored. Real payment details are never hardcoded; enter them in the owner dashboard Settings after deploy.

## Deploy on Render — exact steps
1. Render dashboard → **New → Web Service** (not Static Site).
2. Source Code: **BRONKOLOKO23 / bronkomarket**, Branch: **main**.
3. Name: `bronkomarket`
4. Language / Runtime: **Node**
5. Region: **Ohio (US East)** (or your choice), Plan: **Free**.
6. **Build Command:** `npm install`
7. **Start Command:** `npm start`
8. Environment Variables (optional at first, add in Render → Environment):
   - `OWNER_SECRET` — owner dashboard secret code (min 8 chars). If unset, the first code you type on the dashboard setup screen becomes the secret.
   - `TRANSFER_EMAIL` — transfer email (also settable in dashboard Settings).
   - `CARD_PAYMENT_LINK` — card payment link (also settable in dashboard Settings).
   - `NODE_ENV` — `production`
9. Click **Deploy web service**. Render gives you a `https://bronkomarket.onrender.com` URL.
10. After deploy: open the site, click the small dot at the bottom-right, create your owner secret code, go to Settings, enter crypto wallet addresses, the 3 bank codes, transfer email and card link, then add products/stock.
11. Free plan note: the service sleeps after ~15 min idle; the first request after sleep takes ~a minute. Free Postgres is **not** used here — data is stored in `data/data.json` on the instance (note: Render free instances have ephemeral disks; for a real money-taking shop, add a persistent disk or a database later).

## Custom domain (bronkomarket.com, Cloudflare)
1. In Render → your service → **Settings → Custom Domain** → add `bronkomarket.com` (and `www.bronkomarket.com` if wanted).
2. Render shows the DNS records to add. In Cloudflare → DNS for bronkomarket.com, add exactly those records.
3. Wait for DNS + SSL to verify in Render.

## Env vars (summary)
| Var | Required? | Purpose |
|---|---|---|
| `PORT` | No (Render sets it) | Port the server listens on |
| `OWNER_SECRET` | No (set on first dashboard use if unset) | Owner dashboard code, min 8 chars |
| `TRANSFER_EMAIL` | No | Transfer email, also in Settings |
| `CARD_PAYMENT_LINK` | No | Card payment link, also in Settings |
| `NODE_ENV` | No | `production` on Render |
