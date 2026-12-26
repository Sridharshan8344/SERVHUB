import dotenv from 'dotenv';
dotenv.config({ path: require('path').join(__dirname, '../.env') });

import fs from 'fs';
import path from 'path';
import pool from '../src/db';

async function runSeed() {
  const client = await pool.connect();
  try {
    console.log('🌱 Seeding ServHub database with Perundurai data...');
    const sql = fs.readFileSync(path.join(__dirname, 'seed.sql'), 'utf8');
    await client.query(sql);
    console.log('\n✅ Seed data inserted successfully!');
    console.log('   📍 6 Perundurai service providers loaded\n');
  } catch (err) {
    console.error('❌ Seed failed:', err);
    process.exit(1);
  } finally {
    client.release();
    await pool.end();
  }
}

runSeed();
