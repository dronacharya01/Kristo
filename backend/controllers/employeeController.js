const db = require('../db');
const bcrypt = require('bcrypt');

/* ================= ADD EMPLOYEE (ADMIN ONLY) ================= */
exports.addEmployee = async (req, res) => {
    const { name, email, password, dept_code, role } = req.body;

    if (!name || !email || !password || !dept_code) {
        return res.status(400).json({ message: 'All fields are required' });
    }

    try {
        const hashedPassword = await bcrypt.hash(password, 10);

        const sql = `
            INSERT INTO employee (name, email, password, dept_code, role)
            VALUES (?, ?, ?, ?, ?)
        `;

        await db.execute(sql, [name, email, hashedPassword, dept_code, role || 'employee']);
        res.status(201).json({ message: 'Employee added successfully' });
    } catch (err) {
        console.error('addEmployee error:', err);
        if (err && err.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ message: 'Email already exists' });
        }
        res.status(500).json({ message: 'Database error' });
    }
};

/* ================= GET ALL EMPLOYEES ================= */
exports.getAllEmployees = async (req, res) => {
    try {
        const [results] = await db.execute('SELECT employee_id, name, email, role FROM employee');
        res.json(results);
    } catch (err) {
        console.error('getAllEmployees error:', err);
        res.status(500).json({ message: 'Database error' });
    }
};
