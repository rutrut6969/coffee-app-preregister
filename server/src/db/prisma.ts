import { Prisma, PrismaClient } from "@prisma/client";

const LOG_LEVELS: Prisma.LogLevel[] =
  process.env.NODE_ENV === "development"
    ? ["query", "info", "warn", "error"]
    : ["warn", "error"];

declare global {
  var __PRISMA__: PrismaClient | undefined;
}

export const prisma =
  global.__PRISMA__ ?? new PrismaClient({ log: LOG_LEVELS });

if (process.env.NODE_ENV !== "production") global.__PRISMA__ = prisma;

// (Optional) quick self-test you can call fromo a health route
export async function prismaHealthCheck() {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return true;
  } catch (error) {
    console.error("Prisma health check failed:", error);
    return false;
  }
}
