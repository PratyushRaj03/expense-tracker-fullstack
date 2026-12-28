# V2 verification and release checklist

Issue [#1](https://github.com/PratyushRaj03/expense-tracker-fullstack/issues/1) · [Draft PR #2](https://github.com/PratyushRaj03/expense-tracker-fullstack/pull/2) · [Setup and accounting](../app/README.md)

## Source and findings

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
- [Desktop landing](screens/index1360.png) · [Mobile landing](screens/index360.png) · [Desktop first use](screens/empty1360.png) · [Mobile first use](screens/empty360.png). Captured with a disposable demo account and test quote. No real financial data.

## Staging and owner smoke checks

- [ ] Identify a separate staging Firebase project and web configuration. The available account listed no clearly marked staging, test or dev project. Never assume the default alias is disposable.
- [ ] Verify project IDs and rules, deploy only to that staging backend, then check cold loads, unauthorized redirects, real reset delivery and authenticated CRUD with two isolated accounts.
- [ ] Repeat all controls on iOS Safari, Firefox and Chrome with keyboard, screen reader, 200% zoom and reduced motion. Check dialog focus after save, Escape and cancel. Test production-sized histories, offline recovery and live exchange provider failure.
- [ ] Verify imported USD-only data beside new INR and JPY entries. Edit descriptions, refresh quotes, change zones, compare range totals, post concurrently in two tabs and inspect long printed reports.
- [ ] Record staging URL, screenshots, error monitoring and sign-off. Keep the PR draft until the owner authorizes release.

## Rollback and source

No bulk write is needed. Existing USD records are read in place. Corrections and new collections are additive. The dashboard creates a missing owner profile on first access. Overall budget writes mirror the USD value for compatibility. Before releasing, preserve the prior Hosting version, rules and a verified database backup. Rehearse restore in a disposable project. If issues appear, freeze writes and restore a compatible UI while retaining v2 ownership and immutability rules. V1 ignores corrections, so do not restore v1 editing against v2 data. Reconcile post-cutover writes in staging before any selective restoration. Never clear live collections.

Unpublished candidate archive from `git archive --format=zip --output=expense-v2-13557c5.zip 13557c5 app` has SHA256 `fcdb3cbce1cf6007173453efb37b78ba0483f3f3ed1f5a113305e09ab7f4523e`. Recalculate against the approved release commit before publishing.

The documented npm run test:emulators command also passed from cold start with the default demo ports, including 45 rules checks and the full browser run. The emulators exited after testing.
