import { env, isProduction } from './env.js';
import { createPrismaClient } from './prisma-client.js';

const globalForPrisma = globalThis as typeof globalThis & { prisma?: ReturnType<typeof createPrismaClient> };

export const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (!isProduction) {
  globalForPrisma.prisma = prisma;
}

export const databaseInfo = {
  url: env.DATABASE_URL.replace(/:\/\/[^@]*@/, '://***@'),
};

export async function connectDatabase() {
  await prisma.$connect();
}

export async function disconnectDatabase() {
  await prisma.$disconnect();
}
