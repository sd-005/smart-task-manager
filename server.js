// server.js
const express = require('express');
const path = require('path');
const session = require('express-session');
const bcrypt = require('bcrypt');
const db = require('./database');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));
app.use(session({
    secret: 'smart-task-manager-secret-key', // In production, use environment variables
    resave: false,
    saveUninitialized: false,
    cookie: { secure: false, maxAge: 24 * 60 * 60 * 1000 } // 24 hours
}));

// --- Authentication Routes ---

// Register User
app.post('/api/register', async (req, res) => {
    const { username, email, password } = req.body;
    
    if (!username || !email || !password) {
        return res.status(400).json({ error: 'All fields are required' });
    }

    try {
        const hashedPassword = await bcrypt.hash(password, 10);
        const sql = `INSERT INTO users (username, email, password) VALUES (?, ?, ?)`;
        
        db.run(sql, [username, email, hashedPassword], function(err) {
            if (err) {
                return res.status(400).json({ error: 'Username or email already exists' });
            }
            res.status(201).json({ message: 'User registered successfully' });
        });
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Login User
app.post('/api/login', (req, res) => {
    const { username, password } = req.body;
    
    const sql = `SELECT * FROM users WHERE username = ?`;
    db.get(sql, [username], async (err, user) => {
        if (err) return res.status(500).json({ error: 'Database error' });
        if (!user) return res.status(400).json({ error: 'Invalid username or password' });

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(400).json({ error: 'Invalid username or password' });

        // Set session
        req.session.userId = user.id;
        req.session.username = user.username;
        
        res.json({ message: 'Login successful', username: user.username });
    });
});

// Logout User
app.post('/api/logout', (req, res) => {
    req.session.destroy(err => {
        if (err) return res.status(500).json({ error: 'Could not log out' });
        res.clearCookie('connect.sid');
        res.json({ message: 'Logout successful' });
    });
});

// Check auth status
app.get('/api/auth/status', (req, res) => {
    if (req.session.userId) {
        res.json({ authenticated: true, username: req.session.username });
    } else {
        res.status(401).json({ authenticated: false });
    }
});

// --- Middleware for Protected Routes ---
const requireLogin = (req, res, next) => {
    if (!req.session.userId) {
        return res.status(401).json({ error: 'Unauthorized: Please login first' });
    }
    next();
};

// --- Task Routes (Protected) ---

// Get all tasks for logged in user
app.get('/api/tasks', requireLogin, (req, res) => {
    const userId = req.session.userId;
    const sql = `SELECT * FROM tasks WHERE user_id = ? ORDER BY id DESC`;
    
    db.all(sql, [userId], (err, rows) => {
        if (err) return res.status(500).json({ error: 'Database error' });
        res.json({ tasks: rows });
    });
});

// Add a new task
app.post('/api/tasks', requireLogin, (req, res) => {
    const { title, description, deadline } = req.body;
    const userId = req.session.userId;
    
    if (!title) return res.status(400).json({ error: 'Title is required' });

    const sql = `INSERT INTO tasks (user_id, title, description, deadline, status) VALUES (?, ?, ?, ?, 'pending')`;
    db.run(sql, [userId, title, description, deadline], function(err) {
        if (err) return res.status(500).json({ error: 'Failed to add task' });
        res.status(201).json({ id: this.lastID, title, description, deadline, status: 'pending' });
    });
});

// Update a task (edit details or mark complete)
app.put('/api/tasks/:id', requireLogin, (req, res) => {
    const taskId = req.params.id;
    const userId = req.session.userId;
    const { title, description, deadline, status } = req.body;

    const sql = `UPDATE tasks SET title = ?, description = ?, deadline = ?, status = ? WHERE id = ? AND user_id = ?`;
    db.run(sql, [title, description, deadline, status, taskId, userId], function(err) {
        if (err) return res.status(500).json({ error: 'Failed to update task' });
        if (this.changes === 0) return res.status(404).json({ error: 'Task not found or unauthorized' });
        res.json({ message: 'Task updated successfully' });
    });
});

// Delete a task
app.delete('/api/tasks/:id', requireLogin, (req, res) => {
    const taskId = req.params.id;
    const userId = req.session.userId;

    const sql = `DELETE FROM tasks WHERE id = ? AND user_id = ?`;
    db.run(sql, [taskId, userId], function(err) {
        if (err) return res.status(500).json({ error: 'Failed to delete task' });
        if (this.changes === 0) return res.status(404).json({ error: 'Task not found or unauthorized' });
        res.json({ message: 'Task deleted successfully' });
    });
});

// Serve frontend files explicitly if needed (static middleware handles this usually)
app.get('/dashboard', (req, res) => {
    if (!req.session.userId) {
        return res.redirect('/');
    }
    res.sendFile(path.join(__dirname, 'public', 'dashboard.html'));
});

// Start server
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
