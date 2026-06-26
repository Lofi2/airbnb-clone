import mongoose from 'mongoose';

export const PROPERTY_TYPES = [
  'Apartment',
  'House',
  'Villa',
  'Cabin',
  'Cottage',
  'Loft',
  'Room',
];

const listingSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: 120,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      maxlength: 4000,
    },
    images: {
      type: [String], // image URLs only (see decisions/0004)
      validate: {
        validator: (arr) => arr.length > 0,
        message: 'At least one image URL is required',
      },
    },
    pricePerNight: {
      type: Number,
      required: [true, 'Price per night is required'],
      min: [1, 'Price must be at least 1'],
    },
    location: {
      country: { type: String, required: true, trim: true },
      city: { type: String, required: true, trim: true },
      address: { type: String, default: '', trim: true },
      // Optional exact coordinates for the map (see decisions/0010). Kept
      // optional so listings created before maps existed stay valid.
      lat: { type: Number, min: -90, max: 90 },
      lng: { type: Number, min: -180, max: 180 },
    },
    propertyType: {
      type: String,
      enum: PROPERTY_TYPES,
      default: 'Apartment',
    },
    maxGuests: { type: Number, required: true, min: 1, default: 1 },
    bedrooms: { type: Number, min: 0, default: 1 },
    beds: { type: Number, min: 0, default: 1 },
    bathrooms: { type: Number, min: 0, default: 1 },
    amenities: { type: [String], default: [] },
    host: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    // Denormalized review aggregates, recomputed on review changes.
    avgRating: { type: Number, default: 0 },
    reviewCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

// Text index to support keyword search on title/description/city.
listingSchema.index({ title: 'text', description: 'text', 'location.city': 'text' });

export const Listing = mongoose.model('Listing', listingSchema);
