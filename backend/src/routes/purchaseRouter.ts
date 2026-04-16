import express from 'express';
import db from '../db';
import { authenticateToken } from '../middleware/auth';

const router = express.Router();
router.use(authenticateToken);

router.get('/', (req, res) => {
  try {
    const purchases = db.prepare(`
      SELECT p.*, s.name as supplier_name 
      FROM purchases p 
      JOIN suppliers s ON p.supplier_id = s.id 
      ORDER BY p.date DESC
    `).all();
    res.json(purchases);
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
});

router.get('/:id', (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const purchase = db.prepare(`
      SELECT p.*, s.name as supplier_name 
      FROM purchases p 
      JOIN suppliers s ON p.supplier_id = s.id 
      WHERE p.id = ?
    `).get(id);
    
    if (!purchase) {
      return res.status(404).json({ error: 'Purchase not found' });
    }
    
    const items = db.prepare(`
      SELECT pi.*, i.name 
      FROM purchase_items pi 
      JOIN items i ON pi.item_id = i.id 
      WHERE pi.purchase_id = ?
    `).all(id);
    
    res.json({ purchase, items });
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
});


router.post('/', (req, res) => {
  const body = req.body || {};
  const tx = db.transaction(() => {
    console.log('Purchase POST body:', body);
    const supplier_id = parseInt(body.supplier_id as string) || 0;
    const total = parseFloat(body.total as string) || 0;
    const items = body.items as any[];
    
    // Validate
    if (supplier_id <= 0) {
      throw new Error('Valid supplier_id required');
    }
    if (!Array.isArray(items) || items.length === 0) {
      throw new Error('At least one item required');
    }
    if (!total || total < 0) {
      throw new Error('Valid total required');
    }
    
    // Check supplier
    const supplier = db.prepare('SELECT id FROM suppliers WHERE id = ?').get(supplier_id);
    if (!supplier) {
      throw new Error('Supplier not found');
    }
    
    // Check items
    for (const item of items) {
      if (!Number.isInteger(item.item_id) || item.item_id <= 0 || !item.qty || item.qty <= 0 || !item.price || item.price < 0) {
        throw new Error('Valid item data required');
      }
      const it: any = db.prepare('SELECT id FROM items WHERE id = ?').get(item.item_id);
      if (!it) {
        throw new Error(`Item ${item.item_id} not found`);
      }
    }
    
    const result = db.prepare(`
      INSERT INTO purchases (supplier_id, total) 
      VALUES (?, ?)
    `).run(supplier_id, total);
    
    const purchaseId = result.lastInsertRowid;
    for (const item of items) {
      db.prepare(`
        INSERT INTO purchase_items (purchase_id, item_id, qty, price) 
        VALUES (?, ?, ?, ?)
      `).run(purchaseId, item.item_id, item.qty, item.price);
      
      db.prepare('UPDATE items SET stock = stock + ? WHERE id = ?').run(item.qty, item.item_id);
    }
    
    // Return updated purchase
    const purchase = db.prepare(`
      SELECT p.*, s.name as supplier_name 
      FROM purchases p JOIN suppliers s ON p.supplier_id = s.id 
      WHERE p.id = ?
    `).get(purchaseId);
    
    return purchase;
  });
  
  try {
    const purchase = tx();
    res.json(purchase);
  } catch (error) {
    res.status(400).json({ error: (error as Error).message });
  }
});

router.put('/:id', (req, res) => {
  const tx = db.transaction(() => {
    const id = parseInt(req.params.id);
    const { supplier_id, total, items } = req.body;
    
    // Validate
    if (!supplier_id || !Number.isInteger(supplier_id) || supplier_id <= 0) {
      throw new Error('Valid supplier_id required');
    }
    if (!Array.isArray(items) || items.length === 0) {
      throw new Error('At least one item required');
    }
    if (!total || total < 0) {
      throw new Error('Valid total required');
    }
    
    // Check purchase exists
    const purchase = db.prepare('SELECT id FROM purchases WHERE id = ?').get(id);
    if (!purchase) throw new Error('Purchase not found');
    
    // Reverse old items stock
    const oldItems = db.prepare('SELECT pi.item_id, pi.qty FROM purchase_items pi WHERE pi.purchase_id = ?').all(id) as any[];
    oldItems.forEach(item => {
      db.prepare('UPDATE items SET stock = stock - ? WHERE id = ?').run(item.qty, item.item_id);
    });
    
    // Delete old items
    db.prepare('DELETE FROM purchase_items WHERE purchase_id = ?').run(id);
    
    // Update purchase
    db.prepare('UPDATE purchases SET supplier_id = ?, total = ? WHERE id = ?').run(supplier_id, total, id);
    
    // Add new items
    for (const item of items) {
      if (!Number.isInteger(item.item_id) || item.item_id <= 0 || !item.qty || item.qty <= 0 || !item.price || item.price < 0) {
        throw new Error('Valid item data required');
      }
      const it: any = db.prepare('SELECT id FROM items WHERE id = ?').get(item.item_id);
      if (!it) throw new Error(`Item ${item.item_id} not found`);
      
      db.prepare(`
        INSERT INTO purchase_items (purchase_id, item_id, qty, price) 
        VALUES (?, ?, ?, ?)
      `).run(id, item.item_id, item.qty, item.price);
      
      db.prepare('UPDATE items SET stock = stock + ? WHERE id = ?').run(item.qty, item.item_id);
    }
    
    // Return updated
    const updated = db.prepare(`
      SELECT p.*, s.name as supplier_name 
      FROM purchases p JOIN suppliers s ON p.supplier_id = s.id 
      WHERE p.id = ?
    `).get(id);
    
    return updated;
  });
  
  try {
    const purchase = tx();
    res.json(purchase);
  } catch (error) {
    res.status(400).json({ error: (error as Error).message });
  }
});

router.delete('/:id', (req, res) => {
  try {
    const id = parseInt(req.params.id);
    
    // Reverse stock
    const oldItems = db.prepare('SELECT pi.item_id, pi.qty FROM purchase_items pi WHERE pi.purchase_id = ?').all(id) as any[];
    oldItems.forEach(item => {
      db.prepare('UPDATE items SET stock = stock - ? WHERE id = ?').run(item.qty, item.item_id);
    });
    
    // Delete items & purchase
    db.prepare('DELETE FROM purchase_items WHERE purchase_id = ?').run(id);
    db.prepare('DELETE FROM purchases WHERE id = ?').run(id);
    
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
});

export default router;
