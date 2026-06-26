import mongoose from 'mongoose';

export const BOOKING_STATUS = ['confirmed', 'cancelled'];

const bookingSchema = new mongoose.Schema(
  {
    listing: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Listing',
      required: true,
      index: true,
    },
    guest: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    checkIn: { type: Date, required: true },
    checkOut: { type: Date, required: true },
    guests: { type: Number, required: true, min: 1, default: 1 },
    // Computed at creation: nights * pricePerNight. No payment in Phase 1
    // (see decisions/0007-payments-deferred-phase2.md).
    totalPrice: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      enum: BOOKING_STATUS,
      default: 'confirmed',
      index: true,
    },
  },
  { timestamps: true }
);

export const Booking = mongoose.model('Booking', bookingSchema);
