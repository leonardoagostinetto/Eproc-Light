# Ahlex E-proc - B2B E-Procurement SaaS Platform

## Overview
Ahlex E-proc is a comprehensive B2B e-procurement SaaS platform designed to streamline procurement processes for businesses. It offers a dual-sided marketplace connecting buyers and suppliers, supports multi-tenant architecture, and incorporates AI for enhanced efficiency in tasks like RFP creation. The platform is built to comply with Brazilian fiscal regulations and provides sophisticated administrative controls. Its core purpose is to modernize and optimize B2B purchasing, mirroring the capabilities of leading e-procurement solutions.

## User Preferences
- Clean, professional UI design
- Navy blue and green color scheme
- Brazilian Portuguese language
- Focus on e-procurement workflows

## Regras de Governança (OBRIGATÓRIO)
- **Todos os prompts devem ser registrados em PROMPTS.md.** Sem exceção. Após cada implementação, atualizar o arquivo com: data, prompt utilizado, decisões tomadas, arquivos alterados/criados, e resultados de testes.
- Preservar padrões existentes do código ao fazer alterações.
- Mudanças devem ser mínimas e focadas no que foi solicitado.
- Após implementação: resumir o que foi feito, listar arquivos alterados, indicar próximos passos.

## System Architecture
The platform features a multi-tenant design with organization-level isolation and a robust Role-Based Access Control (RBAC) system.

**Key Features and Implementations:**
-   **Multi-Tenancy & RBAC**: Granular permissions across five roles (admin, gestor, comprador, aprovador, requisitante) with enforcement via middleware and frontend hooks.
-   **Authentication System**: OIDC-based authentication (Google, GitHub, Apple, email) with configurable session management.
-   **AI-Assisted RFP Creation**: Leverages AI (gpt-4o-mini) to generate structured RFPs from natural language input in Portuguese, including smart item extraction and interactive editing.
-   **Customizable Qualification Questionnaires**: Template builder for admins supporting various question types, weighted scoring, and a supplier portal for responses.
-   **Document Upload System**: Secure upload and management of supplier documents (compliance, certifications, licenses) with expiration tracking and status management using presigned URLs.
-   **Real-time Notifications**: WebSocket-based notifications for instant updates on key events.
-   **Brazilian Fiscal Compliance**: Integrates CNPJ validation, NCM product codes, CFOP operation codes, and handles interstate ICMS rates and different fiscal regimes.
-   **Proposal Evaluation Workflow**: Provides a detailed view of proposals, side-by-side comparison, and a configurable weighted scoring system.
-   **Advanced Proposal Analysis**: Features a comparison engine for automatic ranking, price classification, non-financial factor comparison, and historical price tracking.
-   **Configurable Approval Workflows**: Multi-step sequential approval flows with admin management, flexible approver types, rule-based selection, and real-time notifications.
-   **Configurable Evaluation Criteria**: Flexible proposal evaluation templates with weighted scoring and various evaluation methods.
-   **Communication System**: A chat system organized by request/tender with multiple channel types, multi-area participation, granular access control, and real-time notifications.
-   **Audit and Compliance System**: Immutable audit log table recording all critical system actions, with an admin audit page for filtering and reporting.
-   **Supplier Portal Module**: A comprehensive portal for opportunity discovery, advanced filtering, configurable alert preferences, and proposal tracking.
-   **Hybrid Checkout/RFQ Flow**: Allows buyers to toggle between direct purchase and RFQ modes in the cart, with contextual actions, validation, and auto-order conversion upon proposal acceptance.
-   **Budget Control System**: Real-time budget visibility, summary displays, balance preview, visual alerts, configurable blocking for budget overruns, and a financial dashboard with analytics.
-   **Templates, Reorders and Quick Orders**: Features for streamlined repeat purchases including reorder functionality, request templates, CSV/Excel import for bulk items, favorite lists, and list sharing.
-   **Multi-Unit Business Hierarchy (RF-82 to RF-88)**: Complete hierarchical organization structure supporting Empresa Matriz → Filiais/Unidades → Departamentos → Projetos. Features include unit-level budgets with rollup, configurable approval policies per unit with inheritance, visibility controls (user sees own unit, manager sees subordinates, admin sees all), consolidated dashboards with aggregations, request transfer workflow between units, and data isolation via unit-based filtering. Frontend includes tree view management (/admin/business-units) with tabs for details, budget, policies, users, and transfers.
-   **Personalized Catalog & Negotiated Pricing (RF-89 to RF-96)**: Complete catalog and pricing management system with personalized catalogs per account showing only approved products (RF-89), exclusive product marking (RF-90), highlighted negotiated prices with strikethrough original (RF-91), quantity-based price tiers with automatic cart calculation (RF-92), automatic volume/category/contract discounts (RF-93), supplier contract management with products, prices, terms, and validity periods (RF-94), contract expiration alerts at 30/15/7 days with configurable blocking (RF-95), and negotiated vs market price comparison with estimated savings (RF-96). Frontend includes ProductCatalogPage (/catalog) and ContractsPage (/admin/contracts).
-   **Product Catalog & Suppliers Separation**: Dedicated pages for product catalog with NCM codes and pricing, and a supplier directory with fiscal details.
-   **Interactive Onboarding System (RF-112 to RF-118)**: Custom tour overlay with spotlight effect and step-by-step navigation per role (buyer/supplier/admin), first-steps checklist with progress tracking, contextual "?" help button on every page, full Help Center page (/help) with tabs (docs, videos, glossary, guides), admin CRUD for help content with versioning, user feedback (useful/not useful), and skip/redo tour functionality. Frontend includes OnboardingTour, OnboardingChecklist, HelpModal components in MainLayout, and HelpCenterPage.
-   **UI/UX**: Professional landing page, buyer dashboard, supplier portal, and "Admin God View" with a visual identity using Navy Blue (#003467) and Green (#3DDE59).

**Technical Implementations:**
-   **Frontend**: React 19, Wouter for routing, Tailwind CSS, shadcn/ui.
-   **Backend**: Express.js, PostgreSQL, Drizzle ORM.
-   **API**: Full CRUD REST endpoints with Zod validation and permission checks.
-   **Database Schema**: Comprehensive PostgreSQL schema for all platform entities.

## External Dependencies
-   **Database**: PostgreSQL with Neon
-   **AI Integration**: OpenAI (via Replit AI Integrations) using `gpt-4o-mini`
-   **Authentication**: Replit Auth (OIDC-based for Google, GitHub, Apple, email)
-   **Object Storage**: Replit App Storage
-   **Styling**: Tailwind CSS
-   **UI Components**: shadcn/ui