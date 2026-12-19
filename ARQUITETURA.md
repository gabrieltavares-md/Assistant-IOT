# Arquitetura do Projeto — IOT Assist

> **Mapa de navegação do código-fonte** para facilitar a localização de erros e pontos de melhoria durante o período de teste.

---

## Visão Geral

O **IOT Assist** é um app web para auxiliar médicos no cálculo de protocolos de indução anestésica para intubação orotraqueal (IOT). O usuário preenche dados clínicos do paciente e recebe opções de medicamentos com doses calculadas automaticamente.

**Stack tecnológica:**

| Camada | Tecnologia | Versão |
|---|---|---|
| Framework | Next.js (App Router) | 16.1.6 |
| UI | React + Tailwind CSS v4 | React 19.2.3 |
| Linguagem | TypeScript (strict) | 5.x |
| Backend / Auth / DB | Supabase (Auth + PostgreSQL) | supabase-js 2.97 |
| Deploy | Vercel | — |

---

## Árvore de Arquivos

```
Projeto/
├── .env.local                          # Variáveis de ambiente (Supabase keys)
├── package.json                        # Dependências e scripts
├── next.config.ts                      # Configuração do Next.js (vazio por ora)
├── tsconfig.json                       # Configuração do TypeScript
├── postcss.config.mjs                  # PostCSS para Tailwind v4
│
├── supabase/
│   └── migrations/
│       └── 001_calculos.sql            # Schema da tabela de histórico
│
├── public/                             # Assets estáticos (ícones SVG padrão)
│
└── src/
    ├── types/
    │   └── index.ts                    # TODOS os tipos TypeScript do projeto
    │
    ├── lib/
    │   ├── supabase/
    │   │   ├── client.ts               # Cliente Supabase (navegador)
    │   │   └── server.ts               # Cliente Supabase (servidor/API)
    │   │
    │   ├── drugs/
    │   │   └── database.ts             # Banco de dados de fármacos (doses)
    │   │
    │   └── calculator/
    │       ├── index.ts                # Orquestrador principal do algoritmo
    │       ├── weights.ts              # Cálculo de PCI e PCM
    │       ├── dva.ts                  # Cálculo de dose de noradrenalina
    │       ├── hemodynamics.ts         # Classificação hemodinâmica
    │       ├── induction.ts            # Tipo de indução, cenário e faixa etária
    │       └── doses.ts               # Cálculo de doses e montagem de opções
    │
    ├── components/
    │   ├── Header.tsx                  # Cabeçalho com login/logout Google
    │   ├── Disclaimer.tsx              # Modal de aviso médico-legal
    │   └── ui/
    │       ├── Button.tsx              # Botão reutilizável com variantes
    │       └── Card.tsx                # Cartão visual reutilizável
    │
    └── app/
        ├── layout.tsx                  # Layout raiz (HTML, Header, Disclaimer, Footer)
        ├── globals.css                 # Variáveis CSS e tema visual
        ├── page.tsx                    # Landing page (rota /)
        ├── error.tsx                   # Error boundary (erros de página)
        ├── global-error.tsx            # Error boundary global (erros no layout)
        │
        ├── calculadora/
        │   └── page.tsx               # Formulário de entrada de dados
        │
        ├── resultado/
        │   └── page.tsx               # Tela de resultado com doses
        │
        ├── historico/
        │   └── page.tsx               # Lista de cálculos salvos
        │
        ├── auth/
        │   └── callback/
        │       └── route.ts           # Callback OAuth do Google
        │
        └── api/
            └── calculos/
                └── consumir/
                    └── route.ts       # API de controle freemium (cookie)
```

---

## Fluxo de Dados do Usuário

```
┌─────────────┐     ┌──────────────────┐     ┌────────────────┐
│  Landing     │────▶│  Calculadora     │────▶│  Resultado     │
│  /           │     │  /calculadora    │     │  /resultado    │
│              │     │                  │     │                │
│  "Calcular   │     │  1. Preenche     │     │  1. Lê do      │
│   agora →"   │     │     formulário   │     │     session    │
│              │     │  2. calcularIn-  │     │     Storage    │
└─────────────┘     │     ducao()      │     │  2. Exibe      │
                    │  3. Valida cota  │     │     doses      │
                    │     freemium     │     │  3. Salva no   │
                    │  4. sessionStor- │     │     Supabase   │
                    │     age.set()    │     │     (se logado) │
                    │  5. router.push  │     │                │
                    │     (/resultado) │     └────────────────┘
                    └──────────────────┘              │
                                                      ▼
                                              ┌────────────────┐
                                              │  Histórico     │
                                              │  /historico    │
                                              │                │
                                              │  Lê do Supa-   │
                                              │  base e lista  │
                                              │  cálculos      │
                                              └────────────────┘
```

