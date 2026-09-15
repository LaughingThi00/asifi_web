"use client";

import { useCombobox, useMultipleSelection } from "downshift";
import { Check, ChevronDown, LoaderCircle, Search, X } from "lucide-react";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { IconButton } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";

type SelectionValue = string | number;

export type SelectionOption<T extends SelectionValue = string> = {
  value: T;
  label: string;
  description?: string;
  icon?: ReactNode;
  disabled?: boolean;
};

export type SelectionGroup<T extends SelectionValue = string> = {
  label: string;
  options: readonly SelectionOption<T>[];
};

type SelectionCommonProps<T extends SelectionValue> = {
  label: string;
  options?: readonly SelectionOption<T>[];
  groups?: readonly SelectionGroup<T>[];
  placeholder?: string;
  name?: string;
  isSearchable?: boolean;
  isAddable?: boolean;
  isClearable?: boolean;
  isLoading?: boolean;
  isCreating?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  emptyMessage?: string;
  searchDebounceMs?: number;
  maxSelectedCount?: number;
  maxVisibleValues?: number;
  mobilePresentation?: "popover" | "sheet";
  onSearch?: (query: string) => void;
  onCreateOption?: (
    query: string,
  ) => Promise<SelectionOption<T> | void> | SelectionOption<T> | void;
  renderOption?: (option: SelectionOption<T>, selected: boolean) => ReactNode;
  renderValue?: (option: SelectionOption<T>) => ReactNode;
};

type SingleSelectionProps<T extends SelectionValue> = SelectionCommonProps<T> & {
  isMultiple?: false;
  value: T | null;
  onChange: (value: T | null) => void;
};

type MultipleSelectionProps<T extends SelectionValue> = SelectionCommonProps<T> & {
  isMultiple: true;
  value: readonly T[];
  onChange: (value: T[]) => void;
};

export type SelectionProps<T extends SelectionValue = string> =
  SingleSelectionProps<T> | MultipleSelectionProps<T>;

