# V2 verification and release checklist

Issue [#1](https://github.com/PratyushRaj03/expense-tracker-fullstack/issues/1) · [Merged PR #2](https://github.com/PratyushRaj03/expense-tracker-fullstack/pull/2) · [Setup and accounting](../app/README.md)

## v2.1.0 release verification

The approved redesign merged in #4, the reCAPTCHA image policy in #5, and the release documentation in #6. The application baseline is `de79be16e124baff5babf129d9842b76c1be521e`. Production Hosting version `73b4b068c49746e6` was retained.

- All 18 non-configuration files in the Hosting build matched production, staging and source after text line-ending normalization. Each served configuration identified its own project. Production permits the reCAPTCHA image origin.
- Read-only Chrome checks at 1360 × 900 and 360 × 800 covered landing, sign-in, signup, password recovery, 404 and guest dashboard redirects. No horizontal overflow or console errors were observed. Both landing views and four desktop account/error views matched the committed references. Separate mobile account/error references were unavailable.
- Authenticated production CRUD, budget, recurrence, conversion, export and reset-request results come from the earlier [v2.1 smoke record](EXPENSE_TRACKER_V2_WORKFLOW.md). The closure pass did not sign in or change user data. Dashboard screenshots are staging references.
- The release retains the v2 schema. No migration or deployment is required to publish these artifacts. Native iOS Safari, manual screen-reader checks and inbox delivery remain unverified.

## Historical v2.0 source and findings

The original checkout was clean on backup/full-history at c058b13. The public main and v1.0.0 tag pointed at c11c04b. Development started on the remote feature tip de8d11f in its own worktree. Downloaded the [release asset](https://github.com/PratyushRaj03/expense-tracker-fullstack/releases/download/v1.0.0/expense-tracker-fullstack-source-v1.0.0.zip) and calculated SHA256 before extraction.

`c5fe42956b4cce2a500da06e6cd82186ceb6921c8c7b4adb063438dbbcaf7e98`

Compared with c058b13, the release JS differs in the sanitized Firebase configuration and example. Inspected public Hosting assets. The deployed dashboard script matched after whitespace normalization. Login and dashboard HTML used a cube in place of the release logo and omitted its SVG favicon. No production sign-in or data access.

| Finding | Evidence in verified source | V2 handling |
| --- | --- | --- |
| Day shifts | Instant parsing of date-only strings in budget, charts, display and filters | Strict civil dates, local today and inclusive calendar filters |
| Lost original and repricing | USD rounded to cents on save, edit recalculated from converted display | Immutable original and explicit correction with rate, integer units and timestamp |
| Duplicate reads | Both monthly spending and ledger called getDocs | One expenses read per refresh, in-memory grouping and incremental display |
| Report discrepancies | Separate display, CSV and PDF calculations | Single line-rounding policy and a shared preview table |
| Access and input validation | Owner paths existed, updates allowed unknown fields and date regex accepted impossible days | Strict diffs, basis validation and calendar rules. Retained CSV quoting, escaped text, CSP and inactivity handling |
| Missing workflows | Single monthly budget and immediate exports | Independent category limits, reviewed recurring postings and report preview |

## Screen and control inventory

| V1 surface | Controls and states | Replacement |
| --- | --- | --- |
| index.html | Email, password visibility, remember email, submit, signup/reset links, invalid credentials, timeout and cooldown | Public root, separate login.html and account navigation |
| signup.html | Name, email, password and confirmation visibility, terms and privacy dialogs, consent, validation, submitting and failure | Shared account form, disclosure sections and consent |
| forgot-password.html | Email, reset, cooldown, success and back link | Generic reset response, back to sign-in |
| dashboard.html | Session loading and redirect, currency, theme, sign out, all-time and monthly totals, category count, category and month charts | Overview, filtered totals and accessible category/month bars, settings and sign out |
| Expense form and ledger | Amount, date, category, description, save, edit, cancel, delete confirmation, all/today/week/month filters, category selector, loading, errors and empty results | Native dialogs, quick add, date bounds, text search, paging, retry, undo, first use and date repair |
| Budget and export | Overall amount, set, save, cancel, warning, CSV and PDF | Limits and recurring sections, confirmation and export preview |
| 404 | Static hosting error | Linked return home |

The original dashboard used 1100, 820 and 540 px breakpoints. V2 uses 900, 760 and 580 px plus fluid type and flexible wrapping. Serif headings distinguish editorial sections from tabular system numerals. Forest marks primary actions, terracotta highlights warnings, and text carries the meaning independently of color. Motion respects reduced-motion settings.

MarketFlow public Chrome inspection reached sign-in/create-account choices, password recovery, visibility and Google sign-in controls. No account was created there. Authenticated interactions were unavailable. V2 retains its own email-based flows and original layout. No private features were inferred.

## Evidence

- Baseline JS syntax, 27 utility checks and 29 rules checks passed. Initial direct rules execution had no emulator. The sandbox then blocked loopback and returned 503. A separate demo emulator succeeded.
- V2 passed six finance tests including 10,000 lines, mixed data, leap days, midnight in Kolkata and Los Angeles, quote changes, snapshot import, corrections, recurrence and CSV. All 27 security utility and 45 Firestore checks passed.
- Headless Chrome with local Firebase Hosting, Auth and Firestore tested signup, reset for an unknown address, sign-out and login, create/edit/reload/delete/undo, account terms, budgets and threshold changes, recurring preview/post/retry/edit/stop, filters, pagination, dark mode and keyboard dialogs. Rates were fixed test inputs. The 404 request and unknown-account reset returned expected HTTP errors with usable UI.
- The report fixture yielded USD 12.00 in dashboard, CSV and parsed PDF. A separate 55-row leap-day export yielded JPY 8,250 across four PDF pages. The test checks all 55 rows and last-page total. An earlier run forced screen media and printed the dashboard. Explicit print media and a normal-flow print table are now covered.
- Axe found no violations on the tested public pages, empty and dark dashboard, expense dialogs and report after animations settled. Width checks at 360, 768 and 1360 px found no document overflow. This does not certify WCAG compliance. Browser tests grant the local origin loopback access. Production CSP remains in place.
- [Desktop landing](screens/index1360.png) · [Mobile landing](screens/index360.png) · [Desktop first use](screens/dashboard1360.png) · [Mobile first use](screens/dashboard360.png). Captured with a disposable demo account and test quote. No real financial data.

## Staging and owner smoke checks

- [x] Created separate staging project `expense-v2-stage-20261228` and
  web configuration.
- [x] Deployed only to staging and verified cold loads, redirects,
  authenticated CRUD and account isolation.
- [x] Verified reset request and generic UI. Actual email receipt requires
  mailbox access.
- [x] Verified Firefox, Chrome and Windows WebKit with keyboard, 200% zoom,
  reduced motion and Axe.
- [x] Verified mixed currencies, live provider behavior, concurrent posting,
  large histories and printed reports in existing emulator evidence.
- [ ] Native iOS Safari and manual screen-reader checks require unavailable
  devices/assistive technology.

## Rollback and source

No bulk write is needed. Existing USD records are read in place. Corrections and new collections are additive. The dashboard creates a missing owner profile on first access. Overall budget writes mirror the USD value for compatibility. Before releasing, preserve the prior Hosting version, rules and a verified database backup. Rehearse restore in a disposable project. If issues appear, freeze writes and restore a compatible UI while retaining v2 ownership and immutability rules. V1 ignores corrections, so do not restore v1 editing against v2 data. Reconcile post-cutover writes in staging before any selective restoration. Never clear live collections.

Unpublished candidate archive from `git archive --format=zip --output=expense-v2-13557c5.zip 13557c5 app` has SHA256 `fcdb3cbce1cf6007173453efb37b78ba0483f3f3ed1f5a113305e09ab7f4523e`. Recalculate against the approved release commit before publishing.

The documented npm run test:emulators command also passed from cold start with the default demo ports, including 45 rules checks and the full browser run. The emulators exited after testing.

## Release verification update · 0a73edb

The owner authorized merge and deployment conditional on passing mandatory checks. The following results apply to the feature branch and the disposable Firebase emulator project.

- [x] Confirmed the complete allowlisted Hosting output, including the redesigned root, account routes, dashboard, 404, styles and application modules. Compared all 15 responses byte for byte and verified 9 denied development paths. The previous root-based Hosting emulator exposed development files. The new build isolates them and tightens script CSP.
- [x] Verified the deployment hook refuses missing or mismatched project settings using synthetic configuration. The generated client contains only six public web fields. The tracked source retains placeholders.
- [x] Verified the 45 Firestore rule checks and authenticated Chrome regression, CSV and four-page PDF checks on the isolated bundle.
- [x] Chrome, Firefox and Windows WebKit passed the live provider checks with INR and JPY, preservation of the original quote across edits and refresh, provider failure, offline retry, guest redirect, keyboard focus return, reduced motion, 200% CSS zoom and axe. Chrome used Los Angeles time and Firefox and WebKit used Kolkata time. WebKit needed long polling against the local Java emulator. This result does not establish native iOS Safari behavior.
- [x] Two tabs submitting the same occurrence produced one expense and one stale-schedule warning. The local 2,504-entry run verified pagination, range filtering and the browser accessibility tree. Imported legacy entries and long reports are covered by the Chrome regression.
- [ ] Remote Firebase access remains blocked. The authenticated CLI account lists only an unrelated project. Production Hosting returned HTTP 403. No staging configuration or repository deployment environment was available. No unrelated project was used.
- [ ] Pending remote staging with two real isolated accounts, reset email delivery, native iOS Safari and screen-reader checks, backup and rollback rehearsal, monitoring, and final production verification. MarketFlow private access is still unavailable. Keep PR #2 and issue #1 open until the release conditions are met.

The 13557c5 checksum above is historical. Generate the publication archive from the approved merge commit. No production configuration or customer records were copied into the candidate.

## Final closure · v2.0.1

The remaining production and documentation closure checks were completed
without modifying live user records.

- [x] Created isolated staging project `expense-v2-stage-20261228` without
  billing.
- [x] Deployed v2 Hosting and Firestore rules to staging.
- [x] Verified remote Chrome, Firefox and Windows WebKit staging flows.
- [x] Verified authenticated CRUD, account isolation and reset request.
- [x] Verified responsive layouts at 360, 390, 768 and 1366 px.
- [x] Verified landing SEO metadata, same-origin links and Axe.
- [x] Rehearsed rollback by restoring prior v1 and v2 Hosting versions.
- [x] Deployed production Hosting and rules to
  `expense-tracker-app-fb8cc`.
- [x] Verified production cold load, authenticated CRUD and cleanup.
- [x] Removed disposable production and staging test accounts and profiles.
- [x] Verified release archives v1.0.0, v2.0.0 and v2.0.1 SHA256 values.
- [x] Published v2.0.1 after the final SEO QA found a missing Open Graph image.
- [x] Updated GitHub documentation and closed issue #1.

The following remain unavailable in the Windows environment:

- Native iOS Safari compatibility
- Manual screen-reader accessibility
- Actual password reset email receipt and recovery

The reset request and generic UI passed staging. Receipt and recovery require
mailbox access and are not marked passed.