**Transferência de dados entre páginas:** via `sessionStorage` (chave `iot_resultado`). Os dados do paciente **nunca** passam pela URL.

---

## Detalhamento por Camada

### 1. Tipos (`src/types/index.ts`)

Arquivo central com **todos** os tipos TypeScript do projeto. É a "fonte de verdade" das interfaces.

| Tipo / Interface | Descrição | Onde é usado |
|---|---|---|
| `Sexo`, `UnidadeIdade`, `FaixaEtaria` | Tipos literais básicos | Formulário, calculator |
| `StatusHemodinamico` | `'estavel' \| 'compensado' \| 'instavel'` | hemodynamics.ts → resultado |
| `TipoInducao` | `'padrao' \| 'isr'` | induction.ts → resultado |
| `Cenario` | `1 \| 2 \| 3` | induction.ts → doses.ts |
| `DadosPaciente` | Tudo que o formulário coleta | calculadora → calculator |
| `Pesos` | `pesoReal`, `pci`, `pcm` | weights.ts → doses.ts |
| `DoseFarmaco` | Dose calculada de um fármaco | doses.ts → resultado |
| `OpcaoInducao` | Combinação hipnótico + opioide + BNM | doses.ts → resultado |
| `ResultadoCalculo` | Resultado completo (o que o resultado exibe) | calculator → sessionStorage → resultado |
| `RegistroHistorico` | Linha da tabela `calculos` no Supabase | historico → Supabase |
| `DefinicaoFarmaco`, `DosePorFaixa` | Estrutura do banco de fármacos | database.ts |

**Quando editar:** se precisar adicionar um campo ao formulário, um novo tipo de dado ou mudar a estrutura do resultado.

---

### 2. Banco de Fármacos (`src/lib/drugs/database.ts`)

Este é o arquivo **mais crítico clinicamente**. Contém todas as doses de todos os medicamentos usados pelo algoritmo.

**Estrutura:**

| Exportação | O que contém |
|---|---|
| `FARMACOS` | Objeto com 6 fármacos: `propofol`, `etomidato`, `ketamina`, `fentanil`, `rocuronio`, `succinilcolina` |
| `ROCURONIO_ISR` | Doses alternativas do Rocurônio para ISR (1,2 mg/kg) |
| `FENTANIL_INSTAVEL` | Doses reduzidas do Fentanil para cenário instável (0–1 mcg/kg) |
| `CRITERIOS_BRONCOASPIRACAO` | Lista de critérios exibidos como checklist no formulário |
| `CRITERIOS_CONTRAINDICACAO_SUCC` | Lista de contraindicações à Succinilcolina |

**Para cada fármaco (`DefinicaoFarmaco`):**

```
nome, categoria, unidade, concentracaoMgMl
doses: { adulto, idoso, adolescente, crianca, lactente, neonato }
  └── { minMgKg, maxMgKg, pesoRef }
comentarioClinico, referencia
```

**Quando editar:**
- Corrigir uma dose → altere `minMgKg` / `maxMgKg` na faixa etária correspondente
- Mudar qual peso usar → altere `pesoRef` (`'real'`, `'pci'`, `'pcm'`)
- Adicionar um novo fármaco → adicione uma nova entrada em `FARMACOS`
- Corrigir concentração da apresentação → altere `concentracaoMgMl`
- Editar critérios de broncoaspiração ou contraindicação → edite os arrays `CRITERIOS_*`
- Alterar textos exibidos ao usuário → edite `comentarioClinico` e `referencia`

---

### 3. Motor de Cálculo (`src/lib/calculator/`)

O algoritmo é dividido em módulos independentes, orquestrados por `index.ts`.

#### 3.1. Orquestrador — `index.ts`

Função principal: **`calcularInducao(dados: DadosPaciente): ResultadoCalculo`**

Executa 9 etapas sequenciais:

