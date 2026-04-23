/**
 * Support Ticket Service
 *
 * CRUD for the SupportTicket model + simple agent-facing actions.
 */

import { prisma } from '@/lib/db'
import { TicketStatus, TicketChannel, TicketTag } from '@/lib/enums'

export interface CreateTicketInput {
  customerId: string
  subject: string
  bodyPreview: string
  channel: TicketChannel
  primaryTag?: TicketTag
}

export class TicketService {
  async listForCustomer(customerId: string) {
    return prisma.supportTicket.findMany({
      where: { customerId },
      orderBy: { lastMessageAt: 'desc' },
      include: { agent: true },
    })
  }

  async listQueueForAgent() {
    return prisma.supportTicket.findMany({
      where: { status: { in: [TicketStatus.OPEN, TicketStatus.ESCALATED] } },
      orderBy: { lastMessageAt: 'asc' },
      include: { customer: true, agent: true },
    })
  }

  async create(input: CreateTicketInput) {
    return prisma.supportTicket.create({
      data: {
        customerId: input.customerId,
        subject: input.subject,
        bodyPreview: input.bodyPreview,
        channel: input.channel,
        primaryTag: input.primaryTag ?? TicketTag.OTHER,
      },
    })
  }

  async assign(ticketId: string, agentId: string) {
    return prisma.supportTicket.update({
      where: { id: ticketId },
      data: { agentId, lastMessageAt: new Date() },
    })
  }

  async updateStatus(ticketId: string, status: TicketStatus) {
    return prisma.supportTicket.update({
      where: { id: ticketId },
      data: {
        status,
        resolvedAt: status === TicketStatus.RESOLVED ? new Date() : null,
        lastMessageAt: new Date(),
      },
    })
  }
}

export const ticketService = new TicketService()
