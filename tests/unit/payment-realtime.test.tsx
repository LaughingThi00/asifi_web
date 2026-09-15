import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, render, screen, waitFor } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { useAuthoritativePayment } from "@/features/payments/use-authoritative-payment";

const paymentApi = vi.hoisted(() => ({ getPayment: vi.fn() }));
const realtime = vi.hoisted(() => ({
  listeners: new Map<string, (value?: unknown) => void>(),
  connect: vi.fn(),
  disconnect: vi.fn(),
}));

vi.mock("@/features/payments/api", () => paymentApi);
vi.mock("socket.io-client", () => ({
  io: (...args: unknown[]) => {
    realtime.connect(...args);
    return {
      on(event: string, listener: (value?: unknown) => void) {
        realtime.listeners.set(event, listener);
      },
      disconnect: realtime.disconnect,
    };
  },
}));

afterEach(() => {
  vi.unstubAllGlobals();
  realtime.listeners.clear();
  realtime.connect.mockReset();
  realtime.disconnect.mockReset();
  paymentApi.getPayment.mockReset();
});

it("treats a matching payment socket event as a REST invalidation hint", async () => {
  vi.stubGlobal("WebSocket", class WebSocketStub {});
  paymentApi.getPayment
    .mockResolvedValueOnce({
      id: "payment-1",
      provider: "pay2s",
      status: "pending",
      updatedAt: "2026-09-15T00:00:00.000Z",
    })
    .mockResolvedValue({
      id: "payment-1",
      provider: "pay2s",
      status: "succeeded",
      updatedAt: "2026-09-15T00:01:00.000Z",
    });

  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={client}>
      <PaymentProbe paymentId="payment-1" />
    </QueryClientProvider>,
  );

  expect(await screen.findByText("pending")).toBeVisible();
  await waitFor(() => expect(realtime.connect).toHaveBeenCalled());
  expect(realtime.connect).toHaveBeenLastCalledWith(
    "http://127.0.0.1:4000/payments",
    expect.objectContaining({ withCredentials: true, transports: ["websocket"] }),
  );

  const readsBeforeEvent = paymentApi.getPayment.mock.calls.length;
  act(() => {
    realtime.listeners.get("payment.status.changed")?.({
      paymentId: "another-payment",
      status: "succeeded",
    });
  });
  expect(paymentApi.getPayment).toHaveBeenCalledTimes(readsBeforeEvent);

  act(() => {
    realtime.listeners.get("payment.status.changed")?.({
      paymentId: "payment-1",
      status: "succeeded",
    });
  });

  expect(await screen.findByText("succeeded")).toBeVisible();
  expect(paymentApi.getPayment.mock.calls.length).toBeGreaterThan(readsBeforeEvent);
  await waitFor(() => expect(realtime.disconnect).toHaveBeenCalled());
  client.clear();
});

function PaymentProbe({ paymentId }: { paymentId: string }) {
  const { payment } = useAuthoritativePayment(paymentId);
  return <span>{payment.data?.status ?? "loading"}</span>;
}
