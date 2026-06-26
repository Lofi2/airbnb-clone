import { User } from '../models/User.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { badRequest, unauthorized } from '../utils/ApiError.js';
import { AUTH_COOKIE, signToken, authCookieOptions } from '../utils/token.js';

function sendAuthCookie(res, userId) {
  res.cookie(AUTH_COOKIE, signToken(userId), authCookieOptions());
}

// POST /api/auth/register
export const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  // email is already normalized + lowercased by the route validator
  const existing = await User.findOne({ email });
  if (existing) throw badRequest('Email already in use');

  const user = new User({ name, email });
  await user.setPassword(password);
  await user.save();

  sendAuthCookie(res, user._id);
  res.status(201).json({ user: user.toPublicJSON() });
});

// POST /api/auth/login
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  // passwordHash is select:false, so request it explicitly
  const user = await User.findOne({ email }).select('+passwordHash');
  if (!user) throw unauthorized('Invalid email or password');

  const ok = await user.comparePassword(password);
  if (!ok) throw unauthorized('Invalid email or password');

  sendAuthCookie(res, user._id);
  res.json({ user: user.toPublicJSON() });
});

// POST /api/auth/logout
export const logout = asyncHandler(async (req, res) => {
  res.clearCookie(AUTH_COOKIE, { ...authCookieOptions(), maxAge: undefined });
  res.json({ message: 'Logged out' });
});

// GET /api/auth/me
export const me = asyncHandler(async (req, res) => {
  res.json({ user: req.user.toPublicJSON() });
});
