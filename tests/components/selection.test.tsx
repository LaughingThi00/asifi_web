import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { Selection, type SelectionOption } from "@/components/ui/selection";

const options: SelectionOption[] = [
  { value: "alpha", label: "Alpha" },
  { value: "beta", label: "Beta", description: "Second option" },
  { value: "locked", label: "Locked", disabled: true },
];

function SingleHarness({ searchable = false }: { searchable?: boolean }) {
  const [value, setValue] = useState<string | null>(null);
  return (
    <Selection
      label="Project"
      value={value}
      onChange={setValue}
      options={options}
      isSearchable={searchable}
      isClearable
    />
  );
}

function AsyncSearchHarness({ onSearch }: { onSearch: (query: string) => void }) {
  const [value, setValue] = useState<string | null>(null);
  return (
    <Selection
      label="Remote project"
      value={value}
      onChange={setValue}
      options={[]}
      isSearchable
      onSearch={onSearch}
      searchDebounceMs={10}
    />
  );
}

function MultipleHarness({ onCreate }: { onCreate: (query: string) => Promise<SelectionOption> }) {
  const [value, setValue] = useState<string[]>(["alpha"]);
  const [items, setItems] = useState(options);
  return (
    <Selection
      label="Categories"
      value={value}
      onChange={setValue}
      options={items}
      isMultiple
      isSearchable
      isAddable
      isClearable
      maxSelectedCount={3}
      onCreateOption={async (query) => {
        const created = await onCreate(query);
        setItems((current) => [...current, created]);
        return created;
      }}
    />
  );
}

describe("Selection", () => {
  it("selects with the keyboard, ignores disabled options, and clears", async () => {
    const user = userEvent.setup();
    render(<SingleHarness />);
    const input = screen.getByRole("combobox", { name: "Project" });

    await user.click(input);
    await user.keyboard("{ArrowDown}{Enter}");
    expect(input).toHaveValue("Alpha");

    await user.click(screen.getByRole("button", { name: "Clear selection" }));
    expect(input).toHaveValue("");
    await user.click(screen.getByRole("button", { name: "Open Project" }));
    await user.click(screen.getByText("Locked"));
    expect(input).toHaveValue("");
  });

  it("filters searchable options and exposes loading state", async () => {
    const user = userEvent.setup();
    const { rerender } = render(<SingleHarness searchable />);
    const input = screen.getByRole("combobox", { name: "Project" });
    await user.type(input, "bet");
    expect(screen.getByText("Beta")).toBeVisible();
    expect(screen.queryByText("Alpha")).not.toBeInTheDocument();

    rerender(
      <Selection label="Project" value={null} onChange={() => undefined} isSearchable isLoading />,
    );
    await user.click(screen.getByRole("combobox", { name: "Project" }));
    expect(screen.getByText("Loading options…")).toHaveAttribute("role", "status");
  });

  it("debounces async search without owning server fetching", async () => {
    const onSearch = vi.fn();
    const user = userEvent.setup();
    render(<AsyncSearchHarness onSearch={onSearch} />);
    await user.type(screen.getByRole("combobox", { name: "Remote project" }), "team");
    await vi.waitFor(() => expect(onSearch).toHaveBeenLastCalledWith("team"));
  });

  it("supports multiple values, keyboard removal, and explicit creation", async () => {
    const onCreate = vi.fn(async (query: string) => ({ value: query.toLowerCase(), label: query }));
    const user = userEvent.setup();
    render(<MultipleHarness onCreate={onCreate} />);
    const input = screen.getByRole("combobox", { name: "Categories" });

    await user.type(input, "Beta");
    await user.click(screen.getByText("Beta"));
    expect(screen.getByText("2 of 3 selected")).toBeVisible();
    await user.type(input, "Gamma");
    await user.click(screen.getByRole("button", { name: "Add “Gamma”" }));
    expect(onCreate).toHaveBeenCalledWith("Gamma");
    expect(await screen.findByText("3 of 3 selected")).toBeVisible();

    await user.click(screen.getByRole("button", { name: "Remove Alpha" }));
    expect(screen.getByText("2 of 3 selected")).toBeVisible();
  });
});
