# Expense Tracker v2 — Engineering and Product Implementation Plan

Status: IMPLEMENTED ON FEATURE BRANCH · LOCAL QA PASSED · REMOTE STAGING AND OWNER APPROVAL PENDING. See [evidence and rollback](V2_VERIFICATION.md).
Source review: 2026-12-28.
Reference report: project-review.md (engineering findings based on local source c058b13, not verified equivalent to GitHub v1.0.0).
Public repository main: showcase only; actual sanitized application source is provided through the v1.0.0 release ZIP. Before development, download, SHA256-verify and inspect the release archive; do not blindly overwrite the showcase or assume code parity.
Live deployment: https://expense-tracker-app-fb8cc.web.app/
Interaction reference: https://marketflow-india.vercel.app/ — automated inspection returned login_required. Do not assert specific functions or mimic its styling until personally inspected with authorized access.

## Non-negotiable development policy
- Work on this feature branch (or a dedicated implementation branch based on verified source), never directly alter main until reviewed and tested.
- Preserve auth, Firestore security rules, CRUD, budgets, currencies, charts, exports and user data.
- Maintain Git regularly with coherent, tested incremental commits; record commit SHAs and tested features in progress notes. Never claim a task complete solely because code was written.
- Do not publish Firebase credentials, service account JSON, secrets, test data, or unverified sample balances.
- Prefer existing HTML, CSS and vanilla JS unless audited source justifies a framework migration; no unnecessary paid APIs or dependencies.
- Make staging deployment and migrations reversible. Never destructively rewrite live users' expense records.

## Phase 0 — Verified source and baselines
- [x] Download release v1.0.0 source ZIP and verify SHA256 c5fe42956b4cce2a500da06e6cd82186ceb6921c8c7b4adb063438dbbcaf7e98.
- [x] Compare release source against engineering review's local revision and current deployed site; identify differences and assess applicability of each finding.
- [x] Establish development branch containing verified, sanitized source without destroying showcase assets/history.
- [x] Run baseline unit/security tests, lint/syntax checks and emulator checks when available; record results and existing failures.
- [x] Inventory every route, form, button, empty/error/loading state and responsive breakpoint in current application.
- [ ] Obtain authorized visual inspection of MarketFlow; selectively document useful interaction patterns (not design or branding).

## Phase 1 — Financial correctness (P1; release blocking)
- [x] Centralize strict calendar-date parsing and real-date validation; avoid UTC/date-only instant conversion errors.
- [x] Unify local today and month/group/range logic across ledger, budgets, charts and CSV/PDF export.
- [x] Test month boundaries, leap days, Los Angeles and Kolkata midnight, New Year and time zone changes.
- [x] Preserve original currency and integer minor-unit amounts with conversion basis/rate/reporting precision.
- [x] Update Firestore schema/rules for changes; preserve accurate legacy USD records without falsely recovering original values.
- [x] Ensure description-only editing never recalculates stored original amounts and exchange-rate refresh does not mutate historic originals.
- [x] Test INR, JPY, USD and all previously supported currencies with fractional amounts, small entries and many-transaction totals.
- [x] Plan and test reversible, additive migration; never perform unverified bulk writes to production Firestore.

## Phase 2 — Data, performance and architecture (P2)
- [x] Remove duplicate full-ledger fetch and calculate related summaries from one consistent snapshot.
- [x] Introduce pagination/aggregates if performance warrants; maintain correct filters and permissions.
- [x] Separate calendar, money and aggregation business logic from DOM rendering.
- [x] Preserve strict owner-scoped security, CSV formula injection mitigation, XSS escaping, and CSP.
- [x] Test totals and UI consistency after create, edit, delete, refresh and empty state.

## Phase 3 — Complete original visual redesign
- [x] Establish an original, distinctive finance editorial design system; no dark neon 'Quantum' visual language, purple/blue gradient hero, generic SaaS grid of identical cards, excessive border radius, floating blobs, glassmorphism or fake graphs.
- [x] Develop typography hierarchy, color psychology, semantic token palette, restrained iconography, spacing, density, shadows, motion, and light/dark behavior with WCAG-compatible contrast.
- [x] Redesign ALL user-facing screens: public landing, login, signup, reset, onboarding/first-use, dashboard overview, transaction ledger, add/edit forms, categories, budgets, analytics, reporting/export, settings/theme/currency, 404, error, loading and empty states.
- [x] Build responsive layouts for mobile, tablet and desktop; handle narrow charts, wide financial tables and touch targets.
- [x] Use purposeful navigation, command/quick-add affordances, useful filter chips, contextual menus, segmented period controls, inline validation and clear toast/undo for reversible actions.
- [x] Use accessible native dialog, proper labels, keyboard focus trapping/return, Escape close, screen-reader-readable chart equivalents and keyboard-accessible transactions.
- [x] Keep visual identity original and visually differentiated from MarketFlow; replicate only explicitly approved interaction concepts.
- [x] Use real application data and honest skeletons/empty states, never fake financial metrics as if they were user values.

