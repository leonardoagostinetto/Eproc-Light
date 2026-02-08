# ESPECIFICAÇÃO FUNCIONAL

# AHLEX E-PROC LIGHT
### Plataforma de Procurement B2B com IA

**Documento de Análise de Requisitos**  
**Versão 2.0 | Janeiro 2026**

*Elaborado com base em informações públicas do site zinit.com.br*  
*Atualizado com consolidação de 14 gaps críticos baseados em boas práticas de mercado B2B*

---

## SUMÁRIO

1. Visão Geral
2. Módulos e Funcionalidades
3. Perfis de Usuário
4. Fluxos Principais
5. Requisitos Funcionais
   - 5.1 a 5.10: Módulos Originais
   - 5.11: Fluxo de Checkout e RFQ Híbrido (Gap 6)
   - 5.12: Controle de Orçamento e Centro de Custo (Gap 7)
   - 5.13: Templates, Reorders e Pedidos Rápidos (Gap 8)
   - 5.14: Hierarquia Multi-Unidade de Negócio (Gap 9)
   - 5.15: Catálogo Personalizado e Precificação Negociada (Gap 10)
   - 5.16: Portal de Autoatendimento para Fornecedores (Gap 11)
   - 5.17: Busca Avançada e Filtros Facetados (Gap 12)
   - 5.18: Onboarding e Ajuda Contextual (Gap 13)
   - 5.19: Requisitos Não-Funcionais: Performance, Responsividade e Acessibilidade (Gap 14)
6. Integrações e Diferenciais Tecnológicos
7. Pontos em Aberto / Dúvidas Técnicas

---

## 1. VISÃO GERAL

### 1.1 Sobre o Produto

A **Ahlex E-proc Light** é uma plataforma SaaS de procurement (compras corporativas) B2B impulsionada por Inteligência Artificial. O sistema foi projetado para ajudar empresas a executar processos de RFP (Request for Proposal), RFQ (Request for Quotation) e RFI (Request for Information), comparar propostas de fornecedores e gerenciar todo o ciclo de compras indiretas em um único ambiente digital.

O foco principal da plataforma está no chamado "tail spend" — compras indiretas que representam aproximadamente 30% do valor de procurement e 80% das transações, mas são frequentemente negligenciadas por soluções tradicionais como SAP Ariba e Coupa.

### 1.2 Proposta de Valor

- Economia de 15% a 30% em compras indiretas
- Redução de até 40% no tempo do ciclo de procurement
- Conclusão de RFPs até 80% mais rápida
- Implantação em 48 horas, sem necessidade de integração de TI complexa
- Criação de RFx em menos de 60 segundos
- Acesso a rede global com mais de 25 milhões de fornecedores
- 20.000 novos fornecedores integrados por mês

### 1.3 Mercados de Atuação

A plataforma opera globalmente com presença em: Brasil, Estados Unidos, Índia, Indonésia, Malásia, Turquia e região do Golfo (MENA). Cada região possui uma instância localizada do sistema.

### 1.4 Modelo de Negócio

- SaaS com licenciamento flexível
- Modelo de success-fee (taxa por resultado): cliente paga por economia gerada
- Garantia de resultados ou reembolso total
- Procurement-as-a-Service

---

## 2. MÓDULOS E FUNCIONALIDADES

### 2.1 Homologação de Fornecedores (Vendor Management)

Módulo responsável pela qualificação, aprovação e gestão da base de fornecedores.

**Funcionalidades identificadas:**

- Questionários de qualificação personalizados por categoria de produto/serviço
- Base de dados corporativa unificada de fornecedores
- Notificações automáticas para fornecedores durante processo de homologação
- Fluxos de aprovação configuráveis
- Upload de certificados e documentos comprobatórios
- Verificação de fornecedores para participação em concorrências privadas
- Gestão de categorias de fornecimento

### 2.2 Gestão de Concorrências (Sourcing)

Módulo central para criação e gestão de processos de compras competitivas.

