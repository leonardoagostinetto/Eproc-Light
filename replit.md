# Ahlex E-proc - B2B E-Procurement SaaS Platform

> **REGRA OBRIGATÓRIA:** Todos os prompts devem ser registrados em `PROMPTS.md` ao final de cada tarefa. Ver seção "Formato para Novos Registros" no final do arquivo PROMPTS.md.

## Overview
Ahlex E-proc is a comprehensive B2B e-procurement SaaS platform, designed to streamline procurement processes for businesses. It offers a dual-sided marketplace connecting buyers and suppliers, supports multi-tenant architecture, and incorporates AI for enhanced efficiency in tasks like RFP creation. The platform is built to comply with Brazilian fiscal regulations and provides sophisticated administrative controls. Its core purpose is to modernize and optimize B2B purchasing, mirroring the capabilities of leading e-procurement solutions like SAP Ariba and Coupa.

## User Preferences
- Clean, professional UI design
- Navy blue and green color scheme
- Brazilian Portuguese language
- Focus on e-procurement workflows

## System Architecture
The platform is built with a multi-tenant design, ensuring organization-level isolation using `organizationId` foreign keys and PostgreSQL-backed sessions with secure cookies. A Role-Based Access Control (RBAC) system is implemented with roles like admin, gestor, comprador, aprovador, and requisitante, governing access to features and data.

**Key Features and Implementations:**
-   **Multi-Tenancy & RBAC**: Granular permissions across 5 roles, enforced via middleware on protected routes and a `usePermissions` hook on the frontend. Admin users have full CRUD capabilities for user and role management.
-   **Authentication System**: Integrates with Replit Auth for OIDC-based authentication (Google, GitHub, Apple, email). It includes session management with auto-logout features and configurable session timeouts per organization (5-480 minutes).
-   **AI-Assisted RFP Creation**: Leverages OpenAI (gpt-4o-mini) to generate structured RFPs from natural language input in Portuguese. It includes smart item extraction, interactive editing, and automatic suggestions for deadlines.
-   **Customizable Qualification Questionnaires**: Features a template builder for admins, supporting five question types (text, multiple_choice, yes_no, numeric, file). It includes a weighted scoring system, a supplier portal for responses, and tracks qualification statuses (Qualificado, Reprovado, Pendente, Em Avaliação). File-type questions integrate with the document upload system.
-   **Document Upload System**: Suppliers can upload compliance documents, certifications, and licenses via a dedicated documents page (/supplier/documents). Uses Replit App Storage with presigned URLs for secure file uploads. Admins can view supplier documents via the suppliers page dropdown menu. Documents have types (certification, license, financial, technical, other), expiration tracking, and status management (active, expired, archived).
-   **Real-time Notifications**: Implemented with WebSockets for instant updates, a notification bell UI component, and various notification types (e.g., proposal received, RFP published, deadline reminders). Notifications are stored in a database and include read/unread status.
-   **Brazilian Fiscal Compliance**: Incorporates CNPJ validation, NCM product codes, CFOP operation codes, and handles interstate ICMS rates. The system includes tax fields (ICMS, IPI, PIS, COFINS) on proposal items and supports different fiscal regimes (Simples Nacional, Lucro Presumido, Lucro Real).
-   **Proposal Evaluation Workflow**: Provides a detailed view of proposals, a side-by-side comparison tool, and a configurable weighted scoring system (e.g., price, quality, delivery, technical). It supports accepting or rejecting proposals with status updates.
-   **Advanced Proposal Analysis (RF-30 to RF-35)**: Complete proposal analysis system. Features include:
    - ComparisonEngine for automatic analysis and ranking of proposals
    - Automatic price classification with visual badges (🥇🥈🥉)
    - Non-financial factors comparison (lead time, coverage, payment terms, freight)
    - Real-time benchmark with historical price tracking (price_history table)
    - Enhanced visualization with summary dashboard and per-item analysis
    - Price history recording when proposals are submitted
    - Admin backfill endpoint for populating historical data
