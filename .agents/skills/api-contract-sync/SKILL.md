---
name: api-contract-sync
description: Synchronize and consume the NestJS server OpenAPI contract. Use when server endpoints or DTOs change, generated API types are stale, the schema source changes, or typed client code must be updated.
---

# Synchronize the API Contract

## Workflow

1. Read `docs/API_INTEGRATION.md` and inspect the existing sync configuration and generated-file header.
2. Select the configured server URL or local schema input. Never embed credentials or a developer-specific path in committed configuration.
3. Run `yarn api:sync` exactly as the repository defines it.
4. Review the generated diff for unexpected endpoint removal, nullable/required changes, enum changes, and authentication or error-shape changes.
5. Never edit generated API types by hand and never recreate NestJS DTOs. Fix the server schema, generator configuration, or consuming adapter instead.
6. Update typed client calls and TanStack Query hooks only where client state is actually required; keep Server Component data access server-side where possible.
7. Preserve cookie credentials and the shared CSRF mutation path. Do not add a parallel HTTP client.
8. Run typecheck and affected tests, then `verify-changes`. Document intentional contract or sync-source changes via `update-docs`.

Stop and report the schema mismatch if the authoritative server contract cannot be obtained safely.
