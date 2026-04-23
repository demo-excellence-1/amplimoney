/**
 * Dispute Assignment
 *
 * Routes a new dispute to an agent and sets its review priority.
 *
 * V1 heuristic: UNAUTHORIZED disputes are HIGH priority (fraud concern),
 * AMOUNT_MISMATCH/DUPLICATE are MEDIUM, others LOW. Assignment is simple
 * round-robin across available support agents; a production system would
 * weight by case-type expertise and current workload.
 */

import { User } from '@prisma/client'
import { UserRole, DisputeReason } from '@/lib/enums'
import { DisputeAssignment } from './types'

export function determinePriority(reason: DisputeReason): DisputeAssignment['priority'] {
  switch (reason) {
    case DisputeReason.UNAUTHORIZED: return 'HIGH'
    case DisputeReason.DUPLICATE:
    case DisputeReason.AMOUNT_MISMATCH: return 'MEDIUM'
    default: return 'LOW'
  }
}

/**
 * Pick the next available agent. If no support agents are online, returns
 * null (the dispute goes to the unassigned queue).
 */
export function assignToAgent(
  reason: DisputeReason,
  agents: User[],
  currentLoadByAgentId: Record<string, number>
): DisputeAssignment {
  const supportAgents = agents.filter((a) => a.role === UserRole.SUPPORT_AGENT)
  if (supportAgents.length === 0) {
    return { agentId: null, priority: determinePriority(reason), reason }
  }

  const sorted = [...supportAgents].sort((a, b) => {
    return (currentLoadByAgentId[a.id] ?? 0) - (currentLoadByAgentId[b.id] ?? 0)
  })

  return {
    agentId: sorted[0].id,
    priority: determinePriority(reason),
    reason,
  }
}
