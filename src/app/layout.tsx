import './globals.css'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'JobScout AI - Autonomous Career Agent',
  description: 'Find your dream job with AI-powered CV analysis and autonomous scouting.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
