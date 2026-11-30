<p align="center">
  <img src="docs/assets/sunfix-ai-github-banner.svg" alt="SunFix AI — Solar Operations Intelligence" width="100%" />
</p>

<p align="center">
  <strong>Evidence-first solar field operations. Built for clearer decisions, safer workflows, and resilient work in the field.</strong>
</p>

<p align="center">
  <a href="https://sunfix-ai.vercel.app/"><img alt="Live demo" src="https://img.shields.io/website?url=https%3A%2F%2Fsunfix-ai.vercel.app%2F&label=live%20demo&style=for-the-badge" /></a>
  <a href="https://github.com/fahim1252375-maker/sunfix-ai/actions/workflows/quality.yml"><img alt="Quality checks" src="https://img.shields.io/github/actions/workflow/status/fahim1252375-maker/sunfix-ai/quality.yml?branch=main&label=quality%20checks&style=for-the-badge" /></a>
  <a href="LICENSE"><img alt="License" src="https://img.shields.io/github/license/fahim1252375-maker/sunfix-ai?style=for-the-badge" /></a>
</p>

<p align="center">
  <a href="https://sunfix-ai.vercel.app/">Open the free demo</a> ·
  <a href="docs/PRODUCT_SPEC.md">Product specification</a> ·
  <a href="docs/ARCHITECTURE.md">Architecture</a> ·
  <a href="docs/PRODUCTION_READINESS.md">Release gates</a>
</p>

---

## The product

SunFix AI is an offline-first solar operations workspace for exploring asset records, structured diagnostics, safety-gated field workflows, evidence capture, and service reporting. It brings an interactive solar digital twin and a transparent hybrid-AI interface into one responsive web application.

The public demo is designed to make the product experience easy to explore. It includes illustrative solar-site data and deterministic fallback behavior; it is **not** a live monitoring system or a certified engineering tool.

## Explore the demo

<details>
  <summary><strong>What you can explore</strong></summary>

  | Workspace | What it demonstrates |
  | --- | --- |
  | Operations Command Center | Workspace overview, operational counts, recent activity, and quick access |
  | Asset Registry | Solar-site and equipment records with component-level context |
  | 3D Digital Twin | Interactive rooftop and equipment visualization with a 2D fallback |
  | AI Diagnostics | Structured symptom intake, evidence-aware explanations, and explicit inference modes |
  | Safety Gate | Deterministic Stop-Work holds for reported hazards |
  | Repair Operations | Work-order and task workflow concepts; completion remains safety-gated |
  | FieldProof | Evidence metadata and local photo/reading capture workflows |
  | Energy Impact | Transparent estimates with visible assumptions |
  | Service Reports | Client-side FieldProof report generation and export |
  | Knowledge Library | Searchable reference material and document-import workflow |
</details>

**Demo data is illustrative.** Asset names, telemetry, fault scenarios, AI explanations, and sample records are not verified measurements from real installations. Never use demo output as electrical safety advice or as a substitute for a qualified technician's inspection.

## Product principles

- **Evidence before explanation.** Keep reported symptoms, readings, supporting evidence, and assumptions distinct.
- **Safety before workflow progression.** Hazard reports trigger a deterministic Stop-Work path; generative AI does not override safety gates.
- **Honest AI modes.** Distinguish deterministic fallback, on-device capability, and verified cloud inference. Do not describe a fallback result as a live model response.
- **Offline resilience.** Keep a scoped local workspace and a retry queue for supported operations.
- **Privacy-aware persistence.** Separate anonymous and signed-in workspace data; keep authorization enforcement in Firestore Rules, not just the UI.
- **Visible limitations.** Local-only evidence and unverified cloud services must be clearly identified.

## Architecture

```mermaid
flowchart LR
  U["Technician / Operator"] --> UI["React + TypeScript PWA"]
  UI --> V["Responsive workspace"]
  UI --> T["3D digital twin / 2D fallback"]
  UI --> L["IndexedDB workspace"]
  L --> Q["Scoped sync queue"]
  Q --> F["Firebase Auth + Firestore"]
  UI --> AI["Hybrid AI adapter"]
  AI --> D["Deterministic fallback"]
  AI --> C["Firebase AI Logic when configured"]
  V --> H["Vercel static hosting"]
```

