'use client'
// =============================================================
// PÁGINA DE HISTÓRICO — IOT Assist
//
// Lista os cálculos anteriores do usuário logado.
// Só acessível para usuários autenticados.
// =============================================================

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Card from '@/components/ui/Card'
import { criarClienteSupabase } from '@/lib/supabase/client'
import type { RegistroHistorico } from '@/types'

const LABELS_INDUCAO: Record<string, string> = {
  padrao: 'Indução Padrão',
  isr:    'ISR',
}
const LABELS_STATUS: Record<string, string> = {
  estavel:    'Estável',
  compensado: 'Compensado',
  instavel:   'Instável',
}

export default function HistoricoPage() {
  const router = useRouter()
  const [calculos, setCalculos]     = useState<RegistroHistorico[]>([])
  const [carregando, setCarregando] = useState(true)
  const [semLogin, setSemLogin]     = useState(false)

  useEffect(() => {
    async function carregar() {
      const supabase = criarClienteSupabase()
      const { data: { user } } = await supabase.auth.getUser()

      if (!user) {
        setSemLogin(true)
        setCarregando(false)
        return
      }

      const { data } = await supabase
        .from('calculos')
        .select('*')
        .eq('user_id', user.id)
        .order('criado_em', { ascending: false })
        .limit(50)

      setCalculos(data ?? [])
      setCarregando(false)
    }

    carregar()
  }, [])

  if (carregando) {
    return (
      <div className="flex items-center justify-center py-20">
        <p className="text-gray-400">Carregando histórico...</p>
      </div>
    )
  }

  if (semLogin) {
    return (
      <Card variante="warning">
        <h2 className="font-bold text-amber-800 mb-2">Acesso restrito</h2>
        <p className="text-amber-700 text-sm mb-4">
          Faça login com Google para acessar seu histórico de cálculos.
        </p>
        <Link href="/" className="text-blue-700 font-semibold text-sm underline">
          ← Voltar à página inicial
        </Link>
      </Card>
    )
  }

  if (calculos.length === 0) {
    return (
      <div className="text-center py-16 text-gray-500">
        <p className="text-4xl mb-4">📋</p>
        <p className="font-semibold">Nenhum cálculo salvo ainda</p>
        <p className="text-sm mt-1 mb-6">Use a calculadora para gerar seu primeiro protocolo</p>
        <Link href="/calculadora">
          <span className="bg-blue-800 text-white px-6 py-3 rounded-xl font-semibold text-sm">
            Ir para a calculadora
          </span>
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Histórico</h1>
        <p className="text-sm text-gray-500 mt-1">{calculos.length} cálculo(s) salvo(s)</p>
      </div>

      {calculos.map((registro) => {
        const r = registro.resultado
        const data = new Date(registro.criado_em).toLocaleString('pt-BR', {
          day: '2-digit', month: '2-digit', year: 'numeric',
          hour: '2-digit', minute: '2-digit',
        })

        return (
          <Card key={registro.id}>
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs text-gray-400 mb-1">{data}</p>
                <p className="font-bold text-gray-900">
                  {LABELS_INDUCAO[r.tipoInducao]} · {LABELS_STATUS[r.statusHemodinamico]}
                </p>
                <p className="text-sm text-gray-500 mt-0.5">
                  Cenário {r.cenario} · {r.dadosPaciente.pesoReal} kg · {r.dadosPaciente.altura} cm
                </p>
                {r.opcoes[0] && (
                  <p className="text-xs text-blue-700 font-medium mt-2">
                    → {r.opcoes[0].titulo}
                  </p>
                )}
              </div>
              <button
                onClick={() => {
                  sessionStorage.setItem('iot_resultado', JSON.stringify(r))
                  router.push('/resultado')
                }}
                className="text-xs text-blue-700 font-semibold border border-blue-200 px-3 py-1.5 rounded-lg hover:bg-blue-50 shrink-0 ml-3"
              >
                Ver →
              </button>
            </div>
          </Card>
        )
      })}
    </div>
  )
}
