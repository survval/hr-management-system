DEPLOYMENT & ENV VARS

This document shows how to configure the runtime environment variables that let the frontend communicate with your backend. It intentionally does NOT include any real backend URLs — use your own secrets or hosting provider UI to set values.

Summary
- `NEXT_PUBLIC_API_BASE` — client+server environment variable (exposed to browser). Used by client-side code and by `src/utils/api.ts` to build absolute URLs.
- `API_BASE` — server-only environment variable (do NOT prefix with `NEXT_PUBLIC_`). Use this for secrets or server-side-only host names.
- `.env.example` is a documentation/sample file only. The app does not automatically load `.env.example`; create `.env.local` (or use your host's environment settings) for real values.

Local development
1. Create a `.env.local` file at the project root (this file must NOT be checked into git). Example entries (replace with your actual values):

```env
# .env.local (DO NOT COMMIT)
NEXT_PUBLIC_API_BASE=https://your-backend.example.com
API_BASE=https://your-backend.example.com
```

2. Start the dev server (PowerShell example):

```powershell
# set for current session only
$env:NEXT_PUBLIC_API_BASE = 'https://your-backend.example.com'
$env:API_BASE = 'https://your-backend.example.com'
yarn dev
```

3. Notes
- `NEXT_PUBLIC_*` variables are embedded into the client bundle at build time. If you change `.env.local`, restart the dev server.
- `API_BASE` is kept server-only — code running on the server (API routes, server components) can access it, but it will not be visible in browser JS.
- `.env.example` is safe to commit: it documents which variables are required but is not read by Next.js as a runtime `.env` (use `.env.local` for actual values).

Vercel (recommended for Next.js hosting)
- In the Vercel dashboard, open your project → Settings → Environment Variables.
- Add the following entries (no URL values should be stored in the repo):
  - Key: `NEXT_PUBLIC_API_BASE` — Value: *your backend base URL* — Environment: Development / Preview / Production (as needed)
  - Key: `API_BASE` — Value: *your backend base URL* — Environment: Preview / Production (server-only)
- After adding, trigger a redeploy so the build picks up the env values.

GitHub Actions example (deploy or test step)
- Store the values as GitHub Secrets (`NEXT_PUBLIC_API_BASE`, `API_BASE`).
- Example workflow snippet that checks out, installs, builds and passes env to the build step:

```yaml
name: CI Build
on: [push]

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Use Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '18'
      - name: Install
        run: yarn install --frozen-lockfile
      - name: Build
        env:
          NEXT_PUBLIC_API_BASE: ${{ secrets.NEXT_PUBLIC_API_BASE }}
          API_BASE: ${{ secrets.API_BASE }}
        run: yarn build
```

Vercel CLI (alternative)
- You can set env variables via the Vercel CLI or UI. Example (interactive):

```bash
vercel env add NEXT_PUBLIC_API_BASE production
vercel env add API_BASE production
```

CORS & cookies
- If the frontend is hosted on a different origin than the backend, ensure the backend sets the appropriate CORS headers and allows the `Authorization` header or cookies you rely on.
- If your authentication flow uses HttpOnly cookies, the client requests should be made with credentials (see `fetch`/`api.ts` credentials option).

Security notes
- Never commit real credentials to the repository.
- Use `API_BASE` (server-only) for any values you do not want embedded into client bundles.

Questions or next steps
- I can add a small GitHub Actions workflow file to `.github/workflows/` if you want a runnable example configured in the repo (it will reference secrets and will not contain real URLs).
- I can scan for any remaining `BACKEND_URL` constants and replace them with environment-based lookups. Would you like me to do that now?
