import { describe, it, expect } from 'vitest'
import { checkDisputeEligibility } from '../dispute/eligibility'
import { determinePriority } from '../dispute/assignment'
import { TransactionStatus, DisputeStatus, DisputeReason } from '@/lib/enums'

const baseTx = {
  id: 't1',
  accountId: 'a1',
  type: 'DEBIT',
  amount: -100,
  status: TransactionStatus.POSTED,
  merchantName: 'Merchant',
  mcc: '5812',
  description: 'Test',
  isSubscription: false,
  postedAt: new Date(),
  createdAt: new Date(),
  disputes: [],
}

describe('checkDisputeEligibility', () => {
  it('accepts a posted transaction within the window', () => {
    const r = checkDisputeEligibility(baseTx, 100)
    expect(r.isEligible).toBe(true)
    expect(r.maxAmount).toBe(100)
  })

  it('rejects pending transactions', () => {
    const r = checkDisputeEligibility({ ...baseTx, status: TransactionStatus.PENDING }, 100)
    expect(r.isEligible).toBe(false)
    expect(r.reason).toBe('TRANSACTION_NOT_POSTED')
  })

  it('rejects a transaction past the dispute window', () => {
    const veryOld = new Date()
    veryOld.setDate(veryOld.getDate() - 200)
    const r = checkDisputeEligibility({ ...baseTx, postedAt: veryOld }, 100)
    expect(r.reason).toBe('DISPUTE_WINDOW_EXPIRED')
  })

  it('rejects when there is an active dispute', () => {
    const r = checkDisputeEligibility(
      {
        ...baseTx,
        disputes: [
          {
            id: 'd1',
            transactionId: 't1',
            requesterId: 'u1',
            processedById: null,
            reason: DisputeReason.UNAUTHORIZED,
            reasonDetail: null,
            amount: 50,
            evidence: null,
            status: DisputeStatus.PENDING,
            adminNote: null,
            requestedAt: new Date(),
            resolvedAt: null,
          },
        ],
      },
      100,
    )
    expect(r.reason).toBe('ALREADY_DISPUTED')
  })

  it('rejects when requested amount exceeds the transaction amount', () => {
    const r = checkDisputeEligibility(baseTx, 500)
    expect(r.reason).toBe('AMOUNT_EXCEEDS_TRANSACTION')
  })
})

describe('determinePriority', () => {
  it('marks unauthorized as HIGH', () => {
    expect(determinePriority(DisputeReason.UNAUTHORIZED)).toBe('HIGH')
  })
  it('marks duplicate and amount-mismatch as MEDIUM', () => {
    expect(determinePriority(DisputeReason.DUPLICATE)).toBe('MEDIUM')
    expect(determinePriority(DisputeReason.AMOUNT_MISMATCH)).toBe('MEDIUM')
  })
  it('marks others as LOW', () => {
    expect(determinePriority(DisputeReason.OTHER)).toBe('LOW')
  })
})
