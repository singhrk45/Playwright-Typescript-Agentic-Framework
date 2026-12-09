# Live geocoding sample

This sample provides a business requirements document, numbered acceptance criteria, and an API specification for one read-only operation against the public Open-Meteo geocoding service:

- [Business requirements](./BRD.md)
- [Acceptance criteria](./acceptance-criteria.md)
- [Sample OpenAPI specification](./openapi.yaml)

The service is a real external API; no mock server, API key, test account, or local data setup is needed for these requests. Internet access and a working HTTPS connection are required. Service availability, public usage limits, and the underlying place data are outside this project's control. Check [Open-Meteo's terms and API documentation](https://open-meteo.com/en/docs/geocoding-api) before use, particularly for commercial use.

## Try it directly

Run these commands in PowerShell. Each is one independent GET request to the live service:

```powershell
curl.exe -i "https://geocoding-api.open-meteo.com/v1/search?name=Singapore&count=1&language=en&format=json"
curl.exe -i "https://geocoding-api.open-meteo.com/v1/search?name=Singapore&count=2&language=en&format=json"
curl.exe -i "https://geocoding-api.open-meteo.com/v1/search?name=S&count=1&language=en&format=json"
curl.exe -i "https://geocoding-api.open-meteo.com/v1/search?name=zzzxxyyzzzyyxw&count=1&language=en&format=json"
```

Compare responses against the criteria, not fixed coordinates, population values, timings, or the sample response. A service or network failure is a failure to execute, not an empty search result.

## Using the agents

1. Provide both `docs/sample-live-geocoding/BRD.md` and `docs/sample-live-geocoding/acceptance-criteria.md` to the Test Case Writer, and request a workbook. These are local sources, not a Jira ticket; no Jira issue is implied.
2. Provide that workbook, both requirement documents, and `docs/sample-live-geocoding/openapi.yaml` to the Playwright API Automation Engineer. Request automation for `GET /v1/search` only. Each case must issue one request. The specification is a deliberately narrow sample contract, not the provider's complete official specification.
3. If you want the Orchestrator Agent to coordinate both stages, provide the same files and explicitly request both stages. Its Jira upload and Review 1 notification require their own documented prerequisites; local sample documents do not supply a Jira target or email authorization.
4. Explicitly authorize the live target `https://geocoding-api.open-meteo.com` and the four scenarios in the acceptance criteria before asking the automation agent to execute them. Implementing or discovering tests alone does not authorize live execution.

**Framework caveat:** the existing root `playwright.config.ts` starts the unrelated DEMO-101 mock server for Playwright runs. The direct requests above do not use it. A future Playwright implementation must avoid that `webServer` for this sample, for example with an appropriate separate configuration, while preserving the existing demo. No Playwright tests or no-mock configuration are provided by these documents.
