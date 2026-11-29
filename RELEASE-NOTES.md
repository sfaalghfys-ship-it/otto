# OTTO v1.2.0 — Laravel + MySQL backend

## Architecture
- Next.js frontend retained.
- Laravel 13 / PHP 8.3+ API added as the single backend.
- MySQL schema is managed through Laravel migrations.
- Sanctum token authentication and workspace-role middleware.
- Private local asset storage with authenticated download endpoints.

## Connected modules
- Auth, dashboard, clients, client memory, projects/tasks, generic workspace records, team, files, approvals, client portal, AI conversations/messages, AI agents, usage logs, subscription metadata.
- Added API health endpoint.
- Improved client membership pivot mapping and workspace-scoped project client reassignment.
- Improved recent AI conversation history ordering and first-message conversation title.
- Restricted team directory to managers/owners/admins and prevented self-deactivation.

## Explicitly not enabled
- Public SaaS signup defaults off.
- No payment gateway/checkout.
- No Meta/Google OAuth, social publishing, or live ad budget changes.
- Local private file storage is active; S3/object storage requires credentials and configuration.
- Production email verification, invitation delivery, and secure-cookie auth migration remain to be configured.

## Validation
- PHP syntax checks: expected to pass; run locally with `php -l`.
- TypeScript transpile syntax check: included in handoff validation.
- Composer dependency installation and actual MySQL migrations must be run on the user's PC.


## Employee workspace update

- Added manager / employee / client account-type selection at sign-in, enforced against the account's workspace role by Laravel.
- Added manager-provisioned employee accounts with a chosen password or one-time generated temporary password.
- Added employee task assignment (`tasks.assignee_id`), a personal task dashboard, status updates, and server-side employee/manager task authorization.
- Added `APPLY-EMPLOYEE-TASK-MIGRATION-WINDOWS.bat` for the additive database migration. It uses the existing backend environment and does not modify AI provider configuration.
