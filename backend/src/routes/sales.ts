import express from 'express';
import db from '../db';
import { authenticateToken } from '../middleware/auth';

const router = express.Router();
router.use(authenticateToken);

interface Sale {
  id?: number;
  customer_id: number;
  total: number;
}

interface SaleItem {
  sale_id?: number;
  item_id: number;
  qty: number;
  price: number;
}

// GET all sales
router.get('/', (req, res) => {
  try {
    const sales = db.prepare(`
      SELECT s.*, c.name as customer_name 
      FROM sales s 
      LEFT JOIN customers c ON s.customer_id = c.id 
      ORDER BY s.date DESC
    `).all();
    res.json(sales);
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
});

// POST new sale
router.post('/', (req, res) => {
  const body = req.body || {};
  const tx = db.transaction(() => {
  console.log('Sales POST body:', body);
    const customer_id = parseInt(body.customer_id as string) || 0;
    const total = parseFloat(body.total as string) || 0;
    const items = body.items as any[];

    
    // Validate
    if (customer_id <= 0) {
      throw new Error('Valid customer_id required');
    }
    if (!Array.isArray(items) || items.length === 0) {
      throw new Error('At least one item required');
    }
    if (!total || total < 0) {
      throw new Error('Valid total required');
    }
    
    // Check customer
    const customer = db.prepare('SELECT id FROM customers WHERE id = ?').get(customer_id);
    if (!customer) {
      throw new Error('Customer not found');
    }
    
    // Check items
    for (const item of items) {
      if (!Number.isInteger(item.item_id) || item.item_id <= 0 || !item.qty || item.qty <= 0 || !item.price || item.price < 0) {
        throw new Error('Valid item data required');
      }
      const it: any = db.prepare('SELECT id, stock FROM items WHERE id = ?').get(item.item_id);
      if (!it) {
        throw new Error(`Item ${item.item_id} not found`);
      }
      if (it.stock < item.qty) {
        throw new Error(`Insufficient stock for item ${item.item_id}`);
      }
    }
    
    const result = db.prepare(`
      INSERT INTO sales (customer_id, total) VALUES (?, ?)
    `).run(customer_id, total);
    
    const saleId = result.lastInsertRowid as number;
    
    for (const item of items) {
      db.prepare(`
        INSERT INTO sale_items (sale_id, item_id, qty, price) VALUES (?, ?, ?, ?)
      `).run(saleId, item.item_id, item.qty, item.price);
      
      db.prepare(`
        UPDATE items SET stock = stock - ? WHERE id = ?
      `).run(item.qty, item.item_id);
    }
    
    const sale = db.prepare(`
      SELECT s.*, c.name as customer_name 
      FROM sales s LEFT JOIN customers c ON s.customer_id = c.id 
      WHERE s.id = ?
    `).get(saleId);
    
    return sale;
  });
  
  try {
    const sale = tx();
    res.json(sale);
  } catch (error) {
    res.status(400).json({ error: (error as Error).message });
  }
});

// GET sale by ID with items
router.get('/:id', (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const sale = db.prepare(`
      SELECT s.*, c.name as customer_name 
      FROM sales s 
      LEFT JOIN customers c ON s.customer_id = c.id 
      WHERE s.id = ?
    `).get(id);

    const items = db.prepare(`
      SELECT si.*, i.name, i.code 
      FROM sale_items si 
      LEFT JOIN items i ON si.item_id = i.id 
      WHERE si.sale_id = ?
    `).all(id);

    res.json({ sale, items });
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
});

router.put('/:id', (req, res) => {
  const body = req.body || {};
  const saleId = parseInt(req.params.id);
  const tx = db.transaction(() => {
    const customer_id = parseInt(body.customer_id as string) || 0;
    const total = parseFloat(body.total as string) || 0;
    const items = body.items as any[];

    if (saleId <= 0) {
      throw new Error('Valid sale ID required');
    }
    if (customer_id <= 0) {
      throw new Error('Valid customer_id required');
    }
    if (!Array.isArray(items) || items.length === 0) {
      throw new Error('At least one item required');
    }
    if (!total || total < 0) {
      throw new Error('Valid total required');
    }

    const existingSale = db.prepare('SELECT id FROM sales WHERE id = ?').get(saleId);
    if (!existingSale) {
      throw new Error('Sale not found');
    }

    // Restore old items stock
    const oldItems = db.prepare('SELECT item_id, qty FROM sale_items WHERE sale_id = ?').all(saleId);
    for (const item of oldItems as any[]) {
      db.prepare('UPDATE items SET stock = stock + ? WHERE id = ?').run(item.qty, item.item_id);
    }

    // Delete old items
    db.prepare('DELETE FROM sale_items WHERE sale_id = ?').run(saleId);

    // Update sale
    db.prepare('UPDATE sales SET customer_id = ?, total = ? WHERE id = ?').run(customer_id, total, saleId);

    // Add new items
    for (const item of items) {
      const item_id = parseInt(item.item_id as string) || 0;
      const qty = parseInt(item.qty as string) || 0;
      const price = parseFloat(item.price as string) || 0;

      if (item_id <= 0 || qty <= 0 || price < 0) {
        throw new Error('Valid item data required');
      }

      const it: any = db.prepare('SELECT id, stock FROM items WHERE id = ?').get(item_id);
      if (!it) {
        throw new Error(`Item ${item_id} not found`);
      }
      if (it.stock < qty) {
        throw new Error(`Insufficient stock for item ${item_id}`);
      }

      db.prepare('INSERT INTO sale_items (sale_id, item_id, qty, price) VALUES (?, ?, ?, ?)').run(saleId, item_id, qty, price);
      db.prepare('UPDATE items SET stock = stock - ? WHERE id = ?').run(qty, item_id);
    }

    const updatedSale = db.prepare(`
      SELECT s.*, c.name as customer_name 
      FROM sales s LEFT JOIN customers c ON s.customer_id = c.id 
      WHERE s.id = ?
    `).get(saleId);

    return updatedSale;
  });

  try {
    const sale = tx();
    res.json(sale);
  } catch (error) {
    res.status(400).json({ error: (error as Error).message });
  }
});

router.delete('/:id', (req, res) => {
  try {
    const id = parseInt(req.params.id);
    // Get items first to restore stock
    const items = db.prepare('SELECT item_id, qty FROM sale_items WHERE sale_id = ?').all(id);
    
    for (const item of items as any[]) {
      db.prepare('UPDATE items SET stock = stock + ? WHERE id = ?').run(item.qty, item.item_id);
    }


    db.prepare('DELETE FROM sale_items WHERE sale_id = ?').run(id);
    db.prepare('DELETE FROM sales WHERE id = ?').run(id);
    
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
});

export default router;

