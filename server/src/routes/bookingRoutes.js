import { Router } from 'express';
import { body } from 'express-validator';
import { validate } from '../middleware/validate.js';
import { requireAuth } from '../middleware/auth.js';
import {
  createBooking,
  myBookings,
  hostBookings,
  cancelBooking,
} from '../controllers/bookingController.js';

const router = Router();

router.use(requireAuth); // all booking routes require auth

router.post(
  '/',
  [
    body('listing').notEmpty().withMessage('Listing is required'),
    body('checkIn').isISO8601().withMessage('Valid check-in date is required'),
    body('checkOut').isISO8601().withMessage('Valid check-out date is required'),
    body('guests').optional().isInt({ min: 1 }).withMessage('Guests must be at least 1'),
  ],
  validate,
  createBooking
);

router.get('/me', myBookings);
router.get('/host', hostBookings);
router.patch('/:id/cancel', cancelBooking);

export default router;