-   **Configurable Approval Workflows (RF-11)**: Full approval workflow system with configurable multi-step sequential flows. Features include:
    - Admin workflow management (/admin/workflows) with visual step builder
    - Flexible approver types: by role, specific user, or cost center manager
    - Rule-based workflow selection (by amount, request type, cost center, department)
    - Approval actions: approve, reject, or delegate to another user
    - Approver inbox (/approvals) with pending approvals and visual progress indicators
    - Request integration with status badges (pending_approval, approved, rejected)
    - Real-time notifications to approvers when their step begins
    - Timeout escalation support (timeoutHours field for future use)
    - Database tables: approval_workflows, approval_steps, approval_rules, approval_instances, approval_actions
-   **Configurable Evaluation Criteria (RF-21)**: Flexible proposal evaluation templates system. Features include:
    - Admin template management (/admin/evaluation-criteria) with visual criteria builder
    - Configurable criteria with categories (price, quality, delivery, technical, custom)
    - Weighted scoring system with min/max score ranges per criterion
    - Evaluation methods: lowest_price, best_value, technical_only
    - Default template support (auto-selection when creating requests)
    - Request integration: templates linked to requests during creation via request_evaluation_config
    - Database tables: evaluation_criteria_templates, evaluation_criteria, request_evaluation_config
-   **Communication System (RF-36 to RF-40)**: Complete chat system organized by request/tender. Features include:
    - Chat organized by request with multiple channel types (internal, external, supplier-specific)
    - Multi-area participation with department tracking (RF-37)
    - 3+ year archival support with retention policy (archivedAt, retentionYears)
    - Granular access control: admin, moderator, participant, view_only roles (RF-39)
    - Real-time WebSocket notifications for new messages (RF-40)
    - Message threading, editing, soft-delete, and mentions support
    - ChatPanel component integrated into RequestDetailPage
    - Database tables: chat_channels, chat_participants, chat_messages
-   **Audit and Compliance System (RF-41 to RF-45)**: Complete audit trail and compliance features. Features include:
    - Immutable audit log table (audit_logs) recording all system actions with timestamps
    - Automatic logging of critical operations: request creation/updates/publish, proposal submission, approval actions
    - AuditService with methods for logging and querying audit data
    - ApprovalTimeline component for visualizing approval history on requests
    - Admin audit page (/admin/audit) with filterable logs table and statistics dashboard
    - CSV export functionality for compliance reporting
    - Filters by entity type, action, date range, and user
    - Full traceability with IP address and user agent tracking
    - Database table: audit_logs with fields for action, entityType, entityId, oldData, newData, userId, organizationId
