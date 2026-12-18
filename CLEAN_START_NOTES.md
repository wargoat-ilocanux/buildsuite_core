# BuildSuite Core — clean-start source changes

This source package removes bundled frontend demo records so a fresh frontend build starts with empty business-data collections.

## Changed files

- `frontend/src/data/seed.js` — all demo record arrays are empty; `user` is `null`; demo mode is disabled; required settings shape is retained.
- `frontend/src/data/companies.js` — removed hardcoded Acme demo-company fallback; companies are loaded from the Frappe Company DocType.
- `frontend/src/data/financeMock.js` — legacy mock finance store now starts with empty collections.
- `frontend/src/views/workspaces/ReportStubView.vue` — removed fabricated report rows and added an empty-state message.
- `frontend/src/views/landings/PMLanding.vue` and `SiteEngineerLanding.vue` — removed fixed demo employee IDs and resolve the user from the store.
- `frontend/src/stores/index.js` — browser payload key bumped from `buildsuite:data:v1` to `buildsuite:data:v2`; the old v1 demo payload is removed on first startup and by Reset All Data.
- `frontend/src/views/settings/DataToolsView.vue` and `AdminLanding.vue` — updated storage-key and reset descriptions.
- Project/customer/tender example placeholders and French translations no longer use the demo company/project names.

## Intentionally retained

Backend setup still creates application configuration and master defaults such as Project Categories, Project Templates, Task Types, finance accounts, roles, workflows, and workspace/report registries. These are configuration/templates, not pre-created demo Projects, Tasks, Customers, or transactions. They are retained so BuildSuite remains usable. Selecting a Project Template may prefill starter stages/work packages/tasks for a newly created project.

Cypress-only test helpers and test specs may still mention test fixture names. They are not part of normal app startup; one Cypress helper is explicitly restricted to developer/test mode.

## Important limits

- This change prevents the frontend source from re-seeding its bundled demo data. It does not delete records already stored in the Frappe database.
- On first load after deployment, the old `buildsuite:data:v1` browser payload is deliberately removed. Back up any locally stored records before deploying if you need them.
- The frontend build was not run in this environment because `npm ci` did not complete and Vite was unavailable. Build with the repository's normal toolchain after extracting this ZIP.
