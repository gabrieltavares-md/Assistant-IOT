# Plano de Testes — IOT Assist

> Sprint de validação clínica e refinamento do MVP.
> Foco: **veracidade das doses**, **corretude do algoritmo** e **qualidade da experiência**.

---

## Como usar este documento

1. Abra o app no navegador (Vercel ou localhost)
2. Para cada caso de teste, preencha o formulário com os dados indicados
3. Compare o resultado do app com os **valores esperados** listados aqui
4. Marque `[x]` se correto ou anote a divergência na coluna de observações
5. Ao final, os itens com divergência viram tarefas do próximo sprint

**Legenda de status:**
- `[ ]` — Não testado
- `[x]` — Aprovado
- `[!]` — Divergência encontrada (anotar detalhes)

---

## PARTE 1 — Validação dos Pesos (PCI e PCM)

> Arquivo: `src/lib/calculator/weights.ts`
> Fórmula PCI (Devine): Homem = 50 + 0,91 × (altura − 152,4) | Mulher = 45,5 + 0,91 × (altura − 152,4)
> Fórmula PCM: PCI + 0,4 × (Peso Real − PCI). Se peso real ≤ PCI, usa o próprio PCI.

### Caso P1 — Homem normoponderal

| Campo | Valor |
|---|---|
| Sexo | Masculino |
| Peso | 70 kg |
| Altura | 170 cm |

**Valores esperados:**

| Peso | Cálculo | Esperado |
|---|---|---|
| PCI | 50 + 0,91 × (170 − 152,4) = 50 + 16,0 | **66,0 kg** |
| PCM | 66,0 + 0,4 × (70 − 66,0) = 66,0 + 1,6 | **67,6 kg** |

- [ ] PCI exibido corretamente?
- [ ] PCM exibido corretamente?
- Observações: ___

### Caso P2 — Homem obeso

| Campo | Valor |
|---|---|
| Sexo | Masculino |
| Peso | 120 kg |
| Altura | 170 cm |

**Valores esperados:**

| Peso | Cálculo | Esperado |
|---|---|---|
| PCI | 50 + 0,91 × 17,6 | **66,0 kg** |
| PCM | 66,0 + 0,4 × (120 − 66,0) = 66,0 + 21,6 | **87,6 kg** |

- [ ] PCI exibido corretamente?
- [ ] PCM exibido corretamente?
- [ ] A diferença entre PCM e peso real é grande — confira se as doses parecem clinicamente razoáveis para um paciente de 120 kg
- Observações: ___

### Caso P3 — Mulher magra

| Campo | Valor |
|---|---|
| Sexo | Feminino |
| Peso | 50 kg |
| Altura | 155 cm |

**Valores esperados:**

| Peso | Cálculo | Esperado |
|---|---|---|
| PCI | 45,5 + 0,91 × (155 − 152,4) = 45,5 + 2,4 | **47,9 kg** |
| PCM | pesoReal (50) > PCI (47,9) → 47,9 + 0,4 × 2,1 = 48,7 | **48,7 kg** |

- [ ] PCI exibido corretamente?
- [ ] PCM exibido corretamente?
- Observações: ___

### Caso P4 — Mulher baixa estatura (PCI mínimo)

| Campo | Valor |
|---|---|
| Sexo | Feminino |
| Peso | 40 kg |
| Altura | 140 cm |

**Valores esperados:**

| Peso | Cálculo | Esperado |
|---|---|---|
| PCI | 45,5 + 0,91 × (140 − 152,4) = 45,5 − 11,3 = 34,2 → max(34,2, 30) | **34,2 kg** |
| PCM | pesoReal (40) > PCI (34,2) → 34,2 + 0,4 × 5,8 = 36,5 | **36,5 kg** |

- [ ] PCI exibido corretamente?
- [ ] PCM exibido corretamente?
- Observações: ___

### Caso P5 — Paciente muito baixo (PCI atinge mínimo de 30)

| Campo | Valor |
|---|---|
| Sexo | Feminino |
| Peso | 35 kg |
| Altura | 130 cm |

**Valores esperados:**

| Peso | Cálculo | Esperado |
|---|---|---|
| PCI | 45,5 + 0,91 × (130 − 152,4) = 45,5 − 20,4 = 25,1 → max(25,1, 30) | **30,0 kg** |
| PCM | pesoReal (35) > PCI (30,0) → 30,0 + 0,4 × 5,0 = 32,0 | **32,0 kg** |

