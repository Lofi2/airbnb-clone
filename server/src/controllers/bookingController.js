import { Booking } from '../models/Booking.js';
import { Listing } from '../models/Listing.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { badRequest, notFound, forbidden, conflict } from '../utils/ApiError.js';

const MS_PER_DAY = 1000 * 60 * 60 * 24;

// POST /api/bookings (auth)
export const createBooking = asyncHandler(async (req, res) => {
  const { listing: listingId, checkIn, checkOut, guests = 1 } = req.body;

  const listing = await Listing.findById(listingId);
  if (!listing) throw notFound('Listing not found');

  const start = new Date(checkIn);
  const end = new Date(checkOut);
  if (Number.isNaN(start.valueOf()) || Number.isNaN(end.valueOf())) {
    throw badRequest('Invalid check-in or check-out date');
  }
  if (end <= start) throw badRequest('Check-out must be after check-in');
  if (start < startOfToday()) throw badRequest('Check-in cannot be in the past');
  if (guests > listing.maxGuests) {
    throw badRequest(`This place allows at most ${listing.maxGuests} guests`);
  }

  // A host cannot book their own listing.
  if (listing.host.equals(req.user._id)) {
    throw badRequest('You cannot book your own listing');
  }

  // Reject overlapping confirmed bookings:
  // overlap iff existing.checkIn < newCheckOut AND existing.checkOut > newCheckIn
  const overlap = await Booking.findOne({
    listing: listing._id,
    status: 'confirmed',
    checkIn: { $lt: end },
    checkOut: { $gt: start },
  });
  if (overlap) throw conflict('Those dates are not available');

  const nights = Math.round((end - start) / MS_PER_DAY);
  const totalPrice = nights * listing.pricePerNight;

  const booking = await Booking.create({
    listing: listing._id,
    guest: req.user._id,
    checkIn: start,
    checkOut: end,
    guests,
    totalPrice,
  });

  res.status(201).json({ booking });
});

// GET /api/bookings/me — the current user's trips
export const myBookings = asyncHandler(async (req, res) => {
  const bookings = await Booking.find({ guest: req.user._id })
    .sort('-createdAt')
    .populate('listing', 'title images location pricePerNight');
  res.json({ bookings });
});

// GET /api/bookings/host — bookings on listings the user owns
export const hostBookings = asyncHandler(async (req, res) => {
  const myListings = await Listing.find({ host: req.user._id }).select('_id');
  const ids = myListings.map((l) => l._id);
  const bookings = await Booking.find({ listing: { $in: ids } })
    .sort('-createdAt')
    .populate('listing', 'title images location')
    .populate('guest', 'name avatarUrl');
  res.json({ bookings });
});

// PATCH /api/bookings/:id/cancel — guest cancels their booking
export const cancelBooking = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.id);
  if (!booking) throw notFound('Booking not found');
  if (!booking.guest.equals(req.user._id)) throw forbidden('You cannot cancel this booking');
  if (booking.status === 'cancelled') throw badRequest('Booking is already cancelled');

  booking.status = 'cancelled';
  await booking.save();
  res.json({ booking });
});

function startOfToday() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}
