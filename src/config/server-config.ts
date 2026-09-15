import "server-only";

import { z } from "zod";

const serverEnvironmentSchema = z.object({
  appEnvironment: z
    .enum(["local", "development", "staging", "production", "test"])
    .default("local"),
});

const parsed = serverEnvironmentSchema.safeParse({
  appEnvironment: process.env.APP_ENV ?? process.env.NEXT_PUBLIC_APP_ENV,
});

if (!parsed.success) {
  throw new Error(`Invalid server environment: ${parsed.error.message}`);
}

export const serverConfig = Object.freeze({
  app: Object.freeze({
    environment: parsed.data.appEnvironment,
    isProduction: parsed.data.appEnvironment === "production",
  }),
});
