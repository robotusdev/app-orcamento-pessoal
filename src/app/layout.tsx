import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { FinancialProvider } from '@/lib/contexts/FinancialContext'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
})

export const metadata: Metadata = {
  title: 'Antigravity Finance - Controle Financeiro Pessoal',
  description: 'Uma aplicação moderna de orçamento pessoal e controle de despesas e receitas.',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="pt-BR">
      <body className={`${inter.variable} font-sans antialiased bg-slate-950 text-slate-100`}>
        <FinancialProvider>
          {children}
        </FinancialProvider>
      </body>
    </html>
  )
}