#### 2.2.1 Concorrências Abertas

- Ampliação do alcance de fornecedores através de publicação aberta
- Descoberta automática de fornecedores qualificados via IA
- Geração automática de concorrência (substituindo coleta manual de cotações)
- Visibilidade para toda a rede de fornecedores verificados

#### 2.2.2 Concorrências Privadas

- Processos fechados com fornecedores pré-aprovados
- Compras rápidas com parceiros confiáveis
- Negociações com participantes selecionados
- Processos confidenciais com acesso controlado
- Suporte a NDAs (acordos de confidencialidade)

#### 2.2.3 Tipos de Solicitação Suportados

- RFP (Request for Proposal) - Solicitação de Proposta
- RFQ (Request for Quotation) - Solicitação de Cotação
- RFI (Request for Information) - Solicitação de Informação
- Leilões Reversos

### 2.3 Widget de Concorrências

Componente embarcável para transparência e engajamento direto.

- Widgets prontos para implementação em sites corporativos
- Atualizações automáticas de status
- Envolvimento mínimo de equipe de TI
- Opções de personalização de branding (white-label)

### 2.4 Comando por IA (AI Command)

Motor de inteligência artificial para automação de processos.

- Descoberta inteligente de fornecedores (identifica dezenas vs. 3-5 manual)
- Automação de convites e lembretes para fornecedores
- Criação de RFPs através de prompts conversacionais (nível de autonomia: 60%)
- Estruturação automática de documentos de concorrência
- Identificação automática de fornecedores qualificados
- Assistente de negociação multi-round

### 2.5 Análise Automatizada de Propostas

Ferramenta de comparação e avaliação de propostas recebidas.

- Análise instantânea de centenas de itens de linha
- Classificação automática por preço e condições comerciais
- Comparação de fatores não-financeiros (qualidade, prazo, etc.)
- Eliminação de planilhas manuais de comparação
- Benchmark em tempo real

### 2.6 Gestão de Negociação

Centralização da comunicação e negociação com fornecedores.

- Chats organizados por concorrência (substituindo e-mails dispersos)
- Participação de múltiplas áreas da empresa
- Registros arquivados por mais de 3 anos
- Opções flexíveis de controle de acesso
- Negociação multi-round orquestrada

### 2.7 Conformidade e Rastro de Auditoria

Garantia de transparência e preparação para auditorias.

- Registro à prova de alterações (audit trail)
- Linha do tempo completa com aprovações e decisões
- Relatórios exportáveis para auditorias internas e externas
- Fluxos padronizados de avaliação de propostas
- Eliminação de adjudicações opacas

---

## 3. PERFIS DE USUÁRIO

### 3.1 Perfis do Lado Comprador

| Perfil | Descrição | Principais Ações |
|--------|-----------|------------------|
| **CPO (Chief Procurement Officer)** | Executivo responsável pela estratégia de compras. Visão consolidada de economia e performance. | Dashboards executivos, aprovação de políticas, análise de savings |
| **Gerente de Compras** | Gestão tática das operações de procurement e equipe de compradores. | Supervisão de RFPs, aprovação de fornecedores, gestão de equipe |
| **Comprador (Buyer)** | Operador que executa os processos de concorrência no dia a dia. | Criação de RFPs, convite de fornecedores, análise de propostas |
| **Requisitante** | Usuário interno que solicita compras de materiais ou serviços. | Abertura de requisições, acompanhamento de status |
| **Administrador** | Responsável pela configuração e manutenção do sistema. | Gestão de usuários, configuração de fluxos, integrações |

### 3.2 Perfis do Lado Fornecedor

| Perfil | Descrição | Principais Ações |
|--------|-----------|------------------|
| **Representante Comercial** | Profissional que gerencia a participação em concorrências. | Busca de oportunidades, envio de propostas, negociação |
| **Administrador do Fornecedor** | Responsável pelo cadastro e manutenção dos dados da empresa. | Gestão de perfil, upload de documentos, verificação |

