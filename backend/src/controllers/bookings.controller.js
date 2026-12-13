const { getDatabase, saveDatabase } = require('../config/database');

function bookEvent(req, res) {
 const quantity = Number(req.body.tickets ?? req.body.quantity);
  const eventId = Number(req.params.id);
  const userId = req.user.id;

  if (!Number.isInteger(quantity) || quantity < 1) {
    return res.status(400).json({ message: 'Ticket quantity must be at least 1' });
  }

  const db = getDatabase();

  try {
    db.run('BEGIN TRANSACTION');

    const result = db.exec(
      'SELECT * FROM events WHERE id = ?',
      [eventId]
    );

    if (!result.length || !result[0].values.length) {
      db.run('ROLLBACK');
      return res.status(404).json({ message: 'Event not found' });
    }

    const event = Object.fromEntries(
      result[0].columns.map((column, i) => [column, result[0].values[0][i]])
    );

    if (new Date(event.date) <= new Date()) {
      db.run('ROLLBACK');
      return res.status(400).json({ message: 'Cannot book a past event' });
    }

    if (quantity > event.available_seats) {
      db.run('ROLLBACK');
      return res.status(400).json({ message: 'Not enough seats available' });
    }

    db.run(
      'UPDATE events SET available_seats = available_seats - ? WHERE id = ?',
      [quantity, eventId]
    );

    const totalPrice = quantity * event.price;

    db.run(
      `INSERT INTO bookings
       (user_id, event_id, quantity, total_price, booking_date, status)
       VALUES (?, ?, ?, ?, ?, 'confirmed')`,
      [userId, eventId, quantity, totalPrice, new Date().toISOString()]
    );

    const bookingId = db.exec('SELECT last_insert_rowid() AS id')[0].values[0][0];

    db.run('COMMIT');
    saveDatabase();

    return res.status(201).json({
      message: 'Booking successful',
      booking: {
        id: bookingId,
        event: event.name,
        quantity,
        totalPrice,
        status: 'confirmed'
      }
    });
  } catch (error) {
    db.run('ROLLBACK');
    return res.status(500).json({ message: 'Booking failed' });
  }
}

function getMyBookings(req, res) {
  const db = getDatabase();

  const result = db.exec(
    `SELECT
       b.*,
       e.name AS event_name,
       e.venue,
       e.city,
       e.category,
       e.date,
       e.image_url
     FROM bookings b
     JOIN events e ON b.event_id = e.id
     WHERE b.user_id = ?
     ORDER BY b.booking_date DESC`,
    [req.user.id]
  );

  const bookings = result.length
    ? result[0].values.map(row =>
        Object.fromEntries(result[0].columns.map((col, i) => [col, row[i]]))
      )
    : [];

  return res.json(bookings);
}

function getAllBookings(req, res) {
  if (req.user.role !== 'admin') {
  return res.status(403).json({ message: 'Admin access required' });
}
  const db = getDatabase();

  const result = db.exec(
    `SELECT
       b.*,
       e.name AS event_name,
       e.venue,
       e.city,
       e.category,
       e.date,
       e.image_url
     FROM bookings b
     JOIN events e ON b.event_id = e.id
     ORDER BY b.booking_date DESC`
  );

  const bookings = result.length
    ? result[0].values.map(row =>
        Object.fromEntries(result[0].columns.map((col, i) => [col, row[i]]))
      )
    : [];

  return res.json(bookings);
}

function cancelBooking(req, res) {
  const db = getDatabase();

  try {
    db.run('BEGIN TRANSACTION');

    const result = db.exec(
      `SELECT b.*, e.date
       FROM bookings b
       JOIN events e ON b.event_id = e.id
       WHERE b.id = ? AND b.user_id = ?`,
      [req.params.id, req.user.id]
    );

    if (!result.length || !result[0].values.length) {
      db.run('ROLLBACK');
      return res.status(404).json({ message: 'Booking not found' });
    }

    const booking = Object.fromEntries(
      result[0].columns.map((col, i) => [col, result[0].values[0][i]])
    );

    if (booking.status === 'cancelled') {
      db.run('ROLLBACK');
      return res.status(400).json({ message: 'Booking already cancelled' });
    }

    if (new Date(booking.date) <= new Date()) {
      db.run('ROLLBACK');
      return res.status(400).json({ message: 'Cancellation deadline has passed' });
    }

    db.run(
      "UPDATE bookings SET status = 'cancelled' WHERE id = ?",
      [req.params.id]
    );

    db.run(
      'UPDATE events SET available_seats = available_seats + ? WHERE id = ?',
      [booking.quantity, booking.event_id]
    );

    db.run('COMMIT');
    saveDatabase();

    return res.json({ message: 'Booking cancelled successfully' });
  } catch (error) {
    db.run('ROLLBACK');
    return res.status(500).json({ message: 'Cancellation failed' });
  }
}

module.exports = { bookEvent, getMyBookings, cancelBooking, getAllBookings };