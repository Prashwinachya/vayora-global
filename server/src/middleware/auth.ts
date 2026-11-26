import type { NextFunction, Request, RequestHandler, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../env.js';
import { prisma } from '../prisma.js';
import { unauthorized } from '../utils/http.js';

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
  return jwt.verify(token, env.JWT_SECRET) as TokenPayload;
}

function extractToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (header && header.toLowerCase().startsWith('bearer ')) {
    return header.slice(7).trim();
  }
  return null;
}

/** Requires a valid bearer token and loads the matching administrator. */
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

    const { passwordHash: _passwordHash, ...safeAdmin } = admin;
    req.admin = safeAdmin;
    next();
  } catch (error) {
    next(error);
  }
};
