const express = require('express');
const router = express.Router();
const bookingController = require('../controllers/bookingController');

// create bookings (POST /api/bookings)
router.post('/', bookingController.createBooking);

// list bookings for a user (GET /api/bookings/user/:id)
router.get('/user/:id', bookingController.getBookingsByUser);

// list all bookings for admin (GET /api/bookings)
router.get('/', bookingController.getAllBookings);

// update booking status (PATCH /api/bookings/:id/status)
router.patch('/:id/status', bookingController.updateBookingStatus);

module.exports = router;

