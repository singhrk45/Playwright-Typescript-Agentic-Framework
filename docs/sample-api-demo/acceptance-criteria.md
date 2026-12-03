# Dummy Acceptance Criteria: DEMO-101

> **Training sample only.** These criteria and expected outcomes are fictional.
> The linked [OpenAPI contract](./openapi.yaml) is the authoritative contract
> for this sample's endpoint behavior.

## Endpoint

`POST /demo/v1/members`

Unless a criterion says otherwise, requests use `Content-Type: application/json`
and a valid bearer token. Responses use JSON. Do not run these cases against a
real environment without an approved implementation and explicit authorization.

| ID    | Acceptance criterion                                                                                                                                   | Expected result                                                                                                                   | Automation note                                                                           |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| AC-01 | Given a valid new member request with `fullName` and `email`, when enrollment is submitted, then the service creates one member.                       | `201`; response has UUID `memberId`, unchanged `fullName` and `email`, `marketingOptIn: false` when omitted, and UTC `createdAt`. | Use a unique reserved-domain test email. Assert timestamp format, not an exact value.     |
| AC-02 | Given a valid new member request with `marketingOptIn: true`, when enrollment is submitted, then the preference is retained.                           | `201`; `marketingOptIn` is `true`.                                                                                                | Keep all other request fields valid.                                                      |
| AC-03 | Given a valid new member request with an E.164 `phone`, when enrollment is submitted, then the phone is retained.                                      | `201`; response includes the same `phone`.                                                                                        | Do not assert phone behavior when the property is omitted beyond its documented absence.  |
| AC-04 | Given an absent or invalid bearer token, when enrollment is submitted, then the caller is rejected.                                                    | `401`; error code is respectively `AUTH_REQUIRED` or `INVALID_TOKEN`.                                                             | Token setup must be controlled by the approved test environment.                          |
| AC-05 | Given a missing `fullName`, when enrollment is submitted, then the request is rejected.                                                                | `400`; error code `INVALID_REQUEST`; `fields` identifies `fullName` with code `REQUIRED`.                                         | Send otherwise-valid input.                                                               |
| AC-06 | Given an empty or whitespace-only `fullName`, when enrollment is submitted, then the request is rejected.                                              | `400`; `INVALID_REQUEST`; `fullName` has code `INVALID_VALUE`.                                                                    | Empty and whitespace-only inputs are distinct test variations.                            |
| AC-07 | Given a `fullName` of 80 characters, when enrollment is submitted, then the request is accepted.                                                       | `201`; response `fullName` matches the submitted 80-character value.                                                              | Keep other request fields valid.                                                          |
| AC-08 | Given a `fullName` longer than 80 characters, when enrollment is submitted, then the request is rejected.                                              | `400`; `INVALID_REQUEST`; `fullName` has code `TOO_LONG`.                                                                         | Use 81 characters and otherwise-valid input.                                              |
| AC-09 | Given a missing `email`, when enrollment is submitted, then the request is rejected.                                                                   | `400`; `INVALID_REQUEST`; `email` has code `REQUIRED`.                                                                            | Send otherwise-valid input.                                                               |
| AC-10 | Given a malformed `email`, when enrollment is submitted, then the request is rejected.                                                                 | `400`; `INVALID_REQUEST`; `email` has code `INVALID_FORMAT`.                                                                      | Use a value that violates format but not the maximum length.                              |
| AC-11 | Given an `email` longer than 254 characters, when enrollment is submitted, then the request is rejected.                                               | `400`; `INVALID_REQUEST`; `email` has code `TOO_LONG`.                                                                            | The contract checks maximum length before format for this case.                           |
| AC-12 | Given a malformed optional `phone`, when enrollment is submitted, then the request is rejected.                                                        | `400`; `INVALID_REQUEST`; `phone` has code `INVALID_FORMAT`.                                                                      | Use a malformed value that does not mask another invalid field.                           |
| AC-13 | Given an omitted `marketingOptIn`, when enrollment succeeds, then the service applies the documented default.                                          | `201`; `marketingOptIn` is `false`.                                                                                               | Also covered by the nominal success case.                                                 |
| AC-14 | Given a duplicate email address differing only in letter case from an existing member, when enrollment is submitted, then no second member is created. | `409`; error code `EMAIL_ALREADY_REGISTERED`.                                                                                     | Requires an approved isolated fixture with a known pre-seeded address; otherwise blocked. |
| AC-15 | Given an unsupported request media type, when enrollment is submitted, then the request is rejected.                                                   | `415`; error code `UNSUPPORTED_MEDIA_TYPE`.                                                                                       | Send a body in a non-JSON media type; do not alter auth or other request conditions.      |
| AC-16 | Given an unknown request property, when enrollment is submitted, then the request is rejected.                                                         | `400`; `INVALID_REQUEST`; the unknown property's field entry has code `UNKNOWN_FIELD`.                                            | Keep all declared properties valid.                                                       |

