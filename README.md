# AdKrux Seller OS

A Next.js rebuild of the AdKrux Seller OS prototype: seller analytics for the Shalimar demo workspace across Amazon, Blinkit and Zepto.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm start   # production build
npm run verify-data          # checks the demo data against the prototype's figures
```

Needs Node 20 or newer.

`STATIC_PREVIEW=1 npx next build` makes a single-page preview in `build-preview/` that switches screens on the URL hash (`#overview`, `#products`, `#sku` …, the same hashes as the prototype) and loads its files by relative path, so it can be opened from any folder or file host. Run `node scripts/package-preview.mjs` afterwards to gather it into `preview-dist/` with no underscore-prefixed paths.

The logo is `components/assets/adkrux-logo.png` (green and black on a transparent background) and the browser tab icon is `app/icon.png`.

Marketplace logos are in `components/assets/channels/`: `amazon.svg` (Amazon's mark from Simple Icons, in Amazon's colours) and `blinkit.png` (the wordmark from blinkit.com). `zepto.svg` is a placeholder; save Zepto's real logo over it with the same name, or as `zepto.png` and change the import in `components/Channels.tsx`.

UI icons come from [Lucide](https://lucide.dev) through `lucide-react`, wrapped in `components/Icons.tsx`.

## Screens

| Route | Screen |
| --- | --- |
| `/` | Sales overview: KPI band, sales trend, sales by category, product performance |
| `/products` | ASIN performance with products ranked by sales |
| `/categories` | Category performance |
| `/daily` | Daily sales and the daily breakdown |
| `/pareto` | Lifetime vs last 30 days Pareto, with an "as of" date |
| `/channels` | Channel sales by date |
| `/channels/sku` | SKU comparison across channels (sales, units, spend or TACoS) |
| `/channels/mapping` | Master SKU to channel listing mapping, saved in the browser |
| `/inventory` | Stock by channel, units per day and days of cover |

Shared controls work on every screen: channel filter, category filter, Actual or DRR (daily run rate), the comparison date picker (7, 14, 30 or 90 days, previous period, 52 weeks earlier or a custom start), CSV export, sortable tables, search, the metric guide, stock alerts and the product detail dialog. Items marked "Later" in the sidebar open a short note, as in the prototype.

## Data

There is no backend. `lib/data/seed.ts` holds the figures read from the prototype, and `lib/data/dataset.ts` builds two years of day-level data (26 Dec 2024 to 25 Dec 2026) per SKU and channel. The generator is fitted so that the default view reproduces the prototype exactly: every SKU's sales, units and ad spend for 26 Nov to 25 Dec 2026, the prior period, each day's totals, each channel's daily sales and spend, and each SKU's lifetime sales and lifetime TACoS. Days outside those windows are shaped estimates, so other date ranges will not match the prototype to the rupee.

To connect real data later, replace `buildDataset()` with a loader that fills the same three arrays (`sales`, `units`, `spend`), or swap `lib/metrics.ts` for API calls.

## Structure

- `app/` routes and `globals.css` (design tokens at the top)
- `components/` shell, dashboard, charts (hand-written SVG), tables and dialogs
- `lib/` dates, formatting (Indian lakh and crore grouping), metrics and the app state
