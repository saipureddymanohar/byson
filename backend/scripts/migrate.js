// Runs every .sql file in database/migrations, then (with --seed) database/seeds.
// Usage: npm run migrate            -> migrations only
//        npm run migrate -- --seed  -> migrations + sample data
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const pool = require('../src/config/db');

const root = path.join(__dirname, '..', '..', 'database');

async function runDir(dir) {
  const files = fs.readdirSync(dir).filter((f) => f.endsWith('.sql')).sort();
  for (const file of files) {
    console.log(`Running ${path.basename(dir)}/${file}`);
    await pool.query(fs.readFileSync(path.join(dir, file), 'utf8'));
  }
}

(async () => {
  try {
    await runDir(path.join(root, 'migrations'));
    if (process.argv.includes('--seed')) await runDir(path.join(root, 'seeds'));
    console.log('Done.');
  } catch (err) {
    console.error(err.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
})();
