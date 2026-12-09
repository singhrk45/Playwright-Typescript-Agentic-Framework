# Singtel Playwright + TypeScript Framework

A unified API + UI + E2E automation framework built with Playwright and TypeScript.
It is structured to support browser automation, API validation, shared fixtures, auth reuse, and environment-based execution for real test targets.

This project is already wired for:

- API tests
- UI tests
- E2E flow tests
- auth/session setup via a single setup project
- multiple browser and mobile browser projects
- env-driven configuration
- reporting with Playwright HTML, JUnit, and Allure
- framework-managed, success-only [Review 1 email notifications](docs/notifications/review1-email.md)
  with the updated workbook and zipped automation report through Microsoft Graph

---

## Framework completion notifications

Like `npm run allure:generate`, email notification is a framework command, not
agent-implemented behavior. After the complete workflow succeeds, the orchestrator,
a developer, or CI follows the [notification process](docs/notifications/review1-email.md#framework-completion-process):

```powershell
npm run notify:review1:check -- --manifest .review1-notifications\manifest.json
npm run notify:review1 -- --manifest .review1-notifications\manifest.json
```

The framework validates the passing run, attaches the updated workbook, ZIPs the
HTML report, sends via Microsoft Graph, and records the attempt. It does not send
on every test run or before the workbook update and Jira upload are complete.
See the linked process for Microsoft 365 configuration and manifest prerequisites.

---

## Tech stack

- Node.js 24 — provides the JavaScript runtime for the framework and keeps the project on a supported LTS version for stable execution.
- TypeScript — adds static typing and safer code structure for API clients, page objects, fixtures, and test data builders.
- Playwright Test — powers browser automation, API testing, E2E flows, and multi-browser/mobile execution in one framework.
- dotenv — loads environment-specific configuration from local and environment files without hardcoding secrets in source code.
- Zod — validates runtime config and API payload/response contracts so failures are caught early and clearly.
- Faker — generates realistic test data for user creation and API payloads without brittle hardcoded values.
- Winston — provides structured logging to track execution, errors, and debugging information during test runs.
- ESLint + Prettier — enforces code quality and consistent formatting across the framework to keep the repo clean and maintainable.
- Allure Playwright — produces rich, readable reports with test metadata, attachments, and execution context for debugging.
- Husky + lint-staged — runs quality checks automatically before commit so only clean, formatted code is pushed.

---

## Project structure

```text
src/
  api/
    clients/
    models/
  config/
    env.ts
    env/
    .auth/
  data/
    builders/
  fixtures/
  ui/
    pages/
    testdata/
  notifications/
    review1-email.mjs
  utils/

scripts/
  notifications/
    send-review1-email.mjs
    send-review1-email.test.mjs

docs/
  notifications/
    review1-email.md

tests/
  setup/
  api/
  ui/
  e2e/
```

### Important folders

- src/api: API client and schema layer
- src/config: env validation and runtime config
- src/data/builders: test payload builders
- src/fixtures: Playwright fixtures and shared setup
- src/ui/pages: page object model for UI flows
- src/notifications: reusable framework notification implementation
- scripts/notifications: notification command-line entry point and offline tests
- docs/notifications: notification usage guide and operational requirements
- tests/setup: one-time auth/session setup
- tests/api: API specs
- tests/ui: UI specs
- tests/e2e: end-to-end flow tests

---

## Runtime setup

### 1. Install dependencies

```bash
npm install
```

### 2. Install browsers

```bash
npx playwright install
```

If needed on Linux:

```bash
npx playwright install --with-deps
```

### 3. Configure environment values

Copy the example env file:

```bash
cp .env.example .env
```

Then update the values in `.env` with the real target URLs and credentials.
Playwright loads `.env` first, using `TEST_ENV` from the process or that file
to select the target environment. Values already set in the process or `.env`
take precedence over `src/config/env/.env.<TEST_ENV>`; the environment-specific
file supplies values that are not already set.
Set `UI_LOGIN_URL` when the login screen is not the UI base URL; otherwise the
login page object opens `UI_BASE_URL`.

Do not commit real secrets.

---

## Running tests

### Type check

```bash
npm run typecheck
```

### Lint

```bash
npm run lint
```

### Run all tests

```bash
npm test
```

### Run specific layers

```bash
npm run test:api
npm run test:ui
npm run test:e2e
npm run test:mobile
```

### Debug / headed mode

```bash
npm run test:headed
npm run test:debug
```

### Reports

Reports are stored in the repository root:

- HTML: `playwright-report/`
- JUnit XML: `test-results/junit-report.xml`
- Allure results: `allure-results/`
- Allure HTML: `allure-report/` (generated automatically after each actual run)
- Allure ZIPs for the Jira delivery workflow: `allure-report-zips/` (created
  by the automation agent after authorized execution; generated files are Git-ignored)

The framework invokes Allure's Java CLI directly using the installed
`allure-commandline` distribution, without its batch/shell launcher. Install a
supported Java runtime (Java 17+ recommended) and set `JAVA_HOME`, or make `java`
available on `PATH`. This applies to automatic generation and both manual Allure
commands below. Use this launcher only where approved by your organization.

The HTML-generation reporter runs after `allure-playwright` finishes writing
results, including after failed tests. It does not turn a failed run into a
success. A generation failure is logged and also fails an otherwise passing run.
This works for npm scripts and direct Playwright execution with the configured
reporters; overriding `--reporter` replaces this integration. Discovery (`--list`)
and runs with no discovered tests do not generate HTML. For interactive runs outside
CI, the reporter opens and serves the Allure report on localhost and prints its URL.
It also prints `npm run allure:open` for reopening the report later.
The test command stays running until you press `Ctrl+C` to stop the report server.
Non-interactive and CI runs do not start a report server; use `npm run allure:open`
to view a generated report later. Playwright may also print a separate command for
its own HTML report. `npm run test:allure` runs offline regression tests; its integration
checks use synthetic tests and require Java, not a live API or browser.

Each test run replaces the previous HTML and JUnit reports and clears old Allure
results before execution, including for a filtered run. Automatic and manual
Allure HTML generation replace `allure-report/`. Save any reports you need to keep before
running tests or generating a new report. Do not run concurrent test executions
that share these output directories. Test discovery with `--list` leaves the
existing reports unchanged.

```bash
npm run test:report
npm run allure:generate
npm run allure:open
```

---

## Playwright project matrix

The framework is configured to run these named projects:

- setup
- api
- ui-chrome
- ui-firefox
- ui-webkit
- mobile-chrome
- mobile-safari
- e2e-chrome

This is defined in [playwright.config.ts](playwright.config.ts).

---

## Auth model

The framework uses API-first auth via a setup project:

- tests/setup/auth.setup.ts logs in once and stores browser state
- UI/browser projects depend on that setup project
- this keeps tests faster and avoids unstable UI login flows for repeated execution

---

## Important note about real execution

This framework is working structurally and compiles correctly, but the actual test runtime depends on real values being set in the environment:

- valid API URL
- valid UI URL
- valid auth credentials
- accessible target environment

If these are placeholder values, the framework will still run, but the request will fail due to unreachable or fake endpoints.

---

## Current verified status

From this project state:

- TypeScript compile check passes with `npm run typecheck`
- Playwright configuration and project wiring are in place
- live execution depends on actual environment values and reachable target services

---

## Notes

- [package.json](package.json) is the source for all scripts and dependencies.
- [package-lock.json](package-lock.json) locks the exact installed dependency tree.
- [.env.example](.env.example) is the safe template for local configuration.
- [.gitignore](.gitignore) protects secrets, auth state, and generated output.

This framework is intended to be a clean, reusable automation foundation for real app testing, not just a demo project.
