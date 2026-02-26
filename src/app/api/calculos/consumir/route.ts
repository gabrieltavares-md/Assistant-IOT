// =============================================================
// API: Consumir cota de cálculo (freemium)
//
// Visitantes: limite de 3 cálculos/dia via cookie HttpOnly.
// Usuários logados: sempre permitido.
// =============================================================

import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { criarClienteSupabaseServidor } from '@/lib/supabase/server'

const LIMITE_VISITANTE = 3
const COOKIE_NAME = 'iot_freemium'
const COOKIE_MAX_AGE = 60 * 60 * 24 // 24 horas em segundos

export async function POST() {
  const supabase = await criarClienteSupabaseServidor()
  const { data: { user } } = await supabase.auth.getUser()

  if (user) {
    return NextResponse.json({ permitido: true })
  }

  const cookieStore = await cookies()
  const raw = cookieStore.get(COOKIE_NAME)?.value ?? ''
  const hoje = new Date().toISOString().slice(0, 10) // YYYY-MM-DD

  let count = 0
  const [date] = raw.split(':')
  if (date === hoje) {
    count = parseInt(raw.split(':')[1] ?? '0', 10)
  }

  if (count >= LIMITE_VISITANTE) {
    return NextResponse.json(
      { permitido: false, restantes: 0 },
      { status: 429 }
    )
  }

  const newCount = count + 1
  const restantes = LIMITE_VISITANTE - newCount

  const res = NextResponse.json({
    permitido: true,
    restantes,
  })

  res.cookies.set(COOKIE_NAME, `${hoje}:${newCount}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: COOKIE_MAX_AGE,
    path: '/',
  })

  return res
}
