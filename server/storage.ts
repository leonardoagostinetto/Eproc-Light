// Database storage implementation using Drizzle ORM - from blueprint:javascript_database
import { 
  users, 
  organizations,
  companies,
  requests,
  requestItems,
  proposals,
  proposalItems,
  costCenters,
  proposalEvaluations,
  notifications,
  questionnaireTemplates,
  questionnaireQuestions,
  supplierQuestionnaireAssignments,
  questionnaireResponses,
  supplierDocuments,
  type User, 
  type InsertUser,
  type Organization,
  type InsertOrganization,
  type Company,
  type InsertCompany,
  type Request,
  type InsertRequest,
  type RequestItem,
  type InsertRequestItem,
  type Proposal,
  type InsertProposal,
  type ProposalItem,
  type InsertProposalItem,
  type CostCenter,
  type InsertCostCenter,
  type ProposalEvaluation,
  type InsertProposalEvaluation,
  type Notification,
  type InsertNotification,
  type QuestionnaireTemplate,
  type InsertQuestionnaireTemplate,
  type QuestionnaireQuestion,
  type InsertQuestionnaireQuestion,
  type SupplierQuestionnaireAssignment,
  type InsertSupplierQuestionnaireAssignment,
  type QuestionnaireResponse,
  type InsertQuestionnaireResponse,
  type SupplierDocument,
  type InsertSupplierDocument,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc, sql, asc } from "drizzle-orm";

export interface IStorage {
  // ============ USERS ============
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  getUsersByOrganization(organizationId: string): Promise<User[]>;
  updateUser(id: string, updates: Partial<InsertUser>): Promise<User | undefined>;
  
  // ============ ORGANIZATIONS ============
  getOrganization(id: string): Promise<Organization | undefined>;
  createOrganization(org: InsertOrganization): Promise<Organization>;
  listOrganizations(): Promise<Organization[]>;
  updateOrganization(id: string, updates: Partial<InsertOrganization>): Promise<Organization | undefined>;
  
  // ============ COMPANIES ============
  getCompany(id: string): Promise<Company | undefined>;
  createCompany(company: InsertCompany): Promise<Company>;
  listCompanies(organizationId: string, filters?: { type?: string; category?: string }): Promise<Company[]>;
  updateCompany(id: string, updates: Partial<InsertCompany>): Promise<Company | undefined>;
  
  // ============ COST CENTERS ============
  getCostCenter(id: string): Promise<CostCenter | undefined>;
  createCostCenter(costCenter: InsertCostCenter): Promise<CostCenter>;
  listCostCenters(organizationId: string): Promise<CostCenter[]>;
  updateCostCenter(id: string, updates: Partial<InsertCostCenter>): Promise<CostCenter | undefined>;
  
  // ============ REQUESTS/RFPs ============
  getRequest(id: string): Promise<Request | undefined>;
  createRequest(request: InsertRequest): Promise<Request>;
  listRequests(organizationId: string, filters?: { status?: string; createdById?: string }): Promise<Request[]>;
  updateRequest(id: string, updates: Partial<InsertRequest>): Promise<Request | undefined>;
  publishRequest(id: string): Promise<Request | undefined>;
  
  // ============ REQUEST ITEMS ============
  getRequestItem(id: number): Promise<RequestItem | undefined>;
  createRequestItem(item: InsertRequestItem): Promise<RequestItem>;
  listRequestItems(requestId: string): Promise<RequestItem[]>;
  updateRequestItem(id: number, updates: Partial<InsertRequestItem>): Promise<RequestItem | undefined>;
  deleteRequestItem(id: number): Promise<boolean>;
  
  // ============ PROPOSALS ============
  getProposal(id: string): Promise<Proposal | undefined>;
  createProposal(proposal: InsertProposal): Promise<Proposal>;
  listProposals(requestId: string): Promise<Proposal[]>;
  listProposalsByCompany(companyId: string): Promise<Proposal[]>;
  updateProposal(id: string, updates: Partial<InsertProposal>): Promise<Proposal | undefined>;
  submitProposal(id: string): Promise<Proposal | undefined>;
  
