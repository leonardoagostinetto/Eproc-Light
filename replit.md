# Ahlex E-proc - B2B E-Procurement SaaS Platform

## Overview
Comprehensive B2B e-procurement platform similar to SAP Ariba/Coupa, featuring multi-tenant architecture, dual-sided marketplace (buyers and suppliers), AI-assisted RFP creation, Brazilian fiscal compliance, and sophisticated admin controls.

## Recent Changes (2026-01-24)

### Customizable Qualification Questionnaires - RF-07 ✅ (NEW)
- **Database Schema**: 4 new tables - `questionnaire_templates`, `questionnaire_questions`, `supplier_questionnaire_assignments`, `questionnaire_responses`
- **Template Builder**: Admin page `/admin/questionnaires` for creating/managing templates with questions
- **Question Types**: 5 types supported - text, multiple_choice, yes_no, numeric, file (reference)
- **Weighted Scoring**: Each question has weight (1-10), reviewers assign scores (0-10), total weighted score calculated
- **Assignment Workflow**: Templates → Assign to suppliers → Suppliers respond → Review/Score → Qualify/Reject
- **Supplier Portal**: `/supplier/questionnaires` page for viewing assigned questionnaires
- **Response Form**: `/supplier/questionnaires/:id` for filling out questionnaire responses
- **Qualification Status**: Badges on SuppliersPage showing Qualificado/Reprovado/Pendente/Em Avaliação
- **Profile Tab**: SupplierProfilePage "Qualificação" tab showing assignments and overall progress
- **Permissions**: 7 new permissions - questionnaires:create/read/update/delete/assign/respond/review
- **Status Flow**: assigned → in_progress → submitted → reviewed → (approved/rejected)
- **70% Threshold**: Suppliers scoring >= 70% are qualified, below are rejected

### Configurable Session Timeouts - RF-06 ✅
- **Organization-Level Settings**: `sessionTimeoutMinutes` field in organizations table (5-480 minutes, default 30)
- **Session Expiry Middleware**: Checks `lastActivityAt` timestamp against org timeout settings
- **Session Destruction**: Expired sessions are fully destroyed server-side with cookie cleared
- **Activity Tracking**: All `protectedRoute` endpoints update `lastActivityAt` except `/api/session` (polling)
- **Timeout Warning Modal**: `SessionTimeoutWarning` component shows countdown 5 minutes before expiry
- **Session Refresh**: Explicit refresh endpoint `/api/session/refresh` to extend session
- **Admin Settings Page**: `/admin/settings` for configuring session timeout with permission gating
- **Auto Logout**: Redirects to `/login` with 440 Session Timeout on expiry
- **useSession Hook**: Provides session status, time remaining, and refresh capabilities

### Role-Based Access Control (RBAC) - RF-05 ✅
- **Permissions Matrix**: 5 roles (admin, gestor, comprador, aprovador, requisitante) with 30+ granular permissions
- **Permission Middleware**: `requirePermission`, `requireAnyPermission`, `requireAdmin` in server routes
- **Frontend Hook**: `usePermissions` hook with `can()`, `canAny()`, `canAccessAdmin` helpers
- **Admin Users Page**: Full CRUD for users with role management at `/admin/users`
- **Protected Endpoints**: All sensitive routes now have permission checks:
  - Organizations: adminRoute for list, organization:read for get
  - Users: users:read/create/update/delete/manage_roles
  - Cost centers: cost_centers:read/create/update
  - Companies: companies:read/create/update  
  - Requests: requests:read/create/update/publish
  - Request items: requests:read/update
  - Proposals: proposals:read/create/update/submit
  - Proposal items: proposals:read/update
  - Evaluations: proposals:evaluate
- **Security Model**: Backend permission enforcement is source of truth; frontend UI gating for UX

## Recent Changes (2026-01-21)

### Real-time Notifications with WebSocket ✅
- **WebSocket Server**: Integrated with Express on `/ws/notifications` path
- **Notification Bell**: Header dropdown showing real-time notifications with unread count
- **Auto-reconnect**: WebSocket client reconnects automatically with exponential backoff
- **Notification Types**: proposal_received, rfp_published, deadline_reminder, proposal_status
- **REST Endpoints**: GET/POST `/api/notifications`, PATCH `/api/notifications/:id/read`, POST `/api/notifications/read-all`
- **Database Table**: `notifications` table with organizationId, userId (null=broadcast), type, title, message, link, metadata
- **Event Triggers**: Notifications sent when proposals submitted and RFPs published
- **Full Page View**: `/notifications` page with tabs for all/unread/urgent notifications

