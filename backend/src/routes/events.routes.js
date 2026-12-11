
const express = require('express');
const router = express.Router();

const { authenticateToken } = require('../middleware/auth');
const upload = require('../middleware/upload');

const {
  createEvent,
  getEvents,
  searchEvents,
  updateEvent,
  deleteEvent,
  addSeats
} = require('../controllers/events.controller');

const { bookEvent } = require('../controllers/bookings.controller');

router.get('/', getEvents);
router.get('/search', searchEvents);

router.post('/', authenticateToken, upload.single('image'), createEvent);
router.post('/:id/book', authenticateToken, bookEvent);
router.post('/:id/add-seats', authenticateToken, addSeats);

router.put('/:id', authenticateToken, upload.single('image'), updateEvent);
router.delete('/:id', authenticateToken, deleteEvent);

module.exports = router;
