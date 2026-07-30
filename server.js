/**
 * Fatota Cafe - Secure Express Server & Admin Dashboard Backend
 * Admin Username: john
 * Password: 01100251208
 */

const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');

let sqlite3;
try {
    sqlite3 = require('sqlite3').verbose();
} catch (e) {
    sqlite3 = null;
}

const app = express();
const PORT = process.env.PORT || 8000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname)));

// --------------------------------------------------------------------------
// Auth & Security Configuration (Admin Username: john)
// --------------------------------------------------------------------------
const ADMIN_USERNAME = 'john';
const ADMIN_SALT = 'fatota_salt_2026';

function hashPassword(password) {
    return crypto.createHash('sha256').update(password + ADMIN_SALT).digest('hex');
}
const EXPECTED_HASH = hashPassword('01100251208');

const activeSessions = new Map();
const SESSION_DURATION_MS = 15 * 60 * 1000; // 15 minutes timeout

function createSession() {
    const token = crypto.randomBytes(32).toString('hex');
    const expiresAt = Date.now() + SESSION_DURATION_MS;
    activeSessions.set(token, expiresAt);
    return { token, expiresAt };
}

function isValidSession(token) {
    if (!token || !activeSessions.has(token)) return false;
    const expiresAt = activeSessions.get(token);
    if (Date.now() > expiresAt) {
        activeSessions.delete(token);
        return false;
    }
    activeSessions.set(token, Date.now() + SESSION_DURATION_MS);
    return true;
}

function requireAdminAuth(req, res, next) {
    const authHeader = req.headers['authorization'] || '';
    const token = authHeader.replace('Bearer ', '').trim();
    if (!isValidSession(token)) {
        return res.status(401).json({ success: false, error: 'غير مصرح: يرجى تسجيل الدخول باسم john' });
    }
    next();
}

// --------------------------------------------------------------------------
// Database Storage Layer
// --------------------------------------------------------------------------
const dbPath = path.join(__dirname, 'fatota_analytics.db');
const jsonStorePath = path.join(__dirname, 'fatota_analytics.json');
let db = null;

if (sqlite3) {
    db = new sqlite3.Database(dbPath, (err) => {
        if (!err) {
            console.log('Connected to SQLite database.');
            initSqliteTables();
        }
    });
} else {
    initJsonStore();
}

function initSqliteTables() {
    db.serialize(() => {
        db.run(`CREATE TABLE IF NOT EXISTS visitors (id INTEGER PRIMARY KEY AUTOINCREMENT, ip TEXT, user_agent TEXT, page TEXT, timestamp INTEGER, date_str TEXT)`);
        db.run(`CREATE TABLE IF NOT EXISTS orders (id INTEGER PRIMARY KEY AUTOINCREMENT, order_id TEXT, customer_name TEXT, delivery_type TEXT, address TEXT, total_amount REAL, items_json TEXT, timestamp INTEGER, date_str TEXT)`);
        db.run(`CREATE TABLE IF NOT EXISTS products (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT, price REAL, cat TEXT, concept TEXT)`);
    });
}

function initJsonStore() {
    if (!fs.existsSync(jsonStorePath)) {
        fs.writeFileSync(jsonStorePath, JSON.stringify({ visitors: [], orders: [], products: [] }, null, 2), 'utf-8');
    }
}

function readJsonStore() {
    try {
        if (fs.existsSync(jsonStorePath)) return JSON.parse(fs.readFileSync(jsonStorePath, 'utf-8'));
    } catch (e) {}
    return { visitors: [], orders: [], products: [] };
}

function writeJsonStore(data) {
    try { fs.writeFileSync(jsonStorePath, JSON.stringify(data, null, 2), 'utf-8'); } catch (e) {}
}

// --------------------------------------------------------------------------
// API Endpoints
// --------------------------------------------------------------------------

// 1. Admin Login (Username: john)
app.post('/api/admin/login', (req, res) => {
    const { username, password } = req.body;
    if (username === ADMIN_USERNAME && hashPassword(password) === EXPECTED_HASH) {
        const session = createSession();
        return res.json({ success: true, token: session.token, expiresAt: session.expiresAt });
    }
    return res.status(401).json({ success: false, error: 'اسم المستخدم (john) أو كلمة المرور غير صحيحة' });
});

// 2. Track Visit & Track Order
app.post('/api/track-visit', (req, res) => {
    const ip = req.ip || '127.0.0.1';
    const userAgent = req.headers['user-agent'] || 'Unknown';
    const page = req.body.page || '/';
    const timestamp = Date.now();
    const dateStr = new Date().toISOString().split('T')[0];

    if (db) {
        db.run(`INSERT INTO visitors (ip, user_agent, page, timestamp, date_str) VALUES (?, ?, ?, ?, ?)`, [ip, userAgent, page, timestamp, dateStr]);
    } else {
        const store = readJsonStore();
        store.visitors.push({ id: timestamp, ip, user_agent: userAgent, page, timestamp, date_str: dateStr });
        writeJsonStore(store);
    }
    res.json({ success: true });
});

