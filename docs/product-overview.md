# AmpliMoney Product Overview

## What is AmpliMoney?

AmpliMoney is a digital bank for people who are tired of the classic trade-offs — high APY or decent app, rewards or no fees, real humans or fast chat. It offers personal and business banking in a single product: checking, savings, credit cards, Zelle, bill pay, mobile check deposit, rewards, and a support channel that is supposed to actually resolve problems.

This codebase is a *mock* version of AmpliMoney, intentionally reduced in scope, used as input to Productboard's codebase-analysis agent for end-to-end product discovery demos.

## User roles

| Role             | Who it represents                 | Authenticated area |
|------------------|-----------------------------------|--------------------|
| `CUSTOMER`       | Retail banking customer           | `/app/*`           |
| `SUPPORT_AGENT`  | Customer-service rep              | `/agent/*`         |
| `ADMIN`          | Ops / risk-review staff           | `/admin/*`         |

A single customer can hold both personal and business accounts (account `subtype` enum). Business banking has dedicated marketing pages but reuses the `/app` UI rather than a separate business portal.

## Core workflows

### 1. Everyday customer
1. Sign in → `/app` dashboard shows all accounts + recent activity.
2. Move money — internal between own accounts (free, instant) or Zelle to a saved recipient (free, instant).
3. Deposit a check by uploading front/back photos.
4. Earn points automatically on AmpliCard purchases — 3× on rent payments (MCC 6513).
5. Redeem points for travel (1.25×) or rent credit (1×).

### 2. Support agent
1. Sign in → `/agent/tickets` shows the OPEN + ESCALATED queue, oldest first.
2. Take a ticket, message back, close or escalate.
3. `/agent/disputes` shows filed disputes so agents can triage before admin review.

### 3. Admin
1. Sign in → `/admin/disputes` shows pending + under-review disputes.
2. Approve issues a CREDIT transaction back to the customer; deny leaves the original transaction intact.

## Key business rules

| Rule                                                      | Location                              |
|-----------------------------------------------------------|---------------------------------------|
| Customers must be KYC-verified to move money              | `domain/account/eligibility.ts`       |
| Transfer amount must fit remaining balance and daily limit | `domain/transfer/validation.ts`      |
| Zelle requires a saved recipient                          | `domain/transfer/validation.ts`       |
| Wire transfer fee $25 / international $45                 | `domain/fee/calculation.ts`           |
| Daily transfer limits per rail (see `constants.ts`)       | `domain/transfer/limits.ts`           |
| 3× rewards multiplier on rent (MCC 6513)                  | `domain/rewards/earning.ts`           |
| Minimum redemption 2,500 points                           | `domain/rewards/redemption.ts`        |
| Only POSTED transactions can be disputed                  | `domain/dispute/eligibility.ts`       |
| 60-day dispute filing window                              | `domain/dispute/eligibility.ts`       |
| Daily deposit limit $10,000                               | `domain/deposit/validation.ts`        |

## Strategic enhancement areas (the demo seams)

Three features are deliberately left unbuilt. Each is grounded in real customer feedback and is the primary demo surface for Productboard's codebase-analysis agent. Full specs live in [`known-limitations.md`](./known-limitations.md).

### 1. `LIMITATION_SUBSCRIPTION_HUB` (primary)
Customers want a unified view of their recurring charges with inline cancel and price-change alerts. Transactions for these merchants are already in the database — the detector and UI are not. See `src/domain/subscription/detect.ts`.

### 2. `LIMITATION_GRANULAR_ALERTS` (secondary)
Alerts fire on a single global $500 threshold. Power users (contractors, small-business owners) need per-account and per-merchant-category rules with quiet hours and channel routing. See `src/domain/alert/rules.ts`.

### 3. `LIMITATION_DEPOSIT_IMAGE_QUALITY` (tertiary)
Mobile check deposit has no real image-quality pipeline — a synthetic 20% of deposits are rejected with "Image quality insufficient" and stuck deposits never auto-escalate. See `src/domain/deposit/validation.ts`.

## How to use this repo with an AI product agent

1. **Feed it feedback** — cluster the 300 synthetic notes at `notes-export-*.csv` (outside this repo) or any customer feedback that lands in your Productboard workspace.
2. **Ask for a spec** on one of the three gaps above. The agent should be able to:
   - Locate the `LIMITATION_*` marker in code.
   - Read the accompanying `docs/known-limitations.md` section.
   - Cross-reference the seeded `SupportTicket` rows that quote customer language.
   - Produce a delivery-ready spec: schema, services, API endpoints, UI routes, and tests to write.
3. **Compare against the spec** that a human PM would produce. The demo value is in seeing how close the agent gets when it has both the code and the feedback.

## What this is NOT

- Not a real bank. No money moves, no regulatory compliance, no KYC.
- Not a complete product. Many edges are deliberately rough (auth is a cookie, `SignUp` is static, image uploads are placeholders).
- Not opinionated about the "right" implementation of the three gaps. The file headers sketch a spec but multiple valid answers exist — the agent (and you) get to decide.