- [ ] O PCI usa o floor de 30 kg?
- [ ] PCM calculado a partir do PCI corrigido?
- Observações: ___

---

## PARTE 2 — Validação da Classificação Hemodinâmica

> Arquivo: `src/lib/calculator/hemodynamics.ts`
> Limiares: PAM_MINIMA = 65 | FC_ELEVADA = 100 | FC_CRITICA = 140 | DVA_ALTA > 0,5 mcg/kg/min

Para todos os casos abaixo, use: Masculino, 70 kg, 170 cm, 45 anos.

### Caso H1 — Paciente estável

| Campo | Valor |
|---|---|
| PAM | 80 mmHg |
| FC | 75 bpm |
| Consciência | Consciente |
| DVA | Sem DVA |

- [ ] Status exibido: **Estável**?
- [ ] Tipo de indução: **Padrão**?
- [ ] Cenário: **1**?
- Observações: ___

### Caso H2 — Taquicardia leve → compensado

| Campo | Valor |
|---|---|
| PAM | 80 mmHg |
| FC | **110** bpm |
| Consciência | Consciente |
| DVA | Sem DVA |

- [ ] Status exibido: **Compensado**? (FC ≥ 100)
- [ ] Tipo de indução: **ISR**?
- [ ] Cenário: **3**?
- Observações: ___

### Caso H3 — Rebaixamento de consciência → compensado

| Campo | Valor |
|---|---|
| PAM | 80 mmHg |
| FC | 75 bpm |
| Consciência | **Rebaixado** |
| DVA | Sem DVA |

- [ ] Status exibido: **Compensado**? (rebaixamento)
- [ ] Tipo de indução: **ISR**?
- [ ] Cenário: **3**?
- Observações: ___

### Caso H4 — DVA em dose baixa, PA mantida → compensado

| Campo | Valor |
|---|---|
| PAM | 75 mmHg |
| FC | 85 bpm |
| Consciência | Consciente |
| DVA | **Em uso**: 4 mg / 250 mL / vazão 10 mL/h |

**Cálculo DVA:** (4×1000/250) × (10/60) / 70 = 16 × 0,167 / 70 = **0,038 mcg/kg/min** (dose baixa)

- [ ] Preview DVA exibido corretamente (~0,038)?
- [ ] Status: **Compensado**? (DVA ativa com PA mantida)
- [ ] Cenário: **3**?
- Observações: ___

### Caso H5 — DVA em dose alta → instável

| Campo | Valor |
|---|---|
| PAM | 75 mmHg |
| FC | 85 bpm |
| Consciência | Consciente |
| DVA | **Em uso**: 16 mg / 250 mL / vazão 40 mL/h |

**Cálculo DVA:** (16×1000/250) × (40/60) / 70 = 64 × 0,667 / 70 = **0,610 mcg/kg/min** (dose alta > 0,5)

- [ ] Preview DVA exibido corretamente (~0,610)?
- [ ] Label "DOSE ALTA" aparece?
- [ ] Status: **Instável**? (DVA dose alta)
- [ ] Cenário: **3**?
- Observações: ___

### Caso H6 — PAM baixa com DVA → instável

| Campo | Valor |
|---|---|
| PAM | **55** mmHg |
| FC | 95 bpm |
| Consciência | Consciente |
| DVA | **Em uso**: 4 mg / 250 mL / vazão 10 mL/h |

**Cálculo DVA:** 0,038 mcg/kg/min (dose baixa, mas PAM < 65 com DVA)

- [ ] Status: **Instável**? (PAM < 65 com DVA)
- [ ] Cenário: **3**?
- Observações: ___

### Caso H7 — FC crítica sem DVA → instável

| Campo | Valor |
|---|---|
| PAM | 80 mmHg |
| FC | **145** bpm |
| Consciência | Consciente |
| DVA | Sem DVA |

- [ ] Status: **Instável**? (FC ≥ 140)
- [ ] Cenário: **3**?
- Observações: ___

### Caso H8 — Limiar exato: FC = 100 → compensado

| Campo | Valor |
|---|---|
| PAM | 80 mmHg |
| FC | **100** bpm |
| Consciência | Consciente |
| DVA | Sem DVA |

