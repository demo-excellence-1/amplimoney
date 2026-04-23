/**
 * Server-side session helpers. Reads the demo cookie set by /login and
 * loads the current user. Redirects to /login when the cookie is missing
 * or invalid — pages can safely destructure the returned user without
 * runtime guards.
 */

import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { prisma } from './db'
import { User } from '@prisma/client'

export async function getSessionUser(): Promise<User> {
  const userId = cookies().get('x-user-id')?.value
  if (!userId) redirect('/login')

  const user = await prisma.user.findUnique({ where: { id: userId } })
  if (!user) redirect('/login')

  return user
}
