import dotenv from 'dotenv';
dotenv.config({ path: require('path').join(__dirname, '../.env') });

import fs from 'fs';
import path from 'path';
import pool from '../src/db';

async function runMigrations() {
  const client = await pool.connect();
  try {
    console.log('🗄️  Running ServHub database migrations...');
    const migrationsDir = path.join(__dirname, 'migrations');
    const files = fs.readdirSync(migrationsDir).filter(f => f.endsWith('.sql')).sort();
    for (const file of files) {
      const sql = fs.readFileSync(path.join(migrationsDir, file), 'utf8');
      console.log(`  ▶ Running ${file}...`);
      await client.query(sql);
      console.log(`  ✅ ${file} completed`);
    }
    console.log('\n✅ All migrations completed successfully!\n');
  } catch (err) {
    console.error('❌ Migration failed:', err);
    process.exit(1);
  } finally {
    client.release();
    await pool.end();
  }
}

runMigrations();
