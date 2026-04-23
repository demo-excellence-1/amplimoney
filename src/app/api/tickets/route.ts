import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/auth'
import { ticketService } from '@/services/TicketService'
import { TicketChannel, TicketTag } from '@/lib/enums'

export async function GET(request: NextRequest) {
  try {
    const user = await requireAuth(request.headers)
    const tickets = await ticketService.listForCustomer(user.id)
    return NextResponse.json({ tickets })
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 401 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await requireAuth(request.headers)
    const body = await request.json()
    const ticket = await ticketService.create({
      customerId: user.id,
      subject: body.subject,
      bodyPreview: body.bodyPreview,
      channel: body.channel as TicketChannel,
      primaryTag: body.primaryTag as TicketTag,
    })
    return NextResponse.json({ ticket })
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 400 })
  }
}
