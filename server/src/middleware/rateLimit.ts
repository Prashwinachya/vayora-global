import rateLimit from 'express-rate-limit';
import { isProduction } from '../env.js';

const standard = {
  standardHeaders: true as const,
  legacyHeaders: false,
};

/** Global guard for the whole API surface. */
export const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: isProduction ? 240 : 5000,
  message: { error: { message: 'Too many requests. Please slow down.', status: 429 } },
  ...standard,
});

/** Stricter limit for enquiry submissions to deter spam. */
export const enquiryLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  limit: isProduction ? 12 : 500,
  message: {
    error: {
      message: 'You have submitted several enquiries already. Please try again in a few minutes.',
      status: 429,
    },
  },
  ...standard,
});

/** Brute-force protection for the admin sign-in endpoint. */
export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: isProduction ? 10 : 500,
  skipSuccessfulRequests: true,
  message: { error: { message: 'Too many sign-in attempts. Please try again later.', status: 429 } },
  ...standard,
});