  // ============ PROPOSAL ITEMS ============
  getProposalItem(id: number): Promise<ProposalItem | undefined>;
  createProposalItem(item: InsertProposalItem): Promise<ProposalItem>;
  listProposalItems(proposalId: string): Promise<ProposalItem[]>;
  updateProposalItem(id: number, updates: Partial<InsertProposalItem>): Promise<ProposalItem | undefined>;
  deleteProposalItem(id: number): Promise<boolean>;
  
  // ============ PROPOSAL EVALUATIONS ============
  getProposalEvaluation(id: string): Promise<ProposalEvaluation | undefined>;
  getEvaluationByProposal(proposalId: string): Promise<ProposalEvaluation | undefined>;
  createProposalEvaluation(evaluation: InsertProposalEvaluation): Promise<ProposalEvaluation>;
  updateProposalEvaluation(id: string, updates: Partial<InsertProposalEvaluation>): Promise<ProposalEvaluation | undefined>;
  listEvaluationsByRequest(requestId: string): Promise<ProposalEvaluation[]>;
  
  // ============ NOTIFICATIONS ============
  createNotification(notification: InsertNotification): Promise<Notification>;
  listNotifications(organizationId: string, userId?: string, unreadOnly?: boolean): Promise<Notification[]>;
  markNotificationRead(id: string): Promise<Notification | undefined>;
  markAllNotificationsRead(organizationId: string, userId: string): Promise<number>;
  getUnreadCount(organizationId: string, userId?: string): Promise<number>;
  
  // ============ QUESTIONNAIRE TEMPLATES ============
  getQuestionnaireTemplate(id: string): Promise<QuestionnaireTemplate | undefined>;
  createQuestionnaireTemplate(template: InsertQuestionnaireTemplate): Promise<QuestionnaireTemplate>;
  listQuestionnaireTemplates(organizationId: string, filters?: { status?: string; category?: string }): Promise<QuestionnaireTemplate[]>;
  updateQuestionnaireTemplate(id: string, updates: Partial<InsertQuestionnaireTemplate>): Promise<QuestionnaireTemplate | undefined>;
  deleteQuestionnaireTemplate(id: string): Promise<boolean>;
  
  // ============ QUESTIONNAIRE QUESTIONS ============
  getQuestionnaireQuestion(id: string): Promise<QuestionnaireQuestion | undefined>;
  createQuestionnaireQuestion(question: InsertQuestionnaireQuestion): Promise<QuestionnaireQuestion>;
  listQuestionnaireQuestions(templateId: string): Promise<QuestionnaireQuestion[]>;
  updateQuestionnaireQuestion(id: string, updates: Partial<InsertQuestionnaireQuestion>): Promise<QuestionnaireQuestion | undefined>;
  deleteQuestionnaireQuestion(id: string): Promise<boolean>;
  
  // ============ SUPPLIER QUESTIONNAIRE ASSIGNMENTS ============
  getSupplierQuestionnaireAssignment(id: string): Promise<SupplierQuestionnaireAssignment | undefined>;
  createSupplierQuestionnaireAssignment(assignment: InsertSupplierQuestionnaireAssignment): Promise<SupplierQuestionnaireAssignment>;
  listSupplierQuestionnaireAssignments(organizationId: string, filters?: { companyId?: string; templateId?: string; status?: string }): Promise<SupplierQuestionnaireAssignment[]>;
  updateSupplierQuestionnaireAssignment(id: string, updates: Partial<InsertSupplierQuestionnaireAssignment>): Promise<SupplierQuestionnaireAssignment | undefined>;
  
  // ============ QUESTIONNAIRE RESPONSES ============
  getQuestionnaireResponse(id: string): Promise<QuestionnaireResponse | undefined>;
  createQuestionnaireResponse(response: InsertQuestionnaireResponse): Promise<QuestionnaireResponse>;
  listQuestionnaireResponses(assignmentId: string): Promise<QuestionnaireResponse[]>;
  updateQuestionnaireResponse(id: string, updates: Partial<InsertQuestionnaireResponse>): Promise<QuestionnaireResponse | undefined>;
  upsertQuestionnaireResponse(response: InsertQuestionnaireResponse): Promise<QuestionnaireResponse>;
  
