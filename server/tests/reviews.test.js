import request from 'supertest';
import { createApp } from '../src/app.js';
import { connectTestDb, clearTestDb, closeTestDb } from './testDb.js';
import { makeUser, makeListing } from './helpers.js';

const app = createApp();

beforeAll(connectTestDb);
afterEach(clearTestDb);
afterAll(closeTestDb);

describe('Reviews', () => {
  test('creates a review and updates the listing aggregates', async () => {
    const { agent: host } = await makeUser(app);
    const listing = await makeListing(host);
    const { agent: reviewer } = await makeUser(app);

    const res = await reviewer
      .post(`/api/listings/${listing._id}/reviews`)
      .send({ rating: 4, comment: 'Great spot, would stay again.' });
    expect(res.status).toBe(201);

    const got = await request(app).get(`/api/listings/${listing._id}`);
    expect(got.body.listing.avgRating).toBe(4);
    expect(got.body.listing.reviewCount).toBe(1);
  });

  test('averages multiple reviews', async () => {
    const { agent: host } = await makeUser(app);
    const listing = await makeListing(host);
    const { agent: a } = await makeUser(app);
    const { agent: b } = await makeUser(app);

    await a.post(`/api/listings/${listing._id}/reviews`).send({ rating: 5, comment: 'Loved it here.' });
    await b.post(`/api/listings/${listing._id}/reviews`).send({ rating: 3, comment: 'It was okay overall.' });

    const got = await request(app).get(`/api/listings/${listing._id}`);
    expect(got.body.listing.avgRating).toBe(4);
    expect(got.body.listing.reviewCount).toBe(2);
  });

  test('prevents a user reviewing the same listing twice', async () => {
    const { agent: host } = await makeUser(app);
    const listing = await makeListing(host);
    const { agent: reviewer } = await makeUser(app);

    await reviewer.post(`/api/listings/${listing._id}/reviews`).send({ rating: 5, comment: 'First review.' });
    const dup = await reviewer
      .post(`/api/listings/${listing._id}/reviews`)
      .send({ rating: 4, comment: 'Second attempt.' });
    expect(dup.status).toBe(400);
  });

  test('validates rating range', async () => {
    const { agent: host } = await makeUser(app);
    const listing = await makeListing(host);
    const { agent: reviewer } = await makeUser(app);

    const res = await reviewer
      .post(`/api/listings/${listing._id}/reviews`)
      .send({ rating: 9, comment: 'Out of range.' });
    expect(res.status).toBe(400);
  });

  test('lets the author delete and recomputes aggregates', async () => {
    const { agent: host } = await makeUser(app);
    const listing = await makeListing(host);
    const { agent: reviewer } = await makeUser(app);

    const created = await reviewer
      .post(`/api/listings/${listing._id}/reviews`)
      .send({ rating: 5, comment: 'Temporary review.' });
    const reviewId = created.body.review._id;

    const del = await reviewer.delete(`/api/reviews/${reviewId}`);
    expect(del.status).toBe(200);

    const got = await request(app).get(`/api/listings/${listing._id}`);
    expect(got.body.listing.reviewCount).toBe(0);
    expect(got.body.listing.avgRating).toBe(0);
  });
});
