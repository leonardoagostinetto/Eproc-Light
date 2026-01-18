# PROMPTS SEGMENTADOS PARA DESENVOLVIMENTO NO REPLIT
## Ahlex E-proc Light - Plataforma B2B de Procurement

**Versão:** 1.0  
**Data:** Janeiro 2026  
**Uso:** Copiar e colar cada prompt no Replit Agent conforme a ordem de desenvolvimento

---

## ÍNDICE DE PROMPTS

### FASE 1: FUNDAÇÃO (MVP Core)
1. [Setup Inicial e Estrutura do Projeto](#prompt-1-setup-inicial)
2. [Sistema de Autenticação e RBAC](#prompt-2-autenticacao)
3. [Layout Base e Navegação](#prompt-3-layout-base)

### FASE 2: MÓDULOS CORE (MVP)
4. [Dashboard de Requests](#prompt-4-dashboard-requests)
5. [Gestão de Empresas/Fornecedores](#prompt-5-empresas)
6. [Gestão de Propostas](#prompt-6-propostas)
7. [Central de Notificações](#prompt-7-notificacoes)

### FASE 3: FUNCIONALIDADES AVANÇADAS (MVP+)
8. [Fluxo RFQ/Checkout Híbrido](#prompt-8-rfq-checkout)
9. [Controle de Orçamento](#prompt-9-orcamento)
10. [Templates e Reorders](#prompt-10-templates)
11. [Busca Avançada](#prompt-11-busca)

### FASE 4: MELHORIAS E OTIMIZAÇÕES
12. [Performance e Responsividade](#prompt-12-performance)
13. [Onboarding Contextual](#prompt-13-onboarding)

---

## PROMPT 1: SETUP INICIAL

```
Criar a estrutura inicial do projeto Ahlex E-proc Light, uma plataforma SaaS de procurement B2B.

REQUISITOS TÉCNICOS:
- Stack: React + TypeScript + Vite (ou Next.js se preferir)
- Gerenciamento de estado: Zustand ou Redux Toolkit
- Roteamento: React Router
- Estilização: Tailwind CSS
- Formulários: React Hook Form + Zod para validação
- Requisições HTTP: Axios ou Fetch API
- Testes: Vitest (opcional para MVP)

ESTRUTURA DE PASTAS:
```
src/
  ├── components/        # Componentes reutilizáveis
  │   ├── ui/           # Componentes base (Button, Input, Card, etc.)
  │   └── layout/       # Header, Sidebar, Footer
  ├── pages/            # Páginas principais
  │   ├── auth/         # Login, Register
  │   ├── dashboard/    # Dashboard principal
  │   ├── requests/     # Gestão de requisições (RFP/RFQ/RFI)
  │   ├── proposals/    # Gestão de propostas
  │   ├── companies/    # Gestão de empresas/fornecedores
  │   └── notifications/# Central de notificações
  ├── services/         # APIs e serviços
  │   ├── api/          # Cliente HTTP e endpoints
  │   └── auth/         # Serviços de autenticação
  ├── stores/           # Estado global (Zustand)
  ├── types/            # TypeScript types/interfaces
  ├── utils/            # Funções utilitárias
  └── hooks/            # Custom hooks
```

CONFIGURAÇÕES INICIAIS:
- Configurar ESLint e Prettier
- Configurar path aliases (@/components, @/services, etc.)
- Criar arquivo .env.example com variáveis de ambiente
- Configurar Tailwind CSS com tema customizado
- Criar README.md com instruções de setup

ENTREGÁVEIS:
- Projeto inicializado e rodando
- Estrutura de pastas criada
- Configurações básicas aplicadas
- Documentação de setup no README

CRITÉRIO DE ACEITAÇÃO:
- npm run dev inicia o servidor sem erros
- Estrutura de pastas está conforme especificado
- TypeScript compila sem erros
```

---

## PROMPT 2: AUTENTICAÇÃO E RBAC

```
Implementar sistema completo de autenticação e controle de acesso baseado em roles (RBAC) para a plataforma Ahlex E-proc Light.

REQUISITOS FUNCIONAIS (RF-01 a RF-06, RF-05):
- RF-01: Cadastro de usuários compradores via formulário
- RF-02: Cadastro de usuários fornecedores via formulário
- RF-03: Autenticação segura com credenciais
- RF-04: Recuperação de senha
- RF-05: Múltiplos perfis com permissões diferenciadas
- RF-06: Sessões seguras com timeout configurável

PERFIS DE USUÁRIO:
1. ADMIN - Administrador Global (acesso total)
2. MANAGER - Gestor de Compras (supervisão de RFPs, aprovação de fornecedores)
3. BUYER - Comprador (criação de RFPs, análise de propostas)
4. APPROVER - Aprovador (aprovação de adjudicações)
5. AUDITOR - Auditor (visualização de logs e auditoria)
6. SUPPLIER_ADMIN - Administrador do Fornecedor
7. SUPPLIER_USER - Usuário do Fornecedor

MATRIZ DE PERMISSÕES:
- Criar RFP/RFQ: ADMIN, MANAGER, BUYER
- Editar RFP (rascunho): ADMIN, MANAGER, BUYER
- Publicar RFP: ADMIN, MANAGER, BUYER
- Cancelar RFP: ADMIN, MANAGER
- Homologar fornecedor: ADMIN, MANAGER
- Enviar proposta: SUPPLIER_ADMIN, SUPPLIER_USER
- Analisar propostas: ADMIN, MANAGER, BUYER, AUDITOR
- Negociar: ADMIN, MANAGER, BUYER, SUPPLIER
- Adjudicar: ADMIN, MANAGER, APPROVER
- Ver logs/auditoria: ADMIN, MANAGER, AUDITOR

IMPLEMENTAÇÃO:
1. Criar páginas de Login e Registro
2. Implementar contexto/hook de autenticação
3. Criar guard de rotas protegidas
4. Implementar middleware de permissões
5. Criar componente de verificação de permissão
6. Implementar logout e renovação de token
7. Criar página de recuperação de senha

COMPONENTES NECESSÁRIOS:
- LoginForm (email, senha, lembrar-me)
- RegisterForm (tipo de usuário, dados básicos)
- PasswordResetForm
- ProtectedRoute (wrapper para rotas protegidas)
- PermissionGate (componente para verificar permissões)
- UserMenu (dropdown com perfil e logout)

ESTADO GLOBAL:
- Store de autenticação com: user, token, isAuthenticated, permissions
- Ações: login, logout, refreshToken, updateUser

CRITÉRIO DE ACEITAÇÃO:
- Usuário consegue fazer login e logout
- Rotas protegidas redirecionam se não autenticado
- Componentes respeitam permissões do usuário
- Token é renovado automaticamente antes de expirar
- Sessão expira após timeout configurado
```

---

## PROMPT 3: LAYOUT BASE E NAVEGAÇÃO

```
Criar layout base da aplicação com navegação, header, sidebar e estrutura responsiva.

REQUISITOS:
- Layout responsivo (mobile-first)
- Sidebar colapsável
- Header com menu de usuário e notificações
- Breadcrumbs para navegação
- Footer com informações da empresa

COMPONENTES:
1. Layout Component:
   - Header fixo no topo
   - Sidebar lateral (colapsável)
   - Área de conteúdo principal
   - Footer (opcional)

2. Header:
   - Logo da Ahlex E-proc Light
   - Barra de busca global (placeholder)
   - Ícone de notificações com badge de contador
   - Menu do usuário (dropdown)
   - Botão de toggle sidebar (mobile)

3. Sidebar:
   - Menu de navegação principal:
     * Dashboard
     * Requisições (Requests)
     * Propostas (Proposals)
     * Empresas (Companies)
     * Notificações
     * Configurações (se ADMIN)
   - Indicador de item ativo
   - Colapsar/expandir (desktop)
   - Menu hambúrguer (mobile)

4. Breadcrumbs:
   - Componente reutilizável
   - Mostrar caminho: Home > Módulo > Página
   - Links clicáveis

5. Footer:
   - Links úteis
   - Versão da aplicação
   - Copyright

ESTILIZAÇÃO:
- Usar Tailwind CSS
- Tema: cores corporativas (azul/verde profissional)
- Dark mode (opcional para MVP)
- Animações suaves em transições

RESPONSIVIDADE:
- Desktop: Sidebar sempre visível (colapsável)
- Tablet: Sidebar oculta por padrão, abre via botão
- Mobile: Sidebar como drawer/overlay

CRITÉRIO DE ACEITAÇÃO:
- Layout funciona em desktop, tablet e mobile
- Navegação entre páginas funciona
- Sidebar colapsa/expande corretamente
- Menu mobile funciona com hambúrguer
- Breadcrumbs aparecem nas páginas internas
```

---

## PROMPT 4: DASHBOARD DE REQUESTS

```
Implementar dashboard completo de requisições (Requests) conforme especificação RF-15 a RF-24 e RF-REQ-01 a RF-REQ-10.

FUNCIONALIDADES PRINCIPAIS:
1. Cards de KPIs (RF-REQ-01):
   - Requisições Ativas (total, comparativo com período anterior)
   - Requisições Pendentes de Aprovação (quantidade, valor total)
   - Economia Gerada (valor total, % vs meta)
   - Fornecedores Participantes (número único, novos no período)

2. Tabela de Requisições (RF-REQ-02):
   - Colunas: ID, Título, Tipo (RFP/RFQ/RFI), Status, Data Criação, Prazo Final, Valor Estimado, Nº Propostas, Responsável, Ações
   - Status com badges coloridos: Rascunho, Aberta, Em Negociação, Fechada, Cancelada

3. Filtros (RF-REQ-03):
   - Por Status (dropdown multi-seleção)
   - Por Tipo (RFP, RFQ, RFI)
   - Por Período (Hoje, Esta Semana, Este Mês, Personalizado)
   - Por Responsável
   - Por Valor (faixas: < 10k, 10k-50k, 50k-100k, > 100k)
   - Por Categoria

4. Busca (RF-REQ-04):
   - Busca textual em ID, título, descrição, fornecedores
   - Autocomplete com sugestões
   - Busca avançada (modal)

5. Gráficos (RF-REQ-06):
   - Requisições por Status (pizza ou barras)
   - Evolução Temporal (linha - criadas, fechadas, canceladas)
   - Requisições por Categoria (barras horizontais - top 10)
   - Performance de Ciclo (gauge - tempo médio vs meta)

6. Ações Rápidas (RF-REQ-07):
   - Botão "+ Nova Requisição"
   - Botão "+ Nova RFP"
   - Botão "+ Nova RFQ"
   - Botão "Importar" (CSV/Excel)
   - Botão "Exportar" (CSV, Excel, PDF)

7. Alertas e Notificações (RF-REQ-08):
   - Badges de notificação para requisições com prazo vencendo
   - Widget de atividades recentes

PÁGINA: /requests ou /dashboard/requests

COMPONENTES:
- RequestsDashboard (página principal)
- KPICard (componente reutilizável para cards)
- RequestsTable (tabela com paginação)
- RequestsFilters (barra de filtros)
- RequestsChart (componente de gráficos - usar Chart.js ou Recharts)
- QuickActions (barra de ações rápidas)
- RecentActivity (widget de atividades)

ESTADO:
- Store de requests com: lista, filtros, paginação, loading
- Ações: fetchRequests, filterRequests, createRequest, updateRequest

CRITÉRIO DE ACEITAÇÃO:
- Dashboard carrega e exibe dados
- Filtros funcionam corretamente
- Busca retorna resultados relevantes
- Gráficos são interativos
- Ações rápidas abrem formulários corretos
- Responsivo em mobile
```

---

## PROMPT 5: GESTÃO DE EMPRESAS/FORNECEDORES

```
Implementar módulo completo de gestão de empresas/fornecedores conforme RF-07 a RF-14, RF-COMP-01 a RF-COMP-15 e RF-FORM-01 a RF-FORM-17.

FUNCIONALIDADES:

1. Lista de Empresas (companies):
   - Tabela com: Nome, CNPJ, Tipo (Fornecedor/Comprador), Status, Categorias, Ações
   - Filtros: Status, Tipo, Categoria, Região
   - Busca por nome, CNPJ
   - Ações: Ver Perfil, Editar, Homologar/Desabilitar

2. Formulário de Adicionar Empresa (companies-add):
   - Etapa 1: Informações Básicas
     * Nome da Empresa* (obrigatório)
     * CNPJ/ID Fiscal* (obrigatório, validação em tempo real)
     * Razão Social* (obrigatório)
     * Nome Fantasia (opcional)
     * Tipo de Empresa* (Fornecedor | Comprador | Ambos)
     * País*, Estado*, Cidade*
   - Etapa 2: Informações de Contato
     * Contato Principal (nome, cargo, email, telefone)
     * Endereço completo (CEP com busca automática)
   - Etapa 3: Categorias e Especialidades
     * Seleção múltipla de categorias
     * Tags livres
   - Etapa 4: Documentos Iniciais
     * Upload de documentos (drag & drop)
     * Validação de tipo e tamanho
   - Indicador de progresso
   - Validação em tempo real
   - Salvar como rascunho

3. Perfil de Empresa (company-profile):
   - Aba 1: Visão Geral
     * Dados cadastrais completos
     * Informações de contato
     * Informações financeiras
     * Categorias de atuação
   - Aba 2: Documentos e Certificações
     * Lista de documentos por categoria
     * Status de validade
     * Upload/renovação de documentos
     * Alertas de vencimento
   - Aba 3: Histórico de Transações
     * Tabela de transações
     * Filtros por período, tipo, status
     * Métricas de performance
   - Aba 4: Avaliações e Ratings
     * Notas: Qualidade, Prazo, Comunicação, Preço, Nota Geral
     * Histórico de avaliações
     * Gráficos de tendência
   - Aba 5: Contatos e Equipe
     * Lista de contatos
     * Adicionar/editar contatos
   - Aba 6: Configurações
     * Preferências de notificação
     * Preferências comerciais
     * Controle de acesso

PÁGINAS:
- /companies (lista)
- /companies/add (formulário)
- /companies/:id (perfil)

COMPONENTES:
- CompaniesList (página de lista)
- CompanyForm (formulário multi-etapas)
- CompanyProfile (página de perfil com abas)
- DocumentUpload (componente de upload)
- RatingDisplay (exibição de avaliações)
- ContactsList (lista de contatos)

VALIDAÇÕES:
- CNPJ: algoritmo de validação + busca automática na Receita Federal
- Email: formato válido
- CEP: validação e busca automática de endereço
- Documentos: tipo e tamanho máximo

CRITÉRIO DE ACEITAÇÃO:
- Lista de empresas carrega e filtra corretamente
- Formulário valida em tempo real
- Upload de documentos funciona
- Perfil exibe todas as abas com dados
- Validação de CNPJ funciona
- Responsivo em mobile
```

---

## PROMPT 6: GESTÃO DE PROPOSTAS

```
Implementar módulo completo de gestão de propostas conforme RF-30 a RF-35, RF-PROP-01 a RF-PROP-09.

FUNCIONALIDADES:

1. Lista de Propostas:
   - Tabela com: ID, Fornecedor, RFP Associada, Status, Valor Total, Data Envio, Ações
   - Filtros: Status, Fornecedor, RFP, Período, Valor
   - Busca por ID, fornecedor, RFP

2. Visualização de Proposta (proposal/:id):
   - Seção: Informações Gerais
     * ID da RFP, Título, Tipo, Datas, Versão
   - Seção: Itens da Proposta
     * Tabela com: Item, Quantidade, Unidade, Preço Unitário, Preço Total, Prazo, Condições, Observações
     * Totalizadores: Subtotal, Impostos, Frete, Descontos, Total Geral
   - Seção: Anexos e Documentos
     * Lista de documentos com download
   - Seção: Histórico de Versões
     * Timeline de versões
   - Seção: Comunicação e Negociação
     * Chat/mensagens
     * Histórico de negociações

3. Estados da Proposta:
   - DRAFT (Rascunho): Editar, Salvar, Enviar, Excluir
   - SUBMITTED (Enviada): Visualizar, Solicitar Revisão (se permitido)
   - NEGOTIATING (Em Negociação): Editar, Responder, Aceitar, Rejeitar
   - REVISED (Revisada): Visualizar, Enviar Nova Versão
   - ACCEPTED (Aceita): Visualizar, Gerar Contrato
   - REJECTED (Rejeitada): Visualizar, Solicitar Feedback
   - WITHDRAWN (Retirada): Visualizar (somente leitura)
   - AWARDED (Vencedora): Visualizar, Confirmar Aceitação, Gerar Documentos

4. Comparação de Propostas:
   - Seleção múltipla de propostas
   - Visualização lado-a-lado em tabela
   - Destaque visual: melhor preço (verde), melhor prazo (azul), não conformidades (vermelho)
   - Filtros por item específico
   - Exportação: PDF comparativo, Excel

5. Ações Contextuais:
   - Baseadas no estado da proposta
   - Baseadas no perfil do usuário
   - Validações antes de ações críticas

PÁGINAS:
- /proposals (lista)
- /proposals/:id (detalhamento)
- /proposals/compare (comparação - query params: ?ids=1,2,3)

COMPONENTES:
- ProposalsList (página de lista)
- ProposalDetail (página de detalhamento)
- ProposalItemsTable (tabela de itens)
- ProposalComparison (comparação lado-a-lado)
- ProposalStatusBadge (badge de status)
- ProposalActions (menu de ações contextuais)
- ProposalTimeline (histórico de versões)

VALIDAÇÕES:
- Todos os campos obrigatórios preenchidos
- Preços válidos (não negativos)
- Prazo de entrega não pode ser anterior à data atual
- Pelo menos um item presente
- Tamanho total de anexos não excede limite

CRITÉRIO DE ACEITAÇÃO:
- Lista de propostas carrega e filtra
- Detalhamento exibe todas as seções
- Estados controlam ações disponíveis
- Comparação funciona com múltiplas propostas
- Validações impedem ações inválidas
- Histórico de versões é imutável
```

---

## PROMPT 7: CENTRAL DE NOTIFICAÇÕES

```
Implementar central completa de notificações conforme RF-36 a RF-40, RF-NOT-01 a RF-NOT-12.

FUNCIONALIDADES:

1. Tipos de Notificação:
   - Requisições: nova criada, atualizada, prazo vencendo, cancelada, adjudicada
   - Propostas: nova recebida, atualizada, aceita, rejeitada, revisão solicitada
   - Negociações: nova mensagem, rodada iniciada/encerrada, termos aceitos/rejeitados
   - Aprovações: aguardando, aprovada, rejeitada, delegação recebida
   - Fornecedores: novo cadastrado, homologado, rejeitado, documento vencendo/vencido
   - Sistema: manutenção, atualizações, alterações de permissões, alertas de segurança

2. Interface da Central:
   - Filtros: Categoria, Status (Todas, Não Lidas, Lidas, Arquivadas), Período
   - Busca textual
   - Botão "Marcar Todas como Lidas"
   - Botão "Limpar Notificações Lidas"
   - Agrupamento: Por Data, Por Categoria, Por Status

3. Cards de Notificação:
   - Ícone/Tipo (visual diferenciado por categoria)
   - Título da notificação
   - Descrição/Resumo
   - Data/Hora
   - Badge "Não Lida" (se aplicável)
   - Ação rápida (botão contextual)
   - Menu de ações (três pontos)

4. Ações:
   - Clique na notificação → Navega para tela relacionada
   - Marcar como Lida/Não Lida
   - Arquivar
   - Excluir
   - Configurar Preferências (para este tipo)
   - Seleção múltipla para ações em lote

5. Preferências de Notificação:
   - Canais: In-App (sempre), Email, Push, SMS
   - Configuração por tipo de notificação
   - Frequência: Imediato, Resumo Diário, Resumo Semanal
   - Horários de silêncio

6. Indicadores Visuais:
   - Badge de contador no ícone de notificações (header)
   - Cor diferenciada por urgência (vermelho = urgente)
   - Estados: não lida (fundo destacado, negrito), lida (normal), arquivada (opacidade reduzida)

PÁGINA: /notifications

COMPONENTES:
- NotificationsCenter (página principal)
- NotificationCard (card individual)
- NotificationFilters (barra de filtros)
- NotificationPreferences (modal de preferências)
- NotificationBadge (badge de contador no header)

INTEGRAÇÃO:
- Widget de notificações no header (badge + dropdown)
- Toast/Popup para notificações críticas em tempo real
- Link "Ver Todas" que leva à central completa

ESTADO:
- Store de notificações com: lista, filtros, contador não lidas, loading
- Ações: fetchNotifications, markAsRead, archive, delete, updatePreferences

CRITÉRIO DE ACEITAÇÃO:
- Central exibe todas as notificações
- Filtros funcionam corretamente
- Ações de marcar/arquivar/excluir funcionam
- Badge de contador atualiza em tempo real
- Navegação para telas relacionadas funciona
- Preferências são salvas e aplicadas
```

---

## PROMPT 8: FLUXO RFQ/CHECKOUT HÍBRIDO

```
Implementar fluxo híbrido de RFQ e Checkout Direto conforme RF-60 a RF-65 (Gap 6).

FUNCIONALIDADES:

1. Carrinho de Compras:
   - Lista de itens adicionados
   - Quantidade, preço unitário, preço total por item
   - Totalizadores: Subtotal, Impostos, Frete, Descontos, Total Geral
   - Botões de ação:
     * "Finalizar Compra" (checkout direto) - se permitido por política
     * "Solicitar Orçamento" (RFQ) - sempre disponível

2. Validação para Checkout Direto:
   - Item está no catálogo aprovado
   - Preço já negociado/contratado
   - Valor abaixo do limite configurado
   - Usuário tem permissão
   - Se não atender: apenas botão RFQ disponível

3. Tela de RFQ a partir do Carrinho:
   - Campos obrigatórios:
     * Itens do carrinho (pré-preenchidos, editáveis)
     * Quantidades (editáveis)
     * Prazo esperado de entrega*
     * Justificativa/comentários*
     * Anexos (especificações técnicas, desenhos)
   - Campos opcionais:
     * Fornecedores preferenciais
     * Condições especiais
     * Data limite para resposta
   - Validação antes de enviar
   - Preview antes de confirmar

4. Conversão RFQ → Pedido:
   - Após aprovação do orçamento recebido
   - Botão "Aceitar Orçamento e Finalizar Compra"
   - Conversão automática em pedido
   - Manutenção de histórico (RFQ → Pedido)
   - Preservação de todos os dados

5. Fluxo de Checkout Direto:
   - Validação de política
   - Tela de confirmação
   - Aprovação (se necessário conforme valor/permissões)
   - Confirmação final

PÁGINAS:
- /cart (carrinho)
- /cart/rfq (criar RFQ do carrinho)
- /cart/checkout (checkout direto)
- /rfq/:id/accept (aceitar RFQ e converter em pedido)

COMPONENTES:
- ShoppingCart (página do carrinho)
- CartItem (item do carrinho)
- RFQForm (formulário de RFQ)
- CheckoutForm (formulário de checkout)
- PolicyValidator (validador de políticas)

FLUXO:
```
Carrinho → Escolher: RFQ ou Checkout Direto
    ↓ (RFQ)
RFQ Enviado → Fornecedor Responde → Aprovação → Checkout
    ↓ (Checkout Direto)
Validação de Política → Aprovação (se necessário) → Confirmação
```

CRITÉRIO DE ACEITAÇÃO:
- Carrinho mantém itens ao alternar entre RFQ e checkout
- RFQ gerado a partir do carrinho mantém todos os itens
- Conversão RFQ → Pedido preserva dados e histórico
- Validações de política funcionam corretamente
- Tempo médio de criação de RFQ: < 2 minutos
```

---

## PROMPT 9: CONTROLE DE ORÇAMENTO

```
Implementar controle completo de orçamento e centro de custo conforme RF-66 a RF-73 (Gap 7).

FUNCIONALIDADES:

1. Visibilidade de Orçamento na Criação de Requisição:
   - Exibir: Centro de Custo/Departamento selecionado
   - Orçamento Total do período
   - Orçamento Comprometido (requisições aprovadas pendentes)
   - Orçamento Disponível (calculado em tempo real)
   - Valor Estimado da Requisição atual
   - Saldo Restante após esta requisição
   - Indicadores visuais:
     * Verde: > 20% disponível
     * Amarelo: 10-20% disponível
     * Vermelho: < 10% disponível ou ultrapassado

2. Alertas e Bloqueios:
   - Alerta amarelo: quando requisição consumir > 80% do orçamento
   - Alerta vermelho + bloqueio: quando ultrapassar orçamento
   - Notificação para gestor: quando orçamento < 5%
   - Bloqueios configuráveis:
     * Bloqueio total (não permite criar requisição)
     * Bloqueio com justificativa obrigatória (permite com aprovação especial)
     * Apenas alerta (não bloqueia, apenas informa)

3. Dashboard Financeiro:
   - Cards principais:
     * Orçamento Total por Centro de Custo
     * Gasto Realizado (YTD)
     * Gasto Comprometido (requisições aprovadas)
     * Saldo Disponível
     * % de Utilização
   - Gráficos:
     * Evolução mensal de gastos vs orçamento
     * Comparativo por centro de custo
     * Previsão de esgotamento (baseado em tendência)

4. Associação a Projetos:
   - Campo opcional "Projeto" em requisições
   - Agrupamento de gastos por projeto
   - Relatórios de gasto por projeto
   - Orçamento específico por projeto (se configurado)

PÁGINAS:
- /budget (dashboard financeiro)
- Widget integrado na criação de requisição

COMPONENTES:
- BudgetDashboard (página principal)
- BudgetWidget (widget na criação de requisição)
- BudgetAlert (componente de alertas)
- BudgetChart (gráficos de orçamento)
- ProjectSelector (seletor de projeto)

CÁLCULOS:
- Orçamento Disponível = Orçamento Total - Gasto Realizado - Gasto Comprometido
- % Utilização = (Gasto Realizado + Gasto Comprometido) / Orçamento Total * 100
- Atualização em tempo real (< 5 segundos)

CRITÉRIO DE ACEITAÇÃO:
- Cálculo de orçamento disponível atualiza em < 5 segundos
- Alertas aparecem antes de submeter requisição
- Bloqueios respeitam configurações de política
- Dashboard financeiro carrega em < 3 segundos
- Gráficos são interativos e atualizados
```

---

## PROMPT 10: TEMPLATES E REORDERS

```
Implementar funcionalidades de templates, reorders e pedidos rápidos conforme RF-74 a RF-81 (Gap 8).

FUNCIONALIDADES:

1. Reorder (Comprar Novamente):
   - Botão "Comprar Novamente" em cada requisição anterior
   - Ao clicar:
     * Cria nova requisição com itens da anterior
     * Permite edição antes de enviar
     * Mantém fornecedores (se ainda válidos)
     * Atualiza preços (se disponíveis)
   - Filtros para encontrar requisições:
     * Por período (últimos 30, 60, 90 dias)
     * Por categoria
     * Por fornecedor
     * Por centro de custo

2. Templates de Requisição:
   - Funcionalidade "Salvar como Template":
     * Disponível ao criar/editar requisição
     * Salva: itens, quantidades, fornecedores, categorias
     * Permite nomear template (ex: "Compra Mensal Escritório")
     * Permite categorizar templates
   - Uso de templates:
     * Lista de templates disponíveis na tela inicial
     * Busca de templates
     * Ao selecionar: pré-preenche requisição (editável)

3. Importação em Massa (CSV/Excel):
   - Funcionalidade de upload:
     * Aceita arquivos CSV ou Excel
     * Template de exemplo disponível para download
     * Validação de formato antes de processar
   - Campos suportados no arquivo:
     * SKU/Código do Produto
     * Descrição
     * Quantidade
     * Unidade de Medida
     * Fornecedor (opcional)
     * Centro de Custo (opcional)
     * Observações (opcional)
   - Processamento:
     * Validação linha por linha
     * Relatório de erros (linhas com problema)
     * Preview antes de confirmar
     * Criação de múltiplas requisições ou uma única consolidada

4. Listas Favoritas:
   - Funcionalidade de "Favoritar" produtos:
     * Botão de favorito em cada produto do catálogo
     * Lista de produtos favoritos acessível rapidamente
     * Adicionar favoritos diretamente ao carrinho
   - Listas personalizadas:
     * Criar listas nomeadas (ex: "Material de Escritório")
     * Adicionar produtos a listas
     * Compartilhar listas com outros usuários (se permitido)

PÁGINAS:
- /templates (lista de templates)
- /templates/:id (editar template)
- /favorites (lista de favoritos)
- /import (importação em massa)

COMPONENTES:
- ReorderButton (botão de reorder)
- TemplateList (lista de templates)
- TemplateForm (formulário de template)
- ImportWizard (assistente de importação)
- FavoritesList (lista de favoritos)
- FavoriteButton (botão de favoritar)

VALIDAÇÕES:
- Template deve ter pelo menos um item
- Importação valida formato, SKUs existentes, quantidades válidas
- Relatório de erros detalhado

CRITÉRIO DE ACEITAÇÃO:
- Reorder completo em < 30 segundos
- Templates salvos e carregados em < 2 segundos
- Importação de 100 itens processada em < 10 segundos
- Taxa de erro na importação < 1%
- Favoritos persistem entre sessões
```

---

## PROMPT 11: BUSCA AVANÇADA

```
Implementar busca avançada e filtros facetados conforme RF-105 a RF-111 (Gap 12).

FUNCIONALIDADES:

1. Busca Inteligente:
   - Busca por: SKU, código interno, descrição, atributos técnicos
   - Autocomplete com sugestões em tempo real
   - Correção de erros de digitação (fuzzy search)
   - Busca por sinônimos
   - Resultados:
     * Ordenação por relevância, preço, nome
     * Highlighting de termos buscados
     * Sugestões alternativas se não encontrar

2. Filtros Facetados:
   - Filtros disponíveis:
     * Categoria (multi-seleção)
     * Fornecedor (multi-seleção)
     * Faixa de preço (slider)
     * Disponibilidade (em estoque, sob encomenda)
     * Atributos técnicos (específicos por categoria)
     * Rating/avaliação
     * Contrato ativo (sim/não)
   - Comportamento:
     * Filtros persistem ao navegar
     * Contador de resultados por filtro
     * Limpar filtros (individual ou todos)
     * Salvar combinação de filtros

3. Navegação por Categorias:
   - Árvore de categorias hierárquica
   - Breadcrumbs claros
   - Contador de produtos por categoria
   - Subcategorias expansíveis

4. Performance:
   - Busca retorna resultados em < 1 segundo
   - Filtros aplicados em < 500ms
   - Lazy loading de resultados
   - Cache de buscas frequentes

PÁGINAS:
- /search (página de busca)
- /catalog (catálogo com filtros)
- /catalog/:category (categoria específica)

COMPONENTES:
- SearchBar (barra de busca global)
- SearchResults (página de resultados)
- FacetedFilters (barra de filtros facetados)
- CategoryTree (árvore de categorias)
- ProductCard (card de produto)
- SearchSuggestions (dropdown de sugestões)

ALGORITMO DE BUSCA:
- Índice de busca (pode usar biblioteca como Fuse.js ou implementar próprio)
- Pesos: SKU (alto), nome (médio), descrição (baixo)
- Fuzzy matching para erros de digitação
- Cache de resultados

CRITÉRIO DE ACEITAÇÃO:
- Busca retorna resultados em < 1 segundo
- Filtros aplicados corretamente
- Correção de erros funciona para 80%+ dos casos comuns
- Usuário encontra produto desejado em < 3 tentativas
- Autocomplete funciona em tempo real
- Filtros persistem corretamente
```

---

## PROMPT 12: PERFORMANCE E RESPONSIVIDADE

```
Implementar otimizações de performance, responsividade e acessibilidade conforme RF-119 a RF-128 (Gap 14).

REQUISITOS DE PERFORMANCE:

1. Tempos de Resposta:
   - Carregamento de páginas principais: < 2 segundos
   - Busca: < 1 segundo
   - Filtros: < 500ms
   - Upload de arquivos: Feedback imediato + progresso
   - Validações em tempo real: < 500ms

2. Otimizações:
   - Lazy loading de imagens
   - Code splitting por rota
   - Paginação eficiente (não carregar tudo de uma vez)
   - Cache de dados frequentes
   - Compressão de assets
   - Minificação de CSS/JS
   - Service Worker para cache offline (opcional)

3. Métricas a Monitorar:
   - First Contentful Paint (FCP)
   - Largest Contentful Paint (LCP)
   - Time to Interactive (TTI)
   - Cumulative Layout Shift (CLS)

RESPONSIVIDADE:

1. Breakpoints:
   - Mobile: 375px, 414px (portrait)
   - Tablet: 768px (portrait), 1024px (landscape)
   - Desktop: 1366px, 1920px

2. Adaptações Mobile:
   - Menu hambúrguer
   - Tabelas scrolláveis horizontalmente ou convertidas em cards
   - Formulários empilhados verticalmente
   - Botões com tamanho adequado para touch (min 44x44px)
   - Upload otimizado (câmera)

3. Testes:
   - Testar em dispositivos reais ou emuladores
   - Chrome DevTools Device Mode
   - Responsive Design Mode

ACESSIBILIDADE (WCAG 2.1 Level AA):

1. Navegação por Teclado:
   - Todas as funcionalidades acessíveis via teclado
   - Tab order lógico
   - Focus visível
   - Atalhos de teclado para ações frequentes

2. Leitores de Tela:
   - Labels em todos os campos
   - Textos alternativos em imagens
   - ARIA labels onde necessário
   - Estrutura semântica HTML
   - Testar com NVDA, JAWS, VoiceOver

3. Contraste:
   - Contraste mínimo 4.5:1 para texto normal
   - Contraste mínimo 3:1 para texto grande
   - Ferramenta: WebAIM Contrast Checker

4. Outros:
   - Mensagens de erro claras e próximas ao campo
   - Indicadores de estado (loading, sucesso, erro)
   - Não depender apenas de cor para transmitir informação

IMPLEMENTAÇÃO:

1. Performance:
   - Implementar React.lazy() para code splitting
   - Usar React.memo() para componentes pesados
   - Implementar virtualização para listas longas (react-window)
   - Otimizar imagens (WebP, lazy loading)
   - Implementar debounce em buscas

2. Responsividade:
   - Mobile-first CSS
   - Usar Tailwind breakpoints
   - Testar em múltiplos dispositivos

3. Acessibilidade:
   - Adicionar ARIA attributes
   - Testar com leitores de tela
   - Validar HTML semântico
   - Testar navegação por teclado

FERRAMENTAS:
- Lighthouse (Chrome DevTools) para auditoria
- WebAIM WAVE para acessibilidade
- React DevTools Profiler para performance

CRITÉRIO DE ACEITAÇÃO:
- 95% das páginas carregam em < 3s
- Funcionalidades principais funcionam em mobile
- Conformidade WCAG 2.1 Level AA validada
- Score Lighthouse > 90
- Navegação por teclado funciona completamente
- Leitores de tela conseguem navegar
```

---

## PROMPT 13: ONBOARDING CONTEXTUAL

```
Implementar sistema de onboarding e ajuda contextual conforme RF-112 a RF-118 (Gap 13).

FUNCIONALIDADES:

1. Tour Inicial:
   - Aparece na primeira vez que usuário acessa
   - Destaca funcionalidades principais
   - Pode ser pulado ou refeito depois
   - Progresso salvo (não repete se já completou)
   - Usar biblioteca como react-joyride ou intro.js

2. Checklist de Primeiros Passos:
   - "Complete seu perfil"
   - "Crie sua primeira requisição"
   - "Explore o catálogo"
   - Marcação visual de conclusão
   - Widget na dashboard inicial

3. Tooltips Contextuais:
   - Em campos complexos
   - Em ícones e botões
   - Explicações curtas e claras
   - Aparecem ao hover ou focus
   - Usar componente Tooltip reutilizável

4. Modais de Ajuda:
   - Botão "?" em telas principais
   - Explica funcionalidade da tela
   - Links para documentação completa
   - Pode ser fechado e não aparecer novamente (opcional)

5. Centro de Ajuda:
   - Acessível do menu principal
   - Documentação por tópico
   - Vídeos tutoriais (curtos, < 3 min)
   - Glossário de termos
   - Guias passo-a-passo
   - Busca de conteúdo

6. Feedback de Conteúdo:
   - Botão "Útil/Não Útil" em artigos
   - Permite que admin veja feedback
   - Melhora conteúdo baseado em feedback

IMPLEMENTAÇÃO:

1. Tour Inicial:
   - Usar react-joyride
   - Definir steps para cada funcionalidade principal
   - Salvar estado no localStorage
   - Permitir reiniciar do menu de ajuda

2. Tooltips:
   - Componente Tooltip reutilizável
   - Posicionamento inteligente
   - Suporte a rich content (HTML)

3. Centro de Ajuda:
   - Página /help com categorias
   - Busca de conteúdo
   - Sistema de tags
   - Admin pode adicionar/editar conteúdo

4. Checklist:
   - Widget na dashboard
   - Marcação de tarefas completadas
   - Links diretos para ações

PÁGINAS:
- /help (centro de ajuda)
- /help/:topic (tópico específico)
- /help/glossary (glossário)

COMPONENTES:
- OnboardingTour (tour inicial)
- HelpCenter (centro de ajuda)
- HelpModal (modal de ajuda)
- Tooltip (componente reutilizável)
- FirstStepsChecklist (checklist de primeiros passos)
- HelpSearch (busca de ajuda)

CRITÉRIO DE ACEITAÇÃO:
- 80%+ dos usuários completam onboarding em < 10 minutos
- Redução de 40%+ em tickets de suporte básico
- Usuários conseguem criar primeira requisição sem ajuda externa
- Tooltips aparecem corretamente
- Centro de ajuda é pesquisável e útil
```

---

## GUIA DE USO DOS PROMPTS

### Ordem Recomendada de Implementação

**Sprint 1 (Fundação):**
1. Prompt 1: Setup Inicial
2. Prompt 2: Autenticação e RBAC
3. Prompt 3: Layout Base

**Sprint 2 (Core MVP):**
4. Prompt 4: Dashboard de Requests
5. Prompt 5: Gestão de Empresas
6. Prompt 6: Gestão de Propostas

**Sprint 3 (Completar MVP):**
7. Prompt 7: Central de Notificações
8. Prompt 8: Fluxo RFQ/Checkout
9. Prompt 9: Controle de Orçamento

**Sprint 4 (Melhorias):**
10. Prompt 10: Templates e Reorders
11. Prompt 11: Busca Avançada
12. Prompt 12: Performance
13. Prompt 13: Onboarding

### Dicas de Uso

1. **Copie o prompt completo** - Cada prompt é autocontido
2. **Execute um por vez** - Não tente implementar múltiplos módulos simultaneamente
3. **Valide antes de avançar** - Certifique-se que o critério de aceitação foi atendido
4. **Ajuste conforme necessário** - Os prompts são guias, adapte à sua stack específica
5. **Mantenha a especificação por perto** - Consulte RF-XX quando necessário

### Estrutura de Dados Mock

Para acelerar desenvolvimento, crie dados mock realistas:
- Usuários de teste (todos os perfis)
- Empresas/Fornecedores de exemplo
- Requisições de exemplo (vários estados)
- Propostas de exemplo
- Notificações de exemplo

### Testes

Cada módulo deve ter:
- Testes unitários de componentes críticos
- Testes de integração de fluxos principais
- Validação manual de UX

---

**Fim do Documento**

*Prompts prontos para uso no Replit Agent - Janeiro/2026*
