# AmpliMoney Architecture

## Directory structure

```
amplimoney-codebase/
├── docs/                       # Product + technical documentation
├── prisma/
│   ├── schema.prisma           # 14-model data model
│   └── seed.ts                 # Demo users, accounts, transactions, tickets, disputes
├── src/
│   ├── app/                    # Next.js App Router pages + API routes
│   │   ├── page.tsx            # Marketing homepage
│   │   ├── personal/*, /business/*, /mobile-app, /locations, /about, /help, /sign-up
│   │   ├── login/              # Demo persona picker (client component)
│   │   ├── app/                # Authenticated customer UI (mapped to /app)
│   │   ├── agent/              # Authenticated support-agent UI
│   │   ├── admin/              # Authenticated admin UI
│   │   └── api/                # JSON API routes
│   ├── domain/                 # Pure business rules (no I/O)
│   ├── services/               # Application orchestration (domain + Prisma)
│   ├── components/             # Shared UI kit
│   └── lib/                    # Prisma client, auth helpers, enums, constants
└── vitest.config.ts
```

## Architectural layers

Four layers, top-down, same shape as the `dashly-codebase` template this repo was forked from:

### 1. Presentation (`src/app/`)
- Next.js App Router server components for authenticated pages; a single client component (`login/page.tsx`) for the role picker.
- Pages call services directly and render through the `src/components/ui` kit.
- API routes under `src/app/api/` expose the service layer for programmatic access.

### 2. Services (`src/services/`)
- One stateless class per aggregate (AccountService, TransferService, CardService, RewardsService, DepositService, SubscriptionService, NotificationService, TicketService, DisputeService).
- Services orchestrate:
  1. Pure domain checks (validation, eligibility).
  2. Prisma database operations — wrapped in transactions when multiple tables are touched.
  3. Side-effectful calls that a production system would make (payments processor, card issuer, SMS/push) — stubbed here.
- **Exported as singletons** (`export const accountService = new AccountService()`) so pages can import without wiring.

### 3. Domain (`src/domain/`)
- Pure functions and types. No database, no network.
- Each subfolder owns one topic: `account/`, `transfer/`, `fee/`, `rewards/`, `transaction/`, `dispute/`, `deposit/`, `subscription/`, `alert/`.
- **Each deliberate gap lives here** with a `LIMITATION_*` marker in a file header. Grep `LIMITATION_` to find every one.
- Covered by Vitest unit tests in `src/domain/__tests__/`.

### 4. Data (`prisma/`)
- SQLite, one file (`prisma/dev.db`). Simpler than Postgres for a demo; identical schema surface.
- All enums stored as strings — see `src/lib/enums.ts` for the TypeScript-side source of truth.

## Data flow

### Read path
```
Next.js page → service.listForCustomer(userId) → Prisma query → render
```

### Write path
```
UI action → API route → requireAuth() → service.createX(input)
                                         ├─ domain.validate(input, state) → valid?
                                         ├─ prisma.$transaction(() => { … })
                                         └─ return result
```

### Rule evaluation
Business rules live in pure domain files and never touch the DB. Services are responsible for fetching whatever state a rule needs (balance, prior disputes, prior transfers today) and passing it into the rule.

## Key design decisions

### Demo-simple auth
Authentication is a single cookie named `x-user-id` set by the login persona picker. `requireAuth()` in `src/lib/auth.ts` reads it and loads the `User`. **This is obviously not production auth** — a real build would use NextAuth, WebAuthn, or a provider like Auth0 with bank-grade MFA and device trust. This is called out in `src/lib/auth.ts`'s header.

### Server components by default
Every page except `/login` is a React Server Component. Service calls happen during rendering, which keeps client bundles tiny and makes the authorization check (`cookies()` + `requireAuth`) happen before any data leaves the server.

### Inline CSS, no framework
Single `globals.css` file with design tokens and semantic classes. Avoids the "what was this Tailwind class doing?" archaeology on a project that's optimized for AI comprehension.

### Feature flags live in `constants.ts`
`FEATURE_FLAGS` is a typed map of booleans. Each flag maps to one of the three `LIMITATION_*` gaps. Flipping a flag alone doesn't unbreak the feature — the code it would gate has to be written first.

## Configuration

All tunable numbers live in `src/lib/constants.ts`. Notable ones:

```ts
TRANSFER_DAILY_LIMITS = { INTERNAL: 50_000, ZELLE: 3_500, ACH: 25_000, WIRE: 100_000 }
WIRE_FEE_DOMESTIC = 25
REWARDS_RENT_MULTIPLIER = 3
REWARDS_TRAVEL_REDEMPTION_RATE = 0.0125
DISPUTE_ELIGIBILITY_DAYS = 60
DAILY_DEPOSIT_LIMIT = 10_000
GLOBAL_ALERT_THRESHOLD_USD = 500       // LIMITATION_GRANULAR_ALERTS
SYNTHETIC_DEPOSIT_REJECTION_RATE = 0.20 // LIMITATION_DEPOSIT_IMAGE_QUALITY
```

## Testing strategy

Vitest covers the pure domain layer. No integration / E2E tests today. Services and pages are covered transitively — a bug in `validateTransfer` will fail both the domain test and the `/app/transfers` UI.

## Extension points

New features typically land as a new domain folder + a service method + a page. The three deliberate gaps each call out which files a complete implementation would need to touch. See `docs/known-limitations.md` for per-gap specs.