- [ ] Status: **Compensado**? (FC ≥ 100, critério usa `>=`)
- Observações: ___

### Caso H9 — Limiar exato: FC = 140 → instável

| Campo | Valor |
|---|---|
| PAM | 80 mmHg |
| FC | **140** bpm |
| Consciência | Consciente |
| DVA | Sem DVA |

- [ ] Status: **Instável**? (FC ≥ 140, critério usa `>=`)
- Observações: ___

---

## PARTE 3 — Validação de Faixas Etárias

> Arquivo: `src/lib/calculator/induction.ts`

Para todos: Masculino, 70 kg, 170 cm, PAM 80, FC 75, consciente, sem DVA, sem bronco, sem CI succ.

| Caso | Idade | Unidade | Faixa esperada | Status |
|---|---|---|---|---|
| E1 | 10 | dias | Neonato | [ ] |
| E2 | 28 | dias | Neonato | [ ] |
| E3 | 29 | dias | Lactente | [ ] |
| E4 | 1 | meses | Lactente | [ ] |
| E5 | 23 | meses | Lactente | [ ] |
| E6 | 2 | anos | Criança (idadeEmAnos = 2, < 12) | [ ] |
| E7 | 11 | anos | Criança | [ ] |
| E8 | 12 | anos | Adolescente | [ ] |
| E9 | 17 | anos | Adolescente | [ ] |
| E10 | 18 | anos | Adulto | [ ] |
| E11 | 45 | anos | Adulto | [ ] |
| E12 | 64 | anos | Adulto | [ ] |
| E13 | 65 | anos | Idoso | [ ] |
| E14 | 80 | anos | Idoso | [ ] |

**Atenção especial ao E6:** 2 anos → `idadeEmAnos = 2` → o código verifica `< 2` para lactente, então 2 anos deve ser **Criança**. Confira se não está classificando como lactente.

**Atenção especial ao E3:** 29 dias → `idadeEmAnos = 29/365 = 0,079`. O código verifica `unidade === 'dias' && valor <= 28` para neonato. 29 dias em "dias" NÃO é neonato. Mas `0,079 < 2` → é **Lactente**.

- Observações: ___

---

## PARTE 4 — Cenários Clínicos Completos (End-to-End)

> Estes são os testes mais importantes. Cada caso simula um paciente real e valida **todo o resultado** de ponta a ponta.

---

### Caso C1 — Adulto estável, sem risco (Cenário 1)

**Dados de entrada:**

| Campo | Valor |
|---|---|
| Sexo | Masculino |
| Peso | 70 kg |
| Altura | 170 cm |
| Idade | 45 anos |
| PAM | 80 mmHg |
| FC | 75 bpm |
| Consciência | Consciente |
| DVA | Sem DVA |
| Broncoaspiração | Nenhum critério |
| CI Succinilcolina | Nenhum critério |
| Choque grave | Não |

**Resultado esperado:**

| Item | Esperado |
|---|---|
| Faixa etária | Adulto |
| Status | Estável |
| Tipo de indução | Padrão |
| Cenário | 1 |
| PCI | 66,0 kg |
| PCM | 67,6 kg |
| Alertas | Nenhum |
| Nº de opções | 1 |

**Opção 1: Propofol + Fentanil + Rocurônio**

| Fármaco | Peso usado | Dose/kg | Dose total | mL | Conc. |
|---|---|---|---|---|---|
| Propofol | PCM (67,6) | 1,5–2,5 mg/kg | 101,4–169,0 mg | 10,1–16,9 mL | 10 mg/mL |
| Fentanil | PCI (66,0) | 2–3 mcg/kg | 132,0–198,0 mcg | 2,6–4,0 mL | 50 mcg/mL |
| Rocurônio | PCM (67,6) | 0,6 mg/kg | 40,6 mg | 4,1 mL | 10 mg/mL |

- [ ] Classificações (faixa, status, indução, cenário) corretas?
- [ ] Pesos (PCI, PCM) corretos?
- [ ] Dose Propofol correta?
- [ ] Dose Fentanil correta?
- [ ] Dose Rocurônio correta?
- [ ] Conversões em mL corretas?
- [ ] Apenas 1 opção exibida?
- [ ] Nenhum alerta exibido?
- Observações: ___

---

