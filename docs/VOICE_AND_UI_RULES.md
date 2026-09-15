# Product Voice and UI Rules

## Product voice is configured, not inherited

Before writing product copy, record these decisions in `docs/PROJECT_DECISIONS.md`:

- target user and their context
- product category and concrete value
- desired personality in three or fewer traits
- formality and regional language
- terms the product consistently uses
- terms the product avoids
- default locale and translation requirements

The basecode does not impose one universal brand personality.

## Copy rules

Copy must be concise, human, specific, direct, and useful in its current context.

- Use familiar verbs and concrete nouns.
- Prefer short labels.
- State the next action when recovery is possible.
- Use sentence case unless the language convention differs.
- Keep terminology consistent with the server-defined domain.
- Put detailed explanation in contextual help when it is genuinely needed.
- Localize dates, numbers, currencies, plurals, and validation messages.

Avoid:

- fake enthusiasm
- vague promises
- repeating a heading in its supporting text
- explaining an obvious control
- blaming the user
- decorative emojis
- filler such as `Unlock`, `Empower`, `Revolutionize`, `Supercharge`, `Seamless`, or `Transform your` without a specific reason
- a long paragraph inside a button

## Component copy

### Buttons

Use the shortest unambiguous action, such as `Save changes`, `Invite member`, or `Delete account`. Use one primary action per local decision. A complex operation gets a nearby help affordance, not an essay inside the button.

### Errors

An error states what happened and what the person can do next.

| Weak                   | Better                                                                        |
| ---------------------- | ----------------------------------------------------------------------------- |
| `Invalid input`        | `Enter a valid email address.`                                                |
| `Upload failed`        | `The upload stopped. Check your connection and try again.`                    |
| `Unauthorized`         | `Your session expired. Sign in again to continue.`                            |
| `Something went wrong` | `We could not load payments. Retry, or contact support with request ID {id}.` |

Do not expose stack traces, raw provider text, storage keys, or internal error objects.

### Empty states

Name the empty resource, explain why it matters only when unclear, and offer one relevant next step. Do not add an illustration, badge, and multiple actions by default.

### Confirmations

State the actual consequence and identify the affected object. Destructive dialogs use explicit verbs such as `Delete workspace`, not `Continue`. Explain retention, billing, or member impact when applicable.

### Status

Use calm, factual language. Payment `pending` is not `paid`. A queued upload is not `complete`. Pair color with text or another semantic cue.

## Visual direction gate

Before implementing product pages, define:

1. product purpose and primary tasks
2. target users and their level of expertise
3. brand personality and reference qualities
4. expected information density
5. mobile and desktop navigation model
6. light and dark appearance requirements
7. typography, color, spacing, radius, and motion direction

Record the result in `docs/PROJECT_DECISIONS.md`. A future agent must not generate a generic SaaS identity before this gate.

## Token system

Use semantic tokens for:

- color roles, including surface, text, border, accent, status, and focus
- typography family, size, weight, line height, and measure
- spacing rhythm
- radius
- elevation
- motion duration and easing
- breakpoints or container behavior
- z-index layers

Tailwind is the implementation layer. Primitive libraries provide accessible behavior. Neither Tailwind nor a shadcn-style primitive supplies the final visual identity.

Components consume semantic tokens rather than raw one-off values. Add a token only when it represents a reusable decision.

## Avoid generic generated UI

Do not default to:

- purple or blue gradients
- glowing background blobs
- glassmorphism
- excessive shadows or huge radii
- cards nested inside cards
- repeated bento grids
- giant centered hero copy for every product
- random badges and decorative icons
- Sparkles icons as decoration
- empty space filled with verbose text
- five actions where one clear action is enough

Use composition, typography, density, contrast, and motion that follow the actual product. Decorative treatment must have a deliberate role.

## Interaction rules

- Use native elements and expected keyboard behavior.
- Icon-only actions require an accessible name, recognizable icon, and useful tooltip when meaning is not immediate.
- Do not hide required actions behind hover.
- Use compact buttons while maintaining adequate touch targets.
- Show focus-visible states.
- Keep loading layout stable.
- Use optimistic UI only when rollback is safe.
- Respect reduced-motion preferences.
- Motion communicates change or relationship, not decoration.

## Responsive behavior

Mobile is intentionally designed, not merely a collapsed desktop page.

- Respect safe-area insets.
- Keep form controls usable with on-screen keyboards.
- Use responsive dialogs or drawers.
- Keep important actions reachable and sticky only when useful.
- Use bottom navigation when a small set of frequent mobile destinations justifies it.
- Use a sidebar on larger screens when the information architecture benefits from persistent navigation.
- Transform data tables into priority columns, cards, or horizontal regions without hiding critical context.
- Test touch, keyboard, pointer, zoom, and orientation changes.

Desktop is not a stretched mobile layout. Set sensible reading widths and use additional space for comparison, navigation, or density.

## Accessibility baseline

Target WCAG AA behavior:

- semantic landmarks and heading order
- labels and programmatic error association
- keyboard access and correct focus restoration
- accessible dialog, menu, tab, and tooltip primitives
- text and non-text contrast
- screen-reader names and status announcements
- adequate pointer targets
- zoom and text resizing without lost content
- reduced motion

Never replace a native semantic element with a clickable `div` for visual convenience.

## Review checklist

- Does the page reflect the documented product direction?
- Is there one clear primary action per decision?
- Can copy be shorter without losing meaning?
- Do error and empty states provide the next useful action?
- Are destructive consequences explicit?
- Are all controls keyboard and touch usable?
- Is mobile composition intentional?
- Are tokens used consistently?
- Are icons meaningful and accessible?
- Has decorative UI been removed unless it supports the product?
