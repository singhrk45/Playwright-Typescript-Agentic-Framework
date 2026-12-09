# Business Requirements Document (BRD)

## CCO Portal Revamp — OnePass Customer Care Utility

**Document Version:** 1.0
**Document Status:** Draft
**Product Owner:** TBD
**Business Sponsor:** TBD
**Date:** 16 October 2026

**Source inputs:** [Walkthrough transcript](./transcript.md); current-state exploration of the legacy portal ([journeys](./exploration/ccoportal/journeys.md), [journey trace](./exploration/ccoportal/journeys-trace.md), [UI](./exploration/ccoportal/ui.md), [API](./exploration/ccoportal/api.md), [data models](./exploration/ccoportal/data-models.md), [open questions](./exploration/ccoportal/open-questions.md)).

---

# 1. Document Purpose

This document establishes:

- The business problem the CCO Portal revamp must solve and who experiences it.
- The business outcomes the revamp is expected to deliver.
- The users and roles the portal serves.
- What is in scope and out of scope for the initial release.
- The product capabilities required to support customer care for OnePass customers.
- The end-to-end customer care journey that the initial release must support.
- The business requirements, business rules and exception scenarios that govern that journey.
- The user stories and acceptance criteria used to confirm the business need is met.
- How success will be measured.
- The assumptions, constraints, dependencies and risks that shape delivery.
- The open business decisions that must be resolved before sign-off.

This document is a **technology-neutral** foundation for subsequent solution design. It describes **what** the business needs and **how the product should behave**, not how it will be built.

---

# 2. Executive Summary

Singtel intends to replace the legacy CCO Portal with a modern customer care portal. Customer care staff will use it to find a OnePass customer's account, understand the account's state and history, and safely fix common account problems. Every action must produce a clear, visible outcome for the officer and a traceable record for support teams.

```
                    ┌─────────────────────────┐
                    │   CUSTOMER CARE STAFF   │
                    │ (Officer / Team Leader) │
                    │                         │
                    │ search customers        │
                    │ review account history  │
                    │ correct account details │
                    └────────────┬────────────┘
                                 │
                                 ▼
                 ┌───────────────────────────────┐
                 │                               │
                 │   CCO PORTAL (Customer Care   │
                 │   Utility for OnePass)        │
                 │                               │
                 └───────────────┬───────────────┘
                                 │
                 ┌───────────────┴───────────────┐
                 │                               │
                 ▼                               ▼
        ┌──────────────────┐           ┌──────────────────────┐
        │ ONEPASS CUSTOMER │           │ SUPPORT & OPERATIONS │
        │                  │           │                      │
        │ receives fixes   │           │ investigate issues   │
        │ verifies email   │           │ review action trail  │
        │ is notified      │           │ run activity reports │
        └──────────────────┘           └──────────────────────┘
```

The initial release focuses on one end-to-end journey. A customer care staff member signs in with their corporate identity, finds a customer, reviews the profile and activity, and completes a permitted account-maintenance action. The portal then shows the officer exactly whether the action succeeded or failed.

The underlying philosophy is **predictability and clear ownership**. Every officer action is permitted only for the right role, confirmed deliberately, answered with a visible outcome, and recorded so anyone can trace it later.

---

# 3. Business Problem

## 3.1 Current Problem

**Customer Care Officers (view-only)** need to:

- Find a customer's OnePass account quickly by NRIC/FIN, OnePass ID or contactable email.
- See a clear, accurate picture of the account (level, contact details, linked logins, status).
- Review what the customer has done recently, including which channel was used, so they can explain login issues.

**Team Leaders** need to:

- Correct account data that has drifted from reality, for example an "Owner" whose Singtel subscription has ended.
- Change a customer's contactable email, delink logins and remove standalone accounts with confidence.
- Know immediately whether a change worked. Today, some failures show no message and "nothing happens".

**Support and Operations teams** need to:

- Trace any officer action back to who did it, when, to which customer, and with what result.
- Link an officer's complaint about a failed action to the matching system record. Today, records carry no common reference.

**The business** needs to:

- Move the portal off a legacy platform that differs from Singtel's other front-end applications and is hard to maintain.
- Prepare customer care for the upcoming digital MFA capability and the new OnePass account system.

**Consequences of not solving the problem:**

- Officers are unsure whether a correction was applied, so customers are given wrong information or must call back.
- Failed or partial updates go unnoticed and leave customer accounts inconsistent.
- Support teams investigate by guesswork because log records cannot be correlated.
- Role controls rely on hidden buttons rather than enforced permissions, which creates exposure.
- Obsolete functions (directory/LDAP correction) remain visible and confuse staff.
- The legacy platform becomes costlier and riskier to change, which slows future capabilities such as MFA.

---

# 4. Business Opportunity

```
Sign in with corporate identity → Find customer → Review profile & activity → Perform permitted correction → See clear outcome → Action traceable by support
```

Future capabilities this unlocks but that are **NOT part of the initial release**:

