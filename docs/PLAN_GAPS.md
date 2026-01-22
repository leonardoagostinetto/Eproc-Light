# PLAN_GAPS.md — Análise de Lacunas e Plano de Execução

**Projeto:** Ahlex E-proc - Plataforma B2B de E-Procurement  
**Data da Análise:** 2026-01-22  
**Responsável:** Análise técnica automatizada

---

## 1. Visão Geral do Estado Atual

O projeto Ahlex E-proc é uma plataforma SaaS de e-procurement B2B inspirada em SAP Ariba/Coupa, com as seguintes características implementadas:

### Stack Tecnológica
- **Frontend:** React 19 + Vite + TypeScript + Tailwind CSS + shadcn/ui + Wouter
- **Backend:** Express.js + Drizzle ORM + PostgreSQL (Neon)
- **Autenticação:** Replit Auth (OIDC) com Google, GitHub, Apple, email
- **IA:** OpenAI via Replit AI Integrations (gpt-4o-mini)
- **Tempo Real:** WebSocket para notificações

### Arquitetura
- Multi-tenant com isolamento por `organizationId`
- RBAC (Role-Based Access Control) com 5 papéis
- API REST protegida com validação Zod
- Sessões PostgreSQL-backed

### Estado Geral
O projeto encontra-se em **fase MVP avançada** com funcionalidades core implementadas, mas várias páginas e recursos ainda utilizam **dados mockados/estáticos** em vez de dados reais do banco.

---

## 2. O que Já Foi Implementado (confirmado no código)

### 2.1 Schema do Banco de Dados (Completo)
✅ **12 tabelas implementadas:**
- `organizations` - Multi-tenancy
- `users` - Usuários com RBAC
- `cost_centers` - Centros de custo
- `companies` - Fornecedores/compradores
- `requests` - Requisições (RFP/RFQ/RFI)
- `request_items` - Itens de requisição
- `proposals` - Propostas de fornecedores
- `proposal_items` - Itens de proposta com campos fiscais
- `proposal_evaluations` - Avaliações de propostas
- `notifications` - Notificações em tempo real
- `auth_users` - Usuários autenticados (Replit Auth)
- `sessions` - Sessões de usuário

### 2.2 Backend/API (Completo)
✅ **Endpoints REST implementados:**
- `/api/me` - Perfil do usuário atual
- `/api/organizations` - CRUD organizações (admin only)
- `/api/users` - CRUD usuários (protected)
- `/api/companies` - CRUD fornecedores/compradores
- `/api/cost-centers` - CRUD centros de custo
- `/api/requests` - CRUD requisições + publicação
- `/api/request-items` - CRUD itens de requisição
- `/api/proposals` - CRUD propostas + submissão
- `/api/proposal-items` - CRUD itens de proposta
- `/api/evaluations` - CRUD avaliações
- `/api/notifications` - Listar, marcar como lida
- `/api/ai/generate-rfp` - Geração de RFP com IA
- `/api/ai/save-rfp` - Salvar RFP gerada

✅ **WebSocket Server:**
- Autenticação via cookie de sessão
- Broadcast de notificações em tempo real
- Isolamento multi-tenant

### 2.3 Autenticação e Segurança
✅ **Implementado:**
- Replit Auth (OIDC) com múltiplos provedores
- Sessões PostgreSQL com TTL de 7 dias
- Middleware `protectedRoute` e `adminRoute`
- Isolamento por `organizationId` derivado do usuário
- WebSocket com validação de sessão server-side

### 2.4 Frontend - Páginas com Dados Reais
✅ **Buscam dados da API:**
- `DashboardPage` - Lista requisições e fornecedores reais
- `RequestsPage` - Lista RFPs do banco
- `ProposalDetailPage` - Detalhes de proposta do banco
- `CompareProposalsPage` - Comparação de propostas
- `SuppliersPage` - Lista fornecedores da API
- `NotificationsPage` - Notificações do WebSocket
- `AICreateRequestPage` - Geração de RFP com OpenAI

