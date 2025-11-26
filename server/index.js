const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const bodyParser = require('body-parser');

const app = express();
const PORT = 5000;
const SECRET_KEY = "super_secret_maintenance_key";

app.use(cors());
app.use(bodyParser.json());

// --- MOCK DATABASE ---
const USERS = [
    { id: 1, username: "admin", password: "password123", role: "admin" } // In prod, hash passwords!
];

let MAINTENANCE_TASKS = [
    { id: 1, server: "DB-01 (Ubuntu 22.04)", type: "Security Patch", status: "pending", scheduledFor: "2023-11-28", missing: false },
    { id: 2, server: "VM-Web-Cluster", type: "Kernel Upgrade", status: "completed", scheduledFor: "2023-11-20", missing: false },
    { id: 3, server: "Backup-Server-09", type: "Disk Cleanup", status: "pending", scheduledFor: "2023-10-15", missing: true }, // Overdue
];

// --- MIDDLEWARE ---
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    if (!token) return res.sendStatus(401);
    jwt.verify(token, SECRET_KEY, (err, user) => {
        if (err) return res.sendStatus(403);
        req.user = user;
        next();
    });
};

// --- ROUTES ---

// 1. Login (No Registration)
app.post('/api/login', (req, res) => {
    const { username, password } = req.body;
    const user = USERS.find(u => u.username === username && u.password === password);
    
    if (user) {
        const token = jwt.sign({ username: user.username, role: user.role }, SECRET_KEY, { expiresIn: '1h' });
        res.json({ token, role: user.role });
    } else {
        res.status(401).send('Invalid credentials');
    }
});

// 2. Get Dashboard Data
app.get('/api/maintenance', authenticateToken, (req, res) => {
    res.json(MAINTENANCE_TASKS);
});

// 3. Add Request
app.post('/api/maintenance', authenticateToken, (req, res) => {
    const newTask = {
        id: MAINTENANCE_TASKS.length + 1,
        server: req.body.server,
        type: req.body.type,
        status: "pending",
        scheduledFor: req.body.date,
        missing: false
    };
    MAINTENANCE_TASKS.push(newTask);
    res.json(newTask);
});

// 4. Manage Users (Mock)
app.get('/api/users', authenticateToken, (req, res) => {
    // Only admins can see this
    res.json(USERS.map(u => ({ id: u.id, username: u.username, role: u.role })));
});

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));