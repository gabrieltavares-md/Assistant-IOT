// =============================================================
// CÁLCULO DE DVA (DROGA VASOATIVA) — IOT Assist
//
// Este arquivo converte a vazão da bomba de infusão (mL/h)
// em dose de noradrenalina (mcg/kg/min), e classifica se a
// dose é alta (> 0,5 mcg/kg/min).
//
// Por que calcular em mcg/kg/min?
//   É a unidade padrão para classificar a intensidade do suporte
//   vasoativo. Permite comparação independente da concentração
//   da solução usada em cada serviço.
//
// Fórmula:
//   dose (mcg/kg/min) = [concentração (mg) × 1000 / volume (mL)]
//                        × [vazão (mL/h) / 60]
//                        / peso (kg)
//
//   Passo a passo:
//   1. conc (mg) × 1000 → converte mg para mcg
//   2. ÷ volume (mL)    → obtém mcg/mL da solução
//   3. × vazão (mL/h)   → obtém mcg/h que o paciente recebe
//   4. ÷ 60             → converte de por hora para por minuto
//   5. ÷ peso (kg)      → normaliza por peso corporal
// =============================================================


// Limiar de dose alta de noradrenalina (mcg/kg/min)
// Acima deste valor → paciente classificado como "instável"
export const LIMIAR_DVA_ALTA = 0.5


// -------------------------------------------------------------
// calcularDoseDVA — Converte vazão em mcg/kg/min
//
// Parâmetros:
//   mg     — miligramas de noradrenalina na solução
//   ml     — volume total da solução em mL
//   vazao  — vazão atual da bomba em mL/h
//   peso   — peso do paciente em kg (usar peso real para DVA)
//
// Retorna: dose em mcg/kg/min (arredondada para 3 casas decimais)
// Retorna 0 se algum parâmetro for inválido (protege contra divisão por zero)
// -------------------------------------------------------------
export function calcularDoseDVA(
  mg: number,
  ml: number,
  vazao: number,
  peso: number
): number {
  // Validação: todos os valores precisam ser positivos
  if (mg <= 0 || ml <= 0 || vazao <= 0 || peso <= 0) return 0

  // Aplicando a fórmula passo a passo para facilitar revisão
  const concentracaoMcgMl = (mg * 1000) / ml  // mcg/mL da solução
  const taxaMcgMin = (concentracaoMcgMl * vazao) / 60  // mcg/min que o paciente recebe
  const doseMcgKgMin = taxaMcgMin / peso               // normalizado por peso

  // Arredonda para 3 casas decimais (padrão clínico)
  return Math.round(doseMcgKgMin * 1000) / 1000
}


// -------------------------------------------------------------
// isDVADoseAlta — Classifica se a dose é alta ou baixa
//
// Dose alta (> 0,5 mcg/kg/min de noradrenalina) = instabilidade hemodinâmica grave
// -------------------------------------------------------------
export function isDVADoseAlta(doseMcgKgMin: number): boolean {
  return doseMcgKgMin > LIMIAR_DVA_ALTA
}
