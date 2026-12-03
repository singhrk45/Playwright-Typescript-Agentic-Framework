# Dummy Jira Ticket: DEMO-101

> **Fictional Jira example only.** `DEMO-101` is not a real Jira issue.

## Summary

Create an authenticated API operation for digital membership enrollment

## Type / priority / status

- **Issue type:** Story
- **Priority:** Medium
- **Status:** To Do
- **Labels:** `demo`, `api`, `training`
- **Epic link:** DEMO-EPIC-01 — Digital Membership (fictional)

## User story

As a client application, I want to enroll a member through a validated API, so
that a person can join the fictional digital membership program and receive a
membership identifier.

## Business context

See [Dummy BRD DEMO-BRD-101](./BRD.md). The API behavior and exact response
contract for this ticket are defined in [openapi.yaml](./openapi.yaml).

## Acceptance criteria

1. The operation is `POST /demo/v1/members`, accepts JSON, and requires bearer
   authentication.
2. A valid request containing the required `fullName` and `email` creates a
   member and returns `201` with a UUID `memberId`, the submitted name and email,
   the effective `marketingOptIn` value, and a UTC `createdAt`.
3. `fullName` must contain at least one non-whitespace character and be at most
   80 characters. `email` must be a valid email address and at most 254
   characters. Invalid fields return `400` with `INVALID_REQUEST` and
   field-level error codes.
4. Optional `phone`, when present, must satisfy the E.164 format in the API
   contract. An omitted `marketingOptIn` defaults to `false`; a submitted
   boolean is retained.
5. Unknown request properties are rejected with `400`.
6. Missing or invalid authentication returns `401` with the corresponding
   contract error code.
7. An email matching an existing member case-insensitively returns `409` with
   `EMAIL_ALREADY_REGISTERED`; no duplicate member is created.
8. A non-JSON request media type returns `415` with
   `UNSUPPORTED_MEDIA_TYPE`.
9. Request and response schemas, documented examples, and error responses are
   published in the OpenAPI contract.

See [acceptance-criteria.md](./acceptance-criteria.md) for individual criteria
and proposed API test-case IDs.

## Implementation notes

- Keep enrollment behavior limited to this single endpoint; verification,
  login, and downstream marketing delivery are not part of this ticket.
- Do not silently trim or normalize the returned `fullName` or `email`.
- Email uniqueness comparison is case-insensitive.
- Duplicate-path verification needs an isolated pre-seeded test record. Do not
  create it by calling another endpoint inside an endpoint test.
- Use a fake/reserved test domain and a non-production environment.

## Definition of done

- The API implementation matches the OpenAPI contract and acceptance criteria.
- Automated tests cover the supported acceptance criteria with stable
  case-to-criterion traceability.
- Duplicate coverage is either backed by an approved isolated fixture or
  explicitly tracked as blocked.
- Documentation and schema changes are reviewed.
- No production credentials, personal data, or live execution are required for
  this sample.

## Dependencies and risks

- A deployed implementation and isolated test environment are not provided by
  this sample.
- The owner must provide a safe test-token mechanism and any duplicate-email
  seed fixture before corresponding integration tests can run.
- This ticket does not authorize requests to any real service.
