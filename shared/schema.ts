import { sql, relations } from "drizzle-orm";

// Re-export auth schema for Replit Auth integration
export * from "./models/auth";

// Re-export chat schema for AI integrations
export * from "./models/chat";
import { 
  pgTable, 
  text, 
  varchar, 
  timestamp, 
  integer, 
  decimal,
  numeric,
  boolean,
  json,
  jsonb,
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
  sessionTimeoutMinutes: integer("session_timeout_minutes").default(30).notNull(),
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

// ============ PASSWORD RESET TOKENS ============
export const passwordResetTokens = pgTable("password_reset_tokens", {
  id: varchar("id", { length: 36 }).primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id", { length: 36 }).notNull(),
  token: varchar("token", { length: 128 }).notNull().unique(),
  expiresAt: timestamp("expires_at").notNull(),
  usedAt: timestamp("used_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertPasswordResetTokenSchema = createInsertSchema(passwordResetTokens).omit({ id: true, createdAt: true });
export type InsertPasswordResetToken = z.infer<typeof insertPasswordResetTokenSchema>;
export type PasswordResetToken = typeof passwordResetTokens.$inferSelect;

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

// ============ BUDGETS (RF-66 to RF-73) ============
export const budgets = pgTable("budgets", {
  id: varchar("id", { length: 36 }).primaryKey().default(sql`gen_random_uuid()`),
  organizationId: varchar("organization_id", { length: 36 }).notNull(),
  costCenterId: varchar("cost_center_id", { length: 36 }),
  department: varchar("department", { length: 100 }),
  year: integer("year").notNull(),
  month: integer("month"), // null = annual budget, 1-12 = monthly budget
  totalAmount: decimal("total_amount", { precision: 15, scale: 2 }).notNull().default("0"),
  committedAmount: decimal("committed_amount", { precision: 15, scale: 2 }).notNull().default("0"),
  spentAmount: decimal("spent_amount", { precision: 15, scale: 2 }).notNull().default("0"),
  currency: varchar("currency", { length: 3 }).notNull().default("BRL"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertBudgetSchema = createInsertSchema(budgets).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertBudget = z.infer<typeof insertBudgetSchema>;
export type Budget = typeof budgets.$inferSelect;

// ============ PROJECTS (RF-72) ============
export const projects = pgTable("projects", {
  id: varchar("id", { length: 36 }).primaryKey().default(sql`gen_random_uuid()`),
  organizationId: varchar("organization_id", { length: 36 }).notNull(),
  code: varchar("code", { length: 50 }).notNull(),
  name: text("name").notNull(),
  description: text("description"),
  costCenterId: varchar("cost_center_id", { length: 36 }),
  department: varchar("department", { length: 100 }),
  budgetAmount: decimal("budget_amount", { precision: 15, scale: 2 }).default("0"),
  spentAmount: decimal("spent_amount", { precision: 15, scale: 2 }).default("0"),
  startDate: timestamp("start_date"),
  endDate: timestamp("end_date"),
  status: varchar("status", { length: 20 }).notNull().default("active"), // active, completed, cancelled, on_hold
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertProjectSchema = createInsertSchema(projects).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertProject = z.infer<typeof insertProjectSchema>;
export type Project = typeof projects.$inferSelect;

// ============ BUDGET SETTINGS (RF-70) ============
export const budgetSettings = pgTable("budget_settings", {
  id: varchar("id", { length: 36 }).primaryKey().default(sql`gen_random_uuid()`),
  organizationId: varchar("organization_id", { length: 36 }).notNull().unique(),
  blockOnBudgetExceeded: boolean("block_on_budget_exceeded").default(false),
  warningThresholdPercent: integer("warning_threshold_percent").default(80), // Yellow alert threshold
  criticalThresholdPercent: integer("critical_threshold_percent").default(100), // Red alert threshold
  requireApprovalOnExceed: boolean("require_approval_on_exceed").default(true),
  allowOverBudgetWithApproval: boolean("allow_over_budget_with_approval").default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertBudgetSettingsSchema = createInsertSchema(budgetSettings).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertBudgetSettings = z.infer<typeof insertBudgetSettingsSchema>;
export type BudgetSettings = typeof budgetSettings.$inferSelect;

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
  businessUnitId: varchar("business_unit_id", { length: 36 }), // RF-82: Business unit hierarchy
  code: varchar("code", { length: 50 }).notNull().unique(), // RFP-2026-001
  title: text("title").notNull(),
  description: text("description"),
  type: varchar("type", { length: 20 }).notNull().default("rfp"), // rfp, rfq, rfi
  costCenterId: varchar("cost_center_id", { length: 36 }),
  projectId: varchar("project_id", { length: 36 }), // RF-72: Association with projects
  estimatedValue: decimal("estimated_value", { precision: 15, scale: 2 }).default("0"), // For budget validation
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

// ============ NOTIFICATIONS ============
export const notifications = pgTable("notifications", {
  id: varchar("id", { length: 36 }).primaryKey().default(sql`gen_random_uuid()`),
  organizationId: varchar("organization_id", { length: 36 }).notNull(),
  userId: varchar("user_id", { length: 36 }), // null = broadcast to all org users
  type: varchar("type", { length: 50 }).notNull(), // proposal_received, proposal_status, deadline_reminder, rfp_published
  title: text("title").notNull(),
  message: text("message").notNull(),
  link: text("link"), // optional URL to navigate to
  metadata: json("metadata"), // additional data (requestId, proposalId, etc)
  read: boolean("read").default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const notificationsRelations = relations(notifications, ({ one }) => ({
  organization: one(organizations, {
    fields: [notifications.organizationId],
    references: [organizations.id],
  }),
  user: one(users, {
    fields: [notifications.userId],
    references: [users.id],
  }),
}));

export const insertNotificationSchema = createInsertSchema(notifications).omit({ id: true, createdAt: true });
export type InsertNotification = z.infer<typeof insertNotificationSchema>;
export type Notification = typeof notifications.$inferSelect;

// ============ QUESTIONNAIRE TEMPLATES ============
export const questionnaireTemplates = pgTable("questionnaire_templates", {
  id: varchar("id", { length: 36 }).primaryKey().default(sql`gen_random_uuid()`),
  organizationId: varchar("organization_id", { length: 36 }).notNull(),
  name: text("name").notNull(),
  description: text("description"),
  category: varchar("category", { length: 50 }), // technical, financial, compliance, general
  status: varchar("status", { length: 20 }).notNull().default("draft"), // draft, active, archived
  createdById: varchar("created_by_id", { length: 36 }).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const questionnaireTemplatesRelations = relations(questionnaireTemplates, ({ one, many }) => ({
  organization: one(organizations, {
    fields: [questionnaireTemplates.organizationId],
    references: [organizations.id],
  }),
  creator: one(users, {
    fields: [questionnaireTemplates.createdById],
    references: [users.id],
  }),
  questions: many(questionnaireQuestions),
  assignments: many(supplierQuestionnaireAssignments),
}));

export const insertQuestionnaireTemplateSchema = createInsertSchema(questionnaireTemplates).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertQuestionnaireTemplate = z.infer<typeof insertQuestionnaireTemplateSchema>;
export type QuestionnaireTemplate = typeof questionnaireTemplates.$inferSelect;

// ============ QUESTIONNAIRE QUESTIONS ============
export const questionnaireQuestions = pgTable("questionnaire_questions", {
  id: varchar("id", { length: 36 }).primaryKey().default(sql`gen_random_uuid()`),
  templateId: varchar("template_id", { length: 36 }).notNull(),
  text: text("text").notNull(),
  description: text("description"), // help text
  type: varchar("type", { length: 20 }).notNull(), // text, multiple_choice, yes_no, numeric, file
  options: json("options"), // for multiple_choice: [{value: "a", label: "Option A"}, ...]
  weight: integer("weight").notNull().default(1), // scoring weight
  required: boolean("required").notNull().default(true),
  orderIndex: integer("order_index").notNull().default(0),
  minValue: integer("min_value"), // for numeric questions
  maxValue: integer("max_value"), // for numeric questions
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const questionnaireQuestionsRelations = relations(questionnaireQuestions, ({ one, many }) => ({
  template: one(questionnaireTemplates, {
    fields: [questionnaireQuestions.templateId],
    references: [questionnaireTemplates.id],
  }),
  responses: many(questionnaireResponses),
}));

export const insertQuestionnaireQuestionSchema = createInsertSchema(questionnaireQuestions).omit({ id: true, createdAt: true });
export type InsertQuestionnaireQuestion = z.infer<typeof insertQuestionnaireQuestionSchema>;
export type QuestionnaireQuestion = typeof questionnaireQuestions.$inferSelect;

// ============ SUPPLIER QUESTIONNAIRE ASSIGNMENTS ============
export const supplierQuestionnaireAssignments = pgTable("supplier_questionnaire_assignments", {
  id: varchar("id", { length: 36 }).primaryKey().default(sql`gen_random_uuid()`),
  organizationId: varchar("organization_id", { length: 36 }).notNull(),
  templateId: varchar("template_id", { length: 36 }).notNull(),
  companyId: varchar("company_id", { length: 36 }).notNull(), // supplier
  assignedById: varchar("assigned_by_id", { length: 36 }).notNull(),
  dueDate: timestamp("due_date"),
  status: varchar("status", { length: 20 }).notNull().default("assigned"), // assigned, in_progress, submitted, reviewed
  totalScore: decimal("total_score", { precision: 5, scale: 2 }),
  maxPossibleScore: integer("max_possible_score"),
  reviewedById: varchar("reviewed_by_id", { length: 36 }),
  reviewNotes: text("review_notes"),
  lastReminderSentAt: timestamp("last_reminder_sent_at"), // RF-09: Track when reminder was last sent
  createdAt: timestamp("created_at").defaultNow().notNull(),
  submittedAt: timestamp("submitted_at"),
  reviewedAt: timestamp("reviewed_at"),
});

export const supplierQuestionnaireAssignmentsRelations = relations(supplierQuestionnaireAssignments, ({ one, many }) => ({
  organization: one(organizations, {
    fields: [supplierQuestionnaireAssignments.organizationId],
    references: [organizations.id],
  }),
  template: one(questionnaireTemplates, {
    fields: [supplierQuestionnaireAssignments.templateId],
    references: [questionnaireTemplates.id],
  }),
  company: one(companies, {
    fields: [supplierQuestionnaireAssignments.companyId],
    references: [companies.id],
  }),
  assignedBy: one(users, {
    fields: [supplierQuestionnaireAssignments.assignedById],
    references: [users.id],
  }),
  responses: many(questionnaireResponses),
}));

export const insertSupplierQuestionnaireAssignmentSchema = createInsertSchema(supplierQuestionnaireAssignments).omit({ id: true, createdAt: true, submittedAt: true, reviewedAt: true });
export type InsertSupplierQuestionnaireAssignment = z.infer<typeof insertSupplierQuestionnaireAssignmentSchema>;
export type SupplierQuestionnaireAssignment = typeof supplierQuestionnaireAssignments.$inferSelect;

// ============ QUESTIONNAIRE RESPONSES ============
export const questionnaireResponses = pgTable("questionnaire_responses", {
  id: varchar("id", { length: 36 }).primaryKey().default(sql`gen_random_uuid()`),
  assignmentId: varchar("assignment_id", { length: 36 }).notNull(),
  questionId: varchar("question_id", { length: 36 }).notNull(),
  answerText: text("answer_text"), // for text type
  answerNumber: decimal("answer_number", { precision: 15, scale: 2 }), // for numeric type
  answerBoolean: boolean("answer_boolean"), // for yes_no type
  answerOptionIds: json("answer_option_ids"), // for multiple_choice: ["a", "b"]
  fileReference: text("file_reference"), // URL or path to uploaded file
  score: integer("score"), // reviewer-assigned score (0-10)
  reviewerComments: text("reviewer_comments"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const questionnaireResponsesRelations = relations(questionnaireResponses, ({ one }) => ({
  assignment: one(supplierQuestionnaireAssignments, {
    fields: [questionnaireResponses.assignmentId],
    references: [supplierQuestionnaireAssignments.id],
  }),
  question: one(questionnaireQuestions, {
    fields: [questionnaireResponses.questionId],
    references: [questionnaireQuestions.id],
  }),
}));

export const insertQuestionnaireResponseSchema = createInsertSchema(questionnaireResponses).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertQuestionnaireResponse = z.infer<typeof insertQuestionnaireResponseSchema>;
export type QuestionnaireResponse = typeof questionnaireResponses.$inferSelect;

// ============ SUPPLIER DOCUMENTS (RF-10) ============
export const supplierDocuments = pgTable("supplier_documents", {
  id: varchar("id", { length: 36 }).primaryKey().default(sql`gen_random_uuid()`),
  organizationId: varchar("organization_id", { length: 36 }).notNull(),
  companyId: varchar("company_id", { length: 36 }).notNull(), // supplier company
  type: varchar("type", { length: 50 }).notNull(), // certification, license, financial, technical, other
  name: text("name").notNull(), // display name
  fileName: text("file_name").notNull(), // original file name
  objectPath: text("object_path").notNull(), // path in object storage
  fileSize: integer("file_size"), // size in bytes
  mimeType: varchar("mime_type", { length: 100 }),
  expiresAt: timestamp("expires_at"), // optional expiry for certifications
  status: varchar("status", { length: 20 }).notNull().default("active"), // active, expired, archived
  uploadedById: varchar("uploaded_by_id", { length: 36 }).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const supplierDocumentsRelations = relations(supplierDocuments, ({ one }) => ({
  organization: one(organizations, {
    fields: [supplierDocuments.organizationId],
    references: [organizations.id],
  }),
  company: one(companies, {
    fields: [supplierDocuments.companyId],
    references: [companies.id],
  }),
  uploadedBy: one(users, {
    fields: [supplierDocuments.uploadedById],
    references: [users.id],
  }),
}));

export const insertSupplierDocumentSchema = createInsertSchema(supplierDocuments).omit({ id: true, createdAt: true });
export type InsertSupplierDocument = z.infer<typeof insertSupplierDocumentSchema>;
export type SupplierDocument = typeof supplierDocuments.$inferSelect;

// ============ APPROVAL WORKFLOWS ============
export const approvalWorkflows = pgTable("approval_workflows", {
  id: varchar("id", { length: 36 }).primaryKey().default(sql`gen_random_uuid()`),
  organizationId: varchar("organization_id", { length: 36 }).notNull(),
  name: text("name").notNull(),
  description: text("description"),
  isActive: boolean("is_active").notNull().default(true),
  isDefault: boolean("is_default").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const approvalWorkflowSteps = pgTable("approval_workflow_steps", {
  id: varchar("id", { length: 36 }).primaryKey().default(sql`gen_random_uuid()`),
  workflowId: varchar("workflow_id", { length: 36 }).notNull(),
  name: text("name").notNull(),
  description: text("description"),
  stepOrder: integer("step_order").notNull(),
  approverType: varchar("approver_type", { length: 30 }).notNull(), // role, user, cost_center_manager
  approverRole: varchar("approver_role", { length: 50 }), // if approverType is 'role'
  approverUserId: varchar("approver_user_id", { length: 36 }), // if approverType is 'user'
  requireAllApprovers: boolean("require_all_approvers").notNull().default(false), // for parallel approvals
  timeoutHours: integer("timeout_hours"), // auto-escalate after N hours
  canDelegate: boolean("can_delegate").notNull().default(true),
});

export const approvalWorkflowRules = pgTable("approval_workflow_rules", {
  id: varchar("id", { length: 36 }).primaryKey().default(sql`gen_random_uuid()`),
  workflowId: varchar("workflow_id", { length: 36 }).notNull(),
  field: varchar("field", { length: 50 }).notNull(), // total_amount, cost_center, request_type
  operator: varchar("operator", { length: 20 }).notNull(), // equals, greater_than, less_than, contains
  value: text("value").notNull(), // threshold value or comparison value
  priority: integer("priority").notNull().default(0), // higher priority rules are evaluated first
});

export const approvalInstances = pgTable("approval_instances", {
  id: varchar("id", { length: 36 }).primaryKey().default(sql`gen_random_uuid()`),
  organizationId: varchar("organization_id", { length: 36 }).notNull(),
  workflowId: varchar("workflow_id", { length: 36 }).notNull(),
  requestId: varchar("request_id", { length: 36 }).notNull(),
  status: varchar("status", { length: 20 }).notNull().default("pending"), // pending, approved, rejected, cancelled
  currentStepOrder: integer("current_step_order").notNull().default(1),
  submittedById: varchar("submitted_by_id", { length: 36 }).notNull(),
  submittedAt: timestamp("submitted_at").defaultNow().notNull(),
  completedAt: timestamp("completed_at"),
});

export const approvalActions = pgTable("approval_actions", {
  id: varchar("id", { length: 36 }).primaryKey().default(sql`gen_random_uuid()`),
  instanceId: varchar("instance_id", { length: 36 }).notNull(),
  stepId: varchar("step_id", { length: 36 }).notNull(),
  userId: varchar("user_id", { length: 36 }).notNull(),
  action: varchar("action", { length: 20 }).notNull(), // approved, rejected, delegated
  comment: text("comment"),
  delegatedToId: varchar("delegated_to_id", { length: 36 }), // if delegated
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Relations
export const approvalWorkflowsRelations = relations(approvalWorkflows, ({ one, many }) => ({
  organization: one(organizations, {
    fields: [approvalWorkflows.organizationId],
    references: [organizations.id],
  }),
  steps: many(approvalWorkflowSteps),
  rules: many(approvalWorkflowRules),
  instances: many(approvalInstances),
}));

export const approvalWorkflowStepsRelations = relations(approvalWorkflowSteps, ({ one }) => ({
  workflow: one(approvalWorkflows, {
    fields: [approvalWorkflowSteps.workflowId],
    references: [approvalWorkflows.id],
  }),
  approverUser: one(users, {
    fields: [approvalWorkflowSteps.approverUserId],
    references: [users.id],
  }),
}));

export const approvalWorkflowRulesRelations = relations(approvalWorkflowRules, ({ one }) => ({
  workflow: one(approvalWorkflows, {
    fields: [approvalWorkflowRules.workflowId],
    references: [approvalWorkflows.id],
  }),
}));

export const approvalInstancesRelations = relations(approvalInstances, ({ one, many }) => ({
  organization: one(organizations, {
    fields: [approvalInstances.organizationId],
    references: [organizations.id],
  }),
  workflow: one(approvalWorkflows, {
    fields: [approvalInstances.workflowId],
    references: [approvalWorkflows.id],
  }),
  request: one(requests, {
    fields: [approvalInstances.requestId],
    references: [requests.id],
  }),
  submittedBy: one(users, {
    fields: [approvalInstances.submittedById],
    references: [users.id],
  }),
  actions: many(approvalActions),
}));

export const approvalActionsRelations = relations(approvalActions, ({ one }) => ({
  instance: one(approvalInstances, {
    fields: [approvalActions.instanceId],
    references: [approvalInstances.id],
  }),
  step: one(approvalWorkflowSteps, {
    fields: [approvalActions.stepId],
    references: [approvalWorkflowSteps.id],
  }),
  user: one(users, {
    fields: [approvalActions.userId],
    references: [users.id],
  }),
  delegatedTo: one(users, {
    fields: [approvalActions.delegatedToId],
    references: [users.id],
  }),
}));

// Schemas and types
export const insertApprovalWorkflowSchema = createInsertSchema(approvalWorkflows).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertApprovalWorkflow = z.infer<typeof insertApprovalWorkflowSchema>;
export type ApprovalWorkflow = typeof approvalWorkflows.$inferSelect;

export const insertApprovalWorkflowStepSchema = createInsertSchema(approvalWorkflowSteps).omit({ id: true });
export type InsertApprovalWorkflowStep = z.infer<typeof insertApprovalWorkflowStepSchema>;
export type ApprovalWorkflowStep = typeof approvalWorkflowSteps.$inferSelect;

export const insertApprovalWorkflowRuleSchema = createInsertSchema(approvalWorkflowRules).omit({ id: true });
export type InsertApprovalWorkflowRule = z.infer<typeof insertApprovalWorkflowRuleSchema>;
export type ApprovalWorkflowRule = typeof approvalWorkflowRules.$inferSelect;

export const insertApprovalInstanceSchema = createInsertSchema(approvalInstances).omit({ id: true, submittedAt: true, completedAt: true });
export type InsertApprovalInstance = z.infer<typeof insertApprovalInstanceSchema>;
export type ApprovalInstance = typeof approvalInstances.$inferSelect;

export const insertApprovalActionSchema = createInsertSchema(approvalActions).omit({ id: true, createdAt: true });
export type InsertApprovalAction = z.infer<typeof insertApprovalActionSchema>;
export type ApprovalAction = typeof approvalActions.$inferSelect;

// ============ EVALUATION CRITERIA TEMPLATES (RF-21) ============
export const evaluationCriteriaTemplates = pgTable("evaluation_criteria_templates", {
  id: varchar("id", { length: 36 }).primaryKey().default(sql`gen_random_uuid()`),
  organizationId: varchar("organization_id", { length: 36 }).notNull(),
  name: varchar("name", { length: 100 }).notNull(),
  description: text("description"),
  evaluationMethod: varchar("evaluation_method", { length: 30 }).notNull().default("best_value"), // lowest_price, best_value, technical_only
  isDefault: boolean("is_default").default(false),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const evaluationCriteria = pgTable("evaluation_criteria", {
  id: varchar("id", { length: 36 }).primaryKey().default(sql`gen_random_uuid()`),
  templateId: varchar("template_id", { length: 36 }).notNull(),
  name: varchar("name", { length: 100 }).notNull(),
  description: text("description"),
  category: varchar("category", { length: 30 }).notNull().default("custom"), // price, quality, delivery, technical, custom
  weight: integer("weight").notNull().default(10), // percentage weight (0-100)
  minScore: integer("min_score").notNull().default(0),
  maxScore: integer("max_score").notNull().default(10),
  isRequired: boolean("is_required").default(true),
  sortOrder: integer("sort_order").notNull().default(0),
});

// Link requests to evaluation templates
export const requestEvaluationConfig = pgTable("request_evaluation_config", {
  id: varchar("id", { length: 36 }).primaryKey().default(sql`gen_random_uuid()`),
  requestId: varchar("request_id", { length: 36 }).notNull().unique(),
  templateId: varchar("template_id", { length: 36 }), // null = use default or custom criteria
  customCriteria: json("custom_criteria"), // override template criteria if needed
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Relations
export const evaluationCriteriaTemplatesRelations = relations(evaluationCriteriaTemplates, ({ one, many }) => ({
  organization: one(organizations, {
    fields: [evaluationCriteriaTemplates.organizationId],
    references: [organizations.id],
  }),
  criteria: many(evaluationCriteria),
}));

export const evaluationCriteriaRelations = relations(evaluationCriteria, ({ one }) => ({
  template: one(evaluationCriteriaTemplates, {
    fields: [evaluationCriteria.templateId],
    references: [evaluationCriteriaTemplates.id],
  }),
}));

export const requestEvaluationConfigRelations = relations(requestEvaluationConfig, ({ one }) => ({
  request: one(requests, {
    fields: [requestEvaluationConfig.requestId],
    references: [requests.id],
  }),
  template: one(evaluationCriteriaTemplates, {
    fields: [requestEvaluationConfig.templateId],
    references: [evaluationCriteriaTemplates.id],
  }),
}));

// Schemas and types
export const insertEvaluationCriteriaTemplateSchema = createInsertSchema(evaluationCriteriaTemplates).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertEvaluationCriteriaTemplate = z.infer<typeof insertEvaluationCriteriaTemplateSchema>;
export type EvaluationCriteriaTemplate = typeof evaluationCriteriaTemplates.$inferSelect;

export const insertEvaluationCriterionSchema = createInsertSchema(evaluationCriteria).omit({ id: true });
export type InsertEvaluationCriterion = z.infer<typeof insertEvaluationCriterionSchema>;
export type EvaluationCriterion = typeof evaluationCriteria.$inferSelect;

export const insertRequestEvaluationConfigSchema = createInsertSchema(requestEvaluationConfig).omit({ id: true, createdAt: true });
export type InsertRequestEvaluationConfig = z.infer<typeof insertRequestEvaluationConfigSchema>;
export type RequestEvaluationConfig = typeof requestEvaluationConfig.$inferSelect;

// ============ PRICE HISTORY (RF-34) ============
export const priceHistory = pgTable("price_history", {
  id: serial("id").primaryKey(),
  organizationId: varchar("organization_id", { length: 36 }).notNull(),
  ncmCode: varchar("ncm_code", { length: 10 }),
  itemName: varchar("item_name", { length: 255 }).notNull(),
  unitPrice: decimal("unit_price", { precision: 18, scale: 4 }).notNull(),
  currency: varchar("currency", { length: 3 }).default("BRL"),
  companyId: varchar("company_id", { length: 36 }),
  proposalId: varchar("proposal_id", { length: 36 }),
  recordedAt: timestamp("recorded_at").defaultNow(),
});

export const priceHistoryRelations = relations(priceHistory, ({ one }) => ({
  organization: one(organizations, {
    fields: [priceHistory.organizationId],
    references: [organizations.id],
  }),
  company: one(companies, {
    fields: [priceHistory.companyId],
    references: [companies.id],
  }),
  proposal: one(proposals, {
    fields: [priceHistory.proposalId],
    references: [proposals.id],
  }),
}));

export const insertPriceHistorySchema = createInsertSchema(priceHistory).omit({ id: true, recordedAt: true });
export type InsertPriceHistory = z.infer<typeof insertPriceHistorySchema>;
export type PriceHistory = typeof priceHistory.$inferSelect;

// ============ CHAT CHANNELS (RF-36 to RF-39) ============
export const chatChannels = pgTable("chat_channels", {
  id: serial("id").primaryKey(),
  requestId: varchar("request_id", { length: 36 }).notNull(),
  organizationId: varchar("organization_id", { length: 36 }).notNull(),
  type: varchar("type", { length: 20 }).notNull().default("internal"), // internal, external, supplier_specific
  name: varchar("name", { length: 100 }).notNull(),
  description: text("description"),
  supplierId: varchar("supplier_id", { length: 36 }), // for supplier-specific channels
  status: varchar("status", { length: 20 }).default("active"), // active, archived, closed
  archivedAt: timestamp("archived_at"), // RF-38: for 3+ year retention
  retentionYears: integer("retention_years").default(3), // RF-38
  createdAt: timestamp("created_at").defaultNow(),
  createdById: varchar("created_by_id", { length: 36 }),
});

// Chat Participants - RF-37 and RF-39
export const chatParticipants = pgTable("chat_participants", {
  id: serial("id").primaryKey(),
  channelId: integer("channel_id").notNull(),
  userId: varchar("user_id", { length: 36 }),
  companyId: varchar("company_id", { length: 36 }), // for supplier participants
  role: varchar("role", { length: 20 }).notNull().default("participant"), // admin, moderator, participant, view_only
  department: varchar("department", { length: 100 }), // RF-37: for multi-area participation
  canPost: boolean("can_post").default(true),
  canMention: boolean("can_mention").default(true),
  lastReadAt: timestamp("last_read_at"),
  joinedAt: timestamp("joined_at").defaultNow(),
  leftAt: timestamp("left_at"),
  invitedById: varchar("invited_by_id", { length: 36 }),
});

// Chat Messages - RF-36
export const chatMessages = pgTable("chat_messages", {
  id: serial("id").primaryKey(),
  channelId: integer("channel_id").notNull(),
  senderId: varchar("sender_id", { length: 36 }),
  senderCompanyId: varchar("sender_company_id", { length: 36 }),
  content: text("content").notNull(),
  messageType: varchar("message_type", { length: 20 }).default("text"), // text, file, system
  replyToId: integer("reply_to_id"), // for threading
  mentions: text("mentions").array(), // array of user IDs mentioned
  attachmentUrl: varchar("attachment_url"),
  attachmentName: varchar("attachment_name"),
  isEdited: boolean("is_edited").default(false),
  editedAt: timestamp("edited_at"),
  isDeleted: boolean("is_deleted").default(false),
  deletedAt: timestamp("deleted_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Chat Relations
export const chatChannelsRelations = relations(chatChannels, ({ one, many }) => ({
  request: one(requests, {
    fields: [chatChannels.requestId],
    references: [requests.id],
  }),
  organization: one(organizations, {
    fields: [chatChannels.organizationId],
    references: [organizations.id],
  }),
  supplier: one(companies, {
    fields: [chatChannels.supplierId],
    references: [companies.id],
  }),
  createdBy: one(users, {
    fields: [chatChannels.createdById],
    references: [users.id],
  }),
  participants: many(chatParticipants),
  messages: many(chatMessages),
}));

export const chatParticipantsRelations = relations(chatParticipants, ({ one }) => ({
  channel: one(chatChannels, {
    fields: [chatParticipants.channelId],
    references: [chatChannels.id],
  }),
  user: one(users, {
    fields: [chatParticipants.userId],
    references: [users.id],
  }),
  company: one(companies, {
    fields: [chatParticipants.companyId],
    references: [companies.id],
  }),
  invitedBy: one(users, {
    fields: [chatParticipants.invitedById],
    references: [users.id],
  }),
}));

export const chatMessagesRelations = relations(chatMessages, ({ one }) => ({
  channel: one(chatChannels, {
    fields: [chatMessages.channelId],
    references: [chatChannels.id],
  }),
  sender: one(users, {
    fields: [chatMessages.senderId],
    references: [users.id],
  }),
  senderCompany: one(companies, {
    fields: [chatMessages.senderCompanyId],
    references: [companies.id],
  }),
  replyTo: one(chatMessages, {
    fields: [chatMessages.replyToId],
    references: [chatMessages.id],
  }),
}));

// Chat Schemas and Types
export const insertChatChannelSchema = createInsertSchema(chatChannels).omit({ id: true, createdAt: true });
export type InsertChatChannel = z.infer<typeof insertChatChannelSchema>;
export type ChatChannel = typeof chatChannels.$inferSelect;

export const insertChatParticipantSchema = createInsertSchema(chatParticipants).omit({ id: true, joinedAt: true });
export type InsertChatParticipant = z.infer<typeof insertChatParticipantSchema>;
export type ChatParticipant = typeof chatParticipants.$inferSelect;

export const insertChatMessageSchema = createInsertSchema(chatMessages).omit({ id: true, createdAt: true });
export type InsertChatMessage = z.infer<typeof insertChatMessageSchema>;
export type ChatMessage = typeof chatMessages.$inferSelect;

// ============ AUDIT LOGS (RF-41 to RF-45) ============
export const auditLogs = pgTable("audit_logs", {
  id: varchar("id", { length: 36 }).primaryKey().default(sql`gen_random_uuid()`),
  organizationId: varchar("organization_id", { length: 36 }).notNull(),
  userId: varchar("user_id", { length: 36 }),
  action: varchar("action", { length: 50 }).notNull(),
  entityType: varchar("entity_type", { length: 50 }).notNull(),
  entityId: varchar("entity_id", { length: 36 }),
  oldData: json("old_data"),
  newData: json("new_data"),
  description: text("description"),
  ipAddress: varchar("ip_address", { length: 45 }),
  userAgent: text("user_agent"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const auditLogsRelations = relations(auditLogs, ({ one }) => ({
  organization: one(organizations, {
    fields: [auditLogs.organizationId],
    references: [organizations.id],
  }),
  user: one(users, {
    fields: [auditLogs.userId],
    references: [users.id],
  }),
}));

export const insertAuditLogSchema = createInsertSchema(auditLogs).omit({ id: true, createdAt: true });
export type InsertAuditLog = z.infer<typeof insertAuditLogSchema>;
export type AuditLog = typeof auditLogs.$inferSelect;

// ============ SUPPLIER ALERT PREFERENCES (RF-57) ============
export const supplierAlertPreferences = pgTable("supplier_alert_preferences", {
  id: varchar("id", { length: 36 }).primaryKey().default(sql`gen_random_uuid()`),
  companyId: varchar("company_id", { length: 36 }), // Optional - suppliers may not have a company yet
  userId: varchar("user_id", { length: 36 }).notNull(),
  categories: text("categories").array(),
  regions: text("regions").array(),
  types: text("types").array(),
  minVolume: integer("min_volume"),
  maxVolume: integer("max_volume"),
  active: boolean("active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const supplierAlertPreferencesRelations = relations(supplierAlertPreferences, ({ one }) => ({
  company: one(companies, {
    fields: [supplierAlertPreferences.companyId],
    references: [companies.id],
  }),
  user: one(users, {
    fields: [supplierAlertPreferences.userId],
    references: [users.id],
  }),
}));

export const insertSupplierAlertPreferencesSchema = createInsertSchema(supplierAlertPreferences).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertSupplierAlertPreferences = z.infer<typeof insertSupplierAlertPreferencesSchema>;
export type SupplierAlertPreferences = typeof supplierAlertPreferences.$inferSelect;

// ============ CART (RF-60 to RF-65) ============
export const cartItems = pgTable("cart_items", {
  id: varchar("id", { length: 36 }).primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id", { length: 36 }).notNull(),
  organizationId: varchar("organization_id", { length: 36 }).notNull(),
  productId: varchar("product_id", { length: 36 }),
  productName: varchar("product_name", { length: 255 }).notNull(),
  productCategory: varchar("product_category", { length: 100 }),
  productNcmCode: varchar("product_ncm_code", { length: 20 }),
  quantity: integer("quantity").default(1).notNull(),
  unitPrice: numeric("unit_price", { precision: 15, scale: 2 }).notNull(),
  supplierId: varchar("supplier_id", { length: 36 }),
  supplierName: varchar("supplier_name", { length: 255 }),
  contractId: varchar("contract_id", { length: 36 }),
  hasContract: boolean("has_contract").default(false).notNull(),
  mode: varchar("mode", { length: 20 }).default("checkout").notNull(), // 'checkout' or 'rfq'
  metadata: jsonb("metadata"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const cartItemsRelations = relations(cartItems, ({ one }) => ({
  user: one(users, {
    fields: [cartItems.userId],
    references: [users.id],
  }),
  organization: one(organizations, {
    fields: [cartItems.organizationId],
    references: [organizations.id],
  }),
}));

export const insertCartItemSchema = createInsertSchema(cartItems).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertCartItem = z.infer<typeof insertCartItemSchema>;
export type CartItem = typeof cartItems.$inferSelect;

// ============ ORDERS (RF-64) ============
export const orders = pgTable("orders", {
  id: varchar("id", { length: 36 }).primaryKey().default(sql`gen_random_uuid()`),
  organizationId: varchar("organization_id", { length: 36 }).notNull(),
  code: varchar("code", { length: 50 }).notNull().unique(),
  buyerId: varchar("buyer_id", { length: 36 }).notNull(),
  supplierId: varchar("supplier_id", { length: 36 }),
  supplierName: varchar("supplier_name", { length: 255 }),
  requestId: varchar("request_id", { length: 36 }), // If converted from RFQ
  proposalId: varchar("proposal_id", { length: 36 }), // If converted from proposal
  status: varchar("status", { length: 50 }).default("pending").notNull(), // pending, approved, processing, shipped, delivered, cancelled
  paymentStatus: varchar("payment_status", { length: 50 }).default("pending").notNull(), // pending, paid, overdue
  paymentTerms: varchar("payment_terms", { length: 100 }),
  subtotal: numeric("subtotal", { precision: 15, scale: 2 }).notNull(),
  taxAmount: numeric("tax_amount", { precision: 15, scale: 2 }).default("0"),
  shippingAmount: numeric("shipping_amount", { precision: 15, scale: 2 }).default("0"),
  totalAmount: numeric("total_amount", { precision: 15, scale: 2 }).notNull(),
  currency: varchar("currency", { length: 3 }).default("BRL").notNull(),
  deliveryAddress: text("delivery_address"),
  deliveryDate: timestamp("delivery_date"),
  notes: text("notes"),
  approvedBy: varchar("approved_by", { length: 36 }),
  approvedAt: timestamp("approved_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const ordersRelations = relations(orders, ({ one, many }) => ({
  organization: one(organizations, {
    fields: [orders.organizationId],
    references: [organizations.id],
  }),
  buyer: one(users, {
    fields: [orders.buyerId],
    references: [users.id],
  }),
  request: one(requests, {
    fields: [orders.requestId],
    references: [requests.id],
  }),
  items: many(orderItems),
}));

export const orderItems = pgTable("order_items", {
  id: varchar("id", { length: 36 }).primaryKey().default(sql`gen_random_uuid()`),
  orderId: varchar("order_id", { length: 36 }).notNull(),
  productId: varchar("product_id", { length: 36 }),
  productName: varchar("product_name", { length: 255 }).notNull(),
  productCategory: varchar("product_category", { length: 100 }),
  ncmCode: varchar("ncm_code", { length: 20 }),
  quantity: integer("quantity").default(1).notNull(),
  unitPrice: numeric("unit_price", { precision: 15, scale: 2 }).notNull(),
  totalPrice: numeric("total_price", { precision: 15, scale: 2 }).notNull(),
  icmsRate: numeric("icms_rate", { precision: 5, scale: 2 }),
  ipiRate: numeric("ipi_rate", { precision: 5, scale: 2 }),
  pisRate: numeric("pis_rate", { precision: 5, scale: 2 }),
  cofinsRate: numeric("cofins_rate", { precision: 5, scale: 2 }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const orderItemsRelations = relations(orderItems, ({ one }) => ({
  order: one(orders, {
    fields: [orderItems.orderId],
    references: [orders.id],
  }),
}));

export const insertOrderSchema = createInsertSchema(orders).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertOrder = z.infer<typeof insertOrderSchema>;
export type Order = typeof orders.$inferSelect;

export const insertOrderItemSchema = createInsertSchema(orderItems).omit({ id: true, createdAt: true });
export type InsertOrderItem = z.infer<typeof insertOrderItemSchema>;
export type OrderItem = typeof orderItems.$inferSelect;

// ============ REQUEST TEMPLATES (RF-75) ============
export const requestTemplates = pgTable("request_templates", {
  id: varchar("id", { length: 36 }).primaryKey().default(sql`gen_random_uuid()`),
  organizationId: varchar("organization_id", { length: 36 }).notNull(),
  createdById: varchar("created_by_id", { length: 36 }).notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  category: varchar("category", { length: 100 }),
  description: text("description"),
  type: varchar("type", { length: 50 }).default("rfp"), // rfp, rfq, rfi
  deliveryLocation: text("delivery_location"),
  defaultDeadlineDays: integer("default_deadline_days").default(14),
  isPublic: boolean("is_public").default(false), // visible to all org users
  usageCount: integer("usage_count").default(0),
  lastUsedAt: timestamp("last_used_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const requestTemplateItems = pgTable("request_template_items", {
  id: varchar("id", { length: 36 }).primaryKey().default(sql`gen_random_uuid()`),
  templateId: varchar("template_id", { length: 36 }).notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  category: varchar("category", { length: 100 }),
  ncmCode: varchar("ncm_code", { length: 20 }),
  unit: varchar("unit", { length: 50 }).default("unidade"),
  defaultQuantity: integer("default_quantity").default(1),
  specifications: text("specifications"),
  sortOrder: integer("sort_order").default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const requestTemplateRelations = relations(requestTemplates, ({ many }) => ({
  items: many(requestTemplateItems),
}));

export const requestTemplateItemsRelations = relations(requestTemplateItems, ({ one }) => ({
  template: one(requestTemplates, {
    fields: [requestTemplateItems.templateId],
    references: [requestTemplates.id],
  }),
}));

export const insertRequestTemplateSchema = createInsertSchema(requestTemplates).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertRequestTemplate = z.infer<typeof insertRequestTemplateSchema>;
export type RequestTemplate = typeof requestTemplates.$inferSelect;

export const insertRequestTemplateItemSchema = createInsertSchema(requestTemplateItems).omit({ id: true, createdAt: true });
export type InsertRequestTemplateItem = z.infer<typeof insertRequestTemplateItemSchema>;
export type RequestTemplateItem = typeof requestTemplateItems.$inferSelect;

// ============ FAVORITE LISTS (RF-78, RF-79) ============
export const favoriteLists = pgTable("favorite_lists", {
  id: varchar("id", { length: 36 }).primaryKey().default(sql`gen_random_uuid()`),
  organizationId: varchar("organization_id", { length: 36 }).notNull(),
  ownerId: varchar("owner_id", { length: 36 }).notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  isPublic: boolean("is_public").default(false), // visible to all org users
  allowSharing: boolean("allow_sharing").default(true), // can be shared with specific users
  itemCount: integer("item_count").default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const favoriteListItems = pgTable("favorite_list_items", {
  id: varchar("id", { length: 36 }).primaryKey().default(sql`gen_random_uuid()`),
  listId: varchar("list_id", { length: 36 }).notNull(),
  productId: varchar("product_id", { length: 36 }), // reference to catalog product if exists
  productName: varchar("product_name", { length: 255 }).notNull(),
  productCategory: varchar("product_category", { length: 100 }),
  ncmCode: varchar("ncm_code", { length: 20 }),
  unit: varchar("unit", { length: 50 }).default("unidade"),
  defaultQuantity: integer("default_quantity").default(1),
  preferredSupplierId: varchar("preferred_supplier_id", { length: 36 }),
  preferredSupplierName: varchar("preferred_supplier_name", { length: 255 }),
  lastKnownPrice: numeric("last_known_price", { precision: 15, scale: 2 }),
  lastPriceUpdatedAt: timestamp("last_price_updated_at"),
  notes: text("notes"),
  sortOrder: integer("sort_order").default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const favoriteListShares = pgTable("favorite_list_shares", {
  id: varchar("id", { length: 36 }).primaryKey().default(sql`gen_random_uuid()`),
  listId: varchar("list_id", { length: 36 }).notNull(),
  sharedWithUserId: varchar("shared_with_user_id", { length: 36 }).notNull(),
  permission: varchar("permission", { length: 20 }).default("view").notNull(), // view, edit
  sharedById: varchar("shared_by_id", { length: 36 }).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const favoriteListRelations = relations(favoriteLists, ({ many }) => ({
  items: many(favoriteListItems),
  shares: many(favoriteListShares),
}));

export const favoriteListItemsRelations = relations(favoriteListItems, ({ one }) => ({
  list: one(favoriteLists, {
    fields: [favoriteListItems.listId],
    references: [favoriteLists.id],
  }),
}));

export const favoriteListSharesRelations = relations(favoriteListShares, ({ one }) => ({
  list: one(favoriteLists, {
    fields: [favoriteListShares.listId],
    references: [favoriteLists.id],
  }),
}));

export const insertFavoriteListSchema = createInsertSchema(favoriteLists).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertFavoriteList = z.infer<typeof insertFavoriteListSchema>;
export type FavoriteList = typeof favoriteLists.$inferSelect;

export const insertFavoriteListItemSchema = createInsertSchema(favoriteListItems).omit({ id: true, createdAt: true });
export type InsertFavoriteListItem = z.infer<typeof insertFavoriteListItemSchema>;
export type FavoriteListItem = typeof favoriteListItems.$inferSelect;

export const insertFavoriteListShareSchema = createInsertSchema(favoriteListShares).omit({ id: true, createdAt: true });
export type InsertFavoriteListShare = z.infer<typeof insertFavoriteListShareSchema>;
export type FavoriteListShare = typeof favoriteListShares.$inferSelect;

// ============ BUSINESS UNITS HIERARCHY (RF-82 to RF-88) ============
export const businessUnits = pgTable("business_units", {
  id: varchar("id", { length: 36 }).primaryKey().default(sql`gen_random_uuid()`),
  organizationId: varchar("organization_id", { length: 36 }).notNull(),
  parentId: varchar("parent_id", { length: 36 }), // null = root/matriz
  code: varchar("code", { length: 50 }).notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  type: varchar("type", { length: 50 }).notNull().default("branch"), // matriz, branch, department, project
  level: integer("level").notNull().default(0), // 0=matriz, 1=filial, 2=departamento, 3=projeto
  cnpj: varchar("cnpj", { length: 18 }), // for branches with own CNPJ
  address: text("address"),
  managerId: varchar("manager_id", { length: 36 }),
  budgetTotal: decimal("budget_total", { precision: 15, scale: 2 }).default("0"),
  budgetAllocated: decimal("budget_allocated", { precision: 15, scale: 2 }).default("0"),
  budgetSpent: decimal("budget_spent", { precision: 15, scale: 2 }).default("0"),
  allowCrossUnitVisibility: boolean("allow_cross_unit_visibility").default(false),
  allowRequestTransfer: boolean("allow_request_transfer").default(false),
  inheritParentApprovalPolicy: boolean("inherit_parent_approval_policy").default(true),
  isActive: boolean("is_active").default(true),
  path: text("path"), // materialized path for efficient queries: /matriz/filial1/dept1
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const businessUnitsRelations = relations(businessUnits, ({ one, many }) => ({
  organization: one(organizations, {
    fields: [businessUnits.organizationId],
    references: [organizations.id],
  }),
  parent: one(businessUnits, {
    fields: [businessUnits.parentId],
    references: [businessUnits.id],
    relationName: "parentChild",
  }),
  children: many(businessUnits, { relationName: "parentChild" }),
}));

export const insertBusinessUnitSchema = createInsertSchema(businessUnits).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertBusinessUnit = z.infer<typeof insertBusinessUnitSchema>;
export type BusinessUnit = typeof businessUnits.$inferSelect;

// Unit-specific approval policies (RF-84)
export const unitApprovalPolicies = pgTable("unit_approval_policies", {
  id: varchar("id", { length: 36 }).primaryKey().default(sql`gen_random_uuid()`),
  businessUnitId: varchar("business_unit_id", { length: 36 }).notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  minAmount: decimal("min_amount", { precision: 15, scale: 2 }).default("0"),
  maxAmount: decimal("max_amount", { precision: 15, scale: 2 }),
  requiresApproval: boolean("requires_approval").default(true),
  approverRoles: text("approver_roles").array(), // roles that can approve
  approverUserIds: text("approver_user_ids").array(), // specific users
  escalationUnitId: varchar("escalation_unit_id", { length: 36 }), // escalate to parent unit
  autoApproveIfUnderLimit: boolean("auto_approve_if_under_limit").default(false),
  limitForAutoApprove: decimal("limit_for_auto_approve", { precision: 15, scale: 2 }),
  isActive: boolean("is_active").default(true),
  priority: integer("priority").default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const unitApprovalPoliciesRelations = relations(unitApprovalPolicies, ({ one }) => ({
  businessUnit: one(businessUnits, {
    fields: [unitApprovalPolicies.businessUnitId],
    references: [businessUnits.id],
  }),
}));

export const insertUnitApprovalPolicySchema = createInsertSchema(unitApprovalPolicies).omit({ id: true, createdAt: true });
export type InsertUnitApprovalPolicy = z.infer<typeof insertUnitApprovalPolicySchema>;
export type UnitApprovalPolicy = typeof unitApprovalPolicies.$inferSelect;

// Request transfers between units (RF-87)
export const requestTransfers = pgTable("request_transfers", {
  id: varchar("id", { length: 36 }).primaryKey().default(sql`gen_random_uuid()`),
  requestId: varchar("request_id", { length: 36 }).notNull(),
  fromUnitId: varchar("from_unit_id", { length: 36 }).notNull(),
  toUnitId: varchar("to_unit_id", { length: 36 }).notNull(),
  transferredById: varchar("transferred_by_id", { length: 36 }).notNull(),
  reason: text("reason"),
  status: varchar("status", { length: 20 }).default("pending"), // pending, approved, rejected, completed
  approvedById: varchar("approved_by_id", { length: 36 }),
  approvedAt: timestamp("approved_at"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const requestTransfersRelations = relations(requestTransfers, ({ one }) => ({
  request: one(requests, {
    fields: [requestTransfers.requestId],
    references: [requests.id],
  }),
  fromUnit: one(businessUnits, {
    fields: [requestTransfers.fromUnitId],
    references: [businessUnits.id],
  }),
  toUnit: one(businessUnits, {
    fields: [requestTransfers.toUnitId],
    references: [businessUnits.id],
  }),
}));

export const insertRequestTransferSchema = createInsertSchema(requestTransfers).omit({ id: true, createdAt: true });
export type InsertRequestTransfer = z.infer<typeof insertRequestTransferSchema>;
export type RequestTransfer = typeof requestTransfers.$inferSelect;

// User business unit assignments (for users in multiple units)
export const userBusinessUnits = pgTable("user_business_units", {
  id: varchar("id", { length: 36 }).primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id", { length: 36 }).notNull(),
  businessUnitId: varchar("business_unit_id", { length: 36 }).notNull(),
  role: varchar("role", { length: 50 }).default("member"), // member, manager, admin
  isPrimary: boolean("is_primary").default(false),
  canViewSubordinates: boolean("can_view_subordinates").default(false), // RF-85: gestor vê unidade + subordinadas
  canViewAll: boolean("can_view_all").default(false), // RF-85: admin corporativo vê todas
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const userBusinessUnitsRelations = relations(userBusinessUnits, ({ one }) => ({
  user: one(users, {
    fields: [userBusinessUnits.userId],
    references: [users.id],
  }),
  businessUnit: one(businessUnits, {
    fields: [userBusinessUnits.businessUnitId],
    references: [businessUnits.id],
  }),
}));

export const insertUserBusinessUnitSchema = createInsertSchema(userBusinessUnits).omit({ id: true, createdAt: true });
export type InsertUserBusinessUnit = z.infer<typeof insertUserBusinessUnitSchema>;
export type UserBusinessUnit = typeof userBusinessUnits.$inferSelect;

// ============ PRODUCT CATALOG (RF-89 to RF-96) ============

// Product catalog - master list of products
export const productCatalog = pgTable("product_catalog", {
  id: varchar("id", { length: 36 }).primaryKey().default(sql`gen_random_uuid()`),
  organizationId: varchar("organization_id", { length: 36 }).notNull(),
  supplierId: varchar("supplier_id", { length: 36 }), // Company ID of supplier
  sku: varchar("sku", { length: 100 }),
  name: text("name").notNull(),
  description: text("description"),
  category: varchar("category", { length: 100 }),
  subcategory: varchar("subcategory", { length: 100 }),
  ncmCode: varchar("ncm_code", { length: 10 }), // Brazilian fiscal code
  unit: varchar("unit", { length: 20 }).notNull().default("UN"),
  basePrice: decimal("base_price", { precision: 15, scale: 2 }).notNull(),
  marketPrice: decimal("market_price", { precision: 15, scale: 2 }), // RF-96: For comparison
  currency: varchar("currency", { length: 3 }).notNull().default("BRL"),
  imageUrl: text("image_url"),
  specifications: jsonb("specifications").$type<Record<string, string>>(),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertProductCatalogSchema = createInsertSchema(productCatalog).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertProductCatalog = z.infer<typeof insertProductCatalogSchema>;
export type ProductCatalog = typeof productCatalog.$inferSelect;

// Account catalogs - products approved for specific accounts (RF-89)
export const accountCatalogs = pgTable("account_catalogs", {
  id: varchar("id", { length: 36 }).primaryKey().default(sql`gen_random_uuid()`),
  organizationId: varchar("organization_id", { length: 36 }).notNull(),
  accountId: varchar("account_id", { length: 36 }).notNull(), // Company ID of buyer account
  productId: varchar("product_id", { length: 36 }).notNull(),
  isExclusive: boolean("is_exclusive").default(false), // RF-90: Product exclusive to this account
  isApproved: boolean("is_approved").default(true),
  approvedById: varchar("approved_by_id", { length: 36 }),
  approvedAt: timestamp("approved_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertAccountCatalogSchema = createInsertSchema(accountCatalogs).omit({ id: true, createdAt: true });
export type InsertAccountCatalog = z.infer<typeof insertAccountCatalogSchema>;
export type AccountCatalog = typeof accountCatalogs.$inferSelect;

// Negotiated prices - special prices for accounts (RF-91)
export const negotiatedPrices = pgTable("negotiated_prices", {
  id: varchar("id", { length: 36 }).primaryKey().default(sql`gen_random_uuid()`),
  organizationId: varchar("organization_id", { length: 36 }).notNull(),
  productId: varchar("product_id", { length: 36 }).notNull(),
  accountId: varchar("account_id", { length: 36 }), // If null, applies to all
  contractId: varchar("contract_id", { length: 36 }), // Optional contract reference
  negotiatedPrice: decimal("negotiated_price", { precision: 15, scale: 2 }).notNull(),
  discountPercent: decimal("discount_percent", { precision: 5, scale: 2 }),
  validFrom: timestamp("valid_from").defaultNow().notNull(),
  validUntil: timestamp("valid_until"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertNegotiatedPriceSchema = createInsertSchema(negotiatedPrices).omit({ id: true, createdAt: true });
export type InsertNegotiatedPrice = z.infer<typeof insertNegotiatedPriceSchema>;
export type NegotiatedPrice = typeof negotiatedPrices.$inferSelect;

// Price tiers - quantity-based pricing (RF-92)
export const priceTiers = pgTable("price_tiers", {
  id: varchar("id", { length: 36 }).primaryKey().default(sql`gen_random_uuid()`),
  organizationId: varchar("organization_id", { length: 36 }).notNull(),
  productId: varchar("product_id", { length: 36 }).notNull(),
  accountId: varchar("account_id", { length: 36 }), // If null, applies to all
  minQuantity: integer("min_quantity").notNull(),
  maxQuantity: integer("max_quantity"), // Null = unlimited
  tierPrice: decimal("tier_price", { precision: 15, scale: 2 }).notNull(),
  discountPercent: decimal("discount_percent", { precision: 5, scale: 2 }),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertPriceTierSchema = createInsertSchema(priceTiers).omit({ id: true, createdAt: true });
export type InsertPriceTier = z.infer<typeof insertPriceTierSchema>;
export type PriceTier = typeof priceTiers.$inferSelect;

// Auto discounts - volume, category or contract based (RF-93)
export const autoDiscounts = pgTable("auto_discounts", {
  id: varchar("id", { length: 36 }).primaryKey().default(sql`gen_random_uuid()`),
  organizationId: varchar("organization_id", { length: 36 }).notNull(),
  name: varchar("name", { length: 200 }).notNull(),
  description: text("description"),
  discountType: varchar("discount_type", { length: 20 }).notNull(), // volume, category, contract, order_total
  discountMethod: varchar("discount_method", { length: 20 }).notNull(), // percent, fixed
  discountValue: decimal("discount_value", { precision: 15, scale: 2 }).notNull(),
  // Conditions
  minOrderTotal: decimal("min_order_total", { precision: 15, scale: 2 }),
  minQuantity: integer("min_quantity"),
  categoryFilter: varchar("category_filter", { length: 100 }),
  accountId: varchar("account_id", { length: 36 }), // Specific account or null for all
  contractId: varchar("contract_id", { length: 36 }), // Contract-based discount
  // Validity
  validFrom: timestamp("valid_from").defaultNow().notNull(),
  validUntil: timestamp("valid_until"),
  isActive: boolean("is_active").default(true),
  priority: integer("priority").default(0), // Higher = applied first
  isStackable: boolean("is_stackable").default(false), // Can combine with other discounts
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertAutoDiscountSchema = createInsertSchema(autoDiscounts).omit({ id: true, createdAt: true });
export type InsertAutoDiscount = z.infer<typeof insertAutoDiscountSchema>;
export type AutoDiscount = typeof autoDiscounts.$inferSelect;

// Supplier contracts (RF-94)
export const supplierContracts = pgTable("supplier_contracts", {
  id: varchar("id", { length: 36 }).primaryKey().default(sql`gen_random_uuid()`),
  organizationId: varchar("organization_id", { length: 36 }).notNull(),
  supplierId: varchar("supplier_id", { length: 36 }).notNull(), // Company ID
  contractNumber: varchar("contract_number", { length: 100 }).notNull(),
  title: varchar("title", { length: 300 }).notNull(),
  description: text("description"),
  // Terms
  paymentTerms: varchar("payment_terms", { length: 100 }),
  deliveryTerms: varchar("delivery_terms", { length: 200 }),
  minimumOrderValue: decimal("minimum_order_value", { precision: 15, scale: 2 }),
  // Validity
  startDate: timestamp("start_date").notNull(),
  endDate: timestamp("end_date").notNull(),
  status: varchar("status", { length: 20 }).notNull().default("active"), // draft, active, expiring, expired, cancelled
  // Alert settings (RF-95)
  alertDays: jsonb("alert_days").$type<number[]>().default([30, 15, 7]),
  blockOnExpiry: boolean("block_on_expiry").default(true),
  // Metadata
  documentUrl: text("document_url"),
  signedById: varchar("signed_by_id", { length: 36 }),
  signedAt: timestamp("signed_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertSupplierContractSchema = createInsertSchema(supplierContracts).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertSupplierContract = z.infer<typeof insertSupplierContractSchema>;
export type SupplierContract = typeof supplierContracts.$inferSelect;

// Contract products - products covered by contract (RF-94)
export const contractProducts = pgTable("contract_products", {
  id: varchar("id", { length: 36 }).primaryKey().default(sql`gen_random_uuid()`),
  contractId: varchar("contract_id", { length: 36 }).notNull(),
  productId: varchar("product_id", { length: 36 }).notNull(),
  contractPrice: decimal("contract_price", { precision: 15, scale: 2 }).notNull(),
  maxQuantity: integer("max_quantity"), // Optional quantity limit
  usedQuantity: integer("used_quantity").default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertContractProductSchema = createInsertSchema(contractProducts).omit({ id: true, createdAt: true });
export type InsertContractProduct = z.infer<typeof insertContractProductSchema>;
export type ContractProduct = typeof contractProducts.$inferSelect;

// Contract alerts (RF-95)
export const contractAlerts = pgTable("contract_alerts", {
  id: varchar("id", { length: 36 }).primaryKey().default(sql`gen_random_uuid()`),
  contractId: varchar("contract_id", { length: 36 }).notNull(),
  alertType: varchar("alert_type", { length: 20 }).notNull(), // expiring_30, expiring_15, expiring_7, expired
  daysUntilExpiry: integer("days_until_expiry"),
  sentAt: timestamp("sent_at"),
  acknowledgedById: varchar("acknowledged_by_id", { length: 36 }),
  acknowledgedAt: timestamp("acknowledged_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertContractAlertSchema = createInsertSchema(contractAlerts).omit({ id: true, createdAt: true });
export type InsertContractAlert = z.infer<typeof insertContractAlertSchema>;
export type ContractAlert = typeof contractAlerts.$inferSelect;

// ============ REVERSE AUCTIONS (RF-18) ============
export const reverseAuctions = pgTable("reverse_auctions", {
  id: varchar("id", { length: 36 }).primaryKey().default(sql`gen_random_uuid()`),
  organizationId: varchar("organization_id", { length: 36 }).notNull(),
  requestId: varchar("request_id", { length: 36 }).notNull(),
  createdById: varchar("created_by_id", { length: 36 }).notNull(),
  title: text("title").notNull(),
  description: text("description"),
  status: varchar("status", { length: 20 }).notNull().default("draft"), // draft, scheduled, active, paused, completed, cancelled
  auctionType: varchar("auction_type", { length: 20 }).notNull().default("english_reverse"), // english_reverse, sealed_bid, dutch_reverse
  startingPrice: decimal("starting_price", { precision: 15, scale: 2 }).notNull(),
  currentLowestBid: decimal("current_lowest_bid", { precision: 15, scale: 2 }),
  minimumDecrement: decimal("minimum_decrement", { precision: 15, scale: 2 }).default("0.01"),
  decrementType: varchar("decrement_type", { length: 20 }).notNull().default("value"), // value, percentage
  currency: varchar("currency", { length: 3 }).notNull().default("BRL"),
  startTime: timestamp("start_time").notNull(),
  endTime: timestamp("end_time").notNull(),
  originalEndTime: timestamp("original_end_time").notNull(),
  autoExtend: boolean("auto_extend").default(true),
  extensionMinutes: integer("extension_minutes").default(5),
  extensionTriggerMinutes: integer("extension_trigger_minutes").default(2),
  maxExtensions: integer("max_extensions").default(10),
  extensionsUsed: integer("extensions_used").default(0),
  reservePrice: decimal("reserve_price", { precision: 15, scale: 2 }),
  winnerId: varchar("winner_id", { length: 36 }),
  totalBids: integer("total_bids").default(0),
  totalParticipants: integer("total_participants").default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertReverseAuctionSchema = createInsertSchema(reverseAuctions).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertReverseAuction = z.infer<typeof insertReverseAuctionSchema>;
export type ReverseAuction = typeof reverseAuctions.$inferSelect;

// Auction bids
export const auctionBids = pgTable("auction_bids", {
  id: varchar("id", { length: 36 }).primaryKey().default(sql`gen_random_uuid()`),
  auctionId: varchar("auction_id", { length: 36 }).notNull(),
  supplierId: varchar("supplier_id", { length: 36 }).notNull(), // company id
  supplierUserId: varchar("supplier_user_id", { length: 36 }).notNull(), // user who placed bid
  bidAmount: decimal("bid_amount", { precision: 15, scale: 2 }).notNull(),
  previousBidAmount: decimal("previous_bid_amount", { precision: 15, scale: 2 }),
  rank: integer("rank"),
  notes: text("notes"),
  isAutoBid: boolean("is_auto_bid").default(false),
  isWinning: boolean("is_winning").default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertAuctionBidSchema = createInsertSchema(auctionBids).omit({ id: true, createdAt: true });
export type InsertAuctionBid = z.infer<typeof insertAuctionBidSchema>;
export type AuctionBid = typeof auctionBids.$inferSelect;

// Auction participants (invited/registered suppliers)
export const auctionParticipants = pgTable("auction_participants", {
  id: varchar("id", { length: 36 }).primaryKey().default(sql`gen_random_uuid()`),
  auctionId: varchar("auction_id", { length: 36 }).notNull(),
  supplierId: varchar("supplier_id", { length: 36 }).notNull(),
  status: varchar("status", { length: 20 }).notNull().default("invited"), // invited, accepted, declined, disqualified
  invitedAt: timestamp("invited_at").defaultNow().notNull(),
  respondedAt: timestamp("responded_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertAuctionParticipantSchema = createInsertSchema(auctionParticipants).omit({ id: true, createdAt: true });
export type InsertAuctionParticipant = z.infer<typeof insertAuctionParticipantSchema>;
export type AuctionParticipant = typeof auctionParticipants.$inferSelect;

// ============ ONBOARDING PROGRESS ============
export const onboardingProgress = pgTable("onboarding_progress", {
  id: varchar("id", { length: 36 }).primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id", { length: 36 }).notNull(),
  organizationId: varchar("organization_id", { length: 36 }).notNull(),
  role: varchar("role", { length: 50 }).notNull().default("requisitante"),
  tourCompleted: boolean("tour_completed").default(false).notNull(),
  tourDismissed: boolean("tour_dismissed").default(false).notNull(),
  tourCurrentStep: integer("tour_current_step").default(0).notNull(),
  checklistItems: jsonb("checklist_items").default('{}').notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertOnboardingProgressSchema = createInsertSchema(onboardingProgress).omit({ id: true, createdAt: true });
export type InsertOnboardingProgress = z.infer<typeof insertOnboardingProgressSchema>;
export type OnboardingProgress = typeof onboardingProgress.$inferSelect;

// ============ HELP TOPICS ============
export const helpTopics = pgTable("help_topics", {
  id: varchar("id", { length: 36 }).primaryKey().default(sql`gen_random_uuid()`),
  organizationId: varchar("organization_id", { length: 36 }),
  slug: varchar("slug", { length: 100 }).notNull(),
  title: text("title").notNull(),
  content: text("content").notNull(),
  type: varchar("type", { length: 20 }).notNull().default("doc"),
  category: varchar("category", { length: 50 }),
  roles: text("roles").array(),
  videoUrl: text("video_url"),
  sortOrder: integer("sort_order").default(0).notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  version: integer("version").default(1).notNull(),
  createdBy: varchar("created_by", { length: 36 }),
  updatedBy: varchar("updated_by", { length: 36 }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertHelpTopicSchema = createInsertSchema(helpTopics).omit({ id: true, createdAt: true });
export type InsertHelpTopic = z.infer<typeof insertHelpTopicSchema>;
export type HelpTopic = typeof helpTopics.$inferSelect;

// ============ HELP FEEDBACK ============
export const helpFeedback = pgTable("help_feedback", {
  id: varchar("id", { length: 36 }).primaryKey().default(sql`gen_random_uuid()`),
  topicId: varchar("topic_id", { length: 36 }).notNull(),
  userId: varchar("user_id", { length: 36 }).notNull(),
  useful: boolean("useful").notNull(),
  comment: text("comment"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertHelpFeedbackSchema = createInsertSchema(helpFeedback).omit({ id: true, createdAt: true });
export type InsertHelpFeedback = z.infer<typeof insertHelpFeedbackSchema>;
export type HelpFeedback = typeof helpFeedback.$inferSelect;

// ============ REQUEST ATTACHMENTS ============
export const requestAttachments = pgTable("request_attachments", {
  id: varchar("id", { length: 36 }).primaryKey().default(sql`gen_random_uuid()`),
  requestId: varchar("request_id", { length: 36 }).notNull(),
  fileName: text("file_name").notNull(),
  fileSize: integer("file_size").notNull(),
  mimeType: varchar("mime_type", { length: 100 }),
  storagePath: text("storage_path").notNull(),
  uploadedBy: varchar("uploaded_by", { length: 36 }).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertRequestAttachmentSchema = createInsertSchema(requestAttachments).omit({ id: true, createdAt: true });
export type InsertRequestAttachment = z.infer<typeof insertRequestAttachmentSchema>;
export type RequestAttachment = typeof requestAttachments.$inferSelect;

// ============ IDEMPOTENCY KEYS (RF-51) ============
export const idempotencyKeys = pgTable("idempotency_keys", {
  id: varchar("id", { length: 36 }).primaryKey().default(sql`gen_random_uuid()`),
  key: varchar("key", { length: 255 }).notNull(),
  userId: varchar("user_id", { length: 36 }).notNull(),
  endpoint: text("endpoint").notNull(),
  method: varchar("method", { length: 10 }).notNull(),
  statusCode: integer("status_code"),
  responseBody: jsonb("response_body"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  expiresAt: timestamp("expires_at").notNull(),
});
