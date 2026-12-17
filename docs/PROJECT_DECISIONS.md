# Project Decisions

The confirmed product decisions are maintained with the server contract in
[`../../server/docs/PROJECT_DECISIONS.md`](../../server/docs/PROJECT_DECISIONS.md).

## Status

Confirmed by: product owner
Confirmed on: 2026-12-13
Open blockers: production domain, support contact, operator identity, and jurisdiction

## Frontend summary

- Asianature is a Vietnamese, mobile-first public catalog of legal previews featuring consenting adults.
- The visual direction is white, typographic, spacious, and deliberately free of gradients, decorative borders, dark mode, and ornamental motion.
- Anonymous visitors confirm they are at least 18 and accept the safety rules before browsing.
- Public routes provide catalog search/filter/pagination, resource details, contact, terms, privacy, and safety information.
- The admin application manages resources, private GCS-backed media, contact messages, notifications, and publication attestations.
- The frontend never constructs GCS URLs, sends email, authorizes admin work, or implements business rules; all such behavior remains on the NestJS server.
- Payments, pricing, user signup, OAuth, organizations, PWA installation/offline behavior, Web Push, analytics, and the generic SaaS marketing surface are disabled.

## Deferred decisions

- Production domain and public support/contact values.
- Operator legal identity, controlling jurisdiction, retention schedule, and counsel-approved legal copy.
- Final brand assets; the launch wordmark is text-only.
