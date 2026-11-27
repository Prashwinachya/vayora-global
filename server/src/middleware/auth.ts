import type { NextFunction, Request, RequestHandler, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env, isProduction } from '../env.js';
import { prisma } from '../prisma.js';
import { forbidden, unauthorized } from '../utils/http.js';

const AUTH_COOKIE = 'vayora_admin';
const AUTH_COOKIE_MAX_AGE = 7 * 24 * 60 * 60 * 1000;

export interface TokenPayload {
  sub: string;
  email: string;
  role: string;
}

export function signToken(payload: TokenPayload): string {
  return jwt.sign(payload, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions['expiresIn'],
  });
}

export function verifyToken(token: string): TokenPayload {
  const payload = jwt.verify(token, env.JWT_SECRET, { algorithms: ['HS256'] });
  if (
    typeof payload === 'string' ||
    typeof payload.sub !== 'string' ||
    typeof payload.email !== 'string' ||
    typeof payload.role !== 'string'
  ) {
    throw new Error('Invalid authentication token payload');
  }
  return { sub: payload.sub, email: payload.email, role: payload.role };
}

function authCookieOptions() {
  return {
    httpOnly: true,
    secure: isProduction,
    sameSite: 'lax' as const,
    path: '/api',
  };
}

export function setAdminSessionCookie(res: Response, token: string): void {
  res.cookie(AUTH_COOKIE, token, {
    ...authCookieOptions(),
    maxAge: AUTH_COOKIE_MAX_AGE,
  });
}

export function clearAdminSessionCookie(res: Response): void {
  res.clearCookie(AUTH_COOKIE, authCookieOptions());
}

function extractToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (header && header.toLowerCase().startsWith('bearer ')) {
    return header.slice(7).trim();
  }

  const cookiePrefix = `${AUTH_COOKIE}=`;
  const cookie = req.headers.cookie
    ?.split(';')
    .map((part) => part.trim())
    .find((part) => part.startsWith(cookiePrefix));
  return cookie?.slice(cookiePrefix.length) || null;
}

/** Requires a valid session and loads the matching administrator. */
export const requireAdmin: RequestHandler = async (req: Request, _res: Response, next: NextFunction) => {
  try {
    const token = extractToken(req);
    if (!token) throw unauthorized();

    let payload: TokenPayload;
    try {
      payload = verifyToken(token);
    } catch {
      throw unauthorized('Your session has expired. Please sign in again.');
    }

    const admin = await prisma.admin.findUnique({ where: { id: payload.sub } });
    if (!admin) throw unauthorized('Account no longer exists.');
    if (admin.role !== 'admin') throw forbidden();

    const { passwordHash: _passwordHash, ...safeAdmin } = admin;
    req.admin = safeAdmin;
    next();
  } catch (error) {
    next(error);
  }
};
