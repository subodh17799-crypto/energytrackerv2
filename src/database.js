// ============================================
// Database Module (SQLite via better-sqlite3)
// ============================================

const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

const DB_PATH = process.env.DB_PATH || './data/energypulse.db';

// Ensure data directory exists
const dbDir = path.dirname(DB_PATH);
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

const db = new Database(DB_PATH);

// Enable WAL mode for better concurrent read performance
db.pragma('journal_mode = WAL');

// ── Schema ──────────────────────────────────
db.exec(`
  CREATE TABLE IF NOT EXISTS updates (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    title         TEXT NOT NULL,
    excerpt       TEXT,
    body          TEXT,
    source        TEXT NOT NULL,
    source_type   TEXT NOT NULL,      -- regulatory, news, thinktank, serc
    category      TEXT NOT NULL,      -- energy, climate
    jurisdiction  TEXT NOT NULL,      -- india, world
    type          TEXT,               -- Order, Notice, News, Report, etc.
    url           TEXT,
    date          TEXT NOT NULL,      -- ISO date string
    fetched_at    TEXT NOT NULL,      -- when we fetched it
    content_hash  TEXT UNIQUE         -- for deduplication
  );

  CREATE INDEX IF NOT EXISTS idx_updates_date ON updates(date DESC);
  CREATE INDEX IF NOT EXISTS idx_updates_jurisdiction ON updates(jurisdiction);
  CREATE INDEX IF NOT EXISTS idx_updates_category ON updates(category);
  CREATE INDEX IF NOT EXISTS idx_updates_source ON updates(source);
  CREATE INDEX IF NOT EXISTS idx_updates_source_type ON updates(source_type);
  CREATE INDEX IF NOT EXISTS idx_updates_hash ON updates(content_hash);

  CREATE TABLE IF NOT EXISTS fetch_log (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    source      TEXT NOT NULL,
    status      TEXT NOT NULL,        -- success, error
    items_found INTEGER DEFAULT 0,
    items_new   INTEGER DEFAULT 0,
    error_msg   TEXT,
    fetched_at  TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS source_status (
    source      TEXT PRIMARY KEY,
    last_fetch  TEXT,
    last_status TEXT,
    total_items INTEGER DEFAULT 0
  );
`);


// ── Prepared Statements ─────────────────────
const insertUpdate = db.prepare(`
  INSERT OR IGNORE INTO updates
    (title, excerpt, body, source, source_type, category, jurisdiction, type, url, date, fetched_at, content_hash)
  VALUES
    (@title, @excerpt, @body, @source, @sourceType, @category, @jurisdiction, @type, @url, @date, @fetchedAt, @contentHash)
`);

const insertFetchLog = db.prepare(`
  INSERT INTO fetch_log (source, status, items_found, items_new, error_msg, fetched_at)
  VALUES (@source, @status, @itemsFound, @itemsNew, @errorMsg, @fetchedAt)
`);

const upsertSourceStatus = db.prepare(`
  INSERT INTO source_status (source, last_fetch, last_status, total_items)
  VALUES (@source, @lastFetch, @lastStatus, @totalItems)
  ON CONFLICT(source) DO UPDATE SET
    last_fetch = @lastFetch,
    last_status = @lastStatus,
    total_items = @totalItems
`);


// ── Public API ──────────────────────────────

/**
 * Insert a batch of updates, skipping duplicates via content_hash
 * Returns count of newly inserted items
 */
function insertUpdates(items) {
  const now = new Date().toISOString();
  let newCount = 0;

  const insertMany = db.transaction((entries) => {
    for (const item of entries) {
      const result = insertUpdate.run({
        title: item.title,
        excerpt: item.excerpt || null,
        body: item.body || null,
        source: item.source,
        sourceType: item.sourceType,
        category: item.category,
        jurisdiction: item.jurisdiction,
        type: item.type || null,
        url: item.url || null,
        date: item.date,
        fetchedAt: now,
        contentHash: item.contentHash
      });
      if (result.changes > 0) newCount++;
    }
  });

  insertMany(items);
  return newCount;
}

/**
 * Log a fetch attempt
 */