### 2.5 Conformidade Fiscal Brasileira
✅ **Implementado em `shared/fiscal.ts`:**
- Validação de CNPJ (algoritmo completo)
- Alíquotas ICMS interestadual (7%/12%)
- Códigos NCM e CFOP
- Campos fiscais no schema (ICMS, IPI, PIS, COFINS)

---

## 3. Lacunas em Relação à Especificação

### 3.1 Portal do Fornecedor (Supplier Portal)
❌ **Totalmente mockado:**
- `SupplierDashboardPage` - Dados hardcoded
- `SupplierOpportunitiesPage` - Lista estática de oportunidades
- `SupplierOpportunityDetailsPage` - Dados mockados
- `SupplierProposalPage` - Formulário não integrado à API
- `SupplierOrdersPage` - Dados estáticos
- `SupplierProfilePage` - Sem integração

**Impacto:** Fornecedores externos não conseguem visualizar RFPs públicas nem submeter propostas reais.

### 3.2 Admin "God View" (Super Admin)
❌ **Totalmente mockado:**
- `AdminDashboardPage` - KPIs estáticos
- `AdminTenantsPage` - Sem gestão real de tenants
- `AdminUsersPage` - Lista mockada
- `AdminCatalogPage` - Sem tabela de produtos
- `AdminNetworkPage` - Sem rede de fornecedores
- `AdminBillingPage` - Sem integração de billing
- `AdminAIOpsPage` - Métricas IA mockadas
- `AdminCRMPage` - Pipeline mockado
- `AdminWorkflowPage` - Workflows estáticos
- `AdminFiscalPage` - Configurações mockadas

**Impacto:** Administradores não têm visibilidade real do negócio nem controle sobre tenants.

### 3.3 Catálogo de Produtos
❌ **Faltando:**
- Tabela `products` no banco de dados
- API CRUD para produtos
- `CatalogPage` usa dados hardcoded
- `AdminCatalogPage` não funcional

**Impacto:** Catálogo é estático, não permite gestão de produtos.

### 3.4 Carrinho de Compras
❌ **Faltando:**
- Tabela `cart_items` no banco
- Lógica de persistência de carrinho
- `CartPage` só funciona em memória

### 3.5 Templates/Modelos
❌ **Faltando:**
- Tabela `request_templates` no banco
- API para salvar/usar templates
- `TemplatesPage` usa dados mockados

### 3.6 Upload de Arquivos
❌ **Faltando:**
- Integração com Object Storage
- Tabela `attachments` ou campos de anexo
- UI de upload em propostas e requisições

### 3.7 Fluxo de Aprovação
❌ **Parcialmente implementado:**
- Aceitar/rejeitar proposta existe
- Fluxo de aprovação multi-nível não implementado
- Histórico de aprovações não existe

### 3.8 Notificações de Prazo (Deadline Reminders)
❌ **Faltando:**
- Cron job para verificar prazos
- Notificações automáticas de deadline

### 3.9 Portal Público de Oportunidades
❌ **Faltando:**
- Página pública para fornecedores não autenticados
- Fluxo de registro de novo fornecedor

---

## 4. Itens Parcialmente Implementados ou Inconsistentes

### 4.1 Dashboard Principal
⚠️ **Parcialmente funcional:**
- Busca dados reais de requisições e fornecedores
- Gráficos usam dados mockados (`chartData`, `categoryData`)
- Métricas de savings são estáticas

### 4.2 Budget/Orçamento
⚠️ **Parcialmente funcional:**
- Tabela `cost_centers` tem campos de budget
- `BudgetPage` usa dados hardcoded em vez de consultar API
- Não há cálculo dinâmico de gastos por centro de custo

### 4.3 Avaliação de Propostas
⚠️ **Backend completo, frontend parcial:**
- API de evaluations existe e funciona
- `CompareProposalsPage` pode não estar usando todos os campos
- Pesos configuráveis no backend, fixos no frontend

