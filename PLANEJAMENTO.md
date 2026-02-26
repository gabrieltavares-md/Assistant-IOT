# Planejamento — App de Indução Anestésica para IOT

> **Nome provisório:** IOT Assist
> **Autor:** Médico Anestesiologista e Cirurgião Geral
> **Público-alvo:** Médicos recém-formados em emergência, UTI e anestesiologia
> **Última atualização:** 2026-02-25

---

## 1. Objetivo

App web mobile-first para auxiliar médicos a definir rapidamente a estratégia de indução anestésica para Intubação Orotraqueal (IOT), com doses calculadas por paciente, sem necessidade de decorar doses ou consultar livros.

---

## 2. Escopo do MVP (v1.0)

### 2.1 Inputs do Usuário

| Variável               | Tipo           | Detalhes                                                          |
| ---------------------- | -------------- | ----------------------------------------------------------------- |
| **Sexo**               | Seleção        | Masculino / Feminino (necessário para peso ideal)                 |
| **Peso**               | Número (kg)    | Peso real do paciente                                             |
| **Altura**             | Número (cm)    | Para cálculo de peso ideal/corrigido (sem casas decimais)         |
| **Idade**              | Número + unid. | Valor + unidade (dias/meses/anos) — para pediátricos              |
| **PAM**                | Número (mmHg)  | Pressão arterial média                                            |
| **FC**                 | Número (bpm)   | Frequência cardíaca                                               |
| **Consciência**        | Seleção        | Consciente / Rebaixado                                            |
| **Uso de DVA**         | Seleção        | Sim / Não                                                         |
| **DVA — Concentração** | Seleção/Livre  | Pré-definidas (ex: 4mg/250mL, 8mg/250mL) OU customizada (mg+mL)  |
| **DVA — Vazão**        | Número (mL/h)  | Vazão atual da bomba de infusão                                   |
| **Risco de broncoaspiração** | Checklist | Lista de critérios (ver seção 2.3)                              |
| **Contraindicação à Succinilcolina** | Checklist | Lista de critérios (ver seção 2.4)                    |

> **Cálculo automático de DVA (Noradrenalina):**
> O app converte a vazão (mL/h) em mcg/kg/min usando:
> `dose (mcg/kg/min) = [concentração (mg) × 1000 / volume (mL)] × [vazão (mL/h) / 60] / peso (kg)`
> - DVA dose alta: > 0,5 mcg/kg/min de noradrenalina

### 2.2 Classificação Hemodinâmica (automática)

O app classifica automaticamente o paciente com base nos parâmetros inseridos:

- **Estável:** PAM > 65 mmHg **E** FC < 100 bpm **E** Consciente **E** Sem DVA
- **Compensado:** PAM > 65 mmHg **COM** DVA (dose baixa) **OU** Rebaixamento **OU** FC > 100 bpm
- **Instável:** PAM < 65 mmHg com DVA **OU** FC > 140 bpm **OU** DVA em dose alta (> 0,5 mcg/kg/min)

### 2.3 Risco de Broncoaspiração

Pergunta ao usuário: **"Há risco de broncoaspiração?"**

O usuário marca **Sim** se qualquer um dos critérios abaixo for positivo:

- [ ] Tempo de jejum < 8 horas ou duvidoso
- [ ] Abdome agudo inflamatório
- [ ] Abdome agudo obstrutivo
- [ ] Diabetes Mellitus importante (risco de gastroparesia)
- [ ] Refluxo gastroesofágico grave e sintomático
- [ ] Gestação > 20 semanas
- [ ] Hemorragia digestiva alta
- [ ] Uso de análogos do GLP-1 (Tirzepatida, Semaglutida, Liraglutida, etc.)
- [ ] Outros (campo livre)

> **Impacto no algoritmo:** Se risco de broncoaspiração = Sim → Indução em Sequência Rápida (ISR)

### 2.4 Checagem de Segurança — Contraindicações à Succinilcolina

Pergunta ao usuário: **"O paciente apresenta alguma contraindicação à Succinilcolina?"**

- [ ] Hipercalemia (K+ > 5.5)
- [ ] Histórico de queimaduras extensas
- [ ] Passado de trauma medular / paraplegia
- [ ] Distrofias musculares
- [ ] Paciente acamado
- [ ] História de hipertermia maligna