## Sample test matrix

The IDs below are proposed traceability IDs for this fictional acceptance set;
they are not tests already implemented in the repository.

| Case ID      | AC           | Input variation                                  | Expected status and assertions                                                                     | Preconditions / disposition                                                  |
| ------------ | ------------ | ------------------------------------------------ | -------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| DEMO-API-001 | AC-01, AC-12 | Nominal valid body; omit optional fields         | `201`; required response properties, UUID, unchanged name/email, default preference, UTC timestamp | Valid isolated API environment and test token; proposed                      |
| DEMO-API-002 | AC-01, AC-02 | One-character `fullName`; `marketingOptIn: true` | `201`; submitted name and preference are retained                                                  | Valid isolated API environment and test token; proposed                      |
| DEMO-API-003 | AC-03        | Valid E.164 phone                                | `201`; phone matches submitted value                                                               | Valid isolated API environment and test token; proposed                      |
| DEMO-API-004 | AC-04        | Missing bearer token                             | `401`; code `AUTH_REQUIRED`                                                                        | Environment permits unauthenticated request; proposed                        |
| DEMO-API-005 | AC-04        | Invalid bearer token                             | `401`; code `INVALID_TOKEN`                                                                        | Safe invalid-token input; proposed                                           |
| DEMO-API-006 | AC-05        | Omit `fullName`                                  | `400`; `INVALID_REQUEST`, `fullName` / `REQUIRED`                                                  | Valid auth and otherwise-valid body; proposed                                |
| DEMO-API-007 | AC-06        | `fullName: ""`                                   | `400`; `fullName` / `INVALID_VALUE`                                                                | Valid auth; proposed                                                         |
| DEMO-API-008 | AC-06        | `fullName` containing only spaces                | `400`; `fullName` / `INVALID_VALUE`                                                                | Valid auth; proposed                                                         |
| DEMO-API-009 | AC-07        | 80-character `fullName`                          | `201`; response name matches the submitted value                                                   | Valid auth and unique email; proposed                                        |
| DEMO-API-010 | AC-08        | 81-character `fullName`                          | `400`; `fullName` / `TOO_LONG`                                                                     | Valid auth and otherwise-valid body; proposed                                |
| DEMO-API-011 | AC-09        | Omit `email`                                     | `400`; `email` / `REQUIRED`                                                                        | Valid auth and otherwise-valid body; proposed                                |
| DEMO-API-012 | AC-10        | Malformed email within maximum length            | `400`; `email` / `INVALID_FORMAT`                                                                  | Valid auth; proposed                                                         |
| DEMO-API-013 | AC-11        | Email longer than 254 characters                 | `400`; `email` / `TOO_LONG`                                                                        | Valid auth; length validation precedes format; proposed                      |
| DEMO-API-014 | AC-12        | Malformed optional phone                         | `400`; `phone` / `INVALID_FORMAT`                                                                  | Valid auth and other fields valid; proposed                                  |
| DEMO-API-015 | AC-14        | Seeded email repeated with different casing      | `409`; `EMAIL_ALREADY_REGISTERED`                                                                  | **Blocked** until isolated pre-seeded fixture exists; no setup endpoint call |
| DEMO-API-016 | AC-15        | Unsupported content type                         | `415`; `UNSUPPORTED_MEDIA_TYPE`                                                                    | Valid auth; proposed                                                         |
| DEMO-API-017 | AC-16        | Add unknown property to valid body               | `400`; unknown field / `UNKNOWN_FIELD`                                                             | Valid auth; proposed                                                         |

## Coverage and readiness

- Source case inventory: 17 proposed sample cases (`DEMO-API-001` through
  `DEMO-API-017`); none are implemented by this document.
- Additional cases need approval before being added to a real project's
  automation scope.
- The duplicate case is blocked without an isolated, approved seed fixture.
- The duplicate endpoint case can assert the documented `409` response only;
  confirming persisted non-duplication requires an approved external observer
  and is not claimed by this one-request test matrix.
- The OpenAPI contract documents `500 INTERNAL_ERROR`; exercising server failure
  behavior is blocked until a controlled, authorized fault fixture is available.
- A deployment, credentials, API base URL, data cleanup policy, and execution
  authorization have not been supplied.
- After tests are implemented, the existing framework can filter a case by
  title, for example: `npm run test:api -- --grep "DEMO-API-001"`. This command
  is not runnable against the reserved sample host.
- These cases are not evidence of live API behavior. The sample host in the
  OpenAPI file is reserved and must not be used as a target.
