# Expense Tracker v2

Run commands from `app/`. This branch keeps the original showcase one level up. The v1 manual remains available at commit 460f7d7.

## Local verification

Use Node 22.20 or newer, npm, Chrome, Java 21+ and the Firebase CLI on PATH. Install with `npm ci`. Run `npm test` for calendar, money, recurrence, snapshot and security utility checks. Run `npm run test:emulators` on free loopback ports 8080, 9099 and 5100. This starts a disposable demo project, clears its test Firestore data, runs ownership checks, and exercises Chrome with real emulator authentication and database calls. Keep this separate from any persistent development data.

For already-running emulators use `node tests/security-rules.test.js` followed by `npm run test:browser`. Set RULES_PORT if Firestore uses a different local port. The browser test injects the demo SDK configuration, allows loopback connections in the test response only, uses a fixed exchange-rate feed and writes screenshots to docs/screens. Firebase SDK imports need network access. The unknown reset address and missing-page checks can produce expected HTTP 400 and 404 responses.

## Hosting and release verification

Run `npm run build` to generate the local test bundle. Firebase Hosting serves only the 15 approved files in dist/. Do not edit generated files. Source configuration stays sanitized. The predeploy hook requires FIREBASE_WEB_CONFIG_FILE to point to an external JSON file containing only the selected project's web app settings. It compares projectId to the Firebase CLI target and copies six public web fields into the generated module. It rejects missing configuration and mismatched projects. Never supply an admin key or service account.

Install Playwright's Firefox and WebKit browsers with `npx playwright-core install firefox webkit`. Run `npm run test:release` for the live exchange provider, blackout, offline recovery, mixed currencies, concurrent posting, large history and accessibility checks against disposable demo Auth and Firestore. Windows WebKit uses long polling for the local emulator. Test traffic stays on loopback apart from SDK downloads and the public rate feed.

Before remote staging, confirm the isolated project's web app, email provider, domains, App Check, rules and indexes. Use separate web configuration files and explicit CLI targets for staging and production. Preserve the existing Hosting version and database backup. Follow the release gates in the verification document.

Open the root for the public page, /login.html for existing accounts and /dashboard.html for the authenticated ledger. A signed-in visitor can open the dashboard directly. Alt+N opens a new purchase. Settings changes the reporting currency, exchange rates and device theme. The account signs out after 20 minutes of inactivity.

## Accounting and operations

- ISO calendar days stay as strings. Date ranges include both ends. The current month includes every recorded day in that month. Last 7 days includes today.
- A new entry has integer units, currency, units-per-USD rate, quote time and a USD amount for compatibility. USD uses parity. JPY uses whole yen and the other six currencies use hundredths. An explicit correction replaces only the effective basis, leaving the initial record intact. Description edits preserve both bases.
- The original currency uses its exact units. Foreign reporting converts through the saved USD basis at the displayed reporting quote. Half ties round up per positive line. The dashboard sums the same integers as the report. A missing feed leaves USD available. Legacy rows retain their actual stored USD amounts. Unknown originals stay unknown.
- Every refresh reads the owner's expenses once. Filters and charts use that snapshot. Rendering starts with 50 ledger rows. Network reads still scale with ledger size. No production volume benchmark was available.
- Limits repeat each calendar month. Overall and category comparisons are independent. Warnings at 80% and 100% appear in the app. Category limits are never added to the overall limit.
- Weekly and monthly schedules post on review. Monthly dates clamp to month end and regain their anchor afterwards. Review processes up to 100 dates. Deterministic IDs, existing-document checks and a transactional cursor protect retries. Edit affects future postings. Stop retains posted entries. Review again for longer backlogs.
- Report preview, CSV and browser Print / Save PDF share the same rows. CSV escapes formulas and quotes. Invalid legacy dates need manual repair before export. There is no automatic bulk migration or bank import.

See [verification and rollback](../docs/V2_VERIFICATION.md) before any release.
