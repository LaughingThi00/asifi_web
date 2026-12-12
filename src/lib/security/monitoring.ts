import type { Breadcrumb, Event, spanToJSON } from "@sentry/nextjs";

type SpanJSON = ReturnType<typeof spanToJSON>;

function pathWithoutParameters(value: string): string {
  return value.split(/[?#]/, 1)[0] ?? "";
}

export function scrubMonitoringEvent<T extends Event>(event: T): T {
  if (event.request) {
    const { method, url } = event.request;
    event.request = {};
    if (method) event.request.method = method;
    if (url) event.request.url = pathWithoutParameters(url);
  }
  if (event.transaction) event.transaction = pathWithoutParameters(event.transaction);
  delete event.user;
  delete event.extra;
  return event;
}

export function scrubMonitoringBreadcrumb(breadcrumb: Breadcrumb): Breadcrumb | null {
  if (breadcrumb.category === "console") return null;
  delete breadcrumb.data;
  delete breadcrumb.message;
  return breadcrumb;
}

export function scrubMonitoringSpan(span: SpanJSON): SpanJSON {
  span.data = {};
  if (span.description) span.description = pathWithoutParameters(span.description);
  return span;
}
