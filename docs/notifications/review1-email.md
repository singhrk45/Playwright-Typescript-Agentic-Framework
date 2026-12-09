# Review 1 email notification

Email notification is a framework capability, invoked through npm commands just
like `allure:generate`. It works from a developer terminal, a CI job, or the
orchestrator; no agent session is required.

The notification files have separate responsibilities:

- [`src/notifications/review1-email.mjs`](../../src/notifications/review1-email.mjs)
  is the reusable implementation. It validates prerequisites, builds the email
  and attachments, sends through Microsoft Graph, and records an attempt receipt.
- [`scripts/notifications/send-review1-email.mjs`](../../scripts/notifications/send-review1-email.mjs)
  is the command-line entry point used by the npm commands. It loads local
  configuration, reads the manifest, and calls the implementation.
- [`scripts/notifications/send-review1-email.test.mjs`](../../scripts/notifications/send-review1-email.test.mjs)
  contains offline regression tests for validation, packaging, sending behavior,
  and the command-line entry point. Its Graph transport is mocked; it does not
  send real email.
- This guide documents how a developer, CI job, or orchestrator safely uses the
  notification process.

These are different layers of one notification feature, not redundant
implementations. The reusable implementation stays under `src/notifications`;
the runnable command and its tests are grouped under `scripts/notifications`.

The caller supplies evidence that test-case generation, automation, an authorized
passing execution, workbook updates, and Jira upload have completed successfully.
The orchestrator only follows this process and invokes the commands. Ordinary test
runs do not send email: a test teardown runs before workbook update/Jira upload and
therefore cannot represent successful completion of the whole workflow.

## Framework commands

| Command                                                  | Responsibility                                                                             |
| -------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| `npm run notify:review1:check -- --manifest <path.json>` | Validate prerequisites and prepare attachments without sending or making network requests. |
| `npm run notify:review1 -- --manifest <path.json>`       | Repeat validation, package attachments, and submit the email to Microsoft Graph.           |
| `npm run test:notification`                              | Run offline notification regression tests.                                                 |

`notify:review1 -- --manifest <path.json> --dry-run` remains supported.

## Microsoft 365 setup

Have your Microsoft 365 administrator register an application with Microsoft Graph
**application** `Mail.Send` permission and admin consent. Restrict its mailbox
access to the approved sender using your organization's Exchange application
access controls. This sender uses client credentials, not delegated interactive login.

Copy the Graph settings from [the environment example](../../.env.example) into local
`.env`, or set them in the process environment:

- `GRAPH_TENANT_ID`: tenant UUID.
- `GRAPH_CLIENT_ID`: application UUID.
- `GRAPH_CLIENT_SECRET`: application secret, stored locally or in a secret manager.
- `GRAPH_SENDER`: approved Microsoft 365 sender mailbox.
- `REVIEW1_EMAIL_TO`: `xv.ritesh.singh@singtel.com`.
- `REVIEW1_EMAIL_CC`: `xv.ritesh.singh@singtel.com`.

The same recipient is intentionally retained in To and CC as requested. Multiple
addresses may be separated with commas or semicolons. Changing recipients requires
approval. No credentials are needed for a dry run.

Never put credentials in the manifest, chat, logs, or command-line arguments.
Do not reuse Atlassian credentials or provision/change Graph permissions as part
of a notification run. If configured recipients differ from the approved To/CC
above, obtain approval before sending.

## Framework completion process

1. Complete test-case generation and automation for every in-scope case. Resolve
   failures, skips, flaky tests, blockers, and missing stage outputs. Document
   approved deferred/excluded/out-of-scope cases in the workbook and notification
   context; never claim coverage beyond the implemented and executed scope.
   Obtain explicit authorization for the target environment and scenarios before
   execution. A user's request to perform the complete Jira workflow authorizes
   execution only for the exact source-defined target and scenarios; it does not
   authorize additional cases or environments. Offline checks, test discovery,
   and mocked unit tests are not a substitute for the authorized target API
   execution.
2. Execute the exact approved scope using the existing Playwright HTML and JSON
   reporters. Do not use `--list` or override the reporters. The default outputs
   are `playwright-report` and `test-results/run-results.json`. Preserve these
   outputs together before running any other tests. Verify the actual command,
   scope, exit status, and counts, not an unrelated green report. Runs must be
   current (within 24 hours); request a newly authorized run rather than changing
   timestamps to bypass validation.
