// =============================================================
// TIPOS TYPESCRIPT — IOT Assist
//
// Este arquivo define os "moldes" (tipos) para todos os dados
// que o app usa. É como um formulário de anamnese padronizado:
// garante que nenhum campo obrigatório seja esquecido e que
// os valores inseridos sejam do tipo correto.
//
// Convenção de nomenclatura em português para facilitar leitura
// por profissionais de saúde que leiam o código.
// =============================================================


// -------------------------------------------------------------
// TIPOS BÁSICOS — blocos de construção usados em todo o projeto
// -------------------------------------------------------------

/** Sexo biológico do paciente.
 *  Afeta a fórmula de Devine para cálculo do Peso Corporal Ideal. */
export type Sexo = 'masculino' | 'feminino'

/** Unidade de tempo para expressar a idade.
 *  Necessário para pediátricos (neonatos e lactentes). */
export type UnidadeIdade = 'dias' | 'meses' | 'anos'

/** Faixa etária calculada automaticamente com base em idade + unidade.
 *  Define qual conjunto de doses será usado no algoritmo. */
export type FaixaEtaria =
  | 'neonato'      // 0 a 28 dias
  | 'lactente'     // 1 mês a 2 anos
  | 'crianca'      // 2 a 12 anos
  | 'adolescente'  // 12 a 18 anos
  | 'adulto'       // 18 a 65 anos
  | 'idoso'        // acima de 65 anos

/** Status hemodinâmico calculado automaticamente
 *  com base em PAM, FC, consciência e DVA. */
export type StatusHemodinamico = 'estavel' | 'compensado' | 'instavel'

/** Tipo de indução definido pelo algoritmo.
 *  'padrao' = Indução Padrão.
 *  'isr'    = Indução em Sequência Rápida. */
export type TipoInducao = 'padrao' | 'isr'

/** Cenário clínico combinando hemodinâmica e risco de broncoaspiração.
 *  Cenário 1: Estável + sem aspiração.
 *  Cenário 2: Estável + com aspiração.
 *  Cenário 3: Compensado ou instável. */
export type Cenario = 1 | 2 | 3

/** Categoria farmacológica do medicamento. */
export type CategoriaFarmaco = 'hipnotico' | 'opioide' | 'bnm'

/** Qual peso de referência usar para calcular a dose de cada droga. */
export type PesoReferencia = 'real' | 'pci' | 'pcm'

/** Unidade da dose (depende da droga: mg para a maioria, mcg para fentanil). */
export type UnidadeDose = 'mg' | 'mcg'


// -------------------------------------------------------------
// INTERFACE: DADOS DO PACIENTE
// Representa tudo que o médico preenche no formulário.
// -------------------------------------------------------------
export interface DadosPaciente {
  // --- Dados demográficos e antropométricos ---
  sexo: Sexo
  pesoReal: number         // kg — peso real atual do paciente
  altura: number           // cm — sem casas decimais
  idadeValor: number       // ex: 3, 28, 65
  idadeUnidade: UnidadeIdade

  // --- Parâmetros hemodinâmicos ---
  pam: number              // Pressão Arterial Média em mmHg
  fc: number               // Frequência Cardíaca em bpm
  consciente: boolean      // true = consciente | false = rebaixado

  // --- Drogas vasoativas (DVA) ---
  usaDVA: boolean          // true se o paciente está em noradrenalina
  dvaMg?: number           // mg de noradrenalina na bolsa/seringa
  dvaMl?: number           // volume total da solução em mL
  dvaVazao?: number        // vazão atual da bomba em mL/h

  // --- Risco de broncoaspiração ---
  // true se qualquer critério da lista for positivo
  riscoBroncoaspiracao: boolean

  // --- Segurança — Succinilcolina ---
  // true se qualquer contraindicação da lista for positiva
  contraindicacaoSuccinilcolina: boolean

  // --- Gravidade adicional ---
  // Perguntado apenas no Cenário 3 (paciente instável/compensado)
  // Se true → dose do hipnótico reduzida em 50%
  choqueProfundo: boolean
}


// -------------------------------------------------------------
// INTERFACE: PESOS CALCULADOS
// Retornados pela função calcularPesos()
// -------------------------------------------------------------
export interface Pesos {
  pesoReal: number   // kg — inserido pelo usuário (sem modificação)
  pci: number        // Peso Corporal Ideal pela fórmula de Devine
  pcm: number        // Peso Corrigido para Medicação (PCI + 40% do excesso)
}


