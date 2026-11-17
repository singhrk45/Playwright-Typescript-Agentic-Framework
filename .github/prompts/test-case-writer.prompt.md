---
name: "Write Test Cases"
description: "Generate acceptance-criteria-traceable test cases from a Jira issue (key or link, read with the credentials in atlassian.env), a Confluence requirements page, the project BRD file, and/or UI wireframes using the Test Case Writer agent, and save them as an Excel workbook in the test cases folder."
argument-hint: "[jiraKey=ABC-123 or <Jira ticket link>] [confluencePage=<page URL, page ID, or SPACE:Title>] [brdFile=BRD or <other BRD file path>] [wireframes=<wireframe names, numbers, or all>]"
agent: "Test Case Writer"
---

Use the Test Case Writer agent to create an Excel workbook of test cases from the Jira ticket (key or link), Confluence page, BRD file, and/or wireframes provided in the prompt arguments.

Follow the agent's instructions and its `create-test-cases` skill. If no source reference was provided, ask the user for a Jira key or ticket link, a Confluence page URL, page ID, or `SPACE:Title`, a BRD file (`BRD` for the project-level `business_requirements_document.md`), or wireframes (names, numbers, or `all`).
