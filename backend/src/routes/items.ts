import express from 'express';
import db from '../db';
import { authenticateToken } from '../middleware/auth';

const router = express.Router();

router.use(authenticateToken);

interface Item {
  id?: number;
  name: string;
  code?: string;
  unit?: string;
  price: number;
  stock: number;
}

router.get('/', (req, res) => {
  try {
    const items = db.prepare('SELECT * FROM items ORDER BY name').all() as Item[];
    res.json(items);
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
});

router.post('/', (req, res) => {
  try {
    const item: Item = req.body;
    const result = db.prepare(`
      INSERT INTO items (name, code, unit, price, stock) 
      VALUES (?, ?, ?, ?, ?)
    `).run(item.name, item.code, item.unit, item.price, item.stock);
    res.json({ id: result.lastInsertRowid, ...item });
  } catch (error) {
    res.status(400).json({ error: (error as Error).message });
  }
});

router.put('/:id', (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const item: Item = req.body;
    db.prepare(`
      UPDATE items SET name = ?, code = ?, unit = ?, price = ?, stock = ? WHERE id = ?
    `).run(item.name, item.code, item.unit, item.price, item.stock, id);
    res.json({ id, ...item });
  } catch (error) {
    res.status(400).json({ error: (error as Error).message });
  }
});

router.delete('/:id', (req, res) => {
  try {
    const id = parseInt(req.params.id);
    db.prepare('DELETE FROM items WHERE id = ?').run(id);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
});

router.patch('/:id/stock', (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const qty = parseInt(req.body.qty as string);
    if (qty <= 0) {
      return res.status(400).json({ error: 'Quantity must be positive' });
    }
    db.prepare('UPDATE items SET stock = stock + ? WHERE id = ?').run(qty, id);
    const updatedItem = db.prepare('SELECT * FROM items WHERE id = ?').get(id);
    res.json(updatedItem);
  } catch (error) {
    res.status(400).json({ error: (error as Error).message });
  }
});

export default router;

