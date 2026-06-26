import { Router } from 'express';
import { body } from 'express-validator';
import { validate } from '../middleware/validate.js';
import { requireAuth } from '../middleware/auth.js';
import { PROPERTY_TYPES } from '../models/Listing.js';
import {
  listListings,
  getDestinations,
  getListing,
  createListing,
  updateListing,
  deleteListing,
} from '../controllers/listingController.js';
import { listReviews, createReview } from '../controllers/reviewController.js';

const router = Router();

const listingValidators = [
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('description').trim().notEmpty().withMessage('Description is required'),
  body('images').isArray({ min: 1 }).withMessage('At least one image URL is required'),
  body('pricePerNight').isFloat({ min: 1 }).withMessage('Price must be at least 1'),
  body('location.country').trim().notEmpty().withMessage('Country is required'),
  body('location.city').trim().notEmpty().withMessage('City is required'),
  body('location.lat').optional({ nullable: true }).isFloat({ min: -90, max: 90 }).withMessage('Invalid latitude'),
  body('location.lng').optional({ nullable: true }).isFloat({ min: -180, max: 180 }).withMessage('Invalid longitude'),
  body('propertyType').optional().isIn(PROPERTY_TYPES).withMessage('Invalid property type'),
  body('maxGuests').optional().isInt({ min: 1 }).withMessage('Max guests must be at least 1'),
];

router.get('/', listListings);
router.get('/destinations', getDestinations);
router.get('/:id', getListing);
router.post('/', requireAuth, listingValidators, validate, createListing);
router.put('/:id', requireAuth, listingValidators, validate, updateListing);
router.delete('/:id', requireAuth, deleteListing);

// Reviews nested under a listing
router.get('/:id/reviews', listReviews);
router.post(
  '/:id/reviews',
  requireAuth,
  [
    body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
    body('comment').trim().notEmpty().withMessage('Comment is required'),
  ],
  validate,
  createReview
);

export default router;
