# ⚡ EnergyPulse — Auto-Updating Energy Law & Policy Tracker

A full-stack web application that automatically aggregates energy law, policy, and climate news from 30+ sources across India and the world.

## What It Does

EnergyPulse automatically fetches and displays updates from:

### 🇮🇳 India
- **Regulatory**: CERC orders/regulations, MoP notices, MNRE notices, MoEFCC notifications
- **SERC Tariffs**: MERC, TNERC, KERC, RERC tariff orders
- **News**: Mercom India, Saur Energy, Down To Earth, PV Magazine India, PowerLine, ETEnergyworld
- **Think Tanks**: CEEW, TERI, ORF, CSE

### 🌍 World
- **News**: Carbon Brief, PV Magazine, Reuters Energy, The Guardian, Energy Monitor, CleanTechnica
- **Think Tanks**: IEA, IRENA, Ember, WRI, RMI

Updates are classified as **Energy & Electricity** or **Climate & Environment** using keyword-based auto-classification.

---

## Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment
```bash
cp .env.example .env
# Edit .env if needed (defaults work fine)
```

### 3. Seed Sample Data (optional, for instant content)
```bash
npm run seed
```

### 4. Start the Server
```bash
npm start
```

Open **http://localhost:3000** in your browser.

The server will:
- Serve the frontend
- Run an initial fetch from all sources on startup
- Auto-fetch RSS feeds every 45 minutes
- Run a full fetch (RSS + government scrapers) every 3 hours

---

## Project Structure

```
energypulse-backend/
├── server.js              # Express server + API routes
├── package.json
├── .env.example           # Environment config template
├── src/
│   ├── database.js        # SQLite database (schema, queries)
│   ├── fetcher.js         # RSS parser + web scraper
│   ├── sources.js         # All source URLs and configs
│   ├── scheduler.js       # Cron job scheduling
│   ├── seed.js            # Sample data seeder
│   └── run-fetch.js       # Manual fetch CLI script
├── public/
│   ├── index.html         # Frontend (single-page app)
│   └── favicon.svg
└── data/                  # SQLite database (auto-created)
    └── energypulse.db
```

---

## API Endpoints

| Endpoint | Method | Description |
|---|---|---|
| `/api/updates` | GET | Get updates with filters |
| `/api/updates/:id` | GET | Single update detail |
| `/api/stats` | GET | Dashboard statistics |
| `/api/sources` | GET | List available sources |
| `/api/scheduler` | GET | Scheduler status |
| `/api/fetch` | POST | Trigger manual fetch |
| `/api/health` | GET | Health check |

### Query Parameters for `/api/updates`

| Param | Values | Default |
|---|---|---|
| `jurisdiction` | `india`, `world`, `all` | `all` |
| `category` | `energy`, `climate`, `all` | `all` |
| `sourceType` | `regulatory`, `news`, `thinktank`, `serc` | — |
| `source` | Any source name (e.g., `CERC`, `IEA`) | — |
| `search` | Text search | — |
| `limit` | 1–500 | 100 |
| `offset` | Pagination offset | 0 |
| `since` | ISO date (e.g., `2026-01-01`) | — |

---

## Deployment

### Option A: Render (Recommended — Free Tier Available)

1. Push code to GitHub
2. Go to [render.com](https://render.com) → New → Web Service
3. Connect your GitHub repo
4. Settings:
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Environment**: Node
5. Add environment variable: `PORT=10000` (Render uses this)
6. Deploy!

Render's free tier will spin down after 15 min inactivity, but the cron scheduler will resume on next request.

### Option B: Railway

1. Push to GitHub
2. Go to [railway.app](https://railway.app) → New Project → Deploy from GitHub
3. It auto-detects Node.js — just deploy
4. Railway gives you a public URL automatically

### Option C: VPS (DigitalOcean, AWS EC2, etc.)

```bash
# On your server:
git clone <your-repo-url>
cd energypulse-backend
npm install
cp .env.example .env

# Run with PM2 for auto-restart
npm install -g pm2
pm2 start server.js --name energypulse
pm2 save
pm2 startup

# Optional: Set up Nginx reverse proxy for your domain
```

### Option D: Fly.io

```bash
fly launch
fly deploy
```

---

## Customization

### Adding New Sources

Edit `src/sources.js`:

**For RSS feeds:**
```js
{
  name: 'New Source Name',
  url: 'https://example.com/feed',
  sourceType: 'news',         // news, thinktank, regulatory
  jurisdiction: 'india',       // india or world
  defaultCategory: 'energy',   // energy or climate
  type: 'News'                // displayed type badge
}
```

**For web scrapers:**
```js
{
  name: 'New Regulatory Body',
  baseUrl: 'https://example.gov.in',
  targets: [{
    url: 'https://example.gov.in/orders',
    type: 'Order',
    category: 'energy',
    selectors: {
      container: 'table tbody tr',    // CSS selector for each item
      title: 'td a',                  // selector for title within item
      link: 'a[href]',               // selector for link
      date: 'td:nth-child(2)'        // selector for date
    }
  }],
  sourceType: 'regulatory',
  jurisdiction: 'india'
}
```

### Adjusting Fetch Schedule

In `.env`:
```bash
# Every hour
FETCH_CRON="0 * * * *"

# Every 6 hours
FETCH_CRON="0 */6 * * *"

# Twice daily (8am and 8pm IST)
FETCH_CRON="30 2,14 * * *"
```

### Manual Fetch

```bash
# From command line
npm run fetch

# Via API (if ADMIN_KEY is set in .env)
curl -X POST http://localhost:3000/api/fetch \
  -H "Content-Type: application/json" \
  -H "x-admin-key: your-admin-key" \
  -d '{"type": "full"}'
```

---

## Important Notes

### About Government Scrapers
Government websites (CERC, MoP, MNRE, etc.) change their HTML structure periodically. If a scraper stops working:

1. Visit the website manually
2. Inspect the page structure (F12 → Elements)
3. Update the CSS selectors in `src/sources.js`

The scrapers are designed to try multiple selector patterns and fail gracefully — they won't crash the app if a site changes.

### About RSS Feeds
RSS feeds are the most reliable data source. If a feed URL changes:
1. Google "[source name] RSS feed" to find the new URL
2. Update it in `src/sources.js`

### Database
- SQLite stores all data locally in `data/energypulse.db`
- Deduplication via content hashing prevents duplicate entries
- No external database needed — everything is self-contained

---

## License

MIT — Use freely for personal or commercial purposes.
