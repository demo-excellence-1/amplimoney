import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { cardService } from '@/services/CardService'
import { CardTile } from '@/components/ui'

export default async function CardsPage() {
  const userId = cookies().get('x-user-id')?.value
  if (!userId) redirect('/login')
  const cards = await cardService.listForCustomer(userId)

  return (
    <>
      <div className="page-header">
        <h1 className="page-title">Your cards</h1>
        <p className="page-subtitle">Lock, unlock, and manage physical and virtual cards.</p>
      </div>

      <div className="grid grid-2">
        {cards.map((c) => (
          <CardTile
            key={c.id}
            nickname={c.account.nickname}
            last4={c.last4}
            network={c.network}
            type={c.type}
            status={c.status}
            isVirtual={c.isVirtual}
            expiresAt={c.expiresAt}
          />
        ))}
      </div>
    </>
  )
}
