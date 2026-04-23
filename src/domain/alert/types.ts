import { AlertRuleType, AlertChannel } from '@/lib/enums'

export interface AlertEvaluationInput {
  transactionAmount: number
  accountId: string
  mcc?: string | null
  // The global threshold from constants.ts. Kept as a parameter so the
  // evaluator stays pure and testable.
  globalThresholdUsd: number
}

export interface AlertEvaluationResult {
  shouldAlert: boolean
  reason: AlertRuleType | null
  channels: AlertChannel[]
}

export interface AlertRuleCondition {
  ruleType: AlertRuleType
  // Free-form per-rule config that the (missing) rules engine would parse
  // into a concrete predicate. See LIMITATION_GRANULAR_ALERTS.
  conditionJson: string
  channels: AlertChannel[]
}
