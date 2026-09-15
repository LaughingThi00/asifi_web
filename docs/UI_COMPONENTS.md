# Shared UI Components

Shared primitives centralize behavior and accessibility. Product features still own their copy, density, and business-specific composition. Import components directly from `src/components/ui`; do not add a barrel file.

## Buttons

- `Button` is the default action control. Use `pending` plus a contextual `pendingLabel` such as `Saving…`; pending disables repeat submission and exposes `aria-busy`.
- `IconButton` requires an accessible `aria-label`. Do not use an unlabeled icon as the only action cue.
- Do not use a button for navigation; use `Button asChild` with a Next.js `Link`.

## Toast

`ToastProvider` is mounted once in `AppProviders`. Call `toast.success`, `toast.error`, `toast.warning`, or `toast.info`. Stable `id` values update/deduplicate an operation. `toast.promise` may represent a short async operation. Error toasts are assertive; ordinary status toasts are polite. Toasts stack at the top on mobile so they do not cover bottom navigation or the keyboard.

Use toast for transient feedback, not as the only record of a persistent/critical error. Field errors stay inline. Complex explanations belong in a dialog, drawer, inline state, or page. Do not install another toast system.

## Selection

`Selection<T>` is the one select/combobox primitive. It supports controlled single or multiple values, local search, debounced `onSearch`, explicit `onCreateOption`, clear, loading, grouped options, custom rendering, disabled options, hidden form values, selected-token removal, and compact overflow counts. Data fetching stays in feature code.

Use `mobilePresentation="sheet"` for long searchable lists. Do not create `SimpleSelect`, `UserSelect`, or another combobox library; create a thin feature wrapper only when business-specific data mapping is recurring. Creation never writes a record implicitly—the feature callback owns that mutation and duplicate policy.

## Dialog, Drawer, and Confirmation

- `Dialog` is for focused decisions and compact forms.
- `Drawer` is for longer mobile-friendly progressive disclosure; it is a bottom sheet on small screens and trailing panel on larger screens.
- `ConfirmationDialog` is for destructive or high-impact actions with a concise consequence, cancel, confirm, and pending state. Do not confirm trivial reversible actions.

All use Radix focus management, Escape handling, and accessible title/description relationships.

## Tooltip

Use `Tooltip` for short supplemental labels, never essential instructions. The trigger must remain understandable without hover and work from keyboard focus.

## Async states

Use `LoadingState`, `EmptyState`, and `ErrorState` for consistent compact or section-level feedback. Keep copy factual. Use compact mode inside a field/list and the default layout for an otherwise empty section. Do not replace form validation with a page state or create decorative generic “AI” illustrations.