app.post('/api/track-order', (req, res) => {
    const { orderId, customerName, deliveryType, address, totalAmount, items } = req.body;
    const timestamp = Date.now();
    const dateStr = new Date().toISOString().split('T')[0];
    const itemsJson = JSON.stringify(items || []);

    if (db) {
        db.run(`INSERT INTO orders (order_id, customer_name, delivery_type, address, total_amount, items_json, timestamp, date_str) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [orderId || `ORD-${Date.now()}`, customerName || 'عميل', deliveryType || 'توصيل', address || '', totalAmount || 0, itemsJson, timestamp, dateStr]);
    } else {
        const store = readJsonStore();
        store.orders.push({ id: timestamp, order_id: orderId || `ORD-${Date.now()}`, customer_name: customerName, delivery_type: deliveryType, address, total_amount: totalAmount, items_json: itemsJson, timestamp, date_str: dateStr });
        writeJsonStore(store);
    }
    res.json({ success: true });
});

// 3. Product Management (Add, Edit, Delete Products by Admin john)
app.get('/api/products', (req, res) => {
    if (db) {
        db.all(`SELECT * FROM products ORDER BY id DESC`, [], (err, rows) => {
            res.json({ success: true, products: rows || [] });
        });
    } else {
        const store = readJsonStore();
        res.json({ success: true, products: store.products || [] });
    }
});

app.post('/api/admin/products', requireAdminAuth, (req, res) => {
    const { name, price, cat, concept } = req.body;
    if (!name || !price) return res.status(400).json({ success: false, error: 'يرجى ملء اسم المنتج والسعر' });

    if (db) {
        db.run(`INSERT INTO products (name, price, cat, concept) VALUES (?, ?, ?, ?)`, [name, price, cat || 'منوعات', concept || 'sweet'], function(err) {
            res.json({ success: true, product: { id: this.lastID, name, price, cat, concept } });
        });
    } else {
        const store = readJsonStore();
        const newProduct = { id: Date.now(), name, price, cat: cat || 'منوعات', concept: concept || 'sweet' };
        store.products.push(newProduct);
        writeJsonStore(store);
        res.json({ success: true, product: newProduct });
    }
});

app.delete('/api/admin/products/:id', requireAdminAuth, (req, res) => {
    const productId = req.params.id;
    if (db) {
        db.run(`DELETE FROM products WHERE id = ?`, [productId], (err) => {
            res.json({ success: true });
        });
    } else {
        const store = readJsonStore();
        store.products = store.products.filter(p => str(p.id) !== str(productId));
        writeJsonStore(store);
        res.json({ success: true });
    }
});

// 4. Metrics Endpoint
app.get('/api/admin/metrics', requireAdminAuth, (req, res) => {
    const todayStr = new Date().toISOString().split('T')[0];

    if (db) {
        db.all(`SELECT * FROM visitors ORDER BY timestamp DESC`, [], (err, visitors) => {
            db.all(`SELECT * FROM orders ORDER BY timestamp DESC`, [], (err, orders) => {
                res.json({ success: true, data: processMetrics(visitors || [], orders || [], todayStr) });
            });
        });
    } else {
        const store = readJsonStore();
        res.json({ success: true, data: processMetrics(store.visitors, store.orders, todayStr) });
    }
});

function processMetrics(visitors, orders, todayStr) {
    const totalVisitors = visitors.length;
    const visitorsToday = visitors.filter(v => v.date_str === todayStr).length;
    const totalOrders = orders.length;
    const ordersToday = orders.filter(o => o.date_str === todayStr).length;
    const totalRevenue = orders.reduce((s, o) => s + (parseFloat(o.total_amount) || 0), 0);
    const revenueToday = orders.filter(o => o.date_str === todayStr).reduce((s, o) => s + (parseFloat(o.total_amount) || 0), 0);
    const conversionRate = totalVisitors > 0 ? ((totalOrders / totalVisitors) * 100).toFixed(1) : 0;

    const productCounts = {};
    orders.forEach(o => {
        try {
            JSON.parse(o.items_json || '[]').forEach(i => {
                productCounts[i.name] = (productCounts[i.name] || 0) + (parseInt(i.qty) || 1);
            });
        } catch (e) {}
    });

    const mostRequested = Object.keys(productCounts).map(name => ({ name, count: productCounts[name] })).sort((a, b) => b.count - a.count).slice(0, 7);

    const last7Days = [];
    for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        last7Days.push(d.toISOString().split('T')[0]);
    }

    return {
        totalVisitors, visitorsToday, totalOrders, ordersToday, totalRevenue, revenueToday, conversionRate, mostRequested,
        latestOrders: orders.slice(0, 10).map(o => ({ ...o, items: (() => { try { return JSON.parse(o.items_json); } catch(e){ return []; } })() })),
        latestVisitors: visitors.slice(0, 10),
        trafficTrend: last7Days.map(d => ({ date: d, count: visitors.filter(v => v.date_str === d).length })),
        revenueTrend: last7Days.map(d => ({ date: d, amount: orders.filter(o => o.date_str === d).reduce((s, o) => s + (parseFloat(o.total_amount) || 0), 0) }))
    };
}

app.listen(PORT, () => {
    console.log(`Fatota Server Running on Port ${PORT}. Admin Username: john`);
});
