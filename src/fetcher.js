// ============================================
// Fetcher Module
// RSS feed parsing + web scraping + classification
// ============================================

const RSSParser = require('rss-parser');
const axios = require('axios');
const cheerio = require('cheerio');
const crypto = require('crypto');
const sources = require('./sources');
const database = require('./database');

const USER_AGENT = process.env.USER_AGENT || 'EnergyPulse/1.0 (Energy Policy Tracker)';
const REQUEST_TIMEOUT = 15000; // 15 seconds

const rssParser = new RSSParser({
  timeout: REQUEST_TIMEOUT,
  headers: { 'User-Agent': USER_AGENT },
  customFields: {
    item: [['dc:creator', 'creator'], ['content:encoded', 'contentEncoded']]
  }
});

const axiosClient = axios.create({
  timeout: REQUEST_TIMEOUT,
  headers: { 'User-Agent': USER_AGENT },
  // Don't throw on non-2xx so we can handle gracefully
  validateStatus: () => true
});


// ── Utilities ───────────────────────────────

/**
 * Generate a content hash for deduplication
 * Based on source + title (normalized)
 */
function contentHash(source, title) {
  const normalized = `${source}::${title}`.toLowerCase().replace(/\s+/g, ' ').trim();
  return crypto.createHash('sha256').update(normalized).digest('hex').substring(0, 16);
}

/**
 * Auto-classify content as 'energy' or 'climate' based on keywords
 */
function classifyCategory(title, excerpt, defaultCategory) {
  const text = `${title} ${excerpt || ''}`.toLowerCase();

  let energyScore = 0;
  let climateScore = 0;

  for (const keyword of sources.categoryKeywords.energy) {
    if (text.includes(keyword.toLowerCase())) energyScore++;
  }
  for (const keyword of sources.categoryKeywords.climate) {
    if (text.includes(keyword.toLowerCase())) climateScore++;
  }

  if (energyScore === 0 && climateScore === 0) return defaultCategory || 'energy';
  return climateScore > energyScore ? 'climate' : 'energy';
}

/**
 * Extract clean text excerpt from HTML
 */
function extractExcerpt(html, maxLen = 300) {
  if (!html) return null;
  const $ = cheerio.load(html);
  const text = $.text().replace(/\s+/g, ' ').trim();
  return text.length > maxLen ? text.substring(0, maxLen) + '...' : text;
}

/**
 * Parse date string into ISO format, with fallback to today
 */
function parseDate(dateStr) {
  if (!dateStr) return new Date().toISOString().split('T')[0];
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return new Date().toISOString().split('T')[0];
    return d.toISOString().split('T')[0];
  } catch {
    return new Date().toISOString().split('T')[0];
  }
}

/**
 * Delay helper for polite scraping
 */
function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}


// ── RSS Fetcher ─────────────────────────────

/**
 * Fetch and process a single RSS feed
 */
async function fetchRSSFeed(feedConfig) {
  const { name, url, sourceType, jurisdiction, defaultCategory, type } = feedConfig;

  console.log(`  📡 Fetching RSS: ${name} — ${url}`);

  try {
    const feed = await rssParser.parseURL(url);
    const items = (feed.items || []).map(item => {
      const title = (item.title || '').trim();
      if (!title) return null;

      const excerpt = extractExcerpt(item.contentSnippet || item.contentEncoded || item.content || item.summary);
      const body = extractExcerpt(item.contentEncoded || item.content || item.summary, 2000);
      const category = classifyCategory(title, excerpt, defaultCategory);
      const date = parseDate(item.pubDate || item.isoDate);

      return {
        title,
        excerpt,
        body,
        source: name,
        sourceType,
        category,
        jurisdiction,
        type: type || 'News',
        url: item.link || null,
        date,
        contentHash: contentHash(name, title)
      };
    }).filter(Boolean);

    const newCount = database.insertUpdates(items);
    database.logFetch(name, 'success', items.length, newCount, null);

    console.log(`  ✅ ${name}: ${items.length} items found, ${newCount} new`);
    return { source: name, status: 'success', found: items.length, new: newCount };

  } catch (err) {
    const errMsg = err.message || String(err);
    console.error(`  ❌ ${name}: ${errMsg}`);
    database.logFetch(name, 'error', 0, 0, errMsg);
    return { source: name, status: 'error', error: errMsg };
  }
}


// ── Web Scraper ─────────────────────────────

/**
 * Scrape a government/regulatory website
 */