```
Etapa 1 → calcularPesos()            (weights.ts)
Etapa 2 → calcularDoseDVA()          (dva.ts)
Etapa 3 → classificarHemodinamica()  (hemodynamics.ts)
Etapa 4 → definirFaixaEtaria()       (induction.ts)
Etapa 5 → definirTipoInducao()       (induction.ts)
Etapa 6 → definirCenario()           (induction.ts)
Etapa 7 → montarOpcoesInducao()      (doses.ts)
Etapa 8 → Gerar alertas de segurança (inline)
Etapa 9 → Retornar ResultadoCalculo
```

**Quando editar:** se quiser mudar a ordem das etapas, adicionar novas verificações de segurança nos alertas, ou alterar o fluxo geral do algoritmo.

#### 3.2. Pesos — `weights.ts`

| Função | Fórmula | Retorno |
|---|---|---|
| `calcularPCI(altura, sexo)` | Devine: base + 0,91 × (altura − 152,4) | PCI em kg (mín. 30) |
| `calcularPCM(pesoReal, pci)` | PCI + 0,4 × (pesoReal − PCI) | PCM em kg |
| `calcularPesos(dados)` | Combina as duas acima | `{ pesoReal, pci, pcm }` |

**Quando editar:** se a fórmula de Devine estiver errada ou quiser mudar o peso mínimo de segurança (30 kg).

#### 3.3. DVA (Droga Vasoativa) — `dva.ts`

| Função | O que faz |
|---|---|
| `calcularDoseDVA(mg, ml, vazao, peso)` | Converte vazão (mL/h) → dose (mcg/kg/min) |
| `isDVADoseAlta(dose)` | Retorna `true` se dose > 0,5 mcg/kg/min |

**Quando editar:** se o limiar de dose alta (`LIMIAR_DVA_ALTA = 0.5`) precisar ser ajustado.

#### 3.4. Hemodinâmica — `hemodynamics.ts`

Classifica o paciente como `estavel`, `compensado` ou `instavel`.

**Critérios (avaliados do mais grave para o menos grave):**

| Status | Critérios (qualquer um verdadeiro) |
|---|---|
| **Instável** | PAM < 65 com DVA, OU FC ≥ 140, OU DVA dose alta |
| **Compensado** | PAM ≥ 65 com DVA, OU rebaixamento, OU FC ≥ 100 |
| **Estável** | Nenhum critério acima |

**Quando editar:** para ajustar os limiares clínicos (`PAM_MINIMA = 65`, `FC_ELEVADA = 100`, `FC_CRITICA = 140`).

#### 3.5. Tipo de Indução e Cenário — `induction.ts`

| Função | Retorno | Lógica |
|---|---|---|
| `definirTipoInducao()` | `'padrao'` ou `'isr'` | ISR se instável/compensado/aspiração; senão padrão |
| `definirCenario()` | `1`, `2` ou `3` | 3 se instável/compensado; 2 se estável+aspiração; 1 senão |
| `definirFaixaEtaria()` | `FaixaEtaria` | Converte idade para faixa (neonato→idoso) |
| `calcularIdadeEmAnos()` | número decimal | Converte dias/meses para anos |

**Quando editar:** para mudar os limites de faixa etária ou a lógica de quando aplicar ISR.

#### 3.6. Cálculo de Doses — `doses.ts`

O arquivo mais complexo do motor de cálculo.

| Função | O que faz |
|---|---|
| `calcularDoseFarmaco(chave, pesos, faixaEtaria, choque, override?)` | Calcula dose de UM fármaco: mg total, mL, dose/kg |
| `montarOpcoesInducao(cenario, pesos, faixa, CI_succ, choque)` | Monta TODAS as combinações por cenário |

**Lógica de `calcularDoseFarmaco`:**
1. Busca o fármaco no banco → pega dose da faixa etária
2. Seleciona o peso correto (real/PCI/PCM)
3. Multiplica: dose/kg × peso = dose total
4. Se choque profundo: reduz 50%
5. Converte para mL: dose ÷ concentração
6. Retorna `DoseFarmaco` completo

**Lógica de `montarOpcoesInducao` por cenário:**

| Cenário | Opções geradas |
|---|---|
| **1** (estável, sem aspiração) | 1 opção: Propofol + Fentanil + Rocurônio (0,6 mg/kg) |
| **2** (estável, com aspiração) | Opção A: Propofol + Fentanil + Rocurônio ISR (1,2 mg/kg) |
| | Opção B*: Propofol + Fentanil + Succinilcolina |
| **3** (compensado/instável) | Opção A: Etomidato + Fentanil reduzido + Rocurônio ISR |
| | Opção B: Ketamina + Fentanil reduzido + Rocurônio ISR |
| | Opções C e D*: mesmas com Succinilcolina |

