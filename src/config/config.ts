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
    supportEmail: z.email().default("admin@example.com"),
    adminContactUrl: optionalUrl,
  })
  .superRefine((value, context) => {
    if (value.adminContactUrl && URL.canParse(value.adminContactUrl)) {
      const contact = new URL(value.adminContactUrl);
      if (contact.protocol !== "https:" || contact.username || contact.password) {
        context.addIssue({
          code: "custom",
          path: ["adminContactUrl"],
          message: "Use a public HTTPS contact URL.",
        });
      }
    }
    if (value.appEnvironment === "production" && value.supportEmail === "admin@example.com") {
      context.addIssue({
        code: "custom",
        path: ["supportEmail"],
        message: "Set the production public admin contact address.",
      });
    }
    for (const key of ["appUrl", "apiUrl"] as const) {
      let url: URL;
      try {
        url = new URL(value[key]);
      } catch {
        continue;
      }
      if (
        !["http:", "https:"].includes(url.protocol) ||
        url.username ||
        url.password ||
        url.search ||
        url.hash ||
        (key === "appUrl" && url.pathname !== "/")
      ) {
        context.addIssue({
          code: "custom",
          path: [key],
          message:
            key === "appUrl"
              ? "NEXT_PUBLIC_APP_URL must be an HTTP(S) origin without credentials."
              : "NEXT_PUBLIC_API_URL must be an HTTP(S) base URL without credentials or query parameters.",
        });
      }
    }

    if (value.turnstileEnabled && !value.turnstileSiteKey) {
      context.addIssue({
        code: "custom",
        path: ["turnstileSiteKey"],
        message: "NEXT_PUBLIC_TURNSTILE_SITE_KEY is required when Turnstile is enabled.",
      });
    }

    if (value.turnstileEnabled && /^[123]x0+(AA|AB|BB|FF)$/.test(value.turnstileSiteKey ?? "")) {
      context.addIssue({
        code: "custom",
        path: ["turnstileSiteKey"],
        message: "Use a registered Turnstile site key for hostname and action validation.",
      });
    }

    if (value.appEnvironment === "production" && !value.appUrl.startsWith("https://")) {
      context.addIssue({
        code: "custom",
        path: ["appUrl"],
        message: "NEXT_PUBLIC_APP_URL must use HTTPS in production.",
      });
    }
    if (value.appEnvironment === "production" && !value.apiUrl.startsWith("https://")) {
      context.addIssue({
        code: "custom",
        path: ["apiUrl"],
        message: "NEXT_PUBLIC_API_URL must use HTTPS in production.",
      });
    }
    if (value.appEnvironment === "production" && !value.turnstileEnabled) {
      context.addIssue({
        code: "custom",
        path: ["turnstileEnabled"],
        message: "NEXT_PUBLIC_TURNSTILE_ENABLED must be true in production.",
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
  supportEmail: process.env.NEXT_PUBLIC_SUPPORT_EMAIL,
  adminContactUrl: process.env.NEXT_PUBLIC_ADMIN_CONTACT_URL,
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
  contact: Object.freeze({
    supportEmail: parsed.data.supportEmail,
    adminContactUrl: parsed.data.adminContactUrl,
  }),
});

export type AppEnvironment = z.infer<typeof appEnvironmentSchema>;
