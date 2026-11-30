# OTTO Architecture and Data Map

## Runtime
- Browser -> Next.js UI (port 3000)
- Next.js UI -> Laravel JSON API (port 8000)
- Laravel -> MySQL database `otto`
- Laravel -> private filesystem `backend/storage/app/private`
- Laravel -> OpenAI Chat Completions API (server-side secret from `backend/.env`)

## Tenant boundary
`users.current_workspace_id` selects the active workspace. Every operational controller scopes reads/writes by this workspace. `workspace_user` stores the role and optional `client_id` scope. Client users receive only the `/portal/*` read/review API; internal CRM, files, team, and AI workspace routes are restricted to agency roles.

## Main records
- `workspaces`, `users`, `workspace_user`, `personal_access_tokens`
- `clients`, `client_memories`
- `projects`, `tasks`, `workspace_records`
- `assets`, `content_approvals`
- `ai_conversations`, `ai_messages`, `ai_usage_logs`
- `subscriptions`, `audit_logs`

## Module mapping
- Clients: `clients` plus `client_memories` and related assets/projects.
- Projects: `projects` and `tasks`.
- Content / campaigns / leads / real estate / websites / finance: typed rows in `workspace_records` with module-specific `payload` JSON.
- Team: `users` + `workspace_user` pivot.
- AI workspace: `ai_conversations`, `ai_messages`, `client_memories`, `ai_usage_logs`.
- Client Portal: client-scoped projects, content/campaign records, `content_approvals`, and private `assets`.

## API namespaces
- `/api/auth/*`
- `/api/dashboard`, `/api/clients/*`, `/api/projects/*`, `/api/records/*`, `/api/team`
- `/api/files/*`, `/api/approvals/*`, `/api/portal/*`
- `/api/ai/*`
- `/api/saas/*` (public registration disabled by default)

## Extension points
External platform adapters should be added behind dedicated services and OAuth token storage. Never call Meta/Google APIs from the browser and never place provider secrets in any `NEXT_PUBLIC_*` variable.
