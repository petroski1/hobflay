import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { Providers } from '@/components/Providers'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })

export const metadata: Metadata = {
  title: {
    default: 'Hobflay — Streaming de Filmes',
    template: '%s | Hobflay',
  },
  description:
    'Hobflay é uma plataforma de streaming de filmes com os melhores títulos do cinema mundial.',
  keywords: ['streaming', 'filmes', 'séries', 'cinema', 'hobflay'],
  authors: [{ name: 'Hobflay' }],
  openGraph: {
    type: 'website',
    siteName: 'Hobflay',
    title: 'Hobflay — Streaming de Filmes',
    description: 'Assista aos melhores filmes online.',
  },
  twitter: {
    card: 'summary_large_image',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={inter.variable}>
      <body className="bg-background text-white antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
