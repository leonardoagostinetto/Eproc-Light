# Ahlex E-proc Light — API Reference

> Auto-generated inventory of every REST endpoint exposed by `server/routes.ts`.

---

## Summary

| Metric | Value |
|---|---|
| **Total endpoints** | 277 |
| **GET** | 114 |
| **POST** | 87 |
| **PATCH** | 21 |
| **PUT** | 22 |
| **DELETE** | 33 |
| **Endpoints with Zod validation** | ~100 (73 `.parse()` calls across create/update routes) |

### Authentication types used

| Type | Description |
|---|---|
| `public` | No authentication required |
| `isAuthenticated` | Passport session check only |
| `protectedRoute` | Authenticated + organization context resolved |
| `adminRoute` | Authenticated + admin role enforced |
| `requirePermission(p)` | Role-based permission gate (single permission) |
| `requireAnyPermission(…)` | Role-based permission gate (any of listed permissions) |
| `requireAdmin` | Shorthand admin role check |
| `extractUserId` | Resolves supplier user identity from session |

---

## Table of Contents

1. [Auth](#auth)
2. [Demo](#demo)
3. [Current User / Session](#current-user--session)
4. [Organizations](#organizations)
5. [Users](#users)
6. [Companies](#companies)
7. [Cost Centers](#cost-centers)
8. [Requests / RFPs](#requests--rfps)
9. [Request Attachments](#request-attachments)
10. [Request Items](#request-items)
11. [Proposals](#proposals)
12. [Proposal Items](#proposal-items)
13. [Evaluations](#evaluations)
14. [AI](#ai)
15. [Notifications](#notifications)
16. [Search](#search)
17. [Questionnaire Templates](#questionnaire-templates)
18. [Questionnaire Questions](#questionnaire-questions)
19. [Questionnaire Assignments](#questionnaire-assignments)
20. [Supplier Documents](#supplier-documents)
21. [Approval Workflows](#approval-workflows)
22. [Approval Workflow Steps](#approval-workflow-steps)
23. [Approval Workflow Rules](#approval-workflow-rules)
24. [Approval Instances](#approval-instances)
25. [Price History](#price-history)
26. [Evaluation Templates](#evaluation-templates)
27. [Chat](#chat)
28. [Audit](#audit)
29. [Supplier Portal](#supplier-portal)
30. [Cart](#cart)
31. [Budgets](#budgets)
32. [Projects](#projects)
33. [Budget Settings](#budget-settings)
34. [Request Templates](#request-templates)
35. [Import](#import)
36. [Favorite Lists](#favorite-lists)
37. [Reorder](#reorder)
38. [Business Units](#business-units)
39. [Business Unit Approval Policies](#business-unit-approval-policies)
40. [Request Transfers](#request-transfers)
41. [User Business Units](#user-business-units)
42. [Business Unit Dashboard](#business-unit-dashboard)
43. [Products / Catalog](#products--catalog)
44. [Account Catalog](#account-catalog)
45. [Negotiated Prices](#negotiated-prices)
46. [Price Tiers](#price-tiers)
47. [Discounts](#discounts)
48. [Contracts](#contracts)
49. [Contract Products](#contract-products)
50. [Contract Alerts](#contract-alerts)
51. [Auctions](#auctions)
52. [Reports](#reports)
53. [Onboarding](#onboarding)
54. [Help](#help)

---

## Auth

| Method | Path | Auth | Permission | Validation | Description |
|---|---|---|---|---|---|
| POST | `/api/auth/login` | public | — | No | Corporate email/password login |
| POST | `/api/auth/register/buyer` | public | — | No | Register a new buyer account and organization |
| POST | `/api/auth/register/supplier` | public | — | No | Register a new supplier account |
| POST | `/api/auth/password/forgot` | public | — | No | Request password reset email |
| POST | `/api/auth/password/reset` | public | — | No | Reset password with token |

## Demo

| Method | Path | Auth | Permission | Validation | Description |
|---|---|---|---|---|---|
| GET | `/api/demo/profiles` | public | — | No | List available demo user profiles |
| POST | `/api/demo/login/:profileId` | public | — | No | Login as a demo user profile |

## Current User / Session

| Method | Path | Auth | Permission | Validation | Description |
|---|---|---|---|---|---|
| GET | `/api/me` | protectedRoute | — | No | Get current authenticated user profile |
| GET | `/api/session` | protectedRoute | — | No | Get session status, timeout, and remaining time |
| POST | `/api/session/refresh` | protectedRoute | — | No | Refresh session to extend timeout |
| PATCH | `/api/organizations/:id/session-settings` | protectedRoute + requireAdmin | — | No | Update organization session timeout (5–480 min) |

## Organizations

| Method | Path | Auth | Permission | Validation | Description |
|---|---|---|---|---|---|
| GET | `/api/organizations` | adminRoute | — | No | List all organizations (super-admin) |
| GET | `/api/organizations/:id` | protectedRoute | `organization:read` | No | Get organization by ID |
| POST | `/api/organizations` | adminRoute | — | Yes | Create a new organization |
| PATCH | `/api/organizations/:id` | adminRoute | — | Yes | Update organization details |

## Users

| Method | Path | Auth | Permission | Validation | Description |
|---|---|---|---|---|---|
| GET | `/api/users` | protectedRoute | `users:read` | No | List users in current organization |
| GET | `/api/users/:id` | protectedRoute | `users:read` | No | Get user by ID |
| POST | `/api/users` | protectedRoute | `users:create` | Yes | Create a new user |
| PATCH | `/api/users/:id` | protectedRoute | `users:update` | Yes | Update user (role change requires `users:manage_roles`) |
| DELETE | `/api/users/:id` | protectedRoute | `users:delete` | No | Soft-delete user (set status to inactive) |

## Companies

| Method | Path | Auth | Permission | Validation | Description |
|---|---|---|---|---|---|
| GET | `/api/companies` | protectedRoute | `companies:read` | No | List companies (filterable by type, category) |
| GET | `/api/companies/:id` | protectedRoute | `companies:read` | No | Get company by ID |
| POST | `/api/companies` | protectedRoute | `companies:create` | Yes | Create a new company |
| PATCH | `/api/companies/:id` | protectedRoute | `companies:update` | Yes | Update company details |

## Cost Centers

| Method | Path | Auth | Permission | Validation | Description |
|---|---|---|---|---|---|
| GET | `/api/cost-centers` | protectedRoute | `cost_centers:read` | No | List cost centers for organization |
| GET | `/api/cost-centers/:id` | protectedRoute | `cost_centers:read` | No | Get cost center by ID |
| POST | `/api/cost-centers` | protectedRoute | `cost_centers:create` | Yes | Create a new cost center |
| PATCH | `/api/cost-centers/:id` | protectedRoute | `cost_centers:update` | Yes | Update cost center |

## Requests / RFPs

| Method | Path | Auth | Permission | Validation | Description |
|---|---|---|---|---|---|
| GET | `/api/requests` | protectedRoute | `requests:read` | No | List requests (filterable by status, createdById) |
| GET | `/api/requests/:id` | protectedRoute | `requests:read` | No | Get request by ID |
| POST | `/api/requests` | protectedRoute | `requests:create` | Yes | Create a new procurement request |
| PATCH | `/api/requests/:id` | protectedRoute | `requests:update` | Yes | Update request fields |
| POST | `/api/requests/:id/publish` | protectedRoute | `requests:publish` | No | Publish request (draft → published, with budget check) |

## Request Attachments

| Method | Path | Auth | Permission | Validation | Description |
|---|---|---|---|---|---|
| POST | `/api/requests/:id/attachments/upload-url` | protectedRoute | — | No | Get pre-signed upload URL for attachment |
| POST | `/api/requests/:id/attachments` | protectedRoute | — | No | Register an uploaded attachment |
| GET | `/api/requests/:id/attachments` | protectedRoute | — | No | List attachments for a request |
| DELETE | `/api/requests/:id/attachments/:attachmentId` | protectedRoute | — | No | Delete an attachment |

## Request Items

| Method | Path | Auth | Permission | Validation | Description |
|---|---|---|---|---|---|
| GET | `/api/requests/:requestId/items` | protectedRoute | `requests:read` | No | List items for a request |
| GET | `/api/request-items/:id` | protectedRoute | `requests:read` | No | Get request item by ID |
| POST | `/api/request-items` | protectedRoute | `requests:update` | Yes | Add item to a request |
| PATCH | `/api/request-items/:id` | protectedRoute | `requests:update` | Yes | Update a request item |
| DELETE | `/api/request-items/:id` | protectedRoute | `requests:update` | No | Delete a request item |

## Proposals

| Method | Path | Auth | Permission | Validation | Description |
|---|---|---|---|---|---|
| GET | `/api/proposals` | protectedRoute | `proposals:read` | No | List proposals (filterable by requestId, companyId, status) |
| GET | `/api/proposals/:id` | protectedRoute | `proposals:read` | No | Get proposal by ID |
| POST | `/api/proposals` | protectedRoute | `proposals:create` | Yes | Create a new proposal |
| PATCH | `/api/proposals/:id` | protectedRoute | `proposals:update` | Yes | Update proposal (status changes blocked) |
| POST | `/api/proposals/:id/evaluate` | protectedRoute | `proposals:evaluate` | No | Evaluate proposal (submitted → under_review → accepted/rejected) |
| POST | `/api/proposals/:id/submit` | protectedRoute | `proposals:submit` | No | Submit proposal (draft → submitted, records price history) |

## Proposal Items

| Method | Path | Auth | Permission | Validation | Description |
|---|---|---|---|---|---|
| GET | `/api/proposals/:proposalId/items` | protectedRoute | `proposals:read` | No | List items for a proposal |
| GET | `/api/proposal-items/:id` | protectedRoute | `proposals:read` | No | Get proposal item by ID |
| POST | `/api/proposal-items` | protectedRoute | `proposals:update` | Yes | Add item to a proposal |
| PATCH | `/api/proposal-items/:id` | protectedRoute | `proposals:update` | Yes | Update a proposal item |
| DELETE | `/api/proposal-items/:id` | protectedRoute | `proposals:update` | No | Delete a proposal item |

## Evaluations

| Method | Path | Auth | Permission | Validation | Description |
|---|---|---|---|---|---|
| GET | `/api/evaluations` | protectedRoute | `proposals:evaluate` | No | List evaluations (filterable by requestId) |
| GET | `/api/evaluations/:id` | protectedRoute | `proposals:evaluate` | No | Get evaluation by ID |
| GET | `/api/proposals/:proposalId/evaluation` | protectedRoute | `proposals:evaluate` | No | Get evaluation for a specific proposal |
| POST | `/api/evaluations` | protectedRoute | `proposals:evaluate` | Yes | Create a new evaluation |
| PATCH | `/api/evaluations/:id` | protectedRoute | `proposals:evaluate` | Yes | Update an evaluation |

## AI

| Method | Path | Auth | Permission | Validation | Description |
|---|---|---|---|---|---|
| POST | `/api/ai/generate-rfp` | protectedRoute | — | Yes | AI-generate RFP from description (GPT-4o-mini) |
| POST | `/api/ai/analyze-proposal` | protectedRoute | `proposals:read` | Yes | AI-analyze proposal with price benchmarks |
| POST | `/api/ai/suggest-counteroffer` | protectedRoute | `proposals:read` | Yes | AI-suggest counteroffer for a proposal |
| POST | `/api/ai/negotiation-strategy` | protectedRoute | `proposals:read` | Yes | AI-generate negotiation strategy |
| POST | `/api/ai/save-rfp` | protectedRoute | — | Yes | Save AI-generated RFP as a request |

## Notifications

| Method | Path | Auth | Permission | Validation | Description |
|---|---|---|---|---|---|
| GET | `/api/notifications` | isAuthenticated | — | No | List notifications for current user |
| GET | `/api/notifications/count` | isAuthenticated | — | No | Get unread notification count |
| PATCH | `/api/notifications/:id/read` | isAuthenticated | — | No | Mark notification as read |
| POST | `/api/notifications/read-all` | isAuthenticated | — | No | Mark all notifications as read |
| POST | `/api/notifications` | isAuthenticated | — | Yes | Create a new notification |

## Search

| Method | Path | Auth | Permission | Validation | Description |
|---|---|---|---|---|---|
| GET | `/api/search` | protectedRoute | `requests:read` \| `proposals:read` \| `companies:read` | Yes | Fuzzy search across requests, proposals, companies (pg_trgm) |

## Questionnaire Templates

| Method | Path | Auth | Permission | Validation | Description |
|---|---|---|---|---|---|
| GET | `/api/questionnaire-templates` | protectedRoute | `questionnaires:read` | No | List questionnaire templates |
| GET | `/api/questionnaire-templates/:id` | protectedRoute | `questionnaires:read` | No | Get questionnaire template by ID |
| POST | `/api/questionnaire-templates` | protectedRoute | `questionnaires:create` | Yes | Create questionnaire template |
| PUT | `/api/questionnaire-templates/:id` | protectedRoute | `questionnaires:update` | No | Update questionnaire template |
| DELETE | `/api/questionnaire-templates/:id` | protectedRoute | `questionnaires:delete` | No | Delete questionnaire template |

## Questionnaire Questions

| Method | Path | Auth | Permission | Validation | Description |
|---|---|---|---|---|---|
| POST | `/api/questionnaire-templates/:templateId/questions` | protectedRoute | `questionnaires:update` | Yes | Add question to template |
| PUT | `/api/questionnaire-questions/:id` | protectedRoute | `questionnaires:update` | No | Update a question |
| DELETE | `/api/questionnaire-questions/:id` | protectedRoute | `questionnaires:update` | No | Delete a question |

## Questionnaire Assignments

| Method | Path | Auth | Permission | Validation | Description |
|---|---|---|---|---|---|
| GET | `/api/questionnaire-assignments` | protectedRoute | `questionnaires:read` | No | List assignments (filterable by companyId, status) |
| GET | `/api/questionnaire-assignments/:id` | protectedRoute | `questionnaires:read` | No | Get assignment by ID (includes questions/responses) |
| POST | `/api/questionnaire-assignments` | protectedRoute | `questionnaires:assign` | Yes | Assign questionnaire to supplier |
| POST | `/api/questionnaire-assignments/:id/responses` | protectedRoute | `questionnaires:respond` | No | Submit responses to questionnaire |
| POST | `/api/questionnaire-assignments/:id/submit` | protectedRoute | `questionnaires:respond` | No | Submit completed questionnaire |
| POST | `/api/questionnaire-assignments/:id/review` | protectedRoute | `questionnaires:review` | No | Review/score questionnaire submission |
| POST | `/api/questionnaire-deadline-reminders` | protectedRoute | `questionnaires:read` | No | Send deadline reminder notifications |

## Supplier Documents

| Method | Path | Auth | Permission | Validation | Description |
|---|---|---|---|---|---|
| POST | `/api/supplier-documents/request-upload` | protectedRoute | — | No | Request pre-signed upload URL for document |
| POST | `/api/supplier-documents` | protectedRoute | — | No | Register uploaded supplier document |
| GET | `/api/supplier-documents` | protectedRoute | — | No | List supplier documents (filterable by companyId, type) |
| GET | `/api/supplier-documents/:id` | protectedRoute | — | No | Get supplier document by ID |
| GET | `/api/supplier-documents/:id/download` | protectedRoute | — | No | Get download URL for document |
| PATCH | `/api/supplier-documents/:id` | protectedRoute | `companies:update` | No | Update document metadata/status |
| DELETE | `/api/supplier-documents/:id` | protectedRoute | — | No | Delete a supplier document |

## Approval Workflows

| Method | Path | Auth | Permission | Validation | Description |
|---|---|---|---|---|---|
| GET | `/api/approval-workflows` | protectedRoute | `requests:update` | No | List approval workflows for organization |
| GET | `/api/approval-workflows/:id` | protectedRoute | `requests:update` | No | Get workflow by ID (includes steps and rules) |
| POST | `/api/approval-workflows` | protectedRoute | `requests:update` | No | Create a new approval workflow |
| PATCH | `/api/approval-workflows/:id` | protectedRoute | `requests:update` | No | Update approval workflow |
| DELETE | `/api/approval-workflows/:id` | protectedRoute | `requests:update` | No | Delete approval workflow |

## Approval Workflow Steps

| Method | Path | Auth | Permission | Validation | Description |
|---|---|---|---|---|---|
| POST | `/api/approval-workflows/:id/steps` | protectedRoute | `requests:update` | No | Add step to approval workflow |
| PATCH | `/api/approval-workflow-steps/:id` | protectedRoute | `requests:update` | No | Update workflow step |
| DELETE | `/api/approval-workflow-steps/:id` | protectedRoute | `requests:update` | No | Delete workflow step |

## Approval Workflow Rules

| Method | Path | Auth | Permission | Validation | Description |
|---|---|---|---|---|---|
| POST | `/api/approval-workflows/:id/rules` | protectedRoute | `requests:update` | No | Add rule to approval workflow |
| DELETE | `/api/approval-workflow-rules/:id` | protectedRoute | `requests:update` | No | Delete workflow rule |

## Approval Instances

| Method | Path | Auth | Permission | Validation | Description |
|---|---|---|---|---|---|
| POST | `/api/approval-instances` | protectedRoute | — | No | Create approval instance for a request |
| GET | `/api/approval-instances/:id` | protectedRoute | — | No | Get approval instance by ID |
| GET | `/api/approvals/pending` | protectedRoute | — | No | List pending approvals for current user |
| POST | `/api/approval-instances/:id/action` | protectedRoute | — | No | Approve/reject/delegate an approval step |
| GET | `/api/requests/:id/approval` | protectedRoute | — | No | Get approval status for a request |

## Price History

| Method | Path | Auth | Permission | Validation | Description |
|---|---|---|---|---|---|
| GET | `/api/price-history/benchmark` | protectedRoute | — | No | Get price benchmarks (avg, min, max) for an item |
| POST | `/api/price-history/backfill` | adminRoute | — | No | Backfill price history from existing proposals |

## Evaluation Templates

| Method | Path | Auth | Permission | Validation | Description |
|---|---|---|---|---|---|
| GET | `/api/evaluation-templates` | protectedRoute | `requests:update` | No | List evaluation templates |
| GET | `/api/evaluation-templates/:id` | protectedRoute | — | No | Get evaluation template by ID |
| POST | `/api/evaluation-templates` | protectedRoute | `requests:update` | No | Create evaluation template |
| PATCH | `/api/evaluation-templates/:id` | protectedRoute | `requests:update` | No | Update evaluation template |
| DELETE | `/api/evaluation-templates/:id` | protectedRoute | `requests:update` | No | Delete evaluation template |
| GET | `/api/evaluation-templates/default` | protectedRoute | — | No | Get default evaluation template |
| GET | `/api/requests/:id/evaluation-config` | protectedRoute | — | No | Get evaluation config for a request |
| POST | `/api/requests/:id/evaluation-config` | protectedRoute | `requests:update` | No | Set evaluation config for a request |

## Chat

| Method | Path | Auth | Permission | Validation | Description |
|---|---|---|---|---|---|
| GET | `/api/requests/:requestId/chat/channels` | protectedRoute | — | No | List chat channels for a request |
| POST | `/api/requests/:requestId/chat/channels` | protectedRoute | — | Yes | Create a chat channel for a request |
| GET | `/api/chat/channels/:channelId` | protectedRoute | — | No | Get chat channel by ID |
| GET | `/api/chat/channels/:channelId/messages` | protectedRoute | — | No | List messages in a channel (paginated) |
| POST | `/api/chat/channels/:channelId/messages` | protectedRoute | — | Yes | Send a message to a channel (WebSocket broadcast) |
| PATCH | `/api/chat/messages/:messageId` | protectedRoute | — | Yes | Edit a chat message |
| DELETE | `/api/chat/messages/:messageId` | protectedRoute | — | No | Soft-delete a chat message |
| GET | `/api/chat/channels/:channelId/participants` | protectedRoute | — | No | List channel participants |
| POST | `/api/chat/channels/:channelId/participants` | protectedRoute | — | Yes | Add participant to channel |
| PATCH | `/api/chat/participants/:participantId` | protectedRoute | — | Yes | Update participant role/permissions |
| DELETE | `/api/chat/participants/:participantId` | protectedRoute | — | No | Remove participant from channel |
| POST | `/api/chat/channels/:channelId/read` | protectedRoute | — | No | Mark channel messages as read |

## Audit

| Method | Path | Auth | Permission | Validation | Description |
|---|---|---|---|---|---|
| GET | `/api/audit` | protectedRoute | `admin:access` | No | List audit logs (filterable, paginated) |
| GET | `/api/audit/export` | protectedRoute | `admin:access` | No | Export audit logs as CSV |
| GET | `/api/audit/entity/:entityType/:entityId` | protectedRoute | — | No | Get audit trail for a specific entity |

## Supplier Portal

| Method | Path | Auth | Permission | Validation | Description |
|---|---|---|---|---|---|
| GET | `/api/supplier/opportunities` | isAuthenticated + extractUserId | — | No | List available procurement opportunities for supplier |
| GET | `/api/supplier/opportunities/:id` | isAuthenticated + extractUserId | — | No | Get opportunity details |
| GET | `/api/supplier/alert-preferences` | isAuthenticated + extractUserId | — | No | Get supplier alert preferences |
| POST | `/api/supplier/alert-preferences` | isAuthenticated + extractUserId | — | No | Create supplier alert preferences |
| PUT | `/api/supplier/alert-preferences` | isAuthenticated + extractUserId | — | No | Update supplier alert preferences |
| GET | `/api/supplier/my-company` | protectedRoute | — | No | Get supplier's own company profile |
| PATCH | `/api/supplier/my-company` | protectedRoute | — | No | Update supplier's own company profile |
| GET | `/api/supplier/metrics` | isAuthenticated | — | No | Get supplier dashboard metrics |
| GET | `/api/supplier/my-proposals` | isAuthenticated + extractUserId | — | No | List supplier's own proposals |

## Cart

| Method | Path | Auth | Permission | Validation | Description |
|---|---|---|---|---|---|
| GET | `/api/cart` | protectedRoute | — | No | Get current user's cart items |
| POST | `/api/cart` | protectedRoute | — | No | Add item to cart |
| PUT | `/api/cart/:id` | protectedRoute | — | No | Update cart item quantity |
| DELETE | `/api/cart/:id` | protectedRoute | — | No | Remove item from cart |
| DELETE | `/api/cart` | protectedRoute | — | No | Clear entire cart |
| PATCH | `/api/cart/mode` | protectedRoute | — | No | Switch cart mode (checkout/rfq) |
| POST | `/api/cart/checkout` | protectedRoute | — | No | Checkout cart (creates order with budget validation) |
| POST | `/api/cart/rfq` | protectedRoute | — | No | Convert cart to RFQ request |

## Budgets

| Method | Path | Auth | Permission | Validation | Description |
|---|---|---|---|---|---|
| GET | `/api/budgets/summary` | protectedRoute | — | No | Get budget summary for organization |
| GET | `/api/budgets/by-cost-center` | protectedRoute | — | No | Get budget breakdown by cost center |
| GET | `/api/budgets/monthly-evolution` | protectedRoute | — | No | Get monthly budget evolution data |
| POST | `/api/budgets/calculate` | protectedRoute | — | No | Calculate budget impact for a given amount |
| GET | `/api/budgets` | protectedRoute | — | No | List all budgets for organization |
| POST | `/api/budgets` | protectedRoute | — | Yes | Create a new budget |
| GET | `/api/budgets/:id` | protectedRoute | — | No | Get budget by ID |
| PUT | `/api/budgets/:id` | protectedRoute | — | Yes | Update a budget |
| DELETE | `/api/budgets/:id` | protectedRoute | — | No | Delete a budget |

## Projects

| Method | Path | Auth | Permission | Validation | Description |
|---|---|---|---|---|---|
| GET | `/api/projects` | protectedRoute | — | No | List projects for organization |
| POST | `/api/projects` | protectedRoute | — | Yes | Create a new project |
| GET | `/api/projects/:id` | protectedRoute | — | No | Get project by ID |
| PUT | `/api/projects/:id` | protectedRoute | — | Yes | Update a project |
| DELETE | `/api/projects/:id` | protectedRoute | — | No | Delete a project |

## Budget Settings

| Method | Path | Auth | Permission | Validation | Description |
|---|---|---|---|---|---|
| GET | `/api/budget-settings` | protectedRoute | — | No | Get budget enforcement settings |
| PUT | `/api/budget-settings` | protectedRoute | — | Yes | Update budget enforcement settings |

## Request Templates

| Method | Path | Auth | Permission | Validation | Description |
|---|---|---|---|---|---|
| GET | `/api/request-templates` | protectedRoute | — | No | List request templates |
| POST | `/api/request-templates` | protectedRoute | — | Yes | Create a request template (with items) |
| GET | `/api/request-templates/:id` | protectedRoute | — | No | Get request template by ID |
| PUT | `/api/request-templates/:id` | protectedRoute | — | Yes | Update request template (with items) |
| DELETE | `/api/request-templates/:id` | protectedRoute | — | No | Delete request template |
| POST | `/api/request-templates/:id/use` | protectedRoute | — | No | Create a request from template |
| POST | `/api/requests/:id/save-as-template` | protectedRoute | — | Yes | Save existing request as template |

## Import

| Method | Path | Auth | Permission | Validation | Description |
|---|---|---|---|---|---|
| GET | `/api/import/template` | protectedRoute | — | No | Download CSV import template |
| GET | `/api/import/template/excel` | protectedRoute | — | No | Download Excel import template |
| POST | `/api/import/validate` | protectedRoute | — | No | Validate CSV/Excel import file |
| POST | `/api/import/items` | protectedRoute | — | No | Import items from CSV/Excel file |

## Favorite Lists

| Method | Path | Auth | Permission | Validation | Description |
|---|---|---|---|---|---|
| GET | `/api/favorite-lists` | protectedRoute | — | No | List user's favorite lists |
| POST | `/api/favorite-lists` | protectedRoute | — | Yes | Create a favorite list |
| GET | `/api/favorite-lists/:id` | protectedRoute | — | No | Get favorite list by ID (with items) |
| PUT | `/api/favorite-lists/:id` | protectedRoute | — | Yes | Update favorite list |
| DELETE | `/api/favorite-lists/:id` | protectedRoute | — | No | Delete favorite list |
| POST | `/api/favorite-lists/:id/items` | protectedRoute | — | Yes | Add item to favorite list |
| PUT | `/api/favorite-lists/:id/items/:itemId` | protectedRoute | — | Yes | Update favorite list item |
| DELETE | `/api/favorite-lists/:id/items/:itemId` | protectedRoute | — | No | Remove item from favorite list |
| POST | `/api/favorite-lists/:id/share` | protectedRoute | — | Yes | Share favorite list with another user |
| DELETE | `/api/favorite-lists/:id/share/:shareId` | protectedRoute | — | No | Revoke shared access |
| POST | `/api/favorite-lists/:id/add-to-cart` | protectedRoute | — | Yes | Add all items from favorite list to cart |

## Reorder

| Method | Path | Auth | Permission | Validation | Description |
|---|---|---|---|---|---|
| POST | `/api/reorder/validate` | protectedRoute | — | No | Validate reorder (check price changes) |
| POST | `/api/reorder/from-request/:id` | protectedRoute | — | No | Create new request by reordering from previous |

## Business Units

| Method | Path | Auth | Permission | Validation | Description |
|---|---|---|---|---|---|
| GET | `/api/business-units` | protectedRoute | — | No | List business units for organization |
| GET | `/api/business-units/hierarchy` | protectedRoute | — | No | Get full business unit hierarchy tree |
| POST | `/api/business-units` | protectedRoute | `admin:access` | Yes | Create a business unit |
| GET | `/api/business-units/:id` | protectedRoute | — | No | Get business unit by ID |
| PUT | `/api/business-units/:id` | protectedRoute | `admin:access` | Yes | Update a business unit |
| DELETE | `/api/business-units/:id` | protectedRoute | `admin:access` | No | Delete a business unit |
| GET | `/api/business-units/:id/children` | protectedRoute | — | No | Get direct children of a business unit |
| GET | `/api/business-units/:id/descendants` | protectedRoute | — | No | Get all descendants of a business unit |
| GET | `/api/business-units/:id/ancestors` | protectedRoute | — | No | Get all ancestors of a business unit |
| GET | `/api/business-units/:id/users` | protectedRoute | — | No | List users assigned to a business unit |
| POST | `/api/business-units/:id/users` | protectedRoute | `admin:access` | Yes | Assign user to a business unit |
| DELETE | `/api/business-units/:id/users/:assignmentId` | protectedRoute | `admin:access` | No | Remove user assignment from business unit |

## Business Unit Approval Policies

| Method | Path | Auth | Permission | Validation | Description |
|---|---|---|---|---|---|
| GET | `/api/business-units/:id/approval-policies` | protectedRoute | — | No | List approval policies for a business unit |
| POST | `/api/business-units/:id/approval-policies` | protectedRoute | `admin:access` | Yes | Create approval policy for business unit |
| PUT | `/api/business-units/:unitId/approval-policies/:id` | protectedRoute | `admin:access` | Yes | Update approval policy |
| DELETE | `/api/business-units/:unitId/approval-policies/:id` | protectedRoute | `admin:access` | No | Delete approval policy |
| GET | `/api/business-units/:id/applicable-policy` | protectedRoute | — | No | Get applicable approval policy (walks up hierarchy) |

## Request Transfers

| Method | Path | Auth | Permission | Validation | Description |
|---|---|---|---|---|---|
| GET | `/api/request-transfers` | protectedRoute | — | No | List request transfers |
| POST | `/api/request-transfers` | protectedRoute | — | Yes | Create a request transfer between business units |
| GET | `/api/request-transfers/:id` | protectedRoute | — | No | Get transfer by ID |
| POST | `/api/request-transfers/:id/approve` | protectedRoute | `requests:approve` \| `admin:access` | No | Approve a request transfer |
| POST | `/api/request-transfers/:id/reject` | protectedRoute | `requests:approve` \| `admin:access` | No | Reject a request transfer |

## User Business Units

| Method | Path | Auth | Permission | Validation | Description |
|---|---|---|---|---|---|
| GET | `/api/users/:userId/business-units` | protectedRoute | — | No | List business units for a user |
| POST | `/api/users/:userId/business-units` | protectedRoute | `users:update` | Yes | Assign user to business unit |
| PUT | `/api/users/:userId/business-units/:id` | protectedRoute | `users:update` | Yes | Update user-business unit assignment |
| DELETE | `/api/users/:userId/business-units/:id` | protectedRoute | `users:update` | No | Remove user-business unit assignment |

## Business Unit Dashboard

| Method | Path | Auth | Permission | Validation | Description |
|---|---|---|---|---|---|
| GET | `/api/business-units/:id/dashboard` | protectedRoute | — | No | Get dashboard metrics for a business unit |
| GET | `/api/business-units/:id/budget-summary` | protectedRoute | — | No | Get budget summary for a business unit |
| GET | `/api/my/visible-business-units` | protectedRoute | — | No | Get business units visible to current user |

## Products / Catalog

| Method | Path | Auth | Permission | Validation | Description |
|---|---|---|---|---|---|
| GET | `/api/catalog/products` | protectedRoute | — | No | List products in catalog |
| GET | `/api/catalog/products/:id` | protectedRoute | — | No | Get product by ID |
| POST | `/api/catalog/products` | protectedRoute | `admin:access` | Yes | Create a product in catalog |
| PUT | `/api/catalog/products/:id` | protectedRoute | `admin:access` | Yes | Update a product |
| DELETE | `/api/catalog/products/:id` | protectedRoute | `admin:access` | No | Delete a product |

## Account Catalog

| Method | Path | Auth | Permission | Validation | Description |
|---|---|---|---|---|---|
| GET | `/api/catalog/accounts/:accountId/products` | protectedRoute | — | No | List products for a specific account |
| POST | `/api/catalog/accounts/:accountId/products` | protectedRoute | `admin:access` | Yes | Add product to account catalog |
| DELETE | `/api/catalog/accounts/:accountId/products/:catalogId` | protectedRoute | `admin:access` | No | Remove product from account catalog |
| PUT | `/api/catalog/accounts/:accountId/products/:catalogId/exclusive` | protectedRoute | `admin:access` | No | Toggle exclusive pricing for account product |

## Negotiated Prices

| Method | Path | Auth | Permission | Validation | Description |
|---|---|---|---|---|---|
| GET | `/api/catalog/products/:productId/prices` | protectedRoute | — | No | List negotiated prices for a product |
| POST | `/api/catalog/products/:productId/prices` | protectedRoute | `admin:access` | Yes | Create a negotiated price |
| PUT | `/api/catalog/prices/:id` | protectedRoute | `admin:access` | Yes | Update a negotiated price |
| DELETE | `/api/catalog/prices/:id` | protectedRoute | `admin:access` | No | Delete a negotiated price |

## Price Tiers

| Method | Path | Auth | Permission | Validation | Description |
|---|---|---|---|---|---|
| GET | `/api/catalog/products/:productId/tiers` | protectedRoute | — | No | List price tiers for a product |
| POST | `/api/catalog/products/:productId/tiers` | protectedRoute | `admin:access` | Yes | Create a price tier |
| PUT | `/api/catalog/tiers/:id` | protectedRoute | `admin:access` | Yes | Update a price tier |
| DELETE | `/api/catalog/tiers/:id` | protectedRoute | `admin:access` | No | Delete a price tier |
| GET | `/api/catalog/calculate-price` | protectedRoute | — | No | Calculate effective price (tiers + discounts) |

## Discounts

| Method | Path | Auth | Permission | Validation | Description |
|---|---|---|---|---|---|
| GET | `/api/catalog/discounts` | protectedRoute | — | No | List automatic discounts |
| POST | `/api/catalog/discounts` | protectedRoute | `admin:access` | Yes | Create an automatic discount |
| PUT | `/api/catalog/discounts/:id` | protectedRoute | `admin:access` | Yes | Update a discount |
| DELETE | `/api/catalog/discounts/:id` | protectedRoute | `admin:access` | No | Delete a discount |
| GET | `/api/catalog/discounts/applicable` | protectedRoute | — | No | Get applicable discounts for given criteria |

## Contracts

| Method | Path | Auth | Permission | Validation | Description |
|---|---|---|---|---|---|
| GET | `/api/contracts` | protectedRoute | — | No | List supplier contracts |
| GET | `/api/contracts/alerts` | protectedRoute | — | No | List all contract alerts |
| GET | `/api/contracts/expiring` | protectedRoute | — | No | List contracts expiring soon |
| GET | `/api/contracts/:id` | protectedRoute | — | No | Get contract by ID |
| POST | `/api/contracts` | protectedRoute | `admin:access` | Yes | Create a supplier contract |
| PUT | `/api/contracts/:id` | protectedRoute | `admin:access` | Yes | Update a contract |
| DELETE | `/api/contracts/:id` | protectedRoute | `admin:access` | No | Delete a contract |

## Contract Products

| Method | Path | Auth | Permission | Validation | Description |
|---|---|---|---|---|---|
| GET | `/api/contracts/:id/products` | protectedRoute | — | No | List products in a contract |
| POST | `/api/contracts/:id/products` | protectedRoute | `admin:access` | Yes | Add product to contract |
| PUT | `/api/contracts/:id/products/:productId` | protectedRoute | `admin:access` | Yes | Update contract product |
| DELETE | `/api/contracts/:id/products/:productId` | protectedRoute | `admin:access` | No | Remove product from contract |

## Contract Alerts

| Method | Path | Auth | Permission | Validation | Description |
|---|---|---|---|---|---|
| GET | `/api/contracts/:id/alerts` | protectedRoute | — | No | List alerts for a specific contract |
| POST | `/api/contracts/:id/alerts/:alertId/acknowledge` | protectedRoute | — | No | Acknowledge a contract alert |

## Auctions

| Method | Path | Auth | Permission | Validation | Description |
|---|---|---|---|---|---|
| GET | `/api/auctions` | protectedRoute | — | No | List auctions for organization |
| GET | `/api/auctions/active` | protectedRoute | — | No | List currently active auctions |
| GET | `/api/auctions/:id` | protectedRoute | — | No | Get auction by ID |
| POST | `/api/auctions` | protectedRoute | — | No | Create a reverse auction |
| PATCH | `/api/auctions/:id` | protectedRoute | — | No | Update auction details |
| POST | `/api/auctions/:id/bids` | protectedRoute | — | No | Place a bid in an auction |
| GET | `/api/auctions/:id/bids` | protectedRoute | — | No | List bids for an auction |
| POST | `/api/auctions/:id/participants` | protectedRoute | — | No | Add participant to auction |
| PATCH | `/api/auctions/:id/participants/:participantId` | protectedRoute | — | No | Update auction participant status |

## Reports

| Method | Path | Auth | Permission | Validation | Description |
|---|---|---|---|---|---|
| GET | `/api/reports/requests` | protectedRoute | `requests:read` | No | Generate requests report (CSV export) |
| GET | `/api/reports/proposals` | protectedRoute | `proposals:read` | No | Generate proposals report (CSV export) |
| GET | `/api/reports/budgets` | protectedRoute | `reports:view` | No | Generate budgets report (CSV export) |
| GET | `/api/reports/orders` | protectedRoute | `requests:read` | No | Generate orders report (CSV export) |
| GET | `/api/reports/suppliers` | protectedRoute | `companies:read` | No | Generate suppliers report (CSV export) |

## Onboarding

| Method | Path | Auth | Permission | Validation | Description |
|---|---|---|---|---|---|
| GET | `/api/onboarding/progress` | protectedRoute | — | No | Get user's onboarding progress |
| PUT | `/api/onboarding/progress` | protectedRoute | — | No | Update onboarding progress |

## Help

| Method | Path | Auth | Permission | Validation | Description |
|---|---|---|---|---|---|
| GET | `/api/help/topics` | protectedRoute | — | No | List help topics (filterable by category, role) |
| GET | `/api/help/topics/slug/:slug` | protectedRoute | — | No | Get help topic by slug |
| GET | `/api/help/topics/:id` | protectedRoute | — | No | Get help topic by ID |
| POST | `/api/help/topics` | protectedRoute | `admin:access` | No | Create a help topic (admin) |
| PUT | `/api/help/topics/:id` | protectedRoute | `admin:access` | No | Update a help topic (admin) |
| DELETE | `/api/help/topics/:id` | protectedRoute | `admin:access` | No | Delete a help topic (admin) |
| GET | `/api/help/topics/:topicId/feedback` | protectedRoute | — | No | Get feedback for a help topic |
| POST | `/api/help/topics/:topicId/feedback` | protectedRoute | — | No | Submit feedback for a help topic |
