# Dummy BRD: Digital Membership Enrollment API

> **Training sample only.** This is a fictional business requirement and does not
> describe a real Singtel service, environment, customer, or production API.

## Document control

| Item                      | Value                                   |
| ------------------------- | --------------------------------------- |
| Business reference        | DEMO-BRD-101                            |
| Version                   | 1.0                                     |
| Status                    | Draft sample                            |
| Related dummy Jira ticket | DEMO-101                                |
| Contract                  | [OpenAPI specification](./openapi.yaml) |

## 1. Business context

A fictional digital membership program needs a consistent way for a client
application to enroll a person. The application submits the person's name and
email address, with optional contact and marketing-preference details. The
service validates the request, prevents duplicate enrollment, and returns a
membership identifier.

## 2. Objective

Provide one authenticated API operation for creating a membership record, with
clear validation and conflict responses so client applications can give useful
feedback and automated tests can verify behavior deterministically.

## 3. Users and stakeholders

- **Member:** submits enrollment details.
- **Client application:** sends the enrollment request and displays its result.
- **Membership service:** validates and stores the record.
- **QA / API automation:** verifies the published request and response contract.

## 4. In scope

- Create a member using `POST /demo/v1/members`.
- Require a non-blank full name and a syntactically valid email address.
- Accept an optional E.164 phone number and optional marketing preference.
- Default an omitted marketing preference to `false`.
- Require bearer authentication.
- Reject duplicate email addresses without creating a second member.
- Return documented success and error response bodies.

## 5. Out of scope

- Sign-in, member lookup, update, deletion, or password management.
- Email or SMS verification and marketing-message delivery.
- A user interface, payment, subscription, or loyalty-points functionality.
- Defining production security, retention, availability, or regulatory policies.
- Providing a deployed service, real credentials, or persistent test fixtures.

## 6. Business requirements

| ID    | Requirement                                                                                                                                                        |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| BR-01 | Only an authenticated caller may submit an enrollment.                                                                                                             |
| BR-02 | A new enrollment must include a full name of 1–80 characters containing at least one non-whitespace character.                                                     |
| BR-03 | A new enrollment must include an email address no longer than 254 characters and accepted by the API's email-format validation.                                    |
| BR-04 | A phone number, when supplied, must use E.164 form: `+` followed by 2–15 digits, with the first digit non-zero.                                                    |
| BR-05 | If omitted, `marketingOptIn` is treated as `false`; an explicit boolean is retained as submitted.                                                                  |
| BR-06 | Email addresses are unique using a case-insensitive comparison. A duplicate request must not create another member.                                                |
| BR-07 | A successful enrollment returns a new UUID member ID and a UTC creation timestamp.                                                                                 |
| BR-08 | Invalid requests, unsupported media types, authentication failures, and duplicate enrollments return their documented HTTP status and machine-readable error code. |
| BR-09 | Unknown request properties are rejected rather than silently ignored.                                                                                              |

## 7. Business rules and assumptions

1. The endpoint accepts JSON request bodies with media type `application/json`.
2. The API returns the submitted `fullName` and `email` values unchanged.
   Duplicate detection is case-insensitive; response normalization is not
   performed.
3. An omitted `phone` is absent from the response. A supplied phone is returned
   unchanged.
4. `createdAt` is server-generated and expressed as an RFC 3339 date-time in
   UTC. Tests should validate its format, not an exact clock value.
5. A duplicate-enrollment test requires an isolated test environment containing
   a pre-seeded email address. A test must not create that state by calling a
   second endpoint.
6. This sample defines behavior for illustration. Any real implementation must
   be checked against its approved business and API contract before tests run.

## 8. Success measures

- Valid enrollment data produces the documented success response.
- Invalid inputs and duplicate requests produce the documented error response.
- Automated endpoint tests can assert status, response schema, and documented
  field values without relying on undocumented behavior.

## 9. Related artifacts

- Acceptance criteria and sample test-case IDs: [acceptance-criteria.md](./acceptance-criteria.md)
- Implementation ticket: [DEMO-101](./DEMO-101.md)
- API contract: [openapi.yaml](./openapi.yaml)
