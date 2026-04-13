import express from 'express';
import db from '../db';
import { authenticateToken } from '../middleware/auth';

const router = express.Router();
router.use(authenticateToken);

interface Inward {
  id?: number;
  item_id: number;
  qty: number;
  date: string;
  notes?: string;
}

router.get('/', (req, res) => {
  try {
    const inwards = db.prepare(`
      SELECT i.*, it.name as item_name 
      FROM inwards i 
      JOIN items it ON i.item_id = it.id 
      ORDER BY i.date DESC
    `).all() as Inward[];
    res.json(inwards);
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
});

router.post('/', (req, res) => {
  try {
    const inward: Inward = req.body;
    
    // Insert inward record
    const result = db.prepare(`
      INSERT INTO inwards (item_id, qty, date, notes) 
      VALUES (?, ?, ?, ?)
    `).run(inward.item_id, inward.qty, inward.date || new Date().toISOString().split('T')[0], inward.notes);
    
    // Update item stock
    db.prepare(`
      UPDATE items SET stock = stock + ? WHERE id = ?
    `).run(inward.qty, inward.item_id);
    
    res.json({ id: result.lastInsertRowid, success: true });
  } catch (error) {
    res.status(400).json({ error: (error as Error).message });
  }
});

router.put('/:id', (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const inward: Inward = req.body;
    
    // Get old qty
    const old = db.prepare('SELECT qty, item_id FROM inwards WHERE id = ?').get(id) as any;
    if (!old) return res.status(404).json({ error: 'Not found' });
    
    // Stock reverse old
    db.prepare('UPDATE items SET stock = stock - ? WHERE id = ?').run(old.qty, old.item_id);
    
    // Update
    db.prepare(`
      UPDATE inwards SET item_id = ?, qty = ?, date = ?, notes = ? WHERE id = ?
    `).run(inward.item_id, inward.qty, inward.date || new Date().toISOString().split('T')[0], inward.notes, id);
    
    // Stock add new
    db.prepare('UPDATE items SET stock = stock + ? WHERE id = ?').run(inward.qty, inward.item_id);
    
    res.json({ id, ...inward });
  } catch (error) {
    res.status(400).json({ error: (error as Error).message });
  }
});

router.delete('/:id', (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const inward = db.prepare('SELECT qty, item_id FROM inwards WHERE id = ?').get(id) as any;
    if (!inward) return res.status(404).json({ error: 'Not found' });
    
    // Restore stock
    db.prepare('UPDATE items SET stock = stock + ? WHERE id = ?').run(inward.qty, inward.item_id);
    
    db.prepare('DELETE FROM inwards WHERE id = ?').run(id);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
});

router.get('/items', (req, res) => {
  try {
    const items = db.prepare('SELECT id, name, stock FROM items ORDER BY name').all();
    res.json(items);
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
});

export default router;

