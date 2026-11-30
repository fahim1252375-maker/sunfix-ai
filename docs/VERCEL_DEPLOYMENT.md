# Vercel deployment and Preview status

**Last inspected:** 2026-11-30  
**Vercel project:** `sunfix-ai`  
**Git repository:** `fahim1252375-maker/sunfix-ai`  
**Team plan:** Hobby

## Production demo

- Public URL: https://sunfix-ai.vercel.app/
- Production branch: `main`
- Audited production commit: `652747a70706e5ef10c52d86407de1785a9c1483`
- Latest inspected deployment: READY
- Production alias was confirmed to point to that deployment.
- The site is a static Vite application; reaching HTTP 200 proves deployment availability, not Firebase integration or production operational readiness.

## Pull request Preview

The professional README, Firebase setup, navigation, and review improvements are being developed on:

`chore/professional-demo-release-evidence`

The inspected Preview for the previous commit `f0b3273316b2eb526f15481d0a147cd7a3b6205d` reached READY at:

https://sunfix-pp905pv9r-minhazfahim442-8685.vercel.app/

Vercel can generate a new Preview for each subsequent branch commit. Always use the latest deployment linked from PR #15 rather than assuming the URL above contains later commits. Preview URLs may be protected by Vercel Authentication/SSO and may require access to the owning Vercel team.

## Project configuration

The project is linked to the repository and uses:

- Framework: Vite
- Node runtime: 24.x
- Package manager: Bun (project pins Bun 1.4.5)
- Build command: `bun run build`
- Output directory: `dist`
- SPA deep-link fallback configured in `vercel.json`

## Environment variable inventory

The inspected Vercel Production and Preview environments had these client configuration keys present (values intentionally not reproduced):

- `VITE_FIREBASE_API_KEY`
- `VITE_FIREBASE_AUTH_DOMAIN`
- `VITE_FIREBASE_PROJECT_ID`
- `VITE_FIREBASE_STORAGE_BUCKET`
- `VITE_FIREBASE_MESSAGING_SENDER_ID`
- `VITE_FIREBASE_APP_ID`
- `VITE_FIRESTORE_DATABASE_ID`
- `VITE_FIREBASE_AI_MODEL`

The inspected inventory did **not** include `VITE_RECAPTCHA_SITE_KEY`. Production App Check attestation was therefore not proven. No App Check debug token should be used in Production.

Firebase Authentication provider configuration is managed in Firebase Console, not by Vercel environment variables. The project owner has reported enabling Email/Password after the previous `auth/operation-not-allowed` message; no real account registration, verification-email delivery, sign-in, or password-reset test has yet been recorded in this deployment audit.

Do not paste environment values into GitHub issues, PR comments, or chat. A `VITE_*` value is exposed to the browser bundle and must never contain an Admin credential, service-account key, or private provider secret.

## Preview and production safety

- PR Previews are for UI and isolated test validation; do not assume they use an isolated Firebase project/database.
- The inspected Preview and Production environments both had Firebase client configuration. Avoid real-user sign-up, cloud writes, deletion, or live AI calls from a Preview unless a dedicated test tenant and isolated data path are established.
- Do not change Production environment variables, promote a Preview, or deploy Firebase Rules without an explicit release decision and backup/recovery review.
- Keep the no-cost AI Studio Starter arrangement. Do not enable paid billing or create another Firebase project/database as a workaround.

## Current release gates

The following need independent evidence before real customer or technician data is accepted:

1. Register and verify reCAPTCHA Enterprise App Check for the actual Production hostname.
2. Verify Firebase Authentication (Google and Email/Password) with dedicated test inboxes.
3. Compare live Firestore Rules with this repository's rules and validate schema compatibility before any rules deployment.
4. Verify two-account owner isolation and cloud/offline reconciliation on a controlled test dataset.
5. Verify Firebase AI Logic with a genuine response and explicit result-source reporting.
6. Complete atomic work-order group commits, idempotent replay, and conflict recovery tests before enabling completion.
7. Verify email delivery, full-app accessibility, performance budgets, and a backup/restore drill.
8. Re-run the full CI workflow and retain screenshots/traces and a final report tied to the exact release commit.

A READY Vercel deployment is a hosting result only. It is not a production-readiness certification.

## Render preview

The repository has previously been deployed as a Render Static Site at https://sunfix-ai-preview.onrender.com. That historical preview was configured for static UI/demo mode with no Firebase environment values. Its current availability and latest source commit were not independently rechecked during this inspection; use Vercel Production for the stable public demo.