### Caso C2 — Adulto estável COM risco de aspiração (Cenário 2)

**Dados de entrada:** Mesmos do C1, exceto:

| Campo | Valor |
|---|---|
| Broncoaspiração | Marcar: "Tempo de jejum < 8 horas" |
| CI Succinilcolina | Nenhum critério |

**Resultado esperado:**

| Item | Esperado |
|---|---|
| Tipo de indução | **ISR** |
| Cenário | **2** |
| Nº de opções | **2** |
| Alerta | "Risco de broncoaspiração — ISR indicada..." |

**Opção 1: Propofol + Fentanil + Rocurônio (ISR)**

| Fármaco | Dose/kg | Dose total | mL |
|---|---|---|---|
| Propofol | 1,5–2,5 mg/kg | 101,4–169,0 mg | 10,1–16,9 mL |
| Fentanil | 2–3 mcg/kg | 132,0–198,0 mcg | 2,6–4,0 mL |
| Rocurônio | **1,2 mg/kg** | **81,1 mg** | **8,1 mL** |

**Opção 2: Propofol + Fentanil + Succinilcolina (ISR)**

| Fármaco | Peso usado | Dose/kg | Dose total | mL |
|---|---|---|---|---|
| Succinilcolina | **Real (70)** | 1,0–1,5 mg/kg | 70,0–105,0 mg | 7,0–10,5 mL |

- [ ] Cenário mudou para 2 e tipo para ISR?
- [ ] Rocurônio agora usa dose ISR (1,2 mg/kg)?
- [ ] Opção com Succinilcolina aparece como opção 2?
- [ ] Succinilcolina usa **peso real** (70 kg)?
- [ ] Alerta de broncoaspiração presente?
- Observações: ___

---

### Caso C3 — Mesmo que C2, MAS com contraindicação à Succinilcolina

**Dados de entrada:** Mesmos do C2, exceto:

| Campo | Valor |
|---|---|
| CI Succinilcolina | Marcar: "Hipercalemia conhecida" |

**Resultado esperado:**

| Item | Esperado |
|---|---|
| Nº de opções | **1** (Succinilcolina removida) |
| Alertas | "Succinilcolina CONTRAINDICADA..." + "Risco de broncoaspiração..." |

- [ ] Succinilcolina removida de todas as opções?
- [ ] Alerta de contraindicação presente?
- [ ] Resta apenas a opção com Rocurônio ISR?
- Observações: ___

---

### Caso C4 — Paciente instável (Cenário 3)

**Dados de entrada:**

| Campo | Valor |
|---|---|
| Sexo | Masculino |
| Peso | 70 kg |
| Altura | 170 cm |
| Idade | 45 anos |
| PAM | 55 mmHg |
| FC | 120 bpm |
| Consciência | Consciente |
| DVA | Em uso: **4 mg / 250 mL / vazão 10 mL/h** |
| Broncoaspiração | Nenhum critério |
| CI Succinilcolina | Nenhum critério |
| Choque grave | **Não** |

**DVA:** 0,038 mcg/kg/min (dose baixa), porém PAM < 65 com DVA → **Instável**

**Resultado esperado:**

| Item | Esperado |
|---|---|
| Status | **Instável** |
| Tipo de indução | **ISR** |
| Cenário | **3** |
| Nº de opções | **4** (2 com Rocurônio + 2 com Succinilcolina) |

**Opção 1: Etomidato + Fentanil + Rocurônio ISR** (1ª escolha)

| Fármaco | Peso usado | Dose/kg | Dose total | mL | Conc. |
|---|---|---|---|---|---|
| Etomidato | PCM (67,6) | 0,2–0,3 mg/kg | 13,5–20,3 mg | 6,8–10,1 mL | 2 mg/mL |
| Fentanil | PCI (66,0) | **0–1 mcg/kg** | 0,0–66,0 mcg | 0,0–1,3 mL | 50 mcg/mL |
| Rocurônio | PCM (67,6) | 1,2 mg/kg | 81,1 mg | 8,1 mL | 10 mg/mL |

**Opção 2: Ketamina + Fentanil + Rocurônio ISR**

| Fármaco | Peso usado | Dose/kg | Dose total | mL | Conc. |
|---|---|---|---|---|---|
| Ketamina | PCM (67,6) | 1,0–2,0 mg/kg | 67,6–135,2 mg | 1,4–2,7 mL | 50 mg/mL |

