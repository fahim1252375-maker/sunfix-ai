# Contributing to SunFix AI

Thank you for helping improve SunFix AI. Changes should preserve the product's core principles: evidence-first workflows, explicit data provenance, privacy-aware persistence, and deterministic safety gates.

## Before opening a pull request

1. Check existing issues and pull requests to avoid duplicate work.
2. Keep changes focused and explain the user-facing or engineering problem.
3. Never include real customer records, private credentials, Firebase Admin files, tokens, or unredacted operational logs.
4. Do not weaken Stop-Work behavior, Firestore authorization, account isolation, or validation to make a test pass.
5. For UI changes, include desktop and mobile evidence when practical.

## Development setup

- Node.js 24.12+ within the 24.x line
- Bun 1.4.5

```bash
bun install
cp .env.example .env.local
bun run dev
```

The deterministic demo can run without live Firebase credentials. Use the Firebase Emulator Suite for authentication and Firestore tests. Do not point automated tests at the Production project or database.

## Branch and commit conventions

Use focused branch names such as:

- `feat/<short-description>`
- `fix/<short-description>`
- `docs/<short-description>`
- `chore/<short-description>`

Prefer clear commit messages with a short scope, for example `fix: preserve queue ownership during retry`.

## Quality gates

Run applicable checks before requesting review:

```bash
bun run lint
bun run lint:eslint
bun run test
bun run test:rules
bun run test:e2e
bun run build
```

Document tests that could not be run. A skipped opt-in live integration check must not be described as a pass.

## Safety and data integrity review

For changes involving field workflows, diagnostics, work orders, Firestore, or offline replay, answer these questions in the PR:

- Does the change preserve owner scoping across sign-in and sign-out?
- Are local writes durable before queue items become replayable?
- Are duplicate replay and revision conflicts handled deterministically?
- Can a hazard or Stop-Work hold be bypassed?
- Can a partial multi-record operation be reported as completed?
- Are simulated and verified data clearly distinguished?
- Are export, deletion, and local-only file limitations accurately described?

Do not enable work-order completion until local and cloud group commits, idempotency, Security Rules, and failure recovery are tested together.

## Pull request expectations

- Explain the problem and the intended solution.
- Link related issues.
- List verification performed and remaining limitations.
- Include screenshots for visual changes.
- Call out Firebase rules/schema changes, data migrations, or environment changes explicitly.
- Never merge or deploy a Preview to Production as part of ordinary development verification.