---

## 4. FLUXOS PRINCIPAIS

### 4.1 Fluxo de Onboarding - Comprador

1. Acesso ao site e solicitação de demonstração ou teste grátis
2. Criação da conta corporativa
3. Configuração inicial (sem necessidade de integração TI)
4. Treinamento da equipe (poucas horas)
5. Importação opcional de base de fornecedores existente
6. Início das concorrências (pode ser no mesmo dia)

*Tempo estimado até primeiro uso: 48 horas*

### 4.2 Fluxo de Onboarding - Fornecedor

1. Acesso ao portal de fornecedores
2. Criação do perfil da empresa
3. Preenchimento de informações comerciais e categorias de atuação
4. Upload de certificados e casos de sucesso
5. Processo de verificação para concorrências privadas
6. Habilitação para participar de concorrências

*Integração 100% digital*

### 4.3 Fluxo de Criação de RFP

1. Comprador acessa módulo de concorrências
2. Opção A: Criação manual com especificações detalhadas
3. Opção B: Criação via prompt de IA (conversa com agente)
4. Sistema estrutura o documento automaticamente
5. Definição de tipo: aberta ou privada
6. Configuração de prazos e regras
7. IA identifica fornecedores qualificados automaticamente
8. Envio de convites automáticos
9. Publicação da concorrência

*Tempo médio: menos de 60 segundos*

### 4.4 Fluxo de Participação em Concorrência (Fornecedor)

1. Fornecedor recebe notificação/alerta de nova concorrência
2. Busca por categoria, região, volume ou tipo de comprador
3. Análise dos requisitos da RFP
4. Elaboração e envio da proposta na plataforma
5. Participação em rodadas de negociação (se aplicável)
6. Comparação de termos em tela única
7. Acompanhamento do resultado
8. Fechamento de contrato (se vencedor)

### 4.5 Fluxo de Análise e Adjudicação

1. Recebimento das propostas no prazo
2. Análise automatizada pela IA
3. Classificação por preço e critérios não-financeiros
4. Comparação em tempo real (benchmark)
5. Rodadas adicionais de negociação (opcional)
6. Seleção do vencedor pelo comprador
7. Registro completo para auditoria
8. Notificação aos participantes

---

## 5. REQUISITOS FUNCIONAIS

### 5.1 Módulo de Autenticação e Acesso

- **RF-01:** O sistema deve permitir cadastro de novos usuários compradores via formulário
- **RF-02:** O sistema deve permitir cadastro de novos usuários fornecedores via formulário
- **RF-03:** O sistema deve suportar autenticação segura com credenciais
- **RF-04:** O sistema deve permitir recuperação de senha
- **RF-05:** O sistema deve suportar múltiplos perfis de acesso com permissões diferenciadas
- **RF-06:** O sistema deve manter sessões seguras com timeout configurável

### 5.2 Módulo de Gestão de Fornecedores

- **RF-07:** O sistema deve permitir criação de questionários de qualificação customizáveis por categoria
- **RF-08:** O sistema deve manter base de dados unificada de fornecedores
- **RF-09:** O sistema deve enviar notificações automáticas aos fornecedores durante homologação
- **RF-10:** O sistema deve permitir upload de certificados e documentos por fornecedores
- **RF-11:** O sistema deve suportar fluxos de aprovação configuráveis para homologação
- **RF-12:** O sistema deve permitir verificação de fornecedores para acesso a concorrências privadas
- **RF-13:** O sistema deve categorizar fornecedores por produtos/serviços oferecidos
- **RF-14:** O sistema deve permitir que fornecedores criem e editem seus perfis

### 5.3 Módulo de Concorrências

