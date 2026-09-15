import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { NotificationCenter } from "@/features/notifications/notification-center";

const api = vi.hoisted(() => ({ get: vi.fn(), patch: vi.fn() }));

vi.mock("@/lib/api/client", () => ({
  getBrowserApiClient: () => ({ GET: api.get, PATCH: api.patch }),
}));

vi.mock("@/features/notifications/notification-realtime", () => ({
  notificationListKey: ["notifications", "list"],
  useNotificationBadge: vi.fn(),
}));

vi.mock("@/features/notifications/web-push-control", () => ({
  WebPushControl: () => null,
}));

function apiResult(data: unknown) {
  return { data, response: new Response(null, { status: 200 }) };
}

function Providers({ children }: { children: ReactNode }) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

const items = [
  {
    id: "one",
    title: "First notice",
    body: "First body",
    read: false,
    createdAt: "2026-09-14T10:00:00.000Z",
  },
  {
    id: "two",
    title: "Second notice",
    body: "Second body",
    read: false,
    createdAt: "2026-09-14T11:00:00.000Z",
  },
];

describe("NotificationCenter", () => {
  beforeEach(() => {
    api.get.mockReset();
    api.patch.mockReset();
    api.get.mockResolvedValue(apiResult({ items, page: 1, total: 2 }));
    api.patch.mockImplementation((_path, request) => {
      const id = request.params.path.notificationId as string;
      return Promise.resolve(apiResult({ ...items.find((item) => item.id === id), read: true }));
    });
  });

  it("renders unread notifications and marks one read", async () => {
    const user = userEvent.setup();
    render(<NotificationCenter />, { wrapper: Providers });

    expect(await screen.findByText("First notice")).toBeVisible();
    expect(screen.getByLabelText("2 unread notifications")).toBeVisible();
    await user.click(screen.getAllByRole("button", { name: "Mark read" })[0]!);

    await waitFor(() => expect(screen.getByLabelText("1 unread notifications")).toBeVisible());
    expect(api.patch).toHaveBeenCalledWith("/notifications/{notificationId}", {
      params: { path: { notificationId: "one" } },
      body: { read: true },
    });
  });

  it("marks all unread notifications read", async () => {
    const user = userEvent.setup();
    render(<NotificationCenter />, { wrapper: Providers });
    await screen.findByText("Second notice");
    await user.click(screen.getByRole("button", { name: "Mark all read" }));

    await waitFor(() => expect(screen.getByLabelText("0 unread notifications")).toBeVisible());
    expect(api.patch).toHaveBeenCalledTimes(2);
  });
});
