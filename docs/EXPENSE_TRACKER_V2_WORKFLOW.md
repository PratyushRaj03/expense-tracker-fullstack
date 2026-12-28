# Expense Tracker v2 workflow and closure status

Status: **CLOSED — implementation, production deployment, patch release and
documentation complete**.

Live application:

https://expense-tracker-app-fb8cc.web.app/

Latest release:

https://github.com/PratyushRaj03/expense-tracker-fullstack/releases/tag/v2.1.0

## Implemented

- Separate public landing, account pages and accessible editorial dashboard
- Strict civil-date and integer-money handling
- Immutable original currency, recorded exchange basis and explicit corrections
- Single-snapshot ledger summaries and report consistency
- Category budgets and recurring expense schedules
- Idempotent schedule posting and stale-schedule handling
- Search, filters, paging, undo, date repair and accessible native dialogs
- Responsive light/dark interface and chart text equivalents
- Owner-scoped Firestore schema and isolated Hosting allowlist
- Landing Open Graph social preview added in v2.0.1

## Verified

- Finance unit tests: 6 passed
- Security utility tests: 27 passed
- Firestore rules tests: 45 passed
- Local emulator Auth/Hosting/Firestore browser suite passed
- Chrome, Firefox and Windows WebKit release checks passed
- Remote isolated staging CRUD, account isolation and reset request passed
- Remote staging responsive checks at 360, 390, 768 and 1366 px passed
- Remote staging Axe checks passed with zero violations
- Production cold load, authenticated CRUD and cleanup passed
- Production responsive, SEO, broken-link and console checks passed
- Production Axe checks passed with zero violations
- Rollback rehearsal restored prior v1 and v2 Hosting versions
- Release archives v1.0.0, v2.0.0 and v2.0.1 SHA256-verified

## Production deployment

- PR #2 merged.
- v2.0.0 published and unchanged.
- Production Hosting and Firestore rules deployed to
  `expense-tracker-app-fb8cc`.
- PR #3 merged.
- v2.0.1 patch published for the landing Open Graph image defect.
- Production Hosting redeployed with the patch.
- Live user records were not modified.

## Documentation completion

- README updated for current v2 architecture and release links
- Changelog updated with v2.0.0 and v2.0.1
- Checksums updated and verified
- Installation/configuration guide added
- Architecture guide added
- Deployment/rollback guide added
- Workflow and verification evidence updated
- Desktop/mobile screenshots recaptured

## Outstanding manual verification

The following cannot be marked passed in the current Windows environment:

- Native iOS Safari compatibility
- Manual screen-reader accessibility
- Actual password reset email receipt and recovery

The reset request and generic UI were verified in staging. The target mailbox
was not available, so receipt and recovery remain an owner-operated check.

## Trello status

The Trello board was not accessible with the available credentials (HTTP 401).
The exact status changes required are:

- Move Expense Tracker v2 implementation card to Done.
- Move production deployment card to Done.
- Move v2.0.1 patch release card to Done.
- Move documentation completion card to Done.
- Add blocked/manual-check cards for native iOS Safari, manual screen reader,
  and actual reset email receipt.
- Keep the board card linked to the live URL, repository, v2.0.1 release and
  verification evidence.

## Closure

The project is complete for all checks available in this environment. The
remaining manual checks require an iOS/macOS device, assistive technology and
mailbox access.

## v2.1 premium redesign · 2026-12-28

**v2.1.0 · Approved and deployed** · [GitHub release](https://github.com/PratyushRaj03/expense-tracker-fullstack/releases/tag/v2.1.0)

### Implemented

- Original premium finance design system with Manrope typography, semantic
  neutrals, a distinctive green accent and light/dark themes.
- Completely redesigned public landing, account screens, dashboard, dialogs,
  loading/error states and 404 page.
- Collapsible desktop sidebar and mobile-specific navigation.
- Reorganized dashboard with summary, category view, ledger, analysis,
  budgets and recurring sections.
- Reusable primary, secondary, tertiary, icon and destructive control styles.
- Responsive bottom-sheet dialogs, touch-friendly controls and mobile filters.
- Motion system with restrained transitions and reduced-motion handling.
- Actual application dashboard preview captured from the redesigned interface.

### Verified

- Finance unit tests: 6 passed.
- Security utility tests: 27 passed.
- Firestore rules tests: 45 passed.
- Hosting allowlist and binary preview asset verification passed.
- Full emulator Auth, Hosting, Firestore and browser suite passed.
- Chrome, Firefox and Windows WebKit release suite passed.
- Staging CRUD, responsive widths, account isolation and reset request passed.
- Axe checks passed on the landing page and dashboard.
- Responsive QA passed at 360, 390, 430, 768, 1024 and 1440 px.
- CSV/PDF reconciliation and 2,504-entry browser coverage passed.
- Light and dark desktop/mobile screenshots captured.
- Production landing, authentication, CRUD, budgets, recurring expenses,
  currency conversion, CSV/PDF, reset and Axe smoke passed.
- Staging and production design files matched byte-for-byte.
- Production Firestore rules matched repository source.
- A verified v2.0.1 Hosting rollback channel was retained.

### Staging preview

The isolated staging project is:

`expense-v2-stage-20261228`

Preview URL:

https://expense-v2-stage-20261228.web.app/

The approved v2.1 design was deployed to the existing production URL:

https://expense-tracker-app-fb8cc.web.app/

No Firestore rule change was required.

### Remaining manual checks

- Native iOS Safari compatibility requires an iOS/macOS device.
- Manual screen-reader review requires assistive technology.
- Actual password reset email receipt requires mailbox access.

These checks remain documented as unavailable, not passed.