## Phase 4 — New marketing landing page
- [x] Design and build public root marketing page separate from sign-in; clear brand positioning, capabilities, product visuals, privacy and trust explanations, FAQ, and prominent Get Started/Sign In CTAs.
- [x] Distinctive editorial layout and motion, not a standard AI-generated SaaS landing template. Responsive, fast, accessible, SEO metadata/Open Graph/favicon/canonical, semantic headings.
- [x] Ensure unauthenticated routes work and signed-in routing is intentional; no auth regressions.
- [x] Avoid invented user counts, testimonials, compliance certifications, bank connectivity, or other unsupported promises.

## Phase 5 — Feature enhancements
- [x] Recurring expense templates, schedules, edit/stop, preview, idempotent generation and duplicate prevention.
- [x] Category-based budgets and clear threshold warnings without misleading accounting.
- [x] Report/export preview with selected date range, original amounts, conversion basis and totals.
- [ ] Optional quality-of-life improvements informed by authenticated MarketFlow interaction review, only where they fit Expense Tracker.
- [x] Clearly define functionality, data migration, validation and regression coverage for each enhancement.

## Phase 6 — Quality and release gates
- [x] Automated date, money, aggregation, recurrence, import/export and security-rule tests.
- [ ] Browser-level checks of all links, controls, forms, keyboard focus, color contrast and responsive layouts.
- [x] Firestore emulator tests for owner isolation and new schema; test legacy and newly created records together.
- [x] Verify CSV/PDF and dashboard totals against identical fixtures.
- [ ] Stage deployment with non-production config; verify both cold start and authenticated full CRUD flows.
- [x] Update screenshots, README, changelog, setup instructions and a manual smoke-test checklist.
- [ ] Commit validated milestones to feature branch; open reviewable PR; merge only after release gates.
- [ ] Deploy only after successful checks and explicit user authorization; prepare rollback notes and source/release checksum.

## Progress record
- 2026-12-28: Repo confirmed as public showcase repository on main (five root showcase entries); README points to separate sanitized v1.0.0 release ZIP and Firebase Hosting app. MarketFlow direct inspection blocked by login_required. This plan tracks all previous review fixes plus comprehensive original UI, landing page, feature and Git maintenance scope. Implementation, regression tests, deployment and source extraction remain outstanding.

### Implementation update · issue #1 · draft PR #2

- 460f7d7 imported the verified v1.0.0 asset in app/ from feature base de8d11f. The backup checkout, showcase and production settings were left intact.
- de98e07 added date, money, report and recurrence logic and owner-scoped Firestore validation.
- 3118dfc replaced all screens, connected single-snapshot calculations, category limits, posting and preview flows, and added browser coverage.
- 13557c5 covered date repair, additive legacy handling, accessible consent, paging, multi-page printing, smoke scripts and screenshots. Six finance, 27 utility and 45 rules checks passed. Emulator-backed Chrome and axe checks passed, including report equality and 55 printed entries.
- [Verification, route inventory, screenshots, staging checks and rollback](V2_VERIFICATION.md) · [Setup and usage](../app/README.md). The public MarketFlow account screen was visible. Authenticated review remains unavailable. Broader device checks, separate staging and explicit approval remain open. No merge or production deployment.

### Release candidate verification

- 0a73edb isolated the public Hosting files and fixed offline reads, failed refresh feedback and post-edit focus. Live exchange rates, concurrent posting, 2,504 entries, Chrome, Firefox and Windows WebKit passed with demo Firebase services. See [the release evidence](V2_VERIFICATION.md#release-verification-update--0a73edb).
- Conditional owner authorization received. Firebase production access returned HTTP 403 and staging was unavailable. The remote gates, native assistive technology checks, merge, publication and live verification remain open.
