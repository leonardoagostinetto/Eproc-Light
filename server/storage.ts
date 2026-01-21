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
}

export const storage = new DatabaseStorage();
