# Installation and Firebase configuration

## Requirements

- Node.js 22.20 or newer
- npm
- Java 21 or newer for the Firestore emulator
- Firebase CLI on `PATH`
- Chrome for browser tests
- Firefox and WebKit only for the optional cross-browser release suite

Run repository commands from `app/` unless a command says otherwise.

## Install

```bash
cd app
npm ci
```

The application source is vanilla JavaScript and does not need a frontend build
framework. `npm run build` creates an isolated `dist/` directory containing only
the approved Hosting files.

## Local development

Serve `app/` through a local HTTP server because the application uses ES modules.
The Firebase web configuration is deliberately sanitized in source.

```bash
cd app
npm run build
npx serve dist
```

For local Firebase emulator testing:

```bash
npm run test:emulators
```

This starts a disposable demo project with Auth, Hosting and Firestore
emulators, runs the rules and browser suites, and uses loopback ports 9099,
5100 and 8080. Keep this separate from persistent development data.

## Firebase web configuration

The tracked `app/js/firebase-config.js` contains placeholders. Do not add a
service account, admin key or private credential to this file.

Create an external JSON file outside the repository with only these public web
fields:

```json
{
  "apiKey": "...",
  "authDomain": "...",
  "projectId": "...",
  "appId": "...",
  "storageBucket": "...",
  "messagingSenderId": "..."
}
```

The deployment hook checks that `projectId` matches `GCLOUD_PROJECT`, rejects
demo or placeholder projects, and injects only the six fields above into the
generated Hosting module. The source remains sanitized.

Set the external file path and the explicit Firebase project before deploying:

```bash
export FIREBASE_WEB_CONFIG_FILE=/absolute/path/firebase-web-config.json
firebase deploy --only hosting,firestore \
  --project expense-tracker-app-fb8cc \
  --account your-firebase-account@example.com
```

On Windows PowerShell:

```powershell
$env:FIREBASE_WEB_CONFIG_FILE = 'C:\secure\firebase-web-config.json'
firebase deploy --only hosting,firestore `
  --project expense-tracker-app-fb8cc `
  --account your-firebase-account@example.com
```

Always specify the Expense Tracker project explicitly. Never use the Forge CRM
project `crm-gym-fc758`.

## Firebase project setup

For a new Firebase project:

1. Create a Web app and enable Email/Password Authentication.
2. Create the Firestore `(default)` database.
3. Deploy `app/firestore.rules` and `app/firestore.indexes.json`.
4. Configure authorized domains for the Hosting URL.
5. Add the public web configuration to the external JSON file.
6. Deploy the allowlisted Hosting bundle.

App Check is optional in the source and only initializes when a reCAPTCHA
site key is supplied. Do not enable paid services for local or staging work.

## Test commands

```bash
npm test
npm run test:security
npm run test:rules
npm run test:browser
npm run test:release
```

`npm run test:release` uses disposable demo Firebase services and live exchange
quotes. Install optional browser binaries with:

```bash
npx playwright-core install firefox webkit
```

## Known environment limits

- Native iOS Safari requires a macOS/iOS environment.
- Manual screen-reader verification requires a compatible assistive device.
- Actual reset email receipt requires access to the target mailbox.
- The current deployment has no production volume benchmark.
