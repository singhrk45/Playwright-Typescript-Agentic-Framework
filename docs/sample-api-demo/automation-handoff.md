# DEMO-101 API automation handoff

## Scope

Endpoint: `POST /demo/v1/members`.

The workbook at `test cases/DEMO-101.xlsx` contains 18 populated cases: 17 endpoint cases and one read-only contract publication review.

## Reconciliation

- Implemented: `DEMO-API-001` through `DEMO-API-014`, `DEMO-API-016`, `DEMO-API-017`.
- Blocked: `DEMO-API-015` because the approved isolated duplicate fixture and external persistence observer were not provided.
- Out of scope: `DEMO-API-018` is a read-only contract/documentation review and has no HTTP request; no API test is added.
- Deferred/excluded: none beyond the blocked and out-of-scope dispositions above.

`DEMO-API-001` covers workbook AC-01 and AC-13. The corrected workbook traceability is preserved in test titles and file mapping.

## Implementation

- Test spec: `tests/api/demoMember.api.spec.ts`
- Raw response client: `src/api/clients/DemoMemberApiClient.ts`
- Zod request/response/error models: `src/api/models/demoMember.model.ts`
- Shared fixture: `src/fixtures/base.fixture.ts`
- Safe environment variable example: `.env.example`

The client deliberately returns `APIResponse` for negative and body inspection cases. It does not weaken typed success parsing. Invalid and negative requests are transmitted unchanged.

## Prerequisites

- Approved isolated non-production `API_BASE_URL`.
- The Playwright configuration starts an isolated local mock server automatically; no bearer secret or live environment is required for demo cases.
- A safe approved invalid bearer value is fixed in the invalid-token case; missing-token behavior uses no Authorization header.
- Reserved, unique success test data and a cleanup/data-isolation policy are required for live use.
- `DEMO-API-015` additionally requires a pre-seeded duplicate email and approved external persistence observer.

No real environment or credentials are stored in this implementation. No live execution is authorized.

## Commands

Discovery only, with synthetic safe values:

`npm run test:api -- --grep "DEMO-API" --list`

The implemented case selection (only after live authorization and prerequisites):

`npm run test:api -- demoMember.api.spec.ts`

Offline mock verification is not a claim of real API behavior.