\* Succinilcolina omitida se `contraindicacaoSuccinilcolina = true`

**Quando editar:**
- Para alterar quais combinações de fármacos cada cenário oferece
- Para adicionar um novo fármaco como opção
- Para mudar a lógica de redução de dose no choque

---

### 4. Interface — Páginas (`src/app/`)

#### 4.1. Layout Raiz — `layout.tsx`

Envolve todas as páginas com:
- `<Disclaimer />` — modal médico-legal (primeira visita)
- `<Header />` — cabeçalho com logo e login
- `<main>` — área de conteúdo da página
- `<footer>` — aviso legal

**Quando editar:** para mudar estrutura comum a todas as páginas (fontes, meta tags, footer).

#### 4.2. Landing Page — `page.tsx` (rota `/`)

Página estática de apresentação com:
- Hero com logo e CTA "Calcular agora"
- Cards de funcionalidades
- Aviso legal

**Quando editar:** para mudar textos de marketing, adicionar informações ou mudar o CTA.

#### 4.3. Calculadora — `calculadora/page.tsx` (rota `/calculadora`)

Formulário de entrada com 5 seções:

| Seção | Campos | Estado React |
|---|---|---|
| ① Dados do Paciente | Sexo, Peso, Altura, Idade | `sexo`, `pesoReal`, `altura`, `idadeValor`, `idadeUnidade` |
| ② Status Hemodinâmico | PAM, FC, Consciência, DVA | `pam`, `fc`, `consciente`, `usaDVA`, `dvaMg/Ml/Vazao` |
| ③ Broncoaspiração | Checklist de critérios | `criteriosBronco` (Set) → `riscoBronco` (derivado) |
| ④ Succinilcolina | Checklist de contraindicações | `criteriosSucc` (Set) → `contraindicacaoSucc` (derivado) |
| ⑤ Choque Grave | Sim/Não | `choqueProfundo` |

**Fluxo do submit (`handleSubmit`):**
1. Valida campos obrigatórios
2. Valida DVA se em uso
3. Verifica limite freemium (client-side)
4. Executa `calcularInducao(dados)`
5. Valida limite freemium (server-side via API)
6. Salva resultado no `sessionStorage`
7. Navega para `/resultado`

**Features adicionais:**
- Preview em tempo real da dose de DVA (mcg/kg/min)
- Concentrações de Noradrenalina pré-definidas OU customizadas
- Banners de status derivados automaticamente (bronco e succ)

**Quando editar:**
- Para mudar a UI do formulário (campos, ordem, labels)
- Para adicionar validações
- Para mudar o limite de cálculos gratuitos (`LIMITE_CALCULOS_GRATUITOS = 3`)
- Para adicionar/remover concentrações pré-definidas de Nora

#### 4.4. Resultado — `resultado/page.tsx` (rota `/resultado`)

Exibe o protocolo completo de indução calculado.

**Estrutura da tela:**
1. Banner com tipo de indução (Padrão ou ISR) + cenário + faixa etária
2. Badges de status hemodinâmico + pesos calculados
3. Alertas de segurança (se houver)
4. Cards de opções de indução (ranqueadas, a melhor em destaque)
5. Para cada fármaco: dose em mg/mcg, dose em mL, dose/kg, peso usado, comentário clínico
6. Referências bibliográficas
7. Botões: "Novo cálculo" e "Imprimir"

**Subcomponentes internos:**
- `OpcaoCard` — renderiza uma combinação completa (hipnótico + opioide + BNM)
- `LinhaFarmaco` — renderiza a dose de um único fármaco

**Salvamento automático:** se o usuário estiver logado, salva no Supabase ao carregar a página.

**Quando editar:**
- Para mudar o layout da exibição de doses
- Para adicionar informações ao resultado (ex: via aérea, equipamentos)
- Para mudar como as doses são formatadas

#### 4.5. Histórico — `historico/page.tsx` (rota `/historico`)

Lista os últimos 50 cálculos do usuário logado (do Supabase).

**Estados possíveis:**
- Carregando → spinner
- Sem login → mensagem pedindo login
- Sem cálculos → mensagem de vazio
- Com cálculos → lista de cards com resumo

**Quando editar:** para mudar o layout da lista, adicionar filtros, ou mudar o limite de registros.

#### 4.6. Error Boundaries — `error.tsx` e `global-error.tsx`