- Customer care support for digital MFA (for example, viewing or resetting a customer's MFA factors).
- Moving customer care controls onto the new OnePass account system as it takes over account management.
- Assisted password reset and other new officer-assisted recovery actions.
- Proactive detection of Owner/User level mismatches caused by missed subscription updates.
- Richer operational dashboards built on the improved action trail.

---

# 5. Product Vision

> A dependable customer care portal where every officer can find a OnePass customer in seconds, understand their account at a glance, and make permitted corrections with certainty. Every action has a visible outcome and an auditable trail that support teams can trace end to end.

---

# 6. Business Objectives

### BO-01 — Faster, Confident Customer Resolution

Enable customer care staff to resolve OnePass account issues in a single interaction without guessing whether an action worked.

### BO-02 — Outcome Transparency

Ensure every officer action produces an explicit, understandable success or failure outcome on screen.

### BO-03 — Enforced Role-Based Control

Ensure only authorised roles can perform account-changing actions, and that this is enforced, not merely hidden.

### BO-04 — End-to-End Traceability

Make every officer action traceable across the portal, audit records and support investigations by a common reference.

### BO-05 — Functional Continuity

Preserve every still-relevant capability of the legacy portal and remove obsolete ones, so customer care operations continue without disruption.

### BO-06 — Operational Visibility

Give operations and support teams reliable reporting on customer care actions and OnePass account activity.

### BO-07 — Sustainable Foundation for Future Capability

Establish a maintainable product foundation, aligned with Singtel's standard digital experience, that can absorb digital MFA and the new OnePass account system.

---

# 7. Product Scope

## In Scope

### Customer Care Officer (view-only)

- Sign in with corporate identity and receive view-only access.
- Search for a customer by NRIC/FIN, OnePass ID or contactable email.
- View the customer profile: OnePass ID, identification details, name, contactable mobile, contactable email (with verification state), Owner/User level, status and linked logins.
- View the customer's activity log, filtered by linked login and date range, including the channel used.
- View the Home Internet Filter status for customers with a Singnet login.
- Sign out.

### Team Leader (and Team Leader OnBehalf)

- Everything a Customer Care Officer can do.
- Downgrade an Owner to User level.
- Change a customer's contactable email.
- Delink a linked login from a customer account.
- Delete a standalone customer account (scope of "standalone" — see Open Business Decisions).
- Maintain OnBehalf users' customer IDs (subject to confirmation that it is still used).

### OnBehalf User

- Sign in and maintain the customer ID details linked to OnBehalf users (subject to confirmation).

### OnePass Customer (indirect)

- Receive notifications when their account is changed by customer care.
- Complete verification of a changed contactable email through their normal login.

### Business Operations, Support and Reporting

- Every officer sign-in and action recorded in the existing audit trail, with enriched detail.
- A shared reference for each action that is visible to the officer and recorded for support.
- OnePass activity reports with date-range search and export, limited to authorised users (report scope — see Open Business Decisions).

## Note on approach

This is a re-engineering of an existing product. The new portal must reproduce the confirmed current behaviour, fix known defects (silent failures, unenforced roles, broken sorting) and remove obsolete functions. Where current behaviour is unclear, it is listed as an Open Business Decision rather than assumed.

---

# 8. Out of Scope

- Directory (LDAP) data view and "Correct Data" function. This is explicitly obsolete and must not appear in the new portal.
- Changes to the OnePass customer data model or the existing OnePass back-end account services.
- Fixing the root cause of Owner/User synchronisation gaps between billing systems and OnePass.
- Customer care support for digital MFA (the portal must only be ready to accommodate it later).
- Customer self-service functions.
- New officer actions that do not exist today (for example, editing name or identification number).
- Test-only sign-in link generation in production environments.
- Changes to the structure of the existing audit/logging records, beyond adding information within the existing structure.
- Old-style ("legacy OnePass") account screens, assisted password reset and the One Time PIN report, unless confirmed as still needed (see Open Business Decisions).

These may be considered as future product opportunities.

---

# 9. Stakeholders

| Stakeholder                                | Interest                                                                   |
| ------------------------------------------ | -------------------------------------------------------------------------- |
| Customer Care Officers                     | Fast, accurate customer lookup and history to answer customer queries      |
| Customer Care Team Leaders                 | Safe, reliable account corrections with clear outcomes                     |
| OnBehalf Users / Team Leaders (OnBehalf)   | Continued ability to maintain OnBehalf customer IDs                        |
| OnePass Customers                          | Account issues resolved correctly the first time; informed of changes      |
| Support / Production Support Team          | Ability to trace and diagnose failed officer actions                       |
| Operations / Reporting Users               | Reliable activity and customer care action reports                         |
| OnePass Product Team                       | Consistency with OnePass account rules and the upcoming new account system |
| Digital MFA Programme                      | Portal ready to absorb MFA-related customer care needs                     |
| Identity & Access Management               | Correct corporate sign-in and role assignment                              |
| Information Security / Compliance          | Enforced access control, data protection, complete audit trail             |
| Design System / Front-end Standards Owners | Alignment with Singtel's standard digital experience                       |
| Business Leadership                        | On-time delivery, reduced operational risk, maintainable platform          |

---

# 10. Personas

### Persona 1 — Customer Care Officer (CCO)

**Goal:** Understand a customer's OnePass account quickly so they can explain a login or contact-detail problem.

**Needs:**

- Search by whatever identifier the customer provides.
- A clear, uncluttered profile view.
- Activity history with dates and channel.
- Clear guidance when a customer has no account or only an old-style account.

**Pain points:**

- Buttons they cannot use are shown greyed out, which causes confusion.
- Sorting the activity log does not work.
- Error messages are missing or are technical.

### Persona 2 — Customer Care Team Leader (TL)

**Goal:** Correct a customer's account safely and know for certain that the correction worked.

**Needs:**

- Deliberate confirmation before any change.
- An explicit success or failure message for every action.
- Clear reasons when an action is not allowed (for example, "change the contactable email before delinking").
- A reference to quote to support when something fails.

**Pain points:**

- Some actions fail silently ("nothing happens").
- They cannot tell whether a downgrade or delete was applied.
- They have no way to escalate with evidence.

### Persona 3 — OnBehalf User

**Goal:** Keep the customer ID details of OnBehalf users accurate.

**Needs:**

- A list of OnBehalf users with editable customer ID and ID type.
- Confirmation only after data is actually saved.

**Pain points:**

- "Data Saved!" appears before saving actually happens.
- There is no validation and no way back.

### Persona 4 — Support Analyst

**Goal:** Diagnose officer-reported failures quickly.

**Needs:**

- Every action recorded with who, what, when, to whom, the result and a shared reference.

**Pain points:**

- Records have no correlation reference, so investigation relies on guesswork.

### Persona 5 — Report User

**Goal:** Produce activity reports for a date range and export them.

**Needs:**

- Reliable date-range search, paging and export.
- Access limited to authorised users.

**Pain points:**

- Some validation messages never appear.
- Access protection is inconsistent between viewing and exporting.

---

# 11. Product Capability Map

```
                              CCO PORTAL REVAMP
                                     │
     ┌───────────────┬───────────────┼───────────────┬────────────────┐
     │               │               │               │                │
     ▼               ▼               ▼               ▼                ▼
 STAFF ACCESS    CUSTOMER        ACCOUNT         ACTION OUTCOME   OPERATIONS &
 & ROLES         INSIGHT         MAINTENANCE     & TRACEABILITY   REPORTING
     │               │               │               │                │
 Corporate       Customer        Downgrade       Visible success  Customer care
 sign-in         search          Owner → User    / failure        actions report
 Role-based      Profile view    Change          Action           Account activity
 access          Activity log    contactable     reference        reports
 Sign out        Home Internet   email           Enriched audit   Export
 Session expiry  Filter status   Delink login    record           Authorised-only
 MFA-ready       No-account /    Delete          Customer         access
 access model    old-account     standalone      notification
                 guidance        account
                                 OnBehalf user
                                 maintenance
```

---

# 12. End-to-End Primary Journey

```
STAFF SIGNS IN WITH CORPORATE IDENTITY
   │
   ▼
Portal identifies role (Officer / Team Leader / OnBehalf)
   │
   ▼
Staff searches for customer (NRIC/FIN, OnePass ID or email)
   │
   ▼
Portal shows customer profile with role-appropriate actions
   │
   ▼
Staff reviews activity log (optional)
   │
   ▼
Team Leader selects a maintenance action
   │
   ▼
Portal validates eligibility and asks for confirmation
   │
   ▼
Team Leader confirms
   │
   ▼
Portal applies the change and shows a clear outcome with an action reference
   │
   ▼
Action recorded in audit trail; customer notified where applicable
   │
   ▼
Staff sees refreshed profile and closes the interaction (or signs out)
```

---

# 13. Primary Journey Requirements

### 13.1 Sign-in

The staff member needs a single, familiar corporate sign-in with no separate password. The portal must recognise their role immediately and take them to the right starting point: search for Officers and Team Leaders, or the OnBehalf list for OnBehalf users. If access is refused or the session has expired, the message must say so plainly and tell them what to do next.

### 13.2 Customer search

The staff member needs to search using the identifier the customer provides: NRIC/FIN, OnePass ID (email, mobile number or Singnet ID) or contactable email. If there is no match, the portal must say so clearly and distinguish "no OnePass account" from "only an old-style account exists, customer should sign up again".

### 13.3 Customer profile

The staff member needs a single view of the customer's identity details, contactable mobile, contactable email and its verification state, Owner/User level, account status and all linked logins. Only the actions their role permits, and that are valid for this account, should be offered. For example, "Change to User Level" appears only for Owners, and "Home Internet Filter Status" appears only when a Singnet login exists.

### 13.4 Activity review

The staff member needs to see what the customer did (for example, OTP sent or verified, login), when, with which login and through which channel (for example, OnePass, Singpass, MyPortal). They need to filter by linked login and date range and sort the results.

### 13.5 Account maintenance (Team Leader)

The Team Leader needs to understand before acting whether an action is allowed and, if not, why. They must confirm deliberately and must not be able to submit the same action twice by accident.

### 13.6 Outcome and progress

After confirming, the Team Leader needs to see the action progress to a definitive outcome:

```
✓ Action requested
✓ Eligibility checked
✓ Confirmed by Team Leader
● Applying change to customer account
○ Outcome shown (success / failure with reference)
○ Recorded in audit trail
```

On success, the refreshed profile reflects the change. On failure, the officer sees what failed, whether anything was partially applied, the action reference and recommended next steps.

### 13.7 Close

The staff member can start a new search, return to the originating staff portal or sign out.

---

# 14. Business Requirements — Staff Access & Roles

### BR-001 — Corporate Sign-in

Customer care staff shall be able to sign in to the portal using their Singtel corporate identity without a separate portal password.

### BR-002 — Role Recognition

The product shall determine each staff member's portal role (Customer Care Officer, Team Leader, Team Leader OnBehalf, OnBehalf User) from their corporate identity at sign-in.

### BR-003 — Unrecognised Role

The product shall refuse access, with a clear explanation, to a signed-in staff member who holds no recognised portal role.

### BR-004 — Role-based Landing

The product shall take each staff member to the starting point defined for their role after sign-in.

### BR-005 — Enforced Permissions

The product shall refuse every account-changing action requested by a role that is not permitted to perform it, regardless of how the request is made.

### BR-006 — Role-appropriate Actions Only

The product shall offer a staff member only the actions their role is permitted to perform.

### BR-007 — Sign Out

Staff shall be able to sign out of the portal explicitly.

### BR-008 — Session Expiry

The product shall end an inactive staff session after a defined period of inactivity (period **TBD**) and ask the staff member to sign in again.

### BR-009 — Sign-in Audit

The product shall record every sign-in attempt, successful or not, with the staff member's identity and time.

### BR-010 — Return to Staff Portal

Staff shall be able to leave the portal and return to the originating staff knowledge portal.

---

# 15. Business Requirements — Customer Search & Profile

### BR-011 — Search by NRIC/FIN

Staff shall be able to search for a customer by identification number (NRIC/FIN).

### BR-012 — Search by OnePass ID

Staff shall be able to search for a customer by OnePass ID, including email, mobile number and Singnet ID forms.

### BR-013 — Search by Contactable Email

Staff shall be able to search for a customer by contactable email address.

### BR-014 — Mandatory Search Value

The product shall require a search value before performing a search.

### BR-015 — No Account Found

The product shall inform the staff member clearly when no current OnePass account matches the search.

### BR-016 — Old-style Account Guidance

The product shall inform the staff member when only an old-style OnePass account exists and that the customer must sign up for a new OnePass account.

### BR-017 — Customer Profile View

The product shall display the customer's OnePass ID, identification number and type, name, contactable mobile, contactable email, email verification state, Owner/User level, account status and linked logins.

### BR-018 — Archived Account Restrictions

The product shall withhold activity log and email change actions for archived accounts.

### BR-019 — Search Again from Profile

Staff shall be able to start a new search directly from a customer profile.

### BR-020 — Home Internet Filter Status

Staff shall be able to view the Home Internet Filter setting (Child, Teen, Off or No Profile Found) for the customer currently displayed when that customer has a Singnet login.

---

# 16. Business Requirements — Customer Activity Log

### BR-021 — View Activity Log

Staff shall be able to view a customer's recorded activity showing time, event and login used.

### BR-022 — Activity Channel Visibility

The product shall show the channel or client (for example, OnePass, Singpass, MyPortal) through which each activity occurred, where recorded.

### BR-023 — Filter by Linked Login

Staff shall be able to filter a customer's activity log by any one of the customer's linked logins.

### BR-024 — Filter by Date Range

Staff shall be able to filter a customer's activity log by a From and To date.

### BR-025 — Sort Activity

Staff shall be able to sort activity log results by any displayed column.

### BR-026 — Return to Same Customer

The product shall return the staff member to the same customer's profile when they leave the activity log.

---

# 17. Business Requirements — Action Confirmation & Submission

### BR-027 — Pre-action Eligibility Check

The product shall check that a maintenance action is permitted for the customer's current account state before asking for confirmation.

### BR-028 — Explain Ineligibility

The product shall explain in business language why an action cannot be performed when the eligibility check fails.

### BR-029 — Explicit Confirmation

The product shall require the Team Leader to confirm each account-changing action, showing what will change, before applying it.

### BR-030 — Duplicate Submission Prevention

The product shall prevent the same action from being applied twice through repeated submission.

### BR-031 — Up-to-date Account State

The product shall apply an action only if the customer's account has not changed in a way that invalidates the action since it was displayed.

---

# 18. Business Requirements — Account Maintenance Actions

### BR-032 — Downgrade Owner to User

Team Leaders shall be able to change a customer's level from Owner to User.

### BR-033 — Downgrade Applies to All Linked Logins

The product shall apply an Owner-to-User downgrade to every login linked to the customer account.

### BR-034 — Change Contactable Email

Team Leaders shall be able to replace a customer's contactable email with a new email address.

### BR-035 — New Email Pending Verification

The product shall show a newly changed contactable email as unverified until the customer completes verification.

### BR-036 — Verification Guidance

The product shall instruct the Team Leader to tell the customer to log in with their login ID to complete email verification after an email change.

### BR-037 — Previous Email Retained as Linked Login

The product shall keep the previous contactable email as a linked login after an email change.

### BR-038 — Delink Login

Team Leaders shall be able to separate a selected linked login from a customer account.

### BR-039 — Delink Result List

The product shall show the updated list of linked logins after a successful delink.

### BR-040 — Delink Customer Guidance

The product shall remind the Team Leader to tell the customer that a delinked login no longer works with the account.

### BR-041 — Delete Standalone Account

Team Leaders shall be able to delete a standalone customer account that meets the deletion eligibility rule.

### BR-042 — Maintain OnBehalf Users

OnBehalf Users and Team Leaders shall be able to update the customer ID and ID type linked to each OnBehalf user. (Retention **TBD** — see Open Business Decisions.)

### BR-043 — Validate OnBehalf Changes

The product shall validate OnBehalf customer ID changes before saving them.

---

# 19. Core Entity Lifecycle

The core business entity is the **Customer Care Action**, an officer-initiated change to a OnePass customer account.

```
                  CUSTOMER CARE ACTION REQUESTED
                               │
                               ▼
                       ELIGIBILITY CHECK
                        /             \
                       /               \
                      ▼                 ▼
                 ELIGIBLE           NOT ELIGIBLE
                     │              (reason shown)
                     ▼
             AWAITING CONFIRMATION
                /           \
               /             \
              ▼               ▼
         CONFIRMED         CANCELLED
              │           (no change)
              ▼
           APPLYING
         /    |     \
        /     |      \
       ▼      ▼       ▼
 SUCCEEDED  PARTIALLY  FAILED
            APPLIED  (no change)
       \      |       /
        \     |      /
         ▼    ▼     ▼
     OUTCOME SHOWN & AUDITED
```

Supporting lifecycle — **Contactable Email Verification:** `CHANGED (UNVERIFIED) → VERIFIED` (verification completed by the customer at next login).

Exact transition rules are defined in Business Rules (Section 26).

---

# 20. Business Requirements — OnBehalf User Role

### BR-044 — OnBehalf Landing

The product shall take OnBehalf Users directly to the OnBehalf user list after sign-in.

### BR-045 — OnBehalf List View

The product shall display each OnBehalf user's email, customer ID and ID type.

### BR-046 — Save Confirmation Only After Save

The product shall confirm an OnBehalf change as saved only after it has been successfully saved.

### BR-047 — OnBehalf Activity Recording

The product shall record every OnBehalf customer ID change in the activity log.

---

# 21. Business Requirements — Action Outcome Visibility & Traceability

The legacy portal has no fulfilment or third-party execution role. This section covers the portal's central pain point: making the outcome of every officer action visible and traceable.

### BR-048 — Explicit Success Outcome

The product shall display an explicit success message describing what changed after every successful action.

### BR-049 — Explicit Failure Outcome

The product shall display an explicit, business-language failure message after every failed action.

### BR-050 — No Silent Failures

The product shall never end an officer action without displaying an outcome.

### BR-051 — Partial Outcome Disclosure

The product shall tell the officer which parts of an action were applied and which were not when an action is only partially applied.

### BR-052 — Action Reference

The product shall assign each officer action a unique reference that is shown to the officer with the outcome.

### BR-053 — Reference in Audit Trail

The product shall record the action reference in the audit trail so support can locate the action.

### BR-054 — Enriched Audit Record

The product shall record for every action the staff identity, role, action type, target customer, before and after values, outcome and time.

### BR-055 — Refreshed Profile After Action

The product shall show the customer's refreshed profile after a successful action.

---

# 22. Notification Requirements

| Business Event                         | Staff Member Notified on Screen? | Customer Notified?                                                   |
| -------------------------------------- | -------------------------------- | -------------------------------------------------------------------- |
| Sign-in refused / session expired      | Yes                              | No                                                                   |
| Action not eligible                    | Yes                              | No                                                                   |
| Owner downgraded to User               | Yes                              | TBD                                                                  |
| Contactable email changed              | Yes                              | Yes — verification prompt at next login (mechanism owned by OnePass) |
| Contactable email verified by customer | No                               | Yes                                                                  |
| Login delinked                         | Yes                              | Yes — SMS or email (as today)                                        |
| Standalone account deleted             | Yes                              | TBD                                                                  |
| OnBehalf customer ID updated           | Yes                              | No                                                                   |
| Any action failed or partially applied | Yes                              | No                                                                   |

### BR-056 — Customer Notification on Delink

The product shall ensure the customer is notified by SMS or email when a login is delinked from their account.

### BR-057 — Notification Outcome Visibility

The product shall tell the officer if a required customer notification could not be sent.

Exact channel choice and wording for customer notifications are subject to a later business decision.

---

# 23. Cancellation Requirements

### BR-058 — Cancel Before Confirmation

Staff shall be able to cancel any maintenance action before confirming it, with no change made to the customer account.

### BR-059 — No Officer Reversal After Success

The product shall not offer an automatic undo for a completed action. Reversal, where possible, is performed as a new action. (Policy **TBD**.)

### BR-060 — Cancel Records No Change

The product shall leave the customer account unchanged when an action is cancelled.

---

# 24. Feedback Requirements

Not applicable — the portal is an internal staff tool with no ratings or reviews. Staff feedback on the revamp will be collected through business acceptance and post-launch support channels.

---

# 25. Operational Requirements

### BR-061 — Customer Care Actions Report

Authorised report users shall be able to report on customer care actions for a date range, filtered optionally by staff ID, showing who did what, when, to whom and the result.

### BR-062 — Account Activity Reports

Authorised report users shall be able to run the Registered Accounts, Account Statistics and Login reports for a date range. (One Time PIN report retention **TBD**.)

### BR-063 — Report Date Range Limit

The product shall limit report date ranges to a maximum of 60 days.

### BR-064 — Report Date Validation

The product shall reject report searches with a missing From or To date, or a To date earlier than the From date, with a clear message.

### BR-065 — Report Paging

Report users shall be able to page through report results.

### BR-066 — Report Export

Report users shall be able to export report results as a spreadsheet file.

### BR-067 — Report Access Control

The product shall restrict report viewing and export to authorised users only.

### BR-068 — Obsolete Functions Removed

The product shall not provide the directory (LDAP) data view or correction function.

### BR-069 — MFA-ready Access Model

The product shall allow additional staff roles and customer-care actions to be added for digital MFA without redesigning the existing journey.

### BR-070 — Test Sign-in Restricted to Non-production

The product shall make test sign-in aids available only in non-production environments.

---

# 26. Business Rules

## BRULE-001 — Search Field Mandatory

A search can be performed only when the chosen search field has a value.

## BRULE-002 — OnePass ID Interpretation

A OnePass ID containing only digits is treated as a mobile number. A OnePass ID without "@" is treated as a Singnet ID.

## BRULE-003 — View-only Role

Customer Care Officers may view customer information but may not perform any account-changing action.

## BRULE-004 — Team Leader Actions

Only Team Leader and Team Leader OnBehalf roles may downgrade a level, change an email, delink a login, delete an account or maintain OnBehalf users from the customer profile.

## BRULE-005 — Downgrade Eligibility

"Change to User Level" is available only when the customer's level is Owner.

## BRULE-006 — Email Change Validity

A new contactable email must be present, be a valid address, be no longer than 50 characters and differ from the current contactable email.

## BRULE-007 — Email Uniqueness and Limit

A new contactable email already used by another account, or exceeding the permitted number of accounts per email, is refused.

## BRULE-008 — Singnet Email as Contact

A Singnet email may be used as the contactable email only if it is already a verified login on the same account.

## BRULE-009 — Archived Accounts

Email changes and activity log review are not available for archived accounts.

## BRULE-010 — Delink Minimum

An account with only one linked login cannot have a login delinked.

## BRULE-011 — Contactable Email Mandatory

The contactable email cannot be delinked. If it is one of several logins, the contactable email must be changed first.

## BRULE-012 — Non-delinkable Login Types

Certain service login types cannot be delinked and must be escalated to the OnePass administrator (list of types **TBD**).

## BRULE-013 — Delinking the Contact Mobile

If the delinked login is the contactable mobile, the account's contactable mobile is cleared.

## BRULE-014 — Delete Eligibility

Delete is available only for a standalone account (current behaviour: exactly one email login and no other logins). Final definition **TBD** — see Open Business Decisions.

## BRULE-015 — Singnet Logins Not Deletable

Singnet logins must never be deleted through account deletion.

## BRULE-016 — Activity Log Date Filter

If a To date is given, a From date is required. The To date cannot be earlier than the From date.

## BRULE-017 — Report Date Range

Report searches require both dates and may not span more than 60 days.

## BRULE-018 — Confirmation Completeness

An action is applied only after explicit confirmation by a permitted staff member. An action is considered complete only once its outcome has been displayed and recorded.

## BRULE-019 — Action Refusal

An action that fails eligibility, validation or permission checks makes no change to the customer account and is recorded as refused.

## BRULE-020 — Cancellation Depends on State

An action may be cancelled only while it is awaiting confirmation. Once confirmed, it proceeds to an outcome.

## BRULE-021 — Every Action Audited

Every sign-in and every account-changing action, whether successful, failed or refused, is recorded in the audit trail.

## BRULE-022 — Staff Access Scope

Staff may access only the portal functions their role permits. Customer data is accessed only for the purpose of serving that customer.

## BRULE-023 — OnBehalf Scope

OnBehalf Users may access only the OnBehalf user list and may not search or view customer profiles.

## BRULE-024 — Report Access Scope

Only authorised report users may view or export reports.

## BRULE-025 — Customer Access Scope

A customer may only confirm changes to their own account (for example, email verification).

Monetary total transparency and refund-eligibility rules are not applicable — the portal involves no monetary transactions.

---

# 27. Exception Scenarios

### E-001 — Account Service Failure

A back-end account service is unavailable or fails while an action is applied.
**Expected business outcome:**

- No silent failure: the officer sees a clear failure message and the action reference.
- The customer account is left unchanged, or partial changes are disclosed.
- The failure is recorded in the audit trail for support.

### E-002 — Action Refused by Business Rule

The requested action violates a rule (for example, email already used, only one login to delink).
**Expected business outcome:**

- The officer sees the specific business reason and a suggested next step.
- No change is made.

### E-003 — Account Changed Since Displayed

The customer's account changed (for example, by the customer or another officer) after the profile was displayed.
**Expected business outcome:**

- The action is not applied based on outdated information.
- The officer is asked to refresh the profile and retry.

### E-004 — Partial Update Across Linked Logins

A downgrade or update succeeds for some linked logins but not others.
**Expected business outcome:**

- The officer is told exactly which logins were and were not updated.
- The event is recorded for support follow-up.

### E-005 — Unauthorised Action Attempt

A view-only staff member, or a staff member with no recognised role, attempts a restricted action.
**Expected business outcome:**

- The action is refused with a permission message.
- The attempt is recorded.

### E-006 — Session Expired During Action

The staff session expires before an action is confirmed.
**Expected business outcome:**

- The action is not applied.
- The staff member is asked to sign in again.

### E-007 — Customer Not Found / Old-style Account Only

The search returns no current account.
**Expected business outcome:**

- The officer sees which case applies and the guidance to give the customer.

### E-008 — Customer Notification Failure

A delink notification to the customer cannot be sent.
**Expected business outcome:**

- The officer is told the notification failed and advised to inform the customer directly.

### E-009 — Officer Cancels Action

The officer cancels before confirming.
**Expected business outcome:**

- No change is made and the officer returns to the profile.

### E-010 — Supporting Lookup Unavailable

The Home Internet Filter service or activity log is unavailable.
**Expected business outcome:**

- The officer sees that the information is temporarily unavailable, and the rest of the profile remains usable.

---

# 28. User Stories

## Customer Care Officer

### US-001 — Sign In

> As a Customer Care Officer, I want to sign in with my corporate identity so that I can access the portal without a separate password.

### US-002 — Find Customer

> As a Customer Care Officer, I want to search for a customer by NRIC/FIN, OnePass ID or contactable email so that I can find their account using whatever the customer gives me.

### US-003 — View Profile

> As a Customer Care Officer, I want to see a customer's complete OnePass profile so that I can understand their account state.

### US-004 — Review Activity

> As a Customer Care Officer, I want to filter and sort a customer's activity by login, date and channel so that I can explain what happened during their login attempts.

### US-005 — Check Home Internet Filter

> As a Customer Care Officer, I want to see a Singnet customer's Home Internet Filter setting so that I can answer parental-control queries.

### US-006 — Sign Out

> As a Customer Care Officer, I want to sign out so that no one else can use my session on a shared desk.

## Team Leader

### US-007 — Downgrade Owner

> As a Team Leader, I want to downgrade an Owner to User level so that the account reflects a cancelled Singtel subscription that was never synchronised.

### US-008 — Change Contactable Email

> As a Team Leader, I want to change a customer's contactable email so that they can receive account communications at the right address.

### US-009 — Delink Login

> As a Team Leader, I want to delink a login from an account so that a login wrongly associated with the customer is separated.

### US-010 — Delete Standalone Account

> As a Team Leader, I want to delete an eligible standalone account so that an invalid account is removed.

### US-011 — See Clear Outcome

> As a Team Leader, I want to see an explicit success or failure message with a reference after every action so that I know whether the customer's problem is fixed.

## OnBehalf User

### US-012 — Maintain OnBehalf Customer IDs

> As an OnBehalf User, I want to update the customer ID linked to an OnBehalf user so that OnBehalf access is attributed to the right customer.

## Support Analyst

### US-013 — Trace an Officer Action

> As a Support Analyst, I want to locate any officer action by its reference so that I can diagnose failures quickly.

## Report User

### US-014 — Run and Export Reports

> As a Report User, I want to run activity reports for a date range and export them so that I can monitor OnePass and customer care activity.

---

# 29. Acceptance Criteria

### AC-01 — Successful Email Change (happy path)

**Given**

- A Team Leader is signed in.
- A non-archived customer profile is displayed.

**When**

- The Team Leader enters a valid new email that differs from the current one and is not in use.
- The Team Leader confirms the change.

**Then**

- The profile shows the new contactable email as unverified.
- The previous email appears as a linked login.
- A success message with an action reference and the customer verification instruction is displayed.
- The audit trail records the Team Leader, old and new email, outcome, time and reference.

### AC-02 — Refused and Failed Actions

**Given**

- A Team Leader is viewing a customer with only one linked login.

**When**

- The Team Leader attempts to delink the login.

**Then**

- The action is refused with "There is only one OnePass ID and therefore cannot be delinked." (or equivalent business wording).
- No change is made.

**Given**

- A Team Leader confirms "Change to User Level".
- The account service fails.

**When**

- The portal receives the failure.

**Then**

- A failure message with an action reference is displayed.
- The profile still shows "Owner".
- The failure is recorded in the audit trail.

### AC-03 — Role and Activity Visibility

**Given**

- A Customer Care Officer is signed in and viewing a customer profile.

**When**

- The officer views the profile and opens the activity log.

**Then**

- No account-changing actions are offered.
- Any attempt to perform one by other means is refused and recorded.
- The activity log shows time, event, login and channel.
- The activity log can be filtered by date and sorted.

---

# 30. MVP Prioritisation (MoSCoW)

### Must Have

- Corporate sign-in, role recognition and enforced permissions (BR-001 to BR-009).
- Customer search and profile view (BR-011 to BR-019).
- Activity log with filtering, sorting and channel (BR-021 to BR-026).
- Confirmation, eligibility and duplicate prevention (BR-027 to BR-031).
- Downgrade, change email, delink and delete standalone account (BR-032 to BR-041).
- Explicit outcomes, action reference and enriched audit (BR-048 to BR-055).
- Delink customer notification (BR-056, BR-057).
- Cancellation (BR-058 to BR-060).
- Obsolete LDAP function removed (BR-068).

### Should Have

- Home Internet Filter status (BR-020).
- Return to staff portal (BR-010).
- OnePass Reports: Customer Care Actions, Registered Accounts, Account Statistics, Login (BR-061 to BR-067).
- OnBehalf user maintenance (BR-042 to BR-047), subject to confirmation that it is still used.

### Could Have

- MFA-ready access model provisions beyond role extensibility (BR-069).
- One Time PIN report.
- Test sign-in aids for non-production (BR-070).

### Won't Have — MVP

- Directory (LDAP) data view/correction.
- Customer care support for digital MFA.
- Fixing Owner/User synchronisation gaps at source.
- Customer data model changes.
- Old-style OnePass account screens and assisted password reset (unless confirmed).
- New officer actions or customer self-service.

### MVP Capability Sequence & Dependencies

| Stage | Capability/outcome                                                                                                  | Depends on                                                                | Can proceed in parallel with | Stories/requirements                        |
| ----- | ------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- | ---------------------------- | ------------------------------------------- |
| 1     | Confirmed scope and current-behaviour decisions (Delete meaning, OnBehalf, reports, legacy screens)                 | Open Business Decisions 1–6                                               | Stage 2                      | All                                         |
| 2     | Staff sign-in, role recognition, enforced permissions, sign-out                                                     | Corporate identity and role assignment confirmed (OBD 1–2)                | Stage 1                      | US-001, US-006; BR-001–BR-010               |
| 3     | Customer search and profile view                                                                                    | Stage 2; access to existing OnePass account services                      | Stage 4                      | US-002, US-003; BR-011–BR-019               |
| 4     | Action outcome and traceability framework (outcome messages, reference, enriched audit)                             | Agreement on enriched audit content within the existing structure (OBD 9) | Stage 3                      | US-011, US-013; BR-048–BR-055               |
| 5     | Activity log review                                                                                                 | Stage 3                                                                   | Stage 6                      | US-004; BR-021–BR-026                       |
| 6     | Account maintenance: downgrade, change email, delink, delete                                                        | Stages 3 and 4; Delete definition (OBD 4)                                 | Stage 5                      | US-007–US-010; BR-027–BR-041, BR-056–BR-060 |
| 7     | **Smallest complete MVP slice:** sign-in → search → profile → one maintenance action with visible outcome and audit | Stages 2, 3, 4 and at least one action from Stage 6                       | —                            | US-001–US-003, US-007, US-011               |
| 8     | Home Internet Filter status                                                                                         | Stage 3                                                                   | Stages 5–6                   | US-005; BR-020                              |
| 9     | OnePass Reports                                                                                                     | Stage 2; report scope and access decision (OBD 5, OBD 7)                  | Stages 3–8                   | US-014; BR-061–BR-067                       |
| 10    | OnBehalf user maintenance                                                                                           | Stage 2; retention decision (OBD 3)                                       | Stages 3–9                   | US-012; BR-042–BR-047                       |

**Cross-cutting requirements (address throughout, not at the end):** enforced role permissions, explicit outcomes with no silent failures, audit recording, alignment with Singtel's standard design system, accessibility, data privacy of customer personal data, and consistent business-language messages.

---

# 31. Success Measures

### Customer Care Staff

- Percentage of officer actions that end with an explicit outcome (target 100%).
- Number of officer-reported "nothing happened" incidents after launch.
- Average time from search to resolved action.
- Staff satisfaction with the revamped portal.

### Support & Operations

- Percentage of officer-reported failures traceable to an audit record by reference.
- Mean time to diagnose a portal-related support ticket.
- Number of unauthorised action attempts refused (and zero successful unauthorised changes).

### Customers

- Repeat contacts for the same account issue.
- Successful email verification rate after an officer-assisted email change.

### Business / Commercial

- Functional parity: all in-scope legacy capabilities available at go-live.
- Retirement of the legacy portal by the target date (**TBD**).
- Reduction in effort and risk to deliver subsequent changes (for example, MFA readiness).

Specific numerical targets should be agreed with the business sponsor before launch.

---

# 32. Assumptions

1. The existing OnePass back-end account services remain unchanged and are the single source of truth for customer account data. The portal holds no customer data of its own.
2. The existing audit/logging record structure is retained. Additional information is added within that structure only.
3. Staff identity and portal roles are provided by Singtel's corporate identity service, and role assignment is maintained by the Identity & Access Management team.
4. Customer email verification after an email change is performed by OnePass at the customer's next login and is outside the portal.
5. Owner/User synchronisation gaps will continue to exist. The downgrade action remains a manual fallback.
6. The initial release targets a delivery window of approximately 4–5 weeks (exact date **TBD**). Digital MFA support is not part of it.
7. Interface documentation for the existing OnePass account services will be made available to the delivery team.
8. Critical policy details (Delete definition, report scope, OnBehalf retention, session timeout) will be agreed before MVP completion.

---

# 33. Business Constraints

- **Delivery window:** approximately 4–5 weeks for the initial release.
- **No data model change:** customer data and its structure are owned by existing OnePass services and must not be redesigned.
- **Existing audit structure:** the audit record structure must be kept as-is.
- **Corporate identity:** staff access must use Singtel's corporate identity and role assignment.
- **Brand and design standard:** the user interface must use Singtel's standard design system and shared components.
- **Customer data protection:** personal data (NRIC/FIN, contact details) must be handled in line with Singtel data protection policies and applicable regulations, including Singapore's Personal Data Protection Act (PDPA).
- **Network access for reports:** report access is currently limited to approved office networks. Continuation is **TBD**.
- **Upcoming systems:** the portal must coexist with the new OnePass account system and digital MFA (expected around November–December), without depending on them for the MVP.

### Constraints for the Solution Architect (from source input)

The source input states these technology direction constraints. They are recorded here for the Solution Architect and are not business requirements:

- New front-end application: Next.js.
- New back-end application: Spring Boot (current supported major version; exact version **TBD**), replacing the legacy combined JSP/Struts application.
- The front end must use Singtel's Storybook-based standard component package.
- The back end integrates with the existing OnePass back-end services ("router service" and related services) without a direct database connection.
- Staff sign-in is expected via Azure AD (to be confirmed against the current production hand-off).

---

# 34. Dependencies

- Corporate identity and role assignment for all portal roles (Identity & Access Management).
- Existing OnePass account, user, credentials and audit services, and their interface documentation.
- Singnet service for Home Internet Filter status.
- Customer notification capability (SMS/email) used when a login is delinked.
- Singtel design system component package and its owners.
- Existing central logging/audit capability used by support teams.
- Access to the legacy portal source and environments for behaviour comparison.
- Business owner decisions listed in Open Business Decisions.
- Information Security approval of the access model.

Technical implications of these dependencies are out of scope for this document.

---

# 35. Business Risks

| Risk                                                                     | Business Impact                                                     |
| ------------------------------------------------------------------------ | ------------------------------------------------------------------- |
| Undocumented legacy behaviour is missed during re-engineering            | Officers lose a capability they rely on; customers cannot be helped |
| Existing account services return failures that are not distinguishable   | Outcomes cannot be accurately reported, undermining BO-02           |
| Role names or identity integration differ from what is assumed           | Delayed go-live or incorrect permissions                            |
| Ambiguity about Delete (mobile number vs whole account)                  | Irreversible deletion of customer accounts                          |
| 4–5 week window is too short for full parity plus reports and OnBehalf   | Reduced scope or delayed retirement of the legacy portal            |
| Enforcing permissions on the server changes current Team Leader practice | Operational disruption or a surge in escalations                    |
| Interface documentation for existing services is incomplete              | Slower delivery; integration errors                                 |
| New OnePass account system changes service behaviour mid-delivery        | Rework; inconsistent customer data                                  |

---

# 36. Open Business Decisions

1. How do staff sign in to production today, and which roles (exact names) does corporate identity provide for Officer, Team Leader, Team Leader OnBehalf and OnBehalf User?
2. Should view-only officers see disabled actions, or should restricted actions be hidden entirely?
3. Is OnBehalf user maintenance still used and required in the new portal?
4. What does Delete mean: removing a Singnet customer's contactable mobile number (walkthrough), or deleting a whole standalone non-Singnet email account (current behaviour)? Which accounts are eligible?
5. Which OnePass Reports are in scope (Registered Accounts, Account Statistics, Login, Customer Care Actions, One Time PIN)? Who are the report users?
6. Are old-style OnePass account screens and assisted password reset still required?
7. Should report access remain restricted to approved office networks, move to role-based access, or both?
8. Should customers be notified when they are downgraded to User level or their account is deleted?
9. What additional information (action reference, role, channel, outcome detail) may be added to audit records within the existing structure?
10. What session inactivity timeout applies to staff?
11. Who sends the customer email confirmation link today, and is the link-based confirmation step still required?
12. Which service login types cannot be delinked?
13. What is the escalation path when an action fails? Who receives the officer's action reference?
14. What counts as a "successfully completed" action when the customer notification fails?
15. Is reversal of a completed action (for example, re-upgrading to Owner) required, and who may do it?
16. What is the target go-live date and legacy portal retirement date?
17. What numerical targets apply to the Success Measures?

---

# 37. Requirement Traceability

```
Business Objective
   │
   ▼
Business Requirement
   │
   ▼
User Story
   │
   ▼
Acceptance Criteria
   │
   ▼
Product Backlog
   │
   ▼
Business Acceptance
```

| Objective                          | Requirement                                                | User Story                      | Acceptance   |
| ---------------------------------- | ---------------------------------------------------------- | ------------------------------- | ------------ |
| BO-01 Faster, Confident Resolution | BR-034 Change Contactable Email                            | US-008 Change Contactable Email | AC-01        |
| BO-02 Outcome Transparency         | BR-049 Explicit Failure Outcome; BR-050 No Silent Failures | US-011 See Clear Outcome        | AC-02        |
| BO-03 Enforced Role-Based Control  | BR-005 Enforced Permissions                                | US-001 Sign In                  | AC-03        |
| BO-04 End-to-End Traceability      | BR-052 Action Reference; BR-054 Enriched Audit Record      | US-013 Trace an Officer Action  | AC-01, AC-02 |
| BO-05 Functional Continuity        | BR-011–BR-013 Search; BR-068 Obsolete Functions Removed    | US-002 Find Customer            | AC-03        |
| BO-06 Operational Visibility       | BR-061 Customer Care Actions Report                        | US-014 Run and Export Reports   | TBD          |
| BO-07 Sustainable Foundation       | BR-069 MFA-ready Access Model                              | —                               | TBD          |

---

# 38. Product Principles

### Staff First

Design every screen around the officer handling a live customer contact: fast, clear and unambiguous.

### Transparency

Every action ends in a visible, understandable outcome. Silence is never an outcome.

### Least Privilege

Staff can do only what their role permits, and this is enforced, not merely hidden.

### Traceability

Every action can be followed from the officer's screen to the audit record by a shared reference.

### Simplicity

Carry forward what customer care needs and retire what it does not.

### Recoverability

Failures leave customer accounts in a known state and give officers a clear next step.

---

# 39. Definition of Business Acceptance

- Staff sign in with corporate identity and land on the correct starting point for their role.
- Customer Care Officers can search, view profiles and review activity, and cannot change any account.
- Team Leaders can downgrade an Owner, change a contactable email, delink a login and delete an eligible standalone account.
- Every action shows an explicit success or failure outcome with an action reference.
- Every sign-in and action is recorded in the audit trail with enriched detail.
- The activity log supports filtering by login and date, sorting, and shows channel.
- The directory (LDAP) data function is absent.
- In-scope reports (per Open Business Decision 5) run, page and export for authorised users only.
- OnBehalf maintenance works correctly if retained (per Open Business Decision 3).
- The portal follows Singtel's standard design system.
- All agreed MVP acceptance criteria have been satisfied.

---

# 40. What This BRD Deliberately Does Not Define

- Application architecture
- System architecture
- Microservices vs. monolith
- APIs
- Databases
- Cloud providers
- Messaging technology
- Caching
- Infrastructure
- Deployment models
- Programming languages
- Technical security implementation
- Integration architecture
- Technical scalability mechanisms

These decisions are owned by the **Solution Architect**, using this BRD (including the source-input constraints in Section 33) as input.

---

# 41. Approval

| Role                                     | Name | Status  |
| ---------------------------------------- | ---- | ------- |
| Product Owner                            | TBD  | Pending |
| Business Sponsor                         | TBD  | Pending |
| Customer Care Operations Representative  | TBD  | Pending |
| Customer Care Team Leader Representative | TBD  | Pending |
| Production Support Representative        | TBD  | Pending |
| Information Security Representative      | TBD  | Pending |
| OnePass Product Representative           | TBD  | Pending |

---

# Appendix A — Glossary

| Term                                   | Definition                                                                                                 |
| -------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| CCO                                    | Customer Care Officer: a frontline staff member who assists OnePass customers; has view-only portal access |
| CCO Portal                             | The OnePass Customer Care Utility used by customer care staff, plus OnePass Reports                        |
| Team Leader                            | A customer care role permitted to perform account-changing actions                                         |
| Team Leader OnBehalf                   | A Team Leader variant that can also access OnBehalf user maintenance                                       |
| OnBehalf User                          | A role that maintains the customer IDs linked to OnBehalf users                                            |
| OnePass                                | Singtel's customer login identity used across Singtel digital channels                                     |
| OnePass ID                             | A customer's login identifier: email, mobile number or Singnet ID                                          |
| Linked login (Associated ID)           | Any OnePass ID associated with the same customer account                                                   |
| Owner (bill payer)                     | A customer level indicating the customer holds a Singtel subscription                                      |
| User                                   | A customer level for customers who are not bill-paying Owners                                              |
| Downgrade                              | Changing a customer from Owner to User level                                                               |
| Contactable Email / Mobile             | The email or mobile number used to contact the customer and send OTPs                                      |
| Delink                                 | Separating a linked login from a customer account into its own account                                     |
| Standalone account                     | An account with a single login/contact (exact definition — Open Business Decision 4)                       |
| Singnet                                | Singtel's broadband service; Singnet IDs are mailbox-based logins                                          |
| Home Internet Filter                   | A Singnet parental-control setting: Child, Teen, Off or No Profile Found                                   |
| NRIC/FIN                               | Singapore identification numbers for citizens/residents and foreigners                                     |
| Archived account                       | An account in an archived status, for which some actions are withheld                                      |
| Old-style OnePass account              | An account created on the previous OnePass system; login disabled                                          |
| Customer Care Action                   | An officer-initiated change to a OnePass customer account (core entity)                                    |
| Action reference                       | A unique identifier assigned to each officer action for traceability                                       |
| Activity log (Audit Log)               | The record of a customer's OnePass activities                                                              |
| Audit trail                            | The record of officer sign-ins and actions                                                                 |
| Channel / Client                       | The application through which a customer activity occurred (for example, OnePass, Singpass, MyPortal)      |
| LDAP data                              | Obsolete directory data view, removed from scope                                                           |
| Digital MFA                            | Upcoming multi-factor authentication capability for OnePass                                                |
| Eligible / Not Eligible                | Lifecycle state: action passes or fails pre-action checks                                                  |
| Awaiting Confirmation                  | Lifecycle state: action awaits explicit Team Leader confirmation                                           |
| Succeeded / Partially Applied / Failed | Lifecycle states describing the outcome of an applied action                                               |
| MVP                                    | Minimum Viable Product: the smallest release that delivers the core journey                                |
| BRD                                    | Business Requirements Document                                                                             |
| Business Rule                          | A policy constraint governing product behaviour                                                            |
| Acceptance Criteria                    | Given/When/Then conditions used to confirm a requirement is met                                            |

---

# Appendix B — Requirement ID Convention

| Prefix | Meaning                                              |
| ------ | ---------------------------------------------------- |
| BO     | Business Objective                                   |
| BR     | Business Requirement                                 |
| BRULE  | Business Rule                                        |
| US     | User Story                                           |
| AC     | Acceptance Criteria                                  |
| E      | Exception Scenario                                   |
| OBD    | Open Business Decision (numbered list in Section 36) |
| BRD    | Business Requirements Document                       |

---

_This BRD hands the **what** and **why** of the CCO Portal revamp to the delivery and architecture teams, and deliberately leaves the **how** to the Solution Architect._
