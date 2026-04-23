# User Flows

Step-by-step walkthroughs per role. "Current limitations" sections flag points that touch one of the deliberate gaps — see [`known-limitations.md`](./known-limitations.md) for full specs.

## Customer flows

### View accounts and activity

1. Customer signs in at `/login` — picks a persona.
2. Lands on `/app`. AppLayout (`src/app/app/layout.tsx`) reads the `x-user-id` cookie and redirects agents/admins to their consoles.
3. Dashboard page calls `AccountService.listForCustomer()`, `AccountService.recentTransactions()`, `RewardsService.getAccount()`, `AccountService.summaryTotals()`.
4. Renders three StatCards (deposits, credit owed, points), the account grid, and the last 12 transactions.
5. Clicking an account navigates to `/app/accounts/[id]` with a 50-transaction history.

**Current limitations**:
- "Recurring charges" link in the header sends to the Subscription Hub placeholder (**LIMITATION_SUBSCRIPTION_HUB**).

### Send money (internal transfer)

1. Customer navigates to `/app/transfers`.
2. Picks a source and destination account, enters an amount, clicks "Move money."
3. `POST /api/transfers` → `TransferService.createTransfer()`.
4. Service calls `validateTransfer()` from `src/domain/transfer/validation.ts` — checks amount, funds, and daily limit.
5. Valid → Prisma transaction writes a Transfer row, a DEBIT Transaction on the source, a CREDIT Transaction on the destination, and updates both balances.
6. Returns the Transfer; UI reloads.

**Business rules applied**:
- Amount > 0 and ≤ balance.
- Daily INTERNAL limit $50,000.
- Self-transfer allowed for INTERNAL rail only.

### Send money (Zelle)

1. Customer navigates to `/app/transfers`, Zelle panel.
2. Picks a saved recipient (Payee with `rail = ZELLE`) and an amount.
3. `POST /api/transfers` with `rail: ZELLE`.
4. `validateTransfer()` requires `externalPayeeId` and rejects self-transfer.
5. Service creates a Transfer + a TRANSFER-type Transaction in the source account and decrements the balance. Zelle-rail transfers complete immediately in this demo.

**Current limitations**:
- No "Are you sending $X to Jane D.?" confirmation step — raised repeatedly in the feedback dataset (Alina K.). Not on the headline roadmap but called out in `domain/transfer/validation.ts` file header.

### Mobile check deposit

1. Customer navigates to `/app/deposit`.
2. Picks a deposit account, enters the check amount, taps the two "Capture" buttons.
3. `POST /api/deposits` → `DepositService.submit()`.
4. Service calls `validateDepositSubmission()` — trivial checks.
5. Service flips a synthetic ~20% of deposits to REJECTED; the rest go to PENDING_REVIEW.

**Current limitations (**LIMITATION_DEPOSIT_IMAGE_QUALITY**)**:
- No real image analysis.
- No retry UX — the customer has to re-enter everything.
- Stuck deposits (PENDING_REVIEW past 48 hours) are a status value only; no code actually sets it, and the STUCK seed data is hand-placed.

### Redeem rewards

1. Customer navigates to `/app/rewards`.
2. Sees points balance, tier, and two redemption tiles: Travel (1.25×) and Rent Credit (1×).
3. Clicks Redeem → `RewardsService.redeem()`.
4. Service calls `canRedeem()` (≥ 2,500 points, ≤ balance) and `quoteRedemption()`.
5. Valid → Prisma transaction decrements the points balance and writes a REDEEMED RewardsActivity row.

### File a dispute

1. Customer sees an unfamiliar charge on `/app/accounts/[id]`.
2. (Future UI) clicks Dispute → `POST /api/disputes`.
3. `DisputeService.file()` calls `checkDisputeEligibility()`:
   - Transaction must be POSTED.
   - Must be within `DISPUTE_ELIGIBILITY_DAYS` (60) of `postedAt`.
   - No active dispute already exists.
   - Requested amount ≤ transaction amount.
4. Valid → Prisma transaction creates a Dispute row and flips the Transaction to DISPUTED.

### View support tickets

1. Customer navigates to `/app/help`.
2. `TicketService.listForCustomer()` returns their tickets.
3. UI shows an ugly but complete table — channel, status, last update.

---

## Support agent flows

### Work the queue

1. Maya signs in — lands on `/agent/tickets` (see `src/app/agent/layout.tsx` redirect).
2. Page calls `TicketService.listQueueForAgent()` — OPEN + ESCALATED tickets, oldest first.
3. Sees four seeded support tickets that directly reference the three gaps (deposit-stuck-5-days, email-SLA-missed, subscriptions-request, Zelle-recipient-ambiguity) plus a resolved chat-context-loss ticket for context.

### Triage disputes (pre-admin)

1. Agent navigates to `/agent/disputes`.
2. `DisputeService.listPending()` — PENDING + UNDER_REVIEW.
3. Agent can add notes or reassign (mechanics stubbed — not wired in this demo).

---

## Admin flows

### Approve / deny disputes

1. Ops Admin signs in — lands on `/admin/disputes`.
2. `DisputeService.listPending()` returns all disputes awaiting decision.
3. Admin clicks Approve → `POST /api/admin/disputes { disputeId, decision: 'APPROVE' }`.
4. `DisputeService.decide()`:
   - Approve → creates a reversing CREDIT Transaction for the dispute amount, increments the account balance, marks Dispute APPROVED.
   - Deny → flips the original Transaction back to POSTED, marks Dispute DENIED.

---

## Cross-role observations

- Every authenticated page reads the `x-user-id` cookie via `cookies()` and loads the current user via Prisma — no server-side session store.
- API routes read the same header (set from the cookie by the client on fetch) via `requireAuth()` and friends in `src/lib/auth.ts`.
- Pages that surface a deliberate gap render a `LimitationBanner` (yellow strip) that names the code marker so the flow from page → marker → docs is obvious.
