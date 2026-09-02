# Architecture — Singtel UNP Playwright + TypeScript Framework

## Overview

Single TypeScript repository for **API + UI + E2E** test automation (replaces separate
Serenity BDD + REST Assured stacks). Built on `@playwright/test`, with **Zod-validated
contracts** shared between the API and UI layers, **Allure + Playwright HTML** reporting,
and a **Winston** logging layer. The framework is already wired to real Singtel targets
(OnePass UI on UAT3, User Service API on the UAT gateway).

## Stack

| Concern            | Technology                                                        |
| ------------------ | ----------------------------------------------------------------- |
| Runtime            | Node `>=22` (`.nvmrc` pins the CI version)                         |
| Test runner        | Playwright `^1.61`                                                 |
| Language           | TypeScript `~6.0` (strict, ESM, `moduleResolution: bundler`)      |
| Schema validation  | Zod `^4` (env config + API request/response contracts)            |
| Test data          | Faker `^10`                                                       |
| Accessibility      | `@axe-core/playwright` `^4.10`                                     |
| Reporting          | Allure (`allure-playwright` v3 + `allure-js-commons`), HTML, JUnit |
| Logging            | Winston `^3` (console + `logs/framework.log` + `logs/error.log`)  |
| Config/secrets     | dotenv `^17` (`.env.<TEST_ENV>` + local `.env` override)          |
| Lint/format        | ESLint 9 (flat config) + Prettier + `eslint-config-prettier`      |
| Git hooks          | Husky + lint-staged (`prepare` script currently skips Husky)      |
| Container          | Official Playwright image (`mcr.microsoft.com/playwright:v1.61.0-jammy`) |

## Folder Structure

```
src/
  api/
    clients/       BaseApiClient + one client per resource (UserApiClient)
    models/        Zod schemas -> inferred types (shared API/UI contract)
  assertions/      ApiAssertions — thin, reusable expect() wrappers
  config/
    env.ts         Zod-validated Config singleton (throws on missing/invalid env)
    env/           .env.dev / .env.nonprod / .env.prod
    .auth/         persisted storage state (user.json) from auth.setup
  data/
    builders/      Faker-backed test-data builders (UserBuilder)
  fixtures/
    base.fixture   apiContext + resource API clients
    auth.fixture   API-first auth (authToken, authenticatedPage)
    index.ts       single composed import point (test, expect)
  reporting/       ApiReporter + AttachmentManager (Allure attachment helpers)
  ui/
    pages/         Page Objects (BasePage + LoginPage)
    components/    Reusable UI pieces (NavBar.component)
    testdata/      Static UI test data (LoginTestData)
  utils/           logger (Winston), retry, accessibility.helper, allure metadata
tests/
  setup/           auth.setup.ts — global API login, persists storage state
  api/             API-only specs (user.api.spec)
  ui/              UI specs (login.ui) + visual/ + accessibility/ subfolders
  e2e/             API-setup + UI-verification specs (user-creation, password-reset)
```

### Path Aliases (`tsconfig.json`)

Imports use aliases instead of deep relative paths:

| Alias         | Resolves to        |
| ------------- | ------------------ |
| `@api/*`      | `./src/api/*`      |
| `@ui/*`       | `./src/ui/*`       |
| `@fixtures/*` | `./src/fixtures/*` |
| `@data/*`     | `./src/data/*`     |
| `@utils/*`    | `./src/utils/*`    |
| `@config/*`   | `./src/config/*`   |

## Key Design Decisions

- **Shared Zod models** — one schema per entity (`src/api/models/*.model.ts`) drives both
  API response validation and typed page-object/test usage, preventing contract drift.
- **Validate at the boundary** — `BaseApiClient.parse()` runs `schema.safeParse()` on every
  response; a contract break fails loudly with a formatted error and an Allure attachment.
  Request payloads are also validated before sending (e.g. `CreateUserRequestSchema.parse`).
- **API-first auth** — login happens via the API, never through the login form, for speed
  and stability. Two complementary patterns:
  - `tests/setup/auth.setup.ts` — global, logs in once and persists storage state to
    `src/config/.auth/user.json` (cheapest when tests can share a session).
  - `src/fixtures/auth.fixture.ts` — per-test `authToken` / `authenticatedPage` (fresh,
    isolated session when a test mutates account-level state).
- **Composable fixtures** — tests import `{ test, expect }` from a single point
  (`@fixtures/index` composes base + auth, or `@fixtures/base.fixture` for auth-free specs).
- **Fail-fast config** — `src/config/env.ts` validates every required env var with Zod at
  load time; a missing/invalid variable throws a descriptive error before any test runs.
- **Reporting as a first-class layer** — `src/reporting/` (`ApiReporter`,
  `AttachmentManager`) centralises Allure attachments (request/response, headers, business
  code, correlation ID, errors, screenshots, etc.); `BaseApiClient` auto-attaches request
  and response bodies to every step.
- **Page Object Model** — `BasePage` provides navigation/wait/action helpers; concrete pages
  (`LoginPage`) expose intent-level methods. Reusable widgets live in `ui/components/`.

## Configuration & Environments

- `TEST_ENV` (default `dev`) selects `src/config/env/.env.<TEST_ENV>`; a local, gitignored
  `.env` layered on top provides secret overrides (see `.env.example`).
