# Technology Stack

## Locked baseline

The basecode uses stable releases only. Versions below are the compatibility baseline selected on 2026-09-14. The lockfile is the final resolved record.

| Area                  | Package or runtime                               |        Version | Purpose                                                                                                                       |
| --------------------- | ------------------------------------------------ | -------------: | ----------------------------------------------------------------------------------------------------------------------------- |
| Runtime               | Node.js                                          |      24.21 LTS | Production and CI runtime target                                                                                              |
| Package manager       | Yarn                                             |         4.18.0 | Deterministic installs through Corepack                                                                                       |
| Framework             | `next`                                           |         16.3.5 | App Router, Server Components, metadata, and routing                                                                          |
| UI runtime            | `react`, `react-dom`                             |         19.3.0 | Component and rendering runtime                                                                                               |
| Language              | `typescript`                                     |          5.9.3 | Strict static typing, selected for generator and lint compatibility                                                           |
| Styling               | `tailwindcss`                                    |          4.3.3 | Token-driven utility implementation                                                                                           |
| Styling integration   | `@tailwindcss/postcss`                           |          4.3.3 | Tailwind PostCSS integration                                                                                                  |
| Runtime validation    | `zod`                                            |          4.6.4 | Environment and frontend input validation; 4.6.5 was still inside Yarn's supply-chain quarantine window during implementation |
| API transport         | `openapi-fetch`                                  |         0.17.0 | Small typed Fetch client                                                                                                      |
| API generation        | `openapi-typescript`                             |         7.13.0 | OpenAPI to TypeScript contract generation                                                                                     |
| Client server-state   | `@tanstack/react-query`                          |        5.102.8 | Interactive queries, mutations, polling, and invalidation                                                                     |
| Localization          | `next-intl`                                      |         4.14.4 | App Router compatible messages and locale formatting                                                                          |
| Forms                 | `react-hook-form`                                |         7.88.0 | Accessible form state with limited rerenders                                                                                  |
| Form validation       | `@hookform/resolvers`                            |          5.9.1 | Zod integration for forms                                                                                                     |
| Dialog primitive      | `@radix-ui/react-dialog`                         |         1.1.23 | Accessible modal behavior                                                                                                     |
| Menu primitive        | `@radix-ui/react-dropdown-menu`                  |         2.1.24 | Accessible action menus                                                                                                       |
| Tooltip primitive     | `@radix-ui/react-tooltip`                        |         1.2.16 | Supplemental labels for compact controls                                                                                      |
| Composition primitive | `@radix-ui/react-slot`                           |          1.3.3 | Polymorphic component composition                                                                                             |
| Variant utility       | `class-variance-authority`                       |          0.7.1 | Typed component variants                                                                                                      |
| Class utilities       | `clsx`, `tailwind-merge`                         |   2.1.1, 3.7.0 | Conditional and conflict-safe utility classes                                                                                 |
| Icons                 | `lucide-react`                                   |         1.45.0 | Consistent, tree-shakeable icon set                                                                                           |
| Paddle browser SDK    | `@paddle/paddle-js`                              |          1.6.5 | Typed Paddle.js loader and checkout boundary                                                                                  |
| Unit tests            | `vitest`                                         |          5.0.0 | Unit and component test runner                                                                                                |
| DOM tests             | `jsdom`                                          |         30.0.1 | Browser-like unit-test environment                                                                                            |
| Component tests       | `@testing-library/react`, `@testing-library/dom` | 16.3.3, 10.4.1 | Behavior-first DOM testing; 10.4.2 was still inside Yarn's supply-chain quarantine window during implementation               |
| Test assertions       | `@testing-library/jest-dom`                      |          7.0.1 | Accessible DOM assertions                                                                                                     |
| Test interaction      | `@testing-library/user-event`                    |         14.6.7 | User-oriented component interactions                                                                                          |
| Browser tests         | `@playwright/test`, `playwright-core`            |         1.63.0 | Critical end-to-end flows and the peer used by accessibility checks                                                           |
| Accessibility tests   | `@axe-core/playwright`                           |         4.13.0 | Automated browser accessibility checks                                                                                        |
| Lint                  | `eslint`, `eslint-config-next`                   | 9.39.5, 16.3.5 | Framework and correctness checks; ESLint 9 is the latest version accepted by every bundled Next lint plugin                   |
| Test bundler          | `vite`                                           |          8.3.0 | Explicit Vitest peer dependency                                                                                               |
| Formatting            | `prettier`                                       |          3.9.6 | Deterministic source formatting                                                                                               |
| Tailwind formatting   | `prettier-plugin-tailwindcss`                    |          0.8.1 | Stable utility ordering                                                                                                       |
| Error monitoring      | `@sentry/nextjs`                                 |        10.74.0 | Optional errors and performance monitoring                                                                                    |
| Image build support   | `sharp`                                          |         0.35.4 | Production image processing where safe                                                                                        |

`package.json` contains exact declarations and `yarn.lock` contains the complete transitive resolution. Update this table when a listed baseline changes.

## Package policy

- `packageManager` is set to `yarn@4.18.0`.
- `.yarnrc.yml` uses `nodeLinker: node-modules` for broad Next.js and tooling compatibility.
- Corepack is enabled before installation.
- CI uses immutable installs.
- Keep one package manager and one lockfile. Do not add npm or pnpm lockfiles.
- Do not install alpha, beta, RC, canary, or experimental dependencies without a written architecture decision.
- Add a dependency only when its maintenance cost is lower than a small local implementation.
- Prefer the platform Fetch API over Axios.

## Deliberate choices

### Server Components first

Next.js App Router and React Server Components reduce client JavaScript and keep initial data access close to the server boundary. Client Components are limited to actual interaction, browser APIs, and TanStack Query workflows.

### Generated OpenAPI contract

`openapi-typescript` generates types only. `openapi-fetch` supplies a thin Fetch-based transport. This avoids a large generated runtime and avoids manually copying NestJS DTOs.

### TanStack Query only where needed

Server Components handle request-time reads. TanStack Query handles client polling, dependent interaction, mutation state, and invalidation. It is not a default wrapper around every fetch.

### Tailwind as a token implementation

Tailwind does not define the brand. Semantic CSS tokens define color, typography, spacing, radius, elevation, motion, breakpoints, and z-index. Components consume those tokens through utilities and variants.

### Native service worker

The PWA foundation uses a small native service worker. Serwist is intentionally omitted because conservative installability, update control, and a small offline shell do not require a larger abstraction. Reconsider only if a documented product requirement needs complex precaching or routing.

### Strict TypeScript

TypeScript 5.9.3 is the latest selected baseline compatible with the OpenAPI generator and the lint toolchain. `strict` remains enabled. Build or lint errors are not ignored to force deployment.

## Upgrade procedure

1. Confirm the candidate release is stable.
2. Check Node.js, Next.js, React, TypeScript, ESLint, OpenAPI, test, and deployment compatibility.
3. Update declarations and lockfile with Yarn only.
4. Run `yarn api:sync` if generator output may change.
5. Run `yarn verify` and `yarn build`.
6. Run critical Playwright flows for auth, admin, payments, media, and PWA logic.
7. Update this document with changed baselines and reasons.
