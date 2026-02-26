'use client'
// =============================================================
// TELA DE RESULTADO — IOT Assist
//
// Exibe o protocolo de indução calculado com todas as doses
// em mg/mcg e mL. Também salva o resultado no histórico
// do Supabase se o usuário estiver logado.
//
// Os dados chegam via sessionStorage (temporário da aba),
// definido na página /calculadora antes de navegar aqui.
// =============================================================

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Card from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import { criarClienteSupabase } from '@/lib/supabase/client'
import type { ResultadoCalculo, DoseFarmaco, OpcaoInducao } from '@/types'

// Textos amigáveis para exibição
const LABELS_FAIXA: Record<string, string> = {
  neonato:     'Neonato (0–28 dias)',
  lactente:    'Lactente (1 mês–2 anos)',
  crianca:     'Criança (2–12 anos)',
  adolescente: 'Adolescente (12–18 anos)',
  adulto:      'Adulto',
  idoso:       'Idoso (>65 anos)',
}

const LABELS_STATUS: Record<string, { texto: string; cor: string }> = {
  estavel:    { texto: 'Estável',    cor: 'text-green-700 bg-green-100'  },
  compensado: { texto: 'Compensado', cor: 'text-amber-700 bg-amber-100'  },
  instavel:   { texto: 'Instável',   cor: 'text-red-700   bg-red-100'    },
}

const LABELS_INDUCAO: Record<string, string> = {
  padrao: 'Indução Padrão',
  isr:    'Indução em Sequência Rápida (ISR)',
}

