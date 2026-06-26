import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { deleteReview } from '../controllers/reviewController.js';

const router = Router();

// Listing-scoped review routes live in listingRoutes; this handles deletion by id.
router.delete('/:id', requireAuth, deleteReview);

export default router;
