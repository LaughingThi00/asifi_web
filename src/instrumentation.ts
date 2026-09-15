import * as Sentry from "@sentry/nextjs";
import { config } from "@/config/config";

export async function register() {
  if (!config.monitoring.sentryDsn) return;
  Sentry.init({
    dsn: config.monitoring.sentryDsn,
    environment: config.app.environment,
    tracesSampleRate: config.app.isProduction ? 0.1 : 1,
    sendDefaultPii: false,
  });
}

export const onRequestError = Sentry.captureRequestError;
