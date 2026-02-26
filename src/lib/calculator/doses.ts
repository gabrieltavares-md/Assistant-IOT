// =============================================================
// CÁLCULO DE DOSES — IOT Assist
//
// Este arquivo calcula as doses concretas (em mg/mcg e mL)
// para cada fármaco, com base no perfil do paciente.
//
// Responsabilidades:
//   - Selecionar a dose por faixa etária do banco de fármacos
//   - Aplicar o peso correto (real / PCI / PCM)
//   - Converter mg/kg → mg total → mL
//   - Aplicar redução de 50% em choque profundo (Cenário 3)
//   - Montar as opções de indução para cada cenário
//
// NOTA sobre fentanil:
//   O fentanil usa mcg/kg, mas o tipo DosePorFaixa chama o campo
//   de "minMgKg" por convenção. Internamente, trate como mcg/kg
//   quando a unidade do fármaco for 'mcg'.
// =============================================================

import type {
  DoseFarmaco,
  OpcaoInducao,
  Pesos,
  FaixaEtaria,
  Cenario,
  PesoReferencia,
} from '@/types'
import { FARMACOS, ROCURONIO_ISR, FENTANIL_INSTAVEL } from '@/lib/drugs/database'


// -------------------------------------------------------------
// selecionarPeso — Retorna o valor numérico do peso correto
// -------------------------------------------------------------
function selecionarPeso(pesos: Pesos, ref: PesoReferencia): number {
  switch (ref) {
    case 'real': return pesos.pesoReal
    case 'pci':  return pesos.pci
    case 'pcm':  return pesos.pcm
  }
}


// -------------------------------------------------------------
// calcularDoseFarmaco — Calcula a dose de um único fármaco
//
// Parâmetros:
//   chave           — nome do fármaco no banco (ex: 'propofol')
//   pesos           — pesos calculados do paciente
//   faixaEtaria     — faixa etária determinada pelo algoritmo
//   choqueProfundo  — se true, reduz a dose em 50%
//   dosesOverride   — permite sobrescrever as doses padrão (ex: Rocurônio ISR)
//
// Retorna: DoseFarmaco com doses em mg e mL, ou null se não
//          houver dose definida para esta faixa etária.
// -------------------------------------------------------------
export function calcularDoseFarmaco(
  chave: string,
  pesos: Pesos,
  faixaEtaria: FaixaEtaria,
  choqueProfundo: boolean,
  dosesOverride?: typeof ROCURONIO_ISR
): DoseFarmaco | null {

  const farmaco = FARMACOS[chave]
  if (!farmaco) return null

  // Usa doses alternativas (ISR, instável) se fornecidas
  const dosesBase = dosesOverride?.doses ?? farmaco.doses
  const doseFaixa = dosesBase[faixaEtaria]

  // Se não há dose definida para esta faixa, retorna null
  // (mostrará "Em desenvolvimento" na interface)
  if (!doseFaixa) return null

  const peso = selecionarPeso(pesos, doseFaixa.pesoRef)

  // Calcula doses em mg (ou mcg para fentanil) antes do arredondamento
  let minDose = doseFaixa.minMgKg * peso
  let maxDose = doseFaixa.maxMgKg * peso

  // Aplica redução de 50% em choque profundo (Cenário 3)
  // Indicado para evitar colapso hemodinâmico durante a indução
  if (choqueProfundo) {
    minDose = minDose * 0.5
    maxDose = maxDose * 0.5
  }

  // Arredonda para 1 casa decimal
  const doseMinDose = Math.round(minDose * 10) / 10
  const doseMaxDose = Math.round(maxDose * 10) / 10

  // Converte para mL dividindo pela concentração comercial
  const doseMinMl = Math.round((doseMinDose / farmaco.concentracaoMgMl) * 10) / 10
  const doseMaxMl = Math.round((doseMaxDose / farmaco.concentracaoMgMl) * 10) / 10

  return {
    nomeFarmaco: farmaco.nome,
    categoria: farmaco.categoria,
    unidade: farmaco.unidade,
    doseMinDose,
    doseMaxDose,
    doseMinMl,
    doseMaxMl,
    pesoUsado: doseFaixa.pesoRef,
    pesoKgUsado: Math.round(peso * 10) / 10,
    doseMinMgKg: doseFaixa.minMgKg,
    doseMaxMgKg: doseFaixa.maxMgKg,
    concentracaoMgMl: farmaco.concentracaoMgMl,
    comentarioClinico: farmaco.comentarioClinico,
    referencia: farmaco.referencia,
  }
}


