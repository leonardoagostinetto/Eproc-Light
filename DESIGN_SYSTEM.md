# Ahlex E-proc — Design System v1.0

> Documento técnico completo do sistema de design da plataforma Ahlex E-proc.
> Última atualização: 12 de fevereiro de 2026.

---

## Sumário

1. [Fundamentos de Marca](#1-fundamentos-de-marca)
2. [Paleta de Cores](#2-paleta-de-cores)
3. [Tipografia](#3-tipografia)
4. [Tokens de Design (CSS Custom Properties)](#4-tokens-de-design)
5. [Espaçamento e Grid](#5-espaçamento-e-grid)
6. [Border Radius](#6-border-radius)
7. [Sombras (Elevation)](#7-sombras)
8. [Iconografia](#8-iconografia)
9. [Componentes UI](#9-componentes-ui)
10. [Layout e Navegação](#10-layout-e-navegação)
11. [Dark Mode](#11-dark-mode)
12. [Gráficos e Visualização de Dados](#12-gráficos)
13. [Responsividade](#13-responsividade)
14. [Padrões de Acessibilidade](#14-acessibilidade)
15. [Stack Tecnológico](#15-stack-tecnológico)

---

## 1. Fundamentos de Marca

### Identidade Visual
A identidade visual do Ahlex E-proc transmite **confiança corporativa** (azul marinho) combinada com **impacto e inovação** (verde vibrante). O design é limpo, geométrico e profissional, adequado ao contexto B2B de e-procurement.

### Princípios de Design
- **Clareza**: Informações hierarquicamente organizadas, sem ruído visual.
- **Profissionalismo**: Paleta sóbria com acentos estratégicos de cor.
- **Eficiência**: Componentes reutilizáveis e padrões consistentes em todas as telas.
- **Acessibilidade**: Contraste adequado e navegação por teclado em todos os elementos interativos.

---

## 2. Paleta de Cores

### Cores Primárias da Marca

| Papel               | Nome            | HEX       | HSL                  | Pantone   | Uso                                                |
|----------------------|-----------------|-----------|----------------------|-----------|-----------------------------------------------------|
| **Primary Green**    | Ahlex Green     | `#3DDE59` | `130° 71% 55%`       | 2270 C    | CTAs, sucesso, destaques, botões de ação principal  |
| **Dark Blue**        | Ahlex Navy      | `#003467` | `211° 100% 20%`      | 2132 C    | Sidebar, headers, fundos profundos, estrutura       |
| **Neutral Off-White**| Background      | `#F5F5F5` | `0° 0% 96%`          | —         | Fundo geral da aplicação                            |
| **Taupe/Earth**      | Ahlex Taupe     | `#988B7A` | `35° 12% 54%`        | —         | Tons terrosos secundários, variações neutras        |

### Cores Funcionais

| Papel               | HEX       | HSL                | Uso                                    |
|----------------------|-----------|--------------------|----------------------------------------|
| **Destructive/Error**| `#E53E3E` | `0° 84% 60%`      | Erros, exclusões, alertas críticos     |
| **Foreground**       | `#262626` | `0° 0% 15%`       | Texto principal                        |
| **Muted Text**       | `#666666` | `0° 0% 40%`       | Texto secundário, labels, placeholders |
| **Border**           | `#E5E5E5` | `0° 0% 90%`       | Bordas de cards, inputs, separadores   |

### Cores de Gráficos (Charts)

| Token      | HSL               | Cor Resultante | Uso                   |
|------------|--------------------|-----------------|-----------------------|
| `chart-1`  | `130° 71% 55%`    | Verde Ahlex     | Série primária        |
| `chart-2`  | `211° 100% 20%`   | Azul Ahlex      | Série secundária      |
| `chart-3`  | `35° 12% 54%`     | Taupe           | Série terciária       |
| `chart-4`  | `0° 0% 40%`       | Cinza           | Série quaternária     |
| `chart-5`  | `0° 70% 60%`      | Vermelho Alerta | Série de alerta       |

### Sidebar

| Token                        | HSL               | Descrição                       |
|------------------------------|--------------------|---------------------------------|
| `sidebar`                    | `211° 100% 20%`   | Fundo azul marinho escuro       |
| `sidebar-foreground`         | `0° 0% 100%`      | Texto branco                    |
| `sidebar-primary`            | `130° 71% 55%`    | Acentos verdes (ícone ativo)    |
| `sidebar-primary-foreground` | `211° 100% 20%`   | Texto sobre verde               |
| `sidebar-accent`             | `211° 80% 25%`    | Hover state (azul mais claro)   |
| `sidebar-accent-foreground`  | `0° 0% 100%`      | Texto no hover                  |
| `sidebar-border`             | `211° 100% 15%`   | Bordas internas                 |
| `sidebar-ring`               | `130° 71% 55%`    | Focus ring no sidebar           |

---

## 3. Tipografia

### Fontes

| Família              | Tipo            | Carregamento                | Uso                                     |
|----------------------|-----------------|-----------------------------|-----------------------------------------|
| **Plus Jakarta Sans**| Geométrica Sans | Google Fonts (400–800)      | Headings (h1–h6), títulos, destaques    |
| **Inter**            | Neo-Grotesca    | Google Fonts (300–600)      | Body text, UI, labels, parágrafos       |

### Variáveis CSS

```css
--font-sans: 'Inter', sans-serif;
--font-heading: 'Plus Jakarta Sans', sans-serif;
```

### Escala Tipográfica

| Elemento | Fonte             | Peso    | Tracking       | Classe Tailwind             |
|----------|-------------------|---------|----------------|------------------------------|
| h1       | Plus Jakarta Sans | Bold    | `tracking-tight` | `font-heading font-bold`    |
| h2       | Plus Jakarta Sans | Bold    | `tracking-tight` | `font-heading font-bold`    |
| h3       | Plus Jakarta Sans | Semibold| `tracking-tight` | `font-heading font-bold`    |
| h4       | Plus Jakarta Sans | Semibold| `tracking-tight` | `font-heading font-bold`    |
| h5       | Plus Jakarta Sans | Medium  | `tracking-tight` | `font-heading font-bold`    |
| h6       | Plus Jakarta Sans | Medium  | `tracking-tight` | `font-heading font-bold`    |
| Body     | Inter             | Regular | Normal           | `font-sans`                 |
| Label    | Inter             | Medium  | Normal           | `font-sans font-medium`     |
| Caption  | Inter             | Regular | Normal           | `font-sans text-sm`         |
| Small    | Inter             | Regular | Normal           | `font-sans text-xs`         |

### Pesos Carregados

**Inter**: 300 (Light), 400 (Regular), 500 (Medium), 600 (Semibold)
**Plus Jakarta Sans**: 400 (Regular), 500 (Medium), 600 (Semibold), 700 (Bold), 800 (ExtraBold)

### Aplicação Base CSS

```css
@layer base {
  body {
    @apply font-sans antialiased bg-background text-foreground;
  }
  h1, h2, h3, h4, h5, h6 {
    @apply font-heading tracking-tight text-foreground font-bold;
  }
}
```

---

## 4. Tokens de Design (CSS Custom Properties)

Todos os tokens são definidos em `client/src/index.css` usando HSL sem a função `hsl()`, permitindo composição com opacidade via Tailwind.

### Superfícies

| Token                  | Light Mode           | Descrição                   |
|------------------------|----------------------|-----------------------------|
| `--background`         | `0 0% 96%`          | Fundo da aplicação          |
| `--foreground`         | `0 0% 15%`          | Texto principal             |
| `--card`               | `0 0% 100%`         | Fundo de cards              |
| `--card-foreground`    | `0 0% 15%`          | Texto em cards              |
| `--popover`            | `0 0% 100%`         | Fundo de popovers           |
| `--popover-foreground` | `0 0% 15%`          | Texto em popovers           |

### Interação

| Token                       | Light Mode           | Descrição                    |
|-----------------------------|----------------------|------------------------------|
| `--primary`                 | `130 71% 55%`        | Verde — ação principal       |
| `--primary-foreground`      | `211 100% 20%`       | Texto sobre verde            |
| `--secondary`               | `35 12% 90%`         | Fundo secundário (bege)      |
| `--secondary-foreground`    | `0 0% 15%`           | Texto sobre secundário       |
| `--accent`                  | `130 71% 95%`        | Tint verde muito claro       |
| `--accent-foreground`       | `211 100% 20%`       | Texto sobre accent           |
| `--muted`                   | `210 20% 96%`        | Fundo discreto               |
| `--muted-foreground`        | `0 0% 40%`           | Texto secundário             |
| `--destructive`             | `0 84% 60%`          | Vermelho destrutivo          |
| `--destructive-foreground`  | `0 0% 98%`           | Texto sobre destrutivo       |

### Bordas e Foco

| Token       | Light Mode    | Descrição                  |
|-------------|---------------|----------------------------|
| `--border`  | `0 0% 90%`   | Bordas padrão              |
| `--input`   | `0 0% 90%`   | Bordas de inputs           |
| `--ring`    | `130 71% 55%` | Focus ring (verde Ahlex)  |

---

## 5. Espaçamento e Grid

### Sistema de Espaçamento
Baseado no sistema de 4px do Tailwind CSS:

| Token     | Valor  | Uso                            |
|-----------|--------|--------------------------------|
| `1`       | 4px    | Micro espaçamentos             |
| `2`       | 8px    | Gaps internos de componentes   |
| `3`       | 12px   | Padding interno de cards       |
| `4`       | 16px   | Espaçamento padrão             |
| `6`       | 24px   | Espaçamento entre seções       |
| `8`       | 32px   | Margem de seções               |
| `12`      | 48px   | Separação entre blocos         |
| `16`      | 64px   | Padding de página              |

### Grid Layout
- **Layout principal**: Sidebar fixa (largura colapsável) + área de conteúdo fluida.
- **Cards em grid**: `grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4`
- **KPI cards**: `grid grid-cols-2 lg:grid-cols-4 gap-4`
- **Formulários**: Coluna única em mobile, 2 colunas em desktop.

---

## 6. Border Radius

| Token          | Valor                          | Resultado | Uso                          |
|----------------|--------------------------------|-----------|------------------------------|
| `--radius`     | `0.25rem` (4px)                | 4px       | Valor base                   |
| `--radius-sm`  | `calc(var(--radius) - 4px)`    | 0px       | Badges, tags inline          |
| `--radius-md`  | `calc(var(--radius) - 2px)`    | 2px       | Inputs, selects              |
| `--radius-lg`  | `var(--radius)`                | 4px       | Cards, buttons               |
| `--radius-xl`  | `calc(var(--radius) + 4px)`    | 8px       | Modais, dialogs              |

**Filosofia**: Cantos ligeiramente afiados (4px base) criam um feel profissional e geométrico, alinhado com a identidade corporativa. Sem cantos excessivamente arredondados.

---

## 7. Sombras (Elevation System)

| Token          | Valor                                                                   | Uso                          |
|----------------|-------------------------------------------------------------------------|------------------------------|
| `--shadow-sm`  | `0 1px 2px 0 rgb(0 0 0 / 0.05)`                                        | Cards em repouso             |
| `--shadow`     | `0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)`       | Cards com interação          |
| `--shadow-md`  | `0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)`    | Dropdowns, popovers          |
| `--shadow-lg`  | `0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)`  | Modais, dialogs              |
| `--shadow-xl`  | `0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)` | Elementos flutuantes         |

### Hover Elevation
Botões usam as classes utilitárias `hover-elevate` e `active-elevate-2` para microinterações de elevação ao passar o mouse e clicar.

---

## 8. Iconografia

### Biblioteca
**Lucide React** — conjunto de ícones open-source, estilo outline consistente com linhas de 2px.

### Tamanho Padrão
- Ícones em botões: `16×16px` (classe `[&_svg]:size-4`)
- Ícones em sidebar: `20×20px`
- Ícones decorativos: `24×24px`

### Exemplos de Ícones Usados

| Contexto               | Ícone                | Componente Lucide       |
|-------------------------|----------------------|------------------------|
| Transferências          | Setas bidirecionais  | `ArrowRightLeft`       |
| Carregamento            | Spinner              | `Loader2`              |
| Pedidos                 | Pacote               | `Package`              |
| Compras                 | Sacola               | `ShoppingBag`          |
| Ajuda                   | Círculo com ?        | `HelpCircle`           |
| Link externo            | Seta diagonal        | `ExternalLink`         |
| Alerta/Erro             | Círculo com !        | `AlertCircle`          |
| Validação OK            | Círculo com ✓        | `CheckCircle2`         |
| Navegação               | Setas esq/dir        | `ArrowLeft` / `ArrowRight` |

---

## 9. Componentes UI

### Framework de Componentes
**shadcn/ui** — componentes acessíveis construídos sobre Radix UI primitives, estilizados com Tailwind CSS e CVA (Class Variance Authority).

### Inventário Completo de Componentes (56 componentes)

#### Inputs e Formulários
| Componente        | Arquivo               | Descrição                                    |
|-------------------|------------------------|----------------------------------------------|
| `Button`          | `button.tsx`           | 6 variantes + 4 tamanhos                     |
| `Input`           | `input.tsx`            | Campo de texto padrão                        |
| `Textarea`        | `textarea.tsx`         | Campo de texto multi-linha                   |
| `Select`          | `select.tsx`           | Dropdown de seleção (Radix)                  |
| `Checkbox`        | `checkbox.tsx`         | Caixa de marcação                            |
| `Radio Group`     | `radio-group.tsx`      | Grupo de opções exclusivas                   |
| `Switch`          | `switch.tsx`           | Toggle on/off                                |
| `Slider`          | `slider.tsx`           | Controle deslizante                          |
| `Calendar`        | `calendar.tsx`         | Seletor de data                              |
| `Input OTP`       | `input-otp.tsx`        | Campos para código de verificação            |
| `CNPJ Input`      | `cnpj-input.tsx`       | Input customizado com validação de CNPJ      |
| `Form`            | `form.tsx`             | Wrapper de formulário (React Hook Form)      |
| `Field`           | `field.tsx`            | Campo de formulário com label                |
| `Label`           | `label.tsx`            | Rótulo de campo                              |
| `Input Group`     | `input-group.tsx`      | Input com ícone/addon                        |

#### Exibição de Dados
| Componente        | Arquivo               | Descrição                                    |
|-------------------|------------------------|----------------------------------------------|
| `Table`           | `table.tsx`            | Tabela de dados                              |
| `Card`            | `card.tsx`             | Container com header, body, footer           |
| `Badge`           | `badge.tsx`            | Rótulo de status                             |
| `Avatar`          | `avatar.tsx`           | Foto/iniciais de usuário                     |
| `Progress`        | `progress.tsx`         | Barra de progresso                           |
| `Skeleton`        | `skeleton.tsx`         | Placeholder de carregamento                  |
| `Spinner`         | `spinner.tsx`          | Indicador de loading circular                |
| `Empty`           | `empty.tsx`            | Estado vazio com ilustração                  |
| `Separator`       | `separator.tsx`        | Linha divisória                              |
| `Aspect Ratio`    | `aspect-ratio.tsx`     | Container com proporção fixa                 |
| `Chart`           | `chart.tsx`            | Wrapper para gráficos Recharts               |
| `Item`            | `item.tsx`             | Item genérico de lista                       |
| `KBD`             | `kbd.tsx`              | Atalho de teclado visual                     |

#### Navegação
| Componente        | Arquivo                 | Descrição                                   |
|-------------------|--------------------------|---------------------------------------------|
| `Sidebar`         | `sidebar.tsx`            | Navegação lateral colapsável                |
| `Tabs`            | `tabs.tsx`               | Abas de conteúdo                            |
| `Breadcrumb`      | `breadcrumb.tsx`         | Navegação hierárquica                       |
| `Navigation Menu` | `navigation-menu.tsx`    | Menu principal                              |
| `Menubar`         | `menubar.tsx`            | Barra de menu                               |
| `Pagination`      | `pagination.tsx`         | Paginação de listas                         |
| `Command`         | `command.tsx`            | Busca/command palette (⌘K)                  |

#### Overlays e Feedback
| Componente        | Arquivo               | Descrição                                    |
|-------------------|------------------------|----------------------------------------------|
| `Dialog`          | `dialog.tsx`           | Modal de conteúdo                            |
| `Alert Dialog`    | `alert-dialog.tsx`     | Modal de confirmação                         |
| `Sheet`           | `sheet.tsx`            | Painel deslizante lateral                    |
| `Drawer`          | `drawer.tsx`           | Drawer mobile (bottom sheet)                 |
| `Popover`         | `popover.tsx`          | Conteúdo flutuante ancorado                  |
| `Tooltip`         | `tooltip.tsx`          | Dica ao hover                                |
| `Hover Card`      | `hover-card.tsx`       | Card flutuante ao hover                      |
| `Alert`           | `alert.tsx`            | Mensagem inline (info/warning/error)         |
| `Toast / Sonner`  | `sonner.tsx`           | Notificações temporárias (via Sonner)        |
| `Toaster`         | `toaster.tsx`          | Container de toasts                          |
| `Context Menu`    | `context-menu.tsx`     | Menu de contexto (clique direito)            |
| `Dropdown Menu`   | `dropdown-menu.tsx`    | Menu dropdown                                |

#### Layout
| Componente        | Arquivo               | Descrição                                    |
|-------------------|------------------------|----------------------------------------------|
| `Accordion`       | `accordion.tsx`        | Conteúdo colapsável                          |
| `Collapsible`     | `collapsible.tsx`      | Seção retrátil                               |
| `Resizable`       | `resizable.tsx`        | Painéis redimensionáveis                     |
| `Scroll Area`     | `scroll-area.tsx`      | Área de rolagem customizada                  |
| `Carousel`        | `carousel.tsx`         | Carrossel de conteúdo                        |
| `Toggle`          | `toggle.tsx`           | Botão toggle                                 |
| `Toggle Group`    | `toggle-group.tsx`     | Grupo de toggles                             |
| `Button Group`    | `button-group.tsx`     | Agrupamento de botões                        |

### Componentes Customizados do Domínio

| Componente                | Diretório                      | Descrição                                        |
|---------------------------|--------------------------------|--------------------------------------------------|
| `MainLayout`              | `layout/`                      | Layout principal com sidebar + header + content  |
| `SessionTimeoutWarning`   | `layout/`                      | Alerta de expiração de sessão                    |
| `BusinessUnitTree`        | `business-units/`              | Árvore hierárquica de unidades de negócio        |
| `RequestTransferDialog`   | `business-units/`              | Dialog para transferência entre unidades          |
| `ChatPanel`               | `chat/`                        | Painel de comunicação em tempo real              |
| `OnboardingTour`          | `onboarding/`                  | Tour guiado com spotlight overlay                |
| `OnboardingChecklist`     | `onboarding/`                  | Checklist de primeiros passos                    |
| `HelpModal`               | `onboarding/`                  | Modal de ajuda contextual                        |
| `ImportCSVDialog`         | `components/`                  | Importação de dados via CSV/Excel                |
| `ObjectUploader`          | `components/`                  | Upload de arquivos para Object Storage           |
| `AuditLog`                | `audit/`                       | Visualização de log de auditoria                 |
| `BudgetSummary`           | `budget/`                      | Resumo de orçamento com barras visuais           |
| `NegotiationPanel`        | `negotiation/`                 | Interface de negociação assistida por IA          |

### Variantes do Button

```
┌──────────────────────────────────────────────────────────────────┐
│ Variant     │ Visual                                            │
├─────────────┼───────────────────────────────────────────────────┤
│ default     │ Fundo verde (#3DDE59), texto azul escuro, borda  │
│ destructive │ Fundo vermelho, texto branco, borda              │
│ outline     │ Transparente, borda atual, shadow-xs             │
│ secondary   │ Fundo bege claro, texto escuro, borda            │
│ ghost       │ Transparente, sem borda visível                  │
│ link        │ Texto verde, underline no hover                  │
├─────────────┼───────────────────────────────────────────────────┤
│ Size        │ Dimensões                                        │
├─────────────┼───────────────────────────────────────────────────┤
│ default     │ min-h: 36px, px: 16px, py: 8px                   │
│ sm          │ min-h: 32px, px: 12px, text-xs                   │
│ lg          │ min-h: 40px, px: 32px                             │
│ icon        │ 36×36px (quadrado)                                │
└──────────────────────────────────────────────────────────────────┘
```

---

## 10. Layout e Navegação

### Estrutura do Layout Principal

```
┌─────────────────────────────────────────────────────────────┐
│ ┌──────────┐ ┌────────────────────────────────────────────┐ │
│ │          │ │  Header (busca, notificações, avatar)      │ │
│ │          │ ├────────────────────────────────────────────┤ │
│ │ Sidebar  │ │                                            │ │
│ │ (Navy)   │ │  Content Area                              │ │
│ │          │ │  (Background: #F5F5F5)                     │ │
│ │  Logo    │ │                                            │ │
│ │  Menu    │ │  ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐     │ │
│ │  Items   │ │  │ KPI  │ │ KPI  │ │ KPI  │ │ KPI  │     │ │
│ │  (White  │ │  │ Card │ │ Card │ │ Card │ │ Card │     │ │
│ │   text)  │ │  └──────┘ └──────┘ └──────┘ └──────┘     │ │
│ │          │ │                                            │ │
│ │  Green   │ │  ┌────────────────────────────────────┐   │ │
│ │  active  │ │  │  Data Table / Content              │   │ │
│ │  accent  │ │  │  (Card: white, shadow-sm)          │   │ │
│ │          │ │  └────────────────────────────────────┘   │ │
│ └──────────┘ └────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
```

### Sidebar
- **Fundo**: Navy `#003467` (`--sidebar: 211 100% 20%`)
- **Texto**: Branco (`--sidebar-foreground: 0 0% 100%`)
- **Item ativo**: Acento verde (`--sidebar-primary: 130 71% 55%`)
- **Hover**: Azul ligeiramente mais claro (`--sidebar-accent: 211 80% 25%`)
- **Colapsável**: Sim, com toggle
- **Logo**: "ahlex." em texto branco na parte superior

### Header
- Barra de busca global ("Buscar requisições, empresas, propostas...")
- Botão de ajuda contextual (?)
- Ícone de notificações com badge
- Avatar do usuário com dropdown

---

## 11. Dark Mode

O dark mode adapta a paleta para um tema baseado em azul profundo, mantendo o verde vibrante como acento.

### Principais Diferenças

| Token            | Light                | Dark                   |
|------------------|----------------------|------------------------|
| `--background`   | `0 0% 96%` (#F5F5F5) | `211 50% 10%` (Azul escuro) |
| `--card`         | `0 0% 100%` (Branco) | `211 50% 12%` (Azul escuro) |
| `--foreground`   | `0 0% 15%` (Quase preto) | `0 0% 96%` (Quase branco) |
| `--primary`      | `130 71% 55%` (Verde) | `130 71% 55%` (Verde — mantido) |
| `--border`       | `0 0% 90%` (Cinza)   | `211 30% 20%` (Azul)    |
| `--sidebar`      | `211 100% 20%`       | `211 50% 8%` (Mais escuro) |

### Ativação
```css
@custom-variant dark (&:is(.dark *));
```
Classe `.dark` no elemento pai ativa todos os tokens de dark mode.

---

## 12. Gráficos e Visualização de Dados

### Biblioteca
**Recharts** — biblioteca de gráficos React baseada em SVG, usada para dashboards e análises.

### Paleta de Gráficos
Os 5 tokens `--chart-1` a `--chart-5` garantem consistência visual entre todos os gráficos:

```
chart-1: Verde Ahlex    (#3DDE59) → Dados positivos, principais
chart-2: Azul Ahlex     (#003467) → Dados secundários, comparativos
chart-3: Taupe           (#988B7A) → Dados terciários
chart-4: Cinza           (#666666) → Dados de referência
chart-5: Vermelho Alerta (#CC4444) → Dados negativos, alertas
```

### Componente Chart
Wrapper `<Chart>` (em `client/src/components/ui/chart.tsx`) encapsula a integração com Recharts e aplica automaticamente os tokens de cor do tema.

### Páginas com Gráficos
- **Dashboard do Comprador** (`/dashboard`)
- **Dashboard Admin** (`/admin/dashboard`)
- **Dashboard do Fornecedor** (`/supplier/dashboard`)
- **Dashboard Orçamentário** (`/admin/budget-dashboard`)
- **Dashboard de Orçamento** (`/budget`)

---

## 13. Responsividade

### Breakpoints (Tailwind CSS padrão)

| Prefixo | Min-width | Dispositivo         |
|---------|-----------|---------------------|
| `sm`    | 640px     | Mobile grande       |
| `md`    | 768px     | Tablet              |
| `lg`    | 1024px    | Desktop pequeno     |
| `xl`    | 1280px    | Desktop             |
| `2xl`   | 1536px    | Desktop grande      |

### Estratégias Mobile

```css
@media (max-width: 768px) {
  .mobile-table-wrapper  → overflow-x: auto com scroll suave
  .mobile-stack          → flex-direction: column
  .mobile-full-width     → width: 100%
}
```

### Viewport
```html
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1" />
```
`maximum-scale=1` previne zoom indesejado em inputs mobile.

---

## 14. Padrões de Acessibilidade

### Componentes Acessíveis (Radix UI)
Todos os componentes shadcn/ui são construídos sobre Radix UI primitives, que fornecem:
- **ARIA attributes** automáticos
- **Navegação por teclado** completa
- **Focus management** em modais e dropdowns
- **Screen reader** support nativo

### Focus Ring
```css
--ring: 130 71% 55%;  /* Verde Ahlex como focus indicator */
```
Todos os elementos interativos exibem um ring verde ao receber foco via teclado.

### Contraste
- Texto principal (`#262626`) sobre fundo (`#F5F5F5`): ratio ~13:1 (AAA)
- Texto branco sobre sidebar navy (`#003467`): ratio ~12:1 (AAA)
- Texto navy sobre botão verde (`#3DDE59`): ratio ~5.5:1 (AA Large)

### data-testid
Todos os elementos interativos e de exibição significativa possuem `data-testid` para testes automatizados:
- Interativos: `{action}-{target}` (ex: `button-submit`, `input-email`)
- Exibição: `{type}-{content}` (ex: `text-username`, `status-payment`)
- Dinâmicos: `{type}-{description}-{id}` (ex: `card-product-${id}`)

---

## 15. Stack Tecnológico

### Frontend

| Tecnologia             | Versão  | Propósito                                |
|------------------------|---------|------------------------------------------|
| React                  | 19      | Framework de UI                          |
| Tailwind CSS           | 4.x     | Utility-first CSS                        |
| shadcn/ui              | Latest  | Componentes (Radix + Tailwind + CVA)     |
| Wouter                 | Latest  | Roteamento client-side                   |
| Recharts               | Latest  | Gráficos e visualização de dados         |
| Lucide React           | Latest  | Ícones SVG                               |
| React Hook Form        | Latest  | Gerenciamento de formulários             |
| Class Variance Authority (CVA) | Latest | Variantes de componentes          |
| tw-animate-css         | Latest  | Animações CSS via Tailwind               |
| Sonner                 | Latest  | Sistema de toasts/notificações           |

### Backend

| Tecnologia             | Propósito                                |
|------------------------|------------------------------------------|
| Express.js             | Servidor HTTP e API REST                 |
| PostgreSQL (Neon)      | Banco de dados relacional                |
| Drizzle ORM            | ORM type-safe                            |
| Zod                    | Validação de schemas                     |
| OpenAI (gpt-4o-mini)   | IA para RFPs e negociação                |
| WebSocket              | Notificações em tempo real               |
| Replit Auth (OIDC)     | Autenticação                             |
| Replit Object Storage  | Armazenamento de arquivos                |

---

## Referência Rápida de Cores

```
┌────────────────────────────────────────────────────────┐
│                                                        │
│   ███████  #003467  Ahlex Navy (Sidebar, Headers)     │
│                                                        │
│   ███████  #3DDE59  Ahlex Green (CTAs, Success)       │
│                                                        │
│   ███████  #F5F5F5  Background (Off-white)            │
│                                                        │
│   ███████  #FFFFFF  Cards (White)                      │
│                                                        │
│   ███████  #262626  Foreground (Text)                  │
│                                                        │
│   ███████  #988B7A  Taupe (Secondary tone)             │
│                                                        │
│   ███████  #666666  Muted (Secondary text)             │
│                                                        │
│   ███████  #E5E5E5  Borders (Subtle)                   │
│                                                        │
│   ███████  #E53E3E  Destructive (Error/Delete)         │
│                                                        │
└────────────────────────────────────────────────────────┘
```

---

*Documento gerado para o projeto Ahlex E-proc. Manter atualizado conforme evolução do produto.*
