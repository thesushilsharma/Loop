import { createNeonAuth } from "@neon/auth/next/server";
import env from "../../../envSchema";

export const auth = createNeonAuth({
  baseUrl: env.NEON_AUTH_BASE_URL,
  cookies: {
    secret: env.NEON_AUTH_COOKIE_SECRET,
  },
});
