// ============================================
// EnergyPulse Server
// Express API + Static Frontend + Scheduler
// ============================================

require('dotenv').config();

const express = require('express');
const compression = require('compression');
const cors = require('cors');
const morgan = require('morgan');
const path = require('path');

const database = require('./src/database');
const { fetchAll, fetchRSSOnly } = require('./src/fetcher');
const { startScheduler, getSchedulerStatus } = require('./src/scheduler');

const app = express();
const PORT = process.env.PORT || 3000;

// ── Middleware ───────────────────────────────
app.use(compression());
app.use(cors());
app.use(morgan('short'));
app.use(express.json());

// Serve static frontend
app.use(express.static(path.join(__dirname, 'public')));


// ── API Routes ──────────────────────────────

/**
 * GET /api/updates
 * Main data endpoint with filtering
 *
 * Query params:
 *   jurisdiction: india | world | all (default: all)
 *   category: energy | climate | all (default: all)
 *   sourceType: regulatory | news | thinktank | serc
 *   source: specific source name (e.g., "CERC", "IEA")
 *   search: text search across title, excerpt, body
 *   limit: number of items (default: 100, max: 500)
 *   offset: pagination offset (default: 0)
 *   since: ISO date string — only items after this date
 */
app.get('/api/updates', (req, res) => {
  try {
    const {
      jurisdiction, category, sourceType, source,
      search, limit, offset, since
    } = req.query;

    const updates = database.getUpdates({
      jurisdiction: jurisdiction || 'all',
      category: category || 'all',
      sourceType: sourceType || null,
      source: source || null,
      search: search || null,
      limit: Math.min(parseInt(limit) || 100, 500),
      offset: parseInt(offset) || 0,
      since: since || null
    });

    res.json({
      count: updates.length,
      updates: updates.map(u => ({
        id: u.id,
        title: u.title,
        excerpt: u.excerpt,
        body: u.body,
        source: u.source,
        sourceType: u.source_type,
        category: u.category,
        jurisdiction: u.jurisdiction,
        type: u.type,
        url: u.url,
        date: u.date,
        fetchedAt: u.fetched_at
      }))
    });
  } catch (err) {
    console.error('API error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * GET /api/updates/:id
 * Single update detail
 */
app.get('/api/updates/:id', (req, res) => {
  try {
    const update = database.getUpdateById(parseInt(req.params.id));
    if (!update) return res.status(404).json({ error: 'Not found' });
    res.json({
      id: update.id,
      title: update.title,
      excerpt: update.excerpt,
      body: update.body,
      source: update.source,
      sourceType: update.source_type,
      category: update.category,
      jurisdiction: update.jurisdiction,
      type: update.type,
      url: update.url,
      date: update.date,
      fetchedAt: update.fetched_at
    });
  } catch (err) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * GET /api/stats
 * Dashboard statistics
 */
app.get('/api/stats', (req, res) => {
  try {
    const stats = database.getStats();
    res.json(stats);
  } catch (err) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * GET /api/sources
 * List of all available sources (for filter UI)
 */
app.get('/api/sources', (req, res) => {
  try {
    const sources = database.getSources();
    res.json(sources);
  } catch (err) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * GET /api/scheduler
 * Scheduler status
 */
app.get('/api/scheduler', (req, res) => {
  res.json(getSchedulerStatus());
});

/**
 * POST /api/fetch
 * Manually trigger a fetch (admin use)
 * Body: { type: "full" | "rss" }
 */
app.post('/api/fetch', async (req, res) => {
  const type = req.body?.type || 'rss';

  // Simple API key check (set ADMIN_KEY in .env for security)
  const adminKey = process.env.ADMIN_KEY;
  if (adminKey && req.headers['x-admin-key'] !== adminKey) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  try {
    let results;
    if (type === 'full') {
      results = await fetchAll();
    } else {
      results = await fetchRSSOnly();
    }
    res.json({ status: 'ok', results });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * GET /api/health
 * Health check for deployment platforms
 */
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    uptime: process.uptime(),
    timestamp: new Date().toISOString()
  });
});

// Catch-all: serve frontend for any non-API route
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});


// ── Start Server ────────────────────────────
app.listen(PORT, () => {
  console.log(`
╔══════════════════════════════════════════════╗
║         ⚡ EnergyPulse Server ⚡             ║
║──────────────────────────────────────────────║
║  Running on http://localhost:${PORT}            ║
║  API:       http://localhost:${PORT}/api/updates ║
║  Health:    http://localhost:${PORT}/api/health  ║
╚══════════════════════════════════════════════╝
  `);

  // Start the auto-fetch scheduler
  startScheduler();
});
