import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { pool } from '../db.js';

const router = Router();

function makeToken(user) {
  const payload = { id: user.id, login: user.login, role: user.role };
  const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '2h' });
  return { token, user: payload };
}

// POST /api/auth/register  { login, password } -> { token, user }
// Новые пользователи всегда получают роль user; админ создаётся только через db:init
router.post('/register', async (req, res, next) => {
  try {
    const { login, password } = req.body ?? {};
    if (typeof login !== 'string' || login.trim().length < 3) {
      return res.status(400).json({ message: 'Логин — минимум 3 символа' });
    }
    if (typeof password !== 'string' || password.length < 6) {
      return res.status(400).json({ message: 'Пароль — минимум 6 символов' });
    }

    const hash = await bcrypt.hash(password, 10);
    const { rows } = await pool.query(
      `INSERT INTO users (login, password_hash, role) VALUES ($1, $2, 'user')
       ON CONFLICT (login) DO NOTHING
       RETURNING id, login, role`,
      [login.trim(), hash],
    );

    if (!rows[0]) {
      return res.status(409).json({ message: 'Такой логин уже занят' });
    }
    res.status(201).json(makeToken(rows[0]));
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/login  { login, password } -> { token, user }
router.post('/login', async (req, res, next) => {
  try {
    const { login, password } = req.body ?? {};
    if (!login || !password) {
      return res.status(400).json({ message: 'Введите логин и пароль' });
    }

    const { rows } = await pool.query(
      'SELECT id, login, password_hash, role FROM users WHERE login = $1',
      [login],
    );
    const user = rows[0];

    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      return res.status(401).json({ message: 'Неверный логин или пароль' });
    }

    res.json(makeToken(user));
  } catch (err) {
    next(err);
  }
});

export default router;
