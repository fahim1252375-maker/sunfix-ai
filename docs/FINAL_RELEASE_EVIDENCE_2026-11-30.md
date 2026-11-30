# SunFix AI — Final Release Evidence (2026-11-30)

**Release decision: NOT PRODUCTION READY**  
**Public demo:** https://sunfix-ai.vercel.app/  
**GitHub review:** https://github.com/fahim1252375-maker/sunfix-ai/pull/15  
**Audited production `main` commit:** `652747a70706e5ef10c52d86407de1785a9c1483`  
**Review branch:** `chore/professional-demo-release-evidence`

This report distinguishes verified source/CI/hosting evidence from owner-reported settings and unverified live services. It is not a certification, penetration test, live Firebase approval, or release authorization.

## Executive result

The public Vercel demo is available. GitHub repository presentation and review tooling have been improved in PR #15, including a new README/banner, architecture and deployment documentation, contributor/security guidance, issue/PR templates, and more reliable desktop/mobile navigation tests.

The application is still not approved for real customer or technician data. Most importantly, work-order completion remains paused in the r2 candidate because the work order, linked diagnostic case, and asset are not yet committed through one verified local and Firestore group-commit protocol. Production App Check and live cloud integration are also unverified.

## Evidence register

### Candidate source

| Check | Result | Evidence |
| --- | --- | --- |
| Original candidate archive | PASS | SHA-256 `67bbd060efef44133909404d128f6f078fc723ec61e519b68353f0a37fe48bc3`; ZIP integrity passed |
| Hardened r2 archive | PASS | SHA-256 `c1a1c2eca22462cd72329ad35e06e8f0ff520d688b656330f1f430c91ed56d83`; `unzip -t` passed |
| Packaged source count | PASS | 121 files in the r2 archive |
| Candidate Git ancestry | BLOCKED | ZIP has no `.git` metadata or commit SHA |
| Candidate vs. main comparison | PARTIAL | Selected source Git blobs compared with main at `652747a`; not a full 121-file ancestry/provenance comparison |
| Scoped recovery export | SOURCE CHANGE PRESENT | r2 adds a user-triggered readonly export for the active account's raw IndexedDB workspace and queue; this requires supported-runtime regression execution |
| Work-order completion safety | SOURCE CHANGE PRESENT | r2 disables completion and makes the API fail closed until group commits exist |

The r2 archive is a source snapshot, not a Git commit or deployable release identifier. The full selected-file comparison is recorded in the candidate diff summary supplied with the archive.

### GitHub CI

The completed full workflow run for the reviewed branch commit `20499bbf300e6f154a50b5acac7fc7213f09d267`:

