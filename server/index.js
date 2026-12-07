import express from 'express';
import cors from 'cors';
import session from 'express-session';
import pg from 'pg';
import bcrypt from 'bcryptjs';

// ===== Настройки (поменяй под себя) =====
const PORT = 5000;
const CLIENT_URL = 'http://localhost:5173';
const SESSION_SECRET = 'testexs_session_secret';
const db = new pg.Pool({
  host: 'localhost',
  port: 5432,
  user: 'postgres',
  password: 'postgres',
  database: 'testexs',
});

const app = express();

// credentials: true — чтобы браузер отправлял cookie с сессией
app.use(cors({ origin: CLIENT_URL, credentials: true }));
app.use(express.json());

// Сессия хранится на сервере, у браузера только cookie с её id
app.use(
  session({
    secret: SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: { httpOnly: true, sameSite: 'lax', maxAge: 2 * 60 * 60 * 1000 }, // 2 часа
  }),
);

// ===== Проверка входа и роли =====
function auth(req, res, next) {
  if (!req.session.user) return res.status(401).json({ message: 'Требуется авторизация' });
  next();
}

function adminOnly(req, res, next) {
  if (req.session.user.role !== 'admin') {
    return res.status(403).json({ message: 'Доступ только для администратора' });
  }
  next();
}

function saveUser(req, user) {
  req.session.user = { id: user.id, login: user.login, role: user.role };
  return req.session.user;
}

// ===== Регистрация, вход, выход =====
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
  res.status(201).json(saveUser(req, rows[0]));
});

app.post('/api/auth/login', async (req, res) => {
  const { login, password } = req.body;
  const { rows } = await db.query('SELECT * FROM users WHERE login = $1', [login]);
  const user = rows[0];

  if (!user || !(await bcrypt.compare(password || '', user.password_hash))) {
    return res.status(401).json({ message: 'Неверный логин или пароль' });
  }
  res.json(saveUser(req, user));
});

// Кто сейчас вошёл (нужно клиенту после перезагрузки страницы)
app.get('/api/auth/me', (req, res) => {
  res.json(req.session.user || null);
});

app.post('/api/auth/logout', (req, res) => {
  req.session.destroy(() => {
    res.clearCookie('connect.sid');
    res.json({ message: 'Вы вышли' });
  });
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
