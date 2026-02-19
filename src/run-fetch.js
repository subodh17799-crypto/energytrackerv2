// ============================================
// Manual Fetch Runner
// Usage: npm run fetch
// ============================================

require('dotenv').config();
const { fetchAll } = require('./fetcher');

(async () => {
  console.log('Manual fetch triggered.\n');
  try {
    const results = await fetchAll();
    console.log('\nDone. Exiting.');
    process.exit(0);
  } catch (err) {
    console.error('Fatal error:', err);
    process.exit(1);
  }
})();