- **RF-15:** O sistema deve permitir criação de RFP, RFQ e RFI
- **RF-16:** O sistema deve suportar concorrências abertas (públicas)
- **RF-17:** O sistema deve suportar concorrências privadas (fechadas)
- **RF-18:** O sistema deve suportar leilões reversos
- **RF-19:** O sistema deve permitir definição de prazos e regras por concorrência
- **RF-20:** O sistema deve permitir anexo de documentos (especificações, NDAs)
- **RF-21:** O sistema deve permitir configuração de critérios de avaliação
- **RF-22:** O sistema deve gerar convites automáticos para fornecedores
- **RF-23:** O sistema deve enviar lembretes automáticos sobre prazos
- **RF-24:** O sistema deve permitir múltiplas rodadas de negociação

### 5.4 Módulo de Inteligência Artificial

- **RF-25:** O sistema deve permitir criação de RFPs via interface conversacional (prompts)
- **RF-26:** O sistema deve identificar automaticamente fornecedores qualificados para cada concorrência
- **RF-27:** O sistema deve estruturar documentos de RFP automaticamente a partir de prompts
- **RF-28:** O sistema deve automatizar envio de convites e lembretes
- **RF-29:** O sistema deve sugerir novos fornecedores baseado em histórico e categoria

### 5.5 Módulo de Análise de Propostas

- **RF-30:** O sistema deve receber e armazenar propostas dos fornecedores
- **RF-31:** O sistema deve analisar automaticamente centenas de itens de linha
- **RF-32:** O sistema deve classificar propostas por preço automaticamente
- **RF-33:** O sistema deve permitir comparação de fatores não-financeiros
- **RF-34:** O sistema deve apresentar benchmark em tempo real
- **RF-35:** O sistema deve permitir visualização comparativa em interface unificada

### 5.6 Módulo de Comunicação

- **RF-36:** O sistema deve fornecer chat organizado por concorrência
- **RF-37:** O sistema deve permitir participação de múltiplas áreas em uma negociação
- **RF-38:** O sistema deve arquivar registros de comunicação por no mínimo 3 anos
- **RF-39:** O sistema deve permitir controle de acesso granular às conversas
- **RF-40:** O sistema deve enviar notificações de novas mensagens

### 5.7 Módulo de Auditoria e Compliance

- **RF-41:** O sistema deve manter registro imutável (audit trail) de todas as ações
- **RF-42:** O sistema deve registrar linha do tempo de aprovações e decisões
- **RF-43:** O sistema deve permitir exportação de relatórios para auditoria
- **RF-44:** O sistema deve garantir rastreabilidade completa do processo de seleção
- **RF-45:** O sistema deve suportar fluxos padronizados de avaliação

### 5.8 Módulo de Integração

- **RF-46:** O sistema deve disponibilizar API aberta para integração
- **RF-47:** O sistema deve suportar integração com SAP
- **RF-48:** O sistema deve suportar integração com Oracle
- **RF-49:** O sistema deve permitir publicação automática de concorrências via API
- **RF-50:** O sistema deve permitir centralização de propostas recebidas via integração
- **RF-51:** O sistema deve garantir integridade de dados nas integrações

### 5.9 Módulo de Widget Embarcável

- **RF-52:** O sistema deve fornecer widgets prontos para implementação em sites externos
- **RF-53:** O sistema deve atualizar widgets automaticamente com novas concorrências
- **RF-54:** O sistema deve permitir customização de branding dos widgets

### 5.10 Portal do Fornecedor

- **RF-55:** O sistema deve permitir busca de concorrências por categoria
- **RF-56:** O sistema deve permitir filtro por região, volume e tipo de comprador
- **RF-57:** O sistema deve enviar alertas sobre novas concorrências relevantes
- **RF-58:** O sistema deve permitir envio de propostas diretamente na plataforma
- **RF-59:** O sistema deve permitir acompanhamento de resultados das concorrências

### 5.11 Fluxo de Checkout e RFQ Híbrido

