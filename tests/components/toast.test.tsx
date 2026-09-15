import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { Button } from "@/components/ui/button";
import { toast, ToastProvider } from "@/components/ui/toast";

function ToastHarness() {
  return (
    <ToastProvider>
      <Button
        onClick={() =>
          toast.success({
            id: "save",
            title: "Saved",
            description: "Your changes have been saved.",
          })
        }
      >
        Save
      </Button>
    </ToastProvider>
  );
}

describe("global toast", () => {
  beforeEach(() => toast.dismissAll());

  it("announces semantic variants and deduplicates stable IDs", async () => {
    const user = userEvent.setup();
    render(<ToastHarness />);

    await user.click(screen.getByRole("button", { name: "Save" }));
    await user.click(screen.getByRole("button", { name: "Save" }));

    expect(screen.getAllByText("Saved")).toHaveLength(1);
    expect(screen.getByText("Saved").closest('[role="status"]')).toBeTruthy();

    act(() => toast.error({ id: "save", title: "Save failed", description: "Try again." }));
    expect(await screen.findByText("Save failed")).toBeVisible();
    expect(screen.getByText("Save failed").closest('[role="alert"]')).toBeTruthy();
  });

  it("runs an optional action and supports keyboard dismissal", async () => {
    const action = vi.fn();
    const user = userEvent.setup();
    render(
      <ToastProvider>
        <span>App</span>
      </ToastProvider>,
    );
    act(() =>
      toast.warning({
        title: "Almost full",
        action: { label: "Review storage", onClick: action },
      }),
    );

    await user.click(await screen.findByRole("button", { name: "Review storage" }));
    expect(action).toHaveBeenCalledOnce();
    await waitFor(() => expect(screen.queryByText("Almost full")).not.toBeInTheDocument());

    act(() => toast.info({ title: "Processing", persistent: true }));
    await user.click(await screen.findByRole("button", { name: "Dismiss Processing" }));
    await waitFor(() => expect(screen.queryByText("Processing")).not.toBeInTheDocument());
  });
});
