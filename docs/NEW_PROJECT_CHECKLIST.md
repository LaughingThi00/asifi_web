# New Project Checklist

## Mandatory gate

Read this file before generating product-specific code. First inspect existing repository docs and do not ask questions already answered there.

Then present the concise decision matrix below to the user. Record confirmed answers in `docs/PROJECT_DECISIONS.md`. Only after that file exists and the user has confirmed the decisions may an agent rename, restructure, brand, enable providers, remove base features, or generate product pages.

If a decision is intentionally deferred, record `Deferred`, its owner, and what work it blocks. Do not silently choose a consequential product, legal, payment, auth, or security policy.

## Decision matrix

| Area          | Decisions to confirm                                                                                          | Answer |
| ------------- | ------------------------------------------------------------------------------------------------------------- | ------ |
| Project       | Product name; domain; target users; B2C or B2B; primary country; primary currency                             | TBD    |
| UI            | Brand and design direction; dense or spacious; mobile-first priority; bottom navigation; light, dark, or both | TBD    |
| Language      | One language or multilingual; default locale; locale-prefixed URLs                                            | TBD    |
| Auth          | Email and password; Google; Facebook; Apple; passkeys; 2FA; mandatory email verification; anonymous use       | TBD    |
| Organizations | Workspaces; invitations; organization roles; organization billing                                             | TBD    |
| Payments      | None, Pay2S, Paddle, or both; subscriptions; one-time purchases; credits; action pricing; trials              | TBD    |
| Media         | Image; video; public or private access; upload size limits; replacement and deletion behavior                 | TBD    |
| PWA           | Installable app; safe offline scope; push notifications                                                       | TBD    |
| Marketing     | Landing; pricing; FAQ; blog; changelog; contact                                                               | TBD    |
| Admin         | Required modules; moderation; reports; action pricing; plan editing; analytics                                | TBD    |
| Analytics     | Google Analytics; Sentry; product analytics provider; consent model                                           | TBD    |
| SEO           | Public SEO; Search Console; sitemap; structured data; excluded route families                                 | TBD    |
| Legal         | Terms; Privacy Policy; cookie consent; age restrictions; terms acceptance logging                             | TBD    |
| Features      | Base features to disable or remove; missing product-specific modules                                          | TBD    |

## Clarifications that follow from enabled features

Ask these only when the related feature is selected and the answer is not already documented:

- auth session and CSRF endpoints supplied by `server`
- OAuth providers, callback origins, and account-linking behavior
- Paddle sandbox and production accounts, catalog ownership, and billing portal behavior
- Pay2S expiry, polling, QR, and reconciliation contract
- entitlement keys, quota units, action keys, and display currency
- media MIME allowlist, limits, private delivery path, video Range behavior, and retention
- organization selection, invite expiry, roles, and tenant URL model
- locale negotiation, translation ownership, and fallback locale
- admin modules, high-risk actions, audit fields, and reauthentication policy
- analytics event owner, retention, redaction, and consent categories
- legal operator identity, jurisdiction, support contacts, age limits, and acceptance evidence
- deployment platform, web/server origins, region, CSP providers, and rollback owner

Do not ask for provider secrets in chat or commit them to files. Ask the user to configure them in the selected secret manager.

## SHARED UI

Use the established defaults unless the answer changes product behavior. Confirm only what is needed:

- Does the project need searchable selects?
- Does the project need multi-select?
- Does the project need user-created options?
- Are there very large async option datasets?
- Is special mobile selection UX required?
- Are project-specific toast variants required?

## NOTIFICATIONS

- Are in-app notifications required?
- Are realtime notifications required?
- Is Web Push required?
- Are email notifications required?
- Which event types exist?
- Which channels apply to each event?
- Which security notifications are mandatory?
- Are marketing notifications allowed?
- Is a preferences UI required?
- Is badge count required?
- What is the notification retention policy?
- Are quiet hours or digest delivery planned?

## WEB PUSH

- Is Web Push required?
- Is VAPID configured on the server?
- Has the notification icon been supplied and reviewed?
- What is the sensitive lock-screen content policy?
- Is the iOS installed-PWA experience required?

## BRANDING

- What are the product name and short name?
- What is the canonical domain?
- Have the logo, dark logo, and mark/icon been supplied?
- Have the favicon and Apple touch icon been supplied?
- Have the PWA icons and maskable icon been supplied?
- Has the notification icon been supplied?
- Has the default OG image been supplied?
- What are the theme colors?
- What is the support email?
- What are the official social URLs?

## SEO

- Is public SEO required, and which routes are indexable?
- Is there dynamic public content?
- What is the canonical strategy?
- Is a sitemap required?
- Which JSON-LD types are justified by visible content?
- Is Google Search Console required?
- Is a dynamic OG image required?
- Are old-slug redirects required?
- Which routes must always be noindex?

## `docs/PROJECT_DECISIONS.md` minimum structure

Create the file with this structure after answers are confirmed:

```markdown
# Project Decisions

## Status

Confirmed by: <name or role>
Confirmed on: <date>
Open blockers: <none or list>

## Project

...

## UI and voice

...

## Language and routing

...

## Auth and organizations

...

## Payments and entitlements

...

## Media and PWA

...

## Marketing, SEO, analytics, and legal

...

## Admin and product features

...

## Deployment and external setup

...

## Disabled base features

...

## Deferred decisions

...
```

Use concrete values, not conversational transcripts. Link any server contract or legal source used. State disabled features explicitly so future agents do not restore them casually.

## Implementation approval check

Before product work begins, verify:

- `docs/PROJECT_DECISIONS.md` exists and reflects the latest confirmed matrix
- visual direction and voice are specific enough to avoid generic UI
- enabled browser providers have public config names but no committed secrets
- server endpoints or contract work are identified
- disabled features and routes are clear
- legal and consent decisions have an owner
- expected critical E2E flows are listed

If any missing answer would materially change architecture, data exposure, billing, legal obligations, or identity, stop and obtain that decision. Small reversible UI details may follow the established design system.
