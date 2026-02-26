// =============================================================
// ROTA DE CALLBACK DE AUTENTICAÇÃO — IOT Assist
//
// Esta rota é chamada pelo Google após o usuário fazer login.
// O Google redireciona o navegador para esta URL com um "code"
// (código temporário), que o Supabase troca por uma sessão.
//
// Fluxo completo do login com Google:
//   1. Usuário clica em "Entrar com Google"
//   2. App redireciona para o Google (via Supabase)
//   3. Usuário aprova no Google
//   4. Google redireciona para ESTA rota com um código
//   5. Esta rota troca o código por uma sessão Supabase
//   6. Usuário é redirecionado para a página principal
//
// URL desta rota (para configurar no Supabase e Google):
//   http://localhost:3000/auth/callback (em desenvolvimento)
//   https://seuapp.vercel.app/auth/callback (em produção)
// =============================================================

import { NextResponse } from 'next/server'
import { criarClienteSupabaseServidor } from '@/lib/supabase/server'

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)

  // O código temporário enviado pelo Google via Supabase
  const code = searchParams.get('code')

  // Para onde redirecionar após o login (padrão: página inicial)
  const next = searchParams.get('next') ?? '/'

  if (code) {
    const supabase = await criarClienteSupabaseServidor()

    // Troca o código por uma sessão autenticada
    const { error } = await supabase.auth.exchangeCodeForSession(code)

    if (!error) {
      // Login bem-sucedido → redireciona para a calculadora
      return NextResponse.redirect(`${origin}/calculadora`)
    }
  }

  // Se houve erro, redireciona para a página inicial com mensagem de erro
  return NextResponse.redirect(`${origin}/?erro=login_falhou`)
}
