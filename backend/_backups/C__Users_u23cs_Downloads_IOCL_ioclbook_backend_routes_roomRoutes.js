const express = require('express');
const router = express.Router();
const db = require('../db');
const auth = require('../middleware/authMiddleware');

// GET all rooms (exclude maintenance) — use correct table/columns and promise API
router.get('/', auth, async (req, res) => {
    try {
        const [rows] = await db.execute(
            `SELECT id AS room_id, room_name, NULLIF(floor, '') AS floor, NULLIF(type, '') AS type, COALESCE(status, 'available') AS status
             FROM rooms
             WHERE COALESCE(status, '') != 'maintenance'`
        );
        res.json(rows);
    } catch (err) {
        console.error('Fetch rooms error:', err);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
