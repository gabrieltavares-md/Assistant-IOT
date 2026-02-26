// =============================================================
// BANCO DE DADOS DE FÁRMACOS — IOT Assist
//
// ATENÇÃO MÉDICA: Este arquivo contém todas as doses dos
// medicamentos utilizados no protocolo de indução anestésica.
// As doses foram baseadas no Miller's Anesthesia (9ª ed.) e
// no Coté (doses pediátricas, quando disponíveis).
//
// ANTES DO DEPLOY: Este arquivo deve ser revisado e validado
// clinicamente pelo autor (médico anestesiologista).
//
// Como editar:
//   - Cada fármaco é um objeto dentro de FARMACOS
//   - doses.adulto.minMgKg = dose mínima em mg/kg para adultos
//   - doses.adulto.pesoRef = qual peso usar: 'real', 'pci' ou 'pcm'
//   - concentracaoMgMl = concentração da apresentação comercial
// =============================================================

import type { DefinicaoFarmaco } from '@/types'

// -------------------------------------------------------------
// BANCO DE FÁRMACOS
// Fonte única de verdade para todas as doses do protocolo.
// -------------------------------------------------------------
export const FARMACOS: Record<string, DefinicaoFarmaco> = {

  // ===========================================================
  // HIPNÓTICOS
  // ===========================================================

  propofol: {
    nome: 'Propofol',
    categoria: 'hipnotico',
    unidade: 'mg',

    // Propofol 1% = 10 mg por mL
    // (Apresentação padrão amplamente disponível no Brasil)
    concentracaoMgMl: 10,

    doses: {
      adulto: {
        minMgKg: 1.5,   // Limite inferior: reduz hipotensão
        maxMgKg: 2.5,   // Limite superior: garante inconsciência
        pesoRef: 'pcm', // Usa peso corrigido em obesos
      },
      idoso: {
        minMgKg: 1.0,   // Idosos são mais sensíveis → dose reduzida
        maxMgKg: 1.5,
        pesoRef: 'pcm',
      },
      adolescente: {
        // TODO: Revisar doses pediátricas com Coté
        minMgKg: 2.0,
        maxMgKg: 3.0,
        pesoRef: 'real',
      },
      crianca: {
        // Coté / literatura: 2–3 mg/kg peso real
        minMgKg: 2.0,
        maxMgKg: 3.0,
        pesoRef: 'real',
      },
      lactente: {
        // Maior metabolismo — doses por kg podem ser maiores
        minMgKg: 2.5,
        maxMgKg: 3.5,
        pesoRef: 'real',
      },
      neonato: {
        // Maior sensibilidade — iniciar no mínimo
        minMgKg: 2.0,
        maxMgKg: 3.0,
        pesoRef: 'real',
      },
    },

    comentarioClinico:
      'Hipnótico de escolha no paciente ESTÁVEL. ' +
      'Causa hipotensão dose-dependente — EVITAR em instabilidade hemodinâmica. ' +
      'Tem propriedades antiéméticas e promove despertar suave.',

    referencia: "Miller's Anesthesia, 9ª ed., Cap. 26 — Intravenous Anesthetics",
  },

  // -----------------------------------------------------------

  etomidato: {
    nome: 'Etomidato',
    categoria: 'hipnotico',
    unidade: 'mg',

    // Etomidato 2 mg/mL (apresentação padrão)
    concentracaoMgMl: 2,

    doses: {
      adulto: {
        minMgKg: 0.2,
        maxMgKg: 0.3,
        pesoRef: 'pcm',
      },
      idoso: {
        minMgKg: 0.2,   // Dose máxima reduzida no idoso
        maxMgKg: 0.2,
        pesoRef: 'pcm',
      },
      adolescente: {
        // TODO: Revisar com Coté
        minMgKg: 0.2,
        maxMgKg: 0.3,
        pesoRef: 'real',
      },
      crianca: {
        minMgKg: 0.2,
        maxMgKg: 0.3,
        pesoRef: 'real',
      },
      lactente: {
        minMgKg: 0.2,
        maxMgKg: 0.3,
        pesoRef: 'real',
      },
      neonato: {
        minMgKg: 0.2,
        maxMgKg: 0.25,
        pesoRef: 'real',
      },
    },

    comentarioClinico:
      'PRIMEIRA ESCOLHA no paciente INSTÁVEL/COMPENSADO. ' +
      'Preserva a estabilidade hemodinâmica melhor que os demais hipnóticos. ' +
      'Pode causar supressão adrenocortical transitória (dose única: clinicamente relevante apenas em sepse grave). ' +
      'Em choque grave: reduzir dose em 50%.',

    referencia: "Miller's Anesthesia, 9ª ed., Cap. 26 — Intravenous Anesthetics",
  },

  // -----------------------------------------------------------

  ketamina: {
    nome: 'Ketamina',
    categoria: 'hipnotico',
    unidade: 'mg',

    // Ketamina 50 mg/mL (apresentação mais comum no Brasil)
    concentracaoMgMl: 50,

    doses: {
      adulto: {
        minMgKg: 1.0,
        maxMgKg: 2.0,
        pesoRef: 'pcm',
      },
      idoso: {
        minMgKg: 1.0,   // Mesmo range, mas iniciar pelo mínimo
        maxMgKg: 1.5,
        pesoRef: 'pcm',
      },
      adolescente: {
        // TODO: Revisar com Coté
        minMgKg: 1.5,
        maxMgKg: 2.0,
        pesoRef: 'real',
      },
      crianca: {
        // TODO: Revisar com Coté
        minMgKg: 1.5,
        maxMgKg: 2.0,
        pesoRef: 'real',
      },
      lactente: {
        minMgKg: 1.5,
        maxMgKg: 2.0,
        pesoRef: 'real',
      },
      neonato: {
        minMgKg: 1.0,
        maxMgKg: 1.5,
        pesoRef: 'real',
      },
    },

    comentarioClinico:
      'ALTERNATIVA ao Etomidato no paciente instável. ' +
      'Estimula o sistema simpático → tende a MANTER ou ELEVAR PA e FC. ' +
      'Útil em choque hipovolêmico e pacientes asmáticos (broncodilatador). ' +
      'ATENÇÃO: pode ser prejudicial em cardiopatia isquêmica severa e dissecção de aorta ' +
      '(estimulação simpática aumenta pós-carga). ' +
      'Em choque grave: reduzir dose em 50% (reservas catecolaminérgicas esgotadas).',

    referencia: "Miller's Anesthesia, 9ª ed., Cap. 26 — Intravenous Anesthetics",
  },


  // ===========================================================
  // OPIOIDES
  // ===========================================================

  fentanil: {
    nome: 'Fentanil',
    categoria: 'opioide',
    unidade: 'mcg',             // ATENÇÃO: microgramas, não miligramas!

    // Fentanil 50 mcg/mL (apresentação padrão no Brasil)
    // OBS: concentracaoMgMl aqui representa mcg/mL por convenção do tipo
    concentracaoMgMl: 50,       // = 50 mcg/mL

    doses: {
      adulto: {
        minMgKg: 2.0,   // mcg/kg (o campo chama minMgKg mas é mcg/kg para fentanil)
        maxMgKg: 3.0,
        pesoRef: 'pci', // Usar Peso Corporal Ideal — fentanil é lipofílico
      },
      idoso: {
        minMgKg: 1.0,   // Idosos têm maior sensibilidade aos opioides
        maxMgKg: 2.0,
        pesoRef: 'pci',
      },
      adolescente: {
        // TODO: Revisar com Coté
        minMgKg: 2.0,
        maxMgKg: 3.0,
        pesoRef: 'real',
      },
      crianca: {
        minMgKg: 2.0,
        maxMgKg: 3.0,
        pesoRef: 'real',
      },
      lactente: {
        minMgKg: 2.0,
        maxMgKg: 3.0,
        pesoRef: 'real',
      },
      neonato: {
        minMgKg: 1.0,
        maxMgKg: 2.0,
        pesoRef: 'real',
      },
    },

    comentarioClinico:
      'Opioide de escolha para a indução. Reduz a resposta hemodinâmica à laringoscopia. ' +
      'No paciente INSTÁVEL: omitir ou usar dose mínima (0–1 mcg/kg) ' +
      'para não agravar a hipotensão.',

    referencia: "Miller's Anesthesia, 9ª ed., Cap. 31 — Opioid Agonists and Antagonists",
  },


  // ===========================================================
  // BLOQUEADORES NEUROMUSCULARES (BNM)
  // ===========================================================

  rocuronio: {
    nome: 'Rocurônio',
    categoria: 'bnm',
    unidade: 'mg',

    // Rocurônio 10 mg/mL
    concentracaoMgMl: 10,

    doses: {
      // Dose de intubação PADRÃO (cenário sem aspiração)
      adulto: {
        minMgKg: 0.6,   // Dose padrão para condições de intubação ótimas
        maxMgKg: 0.6,   // Dose única (não é um range)
        pesoRef: 'pcm',
      },
      idoso: {
        minMgKg: 0.6,
        maxMgKg: 0.6,
        pesoRef: 'pcm',
      },
      adolescente: {
        minMgKg: 0.6,
        maxMgKg: 0.6,
        pesoRef: 'real',
      },
      crianca: {
        minMgKg: 0.6,
        maxMgKg: 0.6,
        pesoRef: 'real',
      },
      lactente: {
        minMgKg: 0.6,
        maxMgKg: 0.6,
        pesoRef: 'real',
      },
      neonato: {
        minMgKg: 0.6,
        maxMgKg: 0.6,
        pesoRef: 'real',
      },
    },

    comentarioClinico:
      'BNM não despolarizante. Antídoto disponível: Sugamadex. ' +
      'Na ISR: usar 1,2 mg/kg para condições de intubação equivalentes à succinilcolina em 60 segundos. ' +
      'Na Indução Padrão: usar 0,6 mg/kg.',

    referencia: "Miller's Anesthesia, 9ª ed., Cap. 34 — Neuromuscular Blocking Agents",
  },

  // -----------------------------------------------------------

  succinilcolina: {
    nome: 'Succinilcolina',
    categoria: 'bnm',
    unidade: 'mg',

    // Succinilcolina reconstituída: 1 FA (100 mg) + 10 mL de Água Destilada = 10 mg/mL
    concentracaoMgMl: 10,

    doses: {
      adulto: {
        minMgKg: 1.0,
        maxMgKg: 1.5,
        pesoRef: 'real', // Succinilcolina usa PESO REAL (não o corrigido)
      },
      idoso: {
        minMgKg: 1.0,
        maxMgKg: 1.5,
        pesoRef: 'real',
      },
      adolescente: {
        // TODO: Revisar com Coté — pediátrico pode precisar de doses maiores (até 2 mg/kg)
        minMgKg: 1.0,
        maxMgKg: 2.0,
        pesoRef: 'real',
      },
      crianca: {
        // Pediátrico: até 2 mg/kg (Coté)
        minMgKg: 1.0,
        maxMgKg: 2.0,
        pesoRef: 'real',
      },
      lactente: {
        minMgKg: 1.0,
        maxMgKg: 2.0,
        pesoRef: 'real',
      },
      neonato: {
        minMgKg: 1.0,
        maxMgKg: 1.5,
        pesoRef: 'real',
      },
    },

    comentarioClinico:
      'BNM despolarizante. Início de ação rápido (~60 segundos) e duração curta (~10 min). ' +
      'Ideal na ISR quando se deseja bloqueio rápido e reversão espontânea precoce. ' +
      'CONTRAINDICADA em: hipercalemia, queimaduras extensas, trauma medular/paraplegia, ' +
      'distrofias musculares, paciente acamado crônico, história de hipertermia maligna. ' +
      'Diluição padrão: 1 FA (100 mg) + 10 mL de Água Destilada = 10 mg/mL.',

    referencia: "Miller's Anesthesia, 9ª ed., Cap. 34 — Neuromuscular Blocking Agents",
  },
}


