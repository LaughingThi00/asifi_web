import { z } from "zod";

const appEnvironmentSchema = z.enum(["local", "development", "staging", "production", "test"]);

const optionalString = z.preprocess(
  (value) => (typeof value === "string" && value.trim() === "" ? undefined : value),
  z.string().trim().optional(),
);

const optionalUrl = z.preprocess(
  (value) => (typeof value === "string" && value.trim() === "" ? undefined : value),
  z.url().optional(),
);

const booleanString = z
  .enum(["true", "false"])
  .default("false")
  .transform((value) => value === "true");

const publicEnvironmentSchema = z
  .object({
    appEnvironment: appEnvironmentSchema.default("local"),
    appUrl: z.url().default("http://127.0.0.1:3000"),
    apiUrl: z.url().default("http://127.0.0.1:4000/api/v1"),
    turnstileEnabled: booleanString,
    turnstileSiteKey: optionalString,
    googleLoginEnabled: booleanString,
    paddleClientToken: optionalString,
    paddleEnvironment: z.enum(["sandbox", "production"]).default("sandbox"),
    googleSiteVerification: optionalString,
    googleAnalyticsId: optionalString,
    sentryDsn: optionalUrl,
  })
  .superRefine((value, context) => {
    if (value.turnstileEnabled && !value.turnstileSiteKey) {
      context.addIssue({
        code: "custom",
        path: ["turnstileSiteKey"],
        message: "NEXT_PUBLIC_TURNSTILE_SITE_KEY is required when Turnstile is enabled.",
      });
    }

    if (
      value.appEnvironment === "production" &&
      value.turnstileSiteKey === "1x00000000000000000000AA"
    ) {
      context.addIssue({
        code: "custom",
        path: ["turnstileSiteKey"],
        message: "Cloudflare's test site key cannot be used in production.",
      });
    }

    if (value.appEnvironment === "production" && !value.appUrl.startsWith("https://")) {
      context.addIssue({
        code: "custom",
        path: ["appUrl"],
        message: "NEXT_PUBLIC_APP_URL must use HTTPS in production.",
      });
    }
  });

const parsed = publicEnvironmentSchema.safeParse({
  appEnvironment: process.env.NEXT_PUBLIC_APP_ENV,
  appUrl: process.env.NEXT_PUBLIC_APP_URL,
  apiUrl: process.env.NEXT_PUBLIC_API_URL,
  turnstileEnabled: process.env.NEXT_PUBLIC_TURNSTILE_ENABLED,
  turnstileSiteKey: process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY,
  googleLoginEnabled: process.env.NEXT_PUBLIC_GOOGLE_LOGIN_ENABLED,
  paddleClientToken: process.env.NEXT_PUBLIC_PADDLE_CLIENT_TOKEN,
  paddleEnvironment: process.env.NEXT_PUBLIC_PADDLE_ENVIRONMENT,
  googleSiteVerification: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION,
  googleAnalyticsId: process.env.NEXT_PUBLIC_GA_ID,
  sentryDsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
});

if (!parsed.success) {
  const details = parsed.error.issues
    .map((issue) => `${issue.path.join(".") || "environment"}: ${issue.message}`)
    .join("; ");
  throw new Error(`Invalid public environment: ${details}`);
}

export const config = Object.freeze({
  app: Object.freeze({
    environment: parsed.data.appEnvironment,
    url: parsed.data.appUrl.replace(/\/$/, ""),
    isProduction: parsed.data.appEnvironment === "production",
  }),
  api: Object.freeze({
    url: parsed.data.apiUrl.replace(/\/$/, ""),
    origin: new URL(parsed.data.apiUrl).origin,
  }),
  security: Object.freeze({
    turnstileEnabled: parsed.data.turnstileEnabled,
    turnstileSiteKey: parsed.data.turnstileSiteKey,
  }),
  oauth: Object.freeze({
    googleEnabled: parsed.data.googleLoginEnabled,
  }),
  payments: Object.freeze({
    paddleClientToken: parsed.data.paddleClientToken,
    paddleEnvironment: parsed.data.paddleEnvironment,
  }),
  seo: Object.freeze({
    googleSiteVerification: parsed.data.googleSiteVerification,
  }),
  analytics: Object.freeze({
    googleAnalyticsId: parsed.data.googleAnalyticsId,
  }),
  monitoring: Object.freeze({
    sentryDsn: parsed.data.sentryDsn,
  }),
});

export type AppEnvironment = z.infer<typeof appEnvironmentSchema>;