- **RF-60:** O sistema deve permitir alternância entre "Solicitar Orçamento (RFQ)" e "Checkout Direto" no mesmo fluxo de compra
- **RF-61:** O sistema deve exibir botões de ação no carrinho: "Finalizar Compra" (checkout direto) e "Solicitar Orçamento" (RFQ)
- **RF-62:** O sistema deve validar critérios para exibir checkout direto: item no catálogo aprovado, preço negociado, valor abaixo do limite, permissão do usuário
- **RF-63:** O sistema deve permitir criação de RFQ a partir do carrinho com itens pré-preenchidos
- **RF-64:** O sistema deve permitir conversão automática de RFQ aprovado em pedido, mantendo histórico completo
- **RF-65:** O sistema deve preservar itens do carrinho ao alternar entre RFQ e checkout direto

### 5.12 Controle de Orçamento e Centro de Custo

- **RF-66:** O sistema deve exibir visibilidade de orçamento em tempo real na criação de requisições
- **RF-67:** O sistema deve mostrar orçamento total, comprometido e disponível por centro de custo/departamento
- **RF-68:** O sistema deve calcular e exibir saldo restante após a requisição atual
- **RF-69:** O sistema deve emitir alertas visuais quando requisição consumir > 80% do orçamento (amarelo) ou ultrapassar (vermelho)
- **RF-70:** O sistema deve permitir bloqueio automático de requisições que ultrapassem orçamento (configurável)
- **RF-71:** O sistema deve fornecer dashboard financeiro com KPIs: orçamento total, gasto realizado, gasto comprometido, saldo disponível, % de utilização
- **RF-72:** O sistema deve permitir associação de requisições a projetos específicos
- **RF-73:** O sistema deve gerar gráficos de evolução mensal de gastos vs orçamento e comparativos por centro de custo

### 5.13 Templates, Reorders e Pedidos Rápidos

- **RF-74:** O sistema deve permitir funcionalidade "Comprar Novamente" a partir de requisições anteriores
- **RF-75:** O sistema deve permitir salvar requisições como templates reutilizáveis com nome e categoria
- **RF-76:** O sistema deve permitir importação em massa de itens via arquivo CSV ou Excel com validação linha por linha
- **RF-77:** O sistema deve fornecer template de exemplo para download de importação em massa
- **RF-78:** O sistema deve permitir criação de listas favoritas de produtos para acesso rápido
- **RF-79:** O sistema deve permitir compartilhamento de listas favoritas entre usuários (se permitido)
- **RF-80:** O sistema deve atualizar preços automaticamente ao reordenar, se disponíveis
- **RF-81:** O sistema deve validar fornecedores ao reordenar e alertar se não mais válidos

### 5.14 Hierarquia Multi-Unidade de Negócio

- **RF-82:** O sistema deve suportar estrutura hierárquica: Empresa Matriz → Filiais/Unidades → Departamentos → Projetos
- **RF-83:** O sistema deve permitir configuração de orçamento próprio por nível hierárquico
- **RF-84:** O sistema deve permitir políticas de aprovação específicas por unidade de negócio
- **RF-85:** O sistema deve controlar visibilidade de dados: usuário vê apenas sua unidade (padrão), gestor vê unidade + subordinadas, admin corporativo vê todas
- **RF-86:** O sistema deve fornecer dashboards consolidados por nível hierárquico com agregações corretas
- **RF-87:** O sistema deve permitir transferência de requisições entre unidades (se permitido por política)
- **RF-88:** O sistema deve garantir isolamento de dados entre unidades, exceto quando explicitamente permitido

### 5.15 Catálogo Personalizado e Precificação Negociada

- **RF-89:** O sistema deve exibir catálogo personalizado por conta/cliente mostrando apenas produtos aprovados
- **RF-90:** O sistema deve permitir marcação de produtos como "exclusivos" para conta específica
- **RF-91:** O sistema deve exibir preços negociados destacados, com preço padrão riscado (se houver desconto)
- **RF-92:** O sistema deve suportar tiers de preço por quantidade com cálculo automático no carrinho
- **RF-93:** O sistema deve aplicar descontos automáticos por volume, categoria ou contrato
- **RF-94:** O sistema deve permitir gestão de contratos com fornecedores: produtos cobertos, preços, condições, período de vigência
- **RF-95:** O sistema deve emitir alertas de contrato vencendo (30, 15, 7 dias antes) e bloqueio se vencido (configurável)
- **RF-96:** O sistema deve exibir comparação de preço negociado vs preço de mercado (se disponível) com economia estimada

