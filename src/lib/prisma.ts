import { PrismaClient } from '@prisma/client';

interface GlobalWithPrisma {
  prisma?: PrismaClient;
}

const globalForPrisma = globalThis as GlobalWithPrisma;

export const prisma = globalForPrisma.prisma || new PrismaClient();

if (import.meta.env.DEV) {
  globalForPrisma.prisma = prisma;
}