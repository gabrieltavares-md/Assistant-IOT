// =============================================================
// CLASSIFICAÇÃO HEMODINÂMICA — IOT Assist
//
// Este arquivo implementa o algoritmo de classificação do
// status hemodinâmico do paciente com base nos parâmetros
// clínicos inseridos no formulário.
//
// As três categorias e seus critérios foram definidos pelo
// autor (médico anestesiologista) com base na prática clínica:
//
//   ESTÁVEL:
//     PAM > 65 mmHg
//     E FC < 100 bpm
//     E Consciente
//     E Sem DVA
//
//   COMPENSADO (instável mas ainda com reserva):
//     PAM > 65 mmHg COM DVA (dose baixa ≤ 0,5 mcg/kg/min)
//     OU Rebaixamento do nível de consciência
//     OU FC ≥ 100 bpm (taquicardia)
//
//   INSTÁVEL (comprometimento hemodinâmico grave):
//     PAM < 65 mmHg COM DVA
//     OU FC ≥ 140 bpm
//     OU DVA em dose ALTA (> 0,5 mcg/kg/min)
//
// NOTA: A classificação começa pelo cenário MAIS GRAVE.
//   Se qualquer critério de "Instável" for verdadeiro,
//   o paciente é instável, independente dos outros valores.
// =============================================================

import type { DadosPaciente, StatusHemodinamico } from '@/types'
import { isDVADoseAlta } from './dva'


// Thresholds (limites clínicos) usados na classificação
const PAM_MINIMA = 65     // mmHg — abaixo = hipotensão
const FC_ELEVADA = 100    // bpm  — acima = taquicardia
const FC_CRITICA = 140    // bpm  — acima = taquicardia grave / provável instabilidade


// -------------------------------------------------------------
// classificarHemodinamica — Retorna o status hemodinâmico
//
// Parâmetros:
//   dados      — dados do formulário do paciente
//   doseDVA    — dose calculada em mcg/kg/min (ou null se sem DVA)
//
// Retorna: 'estavel' | 'compensado' | 'instavel'
// -------------------------------------------------------------
export function classificarHemodinamica(
  dados: Pick<DadosPaciente, 'pam' | 'fc' | 'consciente' | 'usaDVA'>,
  doseDVA: number | null
): StatusHemodinamico {

  const dvaAtiva = dados.usaDVA && doseDVA !== null && doseDVA > 0
  const dvaAltaDose = dvaAtiva && isDVADoseAlta(doseDVA!)

  // ───────────────────────────────────────────────
  // INSTÁVEL: avaliado PRIMEIRO (cenário mais grave)
  // ───────────────────────────────────────────────
  const instavel =
    (dados.pam < PAM_MINIMA && dvaAtiva) ||  // hipotensão com suporte vasoativo
    (dados.fc >= FC_CRITICA) ||              // taquicardia severa
    dvaAltaDose                              // dose alta de vasopressor

  if (instavel) return 'instavel'

  // ───────────────────────────────────────────────
  // COMPENSADO: avaliado em segundo
  // ───────────────────────────────────────────────
  const compensado =
    (dados.pam >= PAM_MINIMA && dvaAtiva) ||  // mantém PA, mas precisa de DVA
    !dados.consciente ||                       // rebaixamento de consciência
    (dados.fc >= FC_ELEVADA)                   // taquicardia (sem ser crítica)

  if (compensado) return 'compensado'

  // ───────────────────────────────────────────────
  // ESTÁVEL: todos os outros critérios foram descartados
  // ───────────────────────────────────────────────
  return 'estavel'
}