-   **Supplier Portal Module (RF-55 to RF-59)**: Complete supplier-facing portal for opportunity discovery and proposal management. Features include:
    - **Opportunity Search (RF-55)**: Suppliers can browse all published opportunities with real-time search by keyword
    - **Advanced Filters (RF-56)**: Filter by category, type (RFP/RFQ/RFI), region, and volume range
    - **Alert Preferences (RF-57)**: Configurable notification preferences for new opportunities matching supplier interests (categories, regions, types). Automatic notifications sent when matching requests are published
    - **Proposal Tracking (RF-59)**: Dedicated page (/supplier/my-proposals) showing all submitted proposals with status tracking, statistics dashboard (total, pending, accepted, rejected)
    - API endpoints: GET /api/supplier/opportunities, GET /api/supplier/opportunities/:id, GET/POST/PUT /api/supplier/alert-preferences, GET /api/supplier/my-proposals
    - Database table: supplier_alert_preferences with userId, categories[], regions[], types[], minVolume, maxVolume, active
    - Middleware: extractUserId middleware for supplier endpoints (doesn't require organization)
-   **Hybrid Checkout/RFQ Flow (RF-60 to RF-65)**: Complete hybrid cart system allowing buyers to toggle between direct purchase and RFQ modes. Features include:
    - **Mode Toggle (RF-60)**: Switch component on CartPage to toggle between "Checkout" and "RFQ" modes
    - **Contextual Actions (RF-61)**: Dynamic buttons - "Finalizar Compra" for checkout mode, "Criar Solicitação de Cotação" for RFQ mode
    - **Checkout Validation (RF-62)**: Only items with active contracts (hasContract=true) can proceed to direct checkout; validation warnings displayed for non-contract items
    - **RFQ Creation (RF-63)**: POST /api/cart/rfq endpoint converts cart items to a new Request with type 'rfq', clears cart on success
    - **Auto-Order Conversion (RF-64)**: When a proposal status changes to "accepted", an order is automatically created with all proposal items, including audit log and notification
    - **Mode Preservation (RF-65)**: PATCH /api/cart/mode updates all cart items to new mode while preserving all items (no data loss when switching modes)
    - API endpoints: GET/POST/PUT/DELETE /api/cart, PATCH /api/cart/mode, POST /api/cart/checkout, POST /api/cart/rfq
    - Database tables: cart_items (userId, productId, quantity, mode, hasContract, supplierId, metadata), orders (code, buyerId, supplierId, status, totalAmount, sourceType, proposalId, requestId), order_items
    - CatalogPage integration: "Adicionar" buttons with backend cart persistence and cart badge counter
-   **Budget Control System (RF-66 to RF-73)**: Complete budget visibility and control module. Features include:
    - **Real-time Budget Visibility (RF-66)**: BudgetVisibility component on request creation form displays current available balance, updates dynamically when cost center/value changes
    - **Budget Summary (RF-67)**: Shows total budget, committed amount, spent amount, and available balance per cost center
    - **Balance Preview (RF-68)**: Calculates and displays remaining balance after current request value before submission
    - **Visual Alerts (RF-69)**: Yellow warning alert when utilization exceeds 80%, red critical alert when exceeds 100%
    - **Configurable Blocking (RF-70)**: Automatic request submission blocking when budget is exceeded (configurable per organization via budget_settings)
    - **Financial Dashboard (RF-71)**: Admin dashboard (/admin/budget-dashboard) with KPI cards (total budget, spent, committed, available, utilization %), year selector
    - **Project Association (RF-72)**: Project selector on request creation form, filtered by selected cost center, links requests to specific projects
    - **Monthly Evolution Charts (RF-73)**: Recharts-powered line chart for monthly budget evolution, bar chart for cost center comparison, sortable table of budgets by cost center
    - API endpoints: GET/POST/PUT/DELETE /api/budgets, GET /api/budgets/summary, GET /api/budgets/by-cost-center, GET /api/budgets/monthly-evolution, POST /api/budgets/calculate, GET/PUT /api/budget-settings, GET/POST/PUT/DELETE /api/projects
    - Database tables: budgets (costCenterId, year, month, totalAmount, committedAmount, spentAmount, periodType), projects (costCenterId, name, code, allocatedBudget, spentAmount), budget_settings (warningThreshold, criticalThreshold, blockOnBudgetExceeded)
-   **Product Catalog & Suppliers Separation**: Dedicated pages for a product catalog with NCM codes and pricing, and a supplier directory displaying CNPJ, state codes, and fiscal regimes.
-   **UI/UX**: Features a professional landing page, a dashboard for buyers, a portal for suppliers, and an "Admin God View." The visual identity uses Navy Blue (#003467) as primary and Green (#3DDE59) as accent.

**Technical Implementations:**
-   **Frontend**: React 19, Wouter for routing, Tailwind CSS, shadcn/ui for UI components.
-   **Backend**: Express.js for the API, PostgreSQL as the database, and Drizzle ORM for database interactions.
-   **API**: Full CRUD REST endpoints for resources like organizations, users, companies, requests, proposals, and cost centers, all secured with Zod validation and permission checks.
-   **Database Schema**: A comprehensive PostgreSQL schema with tables for organizations, users, companies, requests, proposals, cost centers, and notifications.

## External Dependencies
-   **Database**: PostgreSQL with Neon
-   **AI Integration**: OpenAI (via Replit AI Integrations) using the `gpt-4o-mini` model
-   **Authentication**: Replit Auth (OIDC-based for Google, GitHub, Apple, email)
-   **Object Storage**: Replit App Storage for secure file uploads with presigned URLs
-   **Styling**: Tailwind CSS
-   **UI Components**: shadcn/ui