**Opções 3 e 4:** mesmas combinações com Succinilcolina substituindo Rocurônio.

- [ ] Etomidato é a 1ª escolha (não Propofol)?
- [ ] Fentanil usa dose reduzida (0–1 mcg/kg)?
- [ ] Propofol NÃO aparece nas opções (cenário 3)?
- [ ] Ketamina aparece como alternativa?
- [ ] 4 opções no total (com Succinilcolina)?
- Observações: ___

---

### Caso C5 — Instável com choque profundo (redução 50%)

**Dados de entrada:** Mesmos do C4, exceto:

| Campo | Valor |
|---|---|
| Choque grave | **Sim** |

**Resultado esperado:**

Alerta adicional: "Choque grave detectado — doses reduzidas em 50%"

**Opção 1: Etomidato (dose reduzida 50%)**

| Fármaco | Dose/kg original | Dose × 50% | Dose total | mL |
|---|---|---|---|---|
| Etomidato | 0,2–0,3 mg/kg | (0,2–0,3 × 67,6) × 0,5 | **6,8–10,1 mg** | **3,4–5,1 mL** |

**Opção 2: Ketamina (dose reduzida 50%)**

| Fármaco | Dose/kg original | Dose × 50% | Dose total | mL |
|---|---|---|---|---|
| Ketamina | 1,0–2,0 mg/kg | (1,0–2,0 × 67,6) × 0,5 | **33,8–67,6 mg** | **0,7–1,4 mL** |

**Nota:** Fentanil e BNM **NÃO** sofrem redução de 50%.

- [ ] Doses dos hipnóticos reduzidas pela metade?
- [ ] Fentanil NÃO reduzido (mesma dose que C4)?
- [ ] Rocurônio NÃO reduzido (mesma dose que C4)?
- [ ] Alerta de choque grave presente?
- Observações: ___

---

### Caso C6 — Idosa estável (doses reduzidas por faixa)

**Dados de entrada:**

| Campo | Valor |
|---|---|
| Sexo | Feminino |
| Peso | 55 kg |
| Altura | 155 cm |
| Idade | 72 anos |
| PAM | 80 mmHg |
| FC | 70 bpm |
| Consciência | Consciente |
| DVA | Sem DVA |
| Broncoaspiração | Nenhum |
| CI Succinilcolina | Nenhum |
| Choque grave | Não |

**Pesos:**
- PCI = 45,5 + 0,91 × (155 − 152,4) = 45,5 + 2,4 = **47,9 kg**
- PCM = 47,9 + 0,4 × (55 − 47,9) = 47,9 + 2,8 = **50,7 kg**

**Resultado esperado:**

| Item | Esperado |
|---|---|
| Faixa etária | **Idoso** |
| Cenário | 1 |

**Opção 1: Propofol + Fentanil + Rocurônio**

| Fármaco | Peso usado | Dose/kg (IDOSO) | Dose total | mL |
|---|---|---|---|---|
| Propofol | PCM (50,7) | **1,0–1,5** mg/kg | 50,7–76,1 mg | 5,1–7,6 mL |
| Fentanil | PCI (47,9) | **1,0–2,0** mcg/kg | 47,9–95,8 mcg | 1,0–1,9 mL |
| Rocurônio | PCM (50,7) | 0,6 mg/kg | 30,4 mg | 3,0 mL |

- [ ] Faixa etária reconhecida como "Idoso"?
- [ ] Propofol usa dose de idoso (1,0–1,5) e NÃO adulto (1,5–2,5)?
- [ ] Fentanil usa dose de idoso (1,0–2,0) e NÃO adulto (2,0–3,0)?
- [ ] Valores de dose total e mL conferem?
- Observações: ___

---

### Caso C7 — Criança (faixa pediátrica)

**Dados de entrada:**

| Campo | Valor |
|---|---|
| Sexo | Masculino |
| Peso | 25 kg |
| Altura | 120 cm |
| Idade | 8 anos |
| PAM | 80 mmHg |
| FC | 90 bpm |
| Consciência | Consciente |
| DVA | Sem DVA |
| Broncoaspiração | Nenhum |
| CI Succinilcolina | Nenhum |
| Choque grave | Não |

