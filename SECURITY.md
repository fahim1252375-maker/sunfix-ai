# Security Policy

## Scope and current maturity

SunFix AI is an evolving solar field-operations prototype. The public demo uses illustrative data and must not be treated as a certified electrical safety, monitoring, or engineering system. Do not submit real customer, facility, technician, or other sensitive operational data through the demo.

## Reporting a vulnerability

Please do not publish exploit details, credentials, personal data, or active attack instructions in a public issue or pull request.

If GitHub's **Private vulnerability reporting** feature is enabled for this repository, use the repository's **Security → Advisories → Report a vulnerability** flow. Otherwise, contact the maintainer through the contact options on the GitHub profile and provide only the minimum information needed to reproduce the issue safely.

Include:
- A concise description of the affected component.
- The security impact and prerequisites.
- A minimal, non-destructive reproduction using synthetic data.
- The affected commit or release, if known.

Do not test against real installations, production user data, or third-party systems without explicit authorization.

## Secret handling

- Never commit Firebase service-account JSON, Admin SDK credentials, private API keys, passwords, reset links, or App Check debug tokens.
- Never place private credentials in Vite `VITE_*` variables; they are exposed to client-side code.
- Redact authorization headers, tokens, personal data, and operational identifiers from logs and screenshots.
- Use the Firebase Emulator Suite and synthetic accounts for automated tests.

## Security boundaries

Firestore Security Rules—not client-side visibility or role checks—must enforce data access. Changes to owner checks, Stop-Work conditions, validation, replay, or work-order completion require focused tests and review. Do not deploy live Rules or change Firebase project settings as part of an unreviewed patch.
