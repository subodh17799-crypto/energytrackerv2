// ============================================
// Scheduler Module
// Cron-based automatic fetching
// ============================================

const cron = require('node-cron');
const { fetchAll, fetchRSSOnly } = require('./fetcher');

let isRunning = false;
let lastRun = null;
let scheduledJobs = [];

/**
 * Start all scheduled fetch jobs
 */
function startScheduler() {
  const cronExpr = process.env.FETCH_CRON || '0 */3 * * *'; // Default: every 3 hours

  console.log('⏰ Scheduler starting...');
  console.log(`   Full fetch schedule: ${cronExpr}`);
  console.log(`   RSS-only fetch: every 45 minutes\n`);

  // Full fetch (RSS + scrapers) — every 3 hours by default
  const fullJob = cron.schedule(cronExpr, async () => {
    if (isRunning) {
      console.log('⏳ Fetch already in progress, skipping...');
      return;
    }
    isRunning = true;
    try {
      await fetchAll();
      lastRun = { type: 'full', time: new Date().toISOString() };
    } catch (err) {
      console.error('❌ Scheduled full fetch failed:', err.message);
    } finally {
      isRunning = false;
    }
  }, { timezone: 'Asia/Kolkata' });

  // RSS-only fetch — every 45 minutes (faster, lighter)
  const rssJob = cron.schedule('*/45 * * * *', async () => {
    if (isRunning) return;
    isRunning = true;
    try {
      await fetchRSSOnly();
      lastRun = { type: 'rss', time: new Date().toISOString() };
    } catch (err) {
      console.error('❌ Scheduled RSS fetch failed:', err.message);
    } finally {
      isRunning = false;
    }
  }, { timezone: 'Asia/Kolkata' });

  scheduledJobs = [fullJob, rssJob];

  // Run initial fetch on startup (after a short delay to let server start)
  setTimeout(async () => {
    console.log('🚀 Running initial fetch on startup...\n');
    isRunning = true;
    try {
      await fetchAll();
      lastRun = { type: 'full', time: new Date().toISOString() };
    } catch (err) {
      console.error('❌ Initial fetch failed:', err.message);
    } finally {
      isRunning = false;
    }
  }, 5000);
}

/**
 * Stop all scheduled jobs
 */
function stopScheduler() {
  for (const job of scheduledJobs) {
    job.stop();
  }
  console.log('⏹️  Scheduler stopped.');
}

/**
 * Get scheduler status
 */
function getSchedulerStatus() {
  return {
    isRunning,
    lastRun,
    schedule: {
      full: process.env.FETCH_CRON || '0 */3 * * *',
      rss: '*/45 * * * *'
    },
    activeJobs: scheduledJobs.length
  };
}


module.exports = {
  startScheduler,
  stopScheduler,
  getSchedulerStatus
};
