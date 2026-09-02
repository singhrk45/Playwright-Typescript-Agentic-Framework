# Automation Framework Tech Stack

This file captures the complete technology stack used in the automation framework.

## Core Automation Stack
- Playwright Test
  - Package: `@playwright/test`
  - Purpose: Browser automation, UI testing, API testing, end-to-end flows, multi-browser execution
- TypeScript
  - Purpose: Strongly typed test code and framework logic
- Node.js
  - Purpose: Runtime environment for the framework and test execution

## Test Types Supported
- UI testing
  - Browser interaction testing for web applications
- API testing
  - HTTP-based backend validation
- End-to-end testing
  - Full user flow validation across layers
- Mobile emulation testing
  - Responsive and device-specific validation
- Visual regression testing
  - UI screenshot comparison for layout and styling regressions
- Accessibility testing
  - Automated WCAG/axe checks

## Browser Support
- Chromium
- Firefox
- WebKit
- Mobile Chrome emulation
- Mobile Safari emulation

## Reporting and Observability
- HTML report from Playwright
  - Purpose: built-in web report for test results
- Allure Report
  - Package: `allure-playwright`, `allure-commandline`
  - Purpose: rich historical and trend-based reporting
- JUnit XML
  - Purpose: CI/test integration output
- Winston
  - Package: `winston`
  - Purpose: structured logging

## Configuration and Environment
- dotenv
  - Package: `dotenv`
  - Purpose: environment-specific configuration via `.env` files
- Zod
  - Package: `zod`
  - Purpose: runtime schema validation and contract safety

## Test Data and Utilities
- Faker
  - Package: `@faker-js/faker`
  - Purpose: realistic generated test data
- Custom framework utilities and config layers
  - Purpose: shared page objects, fixtures, environment settings, and reusable test helpers

## Quality and Code Standards
- ESLint
  - Package: `eslint`
  - Purpose: linting and static quality checks
- Prettier
  - Package: `prettier`
  - Purpose: code formatting consistency
- Husky
  - Package: `husky`
  - Purpose: git hooks
- lint-staged
  - Package: `lint-staged`
  - Purpose: pre-commit validation on staged files

## Accessibility Tooling
- axe-core for Playwright
  - Package: `@axe-core/playwright`
  - Purpose: accessibility scanning and WCAG validation

## CI and Execution Setup
- Playwright project matrix
  - API project
  - UI Chrome project
  - UI Firefox project
  - UI WebKit project
  - Mobile Chrome project
  - Mobile Safari project
  - E2E Chrome project
- Purpose: multi-environment validation in CI

## Summary
The framework is a modern TypeScript-based automation stack centered on Playwright, with support for UI, API, mobile, accessibility, visual, and end-to-end validation; backed by strong reporting, environment config, schema validation, and code-quality tooling.