### 5.16 Portal de Autoatendimento para Fornecedores

- **RF-97:** O sistema deve fornecer dashboard do fornecedor com visão geral: requisições recebidas, propostas enviadas, prazos, notificações
- **RF-98:** O sistema deve exibir métricas de performance do fornecedor: taxa de participação, taxa de vitórias, valor total negociado, avaliação média
- **RF-99:** O sistema deve permitir visualização de status de pedidos: pendente, confirmado, em produção, enviado, entregue
- **RF-100:** O sistema deve permitir upload de notas fiscais e visualização de status de pagamento pelo fornecedor
- **RF-101:** O sistema deve fornecer histórico de pagamentos com download de comprovantes
- **RF-102:** O sistema deve permitir comunicação bidirecional com mensagens por requisição/proposta, arquivadas e pesquisáveis
- **RF-103:** O sistema deve permitir auto-upload e renovação de documentos e certificações pelo fornecedor
- **RF-104:** O sistema deve emitir alertas de documentos vencendo e bloqueio automático se vencido (configurável)

### 5.17 Busca Avançada e Filtros Facetados

- **RF-105:** O sistema deve fornecer busca inteligente por SKU, código interno, descrição com autocomplete e sugestões
- **RF-106:** O sistema deve suportar correção de erros de digitação (fuzzy search) e busca por sinônimos
- **RF-107:** O sistema deve permitir busca por atributos técnicos específicos do produto
- **RF-108:** O sistema deve fornecer filtros facetados: categoria (multi-seleção), fornecedor (multi-seleção), faixa de preço (slider), disponibilidade, atributos técnicos, rating
- **RF-109:** O sistema deve persistir filtros ao navegar entre páginas
- **RF-110:** O sistema deve exibir contador de resultados por filtro e permitir salvar combinações de filtros
- **RF-111:** O sistema deve fornecer navegação hierárquica por categorias com breadcrumbs e contador de produtos

### 5.18 Onboarding e Ajuda Contextual

- **RF-112:** O sistema deve fornecer tour inicial interativo para novos usuários destacando funcionalidades principais
- **RF-113:** O sistema deve fornecer checklist de primeiros passos: completar perfil, criar primeira requisição, explorar catálogo
- **RF-114:** O sistema deve fornecer tooltips contextuais em campos complexos, ícones e botões
- **RF-115:** O sistema deve fornecer modais de ajuda com botão "?" em telas principais explicando funcionalidades
- **RF-116:** O sistema deve fornecer centro de ajuda acessível do menu com documentação por tópico, vídeos tutoriais (< 3 min), glossário e guias passo-a-passo
- **RF-117:** O sistema deve permitir que admin adicione e atualize conteúdo de ajuda com versionamento
- **RF-118:** O sistema deve permitir feedback de usuários sobre conteúdo de ajuda ("útil/não útil")

### 5.19 Requisitos Não-Funcionais: Performance, Responsividade e Acessibilidade

- **RF-119:** O sistema deve carregar páginas principais em < 2 segundos
- **RF-120:** O sistema deve retornar resultados de busca em < 1 segundo
- **RF-121:** O sistema deve aplicar filtros em < 500ms
- **RF-122:** O sistema deve fornecer feedback imediato no upload de arquivos com indicador de progresso
- **RF-123:** O sistema deve validar campos em tempo real com resposta < 500ms
- **RF-124:** O sistema deve ser responsivo e funcional em dispositivos mobile (375x667, 414x896) e tablet (768x1024)
- **RF-125:** O sistema deve permitir aprovação de requisições, visualização de notificações, busca rápida e criação de requisições simples em mobile
- **RF-126:** O sistema deve ser acessível conforme WCAG 2.1 Level AA com navegação completa por teclado
- **RF-127:** O sistema deve suportar leitores de tela (NVDA, JAWS, VoiceOver) com contraste de cores adequado (4.5:1 mínimo)
- **RF-128:** O sistema deve fornecer textos alternativos em imagens, labels em todos os campos e mensagens de erro claras