## Recent Changes (2026-01-20)

### AI-Assisted RFP Creation ✅
- **OpenAI Integration**: Uses Replit AI Integrations with gpt-4o-mini model
- **Natural Language Input**: Describe purchase needs in Portuguese, AI generates structured RFP
- **Smart Item Extraction**: AI identifies products, quantities, NCM codes, and reference prices
- **Interactive Editor**: Preview, edit, add, or remove items before saving
- **Automatic Suggestions**: Deadline and delivery dates suggested based on context
- **Protected Endpoints**: `/api/ai/generate-rfp` and `/api/ai/save-rfp` with Zod validation
- **Unique Code Generation**: Timestamp + random suffix to avoid race conditions
- **Page Route**: `/requests/new/ai` - AI creation wizard

### Brazilian Fiscal Compliance ✅
- **CNPJ Validation**: Full algorithm with check digits verification (`shared/fiscal.ts`)
- **Interstate ICMS Rates**: 7% for South/Southeast → North/Northeast, 12% for other routes
- **NCM Product Codes**: Brazilian product classification codes for products
- **CFOP Operation Codes**: Fiscal operation codes for state and interstate sales
- **Tax Fields in Schema**: ICMS, IPI, PIS, COFINS rates on proposal items with totals on proposals
- **Fiscal Regime Support**: Simples Nacional (SN), Lucro Presumido (LP), Lucro Real (LR) with badges
- **Companies Enhanced**: inscricaoEstadual, stateCode, fiscalRegime fields

### Product Catalog & Suppliers Separation ✅
- **Catálogo Page** (`/catalog`): Product catalog with 8+ products including notebooks, chairs, monitors. Shows NCM codes, BRL prices, add-to-cart functionality
- **Fornecedores Page** (`/suppliers`): Supplier directory with CNPJ display, state codes, fiscal regime badges, and supplier creation dialog with CNPJ validation

### Known Fiscal Limitations
- ICMS calculation simplified - doesn't include 4% rate for imported goods
- DIFAL/partilha rules not implemented yet
- Tax calculations are estimates, not for invoice generation

## Recent Changes (2026-01-18)

### Proposal Evaluation Workflow ✅
- **Proposal Detail Page**: View individual proposals with items, pricing, supplier info
- **Comparison View**: Side-by-side proposal comparison at `/requests/:id/compare`
- **Weighted Scoring System**: Configurable weights (price 40%, quality 30%, delivery 15%, technical 15%)
- **Evaluation API**: `/api/evaluations` endpoints with auto-calculated overall score
- **Accept/Reject Actions**: Workflow to accept or reject proposals with status updates

### Authentication System ✅
- **Replit Auth Integration**: OIDC-based authentication with Google, GitHub, Apple, email
- **Session Management**: PostgreSQL-backed sessions with secure cookies
- **Multi-tenant Security**: organizationId derived from authenticated user, not client input
- **Role-based Access**: Admin-only routes for organization management
- **Landing Page**: Professional landing page for unauthenticated users
- **Protected API Routes**: All tenant resources require authentication

### Backend Implementation ✅
- **Database Schema**: Full PostgreSQL schema with 11 tables (organizations, users, companies, requests, request_items, proposals, proposal_items, cost_centers, auth_users, sessions)
- **Storage Layer**: Complete DatabaseStorage implementation with Drizzle ORM
- **REST API**: Full CRUD endpoints for all resources with Zod validation
- **Database Seeding**: Demo data populated with 1 organization, 3 users, 5 suppliers, 3 requests, 3 cost centers

### API Endpoints Available
- `/api/login` - Initiate OIDC login flow
- `/api/logout` - End session and logout
- `/api/me` - Get current user profile with organization
- `/api/organizations` - Organization management (admin only for create/update)
- `/api/users` - User management with RBAC (protected)
- `/api/companies` - Supplier/buyer directory (protected)
- `/api/cost-centers` - Budget and cost tracking (protected)
- `/api/requests` - RFP/RFQ management (protected)
- `/api/request-items` - Line items for requests (protected)
- `/api/proposals` - Supplier proposals (protected)
- `/api/proposal-items` - Line items for proposals (protected)
- `/api/ai/generate-rfp` - AI-powered RFP generation from natural language (protected)
- `/api/ai/save-rfp` - Save AI-generated RFP to database (protected)

