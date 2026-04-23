import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { prisma } from '@/lib/db'
import NavHeader from '@/components/NavHeader'
import { UserRole } from '@/lib/enums'

export default async function AgentLayout({ children }: { children: React.ReactNode }) {
  const userId = cookies().get('x-user-id')?.value
  if (!userId) redirect('/login')

  const user = await prisma.user.findUnique({ where: { id: userId } })
  if (!user) redirect('/login')
  if (user.role !== UserRole.SUPPORT_AGENT) redirect('/login')

  return (
    <>
      <NavHeader currentRole="support_agent" userName={user.name} />
      <main className="page">
        <div className="container">{children}</div>
      </main>
    </>
  )
}
