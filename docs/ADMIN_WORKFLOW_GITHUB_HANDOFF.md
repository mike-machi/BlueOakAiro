# Admin workflow update — GitHub → GoDaddy/Airo

## Scope and evidence
This is a selective source-only follow-up to the already integrated Staff/Announcements MySQL feature. It is not an initial MySQL installation, database migration, full-project import or static-site deployment. Source review and offline checks do not certify the current hosted source or database. Do not replay prior Council or Staff/Announcements installation packages.

The package's baseline is the prior hosted-compatible Staff/Announcements validation reference, NOT a fresh production checkout. Stop on source differences; review a narrow merge instead of overwriting Airo-only work. The optional owner-side check accepts exact hashes from that reference, the preserved prior private-save admin release, or already-installed current release bytes. Preserve a rollback commit and verified database/photo backup before the owner performs live editing acceptance.

## Host compatibility
The payload uses six narrowly adapted hosted variants for the header, common editor controls, Overview, Setup and the two editors. It preserves the prior host's getSession/logout authentication wiring, session API exports and unfinished-form navigation guards. Sandbox providers/configuration/dependencies are not transferred. The new SavedSectionBackups component is included. Package hashes describe these hosted variants, not necessarily the sandbox UI file bytes.

## What changes
- Staff and Announcements use **Save & Update**: one completed form action saves the selected changes and updates the public website atomically. There is no second routine Publish or workspace-save step, and no keystroke autosave.
- Archive, restore, pin/unpin, display order and category actions also update their selected records publicly immediately. Unrelated saved private records, other sections, Council and meetings are not published. New public people bring only any required missing category metadata, not unrelated private people. Pin/order actions reject pending private edits on affected records; review those records with Save & Update first. Initial revision-zero quick record actions stay locked until the initial content has been reviewed and saved.
- The server requires both existing write and publish permissions, the trusted write origin, the current revision, and already-enabled editing/public-delivery flags. It never enables flags automatically. Two immutable revisions, both pointers and the audit entry are committed together using the existing schema; failures roll back. Legacy private save/publish APIs remain for compatibility, not the routine editor controls.
- On revision zero only, review all bundled starting content before **Save & Update initial content** (or the first form save); this makes the reviewed starting section public. Existing populated sections are loaded as-is, never reimported.
- Overview reads Council, Staff and Announcements independently, with archived records excluded, source/loading/error/empty states, refresh on return and a refresh button. Council counts active roles, not unique people. Counts are private saved-draft counts, not a promise that every draft is published.
- A legacy whole-site `bundled` source does not make isolated MySQL sections bundled. Public-delivery labels are separate configuration indicators, not signed-out acceptance evidence. If the existing Council API omits its public switch, the card honestly reports that public-delivery status is unavailable rather than guessing.
- Setup & Backups remains for section draft downloads, legacy recovery and future Agendas & Minutes preparation. JSON exports omit actual photo/PDF bytes and are not full MySQL backups or automatic restore files.
- Whole-workspace save/publication is locked when isolated sections are enabled or status is unknown. Meetings are not migrated by this update.
- Production build uses explicit `NODE_ENV=production` for each existing build stage. Only `scripts.build` is changed in the target package.json. Dependencies, lockfile and other host scripts are preserved.

## Your workflow — owner-operated GitHub sync, then GoDaddy pull
These steps are for Michael/the repository operator, not instructions for Airo. You sync the updated/added files to the existing GitHub repository, then pull those changes into GoDaddy through your established workflow. Airo's role starts afterward and is limited to post-pull validation.

`artifacts/godaddy-admin-workflow/BlueOak-Admin-Workflow.zip` is an owner-side source/reference container, not an attachment Airo needs to install or interpret. Inside, `files/` contains the 20 allowlisted repository-relative updates, including the scoped atomic server operation and its client/server tests. The root helpers, exact source text and documents are owner-side handoff material. Never sync the wrapper directory as the application root or replace the whole project.

