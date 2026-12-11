import { describe, it, expect, beforeAll, afterAll } from 'vitest';
const request = require('supertest');
const jwt = require('jsonwebtoken');
const app = require('../src/app');
const { setupTestDatabase } = require('./setup');

let cleanup;
let adminToken;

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
  });

  it('should return the events list', async () => {
    const response = await request(app)
      .get('/api/events');

    expect(response.status).toBe(200);
  });
});