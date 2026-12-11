# Cypress living BDD reference

Feature files are organized by durable product capability, not by sprint or test-run order. Each feature keeps a user story, and each `Rule` groups scenarios that demonstrate one business rule. A scenario should describe one observable behavior and be runnable on its own.

## Feature map

- `authentication/`: sign-in, multi-factor, registration, and external connectors.
- `authorization/`: client applications, roles, membership, and role-derived access.
- `users/`: account management, security methods, and assigned applications.
- `security-events/`: audit log review.
- `public-information/`: public help, terms, and privacy pages.
- `workspace/`: dashboard overview.

Use a short `Background` only for context shared by every scenario in its scope. Use a `Scenario Outline` when the behavior is the same and only example data changes. Keep steps in business language; UI labels are acceptable when they are part of the user's action, but avoid selectors and test implementation details.

## Tags

- `@e2e` identifies browser-driven end-to-end scenarios.
- `@smoke` is reserved for a small set of essential journeys.
- `@security` identifies authentication, authorization, and account-protection behavior.
- `@planned` marks behavior not supported by the current application and is excluded from the default run.
- `@api` is reserved for future API-level scenarios; current scenarios exercise the browser application.

When a backlog is available, link a feature to its approved story using one `@story-<id>` tag. No backlog or story identifiers are currently present in this repository, so the existing user-story descriptions are retained without invented IDs.

## Living documentation

The GitHub Actions test workflow builds the app with mock mode enabled, runs the Gherkin scenarios, and generates `cypress/reports/LivingDoc.html` from the feature files and Cucumber results. Download the `living-test-documentation` artifact from the completed workflow run to browse feature rules, scenario steps, example outcomes, and planned cases. The report reflects the current run and does not maintain historical trend analytics. To regenerate the report locally after an E2E run, use `npm run test:living-doc`.
