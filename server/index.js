import express from 'express';
import cors from 'cors';
import pg from 'pg';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

// ===== Настройки (поменяй под себя) =====
const PORT = 5000;
const JWT_SECRET = 'testexs_secret_key';
const db = new pg.Pool({
  host: 'localhost',
  port: 5432,
  user: 'postgres',
  password: 'postgres',
  database: 'testexs',
});

const app = express();
app.use(cors());
app.use(express.json());

// ===== Проверка токена и роли =====
function auth(req, res, next) {
  const token = (req.headers.authorization || '').replace('Bearer ', '');
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ message: 'Требуется авторизация' });
  }
}

function adminOnly(req, res, next) {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Доступ только для администратора' });
  }
  next();
}

function makeToken(user) {
  const payload = { id: user.id, login: user.login, role: user.role };
  return { token: jwt.sign(payload, JWT_SECRET, { expiresIn: '2h' }), user: payload };
}

// ===== Регистрация и вход =====
app.post('/api/auth/register', async (req, res) => {
  const { login, password } = req.body;
  if (!login || !password) return res.status(400).json({ message: 'Введите логин и пароль' });

  const exists = await db.query('SELECT id FROM users WHERE login = $1', [login]);
  if (exists.rows.length) return res.status(409).json({ message: 'Такой логин уже занят' });

  const hash = await bcrypt.hash(password, 10);
  const { rows } = await db.query(
    "INSERT INTO users (login, password_hash, role) VALUES ($1, $2, 'user') RETURNING id, login, role",
    [login, hash],
  );
  res.status(201).json(makeToken(rows[0]));
});

app.post('/api/auth/login', async (req, res) => {
  const { login, password } = req.body;
  const { rows } = await db.query('SELECT * FROM users WHERE login = $1', [login]);
  const user = rows[0];

  if (!user || !(await bcrypt.compare(password || '', user.password_hash))) {
    return res.status(401).json({ message: 'Неверный логин или пароль' });
  }
  res.json(makeToken(user));
});

// ===== Товары =====
// GET — доступен всем
app.get('/api/products', async (req, res) => {
  const { rows } = await db.query('SELECT id, name, price::float AS price, created_at FROM products ORDER BY id');
  res.json(rows);
});

// POST — только админ
app.post('/api/products', auth, adminOnly, async (req, res) => {
  const { name, price } = req.body;
  if (!name || price === undefined || price < 0) {
    return res.status(400).json({ message: 'Укажите название и цену' });
  }
  const { rows } = await db.query(
    'INSERT INTO products (name, price) VALUES ($1, $2) RETURNING id, name, price::float AS price, created_at',
    [name, price],
  );
  res.status(201).json(rows[0]);
});

// DELETE — только админ
app.delete('/api/products/:id', auth, adminOnly, async (req, res) => {
  const { rowCount } = await db.query('DELETE FROM products WHERE id = $1', [req.params.id]);
  if (!rowCount) return res.status(404).json({ message: 'Товар не найден' });
  res.json({ message: 'Удалено', id: Number(req.params.id) });
});

// ===== Ошибки =====
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: 'Ошибка сервера' });
});

app.listen(PORT, () => console.log(`Сервер: http://localhost:${PORT}`));
