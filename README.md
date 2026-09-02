# Singtel UNP — Playwright + TypeScript Automation Framework

A unified API + UI test automation framework — replaces the separate Serenity BDD
(UI) + REST Assured (API) codebases with a single TypeScript project.

This README is written as a **step-by-step setup guide**. Follow it in order on
your own machine; every command is exact and copy-pasteable.

---

## 1. What's installed here — versions and why

| Tool                             | Version (as of Jul 2026)         | Why this one                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| -------------------------------- | -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Node.js**                      | **24.x (Active LTS)**            | Node 24 is the current Active LTS line; Node 22 is Maintenance-only, Node 26 is "Current" but won't hit LTS until Oct 2026. Production frameworks should sit on Active LTS.                                                                                                                                                                                                                                                                                              |
| **Playwright**                   | **^1.61.0** (`@playwright/test`) | Latest stable. Built-in test runner, no separate Jest/Mocha needed.                                                                                                                                                                                                                                                                                                                                                                                                      |
| **TypeScript**                   | **~6.0.3**                       | Latest stable _pre-Go-rewrite_ release. **Note:** TypeScript 7.0 (a full Go-based rewrite, ~10× faster builds) went stable on **July 8, 2026** — genuinely exciting, but only 2–3 weeks old at time of writing, with known editor/tooling gaps for some ecosystem tools. Recommendation: stay on 6.0.x now, revisit 7.x once 7.1 lands (~Oct 2026) and the ecosystem catches up. This is a deliberate, conservative choice for a production framework, not an oversight. |
| **Zod**                          | **^4.0.0**                       | Runtime schema validation for every API response — this is what gives us compile-time AND run-time type safety on API contracts.                                                                                                                                                                                                                                                                                                                                         |
| **@faker-js/faker**              | **^10.0.0**                      | Realistic random test data for builders.                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| **ESLint**                       | **^9.30.0** (flat config)        | Current standard; flat config (`eslint.config.js`) replaced `.eslintrc` as of ESLint 9.                                                                                                                                                                                                                                                                                                                                                                                  |
| **Prettier**                     | **^3.5.0**                       | Formatting, paired with `eslint-config-prettier` so the two never fight.                                                                                                                                                                                                                                                                                                                                                                                                 |
| **Husky + lint-staged**          | **^9.1.0 / ^16.0.0**             | Pre-commit gate — nothing unformatted or unlinted reaches the repo.                                                                                                                                                                                                                                                                                                                                                                                                      |
| **Allure** (`allure-playwright`) | **^3.0.0**                       | Rich historical/trend reporting on top of Playwright's own HTML reporter.                                                                                                                                                                                                                                                                                                                                                                                                |
| **dotenv**                       | **^17.0.0**                      | Loads per-environment `.env.<env>` files.                                                                                                                                                                                                                                                                                                                                                                                                                                |
| **Winston**                      | **^3.0.0**                       | Leveled, timestamped, file-persisted logging — a CI failure gets a log file alongside its trace/video/screenshot, not just console output that scrolls away.                                                                                                                                                                                                                                                                                                             |
| **@axe-core/playwright**         | **^4.10.0**                      | WCAG accessibility scanning. Maintained directly by Deque (the company behind axe-core itself) and versioned in lockstep with the axe-core engine — chosen over the community `axe-playwright` package for that reason.                                                                                                                                                                                                                                                  |
| **Playwright MCP**               | via `npx @playwright/mcp@latest` | AI-assisted test authoring and locator maintenance, grounded in the real accessibility tree — see the dedicated section below for what this is and, just as importantly, what we deliberately did _not_ build instead.                                                                                                                                                                                                                                                   |

---

## 1a. Everything this framework does, and why it's here

This section exists so you have a one-line, defensible answer ready for every
feature if a reviewer asks "why is this here?"