1. In your existing GitHub-connected source checkout, record the branch/commit, preserve a rollback point and review unrelated edits. Do not reset, force-push, discard edits, change remotes, replace the repository or delete missing files.
2. Prepare only the intended updated/added files and the single `scripts.build` patch in package.json in that checkout. Preserve the host-compatible variants in this package rather than substituting unrelated sandbox files. Review the diff and keep dependencies, lockfile and other host scripts unchanged. Run `node --test tests/admin-overview-data.test.mjs tests/mysql-photo-ui.test.mjs tests/mysql-sections.test.mjs tests/mysql-section-live.test.mjs tests/mysql-section-live-ui.test.mjs`, the target's existing `npm test`, and `npm run build` where available. Keep the host's authentication/startup tests.
3. Sync/commit/push those reviewed changes to your correct existing GitHub branch using your normal process. This is your step, not Airo's.
4. Pull those GitHub changes into the existing GoDaddy app using your normal GoDaddy workflow. Do not create a new app, import a ZIP into Airo or upload dist alone. Rebuild/restart only through your existing managed-host workflow; the app still needs its Node server for same-origin APIs.
5. Once the pull is complete, paste the standalone contents of `AIRO_MESSAGE.txt` into Airo. It assumes your GitHub sync and GoDaddy pull are already complete and contains its own validation commands and acceptance boundaries. It does not ask Airo to consult this guide, prepare files, run compatibility helpers or perform repository operations.
6. Review Airo's findings, then perform the intentional live acceptance actions below yourself. Offline evidence does not replace current-host/browser acceptance. This handoff does not itself commit, push, pull, sync, restart or deploy.

Throughout this process, preserve secrets, DB/photo settings, .npmrc, deploy-assets.json, public assets, startup switches, migration history and all published/draft data. Do not run initial setup, migrations, seed imports or whole-workspace publication. If automatic migration or administrator-setup switches are enabled, stop and review before restarting; do not enable them for this update. Do not change CONTENT_SOURCE to mysql. Existing chunk-size warnings are not build failures.

### Optional owner-side compatibility check — before syncing to GitHub
This is available to you if needed; it is not an Airo task and is not part of the post-pull prompt. Extract the package outside your checkout and run:

```sh
node /path/to/extracted/BlueOak-Admin-Workflow/verify-and-apply.mjs --check /absolute/path/to/project
```

The check is read-only and does not access a database. It compares the intended source against a prior hosted-compatible reference or already-installed release bytes, not a fresh production inspection. If you use it and it reports differences, stop for a reviewed narrow merge; do not edit the manifest to bypass the result. It does not detect every uncommitted change, so review Git yourself.

If you choose to use the optional helper to prepare your local source instead of your normal reviewed file-update process, `--apply /absolute/path/to/project` checks all listed paths before writing, applies only allowlisted files and the single build-script patch, and stops on drift. `--installed /absolute/path/to/project` can verify the resulting payload hashes. These are owner-side local preparation tools only; they do not commit, push, pull, sync, install dependencies, start services or touch the database. Do not give these helper commands to Airo.

## Live acceptance — owner/operator action, still required
- Sign in and open Overview: check all three cards against the section editors, including revision/count semantics and any status-unavailable text. Return to Overview and refresh after an intentional change.
- Make one intended Staff edit, choose Save & Update once, reopen/refresh and confirm persistence AND the updated signed-out public directory without any Publish action. Repeat for Announcements. Confirm no routine Publish button or second workspace-save prompt remains.
- Check intended pin/unpin, archive/restore and category/order changes as appropriate: they take effect publicly immediately. Confirm unrelated private records, other section/Council/meeting drafts and their public snapshots remain unchanged. Do not create synthetic live roster/news records just for this test.
- Verify stale-revision/uncertain-write recovery, private-route denial when signed out, photo behavior, backup downloads, keyboard/mobile use and normal Council operation.
- Verify public Staff, Announcements, Council portraits and representative existing meeting/PDF links signed out. No browser/live-host acceptance is implied by offline test results.

## Rollback
Use a reviewed revert of this release's source commit through the same GitHub/Airo workflow. Do not restore the sandbox package.json wholesale. Source rollback does not undo intentional database edits made during acceptance. Preserve immutable section revisions/photos/audit history; do not drop tables, reset pointers, rerun initial imports or publish a legacy whole-site workspace as rollback.

## Reproducing the package
Offline maintainer command: `python3 scripts/package-admin-workflow-update.py`. It requires the preserved local reference at `artifacts/godaddy-staff-announcements/validation`. That ignored reference is not shipped and cannot be inferred from a fresh clone; absence is a hard failure. Python is only an offline packaging requirement, not an application runtime dependency.
