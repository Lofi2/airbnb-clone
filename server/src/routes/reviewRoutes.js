import { Router } from 'express';
import { body, param } from 'express-validator';
import { validate } from '../middleware/validate.js';
import { requireAuth } from '../middleware/auth.js';
import { deleteReview, updateReview } from '../controllers/reviewController.js';

const router = Router();

// Reject a malformed id at the validation layer so we never reach the DB with it
// (and never reflect the raw value back through a Mongoose CastError).
const idParam = param('id').isMongoId().withMessage('Invalid review id');

// Listing-scoped review routes live in listingRoutes; this handles edit/delete by id.
router.put(
  '/:id',
  requireAuth,
  [
    idParam,
    body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
    body('comment').trim().notEmpty().withMessage('Comment is required')
      .isLength({ max: 2000 }).withMessage('Comment is too long'),
  ],
  validate,
  updateReview
);
router.delete('/:id', requireAuth, idParam, validate, deleteReview);

export default router;