**Pesos:**
- PCI = 50 + 0,91 × (120 − 152,4) = 50 − 29,5 = 20,5 → max(20,5, 30) = **30,0 kg**
- PCM = pesoReal (25) ≤ PCI (30) → **30,0 kg**

**Nota:** PCI é maior que peso real. PCM = PCI neste caso.

**Resultado esperado:**

| Item | Esperado |
|---|---|
| Faixa etária | **Criança** |
| Cenário | 1 |

**Opção 1: Propofol + Fentanil + Rocurônio**

| Fármaco | Peso usado | Dose/kg (CRIANÇA) | Dose total | mL |
|---|---|---|---|---|
| Propofol | **Real (25)** | 2,0–3,0 mg/kg | 50,0–75,0 mg | 5,0–7,5 mL |
| Fentanil | **Real (25)** | 2,0–3,0 mcg/kg | 50,0–75,0 mcg | 1,0–1,5 mL |
| Rocurônio | **Real (25)** | 0,6 mg/kg | 15,0 mg | 1,5 mL |

- [ ] Faixa etária reconhecida como "Criança"?
- [ ] Propofol usa **peso real** (pediatria usa real, não PCM)?
- [ ] PCI exibido = 30,0 (floor), PCM = 30,0?
- [ ] Doses calculadas com peso real (25 kg)?
- Observações: ___

---

### Caso C8 — Adulto obeso (impacto do PCM)

**Dados de entrada:**

| Campo | Valor |
|---|---|
| Sexo | Masculino |
| Peso | 120 kg |
| Altura | 170 cm |
| Idade | 40 anos |
| PAM | 80 mmHg |
| FC | 75 bpm |
| Consciência | Consciente |
| DVA | Sem DVA |
| Broncoaspiração | Nenhum |
| CI Succinilcolina | Nenhum |
| Choque grave | Não |

**Pesos:** PCI = 66,0 | PCM = **87,6 kg**

**Opção 1: Propofol + Fentanil + Rocurônio**

| Fármaco | Peso usado | Dose total | mL |
|---|---|---|---|
| Propofol | **PCM (87,6)** | 131,4–219,0 mg | 13,1–21,9 mL |
| Fentanil | **PCI (66,0)** | 132,0–198,0 mcg | 2,6–4,0 mL |
| Rocurônio | **PCM (87,6)** | 52,6 mg | 5,3 mL |

**Revisão clínica importante:**
- [ ] Propofol usa PCM (87,6), e NÃO peso real (120)? Isso é correto para evitar superdosagem em obesos?
- [ ] Fentanil usa PCI (66,0)? Fentanil é lipofílico — PCI é o correto?
- [ ] O médico concorda que PCM é o peso adequado para Propofol e Rocurônio em obesos?
- Observações: ___

---

## PARTE 5 — Validação da DVA (Concentração Customizada)

> Arquivo: `src/lib/calculator/dva.ts`

### Caso D1 — Concentração pré-definida

| Campo | Valor |
|---|---|
| Concentração | 4 mg em 250 mL (16 mcg/mL) |
| Vazão | 15 mL/h |
| Peso paciente | 70 kg |

**Cálculo:** (4 × 1000 / 250) × (15 / 60) / 70 = 16 × 0,25 / 70 = **0,057 mcg/kg/min**

- [ ] Preview mostra ~0,057?
- [ ] Classificado como dose **baixa**?
- Observações: ___

### Caso D2 — Concentração customizada

| Campo | Valor |
|---|---|
| Modo | Customizada |
| Noradrenalina (mg) | 20 |
| Volume (mL) | 100 |
| Vazão | 25 mL/h |
| Peso paciente | 70 kg |

**Cálculo:** (20 × 1000 / 100) × (25 / 60) / 70 = 200 × 0,417 / 70 = **1,190 mcg/kg/min**

- [ ] Preview mostra ~1,190?
- [ ] Classificado como dose **ALTA** (> 0,5)?
- [ ] Status hemodinâmico: **Instável**?
- Observações: ___

### Caso D3 — Limiar exato

| Campo | Valor |
|---|---|
| Concentração | Ajustar para que a dose seja ≈ 0,500 mcg/kg/min |

Usando 8 mg / 250 mL / vazão **16,4 mL/h** / peso 70 kg:
(8000/250) × (16,4/60) / 70 = 32 × 0,273 / 70 = **0,125** → ainda baixa

