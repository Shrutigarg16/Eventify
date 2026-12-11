
import { describe, it, expect, beforeAll, afterAll } from 'vitest';

const request = require('supertest');
const jwt = require('jsonwebtoken');
const app = require('../src/app');
const { setupTestDatabase } = require('./setup');

let cleanup;
let userToken;
let adminToken;
let eventId;
let bookingId;

beforeAll(async () => {
  process.env.JWT_SECRET = 'eventify-test-secret';
  cleanup = await setupTestDatabase();

  const db = require('../src/config/database').getDatabase();

  db.run(
    `INSERT INTO users (name, email, password, role)
     VALUES ('Test User', 'booking@gmail.com', 'password', 'user')`
  );

  db.run(
    `INSERT INTO users (name, email, password, role)
     VALUES ('Admin User', 'admin@gmail.com', 'password', 'admin')`
  );

  userToken = jwt.sign(
    { id: 1, role: 'user' },
    process.env.JWT_SECRET
  );

  adminToken = jwt.sign(
    { id: 2, role: 'admin' },
    process.env.JWT_SECRET
  );

  db.run(
    `INSERT INTO events
     (event_code, name, venue, city, category, date, price, available_seats)
     VALUES ('BOOK001', 'Booking Test Event', 'City Hall', 'Bhopal',
     'Music', '2099-12-31', 500, 10)`
  );

  eventId = db.exec('SELECT last_insert_rowid() AS id')[0].values[0][0];
});

afterAll(() => {
  if (cleanup) cleanup();
});

describe('Bookings API', () => {
  it('should reject booking without authentication', async () => {
    const response = await request(app)
      .post(`/api/events/${eventId}/book`)
      .send({ quantity: 2 });

    expect(response.status).toBe(401);
  });

  it('should create a booking successfully', async () => {
    const response = await request(app)
      .post(`/api/events/${eventId}/book`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ quantity: 2 });

    expect(response.status).toBe(201);
    expect(response.body.message).toBeDefined();

    bookingId = response.body.booking?.id || response.body.id;
  });

  it('should reduce available seats after booking', async () => {
    const db = require('../src/config/database').getDatabase();

    const result = db.exec(
      `SELECT available_seats FROM events WHERE id = ${eventId}`
    );

    expect(result[0].values[0][0]).toBe(8);
  });

  it('should show the user their bookings', async () => {
    const response = await request(app)
      .get('/api/bookings/me')
      .set('Authorization', `Bearer ${userToken}`);

    expect(response.status).toBe(200);
    expect(response.body.length).toBeGreaterThan(0);

    if (!bookingId) {
      bookingId = response.body[0].id;
    }
  });

  it('should cancel the booking successfully', async () => {
    const response = await request(app)
      .post(`/api/bookings/${bookingId}/cancel`)
      .set('Authorization', `Bearer ${userToken}`);

    expect(response.status).toBe(200);
  });

  it('should restore seats after cancellation', async () => {
    const db = require('../src/config/database').getDatabase();

    const result = db.exec(
      `SELECT available_seats FROM events WHERE id = ${eventId}`
    );

    expect(result[0].values[0][0]).toBe(10);
  });
});