> **Impacto no algoritmo:** Se qualquer item = Sim → Succinilcolina é **ocultada** das opções. Somente Rocurônio é exibido como BNM.

### 2.5 Tipo de Indução (automático)

O app define o tipo de indução com base nas variáveis:

| Hemodinâmica              | Broncoaspiração | Tipo de Indução                  |
| ------------------------- | --------------- | -------------------------------- |
| **Estável**               | Não             | Indução Padrão                   |
| **Estável**               | Sim             | Indução em Sequência Rápida (ISR)|
| **Compensado**            | Não ou Sim      | Indução em Sequência Rápida (ISR)|
| **Instável**              | Não ou Sim      | Indução em Sequência Rápida (ISR)|

> **Regra:** Se (Instável OU Compensado) **E/OU** (Risco de Aspiração = Sim) → ISR. Caso contrário → Indução Padrão.

### 2.6 Faixas Etárias

| Faixa              | Critério       | Observação                                   |
| ------------------- | -------------- | -------------------------------------------- |
| **Neonato**         | 0–28 dias      | Doses específicas, maior sensibilidade       |
| **Lactente**        | 1 mês–2 anos   | Doses por kg, metabolismo imaturo            |
| **Criança**         | 2–12 anos      | Doses por kg, maior metabolismo hepático     |
| **Adolescente**     | 12–18 anos     | Transição para doses adultas                 |
| **Adulto**          | 18–65 anos     | Doses padrão                                 |
| **Idoso**           | > 65 anos      | Redução de doses (menor reserva fisiológica) |

### 2.7 Fármacos do MVP

| Categoria      | Fármacos                          |
| -------------- | --------------------------------- |
| **Hipnóticos** | Propofol, Etomidato, Ketamina     |
| **Opioide**    | Fentanil                          |
| **BNM**        | Succinilcolina, Rocurônio         |

**Total: 6 fármacos**

#### Apresentações Comerciais (para conversão mg → mL)

| Fármaco          | Concentração          | Observação                          |
| ---------------- | --------------------- | ----------------------------------- |
| Propofol 1%      | 10 mg/mL              |                                     |
| Ketamina         | 50 mg/mL              |                                     |
| Etomidato        | 2 mg/mL               |                                     |
| Fentanil         | 50 mcg/mL             |                                     |
| Rocurônio        | 10 mg/mL              |                                     |
| Succinilcolina   | 10 mg/mL              | 1 FA 100mg + AD 10mL (reconstituído)|

### 2.8 Output do App

- **Título:** "Indução Padrão" ou "Indução em Sequência Rápida" + faixa etária
- **2-3 opções de indução ranqueadas** por adequação ao perfil hemodinâmico e faixa etária
- **Doses calculadas** para cada droga:
  - Em **miligramas (mg)** ou **microgramas (mcg)**
  - Em **mililitros (mL)** — para aplicação prática direta
- **Comentário clínico** para cada medicação
- **Alertas de segurança** (contraindicação à succinilcolina, redução de dose em choque)
- **Referências bibliográficas** das doses
- **Disclaimer médico-legal** na abertura do app

### 2.9 Peso Corrigido

- Tabela baseada na literatura definindo qual peso usar (real / ideal / corrigido) para cada fármaco
- **Status:** Será montada com base na literatura aberta + revisão/complementação com Miller e Coté
- Fórmula de peso ideal — PCI (Devine):
  - Homens: 50 + 0,91 × (altura em cm − 152,4)
  - Mulheres: 45,5 + 0,91 × (altura em cm − 152,4)
- Peso corrigido — PCM: PCI + 0,4 × (Peso real − PCI)
- Em pediátricos: usar peso real (sem correção por peso ideal)

---

## 3. Algoritmo de Decisão — Cenários e Doses

### CENÁRIO 1 — Estável + SEM Risco de Aspiração → Indução Padrão

