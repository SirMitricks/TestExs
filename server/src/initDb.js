// Создаёт таблицы и тестовых пользователей: npm run db:init
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import bcrypt from 'bcryptjs';
import { pool } from './db.js';

const dirname = path.dirname(fileURLToPath(import.meta.url));
const schema = fs.readFileSync(path.join(dirname, '../db/schema.sql'), 'utf8');

const users = [
  { login: 'admin', password: 'admin123', role: 'admin' },
  { login: 'user', password: 'user123', role: 'user' },
];

const products = [
  { name: 'Клавиатура', price: 2500 },
  { name: 'Мышь', price: 900 },
];

try {
  await pool.query(schema);

  for (const u of users) {
    const hash = await bcrypt.hash(u.password, 10);
    await pool.query(
      `INSERT INTO users (login, password_hash, role) VALUES ($1, $2, $3)
       ON CONFLICT (login) DO NOTHING`,
      [u.login, hash, u.role],
    );
  }

  const { rows } = await pool.query('SELECT COUNT(*)::int AS count FROM products');
  if (rows[0].count === 0) {
    for (const p of products) {
      await pool.query('INSERT INTO products (name, price) VALUES ($1, $2)', [p.name, p.price]);
    }
  }

  console.log('База готова. Пользователи: admin/admin123, user/user123');
} catch (err) {
  console.error('Ошибка инициализации БД:', err.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
