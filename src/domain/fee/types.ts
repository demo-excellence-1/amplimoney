export interface FeeBreakdown {
  baseAmount: number
  fees: Array<{ label: string; amount: number }>
  totalFees: number
  totalWithFees: number
}
