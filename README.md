# CodeMaster

CodeMaster is a Next.js application deployed on Netlify. Bun 1.3.12 installs dependencies from `bun.lock`.

## Account routes

| Path | Purpose |
| --- | --- |
| `app/(auth)/register/page.tsx` | Renders the registration form. |
| `app/(auth)/login/page.tsx` | Renders the login form. |
| `app/dashboard/page.tsx` | Checks the session on the server before rendering account details. |
| `components/auth/` | Holds the shared form, email confirmation callback, and sign-out control. |

Netlify Identity manages accounts and sessions. CodeMaster does not maintain a second user table or store passwords. The dashboard currently shows account details; lessons and progress tracking are not implemented.

## Verification

Run `bun install --frozen-lockfile` and `bun run typecheck`. In a deployed Netlify environment, visit `/dashboard` while signed out and confirm it redirects to `/login`. Then register a test account, open the confirmation link, check the dashboard, and sign out. If the confirmation email points to the production domain, that domain must serve the new version for the link to complete the flow.
