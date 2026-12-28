# Expense Tracker v2.1

Expense Tracker is a privacy-focused personal finance application for recording
expenses, preserving their original currency, planning category budgets,
reviewing recurring purchases and exporting monthly reports.

- [Live application](https://expense-tracker-app-fb8cc.web.app/)
- [Latest release](https://github.com/PratyushRaj03/expense-tracker-fullstack/releases/tag/v2.1.0)
- [v2.0.1 release](https://github.com/PratyushRaj03/expense-tracker-fullstack/releases/tag/v2.0.1)
- [v2.0.0 release](https://github.com/PratyushRaj03/expense-tracker-fullstack/releases/tag/v2.0.0)
- [Repository](https://github.com/PratyushRaj03/expense-tracker-fullstack)

## Current release

[Download the sanitized v2.1.0 source](https://github.com/PratyushRaj03/expense-tracker-fullstack/releases/download/v2.1.0/expense-tracker-fullstack-v2.1.0.zip) · [SHA-256](https://github.com/PratyushRaj03/expense-tracker-fullstack/releases/download/v2.1.0/expense-tracker-fullstack-v2.1.0.zip.sha256)

The production application is v2.1.0. The complete premium redesign includes
a new semantic design system, responsive sidebar, mobile navigation,
glass controls, redesigned account screens and a reorganized finance
workspace. The v2.0.1 and v2.0.0 source archives remain published for history.

## Product highlights

- Separate public landing, sign-in, registration, reset and dashboard routes
- Owner-isolated Firebase Authentication and Cloud Firestore data
- Strict civil-date handling and integer minor-unit money calculations
- Original-currency preservation, recorded exchange basis and explicit corrections
- Shared ledger, dashboard, CSV and printable PDF calculations
- Category budgets, recurring expense schedules and idempotent posting
- Date ranges, text search, pagination, undo and date repair
- Accessible native dialogs, keyboard focus return and chart text equivalents
- Premium responsive interface with light/dark themes
- Collapsible desktop sidebar and mobile-first navigation
- Glass controls, layered surfaces and restrained micro-interactions
- Isolated Hosting build containing only the approved public files

## Technology

- HTML5, CSS3 and vanilla JavaScript ES modules
- Firebase Authentication and Cloud Firestore
- Firebase Hosting with strict CSP, HSTS and anti-cache headers
- `open.er-api.com` for live exchange quotes with USD-only fallback
- Node.js tests for finance, security utilities and Firestore rules
- Playwright Core with Chrome, Firefox and WebKit for browser verification
- Axe for automated accessibility checks

No frontend framework, database server, bank integration or paid service is
required.

## Screenshots

| Desktop landing | Mobile landing |
| --- | --- |
| ![Expense Tracker desktop landing](docs/screens/index1360.png) | ![Expense Tracker mobile landing](docs/screens/index360.png) |

| Desktop dashboard | Mobile dashboard |
| --- | --- |
| ![Expense Tracker desktop dashboard](docs/screens/dashboard1360.png) | ![Expense Tracker mobile dashboard](docs/screens/dashboard360.png) |

| Desktop dashboard, dark | Mobile dashboard, dark |
| --- | --- |
| ![Expense Tracker dark desktop dashboard](docs/screens/dashboard-dark1360.png) | ![Expense Tracker dark mobile dashboard](docs/screens/dashboard-dark360.png) |

The screenshots show the approved staging design with an empty ledger. The
production landing page matched both reference sizes during release verification.

## Documentation

- [Installation and Firebase configuration](docs/INSTALLATION_AND_CONFIGURATION.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Deployment and rollback](docs/DEPLOYMENT_AND_ROLLBACK.md)
- [Workflow and closure status](docs/EXPENSE_TRACKER_V2_WORKFLOW.md)
- [Verification evidence](docs/V2_VERIFICATION.md)
- [Application setup and accounting](app/README.md)
- [Changelog](CHANGELOG.md)
- [Release checksums](https://github.com/PratyushRaj03/expense-tracker-fullstack/blob/v2.1.0/CHECKSUMS.md)

## Local development

Run commands from `app/`:

```bash
npm ci
npm test
npm run build
npm run test:emulators
```

The emulator command uses a disposable demo project and loopback ports. See
[installation and configuration](docs/INSTALLATION_AND_CONFIGURATION.md) for
Node, Java, Firebase CLI and external web configuration requirements.

## Security and privacy

- Firestore rules enforce owner-only access and strict schema validation.
- Client data is escaped and CSV formula injection is mitigated.
- Hosting uses CSP, HSTS, frame denial, referrer policy and permissions policy.
- Firebase web configuration is public by design and is injected from an
  external file only during deployment; no service account or admin key is
  stored in the repository.
- Live user records are never cleared or bulk-migrated by the application.
- The repository and v2 release assets contain no authentication export,
  service account key or private user data.

## Known limitations

- Native iOS Safari was not available in the Windows validation environment.
- Manual screen-reader validation was not available; automated Axe checks
  passed.
- Actual password reset email receipt could not be verified without mailbox
  access. The reset request and generic UI were verified in staging.
- Production volume benchmarks are not available.
- The app does not connect to bank accounts or execute financial transactions.

See [verification evidence](docs/V2_VERIFICATION.md) for passed checks and
honest limitations.

## Historical v1

The v1.0.0 source archive and release remain available for history:

- [v1.0.0 release](https://github.com/PratyushRaj03/expense-tracker-fullstack/releases/tag/v1.0.0)
- [v1.0.0 source archive](https://github.com/PratyushRaj03/expense-tracker-fullstack/releases/download/v1.0.0/expense-tracker-fullstack-source-v1.0.0.zip)

The current v2 application and documentation supersede the v1 showcase
description. Historical v1 details are retained in the changelog and checksums.