// -------------------------------------------------------------
// DOSES ESPECIAIS DE ROCURÔNIO PARA ISR
// Na Indução em Sequência Rápida, o Rocurônio usa dose maior
// (1,2 mg/kg) para criar condições rápidas equivalentes à Succinilcolina.
// Estas doses sobrescrevem as doses padrão quando o tipo de indução é ISR.
// -------------------------------------------------------------
export const ROCURONIO_ISR: Pick<DefinicaoFarmaco, 'doses'> = {
  doses: {
    adulto:      { minMgKg: 1.2, maxMgKg: 1.2, pesoRef: 'pcm' },
    idoso:       { minMgKg: 1.2, maxMgKg: 1.2, pesoRef: 'pcm' },
    adolescente: { minMgKg: 1.2, maxMgKg: 1.2, pesoRef: 'real' },
    crianca:     { minMgKg: 1.2, maxMgKg: 1.2, pesoRef: 'real' },
    lactente:    { minMgKg: 1.2, maxMgKg: 1.2, pesoRef: 'real' },
    neonato:     { minMgKg: 1.2, maxMgKg: 1.2, pesoRef: 'real' },
  },
}


// -------------------------------------------------------------
// DOSES REDUZIDAS DE FENTANIL NO CENÁRIO INSTÁVEL
// No paciente instável, o fentanil é omitido ou usado
// em dose mínima para não agravar a hipotensão.
// -------------------------------------------------------------
export const FENTANIL_INSTAVEL: Pick<DefinicaoFarmaco, 'doses'> = {
  doses: {
    adulto:      { minMgKg: 0.0, maxMgKg: 1.0, pesoRef: 'pci' },
    idoso:      { minMgKg: 0.0, maxMgKg: 0.5, pesoRef: 'pci' },
    adolescente: { minMgKg: 0.0, maxMgKg: 1.0, pesoRef: 'real' },
    crianca:    { minMgKg: 0.0, maxMgKg: 1.0, pesoRef: 'real' },
    lactente:   { minMgKg: 0.0, maxMgKg: 1.0, pesoRef: 'real' },
    neonato:    { minMgKg: 0.0, maxMgKg: 0.5, pesoRef: 'real' },
  },
}


