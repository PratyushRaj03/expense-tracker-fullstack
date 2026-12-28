# Expense Tracker v2 application

This directory contains the v2 application source and test suite. Run commands
here.

## Setup

```bash
npm ci
npm test
npm run build
```

See [installation and configuration](../docs/INSTALLATION_AND_CONFIGURATION.md)
for Node, Java, Firebase CLI and external web configuration requirements.

## Verification

```bash
npm test
npm run test:rules
npm run test:emulators
npm run test:release
```

The emulator suite uses a disposable demo Firebase project. The release suite
uses local Auth/Firestore emulators plus the live exchange provider.

## Application routes

- `/` — public landing
- `/login.html`
- `/signup.html`
- `/forgot-password.html`
- `/dashboard.html`
- `/404.html`

## Accounting

- ISO calendar strings remain civil dates; range filters include both ends.
- New entries store integer units, currency, units-per-USD basis, quote time and
  a USD-compatible amount.
- JPY uses whole yen; the other supported currencies use hundredths.
- Description edits preserve original and correction bases.
- Live reporting quotes convert through the saved USD basis.
- Missing live quotes retain USD reporting only.
- Legacy USD records retain their stored amount without inventing an original
  currency.

## Data and features

- One owner expenses read feeds dashboard, filters and reports.
- Ledger rendering starts with 50 rows.
- Category budgets and overall budget are independent.
- Weekly/monthly schedules post on review with deterministic IDs.
- CSV and printable PDF use the same report rows and rounding policy.
- Invalid legacy dates require manual repair before export.
- No automatic bulk migration or bank import exists.

## Hosting build

`npm run build` creates `dist/` from an explicit allowlist. The deployment hook
requires `FIREBASE_WEB_CONFIG_FILE` and `GCLOUD_PROJECT`, checks project
matching, and injects only six public web fields.

See [architecture](../docs/ARCHITECTURE.md),
[deployment and rollback](../docs/DEPLOYMENT_AND_ROLLBACK.md), and
[verification evidence](../docs/V2_VERIFICATION.md).

## v2.1 premium redesign

The v2.1 branch replaces the v2.0 interface without changing financial or
backend behavior. It adds a new semantic design system, responsive sidebar,
mobile navigation, glass controls, chart and summary layouts, account screens,
dialogs, loading states and 404 presentation.

The staging preview is:

https://expense-v2-stage-20261228.web.app/

The approved v2.1 design is deployed to the existing production URL:

https://expense-tracker-app-fb8cc.web.app/
