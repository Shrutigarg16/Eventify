

import { describe, it, expect, beforeAll, afterAll } from 'vitest';
const request = require('supertest');
const app = require('../src/app');
const { setupTestDatabase } = require('./setup');

let cleanup;

beforeAll(async () => {
  process.env.JWT_SECRET = 'eventify-test-secret';
  cleanup = await setupTestDatabase();
});

afterAll(() => {
  if (cleanup) cleanup();
});

describe('User Authentication API', () => {
  it('should register a new user successfully', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Test User',
        email: 'testuser@gmail.com',
        password: 'password123'
      });

    expect(response.status).toBe(201);
    expect(response.body.message).toBe('Registration successful');
  });

  it('should reject duplicate email registration', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Test User',
        email: 'testuser@gmail.com',
        password: 'password123'
      });

    expect(response.status).toBe(409);
  });

  it('should reject unsupported email domains', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Another User',
        email: 'user@example.com',
        password: 'password123'
      });

    expect(response.status).toBe(400);
  });

  it('should log in with correct credentials', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'testuser@gmail.com',
        password: 'password123'
      });

    expect(response.status).toBe(200);
    expect(response.body.token).toBeDefined();
    expect(response.body.user.email).toBe('testuser@gmail.com');
  });

  it('should reject an incorrect password', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'testuser@gmail.com',
        password: 'wrongpassword'
      });

    expect(response.status).toBe(401);
  });
});
