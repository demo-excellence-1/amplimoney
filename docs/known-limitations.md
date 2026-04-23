# Known Limitations

This document is the specification-scaffolding for AmpliMoney's three deliberate feature gaps. It's the primary reference for Productboard's codebase-analysis agent when it produces a delivery-ready spec.

Each gap follows the same structure:
- **Current state** — what the code actually does today.
- **Why it matters** — the customer impact, grounded in feedback.
- **Concrete gaps** — a table of specific missing behavior.
- **Product opportunities** — the shape of the feature the customer wants.
- **Code marker** — the exact string to grep for.
- **Key files to modify** — the minimum set of code surfaces a complete fix touches.

---

## Strategic Enhancement Area 1 — Subscription Management Hub

**Marker: `LIMITATION_SUBSCRIPTION_HUB`**

### Current state
- `Subscription` Prisma model exists. Zero rows seeded.
- `src/domain/subscription/detect.ts` exposes `detectRecurringCharges()` and `detectPriceChange()` — both throw `NotImplementedError`.
- `src/services/SubscriptionService.ts` falls back to `listRecurringTransactionSubstrate()`: a naive grouping of the Transaction table by raw `merchantName`.
- `/app/subscriptions` renders the substrate under a "Coming soon" banner with no cancel button and no price-change surfacing.
- `GET /api/subscriptions` returns that substrate + an explicit `limitation: 'LIMITATION_SUBSCRIPTION_HUB'` string so programmatic consumers know the endpoint is a stub.

### Why it matters
From the 300 synthetic feedback notes, the subscription cluster has lower raw volume (≈6 direct notes) but the **highest intent and emotional pull** of any cluster:

- **Nadine Harper, 34** *(seeded ticket)*: "A Subscriptions tab showing everything I'm recurring-paying, with cancel buttons, is my number one ask. Chase added it. You can do it better."
- **Shayla D.** *(feedback source)*: "$280/month on subscriptions. Wants subscription radar — unified view, cancel inline, alert on price changes. If you built this I'd tell my whole friend group to switch."
- **Kenji N.**: wants sub-account budgets derived from detected recurring charges.
- **Free-trial catcher** request: "Revolut warns me before a free trial converts. You don't."

This is the feature most likely to generate peer evangelism on launch.

### Concrete gaps
| Gap                                                          | Where                                                   |
|--------------------------------------------------------------|---------------------------------------------------------|
| No detector that groups transactions by normalized merchant  | `src/domain/subscription/detect.ts:detectRecurringCharges` |
| No cadence estimation (weekly / monthly / quarterly)         | `src/domain/subscription/detect.ts`                    |
| No price-change detection                                    | `src/domain/subscription/detect.ts:detectPriceChange`  |
| No free-trial-to-paid detection                              | not yet scaffolded                                      |
| No persisted Subscription rows; Subscription table is empty  | `prisma/seed.ts`                                        |
| No cancel endpoint                                           | `src/app/api/subscriptions/[id]/cancel/route.ts` does not exist |
| No UI beyond a raw transaction list                          | `src/app/app/subscriptions/page.tsx`                   |
| Price-change alerts aren't wired into NotificationService    | `src/services/NotificationService.ts`                  |

### Product opportunities
A complete Subscription Hub would:
1. **Aggregate** — turn `Transaction` history into per-merchant Subscription rows, normalizing names and dedup'ing variants.
2. **Project** — estimate the next charge date from cadence; show "$X due Friday" in-app.
3. **Alert** — surface price changes (≥ some threshold) via NotificationService once Gap #2 is built out; otherwise through in-app only.
4. **Act** — a cancel action that (a) marks the subscription INACTIVE locally and (b) triggers the appropriate downstream — a real system would call merchant cancel APIs or open a support ticket with a canned script.
5. **Spot free trials** — a $0 or $1 charge followed by a larger charge ≥10 days later is the heuristic; warn the customer before the conversion.

