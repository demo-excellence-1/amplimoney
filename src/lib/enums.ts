/**
 * Application Enums
 *
 * SQLite does not support native enums, so all enum fields are stored as
 * strings in the database. This file provides TypeScript enums and type
 * guards for validation at the application layer.
 *
 * These enums match the string values stored in the database and documented
 * in prisma/schema.prisma.
 */

// ============================================================================
// USER ENUMS
// ============================================================================

export enum UserRole {
  CUSTOMER = 'CUSTOMER',
  SUPPORT_AGENT = 'SUPPORT_AGENT',
  ADMIN = 'ADMIN',
}

export enum KycStatus {
  PENDING = 'PENDING',
  VERIFIED = 'VERIFIED',
  REJECTED = 'REJECTED',
}

// ============================================================================
// ACCOUNT ENUMS
// ============================================================================

export enum AccountType {
  CHECKING = 'CHECKING',
  SAVINGS = 'SAVINGS',
  CREDIT_CARD = 'CREDIT_CARD',
}

export enum AccountSubtype {
  PERSONAL = 'PERSONAL',
  BUSINESS = 'BUSINESS',
}

// ============================================================================
// CARD ENUMS
// ============================================================================

export enum CardType {
  DEBIT = 'DEBIT',
  CREDIT = 'CREDIT',
}

export enum CardNetwork {
  VISA = 'VISA',
  MASTERCARD = 'MASTERCARD',
  AMEX = 'AMEX',
}

export enum CardStatus {
  ACTIVE = 'ACTIVE',
  LOCKED = 'LOCKED',
  EXPIRED = 'EXPIRED',
  CANCELLED = 'CANCELLED',
}

// ============================================================================
// TRANSACTION ENUMS
// ============================================================================

export enum TransactionType {
  DEBIT = 'DEBIT',
  CREDIT = 'CREDIT',
  TRANSFER = 'TRANSFER',
  FEE = 'FEE',
  DEPOSIT = 'DEPOSIT',
  INTEREST = 'INTEREST',
}

export enum TransactionStatus {
  PENDING = 'PENDING',
  POSTED = 'POSTED',
  FAILED = 'FAILED',
  DISPUTED = 'DISPUTED',
}

// ============================================================================
// TRANSFER ENUMS
// ============================================================================

export enum TransferStatus {
  SCHEDULED = 'SCHEDULED',
  PENDING = 'PENDING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
  CANCELLED = 'CANCELLED',
}

/**
 * Movement rails. Amount limits and settlement windows are rail-dependent
 * (see domain/transfer/limits.ts).
 */
export enum TransferRail {
  INTERNAL = 'INTERNAL',
  ZELLE = 'ZELLE',
  ACH = 'ACH',
  WIRE = 'WIRE',
}

export enum PayeeRail {
  ZELLE = 'ZELLE',
  ACH = 'ACH',
  BILL_PAY = 'BILL_PAY',
}

// ============================================================================
// DEPOSIT ENUMS
// ============================================================================

export enum DepositStatus {
  PENDING_REVIEW = 'PENDING_REVIEW',
  POSTED = 'POSTED',
  REJECTED = 'REJECTED',
  // STUCK = deposit lingering in PENDING_REVIEW past the SLA window.
  // LIMITATION_DEPOSIT_IMAGE_QUALITY: stuck deposits have no auto-escalation today.
  STUCK = 'STUCK',
}

// ============================================================================
// REWARDS ENUMS
// ============================================================================

export enum RewardsTier {
  BRONZE = 'BRONZE',
  SILVER = 'SILVER',
  GOLD = 'GOLD',
  PLATINUM = 'PLATINUM',
}

export enum RewardsActivityType {
  EARNED = 'EARNED',
  REDEEMED = 'REDEEMED',
  BONUS = 'BONUS',
  ADJUSTED = 'ADJUSTED',
}

export enum RewardsRedemptionType {
  TRAVEL = 'TRAVEL',
  RENT_CREDIT = 'RENT_CREDIT',
  STATEMENT_CREDIT = 'STATEMENT_CREDIT',
  GIFT_CARD = 'GIFT_CARD',
}

// ============================================================================
// SUBSCRIPTION ENUMS
// ============================================================================

export enum SubscriptionFrequency {
  WEEKLY = 'WEEKLY',
  MONTHLY = 'MONTHLY',
  QUARTERLY = 'QUARTERLY',
  YEARLY = 'YEARLY',
}

// ============================================================================
// ALERT ENUMS
// ============================================================================

/**
 * The rule types the (not-yet-implemented) granular alert engine would
 * evaluate. See domain/alert/rules.ts — LIMITATION_GRANULAR_ALERTS.
 */
export enum AlertRuleType {
  AMOUNT_THRESHOLD = 'AMOUNT_THRESHOLD',
  MERCHANT_CATEGORY = 'MERCHANT_CATEGORY',
  RATE_CHANGE = 'RATE_CHANGE',
  LOW_BALANCE = 'LOW_BALANCE',
}

export enum AlertChannel {
  IN_APP = 'IN_APP',
  PUSH = 'PUSH',
  SMS = 'SMS',
  EMAIL = 'EMAIL',
}

// ============================================================================
// SUPPORT & DISPUTES
// ============================================================================

export enum TicketStatus {
  OPEN = 'OPEN',
  PENDING_CUSTOMER = 'PENDING_CUSTOMER',
  RESOLVED = 'RESOLVED',
  ESCALATED = 'ESCALATED',
}

export enum TicketChannel {
  EMAIL = 'EMAIL',
  CHAT = 'CHAT',
  PHONE = 'PHONE',
  IN_APP = 'IN_APP',
}

export enum TicketTag {
  DEPOSIT_STUCK = 'DEPOSIT_STUCK',
  CHAT_CONTEXT_LOSS = 'CHAT_CONTEXT_LOSS',
  EMAIL_SLA = 'EMAIL_SLA',
  ZELLE_CONFIRMATION = 'ZELLE_CONFIRMATION',
  OTHER = 'OTHER',
}

export enum DisputeReason {
  UNAUTHORIZED = 'UNAUTHORIZED',
  DUPLICATE = 'DUPLICATE',
  GOODS_NOT_RECEIVED = 'GOODS_NOT_RECEIVED',
  QUALITY_ISSUE = 'QUALITY_ISSUE',
  AMOUNT_MISMATCH = 'AMOUNT_MISMATCH',
  OTHER = 'OTHER',
}

export enum DisputeStatus {
  PENDING = 'PENDING',
  UNDER_REVIEW = 'UNDER_REVIEW',
  APPROVED = 'APPROVED',
  DENIED = 'DENIED',
  CLOSED = 'CLOSED',
}

// ============================================================================
// TYPE GUARDS
// ============================================================================

export function isValidUserRole(value: string): value is UserRole {
  return Object.values(UserRole).includes(value as UserRole)
}

export function isValidAccountType(value: string): value is AccountType {
  return Object.values(AccountType).includes(value as AccountType)
}

export function isValidTransferRail(value: string): value is TransferRail {
  return Object.values(TransferRail).includes(value as TransferRail)
}

export function isValidDisputeStatus(value: string): value is DisputeStatus {
  return Object.values(DisputeStatus).includes(value as DisputeStatus)
}