  // ============ SUPPLIER DOCUMENTS (RF-10) ============
  getSupplierDocument(id: string): Promise<SupplierDocument | undefined>;
  createSupplierDocument(document: InsertSupplierDocument): Promise<SupplierDocument>;
  listSupplierDocuments(organizationId: string, filters?: { companyId?: string; type?: string; status?: string }): Promise<SupplierDocument[]>;
  updateSupplierDocument(id: string, updates: Partial<InsertSupplierDocument>): Promise<SupplierDocument | undefined>;
  deleteSupplierDocument(id: string): Promise<boolean>;
}

export class DatabaseStorage implements IStorage {
  // ============ USERS ============
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async getUsersByOrganization(organizationId: string): Promise<User[]> {
    return await db.select().from(users).where(eq(users.organizationId, organizationId));
  }

  async updateUser(id: string, updates: Partial<InsertUser>): Promise<User | undefined> {
    const [user] = await db.update(users).set(updates).where(eq(users.id, id)).returning();
    return user || undefined;
  }

  // ============ ORGANIZATIONS ============
  async getOrganization(id: string): Promise<Organization | undefined> {
    const [org] = await db.select().from(organizations).where(eq(organizations.id, id));
    return org || undefined;
  }

  async createOrganization(org: InsertOrganization): Promise<Organization> {
    const [organization] = await db.insert(organizations).values(org).returning();
    return organization;
  }

  async listOrganizations(): Promise<Organization[]> {
    return await db.select().from(organizations).orderBy(desc(organizations.createdAt));
  }

  async updateOrganization(id: string, updates: Partial<InsertOrganization>): Promise<Organization | undefined> {
    const [org] = await db.update(organizations).set(updates).where(eq(organizations.id, id)).returning();
    return org || undefined;
  }

  // ============ COMPANIES ============
  async getCompany(id: string): Promise<Company | undefined> {
    const [company] = await db.select().from(companies).where(eq(companies.id, id));
    return company || undefined;
  }

  async createCompany(company: InsertCompany): Promise<Company> {
    const [newCompany] = await db.insert(companies).values(company).returning();
    return newCompany;
  }

  async listCompanies(organizationId: string, filters?: { type?: string; category?: string }): Promise<Company[]> {
    const conditions = [eq(companies.organizationId, organizationId)];
    
    if (filters?.type) {
      conditions.push(eq(companies.type, filters.type));
    }
    
    return await db.select().from(companies).where(and(...conditions)).orderBy(desc(companies.createdAt));
  }

  async updateCompany(id: string, updates: Partial<InsertCompany>): Promise<Company | undefined> {
    const [company] = await db.update(companies).set(updates).where(eq(companies.id, id)).returning();
    return company || undefined;
  }

  // ============ COST CENTERS ============
  async getCostCenter(id: string): Promise<CostCenter | undefined> {
    const [costCenter] = await db.select().from(costCenters).where(eq(costCenters.id, id));
    return costCenter || undefined;
  }

  async createCostCenter(costCenter: InsertCostCenter): Promise<CostCenter> {
    const [newCostCenter] = await db.insert(costCenters).values(costCenter).returning();
    return newCostCenter;
  }

  async listCostCenters(organizationId: string): Promise<CostCenter[]> {
    return await db.select().from(costCenters).where(eq(costCenters.organizationId, organizationId)).orderBy(asc(costCenters.code));
  }

  async updateCostCenter(id: string, updates: Partial<InsertCostCenter>): Promise<CostCenter | undefined> {
    const [costCenter] = await db.update(costCenters).set(updates).where(eq(costCenters.id, id)).returning();
    return costCenter || undefined;
  }

  // ============ REQUESTS/RFPs ============
  async getRequest(id: string): Promise<Request | undefined> {
    const [request] = await db.select().from(requests).where(eq(requests.id, id));
    return request || undefined;
  }

  async createRequest(request: InsertRequest): Promise<Request> {
    const [newRequest] = await db.insert(requests).values(request).returning();
    return newRequest;
  }

