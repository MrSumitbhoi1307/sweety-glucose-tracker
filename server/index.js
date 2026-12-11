import express from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { db } from './db.js';
import { validate, range, stats, today } from './rules.js';

const app = express();
app.use(express.json());
const fail = (res, error, code = 400) => res.status(code).json({ error });
const session = (user) => ({
  token: jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: '7d' }),
  name: user.name,
});

app.post('/api/register', async (req, res) => {
  const { name, email, password } = req.body;
  if (!name?.trim() || !/^\S+@\S+\.\S+$/.test(email) || !(password?.length >= 6))
    return fail(res, 'Enter a name, a valid email and a password of 6+ characters.');
  const { rows } = await db.query(
    'INSERT INTO users (name,email,password_hash) VALUES ($1,$2,$3) ON CONFLICT (email) DO NOTHING RETURNING id,name',
    [name.trim(), email.toLowerCase(), await bcrypt.hash(password, 10)]
  );
  if (!rows[0]) return fail(res, 'This email is already registered.', 409);
  res.status(201).json(session(rows[0]));
});

app.post('/api/login', async (req, res) => {
  const { email = '', password = '' } = req.body;
  const { rows } = await db.query('SELECT * FROM users WHERE email=$1', [email.toLowerCase()]);
  if (!rows[0] || !(await bcrypt.compare(password, rows[0].password_hash)))
    return fail(res, 'Wrong email or password.', 401);
  res.json(session(rows[0]));
});

app.use('/api', (req, res, next) => {
  try {
    req.userId = jwt.verify(req.headers.authorization?.split(' ')[1], process.env.JWT_SECRET).id;
    next();
  } catch {
    fail(res, 'Please log in.', 401);
  }
});

const COLS = 'id, date::text AS date, slot, value';
const between = async (userId, from, to) =>
  (await db.query(`SELECT ${COLS} FROM readings WHERE user_id=$1 AND date BETWEEN $2 AND $3 ORDER BY date DESC, id DESC`, [userId, from, to])).rows;

app.get('/api/readings', async (req, res) => res.json(await between(req.userId, '1900-01-01', today())));

async function save(req, res) {
  const id = Number(req.params.id) || 0;
  const { date, slot, value } = req.body;
  // check basic fields first, so a bad date never reaches the database
  const basic = validate(req.body);
  if (basic) return fail(res, basic);
  const others = (await between(req.userId, date, date)).filter((r) => r.id !== id);
  const error = validate(req.body, others);
  if (error) return fail(res, error);
  const params = [req.userId, date, slot, Number(value)];
  const sql = id
    ? `UPDATE readings SET date=$2, slot=$3, value=$4 WHERE user_id=$1 AND id=$5 RETURNING ${COLS}`
    : `INSERT INTO readings (user_id,date,slot,value) VALUES ($1,$2,$3,$4) RETURNING ${COLS}`;
  const { rows } = await db.query(sql, id ? [...params, id] : params);
  if (!rows[0]) return fail(res, 'Reading not found.', 404);
  res.status(id ? 200 : 201).json(rows[0]);
}
app.post('/api/readings', save);
app.put('/api/readings/:id', save);

app.delete('/api/readings/:id', async (req, res) => {
  const { rowCount } = await db.query('DELETE FROM readings WHERE id=$1 AND user_id=$2', [Number(req.params.id) || 0, req.userId]);
  rowCount ? res.status(204).end() : fail(res, 'Reading not found.', 404);
});

app.get('/api/reports/:type', async (req, res) => {
  const { type } = req.params;
  const date = req.query.date || today();
  if (!['daily', 'mtd', 'monthly'].includes(type) || !/^\d{4}-\d{2}-\d{2}$/.test(date) || isNaN(Date.parse(date)))
    return fail(res, 'Invalid report request.');
  const [from, to] = range(type, date);
  const readings = await between(req.userId, from, to);
  res.json({ from, to, ...stats(readings), readings });
});

app.use((err, req, res, next) => {
  console.error(err);
  if (err.code === '23505') return fail(res, 'You already have a reading for this slot and date.', 409);
  fail(res, 'Something went wrong.', 500);
});

app.listen(process.env.PORT || 4000, () => console.log('API running'));