---

## 6. INTEGRAÇÕES E DIFERENCIAIS TECNOLÓGICOS

### 6.1 Integrações Identificadas

| Sistema | Tipo | Funcionalidade |
|---------|------|----------------|
| **SAP** | ERP | Integração bidirecional para publicação de RFPs e sincronização de dados |
| **Oracle** | ERP | Integração bidirecional para publicação de RFPs e sincronização de dados |
| **Outros ERPs** | ERP | Via API aberta (Open API) |
| **Sites corporativos** | Widget | Embed de widget de concorrências ativas |

### 6.2 Diferenciais Tecnológicos

#### Inteligência Artificial Nativa

- Criação de RFPs por conversação natural (prompts)
- Descoberta automática de fornecedores qualificados
- Negociação multi-round assistida por IA
- Análise automatizada de propostas com classificação inteligente
- Nível de autonomia atual: 60% (com roadmap para autonomia total)

#### Rede Global de Fornecedores

- Base de mais de 25 milhões de fornecedores verificados
- 20.000 novos fornecedores integrados mensalmente
- Média de 5+ fornecedores qualificados por RFP
- Cobertura global: Brasil, EUA, Índia, Indonésia, Malásia, Turquia, MENA

#### Arquitetura Cloud-Native

- SaaS multi-tenant com instâncias regionais
- Infraestrutura country-neutral para rápida expansão
- Implantação em 48 horas sem integração TI
- API aberta para integrações customizadas

### 6.3 Categorias de Produtos/Serviços Suportados

Baseado nas informações públicas, a plataforma suporta diversas categorias de compras indiretas:

- Veículos e equipamentos especializados
- Bens e serviços administrativos e de escritório
- TI: software, hardware e suporte
- Ferramentas industriais e máquinas
- Marketing, mídia e relações públicas
- Manutenção e facilities
- Logística e transporte
- Utilities e energia

---

## 7. PONTOS EM ABERTO / DÚVIDAS TÉCNICAS

Os itens abaixo representam aspectos que não puderam ser totalmente identificados através das informações públicas disponíveis no site e necessitam confirmação com o cliente ou equipe técnica da Ahlex E-proc Light:

### 7.1 Arquitetura e Infraestrutura

- Qual a arquitetura técnica detalhada da plataforma (microserviços, monolito)?
- Quais são os requisitos de infraestrutura para clientes enterprise (on-premise vs cloud)?
- Existe suporte a single sign-on (SSO) e quais provedores são suportados?
- Qual o SLA de disponibilidade garantido?
- Como funciona o modelo de multi-tenancy e isolamento de dados?

### 7.2 Funcionalidades Detalhadas

- Quais são os campos obrigatórios e opcionais em cada tipo de RFx?
- Como funciona o motor de regras para fluxos de aprovação?
- Existe suporte a workflows customizados além dos pré-definidos?
- Quais métricas e KPIs estão disponíveis nos dashboards?
- Como funciona a seleção automática de vencedores mencionada no roadmap?
- Existe funcionalidade de gestão de contratos pós-adjudicação?

### 7.3 Inteligência Artificial

- Quais modelos de IA são utilizados (próprios ou terceiros)?
- Como funciona o treinamento e melhoria contínua dos modelos?
- Quais são os critérios exatos usados na descoberta automática de fornecedores?
- Como a IA lida com categorias específicas de cada indústria?
- Existe suporte a processamento de linguagem natural em português?

