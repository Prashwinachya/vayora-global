import bcrypt from 'bcryptjs';
import { Router } from 'express';
import {
  clearAdminSessionCookie,
  requireAdmin,
  setAdminSessionCookie,
  signToken,
} from '../middleware/auth.js';
import { loginLimiter } from '../middleware/rateLimit.js';
import { validate } from '../middleware/validate.js';
import { prisma } from '../prisma.js';
import { changePasswordSchema, loginSchema } from '../schemas.js';
import { asyncHandler, badRequest, unauthorized } from '../utils/http.js';

export const authRouter = Router();

authRouter.post(
  '/login',
  loginLimiter,
  validate(loginSchema),
  asyncHandler(async (req, res) => {
    const { email, password } = req.body as { email: string; password: string };

    const admin = await prisma.admin.findUnique({ where: { email: email.toLowerCase() } });
    // Constant-ish response for both unknown user and wrong password.
    if (!admin) throw unauthorized('Those credentials are not recognised.');

    const valid = await bcrypt.compare(password, admin.passwordHash);
    if (!valid) throw unauthorized('Those credentials are not recognised.');

    const token = signToken({ sub: admin.id, email: admin.email, role: admin.role });
    await prisma.admin.update({ where: { id: admin.id }, data: { lastLoginAt: new Date() } });
    setAdminSessionCookie(res, token);

    const { passwordHash: _passwordHash, ...safeAdmin } = admin;
    res.json({ admin: safeAdmin });
  }),
);

authRouter.post('/logout', (_req, res) => {
  clearAdminSessionCookie(res);
  res.json({ ok: true });
});

authRouter.get(
  '/me',
  requireAdmin,
  asyncHandler(async (req, res) => {
    res.json({ admin: req.admin });
  }),
);

authRouter.post(
  '/change-password',
  requireAdmin,
  validate(changePasswordSchema),
  asyncHandler(async (req, res) => {
    const { currentPassword, newPassword } = req.body as {
      currentPassword: string;
      newPassword: string;
    };
    const admin = await prisma.admin.findUniqueOrThrow({ where: { id: req.admin!.id } });

    const valid = await bcrypt.compare(currentPassword, admin.passwordHash);
    if (!valid) throw badRequest('Your current password is incorrect.', { currentPassword: 'Incorrect password' });

    if (currentPassword === newPassword) {
      throw badRequest('Choose a password different from your current one.', {
        newPassword: 'Password must change',
      });
    }

    await prisma.admin.update({
      where: { id: admin.id },
      data: { passwordHash: await bcrypt.hash(newPassword, 12) },
    });

    res.json({ ok: true, message: 'Password updated successfully.' });
  }),
);
