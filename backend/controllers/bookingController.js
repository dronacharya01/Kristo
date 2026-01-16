const db = require('../db');

// ---------------- CREATE BOOKING ----------------
async function createBooking(req, res) {
    try {
        let { room_id, date, start_time, end_time, purpose, attendees, user_id } = req.body;

        // normalize
        room_id = room_id ? Number(room_id) : null;
        const employeeId = user_id !== undefined && user_id !== null ? String(user_id) : null;
        attendees = attendees ? Number(attendees) : 1;

        if (!room_id || !date || !start_time || !end_time || !employeeId) {
            return res.status(400).json({ message: 'Missing required fields' });
        }

        const startDateTime = `${date} ${start_time}`;
        const endDateTime = `${date} ${end_time}`;

        if (isNaN(new Date(startDateTime)) || isNaN(new Date(endDateTime))) {
            return res.status(400).json({ message: 'Invalid date/time format' });
        }
        if (new Date(startDateTime) >= new Date(endDateTime)) {
            return res.status(400).json({ message: 'Start time must be before end time' });
        }

        // ensure room exists
        const [roomRows] = await db.execute('SELECT id FROM rooms WHERE id = ?', [room_id]);
        if (!roomRows || roomRows.length === 0) {
            return res.status(400).json({ message: 'Selected room does not exist' });
        }

        // overlap check
        const [overlap] = await db.execute(
            `SELECT COUNT(*) AS cnt
             FROM bookings
             WHERE room_id = ?
             AND NOT (end_time <= ? OR start_time >= ?)`,
            [room_id, startDateTime, endDateTime]
        );

        if (overlap && overlap[0] && overlap[0].cnt > 0) {
            return res.status(409).json({ message: 'Room already booked for this time' });
        }

        // Insert booking (store employee_id as string to match schema variations)
        const [result] = await db.execute(
            `INSERT INTO bookings
             (employee_id, room_id, start_time, end_time, purpose, attendees, status)
             VALUES (?, ?, ?, ?, ?, ?, 'PENDING')`,
            [employeeId, room_id, startDateTime, endDateTime, purpose || '', attendees]
        );

        return res.status(201).json({ booking_id: result.insertId, message: 'Booking created successfully' });
    } catch (err) {
        console.error('createBooking error:', err && err.stack ? err.stack : err);
        return res.status(500).json({ message: err && err.message ? err.message : 'Server error' });
    }
}

// ---------------- USER BOOKINGS ----------------
async function getBookingsByUser(req, res) {
    try {
        const userId = String(req.params.id);

        const [rows] = await db.execute(
            `SELECT
                b.id AS booking_id,
                b.employee_id,
                r.room_name,
                b.start_time,
                b.end_time,
                b.purpose,
                b.attendees,
                b.status
             FROM bookings b
             LEFT JOIN rooms r ON b.room_id = r.id
             WHERE b.employee_id = ?
             ORDER BY b.start_time DESC`,
            [userId]
        );

        // normalize response keys the frontend expects
        const mapped = (rows || []).map(r => ({
            booking_id: r.booking_id,
            employee_id: r.employee_id,
            room_name: r.room_name || (`Room #${r.room_id || ''}`),
            start_time: r.start_time ? new Date(r.start_time).toISOString() : null,
            end_time: r.end_time ? new Date(r.end_time).toISOString() : null,
            purpose: r.purpose || '',
            attendees: r.attendees || 0,
            status: (r.status || 'PENDING').toString().toUpperCase()
        }));

        res.json(mapped);
    } catch (err) {
        console.error('getBookingsByUser error:', err && err.stack ? err.stack : err);
        res.status(500).json({ message: err && err.message ? err.message : 'Server error' });
    }
}

// ---------------- ADMIN: ALL BOOKINGS ----------------
async function getAllBookings(req, res) {
    try {
        const [rows] = await db.execute(
            `SELECT
                b.id AS id,
                b.employee_id AS employee_id,
                e.name AS employeeName,
                e.dept_code AS department,
                r.room_name AS room,
                r.id AS room_id,
                b.start_time,
                b.end_time,
                b.purpose,
                b.attendees,
                b.status,
                b.created_at
             FROM bookings b
             LEFT JOIN employee e ON b.employee_id = e.employee_id
             LEFT JOIN rooms r ON b.room_id = r.id
             ORDER BY b.created_at DESC`
        );

        const formatted = (rows || []).map(b => ({
            id: b.id,
            employeeId: b.employee_id || null,
            employeeName: b.employeeName || (`Employee #${b.employee_id || ''}`),
            department: b.department || '—',
            room: b.room || (`Room #${b.room_id || ''}`),
            // give frontend an already-parseable ISO timestamp for consistency
            dateTime: (b.start_time && b.end_time)
                ? `${new Date(b.start_time).toLocaleDateString('en-IN')} ${new Date(b.start_time).toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'})} - ${new Date(b.end_time).toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'})}`
                : `${b.start_time || ''} - ${b.end_time || ''}`,
            purpose: b.purpose || '',
            submittedAt: b.created_at ? new Date(b.created_at).toISOString() : null,
            status: (b.status || 'PENDING').toString().toUpperCase()
        }));

        res.json(formatted);
    } catch (err) {
        console.error('getAllBookings error:', err && err.stack ? err.stack : err);
        res.status(500).json({ message: err && err.message ? err.message : 'Server error' });
    }
}

// ---------------- ADMIN: UPDATE STATUS ----------------
async function updateBookingStatus(req, res) {
    try {
        console.log('updateBookingStatus called, params:', req.params, 'body:', req.body);
        const id = Number(req.params.id);
        let { status } = req.body;

        if (!id || !status) {
            return res.status(400).json({ message: 'Missing id or status' });
        }

        status = String(status).toUpperCase();
        const allowed = ['PENDING', 'APPROVED', 'REJECTED', 'CANCELLED'];
        if (!allowed.includes(status)) {
            return res.status(400).json({ message: 'Invalid status' });
        }

        const [result] = await db.execute('UPDATE bookings SET status = ? WHERE id = ?', [status, id]);
        console.log('updateBookingStatus result:', result);

        if (result && result.affectedRows === 0) {
            return res.status(404).json({ message: 'Booking not found' });
        }

        const [rows] = await db.execute('SELECT id AS booking_id, employee_id, room_id, start_time, end_time, purpose, attendees, status, created_at FROM bookings WHERE id = ?', [id]);
        const row = rows && rows[0] ? rows[0] : null;
        return res.json(row ? {
            booking_id: row.booking_id,
            employee_id: row.employee_id,
            room_id: row.room_id,
            start_time: row.start_time ? new Date(row.start_time).toISOString() : null,
            end_time: row.end_time ? new Date(row.end_time).toISOString() : null,
            purpose: row.purpose,
            attendees: row.attendees,
            status: row.status
        } : {});
    } catch (err) {
        console.error('updateBookingStatus error:', err && err.stack ? err.stack : err);
        res.status(500).json({ message: err && err.message ? err.message : 'Server error' });
    }
}

module.exports = {
    createBooking,
    getBookingsByUser,
    getAllBookings,
    updateBookingStatus
};
