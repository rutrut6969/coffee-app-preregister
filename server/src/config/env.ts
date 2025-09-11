import "dotenv/config";
import { z } from "zod";

const EnvSchema = z.object({
  NODE_ENV: z
    .enum(["development", "production", "test"])
    .default("development"),
  PRISMA_DATABASE_URL: z.string().url(),
  DATABASE_URL: z.string().url(),
  SHADOW_DATABASE_URL: z.string().url().optional(),

  APP_URL: z.string().url().optional(),
  PORT: z.coerce.number().default(3001),

  RESEND_API_KEY: z.string().optional(),
  EMAIL_FORM: z.string().email().optional(),

  JWT_ACCESS_SECRET: z.string().min(32),
  JWT_REFRESH_SECRET: z.string().min(32),
  ACCESS_TOKEN_TTL: z.string().optional(), // e.g., "15m"
  REFRESH_TOKEN_TTL: z.string().optional(), // e.g., "7d"
  EMAIL_FROM: z.string().email().optional(), // rename from EMAIL_FORM
});

export const env = EnvSchema.parse(process.env);
