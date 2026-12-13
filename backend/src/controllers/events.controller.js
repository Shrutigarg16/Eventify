
const { getDatabase, saveDatabase } = require('../config/database');

function createEvent(req, res) {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Admin access required' });
    }

    const {
      event_code, name, venue, city, category,
      date, price, available_seats
    } = req.body;

    if (!event_code || !name || !venue || !category || !date ||
        price == null || available_seats == null) {
      return res.status(400).json({ message: 'All event fields are required' });
    }

    if (
      !Number.isFinite(Number(price)) ||
      Number(price) < 0 ||
      !Number.isInteger(Number(available_seats)) ||
      Number(available_seats) < 0
    ) {
      return res.status(400).json({ message: 'Invalid price or seat count' });
    }

    const db = getDatabase();

    const imageUrl = req.file
      ? `/uploads/${req.file.filename}`
      : null;

    db.run(
      `INSERT INTO events
       (event_code, name, venue, city, category, date, price, available_seats, image_url)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        event_code, name, venue, city || '', category,
        date, Number(price), Number(available_seats), imageUrl
      ]
    );

    saveDatabase();

    return res.status(201).json({
      message: 'Event created successfully',
      image_url: imageUrl
    });
  } catch (error) {
    if (error.message.includes('UNIQUE')) {
      return res.status(409).json({ message: 'Event code already exists' });
    }

    console.error(error);
    return res.status(500).json({ message: 'Could not create event' });
  }
}

function getEvents(req, res) {
  const db = getDatabase();

const result = db.exec(
  "SELECT * FROM events WHERE datetime(date) >= datetime('now') ORDER BY date"
);

  const events = result.length
    ? result[0].values.map(row =>
        Object.fromEntries(result[0].columns.map((col, i) => [col, row[i]]))
      )
    : [];

  return res.json(events);
}

function searchEvents(req, res) {
  const db = getDatabase();

  const {
    name, venue, category, city,
    dateFrom, dateTo, minPrice, maxPrice
  } = req.query;

  let sql = "SELECT * FROM events WHERE datetime(date) >= datetime('now')";
  const params = [];

  if (name) {
    sql += ' AND name LIKE ?';
    params.push(`%${name}%`);
  }

  if (venue) {
    sql += ' AND venue LIKE ?';
    params.push(`%${venue}%`);
  }

  if (category) {
    sql += ' AND category = ?';
    params.push(category);
  }

  if (city) {
    sql += ' AND city LIKE ?';
    params.push(`%${city}%`);
  }

  if (dateFrom) {
    sql += ' AND date >= ?';
    params.push(dateFrom);
  }

 if (dateTo) {
  sql += " AND date(date) <= date(?)";
  params.push(dateTo);
}

  if (minPrice !== undefined) {
    sql += ' AND price >= ?';
    params.push(Number(minPrice));
  }

  if (maxPrice !== undefined) {
    sql += ' AND price <= ?';
    params.push(Number(maxPrice));
  }

  sql += ' ORDER BY date';

  const result = db.exec(sql, params);

  const events = result.length
    ? result[0].values.map(row =>
        Object.fromEntries(result[0].columns.map((col, i) => [col, row[i]]))
      )
    : [];

  return res.json(events);
}


function updateEvent(req, res) {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Admin access required' });
  }

  try {
    const db = getDatabase();
    const eventId = Number(req.params.id);

    const existing = db.exec(
      'SELECT * FROM events WHERE id = ?',
      [eventId]
    );

    if (!existing.length || !existing[0].values.length) {
      return res.status(404).json({ message: 'Event not found' });
    }

    const event = Object.fromEntries(
      existing[0].columns.map((column, i) => [
        column,
        existing[0].values[0][i]
      ])
    );

    const {
      name,
      venue,
      city,
      category,
      date,
      price,
      available_seats
    } = req.body;

    const eventCode = String(
      req.body.event_code ?? event.event_code
    ).trim();

    if (!eventCode) {
      return res.status(400).json({ message: 'Event code is required' });
    }

    const duplicate = db.exec(
      'SELECT id FROM events WHERE event_code = ? AND id != ?',
      [eventCode, eventId]
    );

    if (duplicate.length && duplicate[0].values.length) {
      return res.status(409).json({
        message: 'Event code already exists'
      });
    }

    const imageUrl = req.file
      ? `/uploads/${req.file.filename}`
      : event.image_url;

    db.run(
      `UPDATE events
       SET event_code=?, name=?, venue=?, city=?, category=?, date=?,
           price=?, available_seats=?, image_url=?
       WHERE id=?`,
      [
        eventCode,
        name ?? event.name,
        venue ?? event.venue,
        city ?? event.city,
        category ?? event.category,
        date ?? event.date,
        Number(price ?? event.price),
        Number(available_seats ?? event.available_seats),
        imageUrl,
        eventId
      ]
    );

    saveDatabase();

    return res.json({
      message: 'Event updated successfully',
      image_url: imageUrl
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Could not update event' });
  }
}



function deleteEvent(req, res) {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Admin access required' });
  }

  try {
    const db = getDatabase();
    const eventId = Number(req.params.id);

    const existing = db.exec(
      'SELECT id FROM events WHERE id = ?',
      [eventId]
    );

    if (!existing.length || !existing[0].values.length) {
      return res.status(404).json({ message: 'Event not found' });
    }

    const bookings = db.exec(
      'SELECT id FROM bookings WHERE event_id = ? LIMIT 1',
      [eventId]
    );

    if (bookings.length && bookings[0].values.length) {
      return res.status(409).json({
        message: 'Cannot delete this event because bookings already exist.'
      });
    }

    db.run('DELETE FROM events WHERE id = ?', [eventId]);
    saveDatabase();

    return res.json({ message: 'Event deleted successfully' });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Could not delete event' });
  }
}


function addSeats(req, res) {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Admin access required' });
  }

 const quantity = Number(req.body.seats ?? req.body.quantity);

  if (!Number.isInteger(quantity) || quantity < 1) {
    return res.status(400).json({ message: 'Enter a valid seat quantity' });
  }

  const db = getDatabase();

  const existing = db.exec(
    'SELECT id FROM events WHERE id = ?',
    [Number(req.params.id)]
  );

  if (!existing.length || !existing[0].values.length) {
    return res.status(404).json({ message: 'Event not found' });
  }

  db.run(
    'UPDATE events SET available_seats = available_seats + ? WHERE id = ?',
    [quantity, Number(req.params.id)]
  );

  saveDatabase();

  return res.json({ message: 'Seats added successfully' });
}

module.exports = {
  createEvent,
  getEvents,
  searchEvents,
  updateEvent,
  deleteEvent,
  addSeats
};
