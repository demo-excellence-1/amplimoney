import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { prisma } from '@/lib/db'
import NavHeader from '@/components/NavHeader'
import { UserRole } from '@/lib/enums'

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const userId = cookies().get('x-user-id')?.value
  if (!userId) redirect('/login')

  const user = await prisma.user.findUnique({ where: { id: userId } })
  if (!user) redirect('/login')

  if (user.role !== UserRole.CUSTOMER) {
    // Agents and admins land on their own consoles.
    if (user.role === UserRole.SUPPORT_AGENT) redirect('/agent/tickets')
    if (user.role === UserRole.ADMIN) redirect('/admin/disputes')
  }

  return (
    <>
      <NavHeader currentRole="customer" userName={user.name} />
      <main className="page">
        <div className="container">{children}</div>
      </main>
    </>
  )
}
