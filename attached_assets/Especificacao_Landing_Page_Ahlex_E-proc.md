# ESPECIFICAÇÃO DA LANDING PAGE
# AHLEX E-PROC LIGHT
### Requisitos Funcionais e de UX

**Versão 1.0 | Março 2026**

---

## SUMÁRIO

1. [Objetivo e Contexto](#1-objetivo-e-contexto)
2. [Estrutura de Seções](#2-estrutura-de-seções)
3. [Requisitos Funcionais por Seção](#3-requisitos-funcionais-por-seção)
4. [Requisitos de UX e Design](#4-requisitos-de-ux-e-design)
5. [Responsividade](#5-responsividade)
6. [Acessibilidade](#6-acessibilidade)
7. [Performance](#7-performance)
8. [SEO e Meta Tags](#8-seo-e-meta-tags)
9. [Mapa de Interações](#9-mapa-de-interações)
10. [Critérios de Aceitação](#10-critérios-de-aceitação)

---

## 1. OBJETIVO E CONTEXTO

### 1.1 Propósito da Landing Page

A landing page é o primeiro ponto de contato do usuário com a plataforma Ahlex E-proc Light. Seu objetivo principal é **converter visitantes em usuários cadastrados**, comunicando de forma clara e persuasiva:

- O que é a plataforma (procurement B2B com IA)
- Os benefícios quantificáveis (economia de 15-30%, redução de 40% no ciclo)
- A proposta de valor diferenciadora (IA, rapidez, simplicidade)
- Prova social e credibilidade (números, depoimentos)
- Chamadas claras para ação (cadastro / login)

### 1.2 Público-Alvo

| Persona | Perfil | Motivação Principal |
|---------|--------|---------------------|
| **Comprador Corporativo** | Gestor de compras, CPO, diretor de supply chain | Reduzir custos e tempo no ciclo de procurement |
| **Fornecedor** | Empresa que busca novos clientes corporativos | Acessar oportunidades de negócio B2B |
| **Decisor Executivo** | C-Level (CFO, COO, CEO) | ROI comprovado e compliance |

### 1.3 Métricas de Sucesso

- **Taxa de conversão**: Visitante → Cadastro ≥ 5%
- **Bounce rate**: ≤ 40%
- **Tempo na página**: ≥ 90 segundos
- **Scroll depth**: ≥ 75% dos visitantes alcançam a seção CTA final

---

## 2. ESTRUTURA DE SEÇÕES

A landing page é composta por **9 seções** organizadas em fluxo narrativo de persuasão:

```
┌─────────────────────────────────────┐
│  1. HEADER / NAVEGAÇÃO              │  ← Identidade + Acesso rápido
├─────────────────────────────────────┤
│  2. HERO                            │  ← Proposta de valor + CTA principal
├─────────────────────────────────────┤
│  3. BARRA DE MÉTRICAS              │  ← Prova social em números
├─────────────────────────────────────┤
│  4. RECURSOS PRINCIPAIS             │  ← O que a plataforma faz
├─────────────────────────────────────┤
│  5. COMO FUNCIONA                   │  ← Jornada em 3-4 passos
├─────────────────────────────────────┤
│  6. DIFERENCIAIS / IA               │  ← Por que escolher Ahlex
├─────────────────────────────────────┤
│  7. DEPOIMENTOS / PROVA SOCIAL      │  ← Credibilidade
├─────────────────────────────────────┤
│  8. CTA FINAL                       │  ← Conversão
├─────────────────────────────────────┤
│  9. FOOTER                          │  ← Links institucionais
└─────────────────────────────────────┘
```

---

## 3. REQUISITOS FUNCIONAIS POR SEÇÃO

### 3.1 Header / Navegação

**RF-LP-001**: O header deve ser fixo (sticky) no topo da página com efeito de backdrop blur.

**RF-LP-002**: Deve conter:
- Logo Ahlex E-proc (ícone + texto) alinhado à esquerda
- Menu de navegação com links âncora para as seções: "Recursos", "Como Funciona", "Diferenciais", "Depoimentos"
- Botão "Entrar" (login) à direita, estilo primário

**RF-LP-003**: Em mobile, o menu colapsa em um ícone hamburger com drawer lateral.

**RF-LP-004**: O header deve ter fundo branco semi-transparente (`bg-white/80`) com `backdrop-blur-sm`.

**RF-LP-005**: Ao rolar a página, o header deve ganhar uma sombra sutil (`shadow-sm`) para indicar elevação.

| Elemento | data-testid | Ação |
|----------|------------|------|
| Logo | `link-logo` | Scroll to top |
| Link Recursos | `link-nav-recursos` | Scroll to #recursos |
| Link Como Funciona | `link-nav-como-funciona` | Scroll to #como-funciona |
| Link Diferenciais | `link-nav-diferenciais` | Scroll to #diferenciais |
| Botão Entrar | `button-login` | Redireciona para `/api/login` |
| Menu Hamburger (mobile) | `button-mobile-menu` | Abre drawer de navegação |

---

### 3.2 Hero Section

**RF-LP-006**: Exibir título principal em duas linhas:
- Linha 1: "Plataforma Inteligente de" (cor: Ahlex Navy `#003467`)
- Linha 2: "Compras B2B" (cor: Ahlex Green `#3DDE59`)

**RF-LP-007**: Subtítulo descritivo em até 2 linhas, cor `slate-600`, largura máxima de 640px.

**RF-LP-008**: Dois botões de CTA lado a lado:
- **CTA Primário**: "Começar Agora" → redireciona para `/api/login`
  - Estilo: fundo verde `#3DDE59`, texto navy `#003467`, bold
- **CTA Secundário**: "Saiba Mais" → scroll suave até seção de recursos
  - Estilo: outline, borda navy, hover inverte cores

**RF-LP-009**: Elemento visual decorativo à direita do hero (ilustração ou mockup da plataforma) em telas ≥ 1024px. Em mobile, o visual fica abaixo do texto.

**RF-LP-010**: Animação sutil de entrada (fade-in + slide-up) nos elementos do hero ao carregar a página.

| Elemento | data-testid |
|----------|------------|
| Título | `text-hero-title` |
| Subtítulo | `text-hero-tagline` |
| CTA Primário | `button-get-started` |
| CTA Secundário | `button-learn-more` |

---

### 3.3 Barra de Métricas (Social Proof Strip)

**RF-LP-011**: Faixa horizontal com fundo navy `#003467` ou gradiente sutil, exibindo 4 métricas-chave com animação de contagem (count-up):

| Métrica | Valor | Ícone |
|---------|-------|-------|
| Economia média | 15-30% | `TrendingDown` |
| Redução do ciclo | até 40% | `Clock` |
| Fornecedores na rede | 25M+ | `Users` |
| Criação de RFx | < 60s | `Zap` |

**RF-LP-012**: Os números devem ter animação de count-up quando a seção entra no viewport (Intersection Observer).

**RF-LP-013**: Em mobile, as métricas devem ser exibidas em grid 2x2.

| Elemento | data-testid |
|----------|------------|
| Métrica Economia | `metric-savings` |
| Métrica Ciclo | `metric-cycle` |
| Métrica Fornecedores | `metric-suppliers` |
| Métrica RFx | `metric-rfx-speed` |

---

### 3.4 Recursos Principais

**RF-LP-014**: Título de seção "Recursos Principais" + subtítulo descritivo.

**RF-LP-015**: Grid de 6 cards de recursos em layout 3x2 (desktop) / 2x1 (tablet) / 1x1 (mobile):

| Card | Ícone | Título | Descrição |
|------|-------|--------|-----------|
| 1 | `FileText` | Gestão de RFP/RFQ | Crie e gerencie requisições de propostas e cotações com fluxos de aprovação personalizados. |
| 2 | `Users` | Diretório de Fornecedores | Mantenha um catálogo organizado de fornecedores qualificados com avaliações e histórico. |
| 3 | `DollarSign` | Controle de Orçamento | Acompanhe gastos em tempo real, defina limites e otimize seu orçamento de compras. |
| 4 | `Shield` | Segurança & Compliance | Processos auditáveis com trilha completa de aprovações e conformidade regulatória. |
| 5 | `Zap` | Automação Inteligente | Automatize tarefas repetitivas e acelere o ciclo de compras com IA e workflows inteligentes. |
| 6 | `BarChart3` | Analytics & Relatórios | Dashboards personalizados com insights para tomada de decisão estratégica. |

**RF-LP-016**: Cada card deve ter:
- Ícone em container quadrado com fundo colorido (`navy/10` ou `green/20`, alternando)
- Título em semibold, cor navy
- Descrição em regular, cor `slate-600`
- Hover: elevação de sombra (`shadow-lg → shadow-xl`)
- Borda: sem borda visível (`border-0`)

**RF-LP-017**: Animação staggered de entrada nos cards (cada card aparece com delay incremental de 100ms) ao entrar no viewport.

| Elemento | data-testid |
|----------|------------|
| Seção | `section-features` |
| Card RFP | `card-feature-rfp` |
| Card Fornecedores | `card-feature-suppliers` |
| Card Orçamento | `card-feature-budget` |
| Card Segurança | `card-feature-security` |
| Card Automação | `card-feature-automation` |
| Card Analytics | `card-feature-analytics` |

---

### 3.5 Como Funciona

**RF-LP-018**: Seção com 4 passos numerados em layout horizontal (desktop) ou vertical (mobile), conectados por uma linha visual:

| Passo | Ícone | Título | Descrição |
|-------|-------|--------|-----------|
| 1 | `UserPlus` | Cadastre-se | Crie sua conta gratuitamente em poucos minutos. |
| 2 | `MessageSquare` | Descreva sua Necessidade | Use linguagem natural para criar sua requisição com ajuda da IA. |
| 3 | `Search` | Receba Propostas | A IA encontra e convida fornecedores qualificados automaticamente. |
| 4 | `CheckCircle` | Compare e Decida | Analise propostas lado a lado e finalize a melhor negociação. |

**RF-LP-019**: Cada passo deve ter:
- Número circular com fundo verde `#3DDE59` e texto navy
- Ícone abaixo do número
- Título em bold
- Descrição em até 2 linhas
- Linha conectora entre os passos (horizontal em desktop, vertical em mobile)

**RF-LP-020**: Animação sequencial: cada passo revela ao scrollar, criando sensação de progressão.

| Elemento | data-testid |
|----------|------------|
| Seção | `section-how-it-works` |
| Passo 1 | `step-signup` |
| Passo 2 | `step-describe` |
| Passo 3 | `step-proposals` |
| Passo 4 | `step-decide` |

---

### 3.6 Diferenciais / IA

**RF-LP-021**: Seção dividida em dois blocos (texto + visual):
- **Bloco esquerdo** (50%): Título "Powered by IA" + lista de diferenciais com ícones check
- **Bloco direito** (50%): Ilustração ou screenshot da interface de IA da plataforma

**RF-LP-022**: Lista de diferenciais:
1. Criação de RFPs em linguagem natural
2. Descoberta automática de fornecedores qualificados
3. Comparação inteligente de propostas
4. Negociação assistida por IA
5. Insights preditivos de preços e tendências

**RF-LP-023**: Cada item da lista deve ter:
- Ícone `CheckCircle` em verde `#3DDE59`
- Texto em cor foreground
- Animação slide-in da esquerda ao entrar no viewport

**RF-LP-024**: Em mobile, o layout muda para empilhado (texto acima, visual abaixo).

| Elemento | data-testid |
|----------|------------|
| Seção | `section-differentials` |
| Lista de diferenciais | `list-ai-features` |
| Item 1 | `item-ai-nlp` |
| Item 2 | `item-ai-discovery` |
| Item 3 | `item-ai-comparison` |
| Item 4 | `item-ai-negotiation` |
| Item 5 | `item-ai-insights` |

---

### 3.7 Depoimentos / Prova Social

**RF-LP-025**: Carrossel ou grid de 3 depoimentos de clientes (placeholder inicialmente).

**RF-LP-026**: Cada depoimento deve conter:
- Texto do depoimento entre aspas
- Nome do autor
- Cargo e empresa
- Avatar circular (placeholder com iniciais)
- Estrelas de avaliação (5 estrelas)

**RF-LP-027**: Em desktop, exibir 3 cards lado a lado. Em mobile, carrossel horizontal com swipe ou empilhado verticalmente.

**RF-LP-028**: Dados placeholder para v1:

| Nome | Cargo | Empresa | Depoimento |
|------|-------|---------|------------|
| Maria Silva | Diretora de Compras | TechCorp Brasil | "A Ahlex E-proc reduziu nosso ciclo de procurement em 35%. A IA para criação de RFPs é um diferencial incrível." |
| Carlos Mendes | CFO | Indústrias ABC | "Economia real de 22% nos primeiros 6 meses. O controle de orçamento em tempo real mudou nossa gestão." |
| Ana Oliveira | Supply Chain Manager | LogiMax | "A descoberta automática de fornecedores nos conectou a parceiros que nunca teríamos encontrado sozinhos." |

| Elemento | data-testid |
|----------|------------|
| Seção | `section-testimonials` |
| Card 1 | `testimonial-1` |
| Card 2 | `testimonial-2` |
| Card 3 | `testimonial-3` |

---

### 3.8 CTA Final

**RF-LP-029**: Seção com fundo navy `#003467`, texto centralizado:
- Título: "Pronto para transformar suas compras?"
- Subtítulo: "Junte-se a empresas que já economizam tempo e dinheiro com Ahlex E-proc"
- Botão CTA: "Começar Gratuitamente" → `/api/login`

**RF-LP-030**: O botão deve ter estilo verde `#3DDE59` com texto navy, tamanho `lg`, padding horizontal generoso.

**RF-LP-031**: Opcional: adicionar badge "Sem cartão de crédito" ou "Free trial" abaixo do botão para reduzir fricção.

| Elemento | data-testid |
|----------|------------|
| Título CTA | `text-cta-title` |
| Botão CTA | `button-cta-login` |
| Badge trial | `badge-free-trial` |

---

### 3.9 Footer

**RF-LP-032**: Footer com fundo escuro (`slate-900`), contendo:
- Logo Ahlex E-proc
- Copyright com ano dinâmico
- Links de navegação: Termos de Uso, Política de Privacidade, Contato
- Links de redes sociais (ícones)

**RF-LP-033**: Em desktop, layout em 3-4 colunas. Em mobile, empilhado centralmente.

| Elemento | data-testid |
|----------|------------|
| Logo footer | `link-footer-logo` |
| Copyright | `text-footer-copyright` |
| Link Termos | `link-terms` |
| Link Privacidade | `link-privacy` |
| Link Contato | `link-contact` |

---

## 4. REQUISITOS DE UX E DESIGN

### 4.1 Identidade Visual

| Propriedade | Valor | Referência |
|-------------|-------|------------|
| Cor primária (ação) | `#3DDE59` (Ahlex Green) | Design System §2 |
| Cor de estrutura | `#003467` (Ahlex Navy) | Design System §2 |
| Fundo da página | Gradiente `slate-50` → `slate-100` | Atual |
| Fonte headings | Plus Jakarta Sans, Bold | Design System §3 |
| Fonte body | Inter, Regular/Medium | Design System §3 |
| Border radius | 4px base (profissional, geométrico) | Design System §6 |
| Sombras | Sistema de elevação progressiva | Design System §7 |

### 4.2 Hierarquia Visual

```
H1 (Hero)        → 4xl-6xl, Bold, Navy, tracking-tight
H2 (Seção)       → 3xl, Bold, Navy, tracking-tight
H3 (Card título) → xl, Semibold, Navy
Body              → base-lg, Regular, slate-600
CTA principal     → lg, Semibold, green bg, navy text
CTA secundário    → lg, Regular, outline navy
```

### 4.3 Microinterações

| Elemento | Interação | Comportamento |
|----------|-----------|---------------|
| Botões CTA | Hover | Escurecimento do fundo + elevação de sombra |
| Botões outline | Hover | Inversão de cores (fundo navy, texto branco) |
| Cards de recurso | Hover | Transição `shadow-lg → shadow-xl` (300ms ease) |
| Links de navegação | Hover | Sublinhado animado ou mudança de cor |
| Números de métrica | Viewport entry | Count-up de 0 ao valor final (1.5s ease-out) |
| Cards/seções | Viewport entry | Fade-in + slide-up (400ms ease, stagger 100ms) |
| Scroll para seção | Click nav link | Scroll suave com `scroll-behavior: smooth` |

### 4.4 Espaçamento

| Seção | Padding vertical |
|-------|-----------------|
| Header | `py-4` (16px) |
| Hero | `py-20` (80px) |
| Métricas | `py-12` (48px) |
| Recursos | `py-16` (64px) |
| Como Funciona | `py-16` (64px) |
| Diferenciais | `py-16` (64px) |
| Depoimentos | `py-16` (64px) |
| CTA Final | `py-16` (64px) |
| Footer | `py-8` (32px) |

### 4.5 Fluxo de Leitura (Eye-tracking Pattern)

A página segue o padrão F/Z otimizado para scanning rápido:
1. **Logo** (canto superior esquerdo) → **Botão Login** (canto superior direito)
2. **Título Hero** (centro) → **Botões CTA** (centro)
3. **Métricas** (barra horizontal, leitura linear)
4. **Cards de recursos** (grid Z-pattern)
5. **Passos** (leitura sequencial 1→2→3→4)
6. **CTA final** (ponto focal de conversão)

---

## 5. RESPONSIVIDADE

### 5.1 Breakpoints

| Breakpoint | Largura | Classe Tailwind |
|------------|---------|-----------------|
| Mobile | < 640px | default |
| Tablet | ≥ 640px | `sm:` |
| Desktop pequeno | ≥ 768px | `md:` |
| Desktop | ≥ 1024px | `lg:` |
| Desktop grande | ≥ 1280px | `xl:` |

### 5.2 Adaptações por Breakpoint

| Seção | Mobile | Tablet | Desktop |
|-------|--------|--------|---------|
| Header | Logo + hamburger | Logo + menu inline | Logo + menu + botão |
| Hero | Texto empilhado, 1 CTA por linha | 2 CTAs lado a lado | Texto + visual lateral |
| Métricas | Grid 2x2 | Grid 4x1 | Grid 4x1 |
| Recursos | 1 coluna | 2 colunas | 3 colunas |
| Como Funciona | Vertical, timeline | Vertical, timeline | Horizontal, 4 passos |
| Diferenciais | Empilhado | Empilhado | 50/50 lado a lado |
| Depoimentos | 1 card visível (carrossel) | 2 cards | 3 cards |
| Footer | Centralizado, empilhado | 2 colunas | 3-4 colunas |

### 5.3 Tipografia Responsiva

| Elemento | Mobile | Tablet | Desktop |
|----------|--------|--------|---------|
| H1 Hero | `text-3xl` (30px) | `text-4xl` (36px) | `text-5xl`–`text-6xl` (48-60px) |
| H2 Seção | `text-2xl` (24px) | `text-3xl` (30px) | `text-3xl` (30px) |
| Body | `text-base` (16px) | `text-lg` (18px) | `text-lg` (18px) |

---

## 6. ACESSIBILIDADE

### 6.1 Requisitos WCAG 2.1 AA

| Requisito | Implementação |
|-----------|---------------|
| **Contraste** | Texto sobre fundo: ratio ≥ 4.5:1. Texto grande: ratio ≥ 3:1. |
| **Navegação por teclado** | Todos os elementos interativos focáveis com Tab. Focus ring verde visível. |
| **Screen readers** | Atributos `aria-label` em ícones e botões sem texto visível. `role="navigation"` no header. |
| **Imagens** | Alt text descritivo em todas as imagens e ilustrações. |
| **Headings** | Hierarquia semântica correta: h1 > h2 > h3, sem pular níveis. |
| **Links** | Texto de link descritivo (não "clique aqui"). Distinção visual entre links e texto. |
| **Motion** | Respeitar `prefers-reduced-motion` para desabilitar animações. |
| **Landmark roles** | `<header>`, `<main>`, `<section>`, `<footer>` com roles semânticos. |

### 6.2 Contraste Verificado

| Combinação | Ratio | Status |
|------------|-------|--------|
| Navy `#003467` sobre branco `#FFFFFF` | 12.4:1 | ✅ AAA |
| Green `#3DDE59` sobre navy `#003467` | 6.8:1 | ✅ AA |
| Branco `#FFFFFF` sobre navy `#003467` | 12.4:1 | ✅ AAA |
| `slate-600` sobre branco | 5.7:1 | ✅ AA |

---

## 7. PERFORMANCE

### 7.1 Metas

| Métrica | Meta | Medição |
|---------|------|---------|
| LCP (Largest Contentful Paint) | ≤ 2.5s | Core Web Vitals |
| FID (First Input Delay) | ≤ 100ms | Core Web Vitals |
| CLS (Cumulative Layout Shift) | ≤ 0.1 | Core Web Vitals |
| TTI (Time to Interactive) | ≤ 3.5s | Lighthouse |
| Tamanho da página | ≤ 500KB (gzip) | Network tab |

### 7.2 Otimizações

- Fontes: preload das fontes Plus Jakarta Sans e Inter
- Imagens: formato WebP com fallback, lazy loading para imagens below-the-fold
- CSS: Tailwind com purge ativado (apenas classes usadas no bundle)
- JS: Intersection Observer para animações (não scroll listeners)
- Scroll: CSS `scroll-behavior: smooth` ao invés de JS

---

## 8. SEO E META TAGS

### 8.1 Meta Tags Obrigatórias

```html
<title>Ahlex E-proc | Plataforma Inteligente de Compras B2B</title>
<meta name="description" content="Simplifique seu procurement com IA. Gestão de RFP/RFQ, diretório de fornecedores e controle de orçamento. Economia de até 30% em compras indiretas." />
<meta property="og:title" content="Ahlex E-proc | Plataforma Inteligente de Compras B2B" />
<meta property="og:description" content="Simplifique seu procurement com IA. Gestão de RFP/RFQ, diretório de fornecedores e controle de orçamento." />
<meta property="og:type" content="website" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="Ahlex E-proc | Plataforma Inteligente de Compras B2B" />
<meta name="twitter:description" content="Simplifique seu procurement com IA. Gestão de RFP/RFQ, diretório de fornecedores e controle de orçamento." />
```

### 8.2 Estrutura Semântica

- `<header>` com `role="banner"`
- `<main>` envolvendo todo o conteúdo
- `<section>` com `id` para cada bloco (âncoras de navegação)
- `<footer>` com `role="contentinfo"`
- Heading hierarchy: H1 (hero) → H2 (seções) → H3 (cards)

---

## 9. MAPA DE INTERAÇÕES

### 9.1 Fluxos de Navegação

```
Visitante chega na página
    │
    ├─→ [Botão "Entrar"] → /api/login → Autenticação → Dashboard
    │
    ├─→ [Botão "Começar Agora"] → /api/login → Cadastro → Onboarding
    │
    ├─→ [Botão "Saiba Mais"] → Scroll suave até #recursos
    │
    ├─→ [Links do menu] → Scroll suave para seção correspondente
    │
    ├─→ [Botão "Começar Gratuitamente"] → /api/login → Cadastro
    │
    └─→ [Links do footer] → Páginas institucionais (futuro)
```

### 9.2 Mapa Completo de data-testid

| data-testid | Elemento | Tipo | Ação |
|-------------|----------|------|------|
| `text-app-name` | Nome no header | Display | — |
| `link-logo` | Logo clicável | Link | Scroll to top |
| `link-nav-recursos` | Menu item | Link | Scroll to #recursos |
| `link-nav-como-funciona` | Menu item | Link | Scroll to #como-funciona |
| `link-nav-diferenciais` | Menu item | Link | Scroll to #diferenciais |
| `link-nav-depoimentos` | Menu item | Link | Scroll to #depoimentos |
| `button-login` | Botão Login (header) | Botão | `/api/login` |
| `button-mobile-menu` | Hamburger menu | Botão | Toggle drawer |
| `text-hero-title` | Título do hero | Display | — |
| `text-hero-tagline` | Subtítulo do hero | Display | — |
| `button-get-started` | CTA primário hero | Botão | `/api/login` |
| `button-learn-more` | CTA secundário hero | Botão | Scroll to #recursos |
| `metric-savings` | Métrica economia | Display | — |
| `metric-cycle` | Métrica ciclo | Display | — |
| `metric-suppliers` | Métrica fornecedores | Display | — |
| `metric-rfx-speed` | Métrica velocidade RFx | Display | — |
| `section-features` | Seção recursos | Container | — |
| `card-feature-rfp` | Card RFP | Card | — |
| `card-feature-suppliers` | Card Fornecedores | Card | — |
| `card-feature-budget` | Card Orçamento | Card | — |
| `card-feature-security` | Card Segurança | Card | — |
| `card-feature-automation` | Card Automação | Card | — |
| `card-feature-analytics` | Card Analytics | Card | — |
| `section-how-it-works` | Seção como funciona | Container | — |
| `step-signup` | Passo 1 | Display | — |
| `step-describe` | Passo 2 | Display | — |
| `step-proposals` | Passo 3 | Display | — |
| `step-decide` | Passo 4 | Display | — |
| `section-differentials` | Seção diferenciais | Container | — |
| `list-ai-features` | Lista IA | Container | — |
| `section-testimonials` | Seção depoimentos | Container | — |
| `testimonial-1` | Depoimento 1 | Card | — |
| `testimonial-2` | Depoimento 2 | Card | — |
| `testimonial-3` | Depoimento 3 | Card | — |
| `text-cta-title` | Título CTA final | Display | — |
| `button-cta-login` | Botão CTA final | Botão | `/api/login` |
| `badge-free-trial` | Badge trial | Display | — |
| `text-footer-copyright` | Copyright | Display | — |
| `link-terms` | Link Termos | Link | Futura página |
| `link-privacy` | Link Privacidade | Link | Futura página |
| `link-contact` | Link Contato | Link | Futura página |

---

## 10. CRITÉRIOS DE ACEITAÇÃO

### 10.1 Funcional

- [ ] Todas as 9 seções renderizam corretamente
- [ ] Botões de login/cadastro redirecionam para `/api/login`
- [ ] Botão "Saiba Mais" faz scroll suave até a seção de recursos
- [ ] Links de navegação do header fazem scroll suave para as seções correspondentes
- [ ] Menu mobile abre/fecha corretamente com animação
- [ ] Animações de count-up nas métricas funcionam ao entrar no viewport
- [ ] Cards de recursos possuem hover state com elevação de sombra
- [ ] Todos os `data-testid` estão presentes e únicos

### 10.2 Visual / UX

- [ ] Cores aderem ao Design System (Navy `#003467`, Green `#3DDE59`)
- [ ] Tipografia usa Plus Jakarta Sans (headings) e Inter (body)
- [ ] Espaçamento consistente com o sistema de 4px
- [ ] Hierarquia visual clara (H1 > H2 > H3)
- [ ] Contraste de texto atende WCAG AA (ratio ≥ 4.5:1)
- [ ] Microinterações suaves e não intrusivas
- [ ] Animações respeitam `prefers-reduced-motion`

### 10.3 Responsividade

- [ ] Layout correto em mobile (< 640px)
- [ ] Layout correto em tablet (640-1023px)
- [ ] Layout correto em desktop (≥ 1024px)
- [ ] Tipografia escala corretamente por breakpoint
- [ ] Nenhum overflow horizontal em qualquer breakpoint
- [ ] Touch targets ≥ 44px em mobile

### 10.4 Performance

- [ ] LCP ≤ 2.5s
- [ ] CLS ≤ 0.1
- [ ] Lighthouse Performance score ≥ 90

### 10.5 Acessibilidade

- [ ] Navegação completa por teclado (Tab, Enter, Escape)
- [ ] Focus rings visíveis em todos os elementos interativos
- [ ] Atributos ARIA presentes onde necessário
- [ ] Hierarquia de headings semântica (h1→h2→h3)
- [ ] Alt text em imagens e ícones decorativos marcados com `aria-hidden`

---

## APÊNDICE: Comparação com Estado Atual

### Seções existentes na landing page atual:

| Seção | Estado Atual | Estado Especificado | Gap |
|-------|-------------|--------------------|----|
| Header | ✅ Implementado (básico) | Adicionar menu de navegação, hamburger mobile, sombra on-scroll | Médio |
| Hero | ✅ Implementado | Adicionar visual decorativo, animação de entrada | Pequeno |
| Barra de Métricas | ❌ Não existe | Implementar completo | Alto |
| Recursos | ✅ Implementado | Adicionar animação staggered de entrada | Pequeno |
| Como Funciona | ❌ Não existe | Implementar completo | Alto |
| Diferenciais / IA | ❌ Não existe | Implementar completo | Alto |
| Depoimentos | ❌ Não existe | Implementar completo | Alto |
| CTA Final | ✅ Implementado | Adicionar badge "free trial" | Pequeno |
| Footer | ✅ Implementado (básico) | Adicionar links institucionais e redes sociais | Médio |

### Estimativa de Esforço

| Prioridade | Item | Complexidade |
|------------|------|-------------|
| P0 | Barra de Métricas | Média |
| P0 | Seção Como Funciona | Média |
| P0 | Seção Diferenciais/IA | Média |
| P1 | Seção Depoimentos | Baixa |
| P1 | Menu de navegação com âncoras | Baixa |
| P1 | Menu hamburger mobile | Média |
| P2 | Animações de entrada (viewport) | Média |
| P2 | Count-up nas métricas | Baixa |
| P2 | Visual decorativo no hero | Média |
| P3 | Links institucionais no footer | Baixa |
