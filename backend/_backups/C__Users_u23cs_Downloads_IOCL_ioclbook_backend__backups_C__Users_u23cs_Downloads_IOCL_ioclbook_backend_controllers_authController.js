const db = require('../db');
const bcrypt = require('bcrypt');

/* ================= REGISTER ================= */
exports.register = async (req, res) => {
    const { name, email, password, dept_code, role } = req.body;

    if (!name || !email || !password || !dept_code) {
        return res.status(400).json({ message: 'All fields are required' });
    }

    try {
        const [existing] = await db.query(
            'SELECT employee_id FROM employee WHERE email = ?',
            [email]
        );

        if (existing.length > 0) {
            return res.status(409).json({ message: 'Email already registered' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const userRole = role || 'employee';

        await db.query(
            `INSERT INTO employee (name, email, password, dept_code, role)
             VALUES (?, ?, ?, ?, ?)`,
            [name, email, hashedPassword, dept_code, userRole]
        );

        res.status(201).json({ message: 'Registration successful' });

    } catch (err) {
        console.error('Register error:', err);
        res.status(500).json({ message: 'Database error' });
    }
};


/* ================= LOGIN ================= */
exports.login = async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ message: 'All fields are required' });
    }

    try {
        const [rows] = await db.query(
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

        // ✅ STORE USER CORRECTLY IN SESSION
        req.session.user = {
            employee_id: user.employee_id,
            name: user.name,
            role: user.role
        };

        res.json({
            message: 'Login successful',
            user: req.session.user
        });

    } catch (err) {
        console.error('Login error:', err);
        res.status(500).json({ message: 'Database error' });
    }
};
