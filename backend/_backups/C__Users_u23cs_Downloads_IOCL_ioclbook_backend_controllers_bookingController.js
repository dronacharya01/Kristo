const db = require('../db');

async function createBooking(req, res, next) {
    try {
        console.log('createBooking called, body:', req.body);
        const { room_id, date, start_time, end_time, purpose, attendees, user_id } = req.body;

        if (!room_id || !date || !start_time || !end_time || !purpose || !attendees || !user_id) {
            console.warn('createBooking validation failed', { room_id, date, start_time, end_time, purpose, attendees, user_id });
            return res.status(400).json({ message: 'Missing required fields' });
        }

        const startDateTime = `${date} ${start_time}`;
        const endDateTime = `${date} ${end_time}`;

        if (isNaN(new Date(startDateTime)) || isNaN(new Date(endDateTime))) {
            return res.status(400).json({ message: 'Invalid date/time format' });
        }
        if (new Date(startDateTime) >= new Date(endDateTime)) {
            return res.status(400).json({ message: 'Start must be before end' });
        }

        const attendeesNum = parseInt(attendees, 10);
        if (isNaN(attendeesNum) || attendeesNum <= 0) {
            return res.status(400).json({ message: 'Invalid attendees count' });
        }

        const overlapSql = `SELECT COUNT(*) AS cnt FROM bookings WHERE room_id = ? AND NOT (end_time <= ? OR start_time >= ?)`;
        console.log('Overlap check SQL:', overlapSql, [room_id, startDateTime, endDateTime]);
        const [overlapRows] = await db.execute(overlapSql, [room_id, startDateTime, endDateTime]);

        if (overlapRows && overlapRows[0] && overlapRows[0].cnt > 0) {
            return res.status(409).json({ message: 'Time slot not available for selected room' });
        }

        const insertSql = `INSERT INTO bookings (employee_id, room_id, start_time, end_time, purpose, attendees, status) VALUES (?, ?, ?, ?, ?, ?, 'pending')`;
        console.log('Insert SQL:', insertSql, [user_id, room_id, startDateTime, endDateTime, purpose, attendeesNum]);
        const [result] = await db.execute(insertSql, [user_id, room_id, startDateTime, endDateTime, purpose, attendeesNum]);

        return res.status(201).json({ booking_id: result.insertId, message: 'bookings created' });
    } catch (err) {
        console.error('createBooking error:', err && err.stack ? err.stack : err);
        return res.status(500).json({ message: err && err.message ? err.message : 'Internal server error' });
    }
}

async function getBookingsByUser(req, res, next) {
    try {
        const userId = req.params.id;
        console.log('getBookingsByUser userId:', userId);
        const sql = `
            SELECT b.id AS booking_id,
                   COALESCE(r.room_name, r.name, '') AS room_name,
                   b.start_time, b.end_time, b.purpose, b.attendees, b.status
            FROM bookings b
            LEFT JOIN rooms r ON b.room_id = r.id
            WHERE b.employee_id = ?
            ORDER BY b.start_time DESC`;
        console.log('getBookingsByUser SQL:', sql, [userId]);
        const [rows] = await db.execute(sql, [userId]);
        return res.json(rows);
    } catch (err) {
        console.error('getBookingsByUser error:', err && err.stack ? err.stack : err);
        return res.status(500).json({ message: err && err.message ? err.message : 'Internal server error' });
    }
}

// NEW: return all bookings (for admin dashboard)
async function getAllBookings(req, res, next) {
    try {
        const sql = `
            SELECT b.id AS booking_id,
                   COALESCE(e.name, '') AS employee_name,
                   e.employee_id AS employee_id,
                   COALESCE(r.room_name, '') AS room_name,
                   b.start_time, b.end_time, b.purpose, b.attendees, b.status, b.created_at
            FROM bookings b
            LEFT JOIN rooms r ON b.room_id = r.id
            LEFT JOIN employee e ON b.employee_id = e.employee_id
            ORDER BY b.start_time DESC
        `;
        const [rows] = await db.execute(sql);
        return res.json(rows);
    } catch (err) {
        console.error('getAllBookings error:', err && err.stack ? err.stack : err);
        return res.status(500).json({ message: err && err.message ? err.message : 'Internal server error' });
    }
}

module.exports = {
    createBooking,
    getBookingsByUser,
    getAllBookings
};