- `error.tsx` — captura erros em páginas (dentro do layout)
- `global-error.tsx` — captura erros no layout raiz (renderiza HTML próprio)

**Quando editar:** para mudar as mensagens de erro ou adicionar relatório de erros.

---

### 5. Componentes Compartilhados (`src/components/`)

#### 5.1. Header — `Header.tsx`

| Responsabilidade | Detalhe |
|---|---|
| Logo | Link para `/` |
| Estado de auth | Verifica sessão Supabase + listener de mudanças |
| Login | `signInWithOAuth({ provider: 'google' })` |
| Logout | `signOut()` + redirect para `/` |
| UI logado | Avatar + nome + link "Histórico" + botão "Sair" |
| UI deslogado | Botão "Entrar com Google" |

**Quando editar:** para mudar o cabeçalho, adicionar navegação, ou alterar o fluxo de login.

#### 5.2. Disclaimer — `Disclaimer.tsx`

Modal que aparece na primeira visita. Após aceite, salva no `localStorage` (chave `iot_assist_disclaimer_aceito`).

**Quando editar:** para mudar o texto do aviso legal ou a mecânica de exibição.

#### 5.3. UI Components — `Button.tsx` e `Card.tsx`

| Componente | Props principais | Variantes |
|---|---|---|
| `Button` | `variante`, `tamanho`, `carregando` | primario, secundario, perigo |
| `Card` | `variante` | default, danger, warning, success |

**Quando editar:** para mudar estilos visuais globais dos botões e cartões.

---

### 6. Backend / API

#### 6.1. Controle Freemium — `api/calculos/consumir/route.ts`

| Cenário | Comportamento |
|---|---|
| Usuário logado | Sempre `{ permitido: true }` |
| Visitante com < 3 usos | `{ permitido: true, restantes: N }` + incrementa cookie |
| Visitante com ≥ 3 usos | `{ permitido: false }` com status 429 |

**Mecanismo:** cookie HttpOnly `iot_freemium` com formato `YYYY-MM-DD:count`. Expira em 24h.

**Quando editar:** para mudar o limite gratuito (`LIMITE_VISITANTE = 3`), o nome do cookie, ou adicionar lógica de planos.

#### 6.2. Auth Callback — `auth/callback/route.ts`

Rota chamada pelo Google após login OAuth. Troca o código temporário por uma sessão Supabase.

**Fluxo:** Google → `/auth/callback?code=xxx` → `exchangeCodeForSession(code)` → redirect `/calculadora`

**Quando editar:** para mudar o destino pós-login ou tratar erros de forma diferente.

#### 6.3. Supabase Client — `lib/supabase/`

| Arquivo | Contexto | Uso |
|---|---|---|
| `client.ts` | Navegador (`'use client'`) | Login, logout, leitura de dados em componentes |
| `server.ts` | Servidor (API routes, Server Components) | Verificação de auth em API, leitura server-side |

**Quando editar:** se mudar a configuração do Supabase ou precisar de middleware.

---

### 7. Banco de Dados (Supabase)

#### Tabela `calculos`

| Coluna | Tipo | Descrição |
|---|---|---|
| `id` | UUID (PK) | Auto-gerado |
| `user_id` | UUID (FK → auth.users) | Usuário dono do cálculo |
| `dados_paciente` | JSONB | Snapshot dos dados de entrada |
| `resultado` | JSONB | Resultado completo do cálculo |
| `criado_em` | TIMESTAMPTZ | Timestamp de criação |

**RLS (Row Level Security):**
- SELECT: apenas registros do próprio `user_id`
- INSERT: apenas com próprio `user_id`
- DELETE: apenas do próprio `user_id`

**Migration:** `supabase/migrations/001_calculos.sql`

---

### 8. Estilos (`globals.css`)

Paleta de cores definida via CSS Variables:

| Variável | Cor | Uso |
|---|---|---|
| `--background` | `#f8fafc` | Fundo da página |
| `--foreground` | `#0f172a` | Texto principal |
| `--primary` | `#1e40af` | Azul médico (botões, header) |
| `--success` | `#16a34a` | Verde (estável) |
| `--warning` | `#d97706` | Âmbar (compensado) |
| `--danger` | `#dc2626` | Vermelho (instável/alertas) |

**Quando editar:** para mudar cores globais, fontes ou estilos base.

---

## Guia Rápido: "Onde editar o quê?"