### 4.4 Criação Manual de Requisição
⚠️ **Funcional mas incompleto:**
- `CreateRequestPage` existe
- Comentário `// TODO` encontrado no arquivo
- Validação de campos fiscais pode estar faltando

### 4.5 Empresas/Companies
⚠️ **Backend completo, inconsistência de UI:**
- API funciona para CRUD
- `CompaniesPage` vs `SuppliersPage` - duas páginas para função similar
- Pode haver confusão de UX

---

## 5. Dívida Técnica Identificada

### 5.1 Dados Mockados em Produção
**Severidade: Alta**
- Múltiplas páginas renderizam dados hardcoded
- Usuário pode confundir dados fake com dados reais
- Dificulta testes e validação

### 5.2 Falta de Tabela de Produtos
**Severidade: Alta**
- Catálogo é core para e-procurement
- Não há persistência de produtos
- NCM codes são duplicados entre catálogo e propostas

### 5.3 Ausência de Upload de Arquivos
**Severidade: Média**
- Propostas precisam de anexos (PDFs, planilhas)
- RFPs precisam de especificações técnicas
- UI mostra seção de anexos, mas não funciona

### 5.4 Duplicação de Código
**Severidade: Baixa**
- `CompaniesPage` e `SuppliersPage` têm funcionalidade similar
- Páginas de admin repetem padrões de UI

### 5.5 Validação Fiscal Incompleta
**Severidade: Média**
- ICMS 4% para importados não implementado
- DIFAL/partilha não calculado
- Cálculos são estimativas, não para emissão de NF

### 5.6 Falta de Testes Automatizados
**Severidade: Média**
- Nenhum teste unitário ou E2E encontrado
- Validação manual apenas

### 5.7 Hardcoded Demo Org ID
**Severidade: Média**
- `DashboardPage` usa `DEMO_ORG_ID` hardcoded
- Deveria usar `organizationId` do usuário logado

### 5.8 Falta de Migrations Versionadas
**Severidade: Baixa**
- Usa `db:push` em vez de migrations
- Pode causar problemas em produção

---

## 6. Proposta de Etapas para Conclusão

### Fase 1: Correções Críticas (1-2 dias)
1. **Remover dados mockados do Dashboard**
   - Usar dados reais de requisições/propostas para gráficos
   - Remover `DEMO_ORG_ID` hardcoded
   
2. **Integrar Budget com API**
   - `BudgetPage` deve consumir `/api/cost-centers`
   - Calcular gastos reais por centro de custo

3. **Corrigir fluxo de proposta do fornecedor**
   - `SupplierProposalPage` deve salvar via API
   - Testar fluxo completo de submissão

### Fase 2: Tabela de Produtos (2-3 dias)
1. **Criar schema `products`**
   - id, organizationId, name, ncmCode, category, price, unit, etc.
   
2. **Implementar API CRUD**
   - GET/POST/PATCH/DELETE /api/products
   
3. **Conectar `CatalogPage` à API**
   - Remover produtos hardcoded
   - Implementar busca e filtros
   
4. **Implementar `AdminCatalogPage`**
   - CRUD administrativo de produtos

### Fase 3: Portal do Fornecedor (3-5 dias)
1. **API de oportunidades públicas**
   - Listar RFPs com visibility='public'
   - Endpoint não autenticado ou semi-público
   
2. **Integrar páginas do fornecedor**
   - `SupplierOpportunitiesPage` → API
   - `SupplierDashboardPage` → métricas reais
   
3. **Fluxo de submissão de proposta**
   - `SupplierProposalPage` → POST /api/proposals
   - Notificação automática para comprador
   
4. **Registro de fornecedor**
   - Formulário de cadastro
   - Validação de CNPJ

### Fase 4: Upload de Arquivos (2-3 dias)
1. **Configurar Object Storage**
   - Usar Replit Object Storage ou S3
   
2. **Criar endpoints de upload**
   - POST /api/attachments
   - GET /api/attachments/:id
   
3. **Integrar UI**
   - Componente de upload em propostas
   - Preview de arquivos anexados

### Fase 5: Templates de Requisição (1-2 dias)
1. **Criar schema `request_templates`**
   
