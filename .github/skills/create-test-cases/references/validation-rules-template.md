# Test-Case Validation Rules Template

Use this template for requirements or validation-rule analysis before designing the workbook. Fill confirmed information and write `unknown` for anything that cannot be confirmed. Unknown behavior is a clarification or blocker, not an approved assumption. Delete inapplicable sections.

Do not infer rules from field names, screenshots, source code, conventions, similar tickets, or product assumptions.

```text
Reference: <REF-KEY>
Sources:
- Jira: <key / description / field / comments / linked requirement; version/date if known>
- Confluence: <page title, ID, version/date, section or requirement ID>
- BRD: <path/name, title, version, status/date, section or requirement ID>
- Wireframe: <file name, screen state, field/control marker>
- Existing test-case document: <file/sheet or source reference>

Source reconciliation:
- Matching evidence: <confirmed statements shared by sources>
- Conflict: <source A vs source B; affected AC IDs; unresolved question>
- Missing evidence: <detail, affected AC IDs, required source or clarification>
- Scope: <included sections/stories/wireframes; excluded items and rationale>
- Disposition: <confirmed / proposed / needs input / conflict / deferred / excluded>

Acceptance-criteria inventory:
| AC ID | Source rule | Confirmed expectation | Applicable validation / boundary / alternate behavior | Unknown or conflicting details | Disposition | Test case IDs |
|-------|-------------|-----------------------|---------------------------------------------------------|-------------------------------|-------------|---------------|
|       |             |                       |                                                         |                               |             |               |

Classification:
- Confirmed: source explicitly states the rule and measurable outcome.
- Proposed: a reasonable coverage candidate, but not an approved or source-confirmed expected outcome.
- Needs input: a missing detail materially affects a step or expected result.
- Conflict: sources disagree or omit a dependent detail.
- Deferred: a user-approved, time/place limitation with owner and follow-up.
- Excluded: outside the named scope or unsupported by the supplied evidence.

Field/control rules:
- <field or control marker>:
  source=<...>;
  purpose=<...>;
  presence=<required/optional/conditional/unknown>;
  initial state=<visible/hidden/disabled/enabled/unknown>;
  type/format/enum/pattern=<...>;
  allowed length or range=<...>;
  null/empty/whitespace=<...>;
  conditional dependencies=<...>;
  confirmed on-screen, error, or business result=<...>;
  affected AC=<...>; disposition=<...>

Boundary rules:
- Constraint: <name/source>
- Inclusive/exclusive and unit/precision: <...>
- Below / at / above: <values and whether representable>; affected AC/case IDs=<...>
- Incompatible or excluded partitions: <value or partition; reason; affected AC/case IDs>

Cross-field and business rules:
- Rule: <name/source>
- Trigger: <otherwise-valid inputs and exact condition>
- Observable outcome: <screen state, message, navigation, record/state change, or status>
- Preconditions and test data: <...>
- Affected AC/case IDs: <...>
- Disposition: <confirmed/proposed/needs input/conflict/deferred/excluded>

Success and alternate-path rules:
- Baseline: <source-supported valid scenario>
- Required steps/result: <...>
- Empty/no-result/loading/error/not-authorised/service-unavailable state: <confirmed or unknown>
- Navigation and state change: <confirmed or unknown>
- Dynamic content: <only confirmed type, format, or source-backed relationship>
- Affected AC/case IDs: <...>

Existing-case reconciliation (conversion only):
| Source case ID | Source title/type | AC refs | Test data/preconditions | Steps | Expected results | Workbook case ID | Disposition / gap |
|----------------|-------------------|---------|-------------------------|-------|------------------|------------------|-------------------|
|                |                   |         |                         |       |                  |                  |                   |
- Case totals: source=<...>; transferred=<...>; missing metadata=<...>; conflicting=<...>; unresolved=<...>

Coverage matrix:
| Proposed case ID | Type | AC refs | Rule/source | Input/variation | Preconditions/test data | Observable steps/results | Priority | Disposition |
|------------------|------|---------|-------------|-----------------|--------------------------|--------------------------|----------|-------------|
|                  |      |         |             |                 |                          |                          |          |             |

Clarifications and approvals:
- Blocker 1: <affected AC IDs, exact missing/conflicting detail, question, owner>
- Deferral/exclusion: <item, approval source, rationale, follow-up>
- Scope approval: <sections/stories/wireframes explicitly included>
- Case-creation approval: <supplied cases or explicitly approved proposed coverage>
- Clarification batch: <all unresolved questions or "none">

Workbook verification:
- Every AC appears once and has at least one case (or the gap is explicitly reported).
- Every case cites valid AC IDs and is independently executable.
- Positive, negative, boundary, and alternate cases are added only when source-backed.
- Source IDs, source wording, steps, and expected results are preserved for conversion.
- No implementation assumptions, invented routes/codes, unconfirmed messages, or guessed priorities.
- `Covered by` matches the actual AC references in `Test Cases`.
- Total source cases/criteria account for all supplied items or report omissions and reasons.
- Existing workbook differences, if any, were compared and user-approved before replacement.

Automation-status update (when requested):
- Exact workbook path and API agent case-by-case report:
- Case ID / implementation and verification evidence / Yes or No / evidence-backed note:
- Unmatched IDs or missing evidence and blocker:
- Only Automated (Yes/No) and Notes changed; other workbook content preserved:
- Saved workbook reopened and verified; exact path returned to Orchestrator:
- Jira upload and Allure ZIP remain outside the writer's ownership:
```
