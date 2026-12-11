import fs from 'node:fs/promises';
import bcrypt from 'bcrypt';
import { db } from './db.js';
import { SLOTS, today } from './rules.js';

await db.query(await fs.readFile(new URL('./schema.sql', import.meta.url), 'utf8'));
await db.query("DELETE FROM users WHERE email='demo@sweety.app'");
const { rows } = await db.query(
  "INSERT INTO users (name,email,password_hash) VALUES ('Demo User','demo@sweety.app',$1) RETURNING id",
  [await bcrypt.hash('demo1234', 10)]
);
for (let day = 0; day < 45; day++) {
  const date = new Date(Date.parse(today()) - day * 86400000).toISOString().slice(0, 10);
  for (const [i, slot] of SLOTS.entries()) {
    if (day === 0 && i === 3) continue;
    await db.query('INSERT INTO readings (user_id,date,slot,value) VALUES ($1,$2,$3,$4)',
      [rows[0].id, date, slot, 90 + i * 15 + Math.floor(Math.random() * 25)]);
  }
}
await db.end();
console.log('Seeded: demo@sweety.app / demo1234');