| Grupo     | Fármaco     | Dose Adulto                | Dose Idoso                 | Peso de Ref. |
| --------- | ----------- | -------------------------- | -------------------------- | ------------ |
| Hipnótico | Propofol    | 1,5–2,5 mg/kg             | 1–1,5 mg/kg               | PCM          |
| Opioide   | Fentanil    | 2–3 mcg/kg                | 1–2 mcg/kg                | PCI          |
| BNM       | Rocurônio   | 0,6 mg/kg                 | 0,6 mg/kg                 | PCM          |

### CENÁRIO 2 — Estável + COM Risco de Aspiração → ISR

| Grupo     | Fármaco        | Dose Adulto                | Dose Idoso                 | Peso de Ref. |
| --------- | -------------- | -------------------------- | -------------------------- | ------------ |
| Hipnótico | Propofol       | 1,5–2,5 mg/kg             | 1–1,5 mg/kg               | PCM          |
| Opioide   | Fentanil       | 2–3 mcg/kg                | 1–2 mcg/kg                | PCI          |
| BNM       | **Opção A:** Rocurônio | 1,2 mg/kg           | 1,2 mg/kg                 | PCM          |
| BNM       | **Opção B:** Succinilcolina | 1–1,5 mg/kg      | 1–1,5 mg/kg               | Peso Real    |

> **Condicional:** Se contraindicação à Succinilcolina = Sim → exibir apenas Rocurônio.

### CENÁRIO 3 — Compensado ou Instável → ISR

| Grupo     | Fármaco        | Dose Adulto                | Dose Idoso                 | Peso de Ref. |
| --------- | -------------- | -------------------------- | -------------------------- | ------------ |
| Hipnótico | **Opção A:** Etomidato | 0,2–0,3 mg/kg       | 0,2 mg/kg                 | PCM          |
| Hipnótico | **Opção B:** Ketamina  | 1–2 mg/kg           | 1–2 mg/kg                 | PCM          |
| Opioide   | Fentanil       | 0–1 mcg/kg (reduzida/omitir) | 0–1 mcg/kg              | PCI          |
| BNM       | **Opção A:** Rocurônio | 1,2 mg/kg           | 1,2 mg/kg                 | PCM          |
| BNM       | **Opção B:** Succinilcolina | 1–1,5 mg/kg      | 1–1,5 mg/kg               | Peso Real    |

> **Pergunta adicional no Cenário 3:** "O paciente apresenta choque/hipotensão grave?"
> - Se **Sim** → reduzir dose do hipnótico em **50%**
>
> **Condicional:** Se contraindicação à Succinilcolina = Sim → exibir apenas Rocurônio.

### Doses Pediátricas

> **Status:** Pendente de definição com base no Coté. Serão adicionadas por subfaixa:
> Neonato (0-28d) / Lactente (1m-2a) / Criança (2-12a) / Adolescente (12-18a)

---

## 4. Estratégia de Referências Bibliográficas

### Abordagem Híbrida

1. **Base inicial:** Tabela de doses montada a partir de literatura aberta (UpToDate, guidelines, consensos)
2. **Complementação:** Autor revisa e ajusta com base no **Miller's Anesthesia** e **Coté's A Practice of Anesthesia for Infants and Children**
3. **Validação:** Todas as doses são validadas clinicamente pelo autor antes de ir para produção

### Fontes Principais
- Miller's Anesthesia (referência adulto/geral)
- Coté's A Practice of Anesthesia for Infants and Children (referência pediátrica)
- UpToDate / Guidelines complementares

---

## 5. Sistema de Acesso (Freemium)

### Modelo de Acesso

| Nível          | Requisito       | Funcionalidades                                                    |
| -------------- | --------------- | ------------------------------------------------------------------ |
| **Visitante**  | Sem login       | Calculador completo com limite de **3 cálculos/dia**               |
| **Logado**     | Login com Google | Uso ilimitado + histórico de cálculos + preferências salvas        |

### Detalhes Técnicos
- **Provedor de login:** Google (via Supabase Auth)
- **Sem verificação profissional** (qualquer pessoa com Google pode criar conta)
- Controle de uso para visitantes: limite por IP ou cookie (3 cálculos/dia)
- **Métricas coletadas:** número de usuários, frequência de uso, fármacos mais consultados

### Funcionalidades por Nível

