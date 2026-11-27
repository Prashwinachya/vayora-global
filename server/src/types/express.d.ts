import type { Admin } from '../../generated/prisma/client.js';

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      admin?: Omit<Admin, 'passwordHash'>;
    }
  }
}

export type AdminWithoutPassword = Omit<Admin, 'passwordHash'>;
