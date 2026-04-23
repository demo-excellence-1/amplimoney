/**
 * Application Constants
 *
 * Configurable business rule values. Changing these affects platform
 * behavior. Values that are the subject of an active known-limitation
 * (see docs/known-limitations.md) are flagged with a LIMITATION_* marker.
 */

// ============================================================================
// FEES
// ============================================================================

/** ATM withdrawal fee outside the AmpliMoney network. */
export const OUT_OF_NETWORK_ATM_FEE = 3.00

/** Flat fee for outgoing wire transfers (domestic). */
export const WIRE_FEE_DOMESTIC = 25.00

/** Flat fee for outgoing international wire transfers. */
export const WIRE_FEE_INTERNATIONAL = 45.00

/** Overdraft fee charged when a transaction posts against insufficient funds. */
export const OVERDRAFT_FEE = 34.00

/** Monthly maintenance fee; waived if direct deposit ≥ $500/month. */
export const MONTHLY_MAINTENANCE_FEE = 5.00
export const MAINTENANCE_WAIVER_DEPOSIT_THRESHOLD = 500.00

/** Foreign transaction fee as a percent of the transaction amount. */
export const FOREIGN_TRANSACTION_FEE_PERCENTAGE = 0.03

// ============================================================================
// TRANSFER LIMITS
// ============================================================================

/** Default daily limits per rail (dollars). Actual limits may be tightened
 *  for newly-verified accounts; see domain/transfer/limits.ts. */
export const TRANSFER_DAILY_LIMITS = {
  INTERNAL: 50_000,
  ZELLE: 3_500,
  ACH: 25_000,
  WIRE: 100_000,
} as const

/** Settlement windows (business days) per rail. */
export const TRANSFER_SETTLEMENT_DAYS = {
  INTERNAL: 0,
  ZELLE: 0,
  ACH: 3,
  WIRE: 1,
} as const

// ============================================================================
// DISPUTE RULES
// ============================================================================

/** Window (in days) a customer has to file a dispute after a transaction posts. */
export const DISPUTE_ELIGIBILITY_DAYS = 60

// ============================================================================
// CHECK DEPOSIT
// ============================================================================

/** Daily cap for mobile check deposits. */
export const DAILY_DEPOSIT_LIMIT = 10_000

/** Hours after submission before a PENDING_REVIEW deposit is flagged STUCK.
 *
 *  LIMITATION_DEPOSIT_IMAGE_QUALITY: no scheduled job actually runs the check —
 *  the STUCK state today is populated manually in seed data only. A real
 *  implementation would sweep deposits past this window nightly and open a
 *  support ticket automatically.
 */
export const DEPOSIT_STUCK_ESCALATION_HOURS = 48

/** Synthetic rejection rate used by DepositService while real image-quality
 *  checks are unimplemented. See LIMITATION_DEPOSIT_IMAGE_QUALITY.
 */
export const SYNTHETIC_DEPOSIT_REJECTION_RATE = 0.20

// ============================================================================
// REWARDS
// ============================================================================

/** Base earn rate on AmpliCard credit purchases: 1 point per dollar. */
export const REWARDS_BASE_EARN_PER_DOLLAR = 1

/** Multiplier for rent payments on AmpliCard — the "points on rent" USP. */
export const REWARDS_RENT_MULTIPLIER = 3

/** Redemption rate: travel credit redeems at a bonus vs. statement credit. */
export const REWARDS_TRAVEL_REDEMPTION_RATE = 0.0125  // 1 point = $0.0125
export const REWARDS_STATEMENT_REDEMPTION_RATE = 0.0100 // 1 point = $0.01

/** Signup bonus for new checking customers. */
export const CHECKING_SIGNUP_BONUS = 500

// ============================================================================
// ALERTS — LIMITATION_GRANULAR_ALERTS
// ============================================================================

/**
 * Global alert threshold. Today every user receives a push notification on
 * any transaction that exceeds this value, regardless of account, category
 * or personal preference.
 *
 * LIMITATION_GRANULAR_ALERTS: users cannot yet define per-account or
 * per-merchant-category rules. See domain/alert/rules.ts and
 * docs/known-limitations.md.
 */
export const GLOBAL_ALERT_THRESHOLD_USD = 500

// ============================================================================
// FEATURE FLAGS
// ============================================================================

/**
 * Feature flags for v2+ enhancements. All default false in v1.
 * Each maps to a known-limitation entry.
 */
export const FEATURE_FLAGS = {
  SUBSCRIPTION_HUB: false,       // LIMITATION_SUBSCRIPTION_HUB
  GRANULAR_ALERTS: false,        // LIMITATION_GRANULAR_ALERTS
  DEPOSIT_QUALITY_CHECK: false,  // LIMITATION_DEPOSIT_IMAGE_QUALITY
  ZELLE_RECIPIENT_CONFIRMATION: false,
  AUTO_REFUND: false,
  SCHEDULED_TRANSFERS: false,
  DEVICE_TRUST_30_DAYS: false,
}
