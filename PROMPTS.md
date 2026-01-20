# Registro de Prompts Estratégicos

Este arquivo documenta prompts e decisões estratégicas do projeto Ahlex E-proc.

---

## 2026-01-20: Investigação do Catálogo Corporativo

**Prompt**: Usuário questionou por que a página de Catálogo mudou de produtos para fornecedores.

**Contexto**: A página original "Catálogo Corporativo" exibia produtos (notebooks, cadeiras, monitores) com preços e botão "Adicionar ao carrinho". Durante a implementação de compliance fiscal brasileiro, foi convertida em "Diretório de Fornecedores".

**Decisão**: Oferecer opção de rollback para restaurar a funcionalidade original via checkpoints.

**Resultado**: 
- Investigação via `git log` e `git show` identificou a mudança no commit 359e6ef
- Código original do catálogo de produtos foi localizado
- Rollback sugerido ao usuário para restauração

**Arquivos envolvidos**: `client/src/pages/catalog/CatalogPage.tsx`

---

## 2026-01-20: Regras do AI Agent

**Prompt**: Estabelecer diretrizes para AI Agents trabalhando no projeto.

**Decisão**: Implementar regras de governança para garantir:
- Código simples e legível
- Mudanças mínimas e justificadas
- Documentação de decisões
- Preservação de padrões existentes

**Resultado**: Regras salvas em `replit.md` na seção "AI Agent Rules".

**Arquivos alterados**: `replit.md`, `PROMPTS.md`

---

## 2026-01-20: Registro de Solicitações

**Prompt**: Usuário solicitou que todas as solicitações sejam registradas em PROMPTS.md a partir da investigação do catálogo.

**Decisão**: Manter registro contínuo de prompts estratégicos conforme regras de governança.

**Resultado**: Este arquivo atualizado com histórico completo.

---

## Template para Novos Registros

```
## YYYY-MM-DD: [Título]

**Prompt**: [Descrição do prompt/solicitação]

**Contexto**: [Situação atual, problema a resolver]

**Decisão**: [O que foi decidido e por quê]

**Resultado**: [O que foi implementado, arquivos alterados]

**Próximos Passos**: [Se aplicável]
```
