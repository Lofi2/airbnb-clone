import { Review } from '../models/Review.js';
import { Listing } from '../models/Listing.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { badRequest, notFound, forbidden } from '../utils/ApiError.js';

// GET /api/listings/:id/reviews
export const listReviews = asyncHandler(async (req, res) => {
  const reviews = await Review.find({ listing: req.params.id })
    .sort('-createdAt')
    .populate('author', 'name avatarUrl');
  res.json({ reviews });
});

// POST /api/listings/:id/reviews (auth) — one review per user per listing
export const createReview = asyncHandler(async (req, res) => {
  const listing = await Listing.findById(req.params.id);
  if (!listing) throw notFound('Listing not found');

  const existing = await Review.findOne({ listing: listing._id, author: req.user._id });
  if (existing) throw badRequest('You have already reviewed this listing');

  const review = await Review.create({
    listing: listing._id,
    author: req.user._id,
    rating: req.body.rating,
    comment: req.body.comment,
  });

  await recomputeListingRating(listing._id);
  await review.populate('author', 'name avatarUrl');
  res.status(201).json({ review });
});

// PUT /api/reviews/:id (author) — edit the rating and/or comment
export const updateReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) throw notFound('Review not found');
  if (!review.author.equals(req.user._id)) throw forbidden('You cannot edit this review');

  review.rating = req.body.rating;
  review.comment = req.body.comment;
  await review.save();

  await recomputeListingRating(review.listing);
  await review.populate('author', 'name avatarUrl');
  res.json({ review });
});

// DELETE /api/reviews/:id (author)
export const deleteReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) throw notFound('Review not found');
  if (!review.author.equals(req.user._id)) throw forbidden('You cannot delete this review');

  const listingId = review.listing;
  await review.deleteOne();
  await recomputeListingRating(listingId);
  res.json({ message: 'Review deleted' });
});

/** Recompute and persist avgRating + reviewCount for a listing. */
async function recomputeListingRating(listingId) {
  const [agg] = await Review.aggregate([
    { $match: { listing: listingId } },
    { $group: { _id: '$listing', avg: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);
  await Listing.findByIdAndUpdate(listingId, {
    avgRating: agg ? Math.round(agg.avg * 100) / 100 : 0,
    reviewCount: agg ? agg.count : 0,
  });
}
