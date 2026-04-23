/**
 * Alert Preferences endpoint — Gap #2 stub.
 *
 * LIMITATION_GRANULAR_ALERTS: GET returns whatever rows happen to live in
 * AlertPreference (empty out of the box) and a warning that no evaluator
 * reads them. POST persists a row but it is never consulted by
 * NotificationService. See src/domain/alert/rules.ts for the full spec.
 */

import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/auth'
import { prisma } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const user = await requireAuth(request.headers)
    const preferences = await prisma.alertPreference.findMany({ where: { userId: user.id } })
    return NextResponse.json({
      preferences,
      limitation: 'LIMITATION_GRANULAR_ALERTS',
      note: 'Preferences are persisted but the NotificationService does not read them yet.',
    })
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 401 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await requireAuth(request.headers)
    const body = await request.json()
    const created = await prisma.alertPreference.create({
      data: {
        userId: user.id,
        ruleType: body.ruleType,
        conditionJson: JSON.stringify(body.condition ?? {}),
        channelsCsv: (body.channels ?? ['IN_APP']).join(','),
        quietHours: body.quietHours,
      },
    })
    return NextResponse.json({
      preference: created,
      limitation: 'LIMITATION_GRANULAR_ALERTS',
      note: 'Rule saved — but no code evaluates it yet.',
    })
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 400 })
  }
}
