import type { Admin } from '@prisma/client';

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      admin?: Omit<Admin, 'passwordHash'>;
    }
  }
}

export type AdminWithoutPassword = Omit<Admin, 'passwordHash'>;