3. Update and verify the workbook. In the combined workflow, have Jira Management
   upload the verified workbook and the separately packaged, verified Allure HTML
   report ZIP to the supplied Jira ticket, and verify each exact attachment.
   After both attachments are verified, Jira Management applies and reads back
   the workflow's completion status: exact configured `In Progress/Pending Confirmation`,
   otherwise preferably `Pending Confirmation`, then `In Progress`, using only an
   available direct transition under its workflow safeguards. An explicit target
   or instruction to preserve status takes precedence. If the required transition
   is blocked or unverified, report partial delivery and do not send a success
   notification. This is a combined-workflow caller prerequisite; the standalone
   notification command does not query or change Jira status.
   The automation agent packages the Allure report after the authorized successful
   run in the project-root `allure-report-zips/` folder and passes it to the
   orchestrator; the Jira agent owns the uploads. The folder's generated contents
   are ignored by Git and must be protected as potentially sensitive.
   Check attachments for sensitive data and confirm
   recipient authorization. Record exclusions honestly; a green subset is not
   proof that all requested cases were automated. The final workbook must match
   the verified Jira attachment. If redaction or other edits are needed, reverify
   and upload the final version before email. If either attachment is missing or
   unverified, block the combined workflow's notification. Obtain clarification if data-sharing
   scope is unclear.
4. Create `.review1-notifications\manifest.json` (local/ignored), for example:

```json
{
  "feature": "Mobile number portability",
  "jiraKey": "MNP-123",
  "jiraAttachmentUrl": "https://your-site.atlassian.net/secure/attachment/12345/MNP-123.xlsx",
  "workbook": "test cases\\MNP-123.xlsx",
  "reportDir": "playwright-report",
  "runResults": "test-results\\run-results.json",
  "allStagesSucceeded": true,
  "executionAuthorized": true,
  "jiraUploadVerified": true
}
```

Resolve the actual feature/module from the supplied source; do not invent it.
Include approved scope exclusions in the feature wording when needed for accuracy.
Set the three gate assertions only from actual verified evidence, never by default
or to bypass a blocker.

Paths may be absolute or relative to the repository root. The manifest's assertions
are the caller's evidence-backed attestations: the sender does **not**
independently authenticate to Jira, verify execution authorization, inspect workbook
case coverage, or prove that the workbook matches the remote attachment. Those
checks remain mandatory caller responsibilities (the orchestrator, developer, or CI workflow).
The existing manifest carries the workbook attachment URL and does not independently
verify the separate Allure ZIP upload; the combined workflow's caller must verify
both Jira attachments before asserting `jiraUploadVerified`.

5. Validate without network access or sending, then send:

```powershell
npm run notify:review1:check -- --manifest .review1-notifications\manifest.json
npm run notify:review1 -- --manifest .review1-notifications\manifest.json
```

Subject: `Review 1 - Test cases generated for <feature> and automated`.
The body includes the feature, Jira key, run timestamp, passing count, and verified
workbook attachment URL. Attachments are the updated Excel workbook and a ZIP of
the **entire** Playwright HTML report directory, including its supporting files.
This email ZIP is not the Allure ZIP uploaded to Jira. The sender does not rerun
tests or upload to Jira.

6. Report the returned status, ZIP path, and receipt path. Missing configuration,
   failed gates, validation errors, oversized attachments, or upload/execution
   failures block notification; preserve outputs and report the unmet prerequisite.
   Do not substitute links or omit an attachment without a separately approved
   delivery approach. Do not treat Graph acceptance as confirmed inbox delivery.

For CI, invoke the same commands in a final job/step **only after** the upstream
workflow has verified all required stages. Provision secrets through the CI secret
store and preserve the receipt directory between attempts. Do not use an
unconditional cleanup/finally step to send a success email.

## Safety and operational limits

- JSON results must have at least one passing test, no errors, failures, flaky tests,
  or skips, and a completion time within the last 24 hours. Artifact modification
  times reject obviously stale workbook/HTML outputs; they do not prove provenance.
- Both attachments must be smaller than 3 MiB individually and the complete
  base64-encoded Graph request smaller than 4 MiB. Reports over 32 MiB uncompressed
  are rejected before compression. Larger reports require a separately approved
  upload-session/delivery implementation; nothing is silently omitted.
- Tokens are requested only from Microsoft's login endpoint; mail goes only to
  Microsoft Graph over HTTPS. Redirects and automatic retries are disabled.
- ZIP files and durable attempt receipts live in `.review1-notifications`, outside
  Playwright's cleaned output directory and ignored by Git. Protect this local
  directory: reports can contain sensitive data. It is not a shared concurrency
  lock across different machines; designate one sender environment per workflow.
- A `202 Accepted` response is reported as `accepted-not-delivery-confirmed`, **not**
  confirmed delivery. The sender saves the message to Sent Items; use mailbox
  checks or your administrator's message trace to investigate delivery.
- The same sender and payload cannot be sent again while its receipt exists.
  An existing receipt fails closed. On any timeout/failure, review the receipt,
  verify Sent Items, and obtain explicit retry authorization before manually
  archiving the exact receipt outside the active receipt directory. Do not blindly
  retry or clear the directory. Even a failed-before-send receipt requires deliberate
  operator intervention.

## Validation

`npm run test:notification` runs offline Node tests with a mocked Graph transport.
No actual email is sent by these tests. Real tenant credentials, admin consent,
and a separately authorized end-to-end send are required to verify Microsoft 365
integration and delivery.
