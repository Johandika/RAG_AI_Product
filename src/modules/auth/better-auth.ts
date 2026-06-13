import { betterAuth } from "better-auth";

import { env } from "../../config/env.js";
import { pool } from "../../infrastructure/database/client.js";

export const auth = betterAuth({
  appName: "Sales AI PMI",
  baseURL: env.BETTER_AUTH_URL,
  secret: env.BETTER_AUTH_SECRET,
  database: pool,
  trustedOrigins: [env.APP_ORIGIN],
  socialProviders: {
    google: {
      clientId: env.GOOGLE_CLIENT_ID ?? "",
      clientSecret: env.GOOGLE_CLIENT_SECRET ?? "",
    },
  },
});