async function scrapeSource(scraperConfig) {
  const { name, baseUrl, targets, sourceType, jurisdiction } = scraperConfig;
  const allResults = [];

  for (const target of targets) {
    console.log(`  🔍 Scraping: ${name} — ${target.url}`);

    try {
      const response = await axiosClient.get(target.url);

      if (response.status !== 200) {
        console.warn(`  ⚠️  ${name} returned status ${response.status}`);
        database.logFetch(name, 'error', 0, 0, `HTTP ${response.status}`);
        continue;
      }

      const $ = cheerio.load(response.data);
      const items = [];

      // Try each selector pattern (sites may restructure)
      const containerSelectors = target.selectors.container.split(', ');
      let elements = $([]);

      for (const sel of containerSelectors) {
        const found = $(sel.trim());
        if (found.length > 0) {
          elements = found;
          break;
        }
      }

      elements.each((i, el) => {
        if (i >= 30) return false; // Cap at 30 items per page

        const $el = $(el);

        // Extract title — try multiple selectors
        let title = '';
        const titleSelectors = target.selectors.title.split(', ');
        for (const sel of titleSelectors) {
          const found = $el.find(sel.trim());
          if (found.length > 0) {
            title = found.first().text().trim();
            break;
          }
        }
        // Fallback: use the element's own text
        if (!title) title = $el.text().trim().substring(0, 200);
        if (!title || title.length < 5) return;

        // Extract link
        let link = null;
        const linkSelectors = target.selectors.link.split(', ');
        for (const sel of linkSelectors) {
          const found = $el.find(sel.trim());
          if (found.length > 0) {
            link = found.first().attr('href');
            break;
          }
        }
        // Resolve relative URLs
        if (link && !link.startsWith('http')) {
          link = new URL(link, baseUrl).href;
        }

        // Extract date
        let dateStr = null;
        if (target.selectors.date) {
          const dateSelectors = target.selectors.date.split(', ');
          for (const sel of dateSelectors) {
            const found = $el.find(sel.trim());
            if (found.length > 0) {
              dateStr = found.first().text().trim();
              break;
            }
          }
        }
        const date = parseDate(dateStr);

        const category = classifyCategory(title, '', target.category);

        items.push({
          title,
          excerpt: title, // Government sites rarely have excerpts
          body: null,
          source: name,
          sourceType,
          category,
          jurisdiction,
          type: target.type,
          url: link,
          date,
          contentHash: contentHash(name, title)
        });
      });

      const newCount = database.insertUpdates(items);
      database.logFetch(name, 'success', items.length, newCount, null);
      console.log(`  ✅ ${name} (${target.type}): ${items.length} items found, ${newCount} new`);

      allResults.push({ source: name, target: target.url, status: 'success', found: items.length, new: newCount });

    } catch (err) {
      const errMsg = err.message || String(err);
      console.error(`  ❌ ${name} scraper error: ${errMsg}`);
      database.logFetch(name, 'error', 0, 0, errMsg);
      allResults.push({ source: name, target: target.url, status: 'error', error: errMsg });
    }

    // Polite delay between requests to same domain
    await delay(2000);
  }

  return allResults;
}


// ── Main Fetch Orchestrator ─────────────────

/**
 * Fetch ALL sources (RSS + scrapers)
 * Called by scheduler and manual trigger
 */
async function fetchAll() {
  const startTime = Date.now();
  console.log('\n══════════════════════════════════════════');
  console.log('🚀 EnergyPulse — Starting full fetch cycle');
  console.log(`   ${new Date().toISOString()}`);
  console.log('══════════════════════════════════════════\n');

  const results = { rss: [], scrapers: [], duration: 0 };

  // 1. Fetch all India RSS feeds
  console.log('📰 INDIA RSS FEEDS:');
  for (const feed of sources.india_rss) {
    const result = await fetchRSSFeed(feed);
    results.rss.push(result);
    await delay(1000); // Polite delay between feeds
  }

  // 2. Fetch all World RSS feeds
  console.log('\n🌍 WORLD RSS FEEDS:');
  for (const feed of sources.world_rss) {
    const result = await fetchRSSFeed(feed);
    results.rss.push(result);
    await delay(1000);
  }

  // 3. Scrape government/regulatory sites
  console.log('\n🏛️  INDIA GOVERNMENT SCRAPERS:');
  for (const scraper of sources.india_scrapers) {
    const scraperResults = await scrapeSource(scraper);
    results.scrapers.push(...scraperResults);
    await delay(3000); // Longer delay between different government sites
  }

  results.duration = ((Date.now() - startTime) / 1000).toFixed(1);

  // Summary
  const rssSuccess = results.rss.filter(r => r.status === 'success').length;
  const rssErrors = results.rss.filter(r => r.status === 'error').length;
  const totalNew = results.rss.reduce((sum, r) => sum + (r.new || 0), 0)
    + results.scrapers.reduce((sum, r) => sum + (r.new || 0), 0);

  console.log('\n══════════════════════════════════════════');
  console.log('📊 FETCH SUMMARY');
  console.log(`   RSS feeds: ${rssSuccess} success, ${rssErrors} errors`);
  console.log(`   Scrapers: ${results.scrapers.length} targets processed`);
  console.log(`   New items: ${totalNew}`);
  console.log(`   Duration: ${results.duration}s`);
  console.log('══════════════════════════════════════════\n');

  return results;
}

/**
 * Fetch only RSS feeds (faster, for more frequent runs)
 */
async function fetchRSSOnly() {
  console.log('\n📡 Quick RSS fetch starting...\n');
  const results = [];

  for (const feed of [...sources.india_rss, ...sources.world_rss]) {
    const result = await fetchRSSFeed(feed);
    results.push(result);
    await delay(800);
  }

  const totalNew = results.reduce((sum, r) => sum + (r.new || 0), 0);
  console.log(`\n✅ RSS fetch complete. ${totalNew} new items.\n`);
  return results;
}


module.exports = {
  fetchAll,
  fetchRSSOnly,
  fetchRSSFeed,
  scrapeSource
};
