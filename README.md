# AmpliMoney

A simplified digital banking platform built as a mock codebase for AI-assisted product analysis.

## Overview

AmpliMoney is a full-stack banking app covering three user roles:

- **Customers** — open checking / savings / credit accounts, move money, earn rewards
- **Support agents** — work a ticket queue, triage disputes
- **Admins** — approve or deny disputes in a fraud/ops review queue

The codebase includes a public marketing site (homepage, personal & business banking pages, mobile-app showcase, help center) and an authenticated product (dashboard, accounts, transfers, Zelle, cards, rewards, mobile check deposit, subscriptions placeholder, alert settings placeholder, support).

**This repo is intentionally incomplete.** It carries three deliberate feature gaps — see [`docs/known-limitations.md`](docs/known-limitations.md) — each grounded in real customer feedback, so Productboard's codebase-analysis agent can surface them and turn them into a spec.

## Quick start

```bash
npm install
npm run db:reset      # create sqlite db + seed
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Use the **Login** link to pick a seeded persona.

## Demo personas

| Role           | Name              | Email                  | Lands on              |
|----------------|-------------------|------------------------|-----------------------|
| CUSTOMER       | Jordan Chen       | jordan@example.com     | `/app`                |
| CUSTOMER       | Nadine Harper*    | nadine@example.com     | `/app`                |
| CUSTOMER       | Andre Beltran**   | andre@example.com      | `/app`                |
| SUPPORT_AGENT  | Maya Okafor       | maya@amplimoney.com    | `/agent/tickets`      |
| ADMIN          | Ops Admin         | ops@amplimoney.com     | `/admin/disputes`     |

\* Subscription-evangelist persona — her support ticket directly names the missing Subscriptions Hub.
\** Contractor with $3k+ recurring purchases — her card gets locked constantly. Her ticket grounds the Granular Alerts gap.

## Project structure

```
src/
├── app/            # Next.js App Router pages + API routes
│   ├── (marketing routes: /, /personal/*, /business/*, /mobile-app, etc.)
│   ├── login/
│   ├── app/        # authenticated customer UI at /app
│   ├── agent/      # authenticated support-agent UI at /agent
│   ├── admin/      # authenticated admin UI at /admin
│   └── api/        # JSON endpoints
├── domain/         # Pure business rules (no I/O)
│   ├── account/, transfer/, fee/, rewards/, transaction/, dispute/
│   ├── deposit/    # ← LIMITATION_DEPOSIT_IMAGE_QUALITY
│   ├── subscription/ # ← LIMITATION_SUBSCRIPTION_HUB
│   └── alert/      # ← LIMITATION_GRANULAR_ALERTS
├── services/       # Orchestration (calls domain + Prisma)
├── components/     # Shared UI (NavHeader + ui/* + Marketing*)
└── lib/            # db, auth, enums, constants
```

## Business rules (selection)

| Rule                                           | Location                                       |
|------------------------------------------------|------------------------------------------------|
| Account must be active and KYC-verified        | `domain/account/eligibility.ts`                |
| Transfer amount ≤ balance + within daily limit | `domain/transfer/validation.ts`                |
| Zelle requires a saved recipient               | `domain/transfer/validation.ts`                |
| Transfer fees (Wire $25 / ACH $0)              | `domain/fee/calculation.ts`                    |
| 3× points on MCC 6513 (rent)                   | `domain/rewards/earning.ts`                    |
| Travel redeems at 1.25×                        | `domain/rewards/redemption.ts`                 |
| Dispute within 60 days of posting              | `domain/dispute/eligibility.ts`                |
| Daily deposit limit $10,000                    | `domain/deposit/validation.ts`                 |
| Global alert threshold $500                    | `domain/alert/rules.ts` (→ *LIMITATION*)       |

## Deliberate gaps

Three feature gaps are seeded in the code for the codebase-analysis agent to find. Each gap has:
- a `LIMITATION_*` marker in the code (grep-able),
- real customer-feedback quotes in seeded `SupportTicket` rows,
- a detailed entry in [`docs/known-limitations.md`](docs/known-limitations.md).

| Gap                                  | Marker                                | Primary code home                                                      |
|--------------------------------------|---------------------------------------|------------------------------------------------------------------------|
| Subscription Management Hub          | `LIMITATION_SUBSCRIPTION_HUB`         | `src/domain/subscription/detect.ts`, `src/services/SubscriptionService.ts` |
| Granular Alert Controls              | `LIMITATION_GRANULAR_ALERTS`          | `src/domain/alert/rules.ts`, `src/services/NotificationService.ts`     |
| Mobile Check Deposit Image Quality   | `LIMITATION_DEPOSIT_IMAGE_QUALITY`    | `src/domain/deposit/validation.ts`, `src/services/DepositService.ts`   |

## Tech stack

- Next.js 14 (App Router)
- TypeScript
- Prisma + SQLite
- Vitest (domain tests)
- lucide-react (icons)
- Inline CSS via `src/app/globals.css` (no Tailwind)

## Scripts

```bash
npm run dev          # start dev server
npm run build        # production build (type-checks)
npm run db:reset     # wipe + reseed the SQLite DB
npm run db:studio    # open Prisma Studio
npm run test:run     # run the Vitest suite once
```

## Further reading

- [`docs/product-overview.md`](docs/product-overview.md)
- [`docs/architecture.md`](docs/architecture.md)
- [`docs/known-limitations.md`](docs/known-limitations.md)
- [`docs/user-flows.md`](docs/user-flows.md)