  async listRequests(organizationId: string, filters?: { status?: string; createdById?: string }): Promise<Request[]> {
    const conditions = [eq(requests.organizationId, organizationId)];
    
    if (filters?.status) {
      conditions.push(eq(requests.status, filters.status));
    }
    
    if (filters?.createdById) {
      conditions.push(eq(requests.createdById, filters.createdById));
    }
    
    return await db.select().from(requests).where(and(...conditions)).orderBy(desc(requests.createdAt));
  }

  async updateRequest(id: string, updates: Partial<InsertRequest>): Promise<Request | undefined> {
    const [request] = await db.update(requests).set(updates).where(eq(requests.id, id)).returning();
    return request || undefined;
  }

  async publishRequest(id: string): Promise<Request | undefined> {
    const [request] = await db.update(requests)
      .set({ status: "published", publishedAt: new Date() })
      .where(eq(requests.id, id))
      .returning();
    return request || undefined;
  }

  // ============ REQUEST ITEMS ============
  async getRequestItem(id: number): Promise<RequestItem | undefined> {
    const [item] = await db.select().from(requestItems).where(eq(requestItems.id, id));
    return item || undefined;
  }

  async createRequestItem(item: InsertRequestItem): Promise<RequestItem> {
    const [newItem] = await db.insert(requestItems).values(item).returning();
    return newItem;
  }

  async listRequestItems(requestId: string): Promise<RequestItem[]> {
    return await db.select().from(requestItems).where(eq(requestItems.requestId, requestId));
  }

  async updateRequestItem(id: number, updates: Partial<InsertRequestItem>): Promise<RequestItem | undefined> {
    const [item] = await db.update(requestItems).set(updates).where(eq(requestItems.id, id)).returning();
    return item || undefined;
  }

  async deleteRequestItem(id: number): Promise<boolean> {
    const result = await db.delete(requestItems).where(eq(requestItems.id, id));
    return result.rowCount ? result.rowCount > 0 : false;
  }

  // ============ PROPOSALS ============
  async getProposal(id: string): Promise<Proposal | undefined> {
    const [proposal] = await db.select().from(proposals).where(eq(proposals.id, id));
    return proposal || undefined;
  }

  async createProposal(proposal: InsertProposal): Promise<Proposal> {
    const [newProposal] = await db.insert(proposals).values(proposal).returning();
    return newProposal;
  }

  async listProposals(requestId: string): Promise<Proposal[]> {
    return await db.select().from(proposals).where(eq(proposals.requestId, requestId)).orderBy(desc(proposals.createdAt));
  }

  async listProposalsByCompany(companyId: string): Promise<Proposal[]> {
    return await db.select().from(proposals).where(eq(proposals.companyId, companyId)).orderBy(desc(proposals.createdAt));
  }

  async updateProposal(id: string, updates: Partial<InsertProposal>): Promise<Proposal | undefined> {
    const [proposal] = await db.update(proposals).set(updates).where(eq(proposals.id, id)).returning();
    return proposal || undefined;
  }

  async submitProposal(id: string): Promise<Proposal | undefined> {
    const [proposal] = await db.update(proposals)
      .set({ status: "submitted", submittedAt: new Date() })
      .where(eq(proposals.id, id))
      .returning();
    return proposal || undefined;
  }

  // ============ PROPOSAL ITEMS ============
  async getProposalItem(id: number): Promise<ProposalItem | undefined> {
    const [item] = await db.select().from(proposalItems).where(eq(proposalItems.id, id));
    return item || undefined;
  }

  async createProposalItem(item: InsertProposalItem): Promise<ProposalItem> {
    const [newItem] = await db.insert(proposalItems).values(item).returning();
    return newItem;
  }

  async listProposalItems(proposalId: string): Promise<ProposalItem[]> {
    return await db.select().from(proposalItems).where(eq(proposalItems.proposalId, proposalId));
  }

  async updateProposalItem(id: number, updates: Partial<InsertProposalItem>): Promise<ProposalItem | undefined> {
    const [item] = await db.update(proposalItems).set(updates).where(eq(proposalItems.id, id)).returning();
    return item || undefined;
  }

