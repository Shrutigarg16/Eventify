
import { describe, it, expect, beforeAll, afterAll } from 'vitest';

const request = require('supertest');
const jwt = require('jsonwebtoken');
const app = require('../src/app');
const { setupTestDatabase } = require('./setup');

let cleanup;
let adminToken;
let eventId;

beforeAll(async () => {
  process.env.JWT_SECRET = 'eventify-test-secret';
  cleanup = await setupTestDatabase();

  adminToken = jwt.sign(
    { id: 1, role: 'admin' },
    process.env.JWT_SECRET
  );
});

afterAll(() => {
  if (cleanup) cleanup();
});

describe('Events API', () => {
  it('should reject event creation without authentication', async () => {
    const response = await request(app)
      .post('/api/events')
      .send({});

    expect(response.status).toBe(401);
  });

  it('should allow an admin to create an event', async () => {
    const response = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        event_code: 'TEST001',
        name: 'Test Music Festival',
        venue: 'City Hall',
        city: 'Bhopal',
        category: 'Music',
        date: '2099-12-31',
        price: 500,
        available_seats: 100
      });

    expect(response.status).toBe(201);

    const db = require('../src/config/database').getDatabase();
    const result = db.exec(
      "SELECT id FROM events WHERE event_code = 'TEST001'"
    );

    eventId = result[0].values[0][0];
  });

  it('should add seats using the required seats field', async () => {
    const response = await request(app)
      .post(`/api/events/${eventId}/add-seats`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ seats: 25 });

    expect(response.status).toBe(200);
    expect(response.body.message).toBe('Seats added successfully');

    const db = require('../src/config/database').getDatabase();
    const result = db.exec(
      'SELECT available_seats FROM events WHERE id = ?',
      [eventId]
    );

    expect(result[0].values[0][0]).toBe(125);
  });

it('should update an event and reject duplicate event codes', async () => {
  const secondEvent = await request(app)
    .post('/api/events')
    .set('Authorization', `Bearer ${adminToken}`)
    .send({
      event_code: 'TEST002',
      name: 'Second Test Event',
      venue: 'City Hall',
      city: 'Bhopal',
      category: 'Music',
      date: '2099-12-31',
      price: 300,
      available_seats: 50
    });

  expect(secondEvent.status).toBe(201);

  const updateResponse = await request(app)
    .put(`/api/events/${eventId}`)
    .set('Authorization', `Bearer ${adminToken}`)
    .send({ event_code: 'UPDATED001' });

  expect(updateResponse.status).toBe(200);

  const duplicateResponse = await request(app)
    .put(`/api/events/${eventId}`)
    .set('Authorization', `Bearer ${adminToken}`)
    .send({ event_code: 'TEST002' });

  expect(duplicateResponse.status).toBe(409);
});


  it('should return the events list', async () => {
    const response = await request(app)
      .get('/api/events');

    expect(response.status).toBe(200);
  });
});
