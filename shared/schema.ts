import { sql, relations } from "drizzle-orm";

// Re-export auth schema for Replit Auth integration
export * from "./models/auth";
// Re-export chat schema for AI chat integration
export * from "./models/chat";
import { 
  pgTable, 
  text, 
  varchar, 
  timestamp, 
  integer, 
  decimal,
  boolean,
  json,
  serial
} from "drizzle-orm/pg-core";
import { createInsertSchema, createSelectSchema } from "drizzle-zod";
import { z } from "zod";

// ============ ORGANIZATIONS (Multi-tenant) ============
export const organizations = pgTable("organizations", {
  id: varchar("id", { length: 36 }).primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  cnpj: varchar("cnpj", { length: 18 }),
  address: text("address"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertOrganizationSchema = createInsertSchema(organizations).omit({ id: true, createdAt: true });
export type InsertOrganization = z.infer<typeof insertOrganizationSchema>;
export type Organization = typeof organizations.$inferSelect;

// ============ USERS ============
export const users = pgTable("users", {
  id: varchar("id", { length: 36 }).primaryKey().default(sql`gen_random_uuid()`),
  organizationId: varchar("organization_id", { length: 36 }).notNull(),
  username: text("username").notNull().unique(),
  email: text("email").notNull(),
  password: text("password").notNull(),
  name: text("name").notNull(),
  role: varchar("role", { length: 50 }).notNull().default("requisitante"), // admin, gestor, comprador, aprovador, requisitante
  department: text("department"),
  costCenterId: varchar("cost_center_id", { length: 36 }),
  status: varchar("status", { length: 20 }).notNull().default("active"), // active, inactive, suspended
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const usersRelations = relations(users, ({ one }) => ({
  organization: one(organizations, {
    fields: [users.organizationId],
    references: [organizations.id],
  }),
  costCenter: one(costCenters, {
    fields: [users.costCenterId],
    references: [costCenters.id],
  }),
}));

export const insertUserSchema = createInsertSchema(users).omit({ id: true, createdAt: true });
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

// ============ COST CENTERS ============
export const costCenters = pgTable("cost_centers", {
  id: varchar("id", { length: 36 }).primaryKey().default(sql`gen_random_uuid()`),
  organizationId: varchar("organization_id", { length: 36 }).notNull(),
  code: varchar("code", { length: 50 }).notNull(),
  name: text("name").notNull(),
  managerId: varchar("manager_id", { length: 36 }),
  budgetTotal: decimal("budget_total", { precision: 15, scale: 2 }).default("0"),
  budgetUsed: decimal("budget_used", { precision: 15, scale: 2 }).default("0"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const costCentersRelations = relations(costCenters, ({ one, many }) => ({
  organization: one(organizations, {
    fields: [costCenters.organizationId],
    references: [organizations.id],
  }),
  users: many(users),
}));

export const insertCostCenterSchema = createInsertSchema(costCenters).omit({ id: true, createdAt: true });
export type InsertCostCenter = z.infer<typeof insertCostCenterSchema>;
export type CostCenter = typeof costCenters.$inferSelect;

// ============ COMPANIES (Suppliers/Buyers) ============
export const companies = pgTable("companies", {
  id: varchar("id", { length: 36 }).primaryKey().default(sql`gen_random_uuid()`),
  organizationId: varchar("organization_id", { length: 36 }).notNull(), // who added/owns this company record
  name: text("name").notNull(),
  type: varchar("type", { length: 20 }).notNull(), // supplier, buyer, both
  category: text("category"),
  cnpj: varchar("cnpj", { length: 18 }),
  inscricaoEstadual: varchar("inscricao_estadual", { length: 20 }), // State tax registration
  stateCode: varchar("state_code", { length: 2 }), // UF: SP, RJ, MG, etc.
  fiscalRegime: varchar("fiscal_regime", { length: 30 }).default("simples_nacional"), // simples_nacional, lucro_presumido, lucro_real
  location: text("location"),
  email: text("email"),
  phone: varchar("phone", { length: 20 }),
  rating: decimal("rating", { precision: 3, scale: 2 }).default("0"),
  verified: boolean("verified").default(false),
  status: varchar("status", { length: 20 }).notNull().default("active"), // active, pending, blocked
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const companiesRelations = relations(companies, ({ one, many }) => ({
  organization: one(organizations, {
    fields: [companies.organizationId],
    references: [organizations.id],
  }),
  proposalsReceived: many(proposals),
}));

export const insertCompanySchema = createInsertSchema(companies).omit({ id: true, createdAt: true });
export type InsertCompany = z.infer<typeof insertCompanySchema>;
export type Company = typeof companies.$inferSelect;

// ============ REQUESTS/RFPs ============
export const requests = pgTable("requests", {
  id: varchar("id", { length: 36 }).primaryKey().default(sql`gen_random_uuid()`),
  organizationId: varchar("organization_id", { length: 36 }).notNull(),
  createdById: varchar("created_by_id", { length: 36 }).notNull(),
  code: varchar("code", { length: 50 }).notNull().unique(), // RFP-2026-001
  title: text("title").notNull(),
  description: text("description"),
  type: varchar("type", { length: 20 }).notNull().default("rfp"), // rfp, rfq, rfi
  costCenterId: varchar("cost_center_id", { length: 36 }),
  currency: varchar("currency", { length: 3 }).notNull().default("BRL"),
  deadline: timestamp("deadline"),
  desiredDeliveryDate: timestamp("desired_delivery_date"),
  deliveryLocation: text("delivery_location"),
  deliveryFlexible: boolean("delivery_flexible").default(false),
  visibility: varchar("visibility", { length: 20 }).notNull().default("private"), // public, private, invite_only
  status: varchar("status", { length: 20 }).notNull().default("draft"), // draft, published, closed, cancelled
  createdAt: timestamp("created_at").defaultNow().notNull(),
  publishedAt: timestamp("published_at"),
});

export const requestsRelations = relations(requests, ({ one, many }) => ({
  organization: one(organizations, {
    fields: [requests.organizationId],
    references: [organizations.id],
  }),
  creator: one(users, {
    fields: [requests.createdById],
    references: [users.id],
  }),
  costCenter: one(costCenters, {
    fields: [requests.costCenterId],
    references: [costCenters.id],
  }),
  items: many(requestItems),
  proposals: many(proposals),
}));

export const insertRequestSchema = createInsertSchema(requests).omit({ id: true, createdAt: true, publishedAt: true });
export type InsertRequest = z.infer<typeof insertRequestSchema>;
export type Request = typeof requests.$inferSelect;

// ============ REQUEST ITEMS ============
export const requestItems = pgTable("request_items", {
  id: serial("id").primaryKey(),
  requestId: varchar("request_id", { length: 36 }).notNull(),
  name: text("name").notNull(),
  description: text("description"),
  category: text("category"),
  ncmCode: varchar("ncm_code", { length: 10 }), // Brazilian product classification (e.g., 8471.30.19)
  quantity: integer("quantity").notNull(),
  unit: varchar("unit", { length: 20 }).notNull().default("Unidade"),
  targetPrice: decimal("target_price", { precision: 15, scale: 2 }),
  specifications: json("specifications"), // JSON for flexible specs
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const requestItemsRelations = relations(requestItems, ({ one, many }) => ({
  request: one(requests, {
    fields: [requestItems.requestId],
    references: [requests.id],
  }),
  proposalItems: many(proposalItems),
}));

export const insertRequestItemSchema = createInsertSchema(requestItems).omit({ id: true, createdAt: true });
export type InsertRequestItem = z.infer<typeof insertRequestItemSchema>;
export type RequestItem = typeof requestItems.$inferSelect;

// ============ PROPOSALS ============
export const proposals = pgTable("proposals", {
  id: varchar("id", { length: 36 }).primaryKey().default(sql`gen_random_uuid()`),
  requestId: varchar("request_id", { length: 36 }).notNull(),
  companyId: varchar("company_id", { length: 36 }).notNull(), // supplier submitting
  submittedById: varchar("submitted_by_id", { length: 36 }),
  code: varchar("code", { length: 50 }).notNull().unique(), // PROP-2026-001
  currency: varchar("currency", { length: 3 }).notNull().default("BRL"),
  paymentTerms: text("payment_terms"),
  validUntil: timestamp("valid_until"),
  freightType: varchar("freight_type", { length: 20 }).default("cif"), // cif, fob
  freightCost: decimal("freight_cost", { precision: 15, scale: 2 }).default("0"),
  remarks: text("remarks"),
  totalAmount: decimal("total_amount", { precision: 15, scale: 2 }).notNull(),
  totalIcms: decimal("total_icms", { precision: 15, scale: 2 }).default("0"), // Total ICMS for all items
  totalIpi: decimal("total_ipi", { precision: 15, scale: 2 }).default("0"), // Total IPI for all items
  totalPis: decimal("total_pis", { precision: 15, scale: 2 }).default("0"), // Total PIS
  totalCofins: decimal("total_cofins", { precision: 15, scale: 2 }).default("0"), // Total COFINS
  totalWithTaxes: decimal("total_with_taxes", { precision: 15, scale: 2 }), // Grand total including all taxes
  status: varchar("status", { length: 20 }).notNull().default("submitted"), // submitted, under_review, accepted, rejected
  createdAt: timestamp("created_at").defaultNow().notNull(),
  submittedAt: timestamp("submitted_at"),
});

export const proposalsRelations = relations(proposals, ({ one, many }) => ({
  request: one(requests, {
    fields: [proposals.requestId],
    references: [requests.id],
  }),
  company: one(companies, {
    fields: [proposals.companyId],
    references: [companies.id],
  }),
  items: many(proposalItems),
}));

export const insertProposalSchema = createInsertSchema(proposals).omit({ id: true, createdAt: true, submittedAt: true });
export type InsertProposal = z.infer<typeof insertProposalSchema>;
export type Proposal = typeof proposals.$inferSelect;

// ============ PROPOSAL ITEMS ============
export const proposalItems = pgTable("proposal_items", {
  id: serial("id").primaryKey(),
  proposalId: varchar("proposal_id", { length: 36 }).notNull(),
  requestItemId: integer("request_item_id").notNull(),
  unitPrice: decimal("unit_price", { precision: 15, scale: 2 }).notNull(),
  quantity: integer("quantity").notNull(),
  brandModel: text("brand_model"),
  leadTime: varchar("lead_time", { length: 100 }),
  notes: text("notes"),
  ncmCode: varchar("ncm_code", { length: 10 }), // Product NCM classification
  cfopCode: varchar("cfop_code", { length: 4 }), // CFOP for the operation (e.g., 5102, 6102)
  icmsRate: decimal("icms_rate", { precision: 5, scale: 2 }).default("0"), // ICMS percentage
  icmsAmount: decimal("icms_amount", { precision: 15, scale: 2 }).default("0"), // Calculated ICMS value
  ipiRate: decimal("ipi_rate", { precision: 5, scale: 2 }).default("0"), // IPI percentage
  ipiAmount: decimal("ipi_amount", { precision: 15, scale: 2 }).default("0"), // Calculated IPI value
  pisRate: decimal("pis_rate", { precision: 5, scale: 2 }).default("0"), // PIS percentage
  cofinsRate: decimal("cofins_rate", { precision: 5, scale: 2 }).default("0"), // COFINS percentage
  totalPrice: decimal("total_price", { precision: 15, scale: 2 }).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const proposalItemsRelations = relations(proposalItems, ({ one }) => ({
  proposal: one(proposals, {
    fields: [proposalItems.proposalId],
    references: [proposals.id],
  }),
  requestItem: one(requestItems, {
    fields: [proposalItems.requestItemId],
    references: [requestItems.id],
  }),
}));

export const insertProposalItemSchema = createInsertSchema(proposalItems).omit({ id: true, createdAt: true });
export type InsertProposalItem = z.infer<typeof insertProposalItemSchema>;
export type ProposalItem = typeof proposalItems.$inferSelect;

// ============ PROPOSAL EVALUATIONS ============
export const proposalEvaluations = pgTable("proposal_evaluations", {
  id: varchar("id", { length: 36 }).primaryKey().default(sql`gen_random_uuid()`),
  proposalId: varchar("proposal_id", { length: 36 }).notNull(),
  evaluatedById: varchar("evaluated_by_id", { length: 36 }).notNull(),
  priceScore: integer("price_score").notNull().default(0), // 1-10
  qualityScore: integer("quality_score").notNull().default(0), // 1-10
  deliveryScore: integer("delivery_score").notNull().default(0), // 1-10
  technicalScore: integer("technical_score").notNull().default(0), // 1-10
  overallScore: decimal("overall_score", { precision: 5, scale: 2 }).notNull().default("0"),
  priceWeight: integer("price_weight").notNull().default(40), // percentage weight
  qualityWeight: integer("quality_weight").notNull().default(30),
  deliveryWeight: integer("delivery_weight").notNull().default(15),
  technicalWeight: integer("technical_weight").notNull().default(15),
  notes: text("notes"),
  recommendation: varchar("recommendation", { length: 20 }), // recommend, not_recommend, neutral
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const proposalEvaluationsRelations = relations(proposalEvaluations, ({ one }) => ({
  proposal: one(proposals, {
    fields: [proposalEvaluations.proposalId],
    references: [proposals.id],
  }),
  evaluator: one(users, {
    fields: [proposalEvaluations.evaluatedById],
    references: [users.id],
  }),
}));

export const insertProposalEvaluationSchema = createInsertSchema(proposalEvaluations).omit({ id: true, createdAt: true });
export type InsertProposalEvaluation = z.infer<typeof insertProposalEvaluationSchema>;
export type ProposalEvaluation = typeof proposalEvaluations.$inferSelect;

// ============ ATTACHMENTS ============
export const attachments = pgTable("attachments", {
  id: varchar("id", { length: 36 }).primaryKey().default(sql`gen_random_uuid()`),
  organizationId: varchar("organization_id", { length: 36 }).notNull(),
  uploadedById: varchar("uploaded_by_id", { length: 36 }).notNull(),
  entityType: varchar("entity_type", { length: 50 }).notNull(), // request, proposal, company
  entityId: varchar("entity_id", { length: 36 }).notNull(),
  fileName: text("file_name").notNull(),
  fileSize: integer("file_size").notNull(),
  mimeType: varchar("mime_type", { length: 100 }).notNull(),
  objectPath: text("object_path").notNull(), // Path in object storage
  category: varchar("category", { length: 50 }), // technical_spec, terms, certificate, quote, other
  description: text("description"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const attachmentsRelations = relations(attachments, ({ one }) => ({
  organization: one(organizations, {
    fields: [attachments.organizationId],
    references: [organizations.id],
  }),
  uploader: one(users, {
    fields: [attachments.uploadedById],
    references: [users.id],
  }),
}));

export const insertAttachmentSchema = createInsertSchema(attachments).omit({ id: true, createdAt: true });
export type InsertAttachment = z.infer<typeof insertAttachmentSchema>;
export type Attachment = typeof attachments.$inferSelect;
