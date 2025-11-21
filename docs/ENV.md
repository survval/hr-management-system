# Environment variables and deployment

This document explains how to configure the backend base URL for the HR Management System and how to verify it in both local and Vercel environments.

## Key variables
- `API_BASE` (server-only): the backend base URL your Next.js server uses to call the HR backend (e.g. `https://hr-backend-wdqs.onrender.com`). Keep this secret — do NOT expose it to the browser.
- `NEXT_PUBLIC_API_BASE` (optional): the backend base URL exposed to client code. Prefer not to use this in production; use `API_BASE` + the server-side proxy instead.

## Recommended setup (secure)
1. Set `API_BASE` as a server environment variable. In production you should set this in Vercel (Server scope):
   - In Vercel dashboard, open your project → Settings → Environment Variables.
   - Add key: `API_BASE`  | Value: `https://hr-backend-wdqs.onrender.com` (your backend URL) | Environment: `Production` (and `Preview` if required) | Target: `Server`
   - Do NOT mark it as `Environment Variable (Encrypted)`; Vercel stores it securely by default.

2. Keep `NEXT_PUBLIC_API_BASE` empty in production. The app is configured to route browser calls to backend paths through the Next.js server proxy (`/api/proxy/*`), which in turn uses `API_BASE`. This avoids CORS and keeps backend secrets server-only.

## Local development
Create a `.env.local` in the project root with:

```
API_BASE=http://localhost:8081
# NEXT_PUBLIC_API_BASE=http://localhost:8081   # optional if you want direct client calls (not recommended)
```

Reload the dev server after changing env variables.

## Verify configuration
The project includes a small debug endpoint at `/api/debug/env`. It returns JSON like:

```json
{ "apiBaseConfigured": true, "apiBaseHost": "hr-backend-wdqs.onrender.com" }
```

- `apiBaseConfigured`: `true` means either `API_BASE` or `NEXT_PUBLIC_API_BASE` is set on the server.
- `apiBaseHost`: the host portion of the configured base URL (masked) when present.

### Local verification
Run the dev server and call the endpoint:

```powershell
# start dev server
yarn dev
# in another shell
curl http://localhost:3000/api/debug/env
```

### Production / Vercel verification
After deploying, open the endpoint in the browser or use `curl`:

```powershell
curl https://<your-deployment>.vercel.app/api/debug/env
```

If `apiBaseConfigured` is `false`, add `API_BASE` to Vercel as shown above and re-deploy.

## Notes about cookies and authentication
- The server sets HttpOnly cookies (session) on successful login. To ensure browser sends/receives cookies when calling routes, client fetches should include credentials (the app uses `credentials: 'include'` for auth routes).
- Cookies set with `secure: true` require HTTPS in production.

## Troubleshooting
- If `/api/auth/login` returns a 500 and the debug endpoint shows `apiBaseConfigured: false`, `API_BASE` is missing in the environment.
- If the debug endpoint shows a host but login still fails, check Vercel function logs for the proxy or auth route errors.

If you want, I can add a CI check that fails a deployment when `API_BASE` is missing in production (requires Vercel integration).