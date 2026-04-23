/**
 * Mobile Check Deposit Service
 *
 * Gap #3 surface — LIMITATION_DEPOSIT_IMAGE_QUALITY.
 *
 * Today:
 *   - `submit()` accepts any two image URLs and writes a CheckDeposit row.
 *   - Synthetic rejection: SYNTHETIC_DEPOSIT_REJECTION_RATE (20%) of
 *     submissions are flipped to REJECTED with a canned reason ("Image
 *     quality insufficient"). There is no actual image analysis.
 *   - There is no retry endpoint — a rejected customer must re-enter the
 *     amount and resubmit from scratch.
 *   - There is no background job to escalate STUCK deposits. The STUCK
 *     state exists in seed data only.
 *
 * Complete implementation would:
 *   - Run a real image-quality pipeline (corner detection, blur, MICR OCR).
 *   - Preserve the deposit id across a retry so the customer doesn't re-key.
 *   - Nightly-scan PENDING_REVIEW rows past DEPOSIT_STUCK_ESCALATION_HOURS
 *     and auto-open a SupportTicket (primaryTag=DEPOSIT_STUCK) that links
 *     the deposit + the customer's last N support threads.
 *
 * See domain/deposit/validation.ts for the full spec.
 */

import { prisma } from '@/lib/db'
import { DepositStatus } from '@/lib/enums'
import { validateDepositSubmission } from '@/domain/deposit/validation'
import { DepositSubmissionInput } from '@/domain/deposit/types'
import { SYNTHETIC_DEPOSIT_REJECTION_RATE } from '@/lib/constants'

export class DepositService {
  async submit(input: DepositSubmissionInput) {
    const totalToday = 0 // simplified: not computing daily aggregate here
    const validation = validateDepositSubmission(input, totalToday)
    if (!validation.isValid) {
      return { success: false, error: validation.errors[0].message }
    }

    // LIMITATION_DEPOSIT_IMAGE_QUALITY: synthetic rejection in lieu of a
    // real image-quality pipeline.
    const syntheticallyRejected = Math.random() < SYNTHETIC_DEPOSIT_REJECTION_RATE

    const deposit = await prisma.checkDeposit.create({
      data: {
        accountId: input.accountId,
        amount: input.amount,
        status: syntheticallyRejected ? DepositStatus.REJECTED : DepositStatus.PENDING_REVIEW,
        rejectionReason: syntheticallyRejected ? 'Image quality insufficient' : null,
        frontImageUrl: input.frontImageUrl,
        backImageUrl: input.backImageUrl,
      },
    })

    return { success: true, deposit }
  }

  async list(accountId: string) {
    return prisma.checkDeposit.findMany({
      where: { accountId },
      orderBy: { submittedAt: 'desc' },
      take: 20,
    })
  }
}

export const depositService = new DepositService()