export default function ResultadoPage() {
  const router = useRouter()
  const [resultado, setResultado] = useState<ResultadoCalculo | null>(null)
  const [salvando, setSalvando]   = useState(false)
  const [salvo, setSalvo]         = useState(false)

  // Lê o resultado do sessionStorage ao montar a página
  useEffect(() => {
    const raw = sessionStorage.getItem('iot_resultado')
    if (!raw) {
      // Se não há dados, volta para a calculadora
      router.push('/calculadora')
      return
    }
    const parsed: ResultadoCalculo = JSON.parse(raw)
    setResultado(parsed)

    // Tenta salvar no histórico se o usuário estiver logado
    salvarHistorico(parsed)
  }, [])

  // Salva no Supabase se logado
  async function salvarHistorico(r: ResultadoCalculo) {
    const supabase = criarClienteSupabase()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) return // Visitante — não salva

    setSalvando(true)
    try {
      await supabase.from('calculos').insert({
        user_id: user.id,
        dados_paciente: r.dadosPaciente,
        resultado: r,
      })
      setSalvo(true)
    } catch (err) {
      console.warn('Não foi possível salvar no histórico:', err)
    } finally {
      setSalvando(false)
    }
  }

  if (!resultado) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-center text-gray-500">
          <p className="text-lg font-semibold">Calculando...</p>
        </div>
      </div>
    )
  }

  const statusLabel = LABELS_STATUS[resultado.statusHemodinamico]

  return (
    <div className="space-y-5">

      {/* ── Cabeçalho do resultado ── */}
      <div>
        {/* Tipo de indução — destaque principal */}
        <div className={`rounded-2xl px-5 py-4 mb-3 ${
          resultado.tipoInducao === 'isr'
            ? 'bg-amber-500 text-white'
            : 'bg-blue-800 text-white'
        }`}>
          <p className="text-xs font-bold uppercase tracking-widest opacity-80 mb-1">
            Protocolo indicado
          </p>
          <h1 className="text-xl font-bold">
            {LABELS_INDUCAO[resultado.tipoInducao]}
          </h1>
          <p className="text-sm opacity-90 mt-1">
            {LABELS_FAIXA[resultado.faixaEtaria]} ·{' '}
            <span className="font-semibold">Cenário {resultado.cenario}</span>
          </p>
        </div>

        {/* Status hemodinâmico + pesos */}
        <div className="flex flex-wrap gap-2">
          <span className={`text-xs font-bold px-3 py-1.5 rounded-full ${statusLabel.cor}`}>
            Hemodinâmica: {statusLabel.texto}
          </span>
          <span className="text-xs bg-gray-100 text-gray-600 font-medium px-3 py-1.5 rounded-full">
            Peso real: {resultado.pesos.pesoReal} kg
          </span>
          <span className="text-xs bg-gray-100 text-gray-600 font-medium px-3 py-1.5 rounded-full">
            PCI: {resultado.pesos.pci} kg
          </span>
          <span className="text-xs bg-gray-100 text-gray-600 font-medium px-3 py-1.5 rounded-full">
            PCM: {resultado.pesos.pcm} kg
          </span>
        </div>
      </div>

      {/* ── Alertas de segurança ── */}
      {resultado.alertas.length > 0 && (
        <Card variante="danger">
          <h2 className="font-bold text-red-800 mb-3 flex items-center gap-2">
            <span>⚠</span> Alertas de Segurança
          </h2>
          <ul className="space-y-2">
            {resultado.alertas.map((alerta, i) => (
              <li key={i} className="text-sm text-red-700 flex gap-2">
                <span className="mt-0.5 shrink-0">•</span>
                <span>{alerta}</span>
              </li>
            ))}
          </ul>
        </Card>
      )}

      {/* ── Sem opções (pediátrico em desenvolvimento) ── */}
      {resultado.opcoes.length === 0 && (
        <Card variante="warning">
          <p className="text-amber-800 font-semibold">Doses não disponíveis para esta faixa etária.</p>
          <p className="text-amber-700 text-sm mt-1">
            As doses pediátricas estão em desenvolvimento. Consulte o Coté ou um especialista em anestesia pediátrica.
          </p>
        </Card>
      )}

      {/* ── Opções de indução ── */}
      {resultado.opcoes.map((opcao, idx) => (
        <OpcaoCard key={idx} opcao={opcao} isFirst={idx === 0} />
      ))}

      {/* ── Referências ── */}
      <Card>
        <h2 className="font-bold text-gray-800 mb-3 flex items-center gap-2">
          <span>📚</span> Referências Bibliográficas
        </h2>
        <ul className="space-y-1">
          {/* Coleta referências únicas de todos os fármacos */}
          {[...new Set(resultado.opcoes.flatMap(o => [
            o.hipnotico.referencia,
            o.opioide?.referencia,
            o.bnm.referencia,
          ].filter(Boolean)))].map((ref, i) => (
            <li key={i} className="text-xs text-gray-600 flex gap-2">
              <span>•</span>
              <span>{ref}</span>
            </li>
          ))}
        </ul>
        <p className="text-xs text-gray-400 mt-3 italic">
          As doses devem ser adaptadas à situação clínica individual de cada paciente.
        </p>
      </Card>

      {/* ── Status de salvamento ── */}
      {salvando && (
        <p className="text-center text-xs text-gray-400">Salvando no histórico...</p>
      )}
      {salvo && (
        <p className="text-center text-xs text-green-600 font-medium">✓ Salvo no histórico</p>
      )}

      {/* ── Ações ── */}
      <div className="flex gap-3 pt-2">
        <Link href="/calculadora" className="flex-1">
          <Button variante="secundario" className="w-full">
            ← Novo cálculo
          </Button>
        </Link>
        <button
          onClick={() => window.print()}
          className="flex-1 py-2.5 px-5 rounded-xl border-2 border-gray-300 text-gray-600 font-semibold text-sm hover:border-gray-400 transition-colors"
        >
          Imprimir
        </button>
      </div>

    </div>
  )
}


