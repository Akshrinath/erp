import express from 'express';
import cors from 'cors';
import path from 'path';
import db from './db';
import authRouter from './routes/auth';
import itemsRouter from './routes/items';
import customersRouter from './routes/customers';
import suppliersRouter from './routes/suppliers';
import inwardsRouter from './routes/inwardsRouter';
import outwardsRouter from './routes/outwardsRouter';
import { salesRouter } from './routes/salesRouter';
import purchaseRouter from './routes/purchaseRouter';
import { authenticateToken, AuthRequest } from './middleware/auth';

const app = express();

const PORT = process.env.PORT || 3003;

// ✅ Fix CORS for production
app.use(cors({
  origin: process.env.NODE_ENV === 'production' ? '*' : 'http://localhost:3000',
  credentials: true
}));
app.use(express.json());

// API Routes
app.use('/api/v1/auth', authRouter);
app.use('/api/v1/items', itemsRouter);
app.use('/api/v1/customers', customersRouter);
app.use('/api/v1/suppliers', suppliersRouter);
app.use('/api/v1/inwards', inwardsRouter);
app.use('/api/v1/outwards', outwardsRouter);
app.use('/api/v1/sales', salesRouter);
app.use('/api/v1/purchases', purchaseRouter);

// Protected test endpoint
app.get('/api/v1/protected', authenticateToken, (req: AuthRequest, res) => {
  res.json({ message: 'Protected data', user: req.user });
});

// Test DB endpoint (no auth)
app.get('/api/v1/test-db', (req, res) => {
  try {
    const count = db.prepare('SELECT COUNT(*) as count FROM users').get() as any;
    res.json({ success: true, userCount: count.count });
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
});

// ✅ Serve React frontend
app.use(express.static(path.join(__dirname, '../../frontend/dist')));

// ✅ Handle React routing - must be last!
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../../frontend/dist/index.html'));
});

app.listen(PORT, () => {
  console.log(`ERP Backend running on http://localhost:${PORT}`);
});