const db = require('../db');
const bcrypt = require('bcrypt');

/* ================= REGISTER ================= */
exports.register = async (req, res) => {
    const { name, email, password, dept_code, role } = req.body;
    console.log('register called, body:', { name, email, dept_code, role });

    if (!name || !email || !password || !dept_code) {
        console.warn('register validation failed', { name, email, dept_code, role });
        return res.status(400).json({ message: 'All fields are required' });
    }

    try {
        // Check if email already exists
        const [existing] = await db.execute(
            'SELECT employee_id FROM employee WHERE email = ?',
            [email]
        );

        if (existing && existing.length > 0) {
            console.warn('register duplicate email:', email);
            return res.status(409).json({ message: 'Email already registered' });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);
        const userRole = (role || 'employee').toLowerCase();

        // Generate employee_id as VARCHAR (e.g., EMP001, EMP002...)
        const [lastUser] = await db.execute(
            `SELECT employee_id FROM employee ORDER BY created_at DESC LIMIT 1`
        );

        let newId = 'EMP001';
        if (lastUser && lastUser.length > 0) {
            const lastId = lastUser[0].employee_id || '';
            const num = parseInt(String(lastId).replace(/[^0-9]/g, ''), 10);
            if (!isNaN(num)) newId = 'EMP' + (num + 1).toString().padStart(3, '0');
        }

        // Insert new user
        await db.execute(
            `INSERT INTO employee (employee_id, name, email, password, dept_code, role)
             VALUES (?, ?, ?, ?, ?, ?)`,
            [newId, name, email, hashedPassword, dept_code, userRole]
        );

        console.log('register success, employee_id=', newId);
        res.status(201).json({ message: 'Registration successful', employee_id: newId });

    } catch (err) {
        console.error('Register error:', err && err.stack ? err.stack : err);
        // return minimal DB hints to frontend for debugging
        const safeMsg = (err && err.code) ? `${err.code}: ${err.sqlMessage || err.message}` : 'Database error';
        res.status(500).json({ message: 'Database error', detail: safeMsg });
    }
};

/* ================= LOGIN ================= */
exports.login = async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ message: 'All fields are required' });
    }

    try {
        const [rows] = await db.execute(
            `SELECT employee_id, name, password, role
             FROM employee
             WHERE email = ?`,
            [email]
        );

        if (rows.length === 0) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        const user = rows[0];
        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        req.session = req.session || {};
        req.session.user = {
            id: user.employee_id,
            name: user.name,
            role: user.role
        };

        res.json({
            message: 'Login successful',
            user: req.session.user
        });

    } catch (err) {
        console.error('Login error:', err && err.stack ? err.stack : err);
        res.status(500).json({ message: 'Database error' });
    }
};
