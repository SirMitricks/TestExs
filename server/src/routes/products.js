import { Router } from 'express';
import { pool } from '../db.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';

const router = Router();

// GET /api/products — доступен всем, без авторизации
router.get('/', async (req, res, next) => {
  try {
    const { rows } = await pool.query(
      'SELECT id, name, price::float AS price, created_at FROM products ORDER BY id',
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

// POST /api/products — только админ
router.post('/', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const { name, price } = req.body ?? {};
    const numPrice = Number(price);

    if (!name || typeof name !== 'string' || !Number.isFinite(numPrice) || numPrice < 0) {
      return res.status(400).json({ message: 'Укажите название и неотрицательную цену' });
    }

    const { rows } = await pool.query(
      'INSERT INTO products (name, price) VALUES ($1, $2) RETURNING id, name, price::float AS price, created_at',
      [name.trim(), numPrice],
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/products/:id — только админ
router.delete('/:id', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      return res.status(400).json({ message: 'Некорректный id' });
    }

    const { rowCount } = await pool.query('DELETE FROM products WHERE id = $1', [id]);
    if (rowCount === 0) {
      return res.status(404).json({ message: 'Товар не найден' });
    }
    res.json({ message: 'Удалено', id });
  } catch (err) {
    next(err);
  }
});

export default router;