- Workflow: [Quality checks #46386484756](https://github.com/fahim1252375-maker/sunfix-ai/actions/runs/46386484756)
- TypeScript: PASS
- ESLint: PASS
- Unit/static tests: **60 passed, 0 failed**
- Firestore Emulator authorization tests: **10 passed, 0 failed**
- Playwright browser suite: **25 passed** (desktop/mobile runs)
- Production build: PASS
- Browser QA screenshots/reports: uploaded as a workflow artifact
- Optional live Firestore owner-isolation test: SKIPPED
- Optional live Firebase AI Logic test: SKIPPED

This is evidence for the GitHub review branch commit above. It does not validate the entire local r2 ZIP or any live Firebase service. A final branding-only change was committed after that run; its own workflow must finish successfully before treating the exact latest PR head as fully checked.

### Vercel hosting

- Production URL: https://sunfix-ai.vercel.app/
- Production project is connected to this GitHub repository.
- Inspected production alias/deployment was READY on the audited main commit.
- The reviewed branch Preview for commit `20499bb` reached READY at https://sunfix-iohat8txs-minhazfahim442-8685.vercel.app/
- Preview URLs may be protected by Vercel SSO and require team access.

A READY deployment confirms hosting/build state only. It does not prove Auth, Firestore, App Check, AI Logic, or email delivery.

The inspected Production and Preview environment inventories had the expected Firebase Web App client-configuration names, but `VITE_RECAPTCHA_SITE_KEY` was absent. The inspected Preview and Production environments also targeted the same Firebase project/database variables. Do not perform live sign-up, Firestore writes, data deletion, or AI requests from Preview until the Preview is demonstrably isolated or Firebase-disabled.

See [Vercel deployment status](VERCEL_DEPLOYMENT.md) for the configuration inventory and release cautions.

## Seven release workstreams

| Workstream | Current result | Remaining gate |
| --- | --- | --- |
| 1. Candidate source audit / main comparison | PARTIAL | Archive integrity and SHA verified; selected Git blob comparisons made; full ancestry and exhaustive diff blocked by missing Git metadata |
| 2. Atomic work-order transaction and replay integrity | BLOCKED | Implement one local IndexedDB group transaction and one Firestore group transaction; stable group mutation ID; owner/parent-link checks; base revisions; idempotent replay; conflict and partial-failure tests; Rules validation |
| 3. Automated CI / browser coverage | PARTIAL | Full emulator and browser CI pass on the reviewed Git branch; live integration checks skipped; final brand-only follow-up CI must pass for the exact latest head |
| 4. Firebase App Check, Rules, Auth, AI Logic | PARTIAL / BLOCKED | User reports Email/Password provider is now enabled; live sign-up/sign-in not tested. Production App Check token, deployed Rules comparison, owner isolation, and live AI request remain unverified |
| 5. Email delivery / accessibility | PARTIAL | Firebase Auth verification/reset calls exist; inbox delivery not proven. Landing/browser accessibility is covered; full route-by-route authenticated accessibility still needed |
| 6. Bundle / production configuration | PARTIAL | Vercel Production is READY; reCAPTCHA site key absent in inspected env inventory; 3D vendor chunk reported large in prior build; final performance budgets not measured |
| 7. Final release evidence | PARTIAL | This report and CI evidence exist; owner-only Firebase, email delivery, backup/restore, and exact final-head CI/Preview checks remain |

## Firebase Authentication update

The repository already contains email/password create-account, sign-in, verification-email, and password-reset flows.

The project owner reported enabling the standard **Email/Password** provider in the existing Firebase Authentication provider page after seeing `auth/operation-not-allowed`. This is an owner-reported Console change; no live account registration, verification-message receipt, sign-in, or password-reset inbox result has been independently verified in this release review.

Do not confuse **Email/Password** with **Email link (passwordless)**. The latter is not required by the current password-based UI.

## Non-negotiable remaining production gates

1. Implement and test local/cloud atomic work-order group commits before enabling completion. Keep the current fail-closed behavior.
2. Verify idempotency for duplicate group replay, network loss, retry, remote revision conflict, and account switching.
3. Obtain a valid production reCAPTCHA Enterprise App Check site key for the actual production hostname; prove a real token is issued.
4. Compare current live Firestore Rules/schema with repository source before any Rules deployment; use the exact existing named database only.
5. Test Google and Email/Password flows with dedicated test accounts; verify confirmation and password-reset messages in an inbox controlled by the owner.
6. Verify owner isolation and Firebase AI Logic with genuine live requests only in a safe, isolated, no-cost test environment.
7. Complete authenticated-route accessibility, keyboard/focus, contrast, reduced-motion, mobile, and offline/online checks.
8. Re-measure initial JS and the deferred 3D chunk, and define performance budgets based on actual output.
9. Define and execute a no-cost backup/export and restore drill before accepting real operational records.
10. Keep the Production deployment unchanged until the owner reviews and approves the final release.

## Change-control record

During this work:
- GitHub changes were committed only to `chore/professional-demo-release-evidence` under PR #15.
- No commits were pushed directly to `main`.
- PR #15 was not merged.
- No Production promotion or Firebase Rules deployment was performed.
- No Firebase project/database was created.
- No billing upgrade, Production data deletion, or user-record cleanup was performed.
- No private values or credentials were added to the repository.

**Final recommendation:** keep PR #15 open for review. The existing Vercel demo can remain available as an illustrative, no-cost preview, but the project must remain **NOT PRODUCTION READY** until the blocked gates above have evidence.
