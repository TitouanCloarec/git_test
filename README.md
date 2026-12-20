# Binder: track your Pokémon cards' value

A web app for your phone or computer that keeps your Pokémon cards in one place:

- **Your cards, with your photos.** Search a card by name (and its number, like `Charizard 4/102`), pick the exact print, and take a photo of your copy.
- **Live prices.** Cardmarket (€) or TCGplayer ($) market prices from [TCGdex](https://tcgdex.dev), a free and open card database. Prices refresh every time you open the app, and every few hours while it's open.
- **Trends.** Your collection's total value over time, a price chart for each card, and 7-day and 30-day changes. With Cardmarket, the 7- and 30-day averages give you a trend from the first day.
- **Keep or sell signals.** Each card is tagged *Spiking*, *Rising*, *Steady*, *Cooling* or *Falling*, with your gain on what you paid.
- **Alerts.** Get told when a card moves by a set percentage (10% by default), or crosses a price you choose ("tell me if it reaches €60").
- **Phone notifications, even when the app is closed** (optional). A free daily check on GitHub sends a push notification to the [ntfy](https://ntfy.sh) app.

Your cards and photos are stored in your browser on your device, not on a server. Use **Settings → Backup** to save a copy or move them to another device.

## Use it

### Put it online with GitHub Pages (free)

1. Merge this branch into `main`.
2. In the repository on GitHub, open **Settings → Pages**, set **Source** to *Deploy from a branch*, choose `main` and `/ (root)`, and save.
3. After a minute the app is at `https://<your-username>.github.io/<repository>/`. Open it on your phone and add it to your Home Screen:
   - iPhone: Safari → Share → **Add to Home Screen**.
   - Android: Chrome → menu → **Install app**.

The repository is public, so anyone can open the app's address. They see their own empty binder, not yours: your cards live on your device. What does become public is `watchlist.json` (which cards you watch, without quantities, prices paid or photos) and `data/prices.json` (their price history), if you set up phone alerts.

### Or run it on your computer

```bash
npm start
```

Then open http://localhost:8080.

## Phone alerts when the app is closed (optional)

The workflow in `.github/workflows/price-check.yml` runs every day at 06:17 UTC. It reads `watchlist.json`, checks today's prices, saves them to `data/prices.json` (the app uses this to fill in days you didn't open it), and pushes alerts to your phone.

1. Install **ntfy** on your phone (App Store or Google Play) and subscribe to the topic shown in the app under **Settings → Phone alerts**.
2. On GitHub, open **Settings → Secrets and variables → Actions → New repository secret**. Name it `NTFY_TOPIC` and paste the topic.
3. In the app, connect GitHub: create a [fine-grained personal access token](https://github.com/settings/personal-access-tokens/new) for this repository only, with **Contents: Read and write**, and paste it in **Settings → Phone alerts**. The app then updates `watchlist.json` whenever you add or remove cards.
   Don't want to store a token in the browser? Copy the watch list from Settings and paste it into `watchlist.json` by hand.
4. To test, open the **Actions** tab, choose **Daily price check** and click **Run workflow**. The first run records starting prices; alerts come once prices move.

## How prices work

- **Cardmarket**: the *trend* price, updated daily. Reverse holos use Cardmarket's foil prices.
- **TCGplayer**: the *market* price for your finish (normal, holofoil, reverse holofoil), updated hourly.
- Prices are guides for raw, ungraded cards in good condition. Graded and heavily played cards sell for different amounts.
- If TCGdex has no price for your exact finish, the app uses another finish of the same card and marks the price with ≈.

## Project layout

| Path | What it is |
| --- | --- |
| `index.html`, `css/`, `js/` | The app (plain HTML, CSS and JavaScript modules, no build step) |
| `js/pricing.js` | Price, trend and alert logic, shared by the app and the daily check |
| `scripts/check-prices.mjs` | The daily check run by GitHub Actions |
| `watchlist.json`, `data/` | Cards to watch, and saved price history |
| `tests/` | `npm test` for the logic; `npm run test:e2e` drives the app in Chromium with simulated prices |

Card data and prices: [TCGdex](https://tcgdex.dev), sourced from Cardmarket and TCGplayer. Pokémon is a trademark of its owners. Binder is an unofficial fan tool.
