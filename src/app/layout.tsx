// =============================================================
// LAYOUT RAIZ — IOT Assist
//
// Este é o "esqueleto" que envolve todas as páginas do app.
// Tudo que estiver aqui aparece em TODAS as páginas.
// =============================================================

import type { Metadata, Viewport } from 'next'
import './globals.css'
import Header from '@/components/Header'
import Disclaimer from '@/components/Disclaimer'

// Metadados exibidos na aba do navegador
export const metadata: Metadata = {
  title: 'IOT Assistant — Calculadora de Indução Anestésica',
  description:
    'Ferramenta clínica para cálculo de doses de medicações na indução anestésica para intubação orotraqueal. Para uso por profissionais de saúde.',
}

// Viewport separado do metadata (exigido pelo Next.js 14+)
export const viewport: Viewport = {
  themeColor: '#1e40af',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="pt-BR">
      <body className="min-h-screen bg-background text-foreground">

        {/* Aviso médico-legal (aparece apenas na primeira visita) */}
        <Disclaimer />

        {/* Cabeçalho fixo com logo e controles de login */}
        <Header />

        {/* Área de conteúdo — cada página preenche este espaço */}
        <main className="max-w-2xl mx-auto px-4 py-6">
          {children}
        </main>

        {/* Rodapé simples */}
        <footer className="border-t border-gray-200 mt-12 py-6 text-center">
          <p className="text-xs text-gray-400">
            IOT Assist · Ferramenta de apoio clínico · Não substitui o julgamento médico
          </p>
        </footer>

      </body>
    </html>
  )
}
