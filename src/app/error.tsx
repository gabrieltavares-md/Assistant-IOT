'use client'
// =============================================================
// ERROR BOUNDARY — IOT Assist
//
// Captura erros não tratados na árvore de componentes e exibe
// uma mensagem amigável em vez de quebrar a aplicação.
// =============================================================

import { useEffect } from 'react'
import Link from 'next/link'
import Button from '@/components/ui/Button'

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error('Error boundary:', error)
  }, [error])

  return (
    <div className="flex flex-col items-center justify-center min-h-[50vh] text-center px-4">
      <p className="text-5xl mb-4">⚠️</p>
      <h1 className="text-xl font-bold text-gray-900 mb-2">Algo deu errado</h1>
      <p className="text-gray-600 text-sm max-w-sm mb-6">
        Ocorreu um erro inesperado. Você pode tentar novamente ou voltar à página inicial.
      </p>
      <div className="flex flex-wrap gap-3 justify-center">
        <Button onClick={reset} variante="primario">
          Tentar novamente
        </Button>
        <Link href="/">
          <Button variante="secundario">Ir para o início</Button>
        </Link>
      </div>
    </div>
  )
}
