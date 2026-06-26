import request from 'supertest';
import { createApp } from '../src/app.js';
import { connectTestDb, clearTestDb, closeTestDb } from './testDb.js';
import { makeUser, makeListing, sampleListing } from './helpers.js';

const app = createApp();

beforeAll(connectTestDb);
afterEach(clearTestDb);
afterAll(closeTestDb);

describe('Listings CRUD', () => {
  test('requires auth to create', async () => {
    const res = await request(app).post('/api/listings').send(sampleListing());
    expect(res.status).toBe(401);
  });

  test('validates required fields', async () => {
    const { agent } = await makeUser(app);
    const res = await agent.post('/api/listings').send({ title: 'No details' });
    expect(res.status).toBe(400);
  });

  test('creates, reads, updates and deletes a listing', async () => {
    const { agent, user } = await makeUser(app);

    const listing = await makeListing(agent);
    expect(listing.title).toBe('Cozy Loft');
    expect(listing.host).toBe(user.id);

    const got = await request(app).get(`/api/listings/${listing._id}`);
    expect(got.status).toBe(200);
    expect(got.body.listing.host.name).toBe(user.name);

    const upd = await agent
      .put(`/api/listings/${listing._id}`)
      .send(sampleListing({ pricePerNight: 250 }));
    expect(upd.status).toBe(200);
    expect(upd.body.listing.pricePerNight).toBe(250);

    const del = await agent.delete(`/api/listings/${listing._id}`);
    expect(del.status).toBe(200);

    const gone = await request(app).get(`/api/listings/${listing._id}`);
    expect(gone.status).toBe(404);
  });

  test('forbids non-owners from updating or deleting', async () => {
    const { agent: owner } = await makeUser(app);
    const { agent: other } = await makeUser(app);
    const listing = await makeListing(owner);

    const upd = await other.put(`/api/listings/${listing._id}`).send(sampleListing());
    expect(upd.status).toBe(403);

    const del = await other.delete(`/api/listings/${listing._id}`);
    expect(del.status).toBe(403);
  });

  test('filters by city, price range and guests', async () => {
    const { agent } = await makeUser(app);
    await makeListing(agent, { location: { country: 'USA', city: 'Wilmington' }, pricePerNight: 80 });
    await makeListing(agent, { location: { country: 'USA', city: 'Athens' }, pricePerNight: 300, maxGuests: 6 });

    const byCity = await request(app).get('/api/listings?city=Athens');
    expect(byCity.body.total).toBe(1);
    expect(byCity.body.items[0].location.city).toBe('Athens');

    const byPrice = await request(app).get('/api/listings?maxPrice=100');
    expect(byPrice.body.total).toBe(1);
    expect(byPrice.body.items[0].pricePerNight).toBe(80);

    const byGuests = await request(app).get('/api/listings?guests=5');
    expect(byGuests.body.total).toBe(1);
  });

  test('destination matches by country and by partial city', async () => {
    const { agent } = await makeUser(app);
    await makeListing(agent, { location: { country: 'USA', city: 'Wilmington' } });
    await makeListing(agent, { location: { country: 'Greece', city: 'Athens' } });

    // Typing a country surfaces its listings.
    const byCountry = await request(app).get('/api/listings?destination=greece');
    expect(byCountry.body.total).toBe(1);
    expect(byCountry.body.items[0].location.city).toBe('Athens');

    // Partial, case-insensitive city match works too.
    const byPartial = await request(app).get('/api/listings?destination=ath');
    expect(byPartial.body.total).toBe(1);
    expect(byPartial.body.items[0].location.country).toBe('Greece');
  });

  test('excludes listings with a confirmed booking overlapping the requested dates', async () => {
    const { agent: host } = await makeUser(app);
    const listing = await makeListing(host);
    const { agent: guest } = await makeUser(app);
    await guest
      .post('/api/bookings')
      .send({ listing: listing._id, checkIn: '2031-03-10', checkOut: '2031-03-15', guests: 1 });

    // A range overlapping the booking hides the listing…
    const overlap = await request(app).get('/api/listings?checkIn=2031-03-12&checkOut=2031-03-18');
    expect(overlap.body.items.find((i) => i._id === String(listing._id))).toBeUndefined();

    // …a non-overlapping range still shows it.
    const free = await request(app).get('/api/listings?checkIn=2031-04-01&checkOut=2031-04-05');
    expect(free.body.items.find((i) => i._id === String(listing._id))).toBeDefined();
  });

  test('accepts boundary coordinates', async () => {
    const { agent } = await makeUser(app);
    const res = await agent
      .post('/api/listings')
      .send(sampleListing({ location: { country: 'NZ', city: 'Edge', lat: 90, lng: -180 } }));
    expect(res.status).toBe(201);
    expect(res.body.listing.location.lat).toBe(90);
  });

  test('persists optional lat/lng coordinates', async () => {
    const { agent } = await makeUser(app);
    const listing = await makeListing(agent, {
      location: { country: 'Greece', city: 'Athens', lat: 37.9715, lng: 23.7257 },
    });
    expect(listing.location.lat).toBeCloseTo(37.9715);
    expect(listing.location.lng).toBeCloseTo(23.7257);

    const got = await request(app).get(`/api/listings/${listing._id}`);
    expect(got.body.listing.location.lat).toBeCloseTo(37.9715);
  });

  test('rejects out-of-range coordinates', async () => {
    const { agent } = await makeUser(app);
    const res = await agent
      .post('/api/listings')
      .send(sampleListing({ location: { country: 'USA', city: 'Wilmington', lat: 200, lng: 0 } }));
    expect(res.status).toBe(400);
  });

  test('lists distinct destinations', async () => {
    const { agent } = await makeUser(app);
    await makeListing(agent, { location: { country: 'USA', city: 'Wilmington' } });
    await makeListing(agent, { location: { country: 'USA', city: 'Wilmington' } });
    await makeListing(agent, { location: { country: 'Greece', city: 'Athens' } });

    const res = await request(app).get('/api/listings/destinations');
    expect(res.status).toBe(200);
    expect(res.body.destinations).toHaveLength(2); // Wilmington collapsed to one
    const cities = res.body.destinations.map((d) => d.city).sort();
    expect(cities).toEqual(['Athens', 'Wilmington']);
  });
});