// -------------------------------------------------------------
// montarOpcoesInducao — Monta as opções ranqueadas por cenário
//
// Cenário 1: Propofol + Fentanil + Rocurônio (dose padrão)
// Cenário 2: Propofol + Fentanil + [Rocurônio ISR ou Succinilcolina]
// Cenário 3: [Etomidato ou Ketamina] + Fentanil reduzido + [Rocurônio ISR ou Succinilcolina]
// -------------------------------------------------------------
export function montarOpcoesInducao(
  cenario: Cenario,
  pesos: Pesos,
  faixaEtaria: FaixaEtaria,
  contraindicacaoSuccinilcolina: boolean,
  choqueProfundo: boolean
): OpcaoInducao[] {

  const opcoes: OpcaoInducao[] = []

  // Helper para calcular BNM (com ou sem Succinilcolina)
  const calcRocuronio = (isISR: boolean) => calcularDoseFarmaco(
    'rocuronio',
    pesos,
    faixaEtaria,
    false, // choque não reduz dose do BNM
    isISR ? ROCURONIO_ISR : undefined
  )

  const calcSuccinilcolina = () => calcularDoseFarmaco(
    'succinilcolina',
    pesos,
    faixaEtaria,
    false
  )

  // ─────────────────────────────────────────────────────────
  // CENÁRIO 1 — Estável, sem risco de aspiração
  //   Uma opção única: Propofol + Fentanil + Rocurônio padrão
  // ─────────────────────────────────────────────────────────
  if (cenario === 1) {
    const hipnotico  = calcularDoseFarmaco('propofol', pesos, faixaEtaria, false)
    const opioide    = calcularDoseFarmaco('fentanil', pesos, faixaEtaria, false)
    const bnm        = calcRocuronio(false)

    if (hipnotico && bnm) {
      opcoes.push({
        ranking: 1,
        titulo: 'Propofol + Fentanil + Rocurônio',
        hipnotico,
        opioide,   // pode ser null se faixa pediátrica não definida
        bnm,
      })
    }
  }

  // ─────────────────────────────────────────────────────────
  // CENÁRIO 2 — Estável + risco de broncoaspiração → ISR
  //   Opção A: Propofol + Fentanil + Rocurônio ISR
  //   Opção B: Propofol + Fentanil + Succinilcolina
  //            (omitida se houver contraindicação)
  // ─────────────────────────────────────────────────────────
  if (cenario === 2) {
    const hipnotico = calcularDoseFarmaco('propofol', pesos, faixaEtaria, false)
    const opioide   = calcularDoseFarmaco('fentanil', pesos, faixaEtaria, false)
    const bnmRocu   = calcRocuronio(true)  // dose ISR: 1,2 mg/kg

    // Opção A: Rocurônio na dose de ISR
    if (hipnotico && bnmRocu) {
      opcoes.push({
        ranking: 1,
        titulo: 'Propofol + Fentanil + Rocurônio (ISR)',
        hipnotico,
        opioide,
        bnm: bnmRocu,
      })
    }

    // Opção B: Succinilcolina (somente se não há contraindicação)
    if (!contraindicacaoSuccinilcolina) {
      const bnmSucc = calcSuccinilcolina()
      if (hipnotico && bnmSucc) {
        opcoes.push({
          ranking: 2,
          titulo: 'Propofol + Fentanil + Succinilcolina (ISR)',
          hipnotico,
          opioide,
          bnm: bnmSucc,
        })
      }
    }
  }

  // ─────────────────────────────────────────────────────────
  // CENÁRIO 3 — Compensado ou Instável → ISR
  //   Opção A: Etomidato + Fentanil reduzido + Rocurônio ISR
  //   Opção B: Ketamina  + Fentanil reduzido + Rocurônio ISR
  //   Succinilcolina entra em cada opção se não contraindicada
  // ─────────────────────────────────────────────────────────
  if (cenario === 3) {
    const opioide = calcularDoseFarmaco(
      'fentanil',
      pesos,
      faixaEtaria,
      false,
      FENTANIL_INSTAVEL // dose reduzida (0–1 mcg/kg)
    )

    const etomidato = calcularDoseFarmaco('etomidato', pesos, faixaEtaria, choqueProfundo)
    const ketamina  = calcularDoseFarmaco('ketamina',  pesos, faixaEtaria, choqueProfundo)
    const bnmRocu   = calcRocuronio(true)  // ISR: 1,2 mg/kg

    // Opção A — Etomidato (PRIMEIRA ESCOLHA no instável)
    if (etomidato && bnmRocu) {
      opcoes.push({
        ranking: 1,
        titulo: 'Etomidato + Fentanil + Rocurônio (ISR)',
        hipnotico: etomidato,
        opioide,  // pode ser null se dose zero
        bnm: bnmRocu,
      })
    }

    // Opção B — Ketamina (alternativa ao Etomidato)
    if (ketamina && bnmRocu) {
      opcoes.push({
        ranking: 2,
        titulo: 'Ketamina + Fentanil + Rocurônio (ISR)',
        hipnotico: ketamina,
        opioide,
        bnm: bnmRocu,
      })
    }

    // Adiciona variações com Succinilcolina se não contraindicada
    if (!contraindicacaoSuccinilcolina) {
      const bnmSucc = calcSuccinilcolina()
      if (bnmSucc) {
        if (etomidato) {
          opcoes.push({
            ranking: 3,
            titulo: 'Etomidato + Fentanil + Succinilcolina (ISR)',
            hipnotico: etomidato,
            opioide,
            bnm: bnmSucc,
          })
        }
        if (ketamina) {
          opcoes.push({
            ranking: 4,
            titulo: 'Ketamina + Fentanil + Succinilcolina (ISR)',
            hipnotico: ketamina,
            opioide,
            bnm: bnmSucc,
          })
        }
      }
    }
  }

  return opcoes
}
