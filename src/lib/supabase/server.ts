// =============================================================
// CLIENTE SUPABASE — Servidor (Server-Side)
//
// Este arquivo cria a conexão com o Supabase para uso em
// Server Components e Route Handlers do Next.js (App Router).
//
// Quando usar:
//   - Server Components (sem 'use client')
//   - Route Handlers (API routes)
//   - Middleware
//   - Leitura de dados no servidor antes de renderizar a página
//
// A diferença principal em relação ao client.ts:
//   O servidor precisa ler e escrever cookies manualmente para
//   manter a sessão do usuário entre requisições HTTP.
// =============================================================

import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

// Função assíncrona pois o Next.js 14+ exige await para cookies()
export async function criarClienteSupabaseServidor() {
  // cookieStore lê os cookies da requisição HTTP atual
  const cookieStore = await cookies()

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        // Lê um cookie pelo nome
        getAll() {
          return cookieStore.getAll()
        },
        // Grava cookies (necessário para refresh de sessão)
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            )
          } catch {
            // Em Server Components, cookies só podem ser escritos
            // em Server Actions ou Route Handlers — ignoramos o erro aqui
          }
        },
      },
    }
  )
}
