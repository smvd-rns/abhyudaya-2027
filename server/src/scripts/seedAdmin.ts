import bcrypt from 'bcryptjs';
import { pool, query } from '../config/db.js';

async function seedAdmin() {
  const name = process.env.ADMIN_SEED_NAME || 'Abhyudaya Admin';
  const email = (process.env.ADMIN_SEED_EMAIL || 'admin@abhyudaya.org').toLowerCase();
  const mobile = process.env.ADMIN_SEED_MOBILE || '9999999999';
  const password = process.env.ADMIN_SEED_PASSWORD || 'ChangeMe@2027!';

  const passwordHash = await bcrypt.hash(password, 10);

  await query(
    `INSERT INTO users (
       full_name, email, mobile, password_hash, role, approval_status,
       can_scan_checkin, can_scan_prasadam, can_scan_gift
     ) VALUES ($1, $2, $3, $4, 'ADMIN', 'APPROVED', TRUE, TRUE, TRUE)
     ON CONFLICT (LOWER(email)) DO UPDATE
     SET full_name = EXCLUDED.full_name,
         password_hash = EXCLUDED.password_hash,
         role = 'ADMIN',
         approval_status = 'APPROVED',
         is_active = TRUE,
         can_scan_checkin = TRUE,
         can_scan_prasadam = TRUE,
         can_scan_gift = TRUE`,
    [name, email, mobile, passwordHash]
  );

  console.log(`Admin account ready: ${email}`);
  await pool.end();
}

seedAdmin().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
