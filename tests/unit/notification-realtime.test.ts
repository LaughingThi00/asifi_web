import { QueryClient, QueryClientProvider, type InfiniteData } from "@tanstack/react-query";
import { act, render, waitFor } from "@testing-library/react";
import { createElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  addNotificationToCache,
  notificationListKey,
  useNotificationRealtime,
  type NotificationPage,
} from "@/features/notifications/notification-realtime";

const notification = {
  id: "notice-1",
  title: "Security update",
  body: "A new session was created.",
  read: false,
  createdAt: "2026-09-14T10:00:00.000Z",
};

describe("notification realtime cache", () => {
  it("adds a new event once and preserves duplicate-event identity", () => {
    const first = addNotificationToCache(undefined, notification);
    expect(first.pages[0]?.items).toEqual([notification]);

    const duplicate = addNotificationToCache(first, notification);
    expect(duplicate).toBe(first);

    const second = addNotificationToCache(first, { ...notification, id: "notice-2" });
    expect(second.pages[0]?.items.map((item) => item.id)).toEqual(["notice-2", "notice-1"]);
    expect(second.pages[0]?.total).toBe(2);
  });

  it("writes one SSE event to the shared query cache and ignores a repeated event ID", async () => {
    class MockEventSource {
      static instances: MockEventSource[] = [];
      onopen: (() => void) | null = null;
      onmessage: ((event: MessageEvent<string>) => void) | null = null;
      onerror: (() => void) | null = null;

      constructor() {
        MockEventSource.instances.push(this);
      }

      addEventListener() {}
      close() {}
    }

    function RealtimeHarness() {
      useNotificationRealtime();
      return null;
    }

    vi.stubGlobal("EventSource", MockEventSource);
    const client = new QueryClient();
    const view = render(
      createElement(QueryClientProvider, { client }, createElement(RealtimeHarness)),
    );
    await waitFor(() => expect(MockEventSource.instances).toHaveLength(1));

    const source = MockEventSource.instances[0]!;
    const event = { data: JSON.stringify(notification), lastEventId: notification.id };
    act(() => {
      source.onmessage?.(event as MessageEvent<string>);
      source.onmessage?.(event as MessageEvent<string>);
    });

    const cached = client.getQueryData<InfiniteData<NotificationPage, number>>(notificationListKey);
    expect(cached?.pages[0]?.items).toEqual([notification]);
    expect(cached?.pages[0]?.total).toBe(1);

    view.unmount();
    client.clear();
  });
});

afterEach(() => vi.unstubAllGlobals());
