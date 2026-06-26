import { createApp } from '../src/app.js';
import { connectTestDb, clearTestDb, closeTestDb } from './testDb.js';
import { makeUser, makeListing } from './helpers.js';

const app = createApp();

beforeAll(connectTestDb);
afterEach(clearTestDb);
afterAll(closeTestDb);

const book = (agent, listingId, checkIn, checkOut, guests = 1) =>
  agent.post('/api/bookings').send({ listing: listingId, checkIn, checkOut, guests });

describe('Bookings', () => {
  test('creates a booking and computes totalPrice from nights', async () => {
    const { agent: host } = await makeUser(app);
    const listing = await makeListing(host, { pricePerNight: 100 });
    const { agent: guest } = await makeUser(app);

    const res = await book(guest, listing._id, '2030-07-10', '2030-07-14'); // 4 nights
    expect(res.status).toBe(201);
    expect(res.body.booking.totalPrice).toBe(400);
    expect(res.body.booking.status).toBe('confirmed');
  });

  test('rejects overlapping dates with 409', async () => {
    const { agent: host } = await makeUser(app);
    const listing = await makeListing(host);
    const { agent: guest } = await makeUser(app);

    const first = await book(guest, listing._id, '2030-07-10', '2030-07-14');
    expect(first.status).toBe(201);

    const overlap = await book(guest, listing._id, '2030-07-12', '2030-07-16');
    expect(overlap.status).toBe(409);
  });

  test('allows back-to-back (non-overlapping) dates', async () => {
    const { agent: host } = await makeUser(app);
    const listing = await makeListing(host);
    const { agent: guest } = await makeUser(app);

    await book(guest, listing._id, '2030-07-10', '2030-07-14');
    const adjacent = await book(guest, listing._id, '2030-07-14', '2030-07-18');
    expect(adjacent.status).toBe(201);
  });

  test('rejects check-out before check-in', async () => {
    const { agent: host } = await makeUser(app);
    const listing = await makeListing(host);
    const { agent: guest } = await makeUser(app);

    const res = await book(guest, listing._id, '2030-07-14', '2030-07-10');
    expect(res.status).toBe(400);
  });

  test('rejects more guests than the listing allows', async () => {
    const { agent: host } = await makeUser(app);
    const listing = await makeListing(host, { maxGuests: 2 });
    const { agent: guest } = await makeUser(app);

    const res = await book(guest, listing._id, '2030-07-10', '2030-07-14', 5);
    expect(res.status).toBe(400);
  });

  test('rejects a check-in date in the past', async () => {
    const { agent: host } = await makeUser(app);
    const listing = await makeListing(host);
    const { agent: guest } = await makeUser(app);

    const res = await book(guest, listing._id, '2000-01-01', '2000-01-05');
    expect(res.status).toBe(400);
  });

  test('prevents a host from booking their own listing', async () => {
    const { agent: host } = await makeUser(app);
    const listing = await makeListing(host);

    const res = await book(host, listing._id, '2030-07-10', '2030-07-14');
    expect(res.status).toBe(400);
  });

  test('lists my trips and lets me cancel', async () => {
    const { agent: host } = await makeUser(app);
    const listing = await makeListing(host);
    const { agent: guest } = await makeUser(app);

    const created = await book(guest, listing._id, '2030-07-10', '2030-07-14');
    const id = created.body.booking._id;

    const trips = await guest.get('/api/bookings/me');
    expect(trips.body.bookings).toHaveLength(1);

    const cancelled = await guest.patch(`/api/bookings/${id}/cancel`);
    expect(cancelled.status).toBe(200);
    expect(cancelled.body.booking.status).toBe('cancelled');

    // After cancelling, the same dates become bookable again.
    const rebook = await book(guest, listing._id, '2030-07-10', '2030-07-14');
    expect(rebook.status).toBe(201);
  });

  test('host sees bookings on their listings', async () => {
    const { agent: host } = await makeUser(app);
    const listing = await makeListing(host);
    const { agent: guest } = await makeUser(app);
    await book(guest, listing._id, '2030-07-10', '2030-07-14');

    const res = await host.get('/api/bookings/host');
    expect(res.status).toBe(200);
    expect(res.body.bookings).toHaveLength(1);
    expect(res.body.bookings[0].guest.name).toBeDefined();
  });
});
