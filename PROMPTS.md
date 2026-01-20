# Registro de Prompts Estratégicos

Este arquivo documenta prompts e decisões estratégicas do projeto Ahlex E-proc.

---

## 2026-01-18: Compliance Fiscal Brasileiro (commit 359e6ef)

**Prompt**: Implementar validação de CNPJ e conformidade fiscal brasileira.

**Contexto**: Plataforma de e-procurement precisa atender requisitos fiscais brasileiros para operações B2B.

**Decisão**: Adicionar:
- Validação de CNPJ (client + server) com verificação de dígitos
- Cálculo automático de ICMS interestadual (7%, 12%, taxas internas)
- Campos fiscais: NCM, CFOP, inscrição estadual, regime fiscal
- Utilitários de cálculo: PIS, COFINS, IPI, ICMS

**Resultado**: 
- `shared/fiscal.ts` com helpers de impostos e dados estaduais
- Campos fiscais em companies/proposals no schema
- Forms de empresa com validação de CNPJ
- Página de catálogo convertida para "Diretório de Fornecedores"

**Arquivos alterados**: `shared/schema.ts`, `shared/fiscal.ts`, `client/src/pages/catalog/CatalogPage.tsx`, `server/routes.ts`

---

## 2026-01-18: Validação CNPJ nos Formulários (commit b487005)

**Prompt**: Melhorar validação de CNPJ na criação e atualização de empresas.

**Contexto**: Necessidade de feedback imediato ao usuário sobre CNPJ inválido.

**Decisão**: Implementar validação dupla (client-side para UX, server-side para segurança).

**Resultado**: 
- Validação client-side com mensagem de erro em tempo real
- Validação server-side antes de salvar no banco
- Integridade de dados garantida

**Arquivos alterados**: `client/src/pages/catalog/CatalogPage.tsx`, `server/routes.ts`

---

## 2026-01-18: Upload de Arquivos e IA para RFP (commit 8279c0a)

**Prompt**: Implementar upload de documentos e assistência de IA para criação de RFP.

**Contexto**: Usuários precisam anexar documentos às requisições e ter ajuda para escrever descrições.

**Decisão**: 
- Object Storage com Google Cloud Storage para arquivos
- Fluxo de presigned URLs para upload seguro
- OpenAI gpt-4o-mini via Replit AI Integrations para geração de texto

**Resultado**: 
- Tabela `attachments` no banco de dados
- APIs: `/api/uploads/request-url`, `/api/attachments`
- Componente `ObjectUploader` com Uppy v5
- Endpoints de IA: `/api/ai/generate-rfp`, `/api/ai/suggest-specifications`
- Integração na página de criação de requisição

**Arquivos alterados**: 
- `shared/schema.ts` (tabela attachments)
- `server/routes.ts` (endpoints de upload/attachments)
- `server/replit_integrations/ai/openai.ts` (cliente OpenAI)
- `client/src/components/ObjectUploader.tsx`
- `client/src/pages/requests/CreateRequestPage.tsx`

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
