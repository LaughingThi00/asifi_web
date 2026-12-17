import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, it, vi } from "vitest";
import { CheckoutWorkspace } from "@/features/payments/components/checkout-workspace";

const paymentApi = vi.hoisted(() => ({
  createBillingPortal: vi.fn(),
  createCheckout: vi.fn(),
  getPayment: vi.fn(),
  listPlans: vi.fn(),
}));

vi.mock("@/features/payments/api", () => paymentApi);
vi.mock("@/config/features", async (importOriginal) => {
  const { featureConfig } = await importOriginal<typeof import("@/config/features")>();
  return { featureConfig: { ...featureConfig, payments: { ...featureConfig.payments, pay2s: true } } };
});

beforeEach(() => {
  paymentApi.createBillingPortal.mockReset();
  paymentApi.createCheckout.mockReset();
  paymentApi.getPayment.mockReset();
  paymentApi.listPlans.mockReset();
});

it("renders a Pay2S checkout as pending until the server confirms payment", async () => {
  paymentApi.listPlans.mockResolvedValue([
    {
      id: "pro-monthly",
      name: "Pro",
      kind: "subscription",
      currency: "USD",
      displayPrice: "$12 / month",
      billingInterval: "month",
      features: ["Private media"],
      available: true,
      provider: "pay2s",
    },
  ]);
  paymentApi.createCheckout.mockResolvedValue({
    provider: "pay2s",
    paymentId: "payment-1",
    qrPayload: "PAY2S-QR-PAYLOAD",
    transferCode: "TEST-TRANSFER",
    amount: 12,
    currency: "USD",
    expiresAt: "2030-01-01T00:00:00.000Z",
    status: "pending",
  });
  paymentApi.getPayment.mockResolvedValue({
    id: "payment-1",
    provider: "pay2s",
    status: "pending",
    updatedAt: "2026-09-14T00:00:00.000Z",
  });

  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  const user = userEvent.setup();
  render(
    <QueryClientProvider client={client}>
      <CheckoutWorkspace />
    </QueryClientProvider>,
  );

  const checkoutButton = await screen.findByRole("button", { name: "Pay with Pay2S" });
  await waitFor(() => expect(checkoutButton).toBeEnabled());
  await user.click(checkoutButton);

  expect(await screen.findByRole("heading", { name: "Bank transfer" })).toBeVisible();
  expect(screen.getByText("Pending")).toBeVisible();
  expect(screen.getByText("TEST-TRANSFER")).toBeVisible();
  expect(await screen.findByText("pay2s / pending")).toBeVisible();
  expect(paymentApi.createCheckout).toHaveBeenCalledWith("pro-monthly", "pay2s");
  expect(paymentApi.getPayment).toHaveBeenCalledWith("payment-1");

  client.clear();
});
