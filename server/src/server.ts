import { buildApp } from "./app";
import { env } from "./config/env";
import { prisma } from "./db/prisma";
import { logger } from "./logger";

const app = buildApp();

const server = app.listen(env.PORT, () => {
  logger.info({ port: env.PORT }, "server_started");
});

// Graceful shutdown: clost HTTP, then Prisma Connection
async function shutdown(signal: string) {
  logger.info({ signal }, "shutting_down");
  server.close(async () => {
    try {
      await prisma.$disconnect();
    } catch (error) {
      logger.error({ error }, "prisma_disconnection_error");
    } finally {
      process.exit(0);
    }
  });
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));