Usando 16 mg / 250 mL / vazão **32,8 mL/h** / peso 70 kg:
(16000/250) × (32,8/60) / 70 = 64 × 0,547 / 70 = **0,500** → exatamente no limiar

- [ ] Dose = 0,500 → NÃO é alta (critério é `> 0,5`, não `>=`)?
- Observações: ___

---

## PARTE 6 — Validação de Funcionalidades Não-Clínicas

### Caso F1 — Limite freemium (visitante sem login)

1. [ ] Abrir em aba anônima (sem login)
2. [ ] Fazer 1º cálculo → funciona?
3. [ ] Fazer 2º cálculo → funciona?
4. [ ] Fazer 3º cálculo → funciona?
5. [ ] Fazer 4º cálculo → mensagem de limite aparece?
6. [ ] A mensagem sugere fazer login?
- Observações: ___

### Caso F2 — Login com Google

1. [ ] Botão "Entrar com Google" visível no header?
2. [ ] Redireciona para Google?
3. [ ] Após login, volta para `/calculadora`?
4. [ ] Nome e avatar aparecem no header?
5. [ ] Link "Histórico" aparece?
- Observações: ___

### Caso F3 — Salvamento no histórico (logado)

1. [ ] Fazer login
2. [ ] Realizar um cálculo
3. [ ] Na tela de resultado, aparecer "Salvo no histórico"?
4. [ ] Ir para `/historico` — o cálculo aparece?
5. [ ] Clicar "Ver →" — reabre o resultado corretamente?
- Observações: ___

### Caso F4 — Disclaimer (primeira visita)

1. [ ] Abrir em aba anônima → modal de disclaimer aparece?
2. [ ] Não é possível usar o app sem aceitar?
3. [ ] Após aceitar, o modal não aparece mais (recarregar página)?
- Observações: ___

### Caso F5 — Formulário — Validações

1. [ ] Enviar formulário sem peso → exibe erro?
2. [ ] Enviar formulário sem altura → exibe erro?
3. [ ] Enviar formulário sem idade → exibe erro?
4. [ ] Enviar formulário sem PAM → exibe erro?
5. [ ] Enviar formulário sem FC → exibe erro?
6. [ ] Marcar DVA em uso, não preencher concentração → exibe erro?
7. [ ] Marcar DVA em uso, não preencher vazão → exibe erro?
- Observações: ___

### Caso F6 — Navegação

1. [ ] Acessar `/resultado` sem passar pela calculadora → redireciona para `/calculadora`?
2. [ ] Botão "← Novo cálculo" no resultado volta para calculadora?
3. [ ] Botão "Imprimir" abre diálogo de impressão?
4. [ ] Logo no header leva para `/`?
- Observações: ___

### Caso F7 — Responsividade mobile

1. [ ] Abrir em tela de celular (ou DevTools em 375px)
2. [ ] Formulário legível e usável?
3. [ ] Botões tocáveis (tamanho adequado)?
4. [ ] Resultado legível — doses não cortadas?
5. [ ] Header não quebra o layout?
- Observações: ___

---

## PARTE 7 — Revisão Clínica (Checklist Médico)

> Esta seção requer avaliação pelo médico autor. Não são testes automáticos, mas perguntas de validação clínica.

### Doses de referência

- [ ] **Propofol adulto:** 1,5–2,5 mg/kg (PCM) — confere com Miller's?
- [ ] **Propofol idoso:** 1,0–1,5 mg/kg (PCM) — redução adequada?
- [ ] **Etomidato adulto:** 0,2–0,3 mg/kg (PCM) — confere?
- [ ] **Etomidato idoso:** 0,2 mg/kg fixo (PCM) — correto reduzir teto?
- [ ] **Ketamina adulto:** 1,0–2,0 mg/kg (PCM) — confere?
- [ ] **Ketamina idoso:** 1,0–1,5 mg/kg — correto reduzir teto?
- [ ] **Fentanil adulto:** 2–3 mcg/kg (PCI) — confere com Miller's?
- [ ] **Fentanil idoso:** 1–2 mcg/kg (PCI) — correto?
- [ ] **Fentanil instável:** 0–1 mcg/kg — correto omitir/reduzir?
- [ ] **Rocurônio padrão:** 0,6 mg/kg (PCM) — confere?
- [ ] **Rocurônio ISR:** 1,2 mg/kg (PCM) — confere?
- [ ] **Succinilcolina:** 1,0–1,5 mg/kg (peso real) — confere?

