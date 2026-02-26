'use client'
// =============================================================
// HEADER — IOT Assist
//
// Cabeçalho que aparece em todas as páginas.
// Exibe o logo e controla o estado de login do usuário.
//
// IMPORTANTE: O cliente Supabase é criado DENTRO do useEffect,
// não no nível do componente. Isso evita que o Next.js tente
// inicializá-lo durante o build (onde as variáveis de ambiente
// ainda não estão disponíveis).
// =============================================================

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { criarClienteSupabase } from '@/lib/supabase/client'
import type { User } from '@supabase/supabase-js'

export default function Header() {
  const [usuario, setUsuario] = useState<User | null>(null)
  const [carregando, setCarregando] = useState(true)

  // O cliente Supabase é criado DENTRO do useEffect para garantir
  // que só rode no navegador (nunca durante build/SSR).
  useEffect(() => {
    const supabase = criarClienteSupabase()

    // Verifica sessão atual
    supabase.auth.getUser().then(({ data }) => {
      setUsuario(data.user)
      setCarregando(false)
    })

    // Escuta mudanças em tempo real (login/logout)
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUsuario(session?.user ?? null)
    })

    return () => subscription.unsubscribe()
  }, [])

  // Login com Google via Supabase OAuth
  async function fazerLogin() {
    const supabase = criarClienteSupabase()
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    })
  }

  // Logout
  async function fazerLogout() {
    const supabase = criarClienteSupabase()
    await supabase.auth.signOut()
    window.location.href = '/'
  }

  const primeiroNome = usuario?.user_metadata?.full_name?.split(' ')[0]
    ?? usuario?.email?.split('@')[0]
    ?? 'Usuário'

  const avatarUrl = usuario?.user_metadata?.avatar_url

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-gray-200 shadow-sm">
      <div className="max-w-2xl mx-auto px-4 h-14 flex items-center justify-between">

        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 font-bold text-blue-800 text-lg">
          <span className="text-xl">🫁</span>
          <span>IOT Assist</span>
        </Link>

        {/* Área de login */}
        <div className="flex items-center gap-3">
          {carregando ? (
            <div className="w-20 h-8 bg-gray-100 rounded-lg animate-pulse" />
          ) : usuario ? (
            <>
              <Link href="/historico" className="hidden sm:block text-sm text-gray-600 hover:text-blue-800 font-medium">
                Histórico
              </Link>
              <div className="flex items-center gap-2">
                {avatarUrl ? (
                  <img src={avatarUrl} alt={primeiroNome} className="w-8 h-8 rounded-full border-2 border-blue-200" />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-blue-600 text-white text-xs font-bold flex items-center justify-center">
                    {primeiroNome.charAt(0).toUpperCase()}
                  </div>
                )}
                <span className="hidden sm:block text-sm text-gray-700 font-medium">{primeiroNome}</span>
              </div>
              <button onClick={fazerLogout} className="text-xs text-gray-500 hover:text-red-600 font-medium transition-colors">
                Sair
              </button>
            </>
          ) : (
            <button
              onClick={fazerLogin}
              className="flex items-center gap-2 bg-blue-800 text-white text-sm font-semibold px-4 py-2 rounded-lg hover:bg-blue-900 transition-colors active:scale-95"
            >
              <svg width="16" height="16" viewBox="0 0 24 24">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
              </svg>
              Entrar com Google
            </button>
          )}
        </div>
      </div>
    </header>
  )
}
