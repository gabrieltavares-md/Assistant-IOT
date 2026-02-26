// =============================================================
// TIPO DE INDUÇÃO E CENÁRIO — IOT Assist
//
// Este arquivo determina:
//   1. O TIPO DE INDUÇÃO (Padrão vs Sequência Rápida)
//   2. O CENÁRIO CLÍNICO (1, 2 ou 3) que define quais drogas
//      e doses serão sugeridas
//   3. A FAIXA ETÁRIA com base na idade e unidade informadas
//
// Regras do algoritmo:
//   Tipo de Indução:
//     ISR se: instável OU compensado OU risco de broncoaspiração
//     Padrão: apenas se estável E sem risco de broncoaspiração
//
//   Cenário:
//     1 → Estável + SEM aspiração → Indução Padrão (Propofol)
//     2 → Estável + COM aspiração → ISR (Propofol + BNM dose alta)
//     3 → Compensado ou Instável  → ISR (Etomidato ou Ketamina)
//
//   Faixa Etária:
//     Neonato:     0-28 dias
//     Lactente:    1 mês – 2 anos
//     Criança:     2-12 anos
//     Adolescente: 12-18 anos
//     Adulto:      18-65 anos
//     Idoso:       > 65 anos
// =============================================================

import type { StatusHemodinamico, TipoInducao, Cenario, FaixaEtaria, UnidadeIdade } from '@/types'


// -------------------------------------------------------------
// definirTipoInducao — Padrão vs ISR
// -------------------------------------------------------------
export function definirTipoInducao(
  status: StatusHemodinamico,
  riscoBroncoaspiracao: boolean
): TipoInducao {
  // Qualquer instabilidade OU risco de aspiração → Sequência Rápida
  if (status === 'instavel' || status === 'compensado' || riscoBroncoaspiracao) {
    return 'isr'
  }
  return 'padrao'
}


// -------------------------------------------------------------
// definirCenario — Cenário clínico (1, 2 ou 3)
// -------------------------------------------------------------
export function definirCenario(
  status: StatusHemodinamico,
  riscoBroncoaspiracao: boolean
): Cenario {
  // Cenário 3: qualquer instabilidade (independente da aspiração)
  if (status === 'instavel' || status === 'compensado') return 3

  // Cenário 2: estável + risco de broncoaspiração
  if (riscoBroncoaspiracao) return 2

  // Cenário 1: estável + sem risco de aspiração
  return 1
}


// -------------------------------------------------------------
// calcularIdadeEmAnos — Converte idade para anos (número decimal)
//
// Necessário para determinar a faixa etária de forma unificada.
// Ex: 6 meses → 0.5 anos | 14 dias → 0.038 anos
// -------------------------------------------------------------
export function calcularIdadeEmAnos(valor: number, unidade: UnidadeIdade): number {
  switch (unidade) {
    case 'dias':   return valor / 365
    case 'meses':  return valor / 12
    case 'anos':   return valor
  }
}


// -------------------------------------------------------------
// definirFaixaEtaria — Retorna a faixa etária do paciente
// -------------------------------------------------------------
export function definirFaixaEtaria(valor: number, unidade: UnidadeIdade): FaixaEtaria {
  const idadeEmAnos = calcularIdadeEmAnos(valor, unidade)

  // Neonato: até 28 dias (≈ 0.077 anos)
  if (unidade === 'dias' && valor <= 28) return 'neonato'

  // Lactente: 1 mês até 2 anos (0.083 – 2 anos)
  if (idadeEmAnos < 2) return 'lactente'

  // Criança: 2 a 12 anos
  if (idadeEmAnos < 12) return 'crianca'

  // Adolescente: 12 a 18 anos
  if (idadeEmAnos < 18) return 'adolescente'

  // Idoso: acima de 65 anos
  if (idadeEmAnos >= 65) return 'idoso'

  // Adulto: 18 a 65 anos
  return 'adulto'
}