### 7.4 Integrações

- Qual a documentação completa da API aberta?
- Existem conectores pré-construídos além de SAP e Oracle?
- Como funciona a sincronização de dados com ERPs (tempo real vs batch)?
- Existe suporte a webhooks para notificações externas?
- Quais são os limites de rate limiting da API?

### 7.5 Segurança e Compliance

- Quais certificações de segurança a plataforma possui (SOC 2, ISO 27001)?
- Como é feita a criptografia de dados em repouso e em trânsito?
- Existe conformidade com LGPD e GDPR?
- Qual a política de backup e disaster recovery?
- Como funciona o controle de acesso baseado em roles (RBAC) detalhadamente?

### 7.6 Comercial e Operacional

- Qual a estrutura detalhada de preços (SaaS + success fee)?
- Quais são os limites de uso por plano (usuários, RFPs, fornecedores)?
- Como é calculada a economia para o modelo de success fee?
- Qual o suporte oferecido (horário, canais, SLA de resposta)?
- Existem serviços profissionais de implementação e consultoria?

### 7.7 Mobile e Acessibilidade

- Existe aplicativo mobile nativo ou apenas acesso web responsivo?
- Quais funcionalidades estão disponíveis em dispositivos móveis?
- A plataforma atende requisitos de acessibilidade (WCAG)?

---

---

## 8. RESUMO DE CONSOLIDAÇÃO DE GAPS

### 8.1 Novos Requisitos Funcionais Adicionados

Esta versão 2.0 consolida **14 gaps críticos** identificados através de análise comparativa com boas práticas de mercado para soluções B2B de compras, resultando em **70 novos requisitos funcionais** (RF-60 a RF-128).

### 8.2 Módulos Adicionados/Expandidos

| Módulo | Requisitos | Gap Original | Prioridade |
|--------|------------|--------------|------------|
| 5.11 - Fluxo de Checkout e RFQ Híbrido | RF-60 a RF-65 | Gap 6 | ALTA |
| 5.12 - Controle de Orçamento | RF-66 a RF-73 | Gap 7 | ALTA |
| 5.13 - Templates e Reorders | RF-74 a RF-81 | Gap 8 | ALTA |
| 5.14 - Hierarquia Multi-Unidade | RF-82 a RF-88 | Gap 9 | MÉDIA |
| 5.15 - Catálogo Personalizado | RF-89 a RF-96 | Gap 10 | MÉDIA |
| 5.16 - Portal Autoatendimento | RF-97 a RF-104 | Gap 11 | MÉDIA |
| 5.17 - Busca Avançada | RF-105 a RF-111 | Gap 12 | ALTA |
| 5.18 - Onboarding Contextual | RF-112 a RF-118 | Gap 13 | MÉDIA |
| 5.19 - Performance e Acessibilidade | RF-119 a RF-128 | Gap 14 | ALTA |

### 8.3 Estatísticas da Especificação

- **Total de Requisitos Funcionais:** 128 (anteriormente 59)
- **Novos Requisitos Adicionados:** 70
- **Módulos Funcionais:** 19 (anteriormente 10)
- **Cobertura de Boas Práticas:** Expandida significativamente

### 8.4 Próximos Passos Recomendados

1. **Validação com Stakeholders:** Revisar novos requisitos com equipe de produto e negócio
2. **Priorização para MVP:** Focar em requisitos de prioridade ALTA (Gaps 6, 7, 8, 12, 14)
3. **Refinamento Técnico:** Detalhar implementação técnica dos novos requisitos
4. **Prototipagem:** Criar wireframes/mockups para novas funcionalidades
5. **Testes de Aceitação:** Definir critérios de teste para cada novo requisito

---

*Fim do Documento*

*Especificação elaborada com base em informações públicas disponíveis em zinit.com.br - Janeiro/2026*  
*Versão 2.0 - Consolidação de gaps críticos baseados em boas práticas de mercado B2B*
