# PROMPTS.md — Registro de Prompts Estratégicos

Este arquivo registra os prompts estratégicos utilizados no desenvolvimento do projeto Ahlex E-proc.

---

## 2026-01-20

### Implementação de Conformidade Fiscal Brasileira
**Objetivo:** Adicionar suporte a CNPJ, ICMS, IPI, PIS, COFINS, NCM e CFOP

**Decisões tomadas:**
- Criado `shared/fiscal.ts` com validação de CNPJ (algoritmo completo com dígitos verificadores)
- Alíquotas ICMS interestadual: 7% (Sul/Sudeste → Norte/Nordeste/Centro-Oeste), 12% demais
- Campos fiscais adicionados em `proposals` e `proposal_items`
- Campos `inscricaoEstadual`, `stateCode`, `fiscalRegime` em `companies`

**Limitações conhecidas:**
- ICMS 4% para produtos importados não implementado
- DIFAL/partilha não implementado
- Cálculos são estimativas, não servem para geração de NF-e

---

### Separação Catálogo vs Fornecedores
**Objetivo:** Restaurar catálogo de produtos e criar página separada de fornecedores

**Decisões tomadas:**
- `/catalog` - Catálogo de produtos com NCM, preços BRL, carrinho
- `/suppliers` - Diretório de fornecedores com CNPJ, IE, regime fiscal
- Navegação atualizada no sidebar

---

### Enriquecimento do Card de Proposta
**Objetivo:** Refletir campos fiscais no card de visualização de proposta

**Campos adicionados:**
- PIS e COFINS na seção de impostos
- Inscrição Estadual no card do fornecedor
- Seção de anexos (UI preparada para upload futuro)
- Timeline já existia com createdAt/submittedAt

**Arquivos alterados:**
- `client/src/pages/proposals/ProposalDetailPage.tsx`

---

## Formato de Registro

Para novos prompts estratégicos, usar o formato:

```markdown
### [Título do Prompt]
**Objetivo:** [Descrição breve]

**Decisões tomadas:**
- [Lista de decisões]

**Arquivos alterados:**
- [Lista de arquivos]

**Próximos passos / Riscos:**
- [Se aplicável]
```
