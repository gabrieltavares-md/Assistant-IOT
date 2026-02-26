'use client'
// =============================================================
// PÁGINA DE CALCULADORA — IOT Assist
//
// Formulário completo de entrada de dados do paciente.
// O resultado é calculado e passado para /resultado via
// sessionStorage (memória temporária da aba do navegador).
//
// Por que sessionStorage?
//   Os dados são temporários (uma consulta) e não devem
//   persistir se o usuário abrir outra aba. Também evita
//   enviar dados do paciente pela URL (que fica no histórico).
//
// Seções do formulário:
//   1. Dados do Paciente (sexo, peso, altura, idade)
//   2. Status Hemodinâmico (PAM, FC, consciência, DVA)
//   3. Risco de Broncoaspiração
//   4. Contraindicações à Succinilcolina
//   5. Choque Grave (aparece somente se instável/compensado)
// =============================================================

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Card from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import { calcularInducao } from '@/lib/calculator'
import { CRITERIOS_BRONCOASPIRACAO, CRITERIOS_CONTRAINDICACAO_SUCC } from '@/lib/drugs/database'
import { calcularDoseDVA, isDVADoseAlta } from '@/lib/calculator/dva'
import { classificarHemodinamica } from '@/lib/calculator/hemodynamics'
import type { DadosPaciente, Sexo, UnidadeIdade } from '@/types'

// Limite de cálculos gratuitos por dia (para visitantes sem login)
const LIMITE_CALCULOS_GRATUITOS = 3
const CHAVE_CONTADOR = 'iot_calculos_hoje'
const CHAVE_DATA     = 'iot_data_calculos'

