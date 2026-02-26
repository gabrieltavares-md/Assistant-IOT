'use client'
// =============================================================
// GLOBAL ERROR BOUNDARY — IOT Assist
//
// Captura erros na raiz (incl. layout). Renderiza HTML completo
// pois o layout pode ter falhado.
// =============================================================

import { useEffect } from 'react'

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error('Global error:', error)
  }, [error])

  return (
    <html lang="pt-BR">
      <body style={{ fontFamily: 'system-ui, sans-serif', padding: '2rem', textAlign: 'center' }}>
        <h1 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>Erro inesperado</h1>
        <p style={{ color: '#666', marginBottom: '1.5rem' }}>
          Ocorreu um problema. Tente recarregar a página.
        </p>
        <button
          onClick={reset}
          style={{
            padding: '0.5rem 1rem',
            backgroundColor: '#1e40af',
            color: 'white',
            border: 'none',
            borderRadius: '0.5rem',
            cursor: 'pointer',
          }}
        >
          Tentar novamente
        </button>
      </body>
    </html>
  )
}
