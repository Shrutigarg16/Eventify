
const express = require('express');
const router = express.Router();

const { authenticateToken } = require('../middleware/auth');

const {
  getMyBookings,
  cancelBooking
} = require('../controllers/bookings.controller');

router.get('/me', authenticateToken, getMyBookings);
router.post('/:id/cancel', authenticateToken, cancelBooking);

module.exports = router;