  async deleteProposalItem(id: number): Promise<boolean> {
    const result = await db.delete(proposalItems).where(eq(proposalItems.id, id));
    return result.rowCount ? result.rowCount > 0 : false;
  }

  // ============ PROPOSAL EVALUATIONS ============
  async getProposalEvaluation(id: string): Promise<ProposalEvaluation | undefined> {
    const [evaluation] = await db.select().from(proposalEvaluations).where(eq(proposalEvaluations.id, id));
    return evaluation || undefined;
  }

  async getEvaluationByProposal(proposalId: string): Promise<ProposalEvaluation | undefined> {
    const [evaluation] = await db.select().from(proposalEvaluations).where(eq(proposalEvaluations.proposalId, proposalId));
    return evaluation || undefined;
  }

  async createProposalEvaluation(evaluation: InsertProposalEvaluation): Promise<ProposalEvaluation> {
    const [newEvaluation] = await db.insert(proposalEvaluations).values(evaluation).returning();
    return newEvaluation;
  }

  async updateProposalEvaluation(id: string, updates: Partial<InsertProposalEvaluation>): Promise<ProposalEvaluation | undefined> {
    const [evaluation] = await db.update(proposalEvaluations).set(updates).where(eq(proposalEvaluations.id, id)).returning();
    return evaluation || undefined;
  }

  async listEvaluationsByRequest(requestId: string): Promise<ProposalEvaluation[]> {
    const proposalsList = await db.select({ id: proposals.id }).from(proposals).where(eq(proposals.requestId, requestId));
    const proposalIds = proposalsList.map(p => p.id);
    if (proposalIds.length === 0) return [];
    
    const results: ProposalEvaluation[] = [];
    for (const proposalId of proposalIds) {
      const [evaluation] = await db.select().from(proposalEvaluations).where(eq(proposalEvaluations.proposalId, proposalId));
      if (evaluation) results.push(evaluation);
    }
    return results;
  }

  // ============ NOTIFICATIONS ============
  async createNotification(notification: InsertNotification): Promise<Notification> {
    const [newNotification] = await db.insert(notifications).values(notification).returning();
    return newNotification;
  }

  async listNotifications(organizationId: string, userId?: string, unreadOnly?: boolean): Promise<Notification[]> {
    let conditions = [eq(notifications.organizationId, organizationId)];
    
    if (userId) {
      conditions.push(sql`(${notifications.userId} = ${userId} OR ${notifications.userId} IS NULL)`);
    }
    
    if (unreadOnly) {
      conditions.push(eq(notifications.read, false));
    }
    
    return await db
      .select()
      .from(notifications)
      .where(and(...conditions))
      .orderBy(desc(notifications.createdAt))
      .limit(50);
  }

  async markNotificationRead(id: string): Promise<Notification | undefined> {
    const [notification] = await db
      .update(notifications)
      .set({ read: true })
      .where(eq(notifications.id, id))
      .returning();
    return notification || undefined;
  }

  async markAllNotificationsRead(organizationId: string, userId: string): Promise<number> {
    const result = await db
      .update(notifications)
      .set({ read: true })
      .where(
        and(
          eq(notifications.organizationId, organizationId),
          sql`(${notifications.userId} = ${userId} OR ${notifications.userId} IS NULL)`,
          eq(notifications.read, false)
        )
      );
    return result.rowCount || 0;
  }

  async getUnreadCount(organizationId: string, userId?: string): Promise<number> {
    let conditions = [
      eq(notifications.organizationId, organizationId),
      eq(notifications.read, false)
    ];
    
    if (userId) {
      conditions.push(sql`(${notifications.userId} = ${userId} OR ${notifications.userId} IS NULL)`);
    }
    
    const [result] = await db
      .select({ count: sql<number>`count(*)` })
      .from(notifications)
      .where(and(...conditions));
    
    return Number(result?.count) || 0;
  }

  // ============ QUESTIONNAIRE TEMPLATES ============
  async getQuestionnaireTemplate(id: string): Promise<QuestionnaireTemplate | undefined> {
    const [template] = await db.select().from(questionnaireTemplates).where(eq(questionnaireTemplates.id, id));
    return template || undefined;
  }

