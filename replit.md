# Ahlex E-proc - B2B E-Procurement SaaS Platform

## Overview
Comprehensive B2B e-procurement platform similar to SAP Ariba/Coupa, featuring multi-tenant architecture, dual-sided marketplace (buyers and suppliers), AI-assisted RFP creation, Brazilian fiscal compliance, and sophisticated admin controls.

## Recent Changes (2026-01-18)

### Backend Implementation ✅
- **Database Schema**: Full PostgreSQL schema with 9 tables (organizations, users, companies, requests, request_items, proposals, proposal_items, cost_centers)
- **Storage Layer**: Complete DatabaseStorage implementation with Drizzle ORM
- **REST API**: Full CRUD endpoints for all resources
- **Database Seeding**: Demo data populated with 1 organization, 3 users, 5 suppliers, 3 requests, 3 cost centers

### API Endpoints Available
- `/api/organizations` - Organization management
- `/api/users` - User management with RBAC
- `/api/companies` - Supplier/buyer directory
- `/api/cost-centers` - Budget and cost tracking
- `/api/requests` - RFP/RFQ management
- `/api/request-items` - Line items for requests
- `/api/proposals` - Supplier proposals
- `/api/proposal-items` - Line items for proposals

### Frontend Integration Started
- API client library created (`client/src/lib/api.ts`)
- RequestsPage updated to fetch real data from database
- Ready for full frontend-backend integration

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
1. **Implement Authentication** - Add user login/logout with session management and tenant isolation
2. **Multi-tenant Security** - Derive organizationId from auth context instead of client input
3. Add proposal evaluation workflow with scoring system
4. Implement Brazilian fiscal compliance (ICMS, CFOP, NCM)
5. Build AI-assisted RFP creation with LLM integration
6. Add real-time notifications with WebSocket
7. Implement file upload for documents

## Known Limitations (Current Demo)
- Using hardcoded demo organization/user IDs for testing
- No authentication system yet - API endpoints accept organizationId from client
- Passwords stored in plain text in seed data (demo only)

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
