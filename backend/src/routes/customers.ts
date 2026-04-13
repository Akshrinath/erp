import express from 'express';
import db from '../db';
import { authenticateToken } from '../middleware/auth';

const router = express.Router();

router.use(authenticateToken);

interface Customer {
  id?: number;
  name: string;
  contact?: string;
  address?: string;
}

router.get('/', (req, res) => {
  try {
    const customers = db.prepare('SELECT * FROM customers ORDER BY name').all() as Customer[];
    res.json(customers);
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
});

router.post('/', (req, res) => {
  try {
    const customer: Customer = req.body;
    const result = db.prepare(`
      INSERT INTO customers (name, contact, address) 
      VALUES (?, ?, ?)
    `).run(customer.name, customer.contact, customer.address);
    res.json({ id: result.lastInsertRowid, ...customer });
  } catch (error) {
    res.status(400).json({ error: (error as Error).message });
  }
});

router.put('/:id', (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const customer: Customer = req.body;
    db.prepare(`
      UPDATE customers SET name = ?, contact = ?, address = ? WHERE id = ?
    `).run(customer.name, customer.contact, customer.address, id);
    res.json({ id, ...customer });
  } catch (error) {
    res.status(400).json({ error: (error as Error).message });
  }
});

router.delete('/:id', (req, res) => {
  try {
    const id = parseInt(req.params.id);
    db.prepare('DELETE FROM customers WHERE id = ?').run(id);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
});

export default router;

