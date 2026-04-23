/**
 * Demo-only endpoint that powers the /login persona picker.
 *
 * Returns all seeded users with their ids so the client can store one
 * in the `x-user-id` cookie. NOT something you'd expose in production.
 */

import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db'

export async function GET() {
  const users = await prisma.user.findMany({
    select: { id: true, email: true, name: true, role: true },
    orderBy: { createdAt: 'asc' },
  })
  return NextResponse.json({ users })
}