| Feature                            | Why it's in the framework                                                                                                           |
| ---------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| API + UI in one language/repo      | Eliminates the duplicated auth/config/models that existed across the old Serenity + REST Assured split                              |
| Zod-validated API responses        | A field rename or type change is a loud failure at the point of change, not a silent bug discovered downstream                      |
| Shared type models (API ↔ UI)      | One definition of "User"/"Order"/etc. used by both layers — they cannot silently drift apart                                        |
| Composable fixtures                | Tests declare only what they need; Playwright resolves the rest — no bloated `beforeEach` chains                                    |
| API-first auth (both patterns)     | Faster and more stable than driving a login form on every test; see section 12 for when to use which pattern                        |
| Faker-based data builders          | Generates realistic, varied test data without hardcoding brittle fixtures                                                           |
| Visual regression testing          | Catches CSS/layout regressions that a purely functional assertion ("button exists") would miss entirely                             |
| Accessibility testing (WCAG)       | Compliance and legal exposure, not just UX polish — catching this on the PR that caused it is far cheaper than a post-release audit |
| Mobile emulation                   | Real device viewport/touch emulation, not a resized desktop window — catches responsive-layout bugs a desktop-only run would miss   |
| ESLint + Prettier + Husky          | Code quality enforced at commit time, not caught in review after the fact                                                           |
| Docker (official Playwright image) | Same browser/OS environment locally, in CI, and for any engineer who joins the team                                                 |
| CI matrix (5 projects)             | Every PR is checked against API, three desktop browsers, and the E2E flow — not just "does it pass on my machine"                   |
| Playwright MCP                     | Speeds up authoring and locator maintenance — with guardrails, detailed below                                                       |

> All version numbers above use `^` ranges deliberately — `npm install` will
> resolve to the latest compatible patch/minor at the time you run it. Don't
> hand-pin exact patch versions unless you have a specific reason to.

---

## 2. Prerequisites — install these first

Do these once, in order, before touching the project.

### 2.1 Install Node.js 24 (LTS)

**Recommended: use `nvm`** (Node Version Manager) so you can switch Node versions per project.

```bash
# macOS / Linux
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.1/install.sh | bash
# restart your terminal, then:
nvm install 24
nvm use 24
node -v   # should print v24.x.x
npm -v    # should print 11.x or higher
```

Windows: install `nvm-windows` from https://github.com/coreybutler/nvm-windows,
then `nvm install 24` and `nvm use 24`.

### 2.2 Install Git

```bash
git --version   # if missing: https://git-scm.com/downloads
```

### 2.3 Install VS Code + extensions

Download from https://code.visualstudio.com/ if you don't have it, then open
this project folder in VS Code once cloned — it will prompt you to install the
recommended extensions (`.vscode/extensions.json` already lists them):

- **Playwright Test for VSCode** (`ms-playwright.playwright`)
- **ESLint** (`dbaeumer.vscode-eslint`)
- **Prettier** (`esbenp.prettier-vscode`)

Accept the prompt, or install manually from the Extensions panel.

### 2.4 (Optional but recommended) Docker Desktop

Only needed if you want to run the suite inside the same container image CI
uses. Install from https://www.docker.com/products/docker-desktop/.

---

## 3. Get the project onto your machine

```bash
# if you received this as a zip, just unzip it, then:
cd singtel-unp-playwright-framework

# if/when this lives in Git instead:
# git clone <repo-url>
# cd singtel-unp-playwright-framework

nvm use   # reads .nvmrc, switches to Node 24 automatically
```

---

## 4. Install dependencies

```bash
npm install
```

This reads `package.json` and installs everything in section 1 into
`node_modules/` (gitignored, ~300–400MB — normal for a Playwright project
because of bundled browser binaries).

### 4.1 Install the actual browsers

Playwright needs to download Chromium, Firefox, and WebKit separately —
`npm install` only installs the JS library, not the browsers themselves.

```bash
npx playwright install
```

On Linux, if you hit missing-system-dependency errors:

```bash
npx playwright install --with-deps
```

---

## 5. Set up your local environment file

```bash
cp .env.example .env
```

Open `.env` and fill in real values for `AUTH_USERNAME` / `AUTH_PASSWORD` (or
whatever secrets your target environment needs). **This file is gitignored —
never commit real credentials.**

The framework reads three layers, in this order:

1. `src/config/env/.env.<TEST_ENV>` — checked in, non-secret defaults (`dev` by default)
2. `.env` — your local overrides, gitignored
3. Real CI secrets — injected as environment variables in the pipeline, never in a file

To point at a different environment:

```bash
TEST_ENV=staging npm test
```

---

## 6. Verify the install — run the smoke tests

These are wiring-proof tests already included (against public endpoints), so
you can confirm everything works **before** any real Singtel test is written.

```bash
# Type-check everything first
npm run typecheck

# Lint
npm run lint

# Run the full suite
npm test

# Or run one layer at a time
npm run test:api        # API-only tests, no browser
npm run test:ui         # UI tests, Chromium by default project
npm run test:e2e        # Combined API+UI flow
```

If everything is wired correctly, you should see all smoke tests pass. Open
the HTML report with:

```bash
npm run test:report
```

Or generate the richer Allure report:

```bash
npm run allure:generate
npm run allure:open
```

---

## 7. Day-to-day commands you'll actually use

| Command                            | What it does                                                           |
| ---------------------------------- | ---------------------------------------------------------------------- |
| `npm run codegen`                  | Opens Playwright's recorder — click through a flow, get generated code |
| `npm run test:headed`              | Runs UI tests with a visible browser window (debugging)                |
| `npm run test:debug`               | Opens Playwright Inspector, step through a test                        |
| `npm run test:visual`              | Runs visual regression checks (creates baselines on first run)         |
| `npm run test:visual:update`       | Intentionally updates a baseline after a real, approved UI change      |
| `npm run test:a11y`                | Runs WCAG accessibility scans                                          |
| `npm run test:mobile`              | Runs the UI suite under Pixel 7 + iPhone 14 emulation                  |
| `npm run lint:fix`                 | Auto-fixes lint issues                                                 |
| `npm run format`                   | Auto-formats with Prettier                                             |
| `npx playwright show-trace <path>` | Opens a specific trace.zip for time-travel debugging                   |

---

## 8. Enable the pre-commit hook (one-time, per clone)

```bash
npm run prepare
```

This activates Husky. From now on, every `git commit` automatically lints and
formats only the files you staged — nothing else in the repo is touched.

---

## 9. Project structure — where things go

```
src/
  api/
    clients/     — one class per API resource (extends BaseApiClient)
    models/      — Zod schemas + inferred types — the shared contract
  ui/
    pages/       — Page Object classes (extend BasePage)
    components/  — reusable UI pieces used across multiple pages
  fixtures/      — composable test fixtures (base, auth) — import from index.ts
  data/
    builders/    — Faker-backed test data builders
  utils/         — logger (Winston), retry helper, accessibility helper
  config/
    env.ts       — Zod-validated Config singleton
    env/         — .env.dev / .env.nonprod / .env.prod (non-secret defaults)
    .auth/       — saved storage-state sessions (gitignored contents)
tests/
  setup/         — global auth setup (runs once, before dependent projects)
  api/           — API-only specs
  ui/            — UI-only specs, plus visual/ and accessibility/ subfolders
  e2e/           — combined API + UI verification specs
```

**When you're ready to automate a real Singtel flow:** add a client under
`src/api/clients/`, a page object under `src/ui/pages/`, a model under
`src/api/models/`, and a spec under the matching `tests/` folder — following
the same pattern as the example `User*` files already there.

---

## 10. CI pipeline

`.github/workflows/playwright.yml` should run on every push/PR with the same
project layout defined in `playwright.config.ts`: setup, api, ui-chrome,
ui-firefox, ui-webkit, mobile-chrome, mobile-safari, and e2e-chrome.

The CI flow is typically:
- install dependencies
- install Playwright browsers
- lint and typecheck
- run the API/UI/E2E matrix
- publish the HTML report and Allure artifacts

If your org uses Jenkins or Azure DevOps instead of GitHub Actions, the same
stages still apply — only the pipeline syntax differs.

---

## 11. Current runtime reality and known limitations

The project is structurally valid and the Playwright configuration is wired as
expected, but the suite only runs successfully when the environment values are
real and the local/CI machine is allowed to launch browsers.

