import { describe, it, expect } from 'vitest'
import { canTransitionToStatus, isWithinDisputeWindow } from '../transaction/lifecycle'
import { TransactionStatus } from '@/lib/enums'
import { DISPUTE_ELIGIBILITY_DAYS } from '@/lib/constants'

describe('canTransitionToStatus', () => {
  it('allows PENDING → POSTED', () => {
    expect(canTransitionToStatus(TransactionStatus.PENDING, TransactionStatus.POSTED).isAllowed).toBe(true)
  })

  it('allows POSTED → DISPUTED', () => {
    expect(canTransitionToStatus(TransactionStatus.POSTED, TransactionStatus.DISPUTED).isAllowed).toBe(true)
  })

  it('rejects PENDING → DISPUTED', () => {
    expect(canTransitionToStatus(TransactionStatus.PENDING, TransactionStatus.DISPUTED).isAllowed).toBe(false)
  })

  it('rejects any transition from FAILED', () => {
    expect(canTransitionToStatus(TransactionStatus.FAILED, TransactionStatus.POSTED).isAllowed).toBe(false)
  })
})

describe('isWithinDisputeWindow', () => {
  it('returns true for recently-posted transactions', () => {
    const tx: any = { postedAt: new Date() }
    expect(isWithinDisputeWindow(tx)).toBe(true)
  })

  it('returns false for transactions past the window', () => {
    const veryOld = new Date()
    veryOld.setDate(veryOld.getDate() - (DISPUTE_ELIGIBILITY_DAYS + 5))
    const tx: any = { postedAt: veryOld }
    expect(isWithinDisputeWindow(tx)).toBe(false)
  })

  it('returns false for transactions without a postedAt', () => {
    const tx: any = { postedAt: null }
    expect(isWithinDisputeWindow(tx)).toBe(false)
  })
})
