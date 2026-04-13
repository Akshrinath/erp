const Database = require('better-sqlite3');
const bcrypt = require('bcryptjs');

const db = new Database('erp.db');

const hashedPassword = bcrypt.hashSync('admin', 10);
const hashedPassword2 = bcrypt.hashSync('System@123', 10);

// Users
db.prepare(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL
  )
`).run();

db.prepare('INSERT OR IGNORE INTO users (username, password) VALUES (?, ?)').run('admin', hashedPassword);
db.prepare('INSERT OR IGNORE INTO users (username, password) VALUES (?, ?)').run('zcadmin', hashedPassword2);

// Items
db.prepare(`
  CREATE TABLE IF NOT EXISTS items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    code TEXT UNIQUE,
    unit TEXT,
    price REAL DEFAULT 0,
    stock INTEGER DEFAULT 0
  )
`).run();

const itemNames = ['Laptop', 'Mouse', 'Keyboard', 'Monitor', 'RAM 8GB'];
itemNames.forEach(name => {
  db.prepare('INSERT OR IGNORE INTO items (name, code, unit, price, stock) VALUES (?, ?, ?, ?, ?)').run(
    name, name.toLowerCase(), 'pcs', Math.random() * 1000 + 100, Math.floor(Math.random() * 50)
  );
});

// Customers
db.prepare(`
  CREATE TABLE IF NOT EXISTS customers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    contact TEXT,
    address TEXT
  )
`).run();

db.prepare('INSERT OR IGNORE INTO customers (name, contact) VALUES (?, ?)').run('ABC Corp', '1234567890');
db.prepare('INSERT OR IGNORE INTO customers (name, contact) VALUES (?, ?)').run('XYZ Ltd', '0987654321');

// Suppliers
db.prepare(`
  CREATE TABLE IF NOT EXISTS suppliers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    contact TEXT,
    address TEXT
  )
`).run();

db.prepare('INSERT OR IGNORE INTO suppliers (name, contact) VALUES (?, ?)').run('Tech Supplier', '1112223334');
db.prepare('INSERT OR IGNORE INTO suppliers (name, contact) VALUES (?, ?)').run('Hardware Inc', '4445556667');

console.log('✅ Seed complete: admin/admin, zcadmin/System@123, 5 items, 2 customers, 2 suppliers');
db.close();

