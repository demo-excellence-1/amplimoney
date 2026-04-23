import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { prisma } from '@/lib/db'
import NavHeader from '@/components/NavHeader'
import { UserRole } from '@/lib/enums'

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const userId = cookies().get('x-user-id')?.value
  if (!userId) redirect('/login')

  const user = await prisma.user.findUnique({ where: { id: userId } })
  if (!user) redirect('/login')
  if (user.role !== UserRole.ADMIN) redirect('/login')

  return (
    <>
      <NavHeader currentRole="admin" userName={user.name} />
      <main className="page">
        <div className="container">{children}</div>
      </main>
    </>
  )
}