2. **API CRUD**
   
3. **Funcionalidade "Salvar como Template"**
   
4. **Funcionalidade "Usar Template"**

### Fase 6: Admin Dashboard (3-5 dias)
1. **Métricas reais de GMV**
   - Somar valores de propostas aceitas
   
2. **Gestão de tenants**
   - Listar organizações
   - Estatísticas por tenant
   
3. **Métricas de IA**
   - Tracking de tokens/custos OpenAI

### Fase 7: Qualidade e Testes (2-3 dias)
1. **Testes E2E com Playwright**
   - Fluxo de login
   - Criação de RFP
   - Submissão de proposta
   
2. **Validação de segurança**
   - Testes de isolamento multi-tenant
   - Verificação de autorização

---

## 7. Dependências e Pré-requisitos

### 7.1 Para Upload de Arquivos
- **Replit Object Storage** ou configuração de S3/GCS
- Secret: credenciais de storage

### 7.2 Para Notificações de Prazo
- **Cron service** (pode usar Replit Background Workers ou externo)
- Lógica de scheduling

### 7.3 Para Billing/Admin
- Definição de modelo de cobrança (se aplicável)
- Integração com Stripe ou similar (se SaaS comercial)

### 7.4 Para Portal Público
- Decisão sobre autenticação de fornecedores externos
- Possível necessidade de domínio próprio

### 7.5 Para Produção
- Migrations versionadas (Drizzle migrations ou similar)
- Variáveis de ambiente de produção
- Monitoramento e logs

---

## 8. Pontos que Exigem Decisão Humana

### 8.1 Modelo de Negócio
❓ **Pergunta:** O Ahlex E-proc será um SaaS comercial com billing ou uma solução interna/open-source?
- Impacta: AdminBillingPage, planos, limites

### 8.2 Autenticação de Fornecedores Externos
❓ **Pergunta:** Fornecedores externos devem se cadastrar via Replit Auth ou sistema próprio?
- Impacta: Fluxo de registro, portal público

### 8.3 Storage de Arquivos
❓ **Pergunta:** Usar Replit Object Storage nativo ou S3/GCS externo?
- Impacta: Configuração, custos, limites

### 8.4 Precisão Fiscal
❓ **Pergunta:** Os cálculos fiscais devem ser precisos para emissão de NF ou apenas estimativas?
- Impacta: Complexidade de ICMS/DIFAL, integração com ERP

### 8.5 Multi-Tenancy para Fornecedores
❓ **Pergunta:** Um fornecedor pode atender múltiplas organizações compradoras?
- Impacta: Modelo de dados, relacionamentos

### 8.6 Internacionalização
❓ **Pergunta:** A plataforma deve suportar outros idiomas além de Português?
- Impacta: i18n, estrutura de textos

### 8.7 Priorização de Features
❓ **Pergunta:** Qual a ordem de prioridade entre as fases propostas?
- Sugestão: Fase 1 → Fase 3 → Fase 2 → Fase 4 (impacto no usuário)

---

## Resumo Executivo

| Categoria | Status | Ação Necessária |
|-----------|--------|-----------------|
| Schema DB | ✅ Completo | Adicionar products, templates, attachments |
| API Backend | ✅ Completo | Adicionar endpoints para novas tabelas |
| Auth/Segurança | ✅ Completo | Nenhuma |
| Dashboard Comprador | ⚠️ Parcial | Remover dados mockados |
| Portal Fornecedor | ❌ Mockado | Integrar com API |
| Admin Panel | ❌ Mockado | Implementar métricas reais |
| Catálogo | ❌ Mockado | Criar tabela e API |
| Upload Arquivos | ❌ Faltando | Implementar com Object Storage |
| Templates | ❌ Mockado | Criar tabela e API |
| Testes | ❌ Faltando | Adicionar E2E |

**Estimativa total para MVP completo:** 2-3 semanas de desenvolvimento

---

*Documento gerado automaticamente. Aguardando aprovação para prosseguir com implementação.*