export default function CalculadoraPage() {
  const router = useRouter()

  // ── Estado do formulário ──────────────────────────────────
  const [sexo, setSexo]             = useState<Sexo>('masculino')
  const [pesoReal, setPesoReal]     = useState('')
  const [altura, setAltura]         = useState('')
  const [idadeValor, setIdadeValor] = useState('')
  const [idadeUnidade, setIdadeUnidade] = useState<UnidadeIdade>('anos')

  // Hemodinâmica
  const [pam, setPam]               = useState('')
  const [fc, setFc]                 = useState('')
  const [consciente, setConsciente] = useState(true)
  const [usaDVA, setUsaDVA]         = useState(false)
  const [dvaMg, setDvaMg]           = useState('')
  const [dvaConcentracaoPre, setDvaConcentracaoPre] = useState<string>('')  // opção pré-definida
  const [dvaMlCustom, setDvaMlCustom] = useState('')   // volume customizado
  const [dvaMgCustom, setDvaMgCustom] = useState('')   // mg customizado
  const [dvaVazao, setDvaVazao]     = useState('')
  const [usarConcentracaoCustom, setUsarConcentracaoCustom] = useState(false)

  // Checklists — cada Set guarda os índices dos critérios marcados
  // riscoBronco e contraindicacaoSucc são derivados automaticamente
  const [criteriosBronco, setCriteriosBronco]   = useState<Set<number>>(new Set())
  const [criteriosSucc, setCriteriosSucc]       = useState<Set<number>>(new Set())
  const [choqueProfundo, setChoqueProfundo]     = useState(false)

  // Derivado: há risco se QUALQUER critério estiver marcado
  const riscoBronco        = criteriosBronco.size > 0
  const contraindicacaoSucc = criteriosSucc.size > 0

  // Alterna um critério no Set (marca/desmarca)
  function toggleCriterioBronco(idx: number) {
    setCriteriosBronco(prev => {
      const novo = new Set(prev)
      novo.has(idx) ? novo.delete(idx) : novo.add(idx)
      return novo
    })
  }
  function toggleCriterioSucc(idx: number) {
    setCriteriosSucc(prev => {
      const novo = new Set(prev)
      novo.has(idx) ? novo.delete(idx) : novo.add(idx)
      return novo
    })
  }

  // Erro e envio
  const [erro, setErro]             = useState<string | null>(null)
  const [calculando, setCalculando] = useState(false)

  // ── Concentrações pré-definidas de Noradrenalina ──────────
  const CONCENTRACOES_PREDEFINIDAS = [
    { rotulo: '4 mg em 250 mL (16 mcg/mL)',    mg: 4,  ml: 250 },
    { rotulo: '8 mg em 250 mL (32 mcg/mL)',    mg: 8,  ml: 250 },
    { rotulo: '16 mg em 250 mL (64 mcg/mL)',   mg: 16, ml: 250 },
    { rotulo: '20 mg em 200 mL (100 mcg/mL)',  mg: 20, ml: 200 },
    { rotulo: '4 mg em 100 mL (40 mcg/mL)',    mg: 4,  ml: 100 },
    { rotulo: '8 mg em 50 mL (160 mcg/mL)',    mg: 8,  ml: 50  },
  ]

  // Resolve mg e mL da DVA (pré-definido ou customizado)
  function resolverDVA(): { mg: number; ml: number } | null {
    if (usarConcentracaoCustom) {
      const mg = parseFloat(dvaMgCustom)
      const ml = parseFloat(dvaMlCustom)
      if (!mg || !ml) return null
      return { mg, ml }
    }
    const pre = CONCENTRACOES_PREDEFINIDAS.find(c => c.rotulo === dvaConcentracaoPre)
    return pre ? { mg: pre.mg, ml: pre.ml } : null
  }

  // ── Preview da dose de DVA em tempo real ──────────────────
  function calcularPreviewDVA(): string | null {
    if (!usaDVA || !pesoReal || !dvaVazao) return null
    const dvaConfig = resolverDVA()
    if (!dvaConfig) return null
    const dose = calcularDoseDVA(dvaConfig.mg, dvaConfig.ml, parseFloat(dvaVazao), parseFloat(pesoReal))
    return `${dose.toFixed(3)} mcg/kg/min ${isDVADoseAlta(dose) ? '⚠ DOSE ALTA' : '(dose baixa)'}`
  }

  // ── Verificar limite freemium ──────────────────────────────
  function verificarLimiteGratuito(): boolean {
    const hoje = new Date().toDateString()
    const dataRegistrada = localStorage.getItem(CHAVE_DATA)
    let contador = parseInt(localStorage.getItem(CHAVE_CONTADOR) ?? '0')

    // Reseta o contador se for um novo dia
    if (dataRegistrada !== hoje) {
      contador = 0
      localStorage.setItem(CHAVE_DATA, hoje)
    }

    return contador < LIMITE_CALCULOS_GRATUITOS
  }

  function incrementarContador() {
    const hoje = new Date().toDateString()
    const dataRegistrada = localStorage.getItem(CHAVE_DATA)
    let contador = parseInt(localStorage.getItem(CHAVE_CONTADOR) ?? '0')

    if (dataRegistrada !== hoje) contador = 0
    localStorage.setItem(CHAVE_CONTADOR, String(contador + 1))
    localStorage.setItem(CHAVE_DATA, hoje)
  }

  // ── Envio do formulário ───────────────────────────────────
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setErro(null)

    // Validação básica
    if (!pesoReal || !altura || !idadeValor) {
      setErro('Por favor, preencha peso, altura e idade.')
      return
    }
    if (!pam || !fc) {
      setErro('Por favor, preencha PAM e frequência cardíaca.')
      return
    }

    // Verifica DVA se necessário
    let dvaMgFinal: number | undefined
    let dvaMlFinal: number | undefined
    const dvaVazaoNum = parseFloat(dvaVazao)

    if (usaDVA) {
      const dvaConfig = resolverDVA()
      if (!dvaConfig || !dvaVazao) {
        setErro('Preencha a concentração e a vazão da noradrenalina.')
        return
      }
      dvaMgFinal = dvaConfig.mg
      dvaMlFinal = dvaConfig.ml
    }

    // Verificação inicial no cliente (UX rápida)
    if (!verificarLimiteGratuito()) {
      setErro(`Você atingiu o limite de ${LIMITE_CALCULOS_GRATUITOS} cálculos por dia. Faça login para uso ilimitado.`)
      return
    }

    setCalculando(true)

    try {
      // Monta o objeto de dados do paciente
      const dados: DadosPaciente = {
        sexo,
        pesoReal: parseFloat(pesoReal),
        altura: parseFloat(altura),
        idadeValor: parseFloat(idadeValor),
        idadeUnidade,
        pam: parseFloat(pam),
        fc: parseFloat(fc),
        consciente,
        usaDVA,
        dvaMg: dvaMgFinal,
        dvaMl: dvaMlFinal,
        dvaVazao: dvaVazao ? dvaVazaoNum : undefined,
        riscoBroncoaspiracao: riscoBronco,
        contraindicacaoSuccinilcolina: contraindicacaoSucc,
        choqueProfundo,
      }

      // Executa o algoritmo de cálculo
      const resultado = calcularInducao(dados)

      // Validação server-side do limite freemium (cookie HttpOnly)
      const res = await fetch('/api/calculos/consumir', { method: 'POST' })
      const json = await res.json()
      if (!json.permitido) {
        setErro(`Você atingiu o limite de ${LIMITE_CALCULOS_GRATUITOS} cálculos por dia. Faça login para uso ilimitado.`)
        return
      }

      // Salva no sessionStorage para a tela de resultado ler
      sessionStorage.setItem('iot_resultado', JSON.stringify(resultado))

      // Incrementa contador local (para exibição do limite no cliente)
      incrementarContador()

      // Navega para a tela de resultado
      router.push('/resultado')

    } catch (err) {
      setErro('Erro ao calcular. Verifique os dados e tente novamente.')
      console.error(err)
    } finally {
      setCalculando(false)
    }
  }

  const previewDVA = calcularPreviewDVA()

  // ── Classes reutilizáveis para inputs ─────────────────────
  const inputClass = 'w-full border border-gray-300 rounded-xl px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent'
  const labelClass = 'block text-sm font-semibold text-gray-700 mb-1.5'

  return (
    <div className="space-y-5">
      {/* Título da página */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Calculadora de Indução</h1>
        <p className="text-sm text-gray-500 mt-1">Preencha os dados do paciente para calcular o protocolo de IOT</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">

        {/* ════════════════════════════════════════════════════
            SEÇÃO 1 — DADOS DO PACIENTE
            ════════════════════════════════════════════════════ */}
        <Card>
          <h2 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
            <span className="text-blue-600">①</span> Dados do Paciente
          </h2>

          {/* Sexo */}
          <div className="mb-4">
            <label className={labelClass}>Sexo biológico</label>
            <div className="flex gap-3">
              {(['masculino', 'feminino'] as Sexo[]).map(s => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSexo(s)}
                  className={`flex-1 py-3 rounded-xl border-2 font-semibold text-sm transition-colors
                    ${sexo === s
                      ? 'bg-blue-800 border-blue-800 text-white'
                      : 'border-gray-200 text-gray-600 hover:border-blue-300'
                    }`}
                >
                  {s === 'masculino' ? '♂ Masculino' : '♀ Feminino'}
                </button>
              ))}
            </div>
          </div>

          {/* Peso e Altura */}
          <div className="space-y-3 mb-4">
            <div>
              <label className={labelClass}>Peso real (kg)</label>
              <input
                type="number"
                inputMode="decimal"
                placeholder="ex: 70"
                value={pesoReal}
                onChange={e => setPesoReal(e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Altura (cm)</label>
              <input
                type="number"
                inputMode="numeric"
                placeholder="ex: 170"
                value={altura}
                onChange={e => setAltura(e.target.value)}
                className={inputClass}
              />
            </div>
          </div>

          {/* Idade */}
          <div>
            <label className={labelClass}>Idade</label>
            <div className="space-y-2">
              <input
                type="number"
                inputMode="numeric"
                placeholder="ex: 45"
                value={idadeValor}
                onChange={e => setIdadeValor(e.target.value)}
                className={inputClass}
              />
              <select
                value={idadeUnidade}
                onChange={e => setIdadeUnidade(e.target.value as UnidadeIdade)}
                className={inputClass}
              >
                <option value="anos">anos</option>
                <option value="meses">meses</option>
                <option value="dias">dias</option>
              </select>
            </div>
          </div>
        </Card>

        {/* ════════════════════════════════════════════════════
            SEÇÃO 2 — STATUS HEMODINÂMICO
            ════════════════════════════════════════════════════ */}
        <Card>
          <h2 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
            <span className="text-blue-600">②</span> Status Hemodinâmico
          </h2>

          {/* PAM e FC */}
          <div className="grid grid-cols-2 gap-3 mb-4">
            <div>
              <label className={labelClass}>PAM (mmHg)</label>
              <input
                type="number"
                inputMode="numeric"
                placeholder="ex: 70"
                value={pam}
                onChange={e => setPam(e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>FC (bpm)</label>
              <input
                type="number"
                inputMode="numeric"
                placeholder="ex: 88"
                value={fc}
                onChange={e => setFc(e.target.value)}
                className={inputClass}
              />
            </div>
          </div>

          {/* Nível de consciência */}
          <div className="mb-4">
            <label className={labelClass}>Nível de consciência</label>
            <div className="flex gap-3">
              <button type="button"
                onClick={() => setConsciente(true)}
                className={`flex-1 py-3 rounded-xl border-2 font-semibold text-sm transition-colors
                  ${consciente ? 'bg-green-600 border-green-600 text-white' : 'border-gray-200 text-gray-600'}`}
              >
                ✓ Consciente
              </button>
              <button type="button"
                onClick={() => setConsciente(false)}
                className={`flex-1 py-3 rounded-xl border-2 font-semibold text-sm transition-colors
                  ${!consciente ? 'bg-amber-600 border-amber-600 text-white' : 'border-gray-200 text-gray-600'}`}
              >
                ⚠ Rebaixado
              </button>
            </div>
          </div>

          {/* DVA */}
          <div>
            <label className={labelClass}>Droga Vasoativa (DVA)</label>
            <div className="flex gap-3 mb-3">
              {[false, true].map(val => (
                <button key={String(val)} type="button"
                  onClick={() => setUsaDVA(val)}
                  className={`flex-1 py-3 rounded-xl border-2 font-semibold text-sm transition-colors
                    ${usaDVA === val
                      ? val ? 'bg-red-600 border-red-600 text-white' : 'bg-green-600 border-green-600 text-white'
                      : 'border-gray-200 text-gray-600'
                    }`}
                >
                  {val ? '⚠ Em uso (Nora)' : '✓ Sem DVA'}
                </button>
              ))}
            </div>

            {/* Campos de DVA — aparecem só se em uso */}
            {usaDVA && (
              <div className="space-y-3 bg-red-50 rounded-xl p-4 border border-red-200">
                <p className="text-xs font-semibold text-red-700 uppercase tracking-wide">
                  Noradrenalina — Configuração da bomba
                </p>

                {/* Seletor de concentração */}
                <div>
                  <label className="text-xs font-semibold text-gray-600 mb-1 block">Concentração da solução</label>
                  <div className="flex gap-2 mb-2">
                    <button type="button"
                      onClick={() => setUsarConcentracaoCustom(false)}
                      className={`text-xs px-3 py-1.5 rounded-lg border font-medium transition-colors
                        ${!usarConcentracaoCustom ? 'bg-blue-800 text-white border-blue-800' : 'border-gray-300 text-gray-600'}`}
                    >
                      Pré-definidas
                    </button>
                    <button type="button"
                      onClick={() => setUsarConcentracaoCustom(true)}
                      className={`text-xs px-3 py-1.5 rounded-lg border font-medium transition-colors
                        ${usarConcentracaoCustom ? 'bg-blue-800 text-white border-blue-800' : 'border-gray-300 text-gray-600'}`}
                    >
                      Customizada
                    </button>
                  </div>

                  {!usarConcentracaoCustom ? (
                    <select
                      value={dvaConcentracaoPre}
                      onChange={e => setDvaConcentracaoPre(e.target.value)}
                      className={inputClass}
                    >
                      <option value="">Selecione a concentração...</option>
                      {CONCENTRACOES_PREDEFINIDAS.map(c => (
                        <option key={c.rotulo} value={c.rotulo}>{c.rotulo}</option>
                      ))}
                    </select>
                  ) : (
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="text-xs text-gray-500 mb-1 block">Noradrenalina (mg)</label>
                        <input type="number" inputMode="decimal" placeholder="ex: 8"
                          value={dvaMgCustom} onChange={e => setDvaMgCustom(e.target.value)}
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className="text-xs text-gray-500 mb-1 block">Volume (mL)</label>
                        <input type="number" inputMode="decimal" placeholder="ex: 250"
                          value={dvaMlCustom} onChange={e => setDvaMlCustom(e.target.value)}
                          className={inputClass}
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* Vazão */}
                <div>
                  <label className="text-xs font-semibold text-gray-600 mb-1 block">Vazão da bomba (mL/h)</label>
                  <input type="number" inputMode="decimal" placeholder="ex: 12.5"
                    value={dvaVazao} onChange={e => setDvaVazao(e.target.value)}
                    className={inputClass}
                  />
                </div>

                {/* Preview da dose calculada */}
                {previewDVA && (
                  <div className={`text-sm font-semibold rounded-lg px-3 py-2 ${
                    previewDVA.includes('ALTA') ? 'bg-red-200 text-red-800' : 'bg-green-100 text-green-800'
                  }`}>
                    Dose calculada: {previewDVA}
                  </div>
                )}
              </div>
            )}
          </div>
        </Card>

        {/* ════════════════════════════════════════════════════
            SEÇÃO 3 — RISCO DE BRONCOASPIRAÇÃO
            Lógica: o usuário marca os critérios que o paciente
            apresenta. Se QUALQUER item estiver marcado, o risco
            é automaticamente considerado presente → ISR obrigatória.
            ════════════════════════════════════════════════════ */}
        <Card>
          <h2 className="font-bold text-gray-800 mb-1 flex items-center gap-2">
            <span className="text-blue-600">③</span> Risco de Broncoaspiração
          </h2>
          <p className="text-xs text-gray-500 mb-4">
            Marque os critérios presentes no paciente. Se algum estiver presente → ISR obrigatória.
          </p>

          {/* Checklist de critérios */}
          <div className="space-y-2 mb-3">
            {CRITERIOS_BRONCOASPIRACAO.map((criterio, i) => (
              <label
                key={i}
                className={`flex items-start gap-3 p-3 rounded-xl border-2 cursor-pointer transition-colors
                  ${criteriosBronco.has(i)
                    ? 'bg-amber-50 border-amber-400'
                    : 'border-gray-200 hover:border-amber-200'
                  }`}
              >
                <input
                  type="checkbox"
                  checked={criteriosBronco.has(i)}
                  onChange={() => toggleCriterioBronco(i)}
                  className="mt-0.5 w-4 h-4 accent-amber-500 shrink-0"
                />
                <span className={`text-sm ${criteriosBronco.has(i) ? 'text-amber-800 font-medium' : 'text-gray-600'}`}>
                  {criterio}
                </span>
              </label>
            ))}
          </div>

          {/* Banner de status derivado automaticamente */}
          <div className={`rounded-xl px-4 py-2.5 text-sm font-semibold ${
            riscoBronco
              ? 'bg-amber-100 text-amber-800 border border-amber-300'
              : 'bg-green-50 text-green-700 border border-green-200'
          }`}>
            {riscoBronco
              ? `⚠ Risco de broncoaspiração presente (${criteriosBronco.size} critério${criteriosBronco.size > 1 ? 's' : ''}) → ISR indicada`
              : '✓ Sem critérios de risco — indução padrão possível'}
          </div>
        </Card>

        {/* ════════════════════════════════════════════════════
            SEÇÃO 4 — CONTRAINDICAÇÕES À SUCCINILCOLINA
            Lógica: o usuário marca as contraindicações presentes.
            Se QUALQUER item estiver marcado, a Succinilcolina é
            automaticamente removida das opções de indução.
            ════════════════════════════════════════════════════ */}
        <Card>
          <h2 className="font-bold text-gray-800 mb-1 flex items-center gap-2">
            <span className="text-blue-600">④</span> Segurança — Succinilcolina
          </h2>
          <p className="text-xs text-gray-500 mb-4">
            Marque as contraindicações presentes. Se alguma estiver presente → Succinilcolina removida das opções.
          </p>

          {/* Checklist de contraindicações */}
          <div className="space-y-2 mb-3">
            {CRITERIOS_CONTRAINDICACAO_SUCC.map((criterio, i) => (
              <label
                key={i}
                className={`flex items-start gap-3 p-3 rounded-xl border-2 cursor-pointer transition-colors
                  ${criteriosSucc.has(i)
                    ? 'bg-red-50 border-red-400'
                    : 'border-gray-200 hover:border-red-200'
                  }`}
              >
                <input
                  type="checkbox"
                  checked={criteriosSucc.has(i)}
                  onChange={() => toggleCriterioSucc(i)}
                  className="mt-0.5 w-4 h-4 accent-red-600 shrink-0"
                />
                <span className={`text-sm ${criteriosSucc.has(i) ? 'text-red-800 font-medium' : 'text-gray-600'}`}>
                  {criterio}
                </span>
              </label>
            ))}
          </div>

          {/* Banner de status derivado automaticamente */}
          <div className={`rounded-xl px-4 py-2.5 text-sm font-semibold ${
            contraindicacaoSucc
              ? 'bg-red-100 text-red-800 border border-red-300'
              : 'bg-green-50 text-green-700 border border-green-200'
          }`}>
            {contraindicacaoSucc
              ? `✕ Succinilcolina contraindicada (${criteriosSucc.size} critério${criteriosSucc.size > 1 ? 's' : ''}) → apenas Rocurônio`
              : '✓ Sem contraindicações — Succinilcolina disponível como opção'}
          </div>
        </Card>

        {/* ════════════════════════════════════════════════════
            SEÇÃO 5 — CHOQUE GRAVE (aparece somente se instável)
            Nota: pergunta proativa — o usuário responde antes
            do resultado para não precisar voltar ao formulário
            ════════════════════════════════════════════════════ */}
        <Card variante="warning">
          <h2 className="font-bold text-gray-800 mb-1 flex items-center gap-2">
            <span className="text-amber-600">⑤</span> Choque / Hipotensão Grave
          </h2>
          <p className="text-xs text-gray-500 mb-4">
            Se presente → doses dos hipnóticos reduzidas em 50%
          </p>

          <div className="flex gap-3">
            {[false, true].map(val => (
              <button key={String(val)} type="button"
                onClick={() => setChoqueProfundo(val)}
                className={`flex-1 py-3 rounded-xl border-2 font-semibold text-sm transition-colors
                  ${choqueProfundo === val
                    ? val ? 'bg-red-600 border-red-600 text-white' : 'bg-green-600 border-green-600 text-white'
                    : 'border-gray-200 text-gray-600'
                  }`}
              >
                {val ? '⚠ Sim — choque grave' : '✓ Não — instável mas compensado'}
              </button>
            ))}
          </div>
        </Card>

        {/* Mensagem de erro */}
        {erro && (
          <div className="bg-red-50 border border-red-300 rounded-xl px-4 py-3 text-red-800 text-sm">
            {erro}
          </div>
        )}

        {/* Botão de calcular */}
        <Button
          type="submit"
          variante="primario"
          tamanho="grande"
          carregando={calculando}
          className="w-full"
        >
          Calcular Protocolo de Indução →
        </Button>

      </form>
    </div>
  )
}
