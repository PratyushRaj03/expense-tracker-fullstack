# Deployment and rollback

## Deployment targets

Production project:

```text
expense-tracker-app-fb8cc
```

Isolated staging project:

```text
expense-v2-stage-20261228
```

Forge CRM uses `crm-gym-fc758` and is outside this project. Never deploy to,
access or modify that database.

## Pre-deployment

1. Run `npm test`, `npm run build` and the affected browser checks.
2. Use an external public Firebase web configuration.
3. Confirm `projectId` matches the explicit `--project`.
4. Check the Hosting version and Firestore rules release.
5. Preserve a database backup before a rules or schema change.
6. Never clear live collections or perform a bulk migration without approval.

## Production deployment

The approved v2.1 interface is already live. The following command is for a
future authorized Hosting update. The UI release requires no rules change.

Run from `app/`:

```bash
export FIREBASE_WEB_CONFIG_FILE=/absolute/path/production-web-config.json
firebase deploy --only hosting \
  --project expense-tracker-app-fb8cc \
  --account your-firebase-account@example.com
```

The deployment hook copies only six public web fields into the generated
module. It rejects missing fields, placeholder projects and mismatched project
IDs.

The production URL is:

https://expense-tracker-app-fb8cc.web.app/

## Hosting rollback

Firebase Hosting retains versions and supports cloning a known version to live.
The rollback rehearsal used:

```bash
firebase hosting:clone \
  expense-v2-stage-20261228:expense-v2-stage-20261228:rollback-rehearse \
  expense-v2-stage-20261228:expense-v2-stage-20261228:live \
  --project expense-v2-stage-20261228
```

The rehearsal restored a prior v1 Hosting channel, then restored the v2
version. The v2 version ID was `78857a6a8ce82f03`.

For production rollback, identify the approved prior Hosting version and clone
it explicitly to the live channel. Do not restore a v1 UI against v2 data:
v1 ignores v2 corrections and may write incompatible records.

## Firestore rollback

Firestore rules can be restored from a verified rules release or a reviewed
rules file. Data rollback is additive and selective:

- Never clear live collections.
- Preserve existing USD records.
- Reconcile post-cutover writes before restoring a prior UI.
- Rehearse restore in staging first.
- Keep v2 ownership and immutability rules when restoring compatible UI.

No production bulk write or live record deletion was performed for v2.

## Rollback decision

Freeze writes if:

- authenticated users cannot read or write their own data
- rules reject valid v2 records
- the Hosting bundle fails to load
- a verified UI defect affects financial totals

Restore the last known compatible Hosting version, preserve the current rules,
and reconcile any writes made during the incident.

## Monitoring

No production error monitoring or alerting service is configured. Verify the
live URL, browser console, authentication, owner reads/writes and core
dashboard flow after deployment.