- Validated env keys include: `API_BASE_URL`, `UI_BASE_URL`, `AUTH_USERNAME`,
  `AUTH_PASSWORD`, `API_REQUEST_TIMEOUT_MS`, `DEFAULT_RETRY_COUNT`, `LOG_LEVEL`, and the
  User Service headers `CLIENT_ID`, `CHANNEL_ID`, `AGENT_ID`, `API_KEY`.

## Playwright Projects

Defined in `playwright.config.ts` (reporters: `list`, `html`, `allure-playwright`, `junit`):

| Project         | Target                                   |
| --------------- | ---------------------------------------- |
| `setup`         | `*.setup.ts` — auth/storage-state setup  |
| `api`           | API specs (uses `API_BASE_URL`)          |
| `ui-chrome`     | Desktop Chrome (channel: chrome)         |
| `ui-firefox`    | Desktop Firefox                          |
| `ui-webkit`     | Desktop Safari                           |
| `mobile-chrome` | Pixel 7 emulation                        |
| `mobile-safari` | iPhone 14 emulation                      |
| `e2e-chrome`    | Desktop Chrome, `tests/e2e`              |

> Note: `package.json` scripts and the CI matrix reference `ui-chromium` / `e2e-chromium`,
> while the config currently defines `ui-chrome` / `e2e-chrome` — align these names before
> relying on `npm run test:ui` / `test:e2e` or the CI `test` job.

## Features

- API testing with Zod-validated request & response contracts
- UI testing via Page Object Model (`BasePage` + concrete pages + components)
- Combined E2E flows (API data setup → UI verification)
- Visual regression scaffolding (`tests/ui/visual`, `toHaveScreenshot` diff ratio 0.02)
- Accessibility/WCAG scanning scaffolding (`tests/ui/accessibility`, axe-core, `wcag2a`/`wcag2aa`)
- Mobile emulation (Pixel 7 / iPhone 14 projects)
- Faker-based dynamic test-data builders
- Multi-env config (dev/nonprod/prod via `.env.<env>` + local `.env` override + CI secrets)
- Rich Allure reporting (auto request/response attachments, metadata helpers) + HTML + JUnit
- Structured Winston logging (console + file transports)
- Generic `retry()` helper for eventual-consistency async operations
- ESLint + Prettier + Husky/lint-staged pre-commit gate
- Dockerized on the official Playwright image
- CI: lint+typecheck → matrix `[api, ui-chromium, ui-firefox, ui-webkit, e2e-chromium]`;
  a manual `quality-checks` job runs a11y/visual/mobile on demand

## Test Layers

| Layer | Location      | Example spec                      | Pattern                                   |
| ----- | ------------- | --------------------------------- | ----------------------------------------- |
| API   | `tests/api`   | `user.api.spec.ts`                | Client call → Zod-validated assertions    |
| UI    | `tests/ui`    | `login.ui.spec.ts`                | Page Object interactions                  |
| E2E   | `tests/e2e`   | `user-creation`, `password-reset` | API creates data → UI verifies/acts on it |
| Setup | `tests/setup` | `auth.setup.ts`                   | One-time API login → persisted state      |

## Request Flow (API)

```mermaid
sequenceDiagram
    participant Test as Spec
    participant Client as UserApiClient
    participant Base as BaseApiClient
    participant PW as Playwright APIRequestContext
    participant Zod as Zod Schema

    Test->>Client: createUser(payload)
    Client->>Zod: CreateUserRequestSchema.parse(payload)
    Client->>Base: post(url, body, ResponseSchema, headers)
    Base->>PW: request.post(...)
    PW-->>Base: APIResponse
    Base->>Zod: ResponseSchema.safeParse(body)
    Note over Base: attaches request/response to Allure,<br/>logs via Winston, throws on !ok or parse failure
    Base-->>Client: typed response
    Client-->>Test: CreateUserResponse
```

## CI/CD Pipeline

`.github/workflows/playwright.yml`:

1. **lint-and-typecheck** — `npm run typecheck` + `npm run lint`.
2. **test** (matrix) — installs browsers, runs each Playwright project; uploads HTML report
   and Allure results as artifacts. Auth creds injected from GitHub secrets.
3. **quality-checks** (manual, `workflow_dispatch`) — a11y / visual / mobile, kept out of
   the required gate until baselines/rules are agreed for real Singtel pages.

## Current State

Real Singtel targets are wired in: the User Service API (`/api/sg/v1/idaas/user-service/user`
with `x-client-id` / `x-channel-id` / `x-agent-id` / `x-correlation-id` / `Api-key` headers)
and the OnePass UI login/password-reset flow on UAT3. The `visual/` and `accessibility/`
folders are scaffolded but currently empty pending agreed baselines. `UserBuilder` seeds
deterministic defaults and exposes fluent overrides (`withUserId`, `withEmail`,
`withSameEmailAndUid`, …).

## Adding a New Real Test

1. `src/api/models/<entity>.model.ts` — Zod request/response schemas + inferred types.
2. `src/api/clients/<Entity>ApiClient.ts` — extends `BaseApiClient`, adds resource methods.
3. `src/fixtures/base.fixture.ts` — expose the new client as a fixture (if needed).
4. `src/ui/pages/<Page>.ts` — extends `BasePage` (+ `src/ui/components/*` for shared widgets).
5. `src/data/builders/<Entity>Builder.ts` — Faker-backed builder for dynamic data.
6. `tests/api|ui|e2e/<name>.spec.ts` — following the existing `user.*` / `login.*` patterns.
