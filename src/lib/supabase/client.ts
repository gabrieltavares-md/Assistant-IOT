// =============================================================
// CLIENTE SUPABASE — Navegador (Client-Side)
//
// Este arquivo cria a conexão com o Supabase para uso nos
// componentes React que rodam NO NAVEGADOR do usuário.
//
// Quando usar:
//   - Componentes marcados com 'use client'
//   - Login, logout, escuta de mudanças de autenticação
//   - Leitura de dados direto do componente
//
// As chaves usadas aqui (NEXT_PUBLIC_*) são seguras para
// expor ao navegador — são as chaves "anônimas" do Supabase,
// que só permitem operações autorizadas pelas políticas de RLS.
// =============================================================

import { createBrowserClient } from '@supabase/ssr'

// Função que cria o cliente Supabase para o navegador.
// Chamamos como função (não instância global) para evitar
// problemas de estado entre usuários diferentes.
export function criarClienteSupabase() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
}
