import { config } from "dotenv";
import z from "zod";

config({ path: ".env.local" });

const envSchema = z.object({
  // Authentication (Neon Auth / Managed Better Auth)
  NEON_AUTH_BASE_URL: z.string().url("Invalid Neon Auth Base URL format"),
  NEON_AUTH_COOKIE_SECRET: z
    .string()
    .min(32, "Neon Auth Cookie Secret must be at least 32 characters"),

  // Database
  NEON_POSTGRES_DATABASE_URL: z.string().min(1, "Database URL is required"),
});

const env = envSchema.parse(process.env);

export default env;
