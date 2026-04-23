/**
 * Simplified auth helpers for AmpliMoney.
 *
 * This is a minimal demo implementation. In production you would use a
 * proper auth provider (bank-grade MFA, device trust, step-up auth,
 * fraud-risk scoring). For this demo we use a simple header-based approach
 * where the client sends a user id in the `x-user-id` header.
 *
 * Related feedback (see docs/known-limitations.md — "2FA fatigue"):
 * real users complain about oversensitive 2FA. That gap is NOT one of the
 * three headline demo seams, but it is worth noting as the system's
 * plausible next area of improvement.
 */

import { prisma } from './db'
import { User } from '@prisma/client'
import { UserRole } from '@/lib/enums'

/**
 * Get the current user from request headers.
 * Returns null if not authenticated.
 */
export async function getCurrentUser(headers: Headers): Promise<User | null> {
  const userId = headers.get('x-user-id')
  if (!userId) return null

  const user = await prisma.user.findUnique({
    where: { id: userId },
  })

  return user
}

/** Require authentication. Throws if not logged in. */
export async function requireAuth(headers: Headers): Promise<User> {
  const user = await getCurrentUser(headers)
  if (!user) {
    throw new Error('Authentication required')
  }
  return user
}

/** Require a specific role. Throws if user doesn't have the role. */
export async function requireRole(headers: Headers, role: UserRole): Promise<User> {
  const user = await requireAuth(headers)
  if (user.role !== role) {
    throw new Error(`Requires ${role} role`)
  }
  return user
}

/** Require one of the allowed roles. */
export async function requireAnyRole(headers: Headers, roles: UserRole[]): Promise<User> {
  const user = await requireAuth(headers)
  if (!roles.includes(user.role as UserRole)) {
    throw new Error(`Requires one of: ${roles.join(', ')}`)
  }
  return user
}

/** Check whether a user can access a resource they reference. */
export function canAccessResource(user: User, resourceOwnerId: string): boolean {
  if (user.role === UserRole.ADMIN) return true
  if (user.role === UserRole.SUPPORT_AGENT) return true // support can view
  return user.id === resourceOwnerId
}
