# Changelog

## V2 · Unreleased · #1

- Separate public landing, account pages and accessible editorial dashboard.
- Strict local calendar handling, immutable original amounts, explicit corrections, recorded quotes and safe legacy reporting.
- Single-read ledger summaries, category budgets, reviewed recurring entries, CSV and printable PDF previews.
- Owner-isolated rules, automated finance, browser, accessibility and emulator coverage. See [verification](docs/V2_VERIFICATION.md) for open release gates.

## v1.0.0 — 2026-12-24

- Initial public release of **Expense Tracker** packaged as a clean, sanitized source archive (`expense-tracker-fullstack-source-v1.0.0.zip`).
- Added custom SVG brand logo (`assets/logo.svg`) and favicon across all pages (login, signup, forgot password, dashboard, and 404).
- Full-stack personal finance tracker featuring Firebase Authentication (Email/Password + password reset), Cloud Firestore CRUD, and Firebase Hosting deployment.
- Futuristic Quantum Fintech design system with Dark / Light mode toggle, responsive layout, and interactive Chart.js visualizations (category breakdown and monthly spending trends).
- Real-time multi-currency conversion (`USD`, `INR`, `EUR`, `GBP`, `JPY`, `CAD`, `AUD`) powered by live exchange rates with instant baseline fallback across budgets, stats, ledger, charts, forms, and exports.
- Monthly budget tracking with live utilization bar and tiered warning thresholds (`80%` caution, `100%` limit reached, `110%+` exceeded).
- CSV and PDF report exports via `jsPDF` and `jspdf-autotable` with UTF-8 BOM encoding and formula-injection sanitization.
- Hardened Firestore and Storage security rules enforcing strict per-user UID isolation, schema validation, and default-deny policies, backed by unit test suites (`tests/security-rules.test.js` and `tests/security-utils.test.js`).
- Client-side security utilities (`js/security-utils.js`) for XSS escaping, CSV sanitization, password-strength enforcement, and progressive brute-force / reset rate limiting, plus strict CSP and anti-cache hosting headers.
- Sanitized `js/firebase-config.js`, `js/firebase-config.example.js`, `.firebaserc`, and `.firebaserc.example` templates with zero live API keys, tokens, or project credentials included.