  async createQuestionnaireTemplate(template: InsertQuestionnaireTemplate): Promise<QuestionnaireTemplate> {
    const [newTemplate] = await db.insert(questionnaireTemplates).values(template).returning();
    return newTemplate;
  }

  async listQuestionnaireTemplates(organizationId: string, filters?: { status?: string; category?: string }): Promise<QuestionnaireTemplate[]> {
    const conditions = [eq(questionnaireTemplates.organizationId, organizationId)];
    
    if (filters?.status) {
      conditions.push(eq(questionnaireTemplates.status, filters.status));
    }
    if (filters?.category) {
      conditions.push(eq(questionnaireTemplates.category, filters.category));
    }
    
    return await db.select().from(questionnaireTemplates).where(and(...conditions)).orderBy(desc(questionnaireTemplates.createdAt));
  }

  async updateQuestionnaireTemplate(id: string, updates: Partial<InsertQuestionnaireTemplate>): Promise<QuestionnaireTemplate | undefined> {
    const [template] = await db.update(questionnaireTemplates).set({ ...updates, updatedAt: new Date() }).where(eq(questionnaireTemplates.id, id)).returning();
    return template || undefined;
  }

  async deleteQuestionnaireTemplate(id: string): Promise<boolean> {
    const result = await db.delete(questionnaireTemplates).where(eq(questionnaireTemplates.id, id));
    return (result.rowCount || 0) > 0;
  }

  // ============ QUESTIONNAIRE QUESTIONS ============
  async getQuestionnaireQuestion(id: string): Promise<QuestionnaireQuestion | undefined> {
    const [question] = await db.select().from(questionnaireQuestions).where(eq(questionnaireQuestions.id, id));
    return question || undefined;
  }

  async createQuestionnaireQuestion(question: InsertQuestionnaireQuestion): Promise<QuestionnaireQuestion> {
    const [newQuestion] = await db.insert(questionnaireQuestions).values(question).returning();
    return newQuestion;
  }

  async listQuestionnaireQuestions(templateId: string): Promise<QuestionnaireQuestion[]> {
    return await db.select().from(questionnaireQuestions).where(eq(questionnaireQuestions.templateId, templateId)).orderBy(asc(questionnaireQuestions.orderIndex));
  }

  async updateQuestionnaireQuestion(id: string, updates: Partial<InsertQuestionnaireQuestion>): Promise<QuestionnaireQuestion | undefined> {
    const [question] = await db.update(questionnaireQuestions).set(updates).where(eq(questionnaireQuestions.id, id)).returning();
    return question || undefined;
  }

  async deleteQuestionnaireQuestion(id: string): Promise<boolean> {
    const result = await db.delete(questionnaireQuestions).where(eq(questionnaireQuestions.id, id));
    return (result.rowCount || 0) > 0;
  }

  // ============ SUPPLIER QUESTIONNAIRE ASSIGNMENTS ============
  async getSupplierQuestionnaireAssignment(id: string): Promise<SupplierQuestionnaireAssignment | undefined> {
    const [assignment] = await db.select().from(supplierQuestionnaireAssignments).where(eq(supplierQuestionnaireAssignments.id, id));
    return assignment || undefined;
  }

  async createSupplierQuestionnaireAssignment(assignment: InsertSupplierQuestionnaireAssignment): Promise<SupplierQuestionnaireAssignment> {
    const [newAssignment] = await db.insert(supplierQuestionnaireAssignments).values(assignment).returning();
    return newAssignment;
  }

  async listSupplierQuestionnaireAssignments(organizationId: string, filters?: { companyId?: string; templateId?: string; status?: string }): Promise<SupplierQuestionnaireAssignment[]> {
    const conditions = [eq(supplierQuestionnaireAssignments.organizationId, organizationId)];
    
    if (filters?.companyId) {
      conditions.push(eq(supplierQuestionnaireAssignments.companyId, filters.companyId));
    }
    if (filters?.templateId) {
      conditions.push(eq(supplierQuestionnaireAssignments.templateId, filters.templateId));
    }
    if (filters?.status) {
      conditions.push(eq(supplierQuestionnaireAssignments.status, filters.status));
    }
    
    return await db.select().from(supplierQuestionnaireAssignments).where(and(...conditions)).orderBy(desc(supplierQuestionnaireAssignments.createdAt));
  }

