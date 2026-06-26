import { Listing } from '../models/Listing.js';
import { Booking } from '../models/Booking.js';
import { Review } from '../models/Review.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { notFound, forbidden } from '../utils/ApiError.js';

// GET /api/listings — search / filter / paginate
export const listListings = asyncHandler(async (req, res) => {
  const {
    q,
    destination,
    city,
    country,
    propertyType,
    minPrice,
    maxPrice,
    guests,
    checkIn,
    checkOut,
    host,
    page = 1,
    limit = 12,
    sort = '-createdAt',
  } = req.query;

  const filter = {};
  if (q) filter.$text = { $search: q };
  if (host) filter.host = host;
  // Free-text destination: partial, case-insensitive match on city OR country,
  // so typing a country (or part of a city) still returns results. It takes
  // precedence over the exact city/country params to avoid an implicit $and
  // intersection if a caller happens to pass both.
  if (destination) {
    const rx = new RegExp(escapeRegex(destination), 'i');
    filter.$or = [{ 'location.city': rx }, { 'location.country': rx }];
  } else {
    if (city) filter['location.city'] = new RegExp(`^${escapeRegex(city)}$`, 'i');
    if (country) filter['location.country'] = new RegExp(`^${escapeRegex(country)}$`, 'i');
  }
  if (propertyType) filter.propertyType = propertyType;
  if (guests) filter.maxGuests = { $gte: Number(guests) };
  if (minPrice || maxPrice) {
    filter.pricePerNight = {};
    if (minPrice) filter.pricePerNight.$gte = Number(minPrice);
    if (maxPrice) filter.pricePerNight.$lte = Number(maxPrice);
  }

  // Date-availability: when a valid range is given, drop listings that already
  // have a *confirmed* booking overlapping it. Same overlap rule as booking
  // creation (checkIn < newCheckOut && checkOut > newCheckIn); back-to-back ok.
  if (checkIn && checkOut) {
    const ci = new Date(checkIn);
    const co = new Date(checkOut);
    if (!Number.isNaN(ci.getTime()) && !Number.isNaN(co.getTime()) && ci < co) {
      const booked = await Booking.find({
        status: 'confirmed',
        checkIn: { $lt: co },
        checkOut: { $gt: ci },
      }).distinct('listing');
      if (booked.length) filter._id = { $nin: booked };
    }
  }

  const pageNum = Math.max(1, Number(page));
  const perPage = Math.min(50, Math.max(1, Number(limit)));

  const [items, total] = await Promise.all([
    Listing.find(filter)
      .sort(sort)
      .skip((pageNum - 1) * perPage)
      .limit(perPage)
      .populate('host', 'name avatarUrl'),
    Listing.countDocuments(filter),
  ]);

  res.json({
    items,
    page: pageNum,
    limit: perPage,
    total,
    totalPages: Math.ceil(total / perPage),
  });
});

// GET /api/listings/destinations — distinct { city, country } pairs for the
// search autocomplete. Must be mounted before GET /:id.
export const getDestinations = asyncHandler(async (req, res) => {
  const destinations = await Listing.aggregate([
    {
      $group: {
        _id: { city: '$location.city', country: '$location.country' },
        count: { $sum: 1 },
      },
    },
    { $sort: { count: -1 } },
    {
      $project: {
        _id: 0,
        city: '$_id.city',
        country: '$_id.country',
        count: 1,
      },
    },
  ]);
  res.json({ destinations });
});

// GET /api/listings/:id
export const getListing = asyncHandler(async (req, res) => {
  const listing = await Listing.findById(req.params.id).populate('host', 'name avatarUrl createdAt');
  if (!listing) throw notFound('Listing not found');
  res.json({ listing });
});

// POST /api/listings (auth)
export const createListing = asyncHandler(async (req, res) => {
  const listing = await Listing.create({ ...pickListingFields(req.body), host: req.user._id });
  res.status(201).json({ listing });
});

// PUT /api/listings/:id (owner)
export const updateListing = asyncHandler(async (req, res) => {
  const listing = await Listing.findById(req.params.id);
  if (!listing) throw notFound('Listing not found');
  if (!listing.host.equals(req.user._id)) throw forbidden('You do not own this listing');

  Object.assign(listing, pickListingFields(req.body));
  await listing.save();
  res.json({ listing });
});

// DELETE /api/listings/:id (owner)
export const deleteListing = asyncHandler(async (req, res) => {
  const listing = await Listing.findById(req.params.id);
  if (!listing) throw notFound('Listing not found');
  if (!listing.host.equals(req.user._id)) throw forbidden('You do not own this listing');

  await listing.deleteOne();
  // Clean up dependent data
  await Promise.all([
    Review.deleteMany({ listing: listing._id }),
    Booking.deleteMany({ listing: listing._id }),
  ]);
  res.json({ message: 'Listing deleted' });
});

// Only allow known, host-editable fields through.
function pickListingFields(body) {
  const {
    title,
    description,
    images,
    pricePerNight,
    location,
    propertyType,
    maxGuests,
    bedrooms,
    beds,
    bathrooms,
    amenities,
  } = body;
  return {
    title,
    description,
    images,
    pricePerNight,
    // Only keep recognized location keys (incl. optional lat/lng coords).
    location: location && {
      country: location.country,
      city: location.city,
      address: location.address,
      lat: location.lat,
      lng: location.lng,
    },
    propertyType,
    maxGuests,
    bedrooms,
    beds,
    bathrooms,
    amenities,
  };
}

function escapeRegex(str) {
  return String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
