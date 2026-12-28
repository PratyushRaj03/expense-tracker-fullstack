# Architecture

## Application

Expense Tracker v2 is a static, client-side application with Firebase backend
services. It uses HTML5, CSS3 and vanilla JavaScript ES modules. There is no
frontend framework or application server.

Public routes:

- `index.html` — marketing landing
- `login.html` — account sign-in
- `signup.html` — account creation
- `forgot-password.html` — password reset request
- `dashboard.html` — authenticated ledger
- `404.html` — Hosting not-found route

The `app/js/` modules separate:

- `access.js` — account forms and auth UI
- `dashboard.js` — dashboard state, DOM and Firestore operations
- `finance.js` — civil dates, money, grouping, recurrence and report logic
- `security-utils.js` — escaping, CSV protection and rate limiting
- `auth-errors.js` — Firebase auth error text
- `firebase-config.js` — sanitized public Firebase configuration

## Data model

Firestore data is owner-scoped:

```text
users/{uid}
users/{uid}/expenses/{expenseId}
users/{uid}/budgets/{category}
users/{uid}/schedules/{scheduleId}
```

The profile contains account metadata and reporting preferences. Expenses
preserve original integer units, currency, exchange basis, quote time and a
USD-compatible amount. Corrections replace only the effective basis. Legacy
USD records remain readable without inventing an original currency.

Budgets are independent overall/category limits. Schedules contain a review
anchor, frequency and immutable posting parameters. Posting uses deterministic
IDs and a transactional cursor to prevent duplicate occurrences.

## Calculation flow

One owner-scoped expenses read supplies the dashboard snapshot. `finance.js`
then performs:

- strict ISO civil-date parsing
- range and month grouping
- integer-unit conversion and line rounding
- dashboard and report totals
- recurring schedule review
- CSV and printable report rows

The UI does not recalculate a different total for CSV or PDF. Invalid legacy
dates are excluded and shown for manual repair.

## Hosting and build

`app/build.js` creates `dist/` from an explicit allowlist of 16 files. It
rejects unexpected files, symlinks and development paths. The deployment hook
requires an external public Firebase web configuration and compares its project
ID to `GCLOUD_PROJECT`.

The generated Hosting bundle contains the public application, styles, assets,
and modules. Source configuration remains sanitized.

## Security

- Firestore rules enforce UID ownership and strict field/type validation.
- Profile deletion is denied by client SDK.
- Expense updates allow only the intended mutable fields.
- CSV formula injection and HTML/XSS escaping are tested.
- CSP, HSTS, frame denial, referrer policy and permissions policy are set by
  Hosting headers.
- Authentication is handled by Firebase Auth.
- No service account or admin key is stored in the repository.

## External services

- Firebase Auth
- Cloud Firestore
- Firebase Hosting
- `open.er-api.com` live exchange provider
- Google Firebase SDK modules from `www.gstatic.com`

When live quotes fail, the app retains USD reporting and reports the provider
failure. It does not synthesize a historical exchange rate.

## Testing

The test suite covers:

- civil dates and time-zone changes
- money precision, corrections and legacy records
- recurrence and idempotent posting
- CSV and report consistency
- security utilities
- Firestore owner isolation and schema rules
- browser CRUD, focus, responsive layouts and accessibility
- large histories and multi-page reports

See [verification evidence](V2_VERIFICATION.md) for the exact passed checks and
environment limits.
