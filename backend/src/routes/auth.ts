import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import db from '../db';
import { User } from '../types';



const router = express.Router();
const JWT_SECRET = 'your-super-secret-jwt-key-change-in-production';

router.post('/login', (req, res) => {
  console.log('Login attempt:', req.body);
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password required' });
  }

  console.log('Looking for user:', username);
const userResult = db.prepare('SELECT * FROM users WHERE username = ?').get(username);
  console.log('User found:', !!userResult);
  if (!userResult) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }
  const user: User = userResult as User;
  const passMatch = bcrypt.compareSync(password, user.password);
  console.log('Password match:', passMatch);
  if (!passMatch) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  const token = jwt.sign({ id: user.id, username: user.username }, JWT_SECRET, { expiresIn: '24h' });
  res.json({ token, user: { id: user.id, username: user.username } });
});

export default router;

