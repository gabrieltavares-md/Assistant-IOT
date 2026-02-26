// =============================================================
// ORQUESTRADOR DO ALGORITMO — IOT Assist
//
// Este é o arquivo "maestro": chama cada módulo na ordem certa
// e retorna o resultado completo para a tela de resultado.
//
// Fluxo de execução:
//   1. Calcula os três pesos (real, PCI, PCM)
//   2. Calcula a dose de DVA em mcg/kg/min (se em uso)
//   3. Classifica o status hemodinâmico
//   4. Determina a faixa etária
//   5. Define o tipo de indução (Padrão ou ISR)
//   6. Define o cenário clínico (1, 2 ou 3)
//   7. Monta as opções de indução com doses calculadas
//   8. Gera os alertas de segurança
//   9. Retorna o ResultadoCalculo completo
// =============================================================

import type { DadosPaciente, ResultadoCalculo } from '@/types'
import { calcularPesos } from './weights'
import { calcularDoseDVA } from './dva'
import { classificarHemodinamica } from './hemodynamics'
import { definirTipoInducao, definirCenario, definirFaixaEtaria } from './induction'
import { montarOpcoesInducao } from './doses'


// -------------------------------------------------------------
// calcularInducao — Função principal do algoritmo
//
// Recebe os dados brutos do formulário e retorna o resultado
// completo pronto para ser exibido na tela de resultado.
// -------------------------------------------------------------
export function calcularInducao(dados: DadosPaciente): ResultadoCalculo {

  // ─── ETAPA 1: Calcular pesos ───────────────────────────────
  const pesos = calcularPesos({
    pesoReal: dados.pesoReal,
    altura: dados.altura,
    sexo: dados.sexo,
  })

  // ─── ETAPA 2: Calcular dose da DVA ────────────────────────
  // Se o paciente não usa DVA, doseDVA é null
  const doseDVA = dados.usaDVA && dados.dvaMg && dados.dvaMl && dados.dvaVazao
    ? calcularDoseDVA(dados.dvaMg, dados.dvaMl, dados.dvaVazao, dados.pesoReal)
    : null

  // ─── ETAPA 3: Classificar hemodinâmica ────────────────────
  const statusHemodinamico = classificarHemodinamica(
    {
      pam: dados.pam,
      fc: dados.fc,
      consciente: dados.consciente,
      usaDVA: dados.usaDVA,
    },
    doseDVA
  )

  // ─── ETAPA 4: Determinar faixa etária ─────────────────────
  const faixaEtaria = definirFaixaEtaria(dados.idadeValor, dados.idadeUnidade)

  // ─── ETAPA 5 e 6: Tipo de indução e cenário ───────────────
  const tipoInducao = definirTipoInducao(statusHemodinamico, dados.riscoBroncoaspiracao)
  const cenario     = definirCenario(statusHemodinamico, dados.riscoBroncoaspiracao)

  // ─── ETAPA 7: Montar opções de indução ────────────────────
  // O choqueProfundo só é relevante no Cenário 3, mas passamos
  // sempre para manter a interface da função consistente
  const opcoes = montarOpcoesInducao(
    cenario,
    pesos,
    faixaEtaria,
    dados.contraindicacaoSuccinilcolina,
    dados.choqueProfundo
  )

  // ─── ETAPA 8: Gerar alertas de segurança ──────────────────
  const alertas: string[] = []

  if (dados.contraindicacaoSuccinilcolina) {
    alertas.push(
      'Succinilcolina CONTRAINDICADA — removida de todas as opções. ' +
      'Usar apenas Rocurônio 1,2 mg/kg para ISR.'
    )
  }

  if (dados.choqueProfundo && cenario === 3) {
    alertas.push(
      'Choque grave detectado — doses dos hipnóticos reduzidas em 50% ' +
      'para minimizar o risco de colapso hemodinâmico.'
    )
  }

  if (dados.riscoBroncoaspiracao) {
    alertas.push(
      'Risco de broncoaspiração — Indução em Sequência Rápida (ISR) indicada. ' +
      'Não ventilar com máscara, exceto se SpO₂ crítica.'
    )
  }

  // Faixas pediátricas sem dose definida no MVP
  if (['neonato', 'lactente', 'crianca'].includes(faixaEtaria) && opcoes.length === 0) {
    alertas.push(
      'Doses pediátricas para esta faixa etária estão em revisão. ' +
      'Consultar o Coté ou especialista em anestesia pediátrica.'
    )
  }

  // ─── ETAPA 9: Retornar resultado completo ─────────────────
  return {
    tipoInducao,
    cenario,
    faixaEtaria,
    statusHemodinamico,
    pesos,
    opcoes,
    alertas,
    dadosPaciente: dados,
  }
}