  async updateSupplierQuestionnaireAssignment(id: string, updates: Partial<InsertSupplierQuestionnaireAssignment>): Promise<SupplierQuestionnaireAssignment | undefined> {
    const [assignment] = await db.update(supplierQuestionnaireAssignments).set(updates).where(eq(supplierQuestionnaireAssignments.id, id)).returning();
    return assignment || undefined;
  }

  // ============ QUESTIONNAIRE RESPONSES ============
  async getQuestionnaireResponse(id: string): Promise<QuestionnaireResponse | undefined> {
    const [response] = await db.select().from(questionnaireResponses).where(eq(questionnaireResponses.id, id));
    return response || undefined;
  }

  async createQuestionnaireResponse(response: InsertQuestionnaireResponse): Promise<QuestionnaireResponse> {
    const [newResponse] = await db.insert(questionnaireResponses).values(response).returning();
    return newResponse;
  }

  async listQuestionnaireResponses(assignmentId: string): Promise<QuestionnaireResponse[]> {
    return await db.select().from(questionnaireResponses).where(eq(questionnaireResponses.assignmentId, assignmentId));
  }

  async updateQuestionnaireResponse(id: string, updates: Partial<InsertQuestionnaireResponse>): Promise<QuestionnaireResponse | undefined> {
    const [response] = await db.update(questionnaireResponses).set({ ...updates, updatedAt: new Date() }).where(eq(questionnaireResponses.id, id)).returning();
    return response || undefined;
  }

  async upsertQuestionnaireResponse(response: InsertQuestionnaireResponse): Promise<QuestionnaireResponse> {
    // Check if response already exists for this assignment + question
    const [existing] = await db.select().from(questionnaireResponses).where(
      and(
        eq(questionnaireResponses.assignmentId, response.assignmentId),
        eq(questionnaireResponses.questionId, response.questionId)
      )
    );
    
    if (existing) {
      const [updated] = await db.update(questionnaireResponses)
        .set({ ...response, updatedAt: new Date() })
        .where(eq(questionnaireResponses.id, existing.id))
        .returning();
      return updated;
    }
    
    return this.createQuestionnaireResponse(response);
  }

  // ============ SUPPLIER DOCUMENTS (RF-10) ============
  async getSupplierDocument(id: string): Promise<SupplierDocument | undefined> {
    const [doc] = await db.select().from(supplierDocuments).where(eq(supplierDocuments.id, id));
    return doc || undefined;
  }

  async createSupplierDocument(document: InsertSupplierDocument): Promise<SupplierDocument> {
    const [doc] = await db.insert(supplierDocuments).values(document).returning();
    return doc;
  }

  async listSupplierDocuments(organizationId: string, filters?: { companyId?: string; type?: string; status?: string }): Promise<SupplierDocument[]> {
    let conditions = [eq(supplierDocuments.organizationId, organizationId)];
    if (filters?.companyId) {
      conditions.push(eq(supplierDocuments.companyId, filters.companyId));
    }
    if (filters?.type) {
      conditions.push(eq(supplierDocuments.type, filters.type));
    }
    if (filters?.status) {
      conditions.push(eq(supplierDocuments.status, filters.status));
    }
    return db.select().from(supplierDocuments).where(and(...conditions)).orderBy(desc(supplierDocuments.createdAt));
  }

  async updateSupplierDocument(id: string, updates: Partial<InsertSupplierDocument>): Promise<SupplierDocument | undefined> {
    const [doc] = await db.update(supplierDocuments).set(updates).where(eq(supplierDocuments.id, id)).returning();
    return doc || undefined;
  }

  async deleteSupplierDocument(id: string): Promise<boolean> {
    const result = await db.delete(supplierDocuments).where(eq(supplierDocuments.id, id));
    return true;
  }
}

export const storage = new DatabaseStorage();
