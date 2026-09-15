import * as Sentry from "@sentry/nextjs";
import { config } from "@/config/config";

if (config.monitoring.sentryDsn) {
  Sentry.init({
    dsn: config.monitoring.sentryDsn,
    environment: config.app.environment,
    tracesSampleRate: config.app.isProduction ? 0.05 : 1,
    replaysSessionSampleRate: 0,
    replaysOnErrorSampleRate: 0,
    sendDefaultPii: false,
  });
}

export const onRouterTransitionStart = Sentry.captureRouterTransitionStart;
