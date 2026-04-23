/**
 * Mobile Check Deposit Validation
 *
 * Pure rules for whether a submitted check image passes intake.
 *
 * LIMITATION_DEPOSIT_IMAGE_QUALITY
 *
 * Real banks run a pipeline on the captured front/back images:
 *   - Corner detection + deskew / perspective correction
 *   - MICR line OCR (routing & account)
 *   - Courtesy / legal amount comparison (LAR vs CAR)
 *   - Blur / glare / contrast heuristics
 *   - Duplicate-check detection via MICR hashing
 *
 * AmpliMoney's current implementation does ALMOST NONE of this. We accept
 * any two URLs, do a trivial "was something provided" check, and rely on
 * DepositService to synthetically reject ~20% of deposits with a canned
 * "Image quality insufficient" message — which is the exact frustration
 * customers describe in feedback ("deposit blurry despite new phone",
 * "deposit stuck pending 5 days", "should I just stop using mobile deposit?").
 *
 * Customer impact (13 notes in feedback dataset):
 *   - Ambiguity about WHY a deposit was rejected.
 *   - No retry-with-guidance UX.
 *   - Stuck deposits never auto-escalate to a support ticket.
 *   - Customers lose trust and fall back to paper deposit slips.
 *
 * Enhancement opportunities:
 *   - Client-side capture hints (brightness, corners, focus) before submit.
 *   - Server-side image-quality scoring + specific failure reasons.
 *   - Automatic stuck-deposit escalation (after DEPOSIT_STUCK_ESCALATION_HOURS)
 *     that opens a SupportTicket with primaryTag=DEPOSIT_STUCK and links the
 *     deposit + any related ACH traces.
 *   - Duplicate-check detection via MICR hash (requires OCR).
 *   - Retry endpoint that preserves the original deposit id so the customer
 *     isn't asked for the check amount again.
 *
 * Code touch-points for the agent:
 *   - This file: replace stub validation with a real quality layer.
 *   - services/DepositService.ts: remove synthetic rejection, wire retry path.
 *   - app/app/deposit/page.tsx: add capture hints + retry UX.
 *   - app/api/deposits/[id]/retry/route.ts: new endpoint.
 *   - constants.ts: tune DEPOSIT_STUCK_ESCALATION_HOURS.
 */

import { DAILY_DEPOSIT_LIMIT } from '@/lib/constants'
import { DepositSubmissionInput, DepositValidation, DepositValidationError } from './types'

export function validateDepositSubmission(
  input: DepositSubmissionInput,
  totalDepositedTodayCents: number
): DepositValidation {
  const errors: DepositValidationError[] = []

  if (!input.amount || input.amount <= 0) {
    errors.push({ code: 'AMOUNT_INVALID', message: 'Enter the check amount.' })
  }

  if (input.amount + totalDepositedTodayCents / 100 > DAILY_DEPOSIT_LIMIT) {
    errors.push({
      code: 'EXCEEDS_DAILY_LIMIT',
      message: `Would exceed your $${DAILY_DEPOSIT_LIMIT.toLocaleString()} daily deposit limit.`,
    })
  }

  // LIMITATION_DEPOSIT_IMAGE_QUALITY: we do no real quality check here.
  // A real implementation would call an image-quality scorer and attach
  // structured guidance (corners, glare, blur) to the error.
  if (!input.frontImageUrl || !input.backImageUrl) {
    errors.push({
      code: 'MISSING_IMAGE',
      message: 'Both the front and back images of the check are required.',
    })
  }

  return { isValid: errors.length === 0, errors }
}
