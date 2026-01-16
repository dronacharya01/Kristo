const db = require('../db');

exports.getAllRooms = async (req, res) => {
    try {
        const [rows] = await db.execute("SELECT id, room_name FROM rooms");
        res.json(rows);
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: "Database error" });
    }
};
