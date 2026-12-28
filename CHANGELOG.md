# Changelog

## v2.1.0 — 2026-12-29

- Completed the premium v2.1 UI/UX redesign without changing financial or
  backend behavior.
- Added a semantic light/dark design system, Manrope typography, glass
  controls, layered surfaces and restrained motion.
- Redesigned the landing page, account screens, dashboard, dialogs, loading,
  error and 404 states.
- Added a collapsible desktop sidebar and mobile-specific navigation.
- Reorganized the dashboard around monthly overview, category distribution,
  ledger, analysis, budgets and recurring expenses.
- Added responsive bottom-sheet dialogs, touch-friendly controls and mobile
  filters.
- Added the missing Firebase reCAPTCHA image CSP permission.
- Verified staging and production design parity, responsive layouts,
  authentication, CRUD, budgets, recurring expenses, currency conversion,
  CSV/PDF exports and accessibility.
- Retained the existing Hosting URL and v2 data model. No migration is needed.
- See [release verification](docs/V2_VERIFICATION.md) for the read-only closure checks and limitations.

## v2.0.1 — 2026-12-28

- Added the missing Open Graph image metadata to the public landing page.
- Added a 1200×630 social preview image to the allowlisted Hosting bundle.
- Verified the patch in isolated staging and production at 360, 390, 768 and
  1366 px with no Axe violations, console errors or broken same-origin links.

## v2.0.0 — 2026-12-28

- Replaced the public showcase with a separate landing, account and dashboard
  experience.
- Added strict civil-date parsing and integer minor-unit money handling.
- Preserved original currencies, exchange bases, quotes and explicit corrections.
- Added shared ledger, dashboard, CSV and printable PDF calculations.
- Added category budgets, recurring expense schedules and idempotent posting.
- Added date repair, search, paging, undo and accessible native dialogs.
- Added owner-scoped Firestore schema validation and an isolated 15-file
  Hosting bundle.
- Added automated finance, security utility, rules, browser and accessibility
  coverage.
- Deployed to the existing production URL and published the v2.0.0 source
  archive.

## v1.0.0 — 2026-12-24

- Published the sanitized v1 source archive and initial Firebase application.
- Added Email/Password authentication, password reset and per-user Firestore
  CRUD.
- Added the original Quantum Fintech interface, light/dark theme, currency
  conversion, charts, monthly budget, CSV and PDF exports.
- Added custom SVG branding, favicon, CSP, HSTS and anti-cache headers.
- Added security utility and Firestore rules test suites.

The v1.0.0 release is preserved for historical reference. The current v2
application supersedes its interface and accounting behavior.
