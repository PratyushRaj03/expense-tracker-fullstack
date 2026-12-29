<p align="center">
  <img src="./assets/logo.svg" alt="Expense Tracker logo" width="88" height="88" />
</p>

<h1 align="center">Expense Tracker</h1>

<p align="center"><strong>Know where your money goes. Keep every amount and date clear.</strong></p>

<p align="center">
  <a href="https://expense-tracker-app-fb8cc.web.app/"><strong>Open the live app</strong></a>
  &nbsp;·&nbsp;
  <a href="https://github.com/PratyushRaj03/expense-tracker-fullstack/releases/tag/v2.1.0"><strong>Latest release: v2.1.0</strong></a>
  &nbsp;·&nbsp;
  <a href="https://github.com/PratyushRaj03/expense-tracker-fullstack/releases/download/v2.1.0/expense-tracker-fullstack-v2.1.0.zip"><strong>Download source ZIP</strong></a>
  &nbsp;·&nbsp;
  <a href="#screenshots"><strong>Screenshots</strong></a>
  &nbsp;·&nbsp;
  <a href="./CHECKSUMS.txt"><strong>SHA-256 checksums</strong></a>
</p>

<p align="center">A responsive personal finance application for recording expenses, planning category budgets, reviewing recurring costs and exporting monthly reports.</p>

## Screenshots

These genuine release captures show the original interface with an empty ledger and no personal transaction data.

<table>
  <tr>
    <td width="50%" align="center">
      <a href="./screenshots/desktop-landing.png"><img src="./screenshots/desktop-landing.png" alt="Expense Tracker desktop landing page" width="100%" /></a>
      <p><strong>Desktop landing page</strong><br/><sub>Public overview and entry points to the finance workspace.</sub></p>
    </td>
    <td width="50%" align="center">
      <a href="./screenshots/mobile-landing.png"><img src="./screenshots/mobile-landing.png" alt="Expense Tracker mobile landing page" width="100%" /></a>
      <p><strong>Mobile landing page</strong><br/><sub>Responsive landing experience on a narrow screen.</sub></p>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <a href="./screenshots/desktop-dashboard.png"><img src="./screenshots/desktop-dashboard.png" alt="Expense Tracker desktop dashboard in light theme" width="100%" /></a>
      <p><strong>Desktop dashboard · light theme</strong><br/><sub>Overview, category distribution and an empty ledger.</sub></p>
    </td>
    <td width="50%" align="center">
      <a href="./screenshots/mobile-dashboard.png"><img src="./screenshots/mobile-dashboard.png" alt="Expense Tracker mobile dashboard in light theme" width="100%" /></a>
      <p><strong>Mobile dashboard · light theme</strong><br/><sub>Ledger controls and dashboard sections adapted for touch.</sub></p>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <a href="./screenshots/desktop-dashboard-dark.png"><img src="./screenshots/desktop-dashboard-dark.png" alt="Expense Tracker desktop dashboard in dark theme" width="100%" /></a>
      <p><strong>Desktop dashboard · dark theme</strong><br/><sub>The same finance workspace in the dark colour scheme.</sub></p>
    </td>
    <td width="50%" align="center">
      <a href="./screenshots/mobile-dashboard-dark.png"><img src="./screenshots/mobile-dashboard-dark.png" alt="Expense Tracker mobile dashboard in dark theme" width="100%" /></a>
      <p><strong>Mobile dashboard · dark theme</strong><br/><sub>Dark theme and mobile navigation at a narrow width.</sub></p>
    </td>
  </tr>
</table>

## About the project

Expense Tracker helps people keep a personal record of spending and budgets. It uses Firebase Authentication and Cloud Firestore for signed-in accounts and per-user records. The application includes a premium responsive interface with glass-style controls, light and dark themes and restrained animations.

## Core features

- Expense entry, search, date filters, pagination, undo and date repair.
- Category budgets and recurring expense schedules.
- Multi-currency amounts that retain their original currency and recorded exchange basis.
- Shared calculation paths for the ledger, dashboard, CSV export and printable PDF reports.
- Responsive account pages and dashboard for desktop and mobile layouts.
- Integer minor-unit money calculations and explicit civil-date handling.
- Firebase Authentication with owner-scoped Firestore rules and schema checks.
- Input escaping, CSV formula-injection handling, Content Security Policy and other browser security headers.

## Security and limitations

- Expense Tracker is a recordkeeping tool, not financial advice. It does not connect to banks.
- User records are stored in Firebase Cloud Firestore under authenticated, owner-scoped rules.
- Firebase browser configuration is public by design; access controls rely on Authentication and Firestore rules. Administrative credentials are not included in the source archive.
- Currency quotes are obtained from a third-party exchange-rate service when available; the application has a USD-only fallback.
- The default GitHub branch is now a showcase. Existing commits, release tags and release assets are retained unchanged.

## Technology

- HTML, CSS and JavaScript ES modules
- Firebase Authentication, Cloud Firestore and Firebase Hosting
- Node.js tests for finance calculations and security utilities
- Firebase Emulator Suite tests for rules and deployment checks
- Playwright Core and Axe for browser and accessibility verification
- ExchangeRate-API for exchange quotes

## Download the source

The current stable release is **v2.1.0**. Its sanitized source ZIP is **1,552,956 bytes**.

- [Download Expense Tracker v2.1.0](https://github.com/PratyushRaj03/expense-tracker-fullstack/releases/download/v2.1.0/expense-tracker-fullstack-v2.1.0.zip)
- [Open the v2.1.0 release](https://github.com/PratyushRaj03/expense-tracker-fullstack/releases/tag/v2.1.0)
- [View the complete archive and SHA-256 manifest](./CHECKSUMS.txt)

Verify the archive on Windows:

<pre><code>Get-FileHash .\expense-tracker-fullstack-v2.1.0.zip -Algorithm SHA256</code></pre>

Or on macOS and Linux:

<pre><code>shasum -a 256 expense-tracker-fullstack-v2.1.0.zip</code></pre>

The v2.1.0 archive includes the application, local setup notes and test source. Its deployment build uses an external Firebase web configuration. The private development repository preserves the maintained source history and development branches.

## Release history

- [v2.1.0 · Stable](https://github.com/PratyushRaj03/expense-tracker-fullstack/releases/tag/v2.1.0)
- [v2.0.1](https://github.com/PratyushRaj03/expense-tracker-fullstack/releases/tag/v2.0.1)
- [v2.0.0](https://github.com/PratyushRaj03/expense-tracker-fullstack/releases/tag/v2.0.0)
- [v1.0.0](https://github.com/PratyushRaj03/expense-tracker-fullstack/releases/tag/v1.0.0)

All previously published release archives and tags remain available.

## Attribution

Expense Tracker is created and maintained by Pratyush Raj Srivastava. The source archive and history retain the project’s existing attribution.
