import * as Sentry from "@sentry/nextjs";
import { config } from "@/config/config";
import {
  scrubMonitoringBreadcrumb,
  scrubMonitoringEvent,
  scrubMonitoringSpan,
} from "@/lib/security/monitoring";

if (config.monitoring.sentryDsn) {
  Sentry.init({
    dsn: config.monitoring.sentryDsn,
    environment: config.app.environment,
    tracesSampleRate: config.app.isProduction ? 0.05 : 1,
    replaysSessionSampleRate: 0,
    replaysOnErrorSampleRate: 0,
    sendDefaultPii: false,
    beforeSend: scrubMonitoringEvent,
    beforeSendTransaction: scrubMonitoringEvent,
    beforeBreadcrumb: scrubMonitoringBreadcrumb,
    beforeSendSpan: scrubMonitoringSpan,
  });
}

export const onRouterTransitionStart = Sentry.captureRouterTransitionStart;
