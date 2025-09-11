import pino from "pino";
import pinoHttp from "pino-http";
import { randomUUID } from "crypto";

export const logger = pino({
  level: process.env.NODE_ENV === "production" ? "info" : "debug",
  // Use the object form with paths + remove for clarity
  redact: {
    paths: [
      "req.headers.authorization",
      "req.headers.cookie", // optional, often useful to redact
      'res.headers["set-cookie"]', // <-- bracket notation for hyphenated key
    ],
    remove: true,
  },
});

export const httpLogger = pinoHttp({
  logger,
  genReqId: (req) => req.headers["x-request-id"]?.toString() || randomUUID(),
  autoLogging: true,
  customLogLevel: (_req, res, err) => {
    if (err || res.statusCode >= 500) return "error";
    if (res.statusCode >= 400) return "warn";
    return "info";
  },
});
