import express from "express";
import helmet from "helmet";
import cors from "cors";
import compression from "compression";
import rateLimit from "express-rate-limit";
import { httpLogger, logger } from "./logger";
import { prismaHealthCheck } from "./db/prisma";
import cookieParser from "cookie-parser";
import authRouter from "./modules/auth/routes";
// import preregRouter from './modules/prereg/routes'     // when you add it
import donationsRouter from "./modules/donations/routes";

export function buildApp() {
  const app = express();

  app.use(cookieParser());

  app.set("trust proxy", 1); // trust first proxy

  app.use(httpLogger); // logging first to capture full request lifecycle

  // Security headers
  app.use(
    helmet({
      crossOriginOpenerPolicy: { policy: "same-origin" },
    })
  );

  app.use(
    cors({
      origin: ["http://localhost:5173", "http://localhost:3000"],
      credentials: true,
    })
  );

  app.use(compression());

  // API Routes
  app.use("/api", authRouter);
  // app.use("/api", preregRouter);
  app.use("/api", donationsRouter);
  //  Body Parsing with sane limits
  app.use(express.json({ limit: "100kb" }));

  // Basic rate limit (tighten for auth + verify routes later)
  const limiter = rateLimit({
    windowMs: 60 * 1000, // 1 minute
    max: 120, // limit each IP to 120 requests per windowMs
    standardHeaders: true,
    legacyHeaders: false,
  });
  app.use(limiter);

  // Health Check
  app.get("/health", async (_req, res) => {
    const dbOk = await prismaHealthCheck();
    res.status(dbOk ? 200 : 500).json({ ok: dbOk });
  });

  // Placeholder: add your real routes here 9e.g. preregister, register, login, etc.
  app.get("/", (_req, res) => res.json({ ok: true }));

  // Centralized error handler
  app.use(
    (
      err: any,
      _req: express.Request,
      res: express.Response,
      _next: express.NextFunction
    ) => {
      const status = typeof err.status === "number" ? err.status : 500;
      const message = status === 500 ? "Internal Server Error" : err.message;

      // Prisma errors can be inspected here if you want to map codes to 409/400 etc.
      logger.error({ err }, "request_error");
      res.status(status).json({ error: message });
    }
  );

  return app;
}
