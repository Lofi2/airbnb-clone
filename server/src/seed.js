/**
 * Seed the database with sample users and listings for local development.
 * Run with: npm run seed
 */
import { connectDB, disconnectDB } from './config/db.js';
import { User } from './models/User.js';
import { Listing } from './models/Listing.js';
import { Booking } from './models/Booking.js';
import { Review } from './models/Review.js';

const HOSTS = [
  { name: 'Maya Host', email: 'maya@example.com', password: 'secret123' },
  { name: 'Leo Host', email: 'leo@example.com', password: 'secret123' },
];

const GUEST = { name: 'Sam Guest', email: 'sam@example.com', password: 'secret123' };

const img = (id) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1000&q=70`;

const LISTINGS = [
  {
    title: 'Sunlit loft near the harbor',
    description:
      'A bright open-plan loft steps from the waterfront. Floor-to-ceiling windows, a cozy reading nook, and a rooftop with sunset views.',
    images: [img('1502672260266-1c1ef2d93688'), img('1493809842364-78817add7ffb')],
    pricePerNight: 140,
    location: { country: 'USA', city: 'Wilmington', address: '12 Harbor St', lat: 34.2257, lng: -77.9447 },
    propertyType: 'Loft',
    maxGuests: 3,
    bedrooms: 1,
    beds: 2,
    bathrooms: 1,
    amenities: ['Wifi', 'Kitchen', 'Air conditioning', 'Rooftop'],
  },
  {
    title: 'Whitewashed villa with sea view',
    description:
      'Classic island villa with a private terrace overlooking the Aegean. Minutes from the old town and the best tavernas.',
    images: [img('1512917774080-9991f1c4c750'), img('1505691938895-1758d7feb511')],
    pricePerNight: 320,
    location: { country: 'Greece', city: 'Athens', address: '5 Plaka Lane', lat: 37.9715, lng: 23.7257 },
    propertyType: 'Villa',
    maxGuests: 6,
    bedrooms: 3,
    beds: 4,
    bathrooms: 2,
    amenities: ['Wifi', 'Pool', 'Kitchen', 'Sea view', 'Parking'],
  },
  {
    title: 'Cozy cabin in the pines',
    description:
      'Unplug in this warm timber cabin surrounded by forest. Wood stove, hammock, and trails right out the front door.',
    images: [img('1449158743715-0a90ebb6d2d8'), img('1518732714860-b62714ce0c59')],
    pricePerNight: 95,
    location: { country: 'Canada', city: 'Banff', address: '8 Pine Trail', lat: 51.1784, lng: -115.5708 },
    propertyType: 'Cabin',
    maxGuests: 4,
    bedrooms: 2,
    beds: 3,
    bathrooms: 1,
    amenities: ['Wifi', 'Fireplace', 'Kitchen', 'Free parking'],
  },
  {
    title: 'Modern apartment downtown',
    description:
      'Stylish one-bedroom in the heart of the city. Walk to cafes, galleries, and the metro. Perfect for a city break.',
    images: [img('1522708323590-d24dbb6b0267'), img('1502672023488-70e25813eb80')],
    pricePerNight: 110,
    location: { country: 'USA', city: 'Wilmington', address: '90 Market St', lat: 34.2352, lng: -77.9486 },
    propertyType: 'Apartment',
    maxGuests: 2,
    bedrooms: 1,
    beds: 1,
    bathrooms: 1,
    amenities: ['Wifi', 'Kitchen', 'Washer', 'Elevator'],
  },
  {
    title: 'Charming cottage by the lake',
    description:
      'A storybook cottage with a private dock. Mornings of coffee on the porch, afternoons on the water.',
    images: [img('1472396961693-142e6e269027'), img('1466692476868-aef1dfb1e735')],
    pricePerNight: 175,
    location: { country: 'UK', city: 'Windermere', address: '3 Lakeside Rd', lat: 54.3807, lng: -2.9065 },
    propertyType: 'Cottage',
    maxGuests: 5,
    bedrooms: 2,
    beds: 3,
    bathrooms: 2,
    amenities: ['Wifi', 'Lake access', 'Kitchen', 'Fireplace', 'BBQ'],
  },
  {
    title: 'Bright room in a shared house',
    description:
      'A comfy private room with a desk and great light, in a friendly shared house close to the university.',
    images: [img('1505693416388-ac5ce068fe85'), img('1560448204-e02f11c3d0e2')],
    pricePerNight: 55,
    location: { country: 'Greece', city: 'Athens', address: '22 Exarchia St', lat: 37.9870, lng: 23.7330 },
    propertyType: 'Room',
    maxGuests: 1,
    bedrooms: 1,
    beds: 1,
    bathrooms: 1,
    amenities: ['Wifi', 'Shared kitchen', 'Desk'],
  },
];

async function seed() {
  await connectDB();
  console.log('[seed] clearing existing data…');
  await Promise.all([
    User.deleteMany({}),
    Listing.deleteMany({}),
    Booking.deleteMany({}),
    Review.deleteMany({}),
  ]);

  // Create users
  const hosts = [];
  for (const h of HOSTS) {
    const u = new User({ name: h.name, email: h.email });
    await u.setPassword(h.password);
    await u.save();
    hosts.push(u);
  }
  const guest = new User({ name: GUEST.name, email: GUEST.email });
  await guest.setPassword(GUEST.password);
  await guest.save();

  // Create listings, alternating hosts
  const created = [];
  for (let i = 0; i < LISTINGS.length; i += 1) {
    const host = hosts[i % hosts.length];
    created.push(await Listing.create({ ...LISTINGS[i], host: host._id }));
  }

  // A couple of reviews so rating displays have data
  await Review.create({ listing: created[0]._id, author: guest._id, rating: 5, comment: 'Incredible views and spotless. Would return in a heartbeat.' });
  await Review.create({ listing: created[1]._id, author: guest._id, rating: 5, comment: 'A dream villa — the terrace at sunset is unforgettable.' });
  for (const id of [created[0]._id, created[1]._id]) {
    const [agg] = await Review.aggregate([
      { $match: { listing: id } },
      { $group: { _id: '$listing', avg: { $avg: '$rating' }, count: { $sum: 1 } } },
    ]);
    await Listing.findByIdAndUpdate(id, {
      avgRating: agg ? Math.round(agg.avg * 100) / 100 : 0,
      reviewCount: agg ? agg.count : 0,
    });
  }

  console.log(`[seed] created ${hosts.length + 1} users and ${created.length} listings`);
  console.log('[seed] try logging in as sam@example.com / secret123 (guest) or maya@example.com (host)');
  await disconnectDB();
}

seed().catch((err) => {
  console.error('[seed] failed:', err);
  process.exit(1);
});
