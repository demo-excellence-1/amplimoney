import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'AmpliMoney',
  description: 'Banking that rewards how you actually live.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