// ─────────────────────────────────────────────────────────────
// SUBCOMPONENTE: Cartão de uma opção de indução
// ─────────────────────────────────────────────────────────────
function OpcaoCard({ opcao, isFirst }: { opcao: OpcaoInducao; isFirst: boolean }) {
  return (
    <Card className={isFirst ? 'border-blue-300 ring-2 ring-blue-100' : ''}>
      {/* Cabeçalho da opção */}
      <div className="flex items-start justify-between mb-4">
        <div>
          {isFirst && (
            <span className="text-xs font-bold text-blue-700 bg-blue-100 px-2 py-0.5 rounded-full mb-1 inline-block">
              ★ Recomendada
            </span>
          )}
          <h3 className="font-bold text-gray-900 text-base mt-1">
            {opcao.titulo}
          </h3>
        </div>
        <span className="text-xs text-gray-400 font-medium shrink-0 ml-2">Opção {opcao.ranking}</span>
      </div>

      {/* Tabela de doses */}
      <div className="space-y-3">
        <LinhaFarmaco farmaco={opcao.hipnotico} />
        {opcao.opioide && <LinhaFarmaco farmaco={opcao.opioide} />}
        <LinhaFarmaco farmaco={opcao.bnm} />
      </div>
    </Card>
  )
}


// ─────────────────────────────────────────────────────────────
// SUBCOMPONENTE: Uma linha de dose de fármaco
// ─────────────────────────────────────────────────────────────
function LinhaFarmaco({ farmaco }: { farmaco: DoseFarmaco }) {
  // Formata a dose — ex: "14–24 mg" ou "70–105 mcg"
  const doseTexto = farmaco.doseMinDose === farmaco.doseMaxDose
    ? `${farmaco.doseMinDose} ${farmaco.unidade}`
    : `${farmaco.doseMinDose}–${farmaco.doseMaxDose} ${farmaco.unidade}`

  // Formata o volume em mL
  const mlTexto = farmaco.doseMinMl === farmaco.doseMaxMl
    ? `${farmaco.doseMinMl} mL`
    : `${farmaco.doseMinMl}–${farmaco.doseMaxMl} mL`

  // Rótulo do peso usado
  const pesoLabels: Record<string, string> = { real: 'Peso Real', pci: 'PCI', pcm: 'PCM' }

  const categoriaCores: Record<string, string> = {
    hipnotico: 'bg-purple-100 text-purple-700',
    opioide:   'bg-blue-100 text-blue-700',
    bnm:       'bg-orange-100 text-orange-700',
  }

  return (
    <div className="bg-gray-50 rounded-xl px-4 py-3">
      {/* Nome e categoria */}
      <div className="flex items-center gap-2 mb-2">
        <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${categoriaCores[farmaco.categoria]}`}>
          {farmaco.categoria === 'hipnotico' ? 'Hipnótico' : farmaco.categoria === 'opioide' ? 'Opioide' : 'BNM'}
        </span>
        <span className="font-bold text-gray-900">{farmaco.nomeFarmaco}</span>
      </div>

      {/* Doses em destaque */}
      <div className="flex items-baseline gap-3 mb-2">
        {/* Dose em mg/mcg — principal */}
        <span className="text-2xl font-bold text-gray-900">{doseTexto}</span>
        {/* Dose em mL — conversão prática */}
        <span className="text-lg font-semibold text-blue-700">= {mlTexto}</span>
      </div>

      {/* Dose por kg e peso usado */}
      <p className="text-xs text-gray-500">
        {farmaco.doseMinMgKg === farmaco.doseMaxMgKg
          ? `${farmaco.doseMinMgKg} ${farmaco.unidade}/kg`
          : `${farmaco.doseMinMgKg}–${farmaco.doseMaxMgKg} ${farmaco.unidade}/kg`
        }
        {' · '}usando {pesoLabels[farmaco.pesoUsado]} ({farmaco.pesoKgUsado} kg)
        {' · '}{farmaco.concentracaoMgMl} {farmaco.unidade === 'mcg' ? 'mcg' : 'mg'}/mL
      </p>

      {/* Comentário clínico */}
      <p className="text-xs text-gray-600 mt-2 leading-relaxed">
        {farmaco.comentarioClinico}
      </p>
    </div>
  )
}
