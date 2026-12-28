> **v2.0.0 released** · [Application and setup](app/README.md) · [Verification and screenshots](docs/V2_VERIFICATION.md) · [Workflow](docs/EXPENSE_TRACKER_V2_WORKFLOW.md) · [Release notes](https://github.com/PratyushRaj03/expense-tracker-fullstack/releases/tag/v2.0.0)
>
> The redesigned application is live at the official URL below. The root showcase remains available for v1 history.

<p align="center">
  <img src="./assets/logo.svg" alt="Expense Tracker Logo" width="88" height="88" />
</p>

<h1 align="center">EXPENSE TRACKER</h1>

<p align="center">
  <strong>Track every transaction. Convert globally. Control your budget.</strong>
</p>

<p align="center">
  Expense Tracker is a full-stack personal finance management platform featuring secure Firebase Authentication, isolated Cloud Firestore storage, real-time multi-currency conversion, interactive spending analytics, and instant CSV/PDF reporting.
</p>

<p align="center">
  <a href="https://expense-tracker-app-fb8cc.web.app/"><strong>Official Website (v2.0.0)</strong></a>
  &nbsp;&middot;&nbsp;
  <a href="https://github.com/PratyushRaj03/expense-tracker-fullstack/releases/download/v2.0.0/expense-tracker-fullstack-v2.0.0.zip"><strong>Download Source Code (v2.0.0)</strong></a>
  &nbsp;&middot;&nbsp;
  <a href="https://github.com/PratyushRaj03/expense-tracker-fullstack/releases/tag/v2.0.0"><strong>Release Notes</strong></a>
</p>

---

## About the Project

**Expense Tracker** helps individuals monitor daily expenses, visualize monthly spending patterns, and stay within budget goals inside a fast, security-hardened web dashboard.

- **Authentication & Account Security**: Email/Password sign-in, registration with password-strength checks, dedicated forgot-password recovery flow, terms & privacy modals, and progressive brute-force / reset rate limiting.
- **Full Expense Ledger (CRUD)**: Add, view, filter, edit, and delete categorized transactions (`Food`, `Transport`, `Shopping`, `Bills`, `Entertainment`, `Healthcare`, `Education`, `Other`) synchronized in real time with Cloud Firestore.
- **Interactive Analytics**: Dynamic Chart.js category doughnut breakdown and monthly spending trajectory bar chart with responsive tooltips and automatic updates on every change.
- **Monthly Budget Allocation**: Custom monthly spending limits with live utilization progress bars and tiered warning states (`80%` warning, `100%` limit reached, `110%+` exceeded).
- **Real-Time Multi-Currency Conversion**: Converts budgets, stats, table rows, charts, open form inputs, and exports across `USD`, `INR`, `EUR`, `GBP`, `JPY`, `CAD`, and `AUD` using live exchange rates with instant offline baseline fallback.
- **CSV & PDF Exports**: One-click CSV export (UTF-8 BOM + formula-injection protection) and formatted PDF reports via `jsPDF` and `jspdf-autotable`.
- **Dark / Light Theme & Hardened Security**: Futuristic Quantum Fintech theme with dark/light toggle, strict per-user Firestore/Storage security rules, XSS escaping, and Content Security Policy (CSP) headers.

---

## Technology Stack

- **Frontend**: HTML5, CSS3 (CSS Variables, Flexbox, Grid), Vanilla JavaScript (ES6 Modules)
- **Visualizations**: Chart.js 4.x
- **Exports**: jsPDF, jsPDF-AutoTable
- **Backend & Database**: Firebase Authentication, Cloud Firestore, Firebase App Check support
- **Security & Testing**: Hardened Firestore & Storage Rules, `@firebase/rules-unit-testing`, custom security utilities test suite
- **Hosting & Deployment**: Firebase Hosting (with strict CSP, HSTS, and anti-cache asset headers)

---

## Download Source Code

Source files are distributed cleanly as a sanitized release archive with **no live API keys, Firebase project credentials, `node_modules`, `.vercel`, or `.env` files** included.

| Property | Value |
| --- | --- |
| **Archive** | `expense-tracker-fullstack-source-v1.0.0.zip` |
| **Version** | `v1.0.0` |
| **Size** | `70.96 KB` (`72,665` bytes) |
| **Direct Download** | [Download expense-tracker-fullstack-source-v1.0.0.zip](https://github.com/PratyushRaj03/expense-tracker-fullstack/releases/download/v1.0.0/expense-tracker-fullstack-source-v1.0.0.zip) |
| **SHA256** | `c5fe42956b4cce2a500da06e6cd82186ceb6921c8c7b4adb063438dbbcaf7e98` |

### Verify Checksum (Windows PowerShell)

```powershell
Get-FileHash .\expense-tracker-fullstack-source-v1.0.0.zip -Algorithm SHA256
```

See [CHECKSUMS.txt](./CHECKSUMS.txt) and [CHANGELOG.md](./CHANGELOG.md) for verification details and release history.

---

## Quick Local Setup (After Extracting)

```bash
# 1. Configure Firebase credentials
#    Update js/firebase-config.js (from js/firebase-config.example.js)
#    Update .firebaserc (from .firebaserc.example) with your Firebase project ID

# 2. Install test dependencies (optional, for running security tests)
npm install

# 3. Serve locally (ES6 modules require an HTTP server)
python -m http.server 8000
# or: npx serve .

# 4. Run security unit tests (optional)
npm run test:security

# 5. Run Firestore rules tests (optional, requires Firebase CLI)
npm run test:rules
```

Local URL:
- **App**: `http://localhost:8000/`

---

## Live Demo

Visit the official web app: **https://expense-tracker-app-fb8cc.web.app/**

- Create your own free account directly from the live login / signup screen to test all features with isolated private storage.

---

## Security & Disclaimer

- No live API keys, private tokens, `.env` secrets, or project credentials are published in this repository or release archive. Users supply their own Firebase Web app credentials using the included `js/firebase-config.example.js` and `.firebaserc.example` templates.
- All user financial data is strictly isolated per authenticated Firebase `UID` under `/users/{userId}/expenses/{expenseId}` and protected by Firestore Security Rules.
- This project is a personal expense-tracking application and does not connect to real bank accounts or execute financial transactions.

---

## Developer

**Pratyush Raj Srivastava**  
GitHub: [https://github.com/PratyushRaj03](https://github.com/PratyushRaj03)