| Quero... | Editar... |
|---|---|
| Corrigir uma dose de medicamento | `src/lib/drugs/database.ts` → `FARMACOS.nomeDoDrogada.doses.faixaEtaria` |
| Mudar concentração de uma apresentação | `src/lib/drugs/database.ts` → `concentracaoMgMl` |
| Mudar critérios de broncoaspiração | `src/lib/drugs/database.ts` → `CRITERIOS_BRONCOASPIRACAO` |
| Mudar contraindicações da succinilcolina | `src/lib/drugs/database.ts` → `CRITERIOS_CONTRAINDICACAO_SUCC` |
| Mudar textos dos comentários clínicos | `src/lib/drugs/database.ts` → `comentarioClinico` |
| Ajustar fórmula de peso ideal | `src/lib/calculator/weights.ts` |
| Mudar limiar de DVA alta | `src/lib/calculator/dva.ts` → `LIMIAR_DVA_ALTA` |
| Ajustar critérios hemodinâmicos | `src/lib/calculator/hemodynamics.ts` → constantes |
| Mudar faixas etárias | `src/lib/calculator/induction.ts` → `definirFaixaEtaria()` |
| Mudar quais fármacos cada cenário usa | `src/lib/calculator/doses.ts` → `montarOpcoesInducao()` |
| Adicionar uma nova etapa ao algoritmo | `src/lib/calculator/index.ts` → `calcularInducao()` |
| Mudar campos do formulário | `src/app/calculadora/page.tsx` |
| Mudar como o resultado é exibido | `src/app/resultado/page.tsx` |
| Mudar o header (logo, navegação) | `src/components/Header.tsx` |
| Mudar o aviso legal | `src/components/Disclaimer.tsx` |
| Mudar cores/tema visual | `src/app/globals.css` |
| Mudar o limite de cálculos grátis | `src/app/calculadora/page.tsx` (client) + `src/app/api/calculos/consumir/route.ts` (server) |
| Mudar o destino pós-login | `src/app/auth/callback/route.ts` |
| Adicionar um novo tipo/interface | `src/types/index.ts` |
| Alterar schema do banco de dados | `supabase/migrations/` (nova migration) |

---

## Dependências do Algoritmo (Grafo)

```
calcularInducao()  [index.ts]
    │
    ├──▶ calcularPesos()              [weights.ts]
    │       └── calcularPCI(), calcularPCM()
    │
    ├──▶ calcularDoseDVA()            [dva.ts]
    │
    ├──▶ classificarHemodinamica()    [hemodynamics.ts]
    │       └── isDVADoseAlta()       [dva.ts]
    │
    ├──▶ definirFaixaEtaria()         [induction.ts]
    │       └── calcularIdadeEmAnos()
    │
    ├──▶ definirTipoInducao()         [induction.ts]
    │
    ├──▶ definirCenario()             [induction.ts]
    │
    └──▶ montarOpcoesInducao()        [doses.ts]
            ├── calcularDoseFarmaco()  [doses.ts]
            │       └── selecionarPeso()
            └── FARMACOS, ROCURONIO_ISR, FENTANIL_INSTAVEL  [database.ts]
```

---

## Variáveis de Ambiente (`.env.local`)

| Variável | Exposição | Descrição |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Pública (navegador) | URL do projeto Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Pública (navegador) | Chave anônima (protegida por RLS) |

> As variáveis `NEXT_PUBLIC_*` são seguras para expor ao navegador pois o Supabase as protege via Row Level Security.

---

## Notas para o Período de Teste

1. **Doses são a prioridade de revisão** — toda a lógica de doses está em `database.ts` e `doses.ts`. Confira os valores de `minMgKg` / `maxMgKg` para cada faixa etária.

2. **Concentrações de apresentação** — se a conversão mg→mL estiver errada, verifique `concentracaoMgMl` em `database.ts`.

3. **Cenários clínicos** — se o paciente está sendo classificado no cenário errado, verifique `hemodynamics.ts` (status) e depois `induction.ts` (cenário).

4. **Pesos** — se o PCI ou PCM parecerem errados, verifique a fórmula em `weights.ts`.

5. **DVA** — se a dose de noradrenalina parece incorreta, verifique `dva.ts` e os valores de concentração/vazão informados.

6. **Freemium** — o limite é controlado em dois lugares: client-side (`calculadora/page.tsx`) e server-side (`api/calculos/consumir/route.ts`). Ambos devem ser consistentes.