The most important runtime prerequisites are:
- a valid `.env` override file or CI secret values
- a reachable API/UI base URL for the target environment
- browser execution allowed by the host OS or policy

The example specs are not meant to run against placeholder values in a real
environment; replace the env variables and service endpoints with your actual
Singtel targets before treating the suite as production-ready.

---

## 12. Two authentication patterns — use the right one per test

|            | `tests/setup/auth.setup.ts` (global)                                         | `src/fixtures/auth.fixture.ts` (per-test)                                                                                       |
| ---------- | ---------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| Logs in    | Once, before the whole project runs                                          | Once per test                                                                                                                   |
| Speed      | Fastest — one login for the entire suite                                     | Slightly slower, but fully isolated                                                                                             |
| Use when   | Most tests can safely share one session (read-only flows, browsing, viewing) | Tests mutate account-level state and would interfere with each other sharing a session (e.g. changing settings, placing orders) |
| Wired into | `setup` + dependent browser projects in `playwright.config.ts`                 | Any spec that imports `test` from `@fixtures/auth.fixture` or `@fixtures/index`                                                 |

Both log in via the **API**, never by driving a login form — faster, and not
coupled to the login page's UI being stable.

---

## 13. Visual regression, accessibility, and mobile — what they catch that functional tests don't

- **Visual regression** (`tests/ui/visual/`) — a functional test asserting
  "the button exists and is clickable" says nothing about whether a CSS
  change pushed that button off-screen or made it invisible against the
  background. Screenshot diffing catches exactly that category of bug.
  Baselines live next to the spec in a `__screenshots__` folder (Playwright's
  default convention) — review baseline changes in PRs like you'd review
  any other diff.
- **Accessibility** (`tests/ui/accessibility/`) — WCAG violations are a
  compliance and legal exposure, not just a UX nice-to-have. Running this on
  every PR catches regressions at the point they're introduced, instead of
  during a pre-release audit.
- **Mobile emulation** (`mobile-chrome` / `mobile-safari` projects) — real
  device viewport and touch emulation, not a resized desktop browser window.
  Catches responsive-layout bugs a desktop-only run would never surface.

None of these are wired into the default `npm test` run yet — they're
available as their own scripts (`test:visual`, `test:a11y`, `test:mobile`) so
you can fold them into CI on your own schedule once real baselines/pages
exist, rather than failing the whole pipeline on day one with no baseline to
compare against.

---

## 14. AI-assisted testing: what's included, and what we deliberately left out

**Included: Playwright MCP** (`.vscode/settings.json`). This is a real,
actively-maintained Microsoft project that lets an AI agent (Claude Code, or
VS Code Copilot) drive a live browser through the same Playwright engine the
framework already uses, grounded in the page's actual accessibility tree —
not screenshots, not guesses. Used for authoring assistance and locator
maintenance. It is **not** wired into CI execution, and AI-suggested code
still goes through the same PR review as anything else.

**Deliberately not included: a raw "AI Agent" calling the OpenAI API
directly for self-healing locators and automatic failure analysis.** This
pattern shows up in a lot of portfolio/interview-prep Playwright projects,
and it's worth being direct about why it isn't here:

- **No stated grounding mechanism.** "Self-healing" that isn't grounded in
  the actual current page state (the way Playwright MCP's accessibility-tree
  approach is) risks silently matching the _wrong_ element — a test that
  now passes when it shouldn't is worse than a test that fails loudly.
- **No described review gate.** An API call that rewrites a locator and
  keeps running, with no human checkpoint, is a real production risk in a
  test suite whose whole job is to be trustworthy.
- **External API dependency in the test path.** Every test run now depends
  on OpenAI's API being up, and on a cost per call — an operational cost
  most teams haven't budgeted for.

If leadership wants genuine self-healing locators or AI failure triage down
the line, it should be built with the same rigor as everything else here:
grounded in real page state, with a human-in-the-loop review gate before
anything it suggests reaches the actual test suite — not adopted as a black
box because it demos well.