### Concentrações das apresentações

- [ ] Propofol 1% = **10 mg/mL** — correto?
- [ ] Etomidato = **2 mg/mL** — correto?
- [ ] Ketamina = **50 mg/mL** — é a apresentação mais usada no seu serviço?
- [ ] Fentanil = **50 mcg/mL** — correto?
- [ ] Rocurônio = **10 mg/mL** — correto?
- [ ] Succinilcolina = **10 mg/mL** (reconstituída 100mg + 10mL AD) — correto?

### Peso de referência por fármaco

- [ ] Propofol/Etomidato/Ketamina/Rocurônio usam **PCM** em adultos/idosos — concorda?
- [ ] Fentanil usa **PCI** (lipofílico) — concorda?
- [ ] Succinilcolina usa **peso real** — concorda?
- [ ] Em pediatria, todos usam **peso real** — concorda?

### Lógica do algoritmo

- [ ] PAM < 65 como critério de hipotensão — adequado para todas as faixas?
- [ ] FC ≥ 100 como taquicardia leve — limiar adequado?
- [ ] FC ≥ 140 como taquicardia grave — limiar adequado?
- [ ] DVA > 0,5 mcg/kg/min como dose alta — concorda com este limiar?
- [ ] Redução de 50% em choque profundo — fator adequado?
- [ ] Cenário 3 incluir "compensado" (não só instável) — intencional?

### Critérios de broncoaspiração

- [ ] "Tempo de jejum < 8h" — o jejum mínimo de 8h é adequado? (algumas referências usam 6h para sólidos)
- [ ] "Uso de análogos do GLP-1" — critério relevante e atualizado?
- [ ] Falta algum critério importante? (ex: ascite volumosa, trauma de face)

### Contraindicações à Succinilcolina

- [ ] "Queimaduras > 10% SCQ" — o limiar de 10% está adequado?
- [ ] "Acamado > 4 semanas" — o tempo está correto?
- [ ] Falta alguma contraindicação? (ex: miopatias, AVC recente > 72h)

### Comentários clínicos

- [ ] Revisar cada `comentarioClinico` em `database.ts` — textos corretos e úteis?
- [ ] Referências bibliográficas estão citadas corretamente?

---

## PARTE 8 — Bugs e Melhorias Identificados

> Preencha durante os testes. Cada item vira uma tarefa no próximo sprint.

### Bugs encontrados

| # | Caso de teste | Descrição do bug | Arquivo provável | Prioridade |
|---|---|---|---|---|
| B1 | | | | |
| B2 | | | | |
| B3 | | | | |

### Melhorias de UX

| # | Descrição | Arquivo provável | Prioridade |
|---|---|---|---|
| M1 | | | |
| M2 | | | |
| M3 | | | |

### Ajustes clínicos

| # | Descrição (dose, critério, lógica) | Arquivo provável | Prioridade |
|---|---|---|---|
| A1 | | | |
| A2 | | | |
| A3 | | | |

---

## Resumo do Sprint de Teste

| Parte | Nº de testes | Foco |
|---|---|---|
| 1. Pesos | 5 casos | Fórmula PCI/PCM |
| 2. Hemodinâmica | 9 casos | Classificação estável/compensado/instável |
| 3. Faixas etárias | 14 casos | Limites das faixas |
| 4. Cenários clínicos | 8 casos | End-to-end com doses completas |
| 5. DVA | 3 casos | Cálculo de dose de noradrenalina |
| 6. Funcionalidades | 7 casos | Freemium, login, histórico, UI |
| 7. Revisão clínica | ~30 itens | Validação médica das doses e lógica |
| **Total** | **~76 verificações** | |

**Ordem sugerida de execução:**
1. Parte 7 primeiro (revisão clínica "no papel" — sem precisar abrir o app)
2. Parte 1 e 3 (verificações rápidas de pesos e faixas)
3. Parte 2 (hemodinâmica — lógica de decisão)
4. Parte 4 (cenários completos — o teste mais importante)
5. Parte 5 (DVA)
6. Parte 6 (funcionalidades gerais)