### Key files to modify
- `src/domain/subscription/detect.ts` — build the real detector.
- `src/services/SubscriptionService.ts` — orchestrate the detector, persist Subscription rows, expose a `cancel()` method.
- `src/services/NotificationService.ts` — wire price-change alerts (depends partly on Gap #2).
- `src/app/api/subscriptions/route.ts` — return persisted subscriptions instead of substrate.
- `src/app/api/subscriptions/[id]/cancel/route.ts` — new.
- `src/app/app/subscriptions/page.tsx` — new UI.
- `prisma/seed.ts` — can stay as-is; the detector should populate live.

### Spec-generation prompt (for the analysis agent)
> "Read `src/domain/subscription/detect.ts`, `src/services/SubscriptionService.ts`, and `src/app/app/subscriptions/page.tsx`. Write a PRD for AmpliMoney's Subscription Management Hub that (a) describes the detection algorithm, (b) enumerates UI states (empty, loading, detected, price-changed, cancelled), (c) specifies the cancel action's backend contract, and (d) lists acceptance criteria for a v1 ship."

---

## Strategic Enhancement Area 2 — Granular Alert Controls

**Marker: `LIMITATION_GRANULAR_ALERTS`**

### Current state
- `AlertPreference` Prisma model exists. Zero rows seeded.
- `src/domain/alert/rules.ts` exposes `evaluateGlobalThreshold()` (works, checks the $500 constant) and `evaluateUserRules()` (throws).
- `src/services/NotificationService.ts` consults only the global threshold.
- `/app/settings/alerts` renders a disabled form: select rule type, condition JSON, channels, quiet hours. Nothing persists.
- `GET|POST /api/alerts/preferences` persist and read rows but the evaluator never calls them.

### Why it matters
Power users describe this in vivid language (≈10 feedback notes):

- **Andre Beltran** *(seeded ticket)*: "I buy lumber at Home Depot, pay subs via Zelle, occasionally make a $3–5k tool purchase. My card gets locked ~2×/month. I'd pay for a power-user mode with a higher sensitivity threshold. I accept the risk. Stop protecting me from myself."
- **Dante R.**: "Alert control wanted — granular thresholds per account, merchant category filters."
- **Rate-reduction notice**: "A 30-day advance notice + prominent banner when you cut APY" — silent rate changes cost trust.
- **Apple Watch**: approve alerts from the watch without picking up the phone.

This is a fraud-prevention / friction-reduction gap where the system is **actively harming power users** because it has no way to learn their normal.

### Concrete gaps
| Gap                                                          | Where                                                   |
|--------------------------------------------------------------|---------------------------------------------------------|
| No per-user rule evaluation                                  | `src/domain/alert/rules.ts:evaluateUserRules`          |
| No per-account filter                                        | `src/domain/alert/rules.ts`                            |
| No merchant-category filter                                  | `src/domain/alert/rules.ts`                            |
| No rate-change alert path                                    | no scheduled job exists                                 |
| No low-balance alerts                                        | `src/domain/alert/rules.ts`                            |
| No channel routing (SMS/Push/Email)                          | `src/services/NotificationService.ts`                  |
| No quiet hours honoring                                      | `AlertPreference.quietHours` is stored but ignored      |
| No "dry run" preview                                         | no such endpoint                                        |
| UI is disabled and doesn't persist                           | `src/app/app/settings/alerts/page.tsx`                 |

### Product opportunities
1. **Rule types** — AMOUNT_THRESHOLD (with direction and account filter), MERCHANT_CATEGORY (include/exclude MCC list), RATE_CHANGE (per account, minimum percent delta), LOW_BALANCE (per account, fixed threshold).
2. **Channels** — IN_APP (always), PUSH (via APNs/FCM in prod), SMS (Twilio), EMAIL (SES). Users pick one or more per rule.
3. **Quiet hours** — `"22:00-07:00"` 24-hour format; in-app alerts always deliver, other channels suppress.
4. **Dry run** — "this rule would have matched 14 of your last 30 days of transactions" preview at save time.
5. **Feedback loop** — every PUSH alert carries a "not useful" tap-through that tunes the rule.

### Key files to modify
- `src/domain/alert/rules.ts` — implement `evaluateUserRules`, parse condition JSON with zod.
- `src/services/NotificationService.ts` — call `evaluateUserRules`, dispatch on returned channels, respect quiet hours.
- `src/app/api/alerts/preferences/route.ts` — add zod validation; add DELETE and a `/dry-run` sibling.
- `src/app/app/settings/alerts/page.tsx` — real (client-rendered) rule-builder UI.
- `prisma/schema.prisma` — the `AlertPreference` model exists; consider promoting `conditionJson` to typed columns per rule type if multi-tenant search is needed.

### Spec-generation prompt
> "Using `src/domain/alert/rules.ts`, `src/services/NotificationService.ts`, and the AlertPreference schema, draft a spec for user-defined alert rules. Cover rule grammar (per rule type), evaluation order (user rules AND global threshold? OR?), channel dispatch priority, quiet-hours semantics, the dry-run preview UX, and the data migration path if we normalize `conditionJson` to typed columns."

---

## Strategic Enhancement Area 3 — Mobile Check Deposit Image Quality

**Marker: `LIMITATION_DEPOSIT_IMAGE_QUALITY`**

### Current state
- `CheckDeposit` model exists with statuses PENDING_REVIEW / POSTED / REJECTED / STUCK.
- `src/domain/deposit/validation.ts:validateDepositSubmission` only checks that two image URLs were provided.
- `src/services/DepositService.ts:submit` accepts anything, then flips a synthetic ~20% of deposits to REJECTED with a canned "Image quality insufficient" reason.
- `/app/deposit` is a static form: account select, amount input, two "Capture" buttons that don't actually capture anything.
- There is no retry endpoint; a rejected customer has to re-enter the amount on the next attempt.
- The STUCK status exists in seed data (Andre's 5-day stuck deposit matches his support ticket) but no scheduled job actually moves deposits into it.

### Why it matters
13 direct feedback notes. Compared to the other two gaps, this one is more infrastructure-heavy (image analysis, background jobs), but the customer pain is high:

- **Support ticket — Andre Beltran** *(seeded)*: "'My mobile deposit from Monday still says pending.' Agent: 'Let me check.' Customer: 'This is the third time. Should I just stop using mobile deposit?'"
- **Alessandro Shapiro** *(feedback source)*: "I just upgraded to an iPhone 16 Pro and the deposit camera is somehow worse than on my iPhone 12."
- Customers lose trust in the feature entirely and fall back to paper deposit slips — an anti-goal for a mobile-first bank.

### Concrete gaps
| Gap                                                          | Where                                                   |
|--------------------------------------------------------------|---------------------------------------------------------|
| No client-side capture hints (corners, brightness, focus)    | `src/app/app/deposit/page.tsx`                         |
| No server-side image-quality scoring                         | `src/domain/deposit/validation.ts`                     |
| No MICR line OCR                                             | `src/domain/deposit/validation.ts`                     |
| No LAR vs. CAR amount cross-check                            | `src/domain/deposit/validation.ts`                     |
| No duplicate-check detection (MICR hash)                     | `src/services/DepositService.ts`                       |
| No retry endpoint preserving the original deposit id         | `src/app/api/deposits/[id]/retry/route.ts` does not exist |
| No scheduled stuck-deposit escalation                        | no cron job / nightly worker exists                     |
| No auto SupportTicket creation on STUCK                      | `src/services/TicketService.ts`                        |

### Product opportunities
1. **Client-side capture quality gates** — block the submit button until a lightweight on-device score passes.
2. **Server-side pipeline** — corner detect → deskew → blur/glare score → MICR OCR → LAR/CAR cross-check. Return structured `failureReason` so the UI can guide a retry.
3. **Retry UX** — if rejected, the next attempt opens with the original amount pre-filled and specific guidance ("we couldn't read the back — make sure you've signed and "For mobile deposit only" is visible").
4. **Stuck escalation** — a nightly job that moves PENDING_REVIEW → STUCK past `DEPOSIT_STUCK_ESCALATION_HOURS` and auto-opens a SupportTicket with `primaryTag=DEPOSIT_STUCK`, linking the deposit and recent threads.
5. **Customer visibility** — when a deposit is STUCK, the dashboard shows a specific banner ("We're looking into it, here's your ticket #") instead of a silent PENDING.

### Key files to modify
- `src/domain/deposit/validation.ts` — real validation pipeline.
- `src/services/DepositService.ts` — remove synthetic rejection, add retry and stuck-escalation paths.
- `src/app/app/deposit/page.tsx` — live capture UX, retry flow.
- `src/app/api/deposits/[id]/retry/route.ts` — new.
- Background job infrastructure — not present today; pick an approach (node-cron in-process, external scheduler, or a serverless job).

### Spec-generation prompt
> "Read `src/domain/deposit/validation.ts`, `src/services/DepositService.ts`, and `src/app/app/deposit/page.tsx`. Write a spec covering (a) the client-side capture contract, (b) the server-side image-quality pipeline, (c) the retry UX including preserved deposit id, and (d) the stuck-deposit escalation worker that auto-opens tickets. Include a rollout plan: how do you ship the image-quality layer without degrading the happy-path for deposits that would have succeeded?"

---

## Quick reference: code markers

Every marker below appears as a comment block in code AND is cross-referenced from this file. `grep -R "LIMITATION_" src/ docs/` should return exactly these three families.

| Marker                             | Primary code location                          |
|------------------------------------|------------------------------------------------|
| `LIMITATION_SUBSCRIPTION_HUB`      | `src/domain/subscription/detect.ts`            |
| `LIMITATION_GRANULAR_ALERTS`       | `src/domain/alert/rules.ts`                    |
| `LIMITATION_DEPOSIT_IMAGE_QUALITY` | `src/domain/deposit/validation.ts`             |

Each marker also appears in:
- the model comment in `prisma/schema.prisma`,
- the relevant service file's header comment,
- the relevant UI page's header comment,
- the relevant API route's header comment,
- seeded `SupportTicket.bodyPreview` strings that quote customers verbatim,
- this document.
