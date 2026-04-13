import express from 'express';
import db from '../db';
import { authenticateToken } from '../middleware/auth';

const router = express.Router();
router.use(authenticateToken);

interface Outward {
  id?: number;
  item_id: number;
  qty: number;
  date: string;
  notes?: string;
}

router.get('/', (req, res) => {
  try {
    const outwards = db.prepare(`
      SELECT o.*, it.name as item_name 
      FROM outwards o 
      JOIN items it ON o.item_id = it.id 
      ORDER BY o.date DESC
    `).all() as Outward[];
    res.json(outwards);
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
});

router.post('/', (req, res) => {
  try {
    const outward: Outward = req.body;
    
    // Check stock availability
    const currentStock = db.prepare('SELECT stock FROM items WHERE id = ?').get(outward.item_id) as any;
    if (!currentStock || currentStock.stock < outward.qty) {

      return res.status(400).json({ error: 'Insufficient stock' });
    }
    
    // Insert outward record
    const result = db.prepare(`
      INSERT INTO outwards (item_id, qty, date, notes) 
      VALUES (?, ?, ?, ?)
    `).run(outward.item_id, outward.qty, outward.date || new Date().toISOString().split('T')[0], outward.notes);
    
    // Update item stock
    db.prepare(`
      UPDATE items SET stock = stock - ? WHERE id = ?
    `).run(outward.qty, outward.item_id);
    
    res.json({ id: result.lastInsertRowid, success: true });
  } catch (error) {
    res.status(400).json({ error: (error as Error).message });
  }
});

router.put('/:id', (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const outward: Outward = req.body;
    
    // Get old
    const old = db.prepare('SELECT qty, item_id FROM outwards WHERE id = ?').get(id) as any;
    if (!old) return res.status(404).json({ error: 'Not found' });
    
    // Stock reverse old
    db.prepare('UPDATE items SET stock = stock + ? WHERE id = ?').run(old.qty, old.item_id);
    
    // Update
    db.prepare(`
      UPDATE outwards SET item_id = ?, qty = ?, date = ?, notes = ? WHERE id = ?
    `).run(outward.item_id, outward.qty, outward.date || new Date().toISOString().split('T')[0], outward.notes, id);
    
    // Check new stock
    const currentStock = db.prepare('SELECT stock FROM items WHERE id = ?').get(outward.item_id) as any;
    if (!currentStock || currentStock.stock < outward.qty) {
      // Rollback update
      db.prepare(`
        UPDATE outwards SET item_id = ?, qty = ?, date = ?, notes = ? WHERE id = ?
      `).run(old.item_id, old.qty, old.date, old.notes, id);
      return res.status(400).json({ error: 'Insufficient stock for new qty' });
    }
    
    // Stock subtract new
    db.prepare('UPDATE items SET stock = stock - ? WHERE id = ?').run(outward.qty, outward.item_id);
    
    res.json({ id, ...outward });
  } catch (error) {
    res.status(400).json({ error: (error as Error).message });
  }
});

router.delete('/:id', (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const outward = db.prepare('SELECT qty, item_id FROM outwards WHERE id = ?').get(id) as any;
    if (!outward) return res.status(404).json({ error: 'Not found' });
    
    // Restore stock
    db.prepare('UPDATE items SET stock = stock + ? WHERE id = ?').run(outward.qty, outward.item_id);
    
    db.prepare('DELETE FROM outwards WHERE id = ?').run(id);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
});

router.get('/items', (req, res) => {
  try {
    const items = db.prepare('SELECT id, name, stock FROM items WHERE stock > 0 ORDER BY name').all();
    res.json(items);
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
});

export default router;

