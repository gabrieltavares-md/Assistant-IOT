// =============================================================
// CÁLCULO DE PESOS — IOT Assist
//
// Este arquivo contém as fórmulas de cálculo do Peso Corporal
// Ideal (PCI) e do Peso Corrigido para Medicação (PCM).
//
// Por que calcular o peso ideal?
//   Muitos fármacos anestésicos distribuem-se pelo tecido magro,
//   não pelo tecido adiposo. Em pacientes obesos, usar o peso
//   real causaria superdosagem. A fórmula de Devine corrige isso.
//
// Por que o Peso Corrigido (PCM)?
//   O PCM (PCI + 40% do excesso de peso) é um meio-termo entre
//   o peso real e o ideal, usado para fármacos que têm alguma
//   distribuição no tecido adiposo (ex: propofol, rocurônio).
// =============================================================

import type { Sexo, Pesos, DadosPaciente } from '@/types'


// -------------------------------------------------------------
// calcularPCI — Peso Corporal Ideal pela fórmula de Devine
//
// Fórmula (altura em cm):
//   Homens:   50   + 0,91 × (altura − 152,4)
//   Mulheres: 45,5 + 0,91 × (altura − 152,4)
//
// Limitação: o resultado mínimo é 30 kg (evitar valores absurdos
// em pacientes de baixa estatura).
// -------------------------------------------------------------
export function calcularPCI(altura: number, sexo: Sexo): number {
  const base = sexo === 'masculino' ? 50 : 45.5
  const pci = base + 0.91 * (altura - 152.4)

  // Garante um valor mínimo razoável (por segurança)
  return Math.max(pci, 30)
}


// -------------------------------------------------------------
// calcularPCM — Peso Corrigido para Medicação
//
// Fórmula: PCI + 0,4 × (Peso Real − PCI)
//
// Usado para: Propofol, Rocurônio, Etomidato, Ketamina.
// Se o paciente não é obeso (pesoReal ≈ PCI), PCM ≈ PCI.
// Se o paciente é obeso, PCM fica entre o real e o ideal.
// -------------------------------------------------------------
export function calcularPCM(pesoReal: number, pci: number): number {
  // Se peso real for menor que PCI, usa o próprio PCI
  // (paciente magro/normoponderal — PCM não é aplicável)
  if (pesoReal <= pci) return pci

  return pci + 0.4 * (pesoReal - pci)
}


// -------------------------------------------------------------
// calcularPesos — Função principal que retorna os três pesos
//
// Recebe os dados brutos do formulário e retorna um objeto
// com pesoReal, pci e pcm já calculados e arredondados.
// -------------------------------------------------------------
export function calcularPesos(dados: Pick<DadosPaciente, 'pesoReal' | 'altura' | 'sexo'>): Pesos {
  const pci = calcularPCI(dados.altura, dados.sexo)
  const pcm = calcularPCM(dados.pesoReal, pci)

  return {
    pesoReal: dados.pesoReal,
    // Arredondamos para 1 casa decimal para exibição limpa
    pci: Math.round(pci * 10) / 10,
    pcm: Math.round(pcm * 10) / 10,
  }
}
