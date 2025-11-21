My Profile — Frontend ↔ Backend Contract

Overview
- This document lists the endpoints the frontend expects for full "My Profile" functionality: viewing and editing profile, avatar upload, password change, 2FA and data export.
- Base URL: {BASE_URL} (e.g. http://localhost:8080)
- All protected endpoints require `Authorization: Bearer <token>`.

Endpoints (summary)

1) GET /employee/profile
- Returns current user's profile JSON.
- Frontend: `hrApi.getProfile()`

2) PUT /employee/profile
- Updates allowed profile fields (not `employeeId`).
- Frontend: `hrApi.updateProfile(payload)`
- Payload example: `{ fullName, email, department, phone, address }`

3) POST /employee/profile/avatar
- Multipart form `avatar` file upload.
- Frontend: `hrApi.uploadAvatar(file)` which posts to `/api/proxy/employee/profile/avatar` in browser.
- Response: `{ photoUrl }`

4) DELETE /employee/profile/avatar
- Delete avatar, set default.
- Frontend: `hrApi.deleteAvatar()`

5) POST /employee/change-password
- Body: `{ currentPassword, newPassword }`
- Frontend: `hrApi.changePassword(currentPassword, newPassword)`

6) GET /employee/2fa/setup
- Returns `{ secret, otpauthUrl }` for QR code display.
- Frontend: `hrApi.get2FASetup()`

7) POST /employee/2fa/enable
- Body: `{ code }` (TOTP)
- Frontend: `hrApi.enable2FA(code)`

8) POST /employee/2fa/disable
- Body optional `{ code }` to confirm
- Frontend: `hrApi.disable2FA(code)`

9) GET /employee/export?format=json|zip
- Exports user data. Returns JSON or download URL/job id for async exports.
- Frontend: `hrApi.exportMyData('json')`

Frontend notes
- The frontend uses `/api/proxy/*` routes for same-origin requests; `apiFetch` handles proxying when running in the browser.
- Avatar upload uses `fetch` directly with `FormData` to preserve multipart boundary.
- After profile updates or avatar upload, frontend refreshes `AuthContext` via `refreshAuth()` to keep header/profile name in sync.

Acceptance tests (manual)
- Login and open Profile page; verify profile fields populate.
- Edit allowed fields and save; verify updated values and success toast.
- Upload avatar; verify image updates and `photoUrl` returned.
- Change password with valid and invalid current password.
- Enable 2FA using authenticator app and verification code.
- Export data and verify JSON download.

Security
- Do not allow `employeeId` to be updated via PUT payload — return 400 if present.
- Enforce auth for all protected endpoints and rate-limit sensitive operations.

Contact
- Frontend owner: survval — coordinate backend contract changes and error formats.