export function Selection<T extends SelectionValue>(props: SelectionProps<T>) {
  const {
    label,
    options = [],
    groups = [],
    placeholder = "Select…",
    name,
    isSearchable = false,
    isAddable = false,
    isClearable = false,
    isLoading = false,
    isCreating: controlledCreating = false,
    disabled = false,
    readOnly = false,
    emptyMessage = "No options found.",
    searchDebounceMs = 250,
    maxSelectedCount,
    maxVisibleValues = 3,
    mobilePresentation = "popover",
    onSearch,
    onCreateOption,
    renderOption,
    renderValue,
  } = props;
  const [query, setQuery] = useState("");
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);
  const allOptions = useMemo(
    () => [...options, ...groups.flatMap((group) => group.options)],
    [groups, options],
  );
  const selectedValues = props.isMultiple ? props.value : props.value === null ? [] : [props.value];
  const selectedOptions = allOptions.filter((option) =>
    selectedValues.some((value) => Object.is(value, option.value)),
  );
  const normalizedQuery = query.trim().toLocaleLowerCase();
  const visibleOptions = useMemo(() => {
    if (!isSearchable || onSearch || !normalizedQuery) return allOptions;
    return allOptions.filter((option) =>
      `${option.label} ${option.description ?? ""}`.toLocaleLowerCase().includes(normalizedQuery),
    );
  }, [allOptions, isSearchable, normalizedQuery, onSearch]);
  const canCreate =
    isAddable &&
    Boolean(normalizedQuery) &&
    !allOptions.some((option) => option.label.trim().toLocaleLowerCase() === normalizedQuery);

  useEffect(() => {
    if (!isSearchable || !onSearch) return;
    const timer = window.setTimeout(() => onSearch(query.trim()), searchDebounceMs);
    return () => window.clearTimeout(timer);
  }, [isSearchable, onSearch, query, searchDebounceMs]);

  const multipleSelection = useMultipleSelection({
    selectedItems: selectedOptions,
    onSelectedItemsChange: ({ selectedItems }) => {
      if (!props.isMultiple || !selectedItems) return;
      props.onChange(selectedItems.map((item) => item.value));
    },
  });

  const combobox = useCombobox({
    items: visibleOptions,
    itemToString: (item) => item?.label ?? "",
    selectedItem: props.isMultiple ? null : (selectedOptions[0] ?? null),
    inputValue: props.isMultiple || isSearchable ? query : (selectedOptions[0]?.label ?? ""),
    isItemDisabled: (item) => item.disabled === true,
    onInputValueChange: ({ inputValue }) => {
      if (isSearchable) setQuery(inputValue ?? "");
    },
    onSelectedItemChange: ({ selectedItem }) => {
      if (!selectedItem || selectedItem.disabled) return;
      if (props.isMultiple) {
        const alreadySelected = props.value.some((value) => Object.is(value, selectedItem.value));
        if (!alreadySelected && (!maxSelectedCount || props.value.length < maxSelectedCount)) {
          props.onChange([...props.value, selectedItem.value]);
        }
        setQuery("");
        window.requestAnimationFrame(() => combobox.openMenu());
      } else {
        props.onChange(selectedItem.value);
        setQuery("");
      }
    },
  });

  async function createOption() {
    const value = query.trim();
    if (!canCreate || !onCreateOption) return;
    setCreateError(null);
    setCreating(true);
    try {
      const created = await onCreateOption(value);
      if (created) {
        if (props.isMultiple) {
          if (!maxSelectedCount || props.value.length < maxSelectedCount) {
            props.onChange([...props.value, created.value]);
          }
        } else {
          props.onChange(created.value);
        }
      }
      setQuery("");
      combobox.closeMenu();
    } catch (error) {
      setCreateError(error instanceof Error ? error.message : "The option could not be created.");
    } finally {
      setCreating(false);
    }
  }

  function clear() {
    if (props.isMultiple) props.onChange([]);
    else props.onChange(null);
    setQuery("");
  }

  if (readOnly) {
    return (
      <div>
        <span className="text-muted block text-sm font-medium">{label}</span>
        <div className="mt-2 flex min-h-11 flex-wrap items-center gap-2">
          {selectedOptions.length ? (
            selectedOptions.map((option) => (
              <span key={String(option.value)} className="bg-subtle rounded-md px-2 py-1 text-sm">
                {renderValue ? renderValue(option) : option.label}
              </span>
            ))
          ) : (
            <span className="text-muted text-sm">{placeholder}</span>
          )}
        </div>
      </div>
    );
  }

  const visibleSelected = selectedOptions.slice(0, maxVisibleValues);
  const hiddenSelectedCount = Math.max(0, selectedOptions.length - visibleSelected.length);
  const inputProps = combobox.getInputProps(
    props.isMultiple
      ? multipleSelection.getDropdownProps({ preventKeyAction: combobox.isOpen })
      : {},
  );

  return (
    <div className="relative">
      <label {...combobox.getLabelProps()} className="text-ink mb-2 block text-sm font-medium">
        {label}
      </label>
      <div
        className={cn(
          "border-line-strong bg-surface focus-within:border-focus focus-within:ring-focus/20 flex min-h-11 items-center gap-1 rounded-md border px-2 focus-within:ring-2",
          disabled && "opacity-50",
        )}
      >
        {props.isMultiple
          ? visibleSelected.map((option, index) => (
              <span
                key={String(option.value)}
                {...multipleSelection.getSelectedItemProps({ selectedItem: option, index })}
                className="bg-subtle flex max-w-36 items-center gap-1 rounded-sm px-2 py-1 text-xs"
              >
                <span className="truncate">{renderValue ? renderValue(option) : option.label}</span>
                <button
                  type="button"
                  className="hover:text-danger shrink-0"
                  aria-label={`Remove ${option.label}`}
                  onClick={(event) => {
                    event.stopPropagation();
                    multipleSelection.removeSelectedItem(option);
                  }}
                >
                  <X className="size-3.5" aria-hidden="true" />
                </button>
              </span>
            ))
          : null}
        {props.isMultiple && hiddenSelectedCount ? (
          <span className="text-muted shrink-0 text-xs">+{hiddenSelectedCount}</span>
        ) : null}
        {isSearchable ? <Search className="text-faint size-4 shrink-0" aria-hidden="true" /> : null}
        <input
          {...inputProps}
          placeholder={selectedOptions.length ? undefined : placeholder}
          readOnly={!isSearchable}
          disabled={disabled}
          className="text-ink placeholder:text-faint min-w-12 flex-1 bg-transparent px-1 py-2 text-sm outline-none"
          onClick={() => {
            if (!disabled) combobox.openMenu();
          }}
        />
        {isLoading || creating || controlledCreating ? (
          <LoaderCircle
            className="text-muted size-4 motion-safe:animate-spin"
            aria-label="Loading options"
          />
        ) : null}
        {isClearable && selectedOptions.length ? (
          <IconButton
            type="button"
            variant="quiet"
            className="size-9 min-h-9"
            aria-label="Clear selection"
            onClick={clear}
            disabled={disabled}
          >
            <X aria-hidden="true" />
          </IconButton>
        ) : null}
        <button
          type="button"
          {...combobox.getToggleButtonProps({ disabled })}
          className="text-muted hover:text-ink inline-flex size-9 shrink-0 items-center justify-center rounded-md"
          aria-label={`${combobox.isOpen ? "Close" : "Open"} ${label}`}
        >
          <ChevronDown
            className={cn("size-4 transition-transform", combobox.isOpen && "rotate-180")}
            aria-hidden="true"
          />
        </button>
      </div>
      {name
        ? selectedValues.map((value) => (
            <input key={String(value)} type="hidden" name={name} value={value} />
          ))
        : null}

      <ul
        {...combobox.getMenuProps()}
        className={cn(
          "bg-raised border-line z-50 max-h-72 overflow-y-auto rounded-lg border p-1 shadow-[var(--shadow-high)] outline-none",
          mobilePresentation === "sheet"
            ? "safe-bottom fixed inset-x-3 bottom-3 sm:absolute sm:inset-x-0 sm:top-[calc(100%+0.5rem)] sm:bottom-auto"
            : "absolute inset-x-0 top-[calc(100%+0.5rem)]",
          !combobox.isOpen && "hidden",
        )}
      >
        {isLoading ? (
          <li className="text-muted flex items-center gap-2 px-3 py-4 text-sm" role="status">
            <LoaderCircle className="size-4 motion-safe:animate-spin" aria-hidden="true" /> Loading
            options…
          </li>
        ) : null}
        {!isLoading && !visibleOptions.length && !canCreate ? (
          <li className="text-muted px-3 py-4 text-sm">{emptyMessage}</li>
        ) : null}
        {!isLoading
          ? visibleOptions.map((option, index) => {
              const group = groups.find((item) => item.options.includes(option));
              const previousGroup = index
                ? groups.find((item) => item.options.includes(visibleOptions[index - 1]!))
                : undefined;
              const selected = selectedValues.some((value) => Object.is(value, option.value));
              return (
                <li key={String(option.value)}>
                  {group && group !== previousGroup ? (
                    <p className="text-faint px-3 pt-3 pb-1 text-xs font-semibold tracking-wide uppercase">
                      {group.label}
                    </p>
                  ) : null}
                  <div
                    {...combobox.getItemProps({ item: option, index })}
                    className={cn(
                      "flex min-h-11 cursor-default items-center gap-3 rounded-md px-3 py-2 text-sm",
                      combobox.highlightedIndex === index && "bg-subtle",
                      option.disabled && "opacity-45",
                    )}
                  >
                    <span className="min-w-0 flex-1">
                      {renderOption ? (
                        renderOption(option, selected)
                      ) : (
                        <>
                          <span className="flex items-center gap-2 font-medium">
                            {option.icon}
                            {option.label}
                          </span>
                          {option.description ? (
                            <span className="text-muted mt-0.5 block text-xs">
                              {option.description}
                            </span>
                          ) : null}
                        </>
                      )}
                    </span>
                    {selected ? (
                      <Check className="text-success size-4" aria-label="Selected" />
                    ) : null}
                  </div>
                </li>
              );
            })
          : null}
        {!isLoading && canCreate ? (
          <li className="border-line mt-1 border-t pt-1">
            <button
              type="button"
              className="hover:bg-subtle flex min-h-11 w-full items-center rounded-md px-3 text-start text-sm font-semibold"
              onClick={() => void createOption()}
              disabled={!onCreateOption || creating || controlledCreating}
            >
              Add “{query.trim()}”
            </button>
          </li>
        ) : null}
      </ul>
      {maxSelectedCount && props.isMultiple ? (
        <p className="text-faint mt-1 text-xs" aria-live="polite">
          {props.value.length} of {maxSelectedCount} selected
        </p>
      ) : null}
      {createError ? (
        <p className="text-danger mt-2 text-sm" role="alert">
          {createError}
        </p>
      ) : null}
    </div>
  );
}
