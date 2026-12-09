# Jira Management Validation Rules Template

Use this template before creating or updating Jira issues and before workflow, relationship, sprint, release, bulk, or administrative writes. Fill only what is confirmed by the user's request, retrieved Jira configuration/state, or an identified source. Use `unknown` when a fact cannot be confirmed. Unknown is not approval to assume or bypass a rule. Delete inapplicable sections and retain unresolved items that block execution.

Do not include credentials, tokens, cookies, or unnecessary personal data.

```text
Request:
- User goal:
- Operation(s):
- Authorization evidence:
- Requested scope / exclusions:

Jira context:
- Connection source: <atlassian.env / connected Atlassian integration / unavailable>
- Configured site: <confirmed base URL host only / unknown>
- Configured account identity: <use `<redacted>` or confirmed account label; never record token or secrets>
- Project keys available in atlassian.env: <ATLASSIAN_PROJECT_* values if relevant / unknown / not applicable>
- Site/account:
- Project key/name:
- Issue key(s) / IDs:
- Current state retrieved at:
- Retrieval scope, filters, pages, and count:
- Partial results, inaccessible data, or limits:
- Relevant parent/child, epic, sprint, release, and issue-link relationships:

Sources and reconciliation:
- User-provided requirements / attachments:
- Jira source issues or project configuration actually retrieved:
- Matching evidence:
- Conflicts or missing information:
- Confirmed requirements:
- Proposed recommendations (not confirmed):
- Source titles, links/file references, versions, and section/screen/frame/API operation identifiers:
- API spec / BRD / acceptance criteria / Confluence / wireframe / UI design inspection coverage:
- Requirement-to-ticket and numbered acceptance-criteria mapping:
- Material gaps/conflicts resolved; non-blocking unknowns and proposals labeled:
- Applicable API contracts, UI states/interactions, business rules, errors, and scope boundaries:
- Saved description and acceptance-criteria field/section format and read-back checks:

Target and operation validation:
- Atlassian connection validated: <configuration present / authenticated / unauthorized / unavailable / not applicable>
- Credential or host mismatch: <none / 401 / 403 / 404 / cross-host mismatch / unknown>
- Operation supported by an available authorized integration:
- Actual tool/schema capability checked:
- Target issue/project/object unambiguous:
- Configured issue type / transition / link type:
- Required fields and valid project-specific values:
- Current values that must be preserved:
- Proposed fields and exact values:
- Parent, epic, sprint, release, and link validation:
- Duplicate check and search scope:
- Permission/transition/configuration constraints:
- Validation result: <validated / invalid / not applicable / unable to validate>

Attachment delivery (when requested):
- Exact target issue and authorization to upload both files:
- Updated workbook: <exact path, identity, writer verification, safety and sharing status>
- Allure report ZIP: <exact path, size, SHA-256, run provenance, archive verification,
  safety and sharing status>
- Attachment upload capability, limits, and existing matching attachments:
- Per-file upload result, attachment name and ID/URL:
- Per-file read-back and identity verification; unavailable verification or partial failure:
- Ambiguous write reconciliation before any retry:

Post-delivery status (authorized combined workflow only):
- Authorization and any explicit target or instruction to preserve status:
- Both attachments independently verified before any transition:
- Current status and transitions retrieved after attachment verification:
- Configured exact In Progress/Pending Confirmation status, otherwise Pending Confirmation then In Progress:
- Selected destination name/ID and selection reason; explicit target takes precedence:
- Already at target / available direct transition ID / blocked:
- Transition-specific mandatory fields, confirmed values, and permissions:
- Terminal-state safeguard; no unapproved intermediate transitions:
- Previous status, transition result, and final status name/ID read-back:
- Ambiguous transition reconciliation; partial outcome and blocker if unverified:

Acceptance criteria / verification:
| Requirement or field | Source/evidence | Expected saved value or observable outcome | Verification method |
|----------------------|-----------------|-------------------------------------------|----------------------|
|                      |                 |                                           |                      |
- Acceptance criteria complete and independently verifiable:
- Unsupported assumptions removed or identified:
- Read-back fields/relationships to verify:

Risk and authorization:
- Destructive operation:
- High-impact project-wide change:
- Bulk operation:
- Exact affected issue keys/count:
- Confirmation required:
- Confirmation received:
- Risk, exception, or safeguard:

Execution record:
- Actual operation attempted:
- Tool result:
- Successful items:
- Failed items and non-sensitive reasons:
- Skipped items and reasons:
- Outcome: <SUCCESS / PARTIALLY_SUCCESSFUL / FAILED / NOT_EXECUTED / AWAITING_CONFIRMATION>

Post-execution verification:
- Read-back performed:
- Verified fields and relationships:
- Mismatch or verification limitation:
- Final Jira issue links:
- Follow-up owner/action:
```

## Validation classifications

- **Validated** — checked against the user's explicit request and available Jira/source evidence.
- **Invalid** — conflicts with a confirmed requirement, project configuration, permission, or supported operation.
- **Not applicable** — the check does not apply to the requested operation; state why when useful.
- **Unable to validate** — the required source, tool capability, permission, or current Jira state is unavailable.
- **Proposed** — a recommendation, not an approved requirement or operation.
- **Conflict / needs input** — sources disagree or a missing detail materially affects scope, content, or expected outcome.

Do not silently treat proposed values, unknown custom-field rules, assumed project conventions, or inaccessible Jira data as validated.
