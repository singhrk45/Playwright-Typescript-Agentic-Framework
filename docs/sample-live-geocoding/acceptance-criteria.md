# Acceptance criteria: live place lookup

Target: `GET https://geocoding-api.open-meteo.com/v1/search`. Each criterion is independently testable with one request. All requests below use `language=en` and `format=json`; no authentication header is needed. A response must be JSON with an `application/json` content type and status `200` in each scenario.

## AC-1: Find a known place

**Given** the public service is reachable and the provider's dataset contains Singapore, **when** `name=Singapore&count=1` is sent, **then** the response has a `results` array with exactly one item. That item has `name` equal to `Singapore`, `country_code` equal to `SG`, and numeric `latitude` and `longitude` values within -90 to 90 and -180 to 180 respectively.

## AC-2: Limit the number of results

**Given** the same known-place precondition, **when** `name=Singapore&count=2` is sent, **then** `results` contains at least one and no more than two items. Each returned item has a non-empty string `name` and numeric `latitude` and `longitude` within the ranges in AC-1. Do not require a fixed order, a second result, or fixed coordinate values.

## AC-3: Short search term

**When** `name=S&count=1` is sent, **then** there are no place results: the response either omits `results` or contains an empty `results` array. The provider documents that single-character searches return no results.

## AC-4: No matching place

**Given** the provider's dataset has no place matching `zzzxxyyzzzyyxw`, **when** `name=zzzxxyyzzzyyxw&count=1` is sent, **then** there are no place results: the response either omits `results` or contains an empty `results` array.

## Execution and interpretation

- The known-place and no-match preconditions depend on external data. An unexpected result is a failed assertion to investigate, not proof of a particular root cause.
- Do not assert exact result ordering, exact coordinates, `generationtime_ms`, optional fields, error payloads, or behavior for inputs not covered above.
- Use the full live URL in [README.md](./README.md); the existing Playwright configuration's local demo server is not the target.
- The [sample specification](./openapi.yaml) describes only this use case; provider documentation remains the reference for the wider API.