### Frontend Integration ✅
- API client library created (`client/src/lib/api.ts`)
- All pages fetch real data from database
- useAuth hook for authentication state
- Conditional routing: Landing page vs Dashboard based on auth

## Project Architecture

### Multi-Tenant Design
- Organization-level isolation with `organizationId` foreign keys
- Role-Based Access Control (admin, gestor, comprador, aprovador, requisitante)
- Cost center budget tracking per organization

### Key Features
1. **Buyer Portal**: Dashboard, RFP/RFQ creation, proposal management, budget tracking
2. **Supplier Portal**: Opportunity discovery, proposal submission, order tracking
3. **Admin "God View"**: Tenant management, global catalog, billing, AI ops monitoring
4. **Organization Management**: Hierarchical structures, user/role management, cost centers

### Visual Identity
- Primary: Navy Blue (#003467)
- Accent: Green (#3DDE59)

## Database Schema

### Core Tables
- `organizations` - Multi-tenant organizations
- `users` - User accounts with roles
- `cost_centers` - Budget tracking
- `companies` - Supplier/buyer directory
- `requests` - RFP/RFQ requests
- `request_items` - Request line items
- `proposals` - Supplier proposals
- `proposal_items` - Proposal line items

### Demo Credentials
```
Organization: Acme Corporation Brasil
Users:
  - admin / demo123 (Administrator)
  - comprador1 / demo123 (Buyer)
  - aprovador1 / demo123 (Approver)
```

## Technology Stack
- **Frontend**: React 19, Wouter (routing), Tailwind CSS, shadcn/ui
- **Backend**: Express.js, PostgreSQL, Drizzle ORM
- **Database**: PostgreSQL with Neon
- **Build**: Vite, TypeScript

## Next Steps
1. Implement file upload for documents
2. Add supplier portal for external suppliers to submit proposals
3. Add database-backed products table for catalog management
4. Implement AI-assisted negotiation features
5. Add deadline reminder notifications (cron job)

## Known Limitations (Current Demo)
- Demo users linked by email (admin@acme.com.br, maria.santos@acme.com.br, joao.oliveira@acme.com.br)
- New users must be added to the users table to access a tenant
- No user registration flow yet - admin must add users manually

## Important Files
- `shared/schema.ts` - Database schema definitions (includes notifications table)
- `shared/fiscal.ts` - Brazilian fiscal utilities (CNPJ validation, ICMS rates, NCM/CFOP codes)
- `server/storage.ts` - Data access layer (includes notification CRUD)
- `server/routes.ts` - API endpoint definitions (includes AI and notification endpoints)
- `server/websocket.ts` - WebSocket server for real-time notifications
- `server/seed.ts` - Database seeding script
- `client/src/lib/api.ts` - Frontend API client (includes aiApi, notificationsApi)
- `client/src/hooks/useWebSocket.ts` - WebSocket client hook with auto-reconnect
- `client/src/components/layout/NotificationBell.tsx` - Notification bell dropdown component
- `client/src/pages/notifications/NotificationsPage.tsx` - Full notifications page
- `client/src/pages/catalog/CatalogPage.tsx` - Product catalog page
- `client/src/pages/suppliers/SuppliersPage.tsx` - Supplier directory page
- `client/src/pages/requests/AICreateRequestPage.tsx` - AI-assisted RFP creation page
- `PROMPTS.md` - Complete history of all prompts and project evolution

## Running the Application
```bash
npm run dev          # Start development server
tsx server/seed.ts   # Seed database with demo data
npm run db:push      # Sync database schema
```

## User Preferences
- Clean, professional UI design
- Navy blue and green color scheme
- Brazilian Portuguese language
- Focus on e-procurement workflows

---

## AI Agent Rules

Estas regras DEVEM ser respeitadas por qualquer AI Agent atuando neste projeto.

### Princípios Gerais
- Pense antes de implementar.
- Priorize código simples, legível e extensível.
- Evite overengineering.
- Não introduza dependências sem necessidade clara.

### Governança
- Todos os prompt deve ser registrado em PROMPTS.md.
- Não sobrescreva código existente sem justificativa.
- Preserve padrões já adotados no projeto.

### Implementação
- Faça mudanças mínimas para atingir o objetivo.
- Prefira soluções explícitas a mágicas.
- Documente decisões relevantes.

### Pós-Implementação
- Resuma o que foi feito.
- Liste arquivos alterados.
- Indique próximos passos ou riscos técnicos.
