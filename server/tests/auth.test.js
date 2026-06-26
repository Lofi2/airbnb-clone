import { jest } from '@jest/globals';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { connectTestDb, clearTestDb, closeTestDb } from './testDb.js';

const app = createApp();

beforeAll(connectTestDb);
afterEach(clearTestDb);
afterAll(closeTestDb);

const newUser = { name: 'Alice', email: 'alice@example.com', password: 'secret123' };

describe('Auth', () => {
  test('registers a user and sets an auth cookie', async () => {
    const res = await request(app).post('/api/auth/register').send(newUser);
    expect(res.status).toBe(201);
    expect(res.body.user.email).toBe('alice@example.com');
    expect(res.body.user).not.toHaveProperty('passwordHash');
    expect(res.headers['set-cookie'].join(';')).toMatch(/token=/);
  });

  test('rejects duplicate email', async () => {
    await request(app).post('/api/auth/register').send(newUser);
    const res = await request(app).post('/api/auth/register').send(newUser);
    expect(res.status).toBe(400);
  });

  test('rejects weak password via validation', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ ...newUser, password: '123' });
    expect(res.status).toBe(400);
  });

  test('logs in with correct credentials and rejects wrong ones', async () => {
    await request(app).post('/api/auth/register').send(newUser);

    const ok = await request(app)
      .post('/api/auth/login')
      .send({ email: newUser.email, password: newUser.password });
    expect(ok.status).toBe(200);

    const bad = await request(app)
      .post('/api/auth/login')
      .send({ email: newUser.email, password: 'wrong' });
    expect(bad.status).toBe(401);
  });

  test('GET /me requires auth and returns the user when authenticated', async () => {
    const anon = await request(app).get('/api/auth/me');
    expect(anon.status).toBe(401);

    const agent = request.agent(app);
    await agent.post('/api/auth/register').send(newUser);
    const me = await agent.get('/api/auth/me');
    expect(me.status).toBe(200);
    expect(me.body.user.email).toBe(newUser.email);
  });
});