// -------------------------------------------------------------
// INTERFACE: DOSE DE UM FÁRMACO
// Resultado calculado para uma única droga.
// -------------------------------------------------------------
export interface DoseFarmaco {
  nomeFarmaco: string          // ex: "Propofol", "Rocurônio"
  nomeComercial?: string       // ex: "Diprivan" (opcional)
  categoria: CategoriaFarmaco
  unidade: UnidadeDose         // 'mg' ou 'mcg' (fentanil usa mcg)

  // Dose calculada — range porque as doses são intervalos terapêuticos
  doseMinDose: number          // dose mínima em mg ou mcg (valor absoluto)
  doseMaxDose: number          // dose máxima em mg ou mcg

  // Conversão para mL — o que o médico mede na seringa
  doseMinMl: number
  doseMaxMl: number

  // Qual peso foi usado no cálculo (para transparência)
  pesoUsado: PesoReferencia
  pesoKgUsado: number          // valor numérico do peso usado

  // Dose por kg — para o médico verificar manualmente
  doseMinMgKg: number
  doseMaxMgKg: number

  // Informações clínicas exibidas na tela de resultado
  comentarioClinico: string    // ex: "Etomidato preserva a hemodinâmica..."
  referencia: string           // ex: "Miller's Anesthesia, 9ª ed., Cap. 26"

  // Concentração comercial usada para a conversão mg→mL
  concentracaoMgMl: number
}


// -------------------------------------------------------------
// INTERFACE: OPÇÃO DE INDUÇÃO
// Uma combinação completa de hipnótico + opioide + BNM
// -------------------------------------------------------------
export interface OpcaoInducao {
  titulo: string               // ex: "Etomidato + Fentanil + Rocurônio"
  ranking: number              // 1 = primeira escolha (mais recomendada)
  hipnotico: DoseFarmaco
  opioide: DoseFarmaco | null  // null quando omitido no cenário instável
  bnm: DoseFarmaco
}


// -------------------------------------------------------------
// INTERFACE: RESULTADO DO CÁLCULO
// Tudo que a tela de resultado precisa exibir.
// -------------------------------------------------------------
export interface ResultadoCalculo {
  // Classificação automática do algoritmo
  tipoInducao: TipoInducao
  cenario: Cenario
  faixaEtaria: FaixaEtaria
  statusHemodinamico: StatusHemodinamico

  // Pesos para transparência — exibidos na tela de resultado
  pesos: Pesos

  // As opções de indução, ordenadas por ranking (melhor primeiro)
  opcoes: OpcaoInducao[]

  // Alertas de segurança exibidos com destaque
  // ex: "Succinilcolina contraindicada — removida das opções"
  // ex: "Dose reduzida 50% por choque profundo"
  alertas: string[]

  // Dados do paciente que geraram este resultado (para o histórico)
  dadosPaciente: DadosPaciente
}


// -------------------------------------------------------------
// INTERFACE: REGISTRO DE HISTÓRICO (Supabase)
// Estrutura da linha salva na tabela `calculos` do Supabase
// -------------------------------------------------------------
export interface RegistroHistorico {
  id: string                   // UUID gerado pelo Supabase
  user_id: string              // UUID do usuário logado
  dados_paciente: DadosPaciente
  resultado: ResultadoCalculo
  criado_em: string            // ISO timestamp
}


// -------------------------------------------------------------
// INTERFACE: DEFINIÇÃO ESTÁTICA DE FÁRMACO
// Estrutura do banco de dados de fármacos (drugs/database.ts)
// -------------------------------------------------------------
export interface DefinicaoFarmaco {
  nome: string
  nomeComercial?: string
  categoria: CategoriaFarmaco
  concentracaoMgMl: number     // mg/mL da apresentação comercial padrão
  unidade: UnidadeDose

  // Doses por faixa etária — undefined = não disponível no MVP
  doses: {
    adulto?: DosePorFaixa
    idoso?: DosePorFaixa
    adolescente?: DosePorFaixa
    crianca?: DosePorFaixa
    lactente?: DosePorFaixa
    neonato?: DosePorFaixa
  }

  comentarioClinico: string
  referencia: string
}

/** Intervalo de dose para uma faixa etária específica */
export interface DosePorFaixa {
  minMgKg: number              // dose mínima em mg/kg (ou mcg/kg)
  maxMgKg: number              // dose máxima em mg/kg
  pesoRef: PesoReferencia      // qual peso usar: 'real', 'pci' ou 'pcm'
}