| Funcionalidade              | Visitante | Logado |
| --------------------------- | --------- | ------ |
| Calculador de doses         | 3x/dia    | Ilimitado |
| Histórico de cálculos       | Não       | Sim    |
| Preferências salvas         | Não       | Sim    |
| Disclaimer + referências    | Sim       | Sim    |

---

## 6. Stack Tecnológica

| Item             | Tecnologia                                |
| ---------------- | ----------------------------------------- |
| **Framework**    | Next.js (React)                           |
| **Estilo**       | Tailwind CSS                              |
| **Linguagem**    | TypeScript                                |
| **Backend/BaaS** | Supabase (Auth + Database + Storage)      |
| **Autenticação** | Supabase Auth (Google Provider)           |
| **Banco de dados** | Supabase Database (PostgreSQL)          |
| **Design**       | Mobile-first, responsivo                  |
| **Deploy**       | Vercel (plano gratuito) + Supabase Free   |

---

## 7. Plano de Desenvolvimento

| Etapa | Descrição                                                                    | Status   |
| ----- | ---------------------------------------------------------------------------- | -------- |
| 1     | Setup do projeto (Next.js + Tailwind + Supabase + estrutura de pastas)       | Pendente |
| 2     | Autenticação — Supabase Auth com Google + controle de acesso freemium        | Pendente |
| 3     | Modelagem de dados — tipos TS para fármacos, faixas, cenários, checagens     | Pendente |
| 4     | Tabela de fármacos — doses por cenário, faixa etária, peso, concentrações    | Pendente |
| 5     | Motor de cálculo — classificação hemodinâmica + DVA + broncoaspiração + ISR  | Pendente |
| 6     | Tela de input — formulário completo (DVA, broncoaspiração, contraindicações) | Pendente |
| 7     | Tela de resultado — doses em mg e mL, alertas, comentários, referências      | Pendente |
| 8     | Banco de dados — histórico de cálculos + preferências do usuário             | Pendente |
| 9     | Disclaimer médico-legal + referências bibliográficas                         | Pendente |
| 10    | Responsividade + testes em diferentes tamanhos de tela                       | Pendente |
| 11    | Deploy na Vercel                                                             | Pendente |

---

## 8. Versões Futuras (pós-MVP)

### v1.1 — Adjuvantes e Resgate
- Adjuvantes na sequência de indução: Lidocaína IV, Midazolam
- Drogas de resgate/preparo: Efedrina, Fenilefrina, Metaraminol, Atropina
- Mais DVAs no cálculo (adrenalina, vasopressina, dobutamina)
- Cautela com Ketamina: alerta para doença coronariana, aneurisma cerebral, aneurisma/dissecção de aorta

### v1.2 — Expansão
- Mais fármacos conforme demanda
- Sugestões de diluição de medicações
- Modo offline (PWA)
- Exportar PDF / salvar em prontuário
- Feedback da comunidade médica

---

## 9. Requisitos Não-Funcionais

- **Performance:** Tempo de carregamento < 2s em 3G
- **Acessibilidade:** Contraste adequado, fontes legíveis em telas pequenas
- **Segurança:** Nenhum dado de paciente é armazenado (cálculo 100% client-side)
- **Legal:** Disclaimer obrigatório antes do primeiro uso

---

## 10. Decisões em Aberto

- [ ] Nome definitivo do app
- [ ] Revisão da tabela de peso corrigido por fármaco (autor precisa validar)
- [ ] Definição de doses pediátricas por subfaixa com base no Coté
- [ ] Definição de concentrações pré-definidas de noradrenalina para atalho no formulário
- [x] ~~Escolha do banco de dados~~ → **Supabase (Auth + Database)**
- [ ] Definição do limite de cálculos/dia para visitantes (sugestão: 3)
- [ ] Critérios de "choque/hipotensão grave" para redução de 50% da dose no Cenário 3

---

## 11. Referências Bibliográficas

> Serão adicionadas durante a Etapa 4, com base em:
> - Miller RD. Miller's Anesthesia. Elsevier.
> - Coté CJ, Lerman J, Anderson BJ. A Practice of Anesthesia for Infants and Children. Elsevier.
> - UpToDate — tópicos de farmacologia anestésica.

---

*Documento vivo — será atualizado conforme o desenvolvimento avança.*