The browser application is the primary client. There is no separate Express API or Firebase Admin service in this repository. Cloud writes use the Firebase Web SDK and are subject to the active Firestore Security Rules. See [the architecture guide](docs/ARCHITECTURE.md) for persistence boundaries, data flow, and current limitations.

## Technology

| Layer | Stack |
| --- | --- |
| Application | React 19, TypeScript, Vite |
| Styling and motion | Tailwind CSS, Motion |
| Visualization | Three.js, React Three Fiber, Drei, SVG fallback |
| Identity and cloud data | Firebase Authentication, Cloud Firestore |
| Local persistence | IndexedDB |
| AI interface | Firebase AI Logic adapter, Zod validation, deterministic fallback |
| Quality | Bun, TypeScript, ESLint, Firebase Emulator Suite, Playwright, axe |
| Hosting | Vercel |

## Run locally

### Prerequisites

- Node.js **24.12 or newer within the 24.x line**
- Bun **1.4.5** (the version pinned by the project)

### Setup

```bash
git clone https://github.com/fahim1252375-maker/sunfix-ai.git
cd sunfix-ai
bun install
cp .env.example .env.local
bun run dev
```

Open the local Vite URL shown in the terminal (the development server defaults to port `3000`).

The deterministic demo can be explored without connecting a live Firebase project. Authentication and cloud persistence require a valid Firebase Web App configuration, the relevant Authentication provider(s) enabled in Firebase Console, and compatible Firestore Rules. Follow [Firebase setup](docs/FIREBASE_SETUP.md); never commit `.env.local`, Admin credentials, service-account files, private keys, or debug tokens.

## Quality checks

Run the checks individually:

```bash
bun run lint
bun run lint:eslint
bun run test
bun run test:rules
bun run test:e2e
bun run build
```

Or run the core checks with:

```bash
bun run check
```

The GitHub Actions workflow runs TypeScript, ESLint, unit/static security tests, Firestore Emulator authorization tests, desktop/mobile Playwright checks, accessibility assertions, and a production build. Live Firestore and live AI tests are opt-in; a skipped live test is **not** a passing live integration test.

## Security and data boundaries

- Firestore Security Rules are the authorization boundary for client-side cloud data.
- Client-side route guards and hidden buttons are not security controls.
- Do not place private credentials in `VITE_*` variables; Vite exposes those values to the browser.
- Do not use App Check debug tokens in production.
- Browser IndexedDB is an offline working copy, not a backup.
- FieldProof binaries and generated PDFs are not currently backed by a configured remote object-storage archive.
- Keep production data, real customer records, and live credentials out of screenshots, issues, and test fixtures.

Read [Firebase setup](docs/FIREBASE_SETUP.md), [the security review](docs/SECURITY_REVIEW.md), and [backup/recovery limitations](docs/DATA_BACKUP_AND_RECOVERY.md) before connecting real accounts or records.

## Production readiness

The public Vercel demo is available, but deployment availability does not certify the application for real operational use. Live authentication, App Check, Firestore rules/schema compatibility, cloud AI, email delivery, backup/restore, and full application accessibility require separate evidence.

Work-order completion must remain unavailable wherever the local and cloud group-commit protocol has not been implemented and verified. Never bypass safety checks to make a demo flow appear complete.

The release checklist is maintained in [Production Readiness](docs/PRODUCTION_READINESS.md). The dated verification matrix and remaining gates are in [Final Release Evidence](docs/FINAL_RELEASE_EVIDENCE_2026-11-30.md). The release evidence must identify the exact source commit and distinguish **PASS**, **PARTIAL**, **BLOCKED**, and **NOT VERIFIED**.

## Contributing

Bug reports, focused improvements, and documentation fixes are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) before opening a pull request. Do not submit secrets, real customer data, or changes that weaken safety gates or authorization rules.

## License

Apache-2.0. See [LICENSE](LICENSE) and [NOTICE](NOTICE).
