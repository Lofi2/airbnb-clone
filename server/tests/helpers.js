import request from 'supertest';

let counter = 0;

/** Register a fresh user and return a cookie-persisting supertest agent + the user body. */
export async function makeUser(app, overrides = {}) {
  counter += 1;
  const creds = {
    name: `User${counter}`,
    email: `user${counter}@example.com`,
    password: 'secret123',
    ...overrides,
  };
  const agent = request.agent(app);
  const res = await agent.post('/api/auth/register').send(creds);
  return { agent, user: res.body.user, creds };
}

export const sampleListing = (overrides = {}) => ({
  title: 'Cozy Loft',
  description: 'A lovely place by the sea with great views and plenty of light.',
  images: ['https://example.com/photo.jpg'],
  pricePerNight: 100,
  location: { country: 'USA', city: 'Wilmington', address: '1 Ocean Ave' },
  propertyType: 'Loft',
  maxGuests: 3,
  ...overrides,
});

/** Create a listing as the given agent and return the listing body. */
export async function makeListing(agent, overrides = {}) {
  const res = await agent.post('/api/listings').send(sampleListing(overrides));
  return res.body.listing;
}