// -------------------------------------------------------------
// CRITÉRIOS DE BRONCOASPIRAÇÃO
// Exibidos como checklist no formulário.
// Se qualquer item estiver marcado → riscoBroncoaspiracao = true
// -------------------------------------------------------------
export const CRITERIOS_BRONCOASPIRACAO: string[] = [
  'Tempo de jejum < 8 horas ou duvidoso',
  'Abdome agudo inflamatório (ex: apendicite, peritonite)',
  'Abdome agudo obstrutivo (ex: íleo, volvo)',
  'Diabetes Mellitus com risco de gastroparesia',
  'Refluxo gastroesofágico grave e sintomático',
  'Gestação > 20 semanas',
  'Hemorragia digestiva alta',
  'Uso de análogos do GLP-1 (Semaglutida, Tirzepatida, Liraglutida, etc.)',
  'Outro critério (a critério do médico)',
]


// -------------------------------------------------------------
// CRITÉRIOS DE CONTRAINDICAÇÃO À SUCCINILCOLINA
// Exibidos como checklist no formulário.
// Se qualquer item estiver marcado → contraindicacaoSuccinilcolina = true
// → Succinilcolina é ocultada das opções de BNM
// -------------------------------------------------------------
export const CRITERIOS_CONTRAINDICACAO_SUCC: string[] = [
  'Hipercalemia conhecida (K⁺ > 5,5 mEq/L)',
  'Queimaduras extensas (> 10% SCQ)',
  'Trauma medular ou paraplegia (crônica ou > 24h)',
  'Distrofia muscular (qualquer tipo)',
  'Paciente acamado há > 4 semanas (imobilidade prolongada)',
  'História pessoal ou familiar de hipertermia maligna',
]
