# Ahlex E-proc - B2B E-Procurement SaaS Platform

## Overview
Comprehensive B2B e-procurement platform similar to SAP Ariba/Coupa, featuring multi-tenant architecture, dual-sided marketplace (buyers and suppliers), AI-assisted RFP creation, Brazilian fiscal compliance, and sophisticated admin controls.

## Recent Changes (2026-01-18)

### File Upload & Attachments ✅ (NEW - Complete)
- **Object Storage Integration**: Presigned URL upload flow with Google Cloud Storage (authenticated)
- **Attachments Table**: Database table for tracking files attached to requests/proposals/companies
- **Upload API**: `/api/uploads/request-url` for generating presigned URLs (auth protected), `/api/attachments` for CRUD with org-scoping
- **Security**: Entity ownership validation on attachment creation, organization-scoped attachment listing
- **CreateRequestPage Integration**: Users can upload PDF, Word, Excel files (max 10MB) during RFP creation
- **Components**: ObjectUploader (Uppy v5-based), useUpload hook for custom upload UI
- **Utilities**: `uploadsApi` and `attachmentsApi` in client API library

### Brazilian Fiscal Compliance ✅
- **CNPJ Validation**: Client + server-side validation with check digit verification
- **Interstate ICMS Rates**: Auto-calculation based on origin/destination states (7%, 12%, internal rates)
- **Fiscal Fields**: NCM, CFOP, inscricao estadual, state code, fiscal regime on companies/proposals
- **Tax Calculation**: PIS, COFINS, IPI, ICMS calculation utilities
- **Fiscal UI**: Company forms with fiscal fields, proposal views with tax information
- **Utilities**: `shared/fiscal.ts` with Brazilian tax helpers and state data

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
- `/api/evaluations` - Proposal evaluations with scoring (protected)
- `/api/attachments` - File attachments for requests/proposals (protected)
- `/api/uploads/request-url` - Generate presigned upload URLs
- `/api/ai/generate-rfp` - AI-assisted RFP description generation
- `/api/ai/suggest-specifications` - AI item specification suggestions
- `/api/ai/analyze-proposal` - AI proposal analysis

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
- `companies` - Supplier/buyer directory (with fiscal fields)
- `requests` - RFP/RFQ requests
- `request_items` - Request line items (with NCM codes)
- `proposals` - Supplier proposals (with tax totals)
- `proposal_items` - Proposal line items (with ICMS/IPI/PIS/COFINS)
- `proposal_evaluations` - Weighted scoring for proposals
- `attachments` - File attachments for requests/proposals/companies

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
1. Build AI-assisted RFP creation with LLM integration
2. Add real-time notifications with WebSocket
3. Implement file upload for documents
4. Add supplier portal for external suppliers to submit proposals

## Known Limitations (Current Demo)
- Demo users linked by email (admin@acme.com.br, maria.santos@acme.com.br, joao.oliveira@acme.com.br)
- New users must be added to the users table to access a tenant
- No user registration flow yet - admin must add users manually

## Important Files
- `shared/schema.ts` - Database schema definitions
- `server/storage.ts` - Data access layer
- `server/routes.ts` - API endpoint definitions
- `server/seed.ts` - Database seeding script
- `client/src/lib/api.ts` - Frontend API client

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

## AI Agent Rules

### Princípios Gerais
- Pense antes de implementar
- Priorize código simples, legível e extensível
- Evite overengineering
- Não introduza dependências sem necessidade clara

### Governança
- Todo prompt estratégico deve ser registrado em `PROMPTS.md`
- Não sobrescreva código existente sem justificativa
- Preserve padrões já adotados no projeto

### Implementação
- Faça mudanças mínimas para atingir o objetivo
- Prefira soluções explícitas a mágicas
- Documente decisões relevantes

### Pós-Implementação
- Resuma o que foi feito
- Liste arquivos alterados
- Indique próximos passos ou riscos técnicos
