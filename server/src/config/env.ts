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
});

export const env = EnvSchema.parse(process.env);
