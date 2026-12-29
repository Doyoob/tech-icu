# Tech ICU — Confirmed Tech Issues, Bugs & Missing Options

A fast Next.js (App Router) editorial tech news publication inspired by PiunikaWeb, 9to5Mac, WindowsReport, The Mac Observer, MobileSyrup, and YTECHB — focused strictly on **confirmed tech issues, product bugs, hardware defects, and missing options**, with **100 ready-to-read articles** and automated Google News RSS syncing.

## Sections & Dropdown Navigation

- **Phones** — iPhone, Android, Samsung, Pixel
- **Laptops & PC** — MacBook, Windows Laptops, Gaming & GPUs, Monitors & Storage
- **Software & OS** — Windows 11, iOS & macOS, Android Updates, Apps & Security
- **Audio & Wearables** — Headphones, Earbuds, Smartwatches, Speakers
- **Smart Home & Gear** — Security Cameras, Wi-Fi & Routers, Gaming Consoles, TVs & Streaming

## Continuous Auto-Pull From Trusted Sources (Google News RSS)

- Script: `scripts/pull-tech-issues.mjs`
- Pull manually anytime: `npm run pull-articles`
- Automated schedule: `.github/workflows/pull-articles.yml` runs every **6 hours** via GitHub Actions, pulling verified tech-issue stories from trusted tech outlets (9to5Mac, Ars Technica, The Verge, Tom's Hardware, MacRumors, Engadget, BleepingComputer, Windows Central, PiunikaWeb, TechRadar, etc.), deduplicating stories across outlets, crediting & linking the original source, and committing directly to `main` so your host rebuilds automatically.

## Hosting (Vercel — Recommended Free Tier)

1. Import this GitHub repo at [vercel.com/new](https://vercel.com/new).
2. Framework preset is automatically detected as **Next.js**.
3. (Optional) Add your Phase 1 Adsterra **or** Monetag env variables from `.env.example`.
4. Click **Deploy**. Every 6-hour GitHub Actions article commit automatically triggers a fresh static rebuild on your free `.vercel.app` subdomain (or custom domain).

## Phase 1 Ad Setup (Single Network · SEO-Safe)

Copy `.env.example` to `.env.local` (or Vercel Environment Variables) and activate **one** network at a time (`adsterra` or `monetag`) with 2–3 lightweight `lazyOnload` placements:
1. Global overlay script (`Adsterra Social Bar` or `Monetag Vignette`)
2. Mid-article / in-feed `Native Banner`
3. Optional single `300 × 250` desktop sidebar slot

## Local Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).
