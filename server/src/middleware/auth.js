import { AUTH_COOKIE, verifyToken } from '../utils/token.js';
import { unauthorized } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { User } from '../models/User.js';

/**
 * Require a valid auth JWT (read from the httpOnly cookie). Attaches the
 * authenticated user document to req.user.
 */
export const requireAuth = asyncHandler(async (req, res, next) => {
  const token = req.cookies?.[AUTH_COOKIE];
  if (!token) throw unauthorized();

  let payload;
  try {
    payload = verifyToken(token);
  } catch {
    throw unauthorized('Invalid or expired session');
  }

  const user = await User.findById(payload.sub);
  if (!user) throw unauthorized();

  req.user = user;
  next();
});
