import fs from 'fs';
import path from 'path';
import { pool } from '../config/db.js';

const sqlPath = path.resolve(__dirname, '../../sql/001_schema.sql');

async function migrate() {
  const sql = fs.readFileSync(sqlPath, 'utf-8');
  console.log('Running PostgreSQL schema migration...');
  await pool.query(sql);
  console.log('Migration complete.');
  await pool.end();
}

migrate().catch((err) => {
  console.error('Migration failed:', err);
  process.exit(1);
});
