# Business requirements: live place lookup

## Background and objective

A consumer application needs to find a place by name and retrieve coordinates for display or subsequent use. This sample demonstrates that requirement with Open-Meteo's public geocoding API, backed by real place data rather than a local mock.

## Scope

- Search using the single read-only operation `GET https://geocoding-api.open-meteo.com/v1/search`.
- Use `Singapore` as the known-place example and request at most one or two results.
- Handle a one-character term and a deliberately unlikely term as empty searches.
- Consume JSON responses. For matches, use the returned name and numeric coordinates.

The concrete, numbered and testable requirements are in [acceptance-criteria.md](./acceptance-criteria.md). The selected inputs and response expectations are also described in [openapi.yaml](./openapi.yaml).

## Business rules

1. A successful lookup returns matching place information when the chosen example exists in the provider's data.
2. A consumer can limit the number of returned places using `count`.
3. A one-character search or a search with no matching place produces no place results.
4. A network error, non-success HTTP response, or malformed JSON is not a successful empty search.

## Prerequisites and constraints

- Internet access to the public HTTPS endpoint is required; no mock, test account, or API key is required for the selected public requests.
- Results reflect a third-party dataset and can change. If a known place disappears or matching behavior changes, report the discrepancy rather than silently updating the expected result.
- Public service availability, rate limits, acceptable use, and provider terms apply. Do not use personal or sensitive data in search terms.
- No writes, user interface, multi-endpoint journey, authentication testing, load testing, fault injection, or assertions about undocumented errors are in scope.

## Source and sample status

Provider reference: [Open-Meteo Geocoding API](https://open-meteo.com/en/docs/geocoding-api). This is an illustrative consumer requirement, not a provider SLA or an official provider contract. The specified sample requests were checked against the live service on 9 December 2026; data and service behavior can subsequently change.
