import express from 'express';
import db from '../db';
import { authenticateToken } from '../middleware/auth';

const router = express.Router();

router.use(authenticateToken);

interface Supplier {
  id?: number;
  name: string;
  contact?: string;
  address?: string;
}

router.get('/', (req, res) => {
  try {
    const suppliers = db.prepare('SELECT * FROM suppliers ORDER BY name').all() as Supplier[];
    res.json(suppliers);
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
});

router.post('/', (req, res) => {
  try {
    const supplier: Supplier = req.body;
    const result = db.prepare(`
      INSERT INTO suppliers (name, contact, address) 
      VALUES (?, ?, ?)
    `).run(supplier.name, supplier.contact, supplier.address);
    res.json({ id: result.lastInsertRowid, ...supplier });
  } catch (error) {
    res.status(400).json({ error: (error as Error).message });
  }
});

router.put('/:id', (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const supplier: Supplier = req.body;
    db.prepare(`
      UPDATE suppliers SET name = ?, contact = ?, address = ? WHERE id = ?
    `).run(supplier.name, supplier.contact, supplier.address, id);
    res.json({ id, ...supplier });
  } catch (error) {
    res.status(400).json({ error: (error as Error).message });
  }
});

router.delete('/:id', (req, res) => {
  try {
    const id = parseInt(req.params.id);
    db.prepare('DELETE FROM suppliers WHERE id = ?').run(id);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
});

export default router;