function logFetch(source, status, itemsFound, itemsNew, errorMsg) {
  const now = new Date().toISOString();
  insertFetchLog.run({
    source,
    status,
    itemsFound: itemsFound || 0,
    itemsNew: itemsNew || 0,
    errorMsg: errorMsg || null,
    fetchedAt: now
  });

  // Update source status
  const totalItems = db.prepare('SELECT COUNT(*) as count FROM updates WHERE source = ?').get(source)?.count || 0;
  upsertSourceStatus.run({
    source,
    lastFetch: now,
    lastStatus: status,
    totalItems
  });
}

/**
 * Get updates with filters
 */
function getUpdates({
  jurisdiction = null,
  category = null,
  sourceType = null,
  source = null,
  search = null,
  limit = 100,
  offset = 0,
  since = null
} = {}) {
  let sql = 'SELECT * FROM updates WHERE 1=1';
  const params = {};

  if (jurisdiction && jurisdiction !== 'all') {
    sql += ' AND jurisdiction = @jurisdiction';
    params.jurisdiction = jurisdiction;
  }
  if (category && category !== 'all') {
    sql += ' AND category = @category';
    params.category = category;
  }
  if (sourceType) {
    sql += ' AND source_type = @sourceType';
    params.sourceType = sourceType;
  }
  if (source) {
    sql += ' AND source = @source';
    params.source = source;
  }
  if (search) {
    sql += ' AND (title LIKE @search OR excerpt LIKE @search OR body LIKE @search)';
    params.search = `%${search}%`;
  }
  if (since) {
    sql += ' AND date >= @since';
    params.since = since;
  }

  sql += ' ORDER BY date DESC LIMIT @limit OFFSET @offset';
  params.limit = limit;
  params.offset = offset;

  return db.prepare(sql).all(params);
}

/**
 * Get aggregate stats
 */
function getStats() {
  const total = db.prepare('SELECT COUNT(*) as count FROM updates').get().count;
  const byJurisdiction = db.prepare(
    'SELECT jurisdiction, COUNT(*) as count FROM updates GROUP BY jurisdiction'
  ).all();
  const byCategory = db.prepare(
    'SELECT category, COUNT(*) as count FROM updates GROUP BY category'
  ).all();
  const bySourceType = db.prepare(
    'SELECT source_type, COUNT(*) as count FROM updates GROUP BY source_type'
  ).all();
  const bySource = db.prepare(
    'SELECT source, COUNT(*) as count FROM updates GROUP BY source ORDER BY count DESC'
  ).all();
  const latestDate = db.prepare(
    'SELECT MAX(date) as latest FROM updates'
  ).get()?.latest;
  const sourceStatuses = db.prepare(
    'SELECT * FROM source_status ORDER BY last_fetch DESC'
  ).all();
  const recentLogs = db.prepare(
    'SELECT * FROM fetch_log ORDER BY fetched_at DESC LIMIT 50'
  ).all();

  return {
    total,
    byJurisdiction: Object.fromEntries(byJurisdiction.map(r => [r.jurisdiction, r.count])),
    byCategory: Object.fromEntries(byCategory.map(r => [r.category, r.count])),
    bySourceType: Object.fromEntries(bySourceType.map(r => [r.source_type, r.count])),
    bySource,
    latestDate,
    sourceStatuses,
    recentLogs
  };
}

/**
 * Get distinct sources for filter dropdowns
 */
function getSources() {
  return db.prepare(
    'SELECT DISTINCT source, source_type, jurisdiction FROM updates ORDER BY source'
  ).all();
}

/**
 * Get a single update by ID
 */
function getUpdateById(id) {
  return db.prepare('SELECT * FROM updates WHERE id = ?').get(id);
}

/**
 * Clear all updates (for testing/reset)
 */
function clearAll() {
  db.exec('DELETE FROM updates');
  db.exec('DELETE FROM fetch_log');
  db.exec('DELETE FROM source_status');
}


module.exports = {
  db,
  insertUpdates,
  logFetch,
  getUpdates,
  getStats,
  getSources,
  getUpdateById,
  clearAll
};
