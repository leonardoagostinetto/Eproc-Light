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
  approvalWorkflows,
  approvalWorkflowSteps,
  approvalWorkflowRules,
  approvalInstances,
  approvalActions,
  evaluationCriteriaTemplates,
  evaluationCriteria,
  requestEvaluationConfig,
  priceHistory,
  chatChannels,
  chatParticipants,
  chatMessages,
  auditLogs,
  supplierAlertPreferences,
  cartItems,
  orders,
  orderItems,
  budgets,
  projects,
  budgetSettings,
  requestTemplates,
  requestTemplateItems,
  favoriteLists,
  favoriteListItems,
  favoriteListShares,
  businessUnits,
  unitApprovalPolicies,
  requestTransfers,
  userBusinessUnits,
  productCatalog,
  accountCatalogs,
  negotiatedPrices,
  priceTiers,
  autoDiscounts,
  supplierContracts,
  contractProducts,
  contractAlerts,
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
  type ApprovalWorkflow,
  type InsertApprovalWorkflow,
  type ApprovalWorkflowStep,
  type InsertApprovalWorkflowStep,
  type ApprovalWorkflowRule,
  type InsertApprovalWorkflowRule,
  type ApprovalInstance,
  type InsertApprovalInstance,
  type ApprovalAction,
  type InsertApprovalAction,
  type EvaluationCriteriaTemplate,
  type InsertEvaluationCriteriaTemplate,
  type EvaluationCriterion,
  type InsertEvaluationCriterion,
  type RequestEvaluationConfig,
  type InsertRequestEvaluationConfig,
  type PriceHistory,
  type InsertPriceHistory,
  type ChatChannel,
  type InsertChatChannel,
  type ChatParticipant,
  type InsertChatParticipant,
  type ChatMessage,
  type InsertChatMessage,
  type AuditLog,
  type InsertAuditLog,
  type SupplierAlertPreferences,
  type InsertSupplierAlertPreferences,
  type CartItem,
  type InsertCartItem,
  type Order,
  type InsertOrder,
  type OrderItem,
  type InsertOrderItem,
  type Budget,
  type InsertBudget,
  type Project,
  type InsertProject,
  type BudgetSettings,
  type InsertBudgetSettings,
  type RequestTemplate,
  type InsertRequestTemplate,
  type RequestTemplateItem,
  type InsertRequestTemplateItem,
  type FavoriteList,
  type InsertFavoriteList,
  type FavoriteListItem,
  type InsertFavoriteListItem,
  type FavoriteListShare,
  type InsertFavoriteListShare,
  type BusinessUnit,
  type InsertBusinessUnit,
  type UnitApprovalPolicy,
  type InsertUnitApprovalPolicy,
  type RequestTransfer,
  type InsertRequestTransfer,
  type UserBusinessUnit,
  type InsertUserBusinessUnit,
  type ProductCatalog,
  type InsertProductCatalog,
  type AccountCatalog,
  type InsertAccountCatalog,
  type NegotiatedPrice,
  type InsertNegotiatedPrice,
  type PriceTier,
  type InsertPriceTier,
  type AutoDiscount,
  type InsertAutoDiscount,
  type SupplierContract,
  type InsertSupplierContract,
  type ContractProduct,
  type InsertContractProduct,
  type ContractAlert,
  type InsertContractAlert,
  onboardingProgress,
  helpTopics,
  helpFeedback,
  type OnboardingProgress,
  type InsertOnboardingProgress,
  type HelpTopic,
  type InsertHelpTopic,
  type HelpFeedback,
  type InsertHelpFeedback,
  reverseAuctions,
  auctionBids,
  auctionParticipants,
  type ReverseAuction,
  type InsertReverseAuction,
  type AuctionBid,
  type InsertAuctionBid,
  type AuctionParticipant,
  type InsertAuctionParticipant,
  passwordResetTokens,
  type PasswordResetToken,
  type InsertPasswordResetToken,
  requestAttachments,
  type RequestAttachment,
  type InsertRequestAttachment,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc, sql, asc, ilike, gte, lte, or, type SQL } from "drizzle-orm";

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
  generateRequestCode(organizationId: string, prefix?: string): Promise<string>;
  getRequest(id: string): Promise<Request | undefined>;
  createRequest(request: InsertRequest): Promise<Request>;
  listRequests(organizationId: string, filters?: { status?: string; createdById?: string; businessUnitIds?: string[] }): Promise<Request[]>;
  updateRequest(id: string, updates: Partial<InsertRequest>): Promise<Request | undefined>;
  publishRequest(id: string): Promise<Request | undefined>;

  // ============ REQUEST ATTACHMENTS ============
  createRequestAttachment(attachment: InsertRequestAttachment): Promise<RequestAttachment>;
  listRequestAttachments(requestId: string): Promise<RequestAttachment[]>;
  deleteRequestAttachment(id: string): Promise<boolean>;
  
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
  
  // ============ APPROVAL WORKFLOWS (RF-11) ============
  getApprovalWorkflow(id: string): Promise<ApprovalWorkflow | undefined>;
  createApprovalWorkflow(workflow: InsertApprovalWorkflow): Promise<ApprovalWorkflow>;
  listApprovalWorkflows(organizationId: string, filters?: { isActive?: boolean }): Promise<ApprovalWorkflow[]>;
  updateApprovalWorkflow(id: string, updates: Partial<InsertApprovalWorkflow>): Promise<ApprovalWorkflow | undefined>;
  deleteApprovalWorkflow(id: string): Promise<boolean>;
  getDefaultApprovalWorkflow(organizationId: string): Promise<ApprovalWorkflow | undefined>;
  
  // ============ APPROVAL WORKFLOW STEPS ============
  getApprovalWorkflowStep(id: string): Promise<ApprovalWorkflowStep | undefined>;
  createApprovalWorkflowStep(step: InsertApprovalWorkflowStep): Promise<ApprovalWorkflowStep>;
  listApprovalWorkflowSteps(workflowId: string): Promise<ApprovalWorkflowStep[]>;
  updateApprovalWorkflowStep(id: string, updates: Partial<InsertApprovalWorkflowStep>): Promise<ApprovalWorkflowStep | undefined>;
  deleteApprovalWorkflowStep(id: string): Promise<boolean>;
  
  // ============ APPROVAL WORKFLOW RULES ============
  getApprovalWorkflowRule(id: string): Promise<ApprovalWorkflowRule | undefined>;
  createApprovalWorkflowRule(rule: InsertApprovalWorkflowRule): Promise<ApprovalWorkflowRule>;
  listApprovalWorkflowRules(workflowId: string): Promise<ApprovalWorkflowRule[]>;
  updateApprovalWorkflowRule(id: string, updates: Partial<InsertApprovalWorkflowRule>): Promise<ApprovalWorkflowRule | undefined>;
  deleteApprovalWorkflowRule(id: string): Promise<boolean>;
  
  // ============ APPROVAL INSTANCES ============
  getApprovalInstance(id: string): Promise<ApprovalInstance | undefined>;
  getApprovalInstanceByRequest(requestId: string): Promise<ApprovalInstance | undefined>;
  createApprovalInstance(instance: InsertApprovalInstance): Promise<ApprovalInstance>;
  listApprovalInstances(organizationId: string, filters?: { status?: string; submittedById?: string }): Promise<ApprovalInstance[]>;
  updateApprovalInstance(id: string, updates: Partial<InsertApprovalInstance> & { completedAt?: Date }): Promise<ApprovalInstance | undefined>;
  listPendingApprovals(organizationId: string, userId: string, userRole: string): Promise<ApprovalInstance[]>;
  
  // ============ APPROVAL ACTIONS ============
  getApprovalAction(id: string): Promise<ApprovalAction | undefined>;
  createApprovalAction(action: InsertApprovalAction): Promise<ApprovalAction>;
  listApprovalActions(instanceId: string): Promise<ApprovalAction[]>;
  
  // ============ EVALUATION CRITERIA TEMPLATES (RF-21) ============
  getEvaluationCriteriaTemplate(id: string): Promise<EvaluationCriteriaTemplate | undefined>;
  createEvaluationCriteriaTemplate(template: InsertEvaluationCriteriaTemplate): Promise<EvaluationCriteriaTemplate>;
  updateEvaluationCriteriaTemplate(id: string, updates: Partial<InsertEvaluationCriteriaTemplate>): Promise<EvaluationCriteriaTemplate | undefined>;
  deleteEvaluationCriteriaTemplate(id: string): Promise<boolean>;
  listEvaluationCriteriaTemplates(organizationId: string): Promise<EvaluationCriteriaTemplate[]>;
  getDefaultEvaluationTemplate(organizationId: string): Promise<EvaluationCriteriaTemplate | undefined>;
  
  // ============ EVALUATION CRITERIA ============
  getEvaluationCriterion(id: string): Promise<EvaluationCriterion | undefined>;
  createEvaluationCriterion(criterion: InsertEvaluationCriterion): Promise<EvaluationCriterion>;
  updateEvaluationCriterion(id: string, updates: Partial<InsertEvaluationCriterion>): Promise<EvaluationCriterion | undefined>;
  deleteEvaluationCriterion(id: string): Promise<boolean>;
  listEvaluationCriteria(templateId: string): Promise<EvaluationCriterion[]>;
  
  // ============ REQUEST EVALUATION CONFIG ============
  getRequestEvaluationConfig(requestId: string): Promise<RequestEvaluationConfig | undefined>;
  createRequestEvaluationConfig(config: InsertRequestEvaluationConfig): Promise<RequestEvaluationConfig>;
  updateRequestEvaluationConfig(requestId: string, updates: Partial<InsertRequestEvaluationConfig>): Promise<RequestEvaluationConfig | undefined>;
  
  // ============ PRICE HISTORY (RF-34) ============
  createPriceHistory(data: InsertPriceHistory): Promise<PriceHistory>;
  getPriceHistoryByNcm(organizationId: string, ncmCode: string): Promise<PriceHistory[]>;
  getPriceHistoryByName(organizationId: string, itemName: string): Promise<PriceHistory[]>;
  getAveragePriceByNcm(organizationId: string, ncmCode: string): Promise<{ avgPrice: number; minPrice: number; maxPrice: number; count: number } | null>;
  getBenchmarkData(organizationId: string, ncmCode?: string, itemName?: string): Promise<{ avgPrice: number; minPrice: number; maxPrice: number; count: number } | null>;
  
  // ============ CHAT CHANNELS (RF-36 to RF-39) ============
  createChatChannel(data: InsertChatChannel): Promise<ChatChannel>;
  getChatChannelsByRequest(requestId: string): Promise<ChatChannel[]>;
  getChatChannel(id: number): Promise<ChatChannel | undefined>;
  updateChatChannel(id: number, data: Partial<InsertChatChannel>): Promise<ChatChannel | undefined>;
  
  // ============ CHAT PARTICIPANTS ============
  getChatParticipants(channelId: number): Promise<ChatParticipant[]>;
  getChatParticipant(id: number): Promise<ChatParticipant | undefined>;
  getChatParticipantByUser(channelId: number, userId: string): Promise<ChatParticipant | undefined>;
  addChatParticipant(data: InsertChatParticipant): Promise<ChatParticipant>;
  updateChatParticipant(id: number, data: Partial<InsertChatParticipant>): Promise<ChatParticipant | undefined>;
  removeChatParticipant(id: number): Promise<ChatParticipant | undefined>;
  
  // ============ CHAT MESSAGES ============
  getChatMessages(channelId: number, options?: { limit?: number; offset?: number; before?: number }): Promise<ChatMessage[]>;
  getChatMessage(id: number): Promise<ChatMessage | undefined>;
  createChatMessage(data: InsertChatMessage): Promise<ChatMessage>;
  updateChatMessage(id: number, data: Partial<InsertChatMessage>): Promise<ChatMessage | undefined>;
  deleteChatMessage(id: number): Promise<ChatMessage | undefined>;
  markChannelAsRead(channelId: number, userId: string): Promise<ChatParticipant | undefined>;
  getChatUnreadCount(channelId: number, userId: string): Promise<number>;
  
  // ============ AUDIT LOGS (RF-41 to RF-45) ============
  createAuditLog(data: InsertAuditLog): Promise<AuditLog>;
  getAuditLogs(organizationId: string, filters?: { 
    entityType?: string; 
    entityId?: string; 
    userId?: string; 
    action?: string;
    startDate?: Date;
    endDate?: Date;
    limit?: number;
    offset?: number;
  }): Promise<AuditLog[]>;
  getAuditLogsByEntity(entityType: string, entityId: string): Promise<AuditLog[]>;
  getAuditLogsByUser(userId: string): Promise<AuditLog[]>;
  getAuditLogsCount(organizationId: string, filters?: { 
    entityType?: string; 
    entityId?: string; 
    userId?: string; 
    action?: string;
    startDate?: Date;
    endDate?: Date;
  }): Promise<number>;
  
  // ============ SUPPLIER PORTAL (RF-55 to RF-59) ============
  listPublishedOpportunities(filters?: {
    search?: string;
    category?: string;
    type?: string;
    region?: string;
    minVolume?: number;
    maxVolume?: number;
    limit?: number;
    offset?: number;
  }): Promise<Request[]>;
  countPublishedOpportunities(filters?: {
    search?: string;
    category?: string;
    type?: string;
    region?: string;
    minVolume?: number;
    maxVolume?: number;
  }): Promise<number>;
  
  // ============ SUPPLIER ALERT PREFERENCES (RF-57) ============
  getSupplierAlertPreferences(userId: string): Promise<SupplierAlertPreferences | undefined>;
  createSupplierAlertPreferences(prefs: InsertSupplierAlertPreferences): Promise<SupplierAlertPreferences>;
  updateSupplierAlertPreferences(id: string, updates: Partial<InsertSupplierAlertPreferences>): Promise<SupplierAlertPreferences | undefined>;
  getMatchingSupplierAlerts(request: Request): Promise<SupplierAlertPreferences[]>;
  
  // ============ BUDGETS (RF-66 to RF-73) ============
  getBudget(id: string): Promise<Budget | undefined>;
  getBudgetByCostCenter(costCenterId: string, year: number, month?: number): Promise<Budget | undefined>;
  listBudgets(organizationId: string, filters?: { costCenterId?: string; department?: string; year?: number; month?: number }): Promise<Budget[]>;
  createBudget(budget: InsertBudget): Promise<Budget>;
  updateBudget(id: string, updates: Partial<InsertBudget>): Promise<Budget | undefined>;
  deleteBudget(id: string): Promise<boolean>;
  getBudgetSummary(organizationId: string, costCenterId?: string, year?: number): Promise<{ total: number; committed: number; spent: number; available: number; utilizationPercent: number }>;
  calculateBudgetForRequest(organizationId: string, costCenterId: string, estimatedValue: number): Promise<{ currentAvailable: number; afterRequest: number; utilizationPercent: number; exceedsBudget: boolean; warningLevel: 'none' | 'warning' | 'critical' }>;
  calculateBudgetImpact(organizationId: string, requestedAmount: number): Promise<{ exceedsBudget: boolean; currentAvailable: number; afterRequest: number; utilizationPercent: number; status: string; warning: string | null }>;
  
  // ============ PROJECTS (RF-72) ============
  getProject(id: string): Promise<Project | undefined>;
  listProjects(organizationId: string, filters?: { costCenterId?: string; status?: string; department?: string }): Promise<Project[]>;
  createProject(project: InsertProject): Promise<Project>;
  updateProject(id: string, updates: Partial<InsertProject>): Promise<Project | undefined>;
  deleteProject(id: string): Promise<boolean>;
  
  // ============ BUDGET SETTINGS (RF-70) ============
  getBudgetSettings(organizationId: string): Promise<BudgetSettings | undefined>;
  createOrUpdateBudgetSettings(settings: InsertBudgetSettings): Promise<BudgetSettings>;
  
  // ============ BUDGET DASHBOARD (RF-71, RF-73) ============
  getBudgetsByCostCenter(organizationId: string, year?: number): Promise<Array<{
    costCenterId: string;
    costCenterName: string;
    costCenterCode: string;
    total: number;
    committed: number;
    spent: number;
    available: number;
    utilizationPercent: number;
  }>>;
  getMonthlyBudgetEvolution(organizationId: string, year: number): Promise<Array<{
    month: number;
    monthName: string;
    total: number;
    spent: number;
    committed: number;
  }>>;
  
  // ============ REQUEST TEMPLATES (RF-74, RF-75) ============
  getRequestTemplate(id: string): Promise<RequestTemplate | undefined>;
  listRequestTemplates(organizationId: string, filters?: { category?: string; createdById?: string; isPublic?: boolean }): Promise<RequestTemplate[]>;
  createRequestTemplate(template: InsertRequestTemplate): Promise<RequestTemplate>;
  updateRequestTemplate(id: string, updates: Partial<InsertRequestTemplate>): Promise<RequestTemplate | undefined>;
  deleteRequestTemplate(id: string): Promise<boolean>;
  incrementTemplateUsage(id: string): Promise<void>;
  
  // ============ REQUEST TEMPLATE ITEMS ============
  getRequestTemplateItems(templateId: string): Promise<RequestTemplateItem[]>;
  createRequestTemplateItem(item: InsertRequestTemplateItem): Promise<RequestTemplateItem>;
  deleteRequestTemplateItems(templateId: string): Promise<boolean>;
  
  // ============ FAVORITE LISTS (RF-78) ============
  getFavoriteList(id: string): Promise<FavoriteList | undefined>;
  listFavoriteLists(organizationId: string, userId: string): Promise<FavoriteList[]>;
  createFavoriteList(list: InsertFavoriteList): Promise<FavoriteList>;
  updateFavoriteList(id: string, updates: Partial<InsertFavoriteList>): Promise<FavoriteList | undefined>;
  deleteFavoriteList(id: string): Promise<boolean>;
  
  // ============ FAVORITE LIST ITEMS ============
  getFavoriteListItems(listId: string): Promise<FavoriteListItem[]>;
  createFavoriteListItem(item: InsertFavoriteListItem): Promise<FavoriteListItem>;
  updateFavoriteListItem(id: string, updates: Partial<InsertFavoriteListItem>): Promise<FavoriteListItem | undefined>;
  deleteFavoriteListItem(id: string): Promise<boolean>;
  updateFavoriteListItemCount(listId: string): Promise<void>;
  
  // ============ FAVORITE LIST SHARES (RF-79) ============
  getFavoriteListShares(listId: string): Promise<FavoriteListShare[]>;
  createFavoriteListShare(share: InsertFavoriteListShare): Promise<FavoriteListShare>;
  deleteFavoriteListShare(id: string): Promise<boolean>;
  getSharedListsForUser(userId: string): Promise<FavoriteList[]>;

  // ============ PRICE UPDATES AND SUPPLIER VALIDATION (RF-80, RF-81) ============
  getLatestPrice(organizationId: string, itemName: string, ncmCode?: string | null): Promise<{ price: string; companyId: string | null; companyName?: string } | null>;
  validateSupplier(companyId: string): Promise<{ valid: boolean; reason?: string; company?: any }>;

  // ============ BUSINESS UNITS HIERARCHY (RF-82 to RF-88) ============
  getBusinessUnit(id: string): Promise<BusinessUnit | undefined>;
  listBusinessUnits(organizationId: string, parentId?: string | null): Promise<BusinessUnit[]>;
  getBusinessUnitHierarchy(organizationId: string): Promise<BusinessUnit[]>;
  getBusinessUnitChildren(unitId: string): Promise<BusinessUnit[]>;
  getBusinessUnitDescendants(unitId: string): Promise<BusinessUnit[]>;
  getBusinessUnitAncestors(unitId: string): Promise<BusinessUnit[]>;
  createBusinessUnit(unit: InsertBusinessUnit): Promise<BusinessUnit>;
  updateBusinessUnit(id: string, updates: Partial<InsertBusinessUnit>): Promise<BusinessUnit | undefined>;
  deleteBusinessUnit(id: string): Promise<boolean>;
  updateBusinessUnitPath(id: string): Promise<void>;

  // ============ UNIT APPROVAL POLICIES (RF-84) ============
  getUnitApprovalPolicy(id: string): Promise<UnitApprovalPolicy | undefined>;
  listUnitApprovalPolicies(businessUnitId: string): Promise<UnitApprovalPolicy[]>;
  getApplicableApprovalPolicy(businessUnitId: string, amount: number): Promise<UnitApprovalPolicy | null>;
  createUnitApprovalPolicy(policy: InsertUnitApprovalPolicy): Promise<UnitApprovalPolicy>;
  updateUnitApprovalPolicy(id: string, updates: Partial<InsertUnitApprovalPolicy>): Promise<UnitApprovalPolicy | undefined>;
  deleteUnitApprovalPolicy(id: string): Promise<boolean>;

  // ============ REQUEST TRANSFERS (RF-87) ============
  getRequestTransfer(id: string): Promise<RequestTransfer | undefined>;
  listRequestTransfers(organizationId: string, filters?: { status?: string; fromUnitId?: string; toUnitId?: string; unitId?: string }): Promise<RequestTransfer[]>;
  createRequestTransfer(transfer: InsertRequestTransfer): Promise<RequestTransfer>;
  updateRequestTransfer(id: string, updates: Partial<InsertRequestTransfer>): Promise<RequestTransfer | undefined>;
  approveRequestTransfer(id: string, approvedById: string): Promise<RequestTransfer | undefined>;
  rejectRequestTransfer(id: string, approvedById: string, reason?: string): Promise<RequestTransfer | undefined>;

  // ============ USER BUSINESS UNIT ASSIGNMENTS ============
  getUserBusinessUnits(userId: string): Promise<UserBusinessUnit[]>;
  getUserPrimaryUnit(userId: string): Promise<UserBusinessUnit | undefined>;
  getBusinessUnitUsers(businessUnitId: string): Promise<UserBusinessUnit[]>;
  createUserBusinessUnit(assignment: InsertUserBusinessUnit): Promise<UserBusinessUnit>;
  updateUserBusinessUnit(id: string, updates: Partial<InsertUserBusinessUnit>): Promise<UserBusinessUnit | undefined>;
  deleteUserBusinessUnit(id: string): Promise<boolean>;

  // ============ VISIBILITY CONTROL (RF-85, RF-88) ============
  getVisibleBusinessUnits(userId: string): Promise<BusinessUnit[]>;
  canUserAccessUnit(userId: string, businessUnitId: string): Promise<boolean>;

  // ============ PRODUCT CATALOG (RF-89 to RF-96) ============
  listProductCatalog(organizationId: string, filters?: { category?: string; supplierId?: string; search?: string; isActive?: boolean }): Promise<ProductCatalog[]>;
  listEnrichedCatalog(organizationId: string, filters?: { category?: string; supplierId?: string; search?: string; isActive?: boolean; isExclusive?: boolean; hasContract?: boolean }): Promise<any[]>;
  getProductCatalogItem(id: string): Promise<ProductCatalog | undefined>;
  createProductCatalogItem(data: InsertProductCatalog): Promise<ProductCatalog>;
  updateProductCatalogItem(id: string, data: Partial<InsertProductCatalog>): Promise<ProductCatalog | undefined>;
  deleteProductCatalogItem(id: string): Promise<boolean>;

  // ============ ACCOUNT CATALOGS (RF-89) ============
  getAccountCatalog(accountId: string): Promise<AccountCatalog[]>;
  addToAccountCatalog(data: InsertAccountCatalog): Promise<AccountCatalog>;
  removeFromAccountCatalog(id: string): Promise<boolean>;
  setProductExclusive(accountCatalogId: string, isExclusive: boolean): Promise<AccountCatalog | undefined>;

  // ============ NEGOTIATED PRICES (RF-91) ============
  listNegotiatedPrices(organizationId: string, filters?: { productId?: string; accountId?: string }): Promise<NegotiatedPrice[]>;
  createNegotiatedPrice(data: InsertNegotiatedPrice): Promise<NegotiatedPrice>;
  updateNegotiatedPrice(id: string, data: Partial<InsertNegotiatedPrice>): Promise<NegotiatedPrice | undefined>;
  deleteNegotiatedPrice(id: string): Promise<boolean>;

  // ============ PRICE TIERS (RF-92) ============
  listPriceTiers(productId: string, accountId?: string): Promise<PriceTier[]>;
  createPriceTier(data: InsertPriceTier): Promise<PriceTier>;
  updatePriceTier(id: string, data: Partial<InsertPriceTier>): Promise<PriceTier | undefined>;
  deletePriceTier(id: string): Promise<boolean>;
  calculateTieredPrice(productId: string, quantity: number, accountId?: string): Promise<{ price: number; tierApplied: PriceTier | null }>;

  // ============ AUTO DISCOUNTS (RF-93) ============
  listAutoDiscounts(organizationId: string, filters?: { discountType?: string; isActive?: boolean }): Promise<AutoDiscount[]>;
  createAutoDiscount(data: InsertAutoDiscount): Promise<AutoDiscount>;
  updateAutoDiscount(id: string, data: Partial<InsertAutoDiscount>): Promise<AutoDiscount | undefined>;
  deleteAutoDiscount(id: string): Promise<boolean>;
  getApplicableDiscounts(organizationId: string, orderTotal: number, category?: string, accountId?: string): Promise<AutoDiscount[]>;

  // ============ SUPPLIER CONTRACTS (RF-94) ============
  listSupplierContracts(organizationId: string, filters?: { status?: string; supplierId?: string }): Promise<SupplierContract[]>;
  getSupplierContract(id: string): Promise<SupplierContract | undefined>;
  createSupplierContract(data: InsertSupplierContract): Promise<SupplierContract>;
  updateSupplierContract(id: string, data: Partial<InsertSupplierContract>): Promise<SupplierContract | undefined>;
  deleteSupplierContract(id: string): Promise<boolean>;

  // ============ CONTRACT PRODUCTS ============
  listContractProducts(contractId: string): Promise<any[]>;
  addContractProduct(data: InsertContractProduct): Promise<ContractProduct>;
  updateContractProduct(id: string, data: Partial<InsertContractProduct>): Promise<ContractProduct | undefined>;
  removeContractProduct(id: string): Promise<boolean>;

  // ============ CONTRACT ALERTS (RF-95) ============
  listContractAlerts(contractId?: string, organizationId?: string): Promise<ContractAlert[]>;
  createContractAlert(data: InsertContractAlert): Promise<ContractAlert>;
  acknowledgeContractAlert(id: string, userId: string): Promise<ContractAlert | undefined>;
  getExpiringContracts(organizationId: string, daysAhead: number): Promise<SupplierContract[]>;
  generateContractAlerts(organizationId: string): Promise<number>;

  // ============ REVERSE AUCTIONS (RF-18) ============
  createReverseAuction(data: InsertReverseAuction): Promise<ReverseAuction>;
  getReverseAuction(id: string): Promise<ReverseAuction | undefined>;
  getReverseAuctions(organizationId: string): Promise<ReverseAuction[]>;
  getActiveAuctions(): Promise<ReverseAuction[]>;
  updateReverseAuction(id: string, data: Partial<InsertReverseAuction>): Promise<ReverseAuction | undefined>;
  
  // Auction Bids
  createAuctionBid(data: InsertAuctionBid): Promise<AuctionBid>;
  getAuctionBids(auctionId: string): Promise<AuctionBid[]>;
  getLowestBid(auctionId: string): Promise<AuctionBid | undefined>;
  getSupplierBids(auctionId: string, supplierId: string): Promise<AuctionBid[]>;
  
  // Auction Participants
  addAuctionParticipant(data: InsertAuctionParticipant): Promise<AuctionParticipant>;
  getAuctionParticipants(auctionId: string): Promise<AuctionParticipant[]>;
  updateParticipantStatus(id: string, status: string): Promise<AuctionParticipant | undefined>;

  // ============ ONBOARDING (RF-112 to RF-118) ============
  getOnboardingProgress(userId: string): Promise<OnboardingProgress | undefined>;
  upsertOnboardingProgress(userId: string, organizationId: string, data: Partial<InsertOnboardingProgress>): Promise<OnboardingProgress>;

  // ============ HELP CENTER (RF-116 to RF-118) ============
  listHelpTopics(filters?: { type?: string; category?: string; role?: string; isActive?: boolean; organizationId?: string }): Promise<HelpTopic[]>;
  getHelpTopic(id: string): Promise<HelpTopic | undefined>;
  getHelpTopicBySlug(slug: string): Promise<HelpTopic | undefined>;
  createHelpTopic(data: InsertHelpTopic): Promise<HelpTopic>;
  updateHelpTopic(id: string, data: Partial<InsertHelpTopic>): Promise<HelpTopic | undefined>;
  deleteHelpTopic(id: string): Promise<HelpTopic | undefined>;
  getHelpFeedback(topicId: string): Promise<HelpFeedback[]>;
  createHelpFeedback(data: InsertHelpFeedback): Promise<HelpFeedback>;

  // ============ PASSWORD RESET TOKENS ============
  findUserByUsername(username: string): Promise<User | undefined>;
  createPasswordResetToken(token: InsertPasswordResetToken): Promise<PasswordResetToken>;
  getPasswordResetToken(token: string): Promise<PasswordResetToken | undefined>;
  consumePasswordResetToken(token: string): Promise<void>;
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
  async generateRequestCode(organizationId: string, prefix: string = "RFP"): Promise<string> {
    const maxRetries = 5;
    const year = new Date().getFullYear();
    const codePattern = `${prefix}-${year}-%`;
    for (let attempt = 0; attempt < maxRetries; attempt++) {
      const result = await db.select({
        maxNum: sql<number>`MAX(CAST(SUBSTRING(${requests.code} FROM '([0-9]+)$') AS INTEGER))`
      }).from(requests).where(
        and(
          eq(requests.organizationId, organizationId),
          sql`${requests.code} LIKE ${codePattern}`
        )
      );
      const nextNum = (Number(result[0]?.maxNum) || 0) + 1;
      const code = `${prefix}-${year}-${String(nextNum).padStart(3, '0')}`;
      const existing = await db.select({ id: requests.id }).from(requests).where(eq(requests.code, code)).limit(1);
      if (existing.length === 0) {
        return code;
      }
    }
    const fallbackSuffix = Date.now().toString(36).toUpperCase();
    return `${prefix}-${year}-${fallbackSuffix}`;
  }

  async getRequest(id: string): Promise<Request | undefined> {
    const [request] = await db.select().from(requests).where(eq(requests.id, id));
    return request || undefined;
  }

  async createRequest(request: InsertRequest): Promise<Request> {
    const maxRetries = 3;
    for (let attempt = 0; attempt < maxRetries; attempt++) {
      try {
        const [newRequest] = await db.insert(requests).values(request).returning();
        return newRequest;
      } catch (error: any) {
        if (error?.code === '23505' && error?.constraint?.includes('code') && attempt < maxRetries - 1) {
          const newCode = await this.generateRequestCode(
            request.organizationId,
            request.code?.split('-')[0] || 'RFP'
          );
          request = { ...request, code: newCode };
          continue;
        }
        throw error;
      }
    }
    throw new Error('Failed to create request after retries');
  }

  async listRequests(organizationId: string, filters?: { status?: string; createdById?: string; businessUnitIds?: string[] }): Promise<Request[]> {
    const conditions = [eq(requests.organizationId, organizationId)];
    
    if (filters?.status) {
      conditions.push(eq(requests.status, filters.status));
    }
    
    if (filters?.createdById) {
      conditions.push(eq(requests.createdById, filters.createdById));
    }
    
    if (filters?.businessUnitIds && filters.businessUnitIds.length > 0) {
      conditions.push(
        sql`${requests.businessUnitId} IN (${sql.join(filters.businessUnitIds.map(id => sql`${id}`), sql`, `)})`
      );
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
      .where(and(eq(requests.id, id), eq(requests.status, "draft")))
      .returning();
    return request || undefined;
  }

  // ============ REQUEST ATTACHMENTS ============
  async createRequestAttachment(attachment: InsertRequestAttachment): Promise<RequestAttachment> {
    const [result] = await db.insert(requestAttachments).values(attachment).returning();
    return result;
  }

  async listRequestAttachments(requestId: string): Promise<RequestAttachment[]> {
    return db.select().from(requestAttachments).where(eq(requestAttachments.requestId, requestId)).orderBy(requestAttachments.createdAt);
  }

  async deleteRequestAttachment(id: string): Promise<boolean> {
    const result = await db.delete(requestAttachments).where(eq(requestAttachments.id, id)).returning();
    return result.length > 0;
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

  // ============ APPROVAL WORKFLOWS (RF-11) ============
  async getApprovalWorkflow(id: string): Promise<ApprovalWorkflow | undefined> {
    const [workflow] = await db.select().from(approvalWorkflows).where(eq(approvalWorkflows.id, id));
    return workflow || undefined;
  }

  async createApprovalWorkflow(workflow: InsertApprovalWorkflow): Promise<ApprovalWorkflow> {
    const [created] = await db.insert(approvalWorkflows).values(workflow).returning();
    return created;
  }

  async listApprovalWorkflows(organizationId: string, filters?: { isActive?: boolean }): Promise<ApprovalWorkflow[]> {
    let conditions = [eq(approvalWorkflows.organizationId, organizationId)];
    if (filters?.isActive !== undefined) {
      conditions.push(eq(approvalWorkflows.isActive, filters.isActive));
    }
    return db.select().from(approvalWorkflows).where(and(...conditions)).orderBy(desc(approvalWorkflows.createdAt));
  }

  async updateApprovalWorkflow(id: string, updates: Partial<InsertApprovalWorkflow>): Promise<ApprovalWorkflow | undefined> {
    const [workflow] = await db.update(approvalWorkflows)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(approvalWorkflows.id, id))
      .returning();
    return workflow || undefined;
  }

  async deleteApprovalWorkflow(id: string): Promise<boolean> {
    await db.delete(approvalWorkflowRules).where(eq(approvalWorkflowRules.workflowId, id));
    await db.delete(approvalWorkflowSteps).where(eq(approvalWorkflowSteps.workflowId, id));
    await db.delete(approvalWorkflows).where(eq(approvalWorkflows.id, id));
    return true;
  }

  async getDefaultApprovalWorkflow(organizationId: string): Promise<ApprovalWorkflow | undefined> {
    const [workflow] = await db.select().from(approvalWorkflows)
      .where(and(eq(approvalWorkflows.organizationId, organizationId), eq(approvalWorkflows.isDefault, true), eq(approvalWorkflows.isActive, true)));
    return workflow || undefined;
  }

  // ============ APPROVAL WORKFLOW STEPS ============
  async getApprovalWorkflowStep(id: string): Promise<ApprovalWorkflowStep | undefined> {
    const [step] = await db.select().from(approvalWorkflowSteps).where(eq(approvalWorkflowSteps.id, id));
    return step || undefined;
  }

  async createApprovalWorkflowStep(step: InsertApprovalWorkflowStep): Promise<ApprovalWorkflowStep> {
    const [created] = await db.insert(approvalWorkflowSteps).values(step).returning();
    return created;
  }

  async listApprovalWorkflowSteps(workflowId: string): Promise<ApprovalWorkflowStep[]> {
    return db.select().from(approvalWorkflowSteps)
      .where(eq(approvalWorkflowSteps.workflowId, workflowId))
      .orderBy(asc(approvalWorkflowSteps.stepOrder));
  }

  async updateApprovalWorkflowStep(id: string, updates: Partial<InsertApprovalWorkflowStep>): Promise<ApprovalWorkflowStep | undefined> {
    const [step] = await db.update(approvalWorkflowSteps).set(updates).where(eq(approvalWorkflowSteps.id, id)).returning();
    return step || undefined;
  }

  async deleteApprovalWorkflowStep(id: string): Promise<boolean> {
    await db.delete(approvalWorkflowSteps).where(eq(approvalWorkflowSteps.id, id));
    return true;
  }

  // ============ APPROVAL WORKFLOW RULES ============
  async getApprovalWorkflowRule(id: string): Promise<ApprovalWorkflowRule | undefined> {
    const [rule] = await db.select().from(approvalWorkflowRules).where(eq(approvalWorkflowRules.id, id));
    return rule || undefined;
  }

  async createApprovalWorkflowRule(rule: InsertApprovalWorkflowRule): Promise<ApprovalWorkflowRule> {
    const [created] = await db.insert(approvalWorkflowRules).values(rule).returning();
    return created;
  }

  async listApprovalWorkflowRules(workflowId: string): Promise<ApprovalWorkflowRule[]> {
    return db.select().from(approvalWorkflowRules)
      .where(eq(approvalWorkflowRules.workflowId, workflowId))
      .orderBy(desc(approvalWorkflowRules.priority));
  }

  async updateApprovalWorkflowRule(id: string, updates: Partial<InsertApprovalWorkflowRule>): Promise<ApprovalWorkflowRule | undefined> {
    const [rule] = await db.update(approvalWorkflowRules).set(updates).where(eq(approvalWorkflowRules.id, id)).returning();
    return rule || undefined;
  }

  async deleteApprovalWorkflowRule(id: string): Promise<boolean> {
    await db.delete(approvalWorkflowRules).where(eq(approvalWorkflowRules.id, id));
    return true;
  }

  // ============ APPROVAL INSTANCES ============
  async getApprovalInstance(id: string): Promise<ApprovalInstance | undefined> {
    const [instance] = await db.select().from(approvalInstances).where(eq(approvalInstances.id, id));
    return instance || undefined;
  }

  async getApprovalInstanceByRequest(requestId: string): Promise<ApprovalInstance | undefined> {
    const [instance] = await db.select().from(approvalInstances).where(eq(approvalInstances.requestId, requestId));
    return instance || undefined;
  }

  async createApprovalInstance(instance: InsertApprovalInstance): Promise<ApprovalInstance> {
    const [created] = await db.insert(approvalInstances).values(instance).returning();
    return created;
  }

  async listApprovalInstances(organizationId: string, filters?: { status?: string; submittedById?: string }): Promise<ApprovalInstance[]> {
    let conditions = [eq(approvalInstances.organizationId, organizationId)];
    if (filters?.status) {
      conditions.push(eq(approvalInstances.status, filters.status));
    }
    if (filters?.submittedById) {
      conditions.push(eq(approvalInstances.submittedById, filters.submittedById));
    }
    return db.select().from(approvalInstances).where(and(...conditions)).orderBy(desc(approvalInstances.submittedAt));
  }

  async updateApprovalInstance(id: string, updates: Partial<InsertApprovalInstance> & { completedAt?: Date }): Promise<ApprovalInstance | undefined> {
    const [instance] = await db.update(approvalInstances).set(updates).where(eq(approvalInstances.id, id)).returning();
    return instance || undefined;
  }

  async listPendingApprovals(organizationId: string, userId: string, userRole: string): Promise<ApprovalInstance[]> {
    const pendingInstances = await db.select().from(approvalInstances)
      .where(and(eq(approvalInstances.organizationId, organizationId), eq(approvalInstances.status, "pending")))
      .orderBy(desc(approvalInstances.submittedAt));
    
    const result: ApprovalInstance[] = [];
    for (const instance of pendingInstances) {
      const steps = await this.listApprovalWorkflowSteps(instance.workflowId);
      const currentStep = steps.find(s => s.stepOrder === instance.currentStepOrder);
      
      if (!currentStep) continue;
      
      let canApprove = 
        (currentStep.approverType === "user" && currentStep.approverUserId === userId) ||
        (currentStep.approverType === "role" && currentStep.approverRole === userRole) ||
        (currentStep.approverType === "role" && currentStep.approverRole === "aprovador" && userRole === "aprovador");
      
      if (!canApprove && currentStep.approverType === "cost_center_manager") {
        const request = await this.getRequest(instance.requestId);
        if (request?.costCenterId) {
          const cc = await this.getCostCenter(request.costCenterId);
          if (cc && cc.managerId === userId) {
            canApprove = true;
          }
        }
      }
      
      if (canApprove) {
        result.push(instance);
      }
    }
    
    return result;
  }

  // ============ APPROVAL ACTIONS ============
  async getApprovalAction(id: string): Promise<ApprovalAction | undefined> {
    const [action] = await db.select().from(approvalActions).where(eq(approvalActions.id, id));
    return action || undefined;
  }

  async createApprovalAction(action: InsertApprovalAction): Promise<ApprovalAction> {
    const [created] = await db.insert(approvalActions).values(action).returning();
    return created;
  }

  async listApprovalActions(instanceId: string): Promise<ApprovalAction[]> {
    return db.select().from(approvalActions)
      .where(eq(approvalActions.instanceId, instanceId))
      .orderBy(asc(approvalActions.createdAt));
  }

  // ============ EVALUATION CRITERIA TEMPLATES (RF-21) ============
  async getEvaluationCriteriaTemplate(id: string): Promise<EvaluationCriteriaTemplate | undefined> {
    const [template] = await db.select().from(evaluationCriteriaTemplates).where(eq(evaluationCriteriaTemplates.id, id));
    return template || undefined;
  }

  async createEvaluationCriteriaTemplate(template: InsertEvaluationCriteriaTemplate): Promise<EvaluationCriteriaTemplate> {
    const [created] = await db.insert(evaluationCriteriaTemplates).values(template).returning();
    return created;
  }

  async updateEvaluationCriteriaTemplate(id: string, updates: Partial<InsertEvaluationCriteriaTemplate>): Promise<EvaluationCriteriaTemplate | undefined> {
    const [updated] = await db.update(evaluationCriteriaTemplates)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(evaluationCriteriaTemplates.id, id))
      .returning();
    return updated || undefined;
  }

  async deleteEvaluationCriteriaTemplate(id: string): Promise<boolean> {
    // First delete all criteria associated with this template
    await db.delete(evaluationCriteria).where(eq(evaluationCriteria.templateId, id));
    const result = await db.delete(evaluationCriteriaTemplates).where(eq(evaluationCriteriaTemplates.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  async listEvaluationCriteriaTemplates(organizationId: string): Promise<EvaluationCriteriaTemplate[]> {
    return db.select().from(evaluationCriteriaTemplates)
      .where(eq(evaluationCriteriaTemplates.organizationId, organizationId))
      .orderBy(desc(evaluationCriteriaTemplates.createdAt));
  }

  async getDefaultEvaluationTemplate(organizationId: string): Promise<EvaluationCriteriaTemplate | undefined> {
    const [template] = await db.select().from(evaluationCriteriaTemplates)
      .where(and(
        eq(evaluationCriteriaTemplates.organizationId, organizationId),
        eq(evaluationCriteriaTemplates.isDefault, true),
        eq(evaluationCriteriaTemplates.isActive, true)
      ));
    return template || undefined;
  }

  // ============ EVALUATION CRITERIA ============
  async getEvaluationCriterion(id: string): Promise<EvaluationCriterion | undefined> {
    const [criterion] = await db.select().from(evaluationCriteria).where(eq(evaluationCriteria.id, id));
    return criterion || undefined;
  }

  async createEvaluationCriterion(criterion: InsertEvaluationCriterion): Promise<EvaluationCriterion> {
    const [created] = await db.insert(evaluationCriteria).values(criterion).returning();
    return created;
  }

  async updateEvaluationCriterion(id: string, updates: Partial<InsertEvaluationCriterion>): Promise<EvaluationCriterion | undefined> {
    const [updated] = await db.update(evaluationCriteria)
      .set(updates)
      .where(eq(evaluationCriteria.id, id))
      .returning();
    return updated || undefined;
  }

  async deleteEvaluationCriterion(id: string): Promise<boolean> {
    const result = await db.delete(evaluationCriteria).where(eq(evaluationCriteria.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  async listEvaluationCriteria(templateId: string): Promise<EvaluationCriterion[]> {
    return db.select().from(evaluationCriteria)
      .where(eq(evaluationCriteria.templateId, templateId))
      .orderBy(asc(evaluationCriteria.sortOrder));
  }

  // ============ REQUEST EVALUATION CONFIG ============
  async getRequestEvaluationConfig(requestId: string): Promise<RequestEvaluationConfig | undefined> {
    const [config] = await db.select().from(requestEvaluationConfig).where(eq(requestEvaluationConfig.requestId, requestId));
    return config || undefined;
  }

  async createRequestEvaluationConfig(config: InsertRequestEvaluationConfig): Promise<RequestEvaluationConfig> {
    const [created] = await db.insert(requestEvaluationConfig).values(config).returning();
    return created;
  }

  async updateRequestEvaluationConfig(requestId: string, updates: Partial<InsertRequestEvaluationConfig>): Promise<RequestEvaluationConfig | undefined> {
    const [updated] = await db.update(requestEvaluationConfig)
      .set(updates)
      .where(eq(requestEvaluationConfig.requestId, requestId))
      .returning();
    return updated || undefined;
  }

  // ============ PRICE HISTORY (RF-34) ============
  async createPriceHistory(data: InsertPriceHistory): Promise<PriceHistory> {
    const [created] = await db.insert(priceHistory).values(data).returning();
    return created;
  }

  async getPriceHistoryByNcm(organizationId: string, ncmCode: string): Promise<PriceHistory[]> {
    return db.select().from(priceHistory)
      .where(and(
        eq(priceHistory.organizationId, organizationId),
        eq(priceHistory.ncmCode, ncmCode)
      ))
      .orderBy(desc(priceHistory.recordedAt));
  }

  async getPriceHistoryByName(organizationId: string, itemName: string): Promise<PriceHistory[]> {
    return db.select().from(priceHistory)
      .where(and(
        eq(priceHistory.organizationId, organizationId),
        ilike(priceHistory.itemName, `%${itemName}%`)
      ))
      .orderBy(desc(priceHistory.recordedAt));
  }

  async getAveragePriceByNcm(organizationId: string, ncmCode: string): Promise<{ avgPrice: number; minPrice: number; maxPrice: number; count: number } | null> {
    const result = await db.select({
      avgPrice: sql<string>`AVG(CAST(${priceHistory.unitPrice} AS DECIMAL))`,
      minPrice: sql<string>`MIN(CAST(${priceHistory.unitPrice} AS DECIMAL))`,
      maxPrice: sql<string>`MAX(CAST(${priceHistory.unitPrice} AS DECIMAL))`,
      count: sql<number>`COUNT(*)`,
    }).from(priceHistory)
      .where(and(
        eq(priceHistory.organizationId, organizationId),
        eq(priceHistory.ncmCode, ncmCode)
      ));
    
    if (!result[0] || result[0].count === 0) {
      return null;
    }
    
    return {
      avgPrice: parseFloat(result[0].avgPrice) || 0,
      minPrice: parseFloat(result[0].minPrice) || 0,
      maxPrice: parseFloat(result[0].maxPrice) || 0,
      count: Number(result[0].count) || 0,
    };
  }

  async getBenchmarkData(organizationId: string, ncmCode?: string, itemName?: string): Promise<{ avgPrice: number; minPrice: number; maxPrice: number; count: number } | null> {
    const conditions = [eq(priceHistory.organizationId, organizationId)];
    
    if (ncmCode) {
      conditions.push(eq(priceHistory.ncmCode, ncmCode));
    } else if (itemName) {
      conditions.push(ilike(priceHistory.itemName, `%${itemName}%`));
    } else {
      return null;
    }
    
    const result = await db.select({
      avgPrice: sql<string>`AVG(CAST(${priceHistory.unitPrice} AS DECIMAL))`,
      minPrice: sql<string>`MIN(CAST(${priceHistory.unitPrice} AS DECIMAL))`,
      maxPrice: sql<string>`MAX(CAST(${priceHistory.unitPrice} AS DECIMAL))`,
      count: sql<number>`COUNT(*)`,
    }).from(priceHistory)
      .where(and(...conditions));
    
    if (!result[0] || result[0].count === 0) {
      return null;
    }
    
    return {
      avgPrice: parseFloat(result[0].avgPrice) || 0,
      minPrice: parseFloat(result[0].minPrice) || 0,
      maxPrice: parseFloat(result[0].maxPrice) || 0,
      count: Number(result[0].count) || 0,
    };
  }

  // ============ CHAT CHANNELS (RF-36 to RF-39) ============
  async createChatChannel(data: InsertChatChannel): Promise<ChatChannel> {
    const [channel] = await db.insert(chatChannels).values(data).returning();
    return channel;
  }

  async getChatChannelsByRequest(requestId: string): Promise<ChatChannel[]> {
    return db.select().from(chatChannels)
      .where(eq(chatChannels.requestId, requestId))
      .orderBy(asc(chatChannels.createdAt));
  }

  async getChatChannel(id: number): Promise<ChatChannel | undefined> {
    const [channel] = await db.select().from(chatChannels).where(eq(chatChannels.id, id));
    return channel || undefined;
  }

  async updateChatChannel(id: number, data: Partial<InsertChatChannel>): Promise<ChatChannel | undefined> {
    const [channel] = await db.update(chatChannels).set(data).where(eq(chatChannels.id, id)).returning();
    return channel || undefined;
  }

  // ============ CHAT PARTICIPANTS ============
  async getChatParticipants(channelId: number): Promise<ChatParticipant[]> {
    return db.select().from(chatParticipants)
      .where(and(
        eq(chatParticipants.channelId, channelId),
        sql`${chatParticipants.leftAt} IS NULL`
      ))
      .orderBy(asc(chatParticipants.joinedAt));
  }

  async getChatParticipant(id: number): Promise<ChatParticipant | undefined> {
    const [participant] = await db.select().from(chatParticipants).where(eq(chatParticipants.id, id));
    return participant || undefined;
  }

  async getChatParticipantByUser(channelId: number, userId: string): Promise<ChatParticipant | undefined> {
    const [participant] = await db.select().from(chatParticipants)
      .where(and(
        eq(chatParticipants.channelId, channelId),
        eq(chatParticipants.userId, userId),
        sql`${chatParticipants.leftAt} IS NULL`
      ));
    return participant || undefined;
  }

  async addChatParticipant(data: InsertChatParticipant): Promise<ChatParticipant> {
    const [participant] = await db.insert(chatParticipants).values(data).returning();
    return participant;
  }

  async updateChatParticipant(id: number, data: Partial<InsertChatParticipant>): Promise<ChatParticipant | undefined> {
    const [participant] = await db.update(chatParticipants).set(data).where(eq(chatParticipants.id, id)).returning();
    return participant || undefined;
  }

  async removeChatParticipant(id: number): Promise<ChatParticipant | undefined> {
    const [participant] = await db.update(chatParticipants)
      .set({ leftAt: new Date() })
      .where(eq(chatParticipants.id, id))
      .returning();
    return participant || undefined;
  }

  // ============ CHAT MESSAGES ============
  async getChatMessages(channelId: number, options?: { limit?: number; offset?: number; before?: number }): Promise<ChatMessage[]> {
    const limit = options?.limit || 50;
    const offset = options?.offset || 0;
    
    const conditions = [
      eq(chatMessages.channelId, channelId),
      eq(chatMessages.isDeleted, false)
    ];
    
    if (options?.before) {
      conditions.push(sql`${chatMessages.id} < ${options.before}`);
    }
    
    return db.select().from(chatMessages)
      .where(and(...conditions))
      .orderBy(desc(chatMessages.createdAt))
      .limit(limit)
      .offset(offset);
  }

  async getChatMessage(id: number): Promise<ChatMessage | undefined> {
    const [message] = await db.select().from(chatMessages).where(eq(chatMessages.id, id));
    return message || undefined;
  }

  async createChatMessage(data: InsertChatMessage): Promise<ChatMessage> {
    const [message] = await db.insert(chatMessages).values(data).returning();
    return message;
  }

  async updateChatMessage(id: number, data: Partial<InsertChatMessage>): Promise<ChatMessage | undefined> {
    const updateData = { ...data, isEdited: true, editedAt: new Date() };
    const [message] = await db.update(chatMessages).set(updateData).where(eq(chatMessages.id, id)).returning();
    return message || undefined;
  }

  async deleteChatMessage(id: number): Promise<ChatMessage | undefined> {
    const [message] = await db.update(chatMessages)
      .set({ isDeleted: true, deletedAt: new Date() })
      .where(eq(chatMessages.id, id))
      .returning();
    return message || undefined;
  }

  async markChannelAsRead(channelId: number, userId: string): Promise<ChatParticipant | undefined> {
    const [participant] = await db.update(chatParticipants)
      .set({ lastReadAt: new Date() })
      .where(and(
        eq(chatParticipants.channelId, channelId),
        eq(chatParticipants.userId, userId)
      ))
      .returning();
    return participant || undefined;
  }

  async getChatUnreadCount(channelId: number, userId: string): Promise<number> {
    const [participant] = await db.select({ lastReadAt: chatParticipants.lastReadAt })
      .from(chatParticipants)
      .where(and(
        eq(chatParticipants.channelId, channelId),
        eq(chatParticipants.userId, userId)
      ));
    
    if (!participant) {
      return 0;
    }
    
    const conditions = [
      eq(chatMessages.channelId, channelId),
      eq(chatMessages.isDeleted, false)
    ];
    
    if (participant.lastReadAt) {
      conditions.push(sql`${chatMessages.createdAt} > ${participant.lastReadAt}`);
    }
    
    const result = await db.select({
      count: sql<number>`COUNT(*)`
    }).from(chatMessages)
      .where(and(...conditions));
    
    return Number(result[0]?.count) || 0;
  }

  // ============ AUDIT LOGS (RF-41 to RF-45) ============
  async createAuditLog(data: InsertAuditLog): Promise<AuditLog> {
    const [log] = await db.insert(auditLogs).values(data).returning();
    return log;
  }

  async getAuditLogs(organizationId: string, filters?: { 
    entityType?: string; 
    entityId?: string; 
    userId?: string; 
    action?: string;
    startDate?: Date;
    endDate?: Date;
    limit?: number;
    offset?: number;
  }): Promise<AuditLog[]> {
    const conditions: any[] = [eq(auditLogs.organizationId, organizationId)];
    
    if (filters?.entityType) {
      conditions.push(eq(auditLogs.entityType, filters.entityType));
    }
    if (filters?.entityId) {
      conditions.push(eq(auditLogs.entityId, filters.entityId));
    }
    if (filters?.userId) {
      conditions.push(eq(auditLogs.userId, filters.userId));
    }
    if (filters?.action) {
      conditions.push(eq(auditLogs.action, filters.action));
    }
    if (filters?.startDate) {
      conditions.push(gte(auditLogs.createdAt, filters.startDate));
    }
    if (filters?.endDate) {
      conditions.push(lte(auditLogs.createdAt, filters.endDate));
    }
    
    let query = db.select().from(auditLogs).where(and(...conditions)).orderBy(desc(auditLogs.createdAt));
    
    if (filters?.limit) {
      query = query.limit(filters.limit) as any;
    }
    if (filters?.offset) {
      query = query.offset(filters.offset) as any;
    }
    
    return query;
  }

  async getAuditLogsByEntity(entityType: string, entityId: string): Promise<AuditLog[]> {
    return db.select().from(auditLogs)
      .where(and(
        eq(auditLogs.entityType, entityType),
        eq(auditLogs.entityId, entityId)
      ))
      .orderBy(desc(auditLogs.createdAt));
  }

  async getAuditLogsByUser(userId: string): Promise<AuditLog[]> {
    return db.select().from(auditLogs)
      .where(eq(auditLogs.userId, userId))
      .orderBy(desc(auditLogs.createdAt));
  }

  async getAuditLogsCount(organizationId: string, filters?: { 
    entityType?: string; 
    entityId?: string; 
    userId?: string; 
    action?: string;
    startDate?: Date;
    endDate?: Date;
  }): Promise<number> {
    const conditions: any[] = [eq(auditLogs.organizationId, organizationId)];
    
    if (filters?.entityType) {
      conditions.push(eq(auditLogs.entityType, filters.entityType));
    }
    if (filters?.entityId) {
      conditions.push(eq(auditLogs.entityId, filters.entityId));
    }
    if (filters?.userId) {
      conditions.push(eq(auditLogs.userId, filters.userId));
    }
    if (filters?.action) {
      conditions.push(eq(auditLogs.action, filters.action));
    }
    if (filters?.startDate) {
      conditions.push(gte(auditLogs.createdAt, filters.startDate));
    }
    if (filters?.endDate) {
      conditions.push(lte(auditLogs.createdAt, filters.endDate));
    }
    
    const result = await db.select({
      count: sql<number>`COUNT(*)`
    }).from(auditLogs).where(and(...conditions));
    
    return Number(result[0]?.count) || 0;
  }

  // ============ SUPPLIER PORTAL (RF-55 to RF-59) ============
  async listPublishedOpportunities(filters?: {
    search?: string;
    category?: string;
    type?: string;
    region?: string;
    minVolume?: number;
    maxVolume?: number;
    limit?: number;
    offset?: number;
  }): Promise<Request[]> {
    const conditions: any[] = [eq(requests.status, "published")];
    
    if (filters?.search) {
      conditions.push(
        sql`(${requests.title} ILIKE ${'%' + filters.search + '%'} OR ${requests.description} ILIKE ${'%' + filters.search + '%'} OR ${requests.code} ILIKE ${'%' + filters.search + '%'})`
      );
    }
    if (filters?.type) {
      conditions.push(eq(requests.type, filters.type));
    }
    if (filters?.region) {
      conditions.push(ilike(requests.deliveryLocation, `%${filters.region}%`));
    }
    
    let query = db.select().from(requests).where(and(...conditions)).orderBy(desc(requests.publishedAt));
    
    if (filters?.limit) {
      query = query.limit(filters.limit) as any;
    }
    if (filters?.offset) {
      query = query.offset(filters.offset) as any;
    }
    
    return query;
  }

  async countPublishedOpportunities(filters?: {
    search?: string;
    category?: string;
    type?: string;
    region?: string;
    minVolume?: number;
    maxVolume?: number;
  }): Promise<number> {
    const conditions: any[] = [eq(requests.status, "published")];
    
    if (filters?.search) {
      conditions.push(
        sql`(${requests.title} ILIKE ${'%' + filters.search + '%'} OR ${requests.description} ILIKE ${'%' + filters.search + '%'} OR ${requests.code} ILIKE ${'%' + filters.search + '%'})`
      );
    }
    if (filters?.type) {
      conditions.push(eq(requests.type, filters.type));
    }
    if (filters?.region) {
      conditions.push(ilike(requests.deliveryLocation, `%${filters.region}%`));
    }
    
    const result = await db.select({
      count: sql<number>`COUNT(*)`
    }).from(requests).where(and(...conditions));
    
    return Number(result[0]?.count) || 0;
  }

  // ============ SUPPLIER ALERT PREFERENCES (RF-57) ============
  async getSupplierAlertPreferences(userId: string): Promise<SupplierAlertPreferences | undefined> {
    const [prefs] = await db.select().from(supplierAlertPreferences).where(eq(supplierAlertPreferences.userId, userId));
    return prefs || undefined;
  }

  async createSupplierAlertPreferences(prefs: InsertSupplierAlertPreferences): Promise<SupplierAlertPreferences> {
    const [newPrefs] = await db.insert(supplierAlertPreferences).values(prefs).returning();
    return newPrefs;
  }

  async updateSupplierAlertPreferences(id: string, updates: Partial<InsertSupplierAlertPreferences>): Promise<SupplierAlertPreferences | undefined> {
    const [updated] = await db.update(supplierAlertPreferences)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(supplierAlertPreferences.id, id))
      .returning();
    return updated || undefined;
  }

  async getMatchingSupplierAlerts(request: Request): Promise<SupplierAlertPreferences[]> {
    const allPrefs = await db.select().from(supplierAlertPreferences)
      .where(eq(supplierAlertPreferences.active, true));
    
    return allPrefs.filter(pref => {
      if (pref.types && pref.types.length > 0) {
        if (!pref.types.includes(request.type)) {
          return false;
        }
      }
      if (pref.regions && pref.regions.length > 0 && request.deliveryLocation) {
        const matchesRegion = pref.regions.some(region => 
          request.deliveryLocation?.toLowerCase().includes(region.toLowerCase())
        );
        if (!matchesRegion) {
          return false;
        }
      }
      return true;
    });
  }

  // ============ CART (RF-60 to RF-65) ============
  async getCartItems(userId: string, organizationId: string): Promise<CartItem[]> {
    return db.select().from(cartItems)
      .where(and(
        eq(cartItems.userId, userId),
        eq(cartItems.organizationId, organizationId)
      ))
      .orderBy(desc(cartItems.createdAt));
  }

  async getCartItem(id: string): Promise<CartItem | undefined> {
    const [item] = await db.select().from(cartItems).where(eq(cartItems.id, id));
    return item || undefined;
  }

  async addToCart(item: InsertCartItem): Promise<CartItem> {
    const [newItem] = await db.insert(cartItems).values(item).returning();
    return newItem;
  }

  async updateCartItem(id: string, updates: Partial<InsertCartItem>): Promise<CartItem | undefined> {
    const [updated] = await db.update(cartItems)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(cartItems.id, id))
      .returning();
    return updated || undefined;
  }

  async removeFromCart(id: string): Promise<boolean> {
    const result = await db.delete(cartItems).where(eq(cartItems.id, id));
    return true;
  }

  async clearCart(userId: string, organizationId: string): Promise<boolean> {
    await db.delete(cartItems).where(and(
      eq(cartItems.userId, userId),
      eq(cartItems.organizationId, organizationId)
    ));
    return true;
  }

  async updateCartMode(userId: string, organizationId: string, mode: string): Promise<boolean> {
    await db.update(cartItems)
      .set({ mode, updatedAt: new Date() })
      .where(and(
        eq(cartItems.userId, userId),
        eq(cartItems.organizationId, organizationId)
      ));
    return true;
  }

  async getCartSummary(userId: string, organizationId: string): Promise<{
    itemCount: number;
    subtotal: number;
    hasContractItems: boolean;
    hasNonContractItems: boolean;
    mode: string;
  }> {
    const items = await this.getCartItems(userId, organizationId);
    let subtotal = 0;
    let hasContractItems = false;
    let hasNonContractItems = false;
    let mode = "checkout";

    for (const item of items) {
      subtotal += parseFloat(item.unitPrice) * item.quantity;
      if (item.hasContract) {
        hasContractItems = true;
      } else {
        hasNonContractItems = true;
      }
      mode = item.mode;
    }

    return {
      itemCount: items.length,
      subtotal,
      hasContractItems,
      hasNonContractItems,
      mode,
    };
  }

  // ============ ORDERS (RF-64) ============
  async createOrder(order: InsertOrder): Promise<Order> {
    const maxRetries = 3;
    for (let attempt = 0; attempt < maxRetries; attempt++) {
      try {
        const [newOrder] = await db.insert(orders).values(order).returning();
        return newOrder;
      } catch (error: any) {
        if (error?.code === '23505' && error?.constraint?.includes('code') && attempt < maxRetries - 1) {
          const newCode = await this.generateOrderCode(order.organizationId);
          order = { ...order, code: newCode };
          continue;
        }
        throw error;
      }
    }
    throw new Error('Failed to create order after retries');
  }

  async getOrder(id: string): Promise<Order | undefined> {
    const [order] = await db.select().from(orders).where(eq(orders.id, id));
    return order || undefined;
  }

  async getOrderByCode(code: string, organizationId: string): Promise<Order | undefined> {
    const [order] = await db.select().from(orders)
      .where(and(eq(orders.code, code), eq(orders.organizationId, organizationId)));
    return order || undefined;
  }

  async listOrders(organizationId: string, filters?: { 
    status?: string; 
    buyerId?: string;
    supplierId?: string;
    limit?: number;
    offset?: number;
  }): Promise<Order[]> {
    const conditions: any[] = [eq(orders.organizationId, organizationId)];
    
    if (filters?.status) {
      conditions.push(eq(orders.status, filters.status));
    }
    if (filters?.buyerId) {
      conditions.push(eq(orders.buyerId, filters.buyerId));
    }
    if (filters?.supplierId) {
      conditions.push(eq(orders.supplierId, filters.supplierId));
    }

    let query = db.select().from(orders).where(and(...conditions)).orderBy(desc(orders.createdAt));
    
    if (filters?.limit) {
      query = query.limit(filters.limit) as any;
    }
    if (filters?.offset) {
      query = query.offset(filters.offset) as any;
    }
    
    return query;
  }

  async updateOrder(id: string, updates: Partial<InsertOrder>): Promise<Order | undefined> {
    const [updated] = await db.update(orders)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(orders.id, id))
      .returning();
    return updated || undefined;
  }

  async createOrderItem(item: InsertOrderItem): Promise<OrderItem> {
    const [newItem] = await db.insert(orderItems).values(item).returning();
    return newItem;
  }

  async getOrderItems(orderId: string): Promise<OrderItem[]> {
    return db.select().from(orderItems).where(eq(orderItems.orderId, orderId));
  }

  async generateOrderCode(organizationId: string): Promise<string> {
    const maxRetries = 5;
    const year = new Date().getFullYear();
    const codePattern = `PED-${year}-%`;
    for (let attempt = 0; attempt < maxRetries; attempt++) {
      const result = await db.select({
        maxNum: sql<number>`MAX(CAST(SUBSTRING(${orders.code} FROM '([0-9]+)$') AS INTEGER))`
      }).from(orders).where(
        and(
          eq(orders.organizationId, organizationId),
          sql`${orders.code} LIKE ${codePattern}`
        )
      );
      const nextNum = (Number(result[0]?.maxNum) || 0) + 1;
      const code = `PED-${year}-${String(nextNum).padStart(4, '0')}`;
      const existing = await db.select({ id: orders.id }).from(orders).where(eq(orders.code, code)).limit(1);
      if (existing.length === 0) {
        return code;
      }
    }
    const fallbackSuffix = Date.now().toString(36).toUpperCase();
    return `PED-${year}-${fallbackSuffix}`;
  }

  // ============ BUDGETS (RF-66 to RF-73) ============
  async getBudget(id: string): Promise<Budget | undefined> {
    const [budget] = await db.select().from(budgets).where(eq(budgets.id, id));
    return budget || undefined;
  }

  async getBudgetByCostCenter(costCenterId: string, year: number, month?: number): Promise<Budget | undefined> {
    const conditions = [
      eq(budgets.costCenterId, costCenterId),
      eq(budgets.year, year)
    ];
    if (month !== undefined) {
      conditions.push(eq(budgets.month, month));
    } else {
      conditions.push(sql`${budgets.month} IS NULL`);
    }
    const [budget] = await db.select().from(budgets).where(and(...conditions));
    return budget || undefined;
  }

  async listBudgets(organizationId: string, filters?: { costCenterId?: string; department?: string; year?: number; month?: number }): Promise<Budget[]> {
    const conditions: any[] = [eq(budgets.organizationId, organizationId)];
    
    if (filters?.costCenterId) {
      conditions.push(eq(budgets.costCenterId, filters.costCenterId));
    }
    if (filters?.department) {
      conditions.push(eq(budgets.department, filters.department));
    }
    if (filters?.year) {
      conditions.push(eq(budgets.year, filters.year));
    }
    if (filters?.month !== undefined) {
      conditions.push(eq(budgets.month, filters.month));
    }
    
    return db.select().from(budgets).where(and(...conditions)).orderBy(desc(budgets.year), asc(budgets.month));
  }

  async createBudget(budget: InsertBudget): Promise<Budget> {
    const [newBudget] = await db.insert(budgets).values(budget).returning();
    return newBudget;
  }

  async updateBudget(id: string, updates: Partial<InsertBudget>): Promise<Budget | undefined> {
    const [updated] = await db.update(budgets)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(budgets.id, id))
      .returning();
    return updated || undefined;
  }

  async deleteBudget(id: string): Promise<boolean> {
    const result = await db.delete(budgets).where(eq(budgets.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  async getBudgetSummary(organizationId: string, costCenterId?: string, year?: number): Promise<{ total: number; committed: number; spent: number; available: number; utilizationPercent: number }> {
    const conditions: any[] = [eq(budgets.organizationId, organizationId)];
    
    if (costCenterId) {
      conditions.push(eq(budgets.costCenterId, costCenterId));
    }
    if (year) {
      conditions.push(eq(budgets.year, year));
    } else {
      conditions.push(eq(budgets.year, new Date().getFullYear()));
    }
    
    const result = await db.select({
      total: sql<string>`COALESCE(SUM(CAST(${budgets.totalAmount} AS DECIMAL)), 0)`,
      committed: sql<string>`COALESCE(SUM(CAST(${budgets.committedAmount} AS DECIMAL)), 0)`,
      spent: sql<string>`COALESCE(SUM(CAST(${budgets.spentAmount} AS DECIMAL)), 0)`,
    }).from(budgets).where(and(...conditions));
    
    const total = parseFloat(result[0]?.total || '0');
    const committed = parseFloat(result[0]?.committed || '0');
    const spent = parseFloat(result[0]?.spent || '0');
    const available = total - committed - spent;
    const utilizationPercent = total > 0 ? ((committed + spent) / total) * 100 : 0;
    
    return { total, committed, spent, available, utilizationPercent };
  }

  async calculateBudgetForRequest(organizationId: string, costCenterId: string, estimatedValue: number): Promise<{ currentAvailable: number; afterRequest: number; utilizationPercent: number; exceedsBudget: boolean; warningLevel: 'none' | 'warning' | 'critical' }> {
    const year = new Date().getFullYear();
    const summary = await this.getBudgetSummary(organizationId, costCenterId, year);
    const settings = await this.getBudgetSettings(organizationId);
    
    const warningThreshold = settings?.warningThresholdPercent || 80;
    const criticalThreshold = settings?.criticalThresholdPercent || 100;
    
    const currentAvailable = summary.available;
    const afterRequest = currentAvailable - estimatedValue;
    const newCommitted = summary.committed + estimatedValue;
    const utilizationPercent = summary.total > 0 ? ((newCommitted + summary.spent) / summary.total) * 100 : 0;
    const exceedsBudget = afterRequest < 0;
    
    let warningLevel: 'none' | 'warning' | 'critical' = 'none';
    if (utilizationPercent >= criticalThreshold) {
      warningLevel = 'critical';
    } else if (utilizationPercent >= warningThreshold) {
      warningLevel = 'warning';
    }
    
    return { currentAvailable, afterRequest, utilizationPercent, exceedsBudget, warningLevel };
  }

  async calculateBudgetImpact(organizationId: string, requestedAmount: number): Promise<{ exceedsBudget: boolean; currentAvailable: number; afterRequest: number; utilizationPercent: number; status: string; warning: string | null }> {
    const summary = await this.getBudgetSummary(organizationId, undefined, new Date().getFullYear());
    const settings = await this.getBudgetSettings(organizationId);

    const currentAvailable = summary.available;
    const afterRequest = currentAvailable - requestedAmount;
    const newCommitted = summary.committed + requestedAmount;
    const utilizationPercent = summary.total > 0 ? ((newCommitted + summary.spent) / summary.total) * 100 : 0;
    const exceedsBudget = afterRequest < 0;

    const warningThreshold = settings?.warningThresholdPercent || 80;
    const criticalThreshold = settings?.criticalThresholdPercent || 100;

    let status = 'ok';
    let warning: string | null = null;
    if (utilizationPercent >= criticalThreshold) {
      status = 'critical';
      warning = `Orçamento em nível crítico: ${utilizationPercent.toFixed(1)}% utilizado`;
    } else if (utilizationPercent >= warningThreshold) {
      status = 'warning';
      warning = `Orçamento em nível de alerta: ${utilizationPercent.toFixed(1)}% utilizado`;
    }

    return { exceedsBudget, currentAvailable, afterRequest, utilizationPercent, status, warning };
  }

  // ============ PROJECTS (RF-72) ============
  async getProject(id: string): Promise<Project | undefined> {
    const [project] = await db.select().from(projects).where(eq(projects.id, id));
    return project || undefined;
  }

  async listProjects(organizationId: string, filters?: { costCenterId?: string; status?: string; department?: string }): Promise<Project[]> {
    const conditions: any[] = [eq(projects.organizationId, organizationId)];
    
    if (filters?.costCenterId) {
      conditions.push(eq(projects.costCenterId, filters.costCenterId));
    }
    if (filters?.status) {
      conditions.push(eq(projects.status, filters.status));
    }
    if (filters?.department) {
      conditions.push(eq(projects.department, filters.department));
    }
    
    return db.select().from(projects).where(and(...conditions)).orderBy(desc(projects.createdAt));
  }

  async createProject(project: InsertProject): Promise<Project> {
    const [newProject] = await db.insert(projects).values(project).returning();
    return newProject;
  }

  async updateProject(id: string, updates: Partial<InsertProject>): Promise<Project | undefined> {
    const [updated] = await db.update(projects)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(projects.id, id))
      .returning();
    return updated || undefined;
  }

  async deleteProject(id: string): Promise<boolean> {
    const result = await db.delete(projects).where(eq(projects.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  // ============ BUDGET SETTINGS (RF-70) ============
  async getBudgetSettings(organizationId: string): Promise<BudgetSettings | undefined> {
    const [settings] = await db.select().from(budgetSettings).where(eq(budgetSettings.organizationId, organizationId));
    return settings || undefined;
  }

  async createOrUpdateBudgetSettings(settings: InsertBudgetSettings): Promise<BudgetSettings> {
    const existing = await this.getBudgetSettings(settings.organizationId);
    
    if (existing) {
      const [updated] = await db.update(budgetSettings)
        .set({ ...settings, updatedAt: new Date() })
        .where(eq(budgetSettings.organizationId, settings.organizationId))
        .returning();
      return updated;
    } else {
      const [created] = await db.insert(budgetSettings).values(settings).returning();
      return created;
    }
  }

  // ============ BUDGET DASHBOARD (RF-71, RF-73) ============
  async getBudgetsByCostCenter(organizationId: string, year?: number): Promise<Array<{
    costCenterId: string;
    costCenterName: string;
    costCenterCode: string;
    total: number;
    committed: number;
    spent: number;
    available: number;
    utilizationPercent: number;
  }>> {
    const targetYear = year || new Date().getFullYear();
    
    const result = await db.select({
      costCenterId: budgets.costCenterId,
      costCenterName: costCenters.name,
      costCenterCode: costCenters.code,
      total: sql<string>`COALESCE(SUM(CAST(${budgets.totalAmount} AS DECIMAL)), 0)`,
      committed: sql<string>`COALESCE(SUM(CAST(${budgets.committedAmount} AS DECIMAL)), 0)`,
      spent: sql<string>`COALESCE(SUM(CAST(${budgets.spentAmount} AS DECIMAL)), 0)`,
    })
    .from(budgets)
    .leftJoin(costCenters, eq(budgets.costCenterId, costCenters.id))
    .where(and(
      eq(budgets.organizationId, organizationId),
      eq(budgets.year, targetYear),
      sql`${budgets.costCenterId} IS NOT NULL`
    ))
    .groupBy(budgets.costCenterId, costCenters.name, costCenters.code);
    
    return result.map(row => {
      const total = parseFloat(row.total || '0');
      const committed = parseFloat(row.committed || '0');
      const spent = parseFloat(row.spent || '0');
      const available = total - committed - spent;
      const utilizationPercent = total > 0 ? ((committed + spent) / total) * 100 : 0;
      
      return {
        costCenterId: row.costCenterId || '',
        costCenterName: row.costCenterName || 'Sem Centro de Custo',
        costCenterCode: row.costCenterCode || '',
        total,
        committed,
        spent,
        available,
        utilizationPercent
      };
    });
  }

  async getMonthlyBudgetEvolution(organizationId: string, year: number): Promise<Array<{
    month: number;
    monthName: string;
    total: number;
    spent: number;
    committed: number;
  }>> {
    const monthNames = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
    
    const result = await db.select({
      month: budgets.month,
      total: sql<string>`COALESCE(SUM(CAST(${budgets.totalAmount} AS DECIMAL)), 0)`,
      committed: sql<string>`COALESCE(SUM(CAST(${budgets.committedAmount} AS DECIMAL)), 0)`,
      spent: sql<string>`COALESCE(SUM(CAST(${budgets.spentAmount} AS DECIMAL)), 0)`,
    })
    .from(budgets)
    .where(and(
      eq(budgets.organizationId, organizationId),
      eq(budgets.year, year),
      sql`${budgets.month} IS NOT NULL`
    ))
    .groupBy(budgets.month)
    .orderBy(asc(budgets.month));
    
    const monthlyData = [];
    for (let m = 1; m <= 12; m++) {
      const row = result.find(r => r.month === m);
      monthlyData.push({
        month: m,
        monthName: monthNames[m - 1],
        total: row ? parseFloat(row.total || '0') : 0,
        spent: row ? parseFloat(row.spent || '0') : 0,
        committed: row ? parseFloat(row.committed || '0') : 0,
      });
    }
    
    return monthlyData;
  }

  // ============ REQUEST TEMPLATES (RF-74, RF-75) ============
  async getRequestTemplate(id: string): Promise<RequestTemplate | undefined> {
    const [template] = await db.select().from(requestTemplates).where(eq(requestTemplates.id, id));
    return template || undefined;
  }

  async listRequestTemplates(organizationId: string, filters?: { category?: string; createdById?: string; isPublic?: boolean }): Promise<RequestTemplate[]> {
    const conditions = [eq(requestTemplates.organizationId, organizationId)];
    
    if (filters?.category) {
      conditions.push(eq(requestTemplates.category, filters.category));
    }
    if (filters?.createdById) {
      conditions.push(eq(requestTemplates.createdById, filters.createdById));
    }
    if (filters?.isPublic !== undefined) {
      conditions.push(eq(requestTemplates.isPublic, filters.isPublic));
    }
    
    return db.select().from(requestTemplates).where(and(...conditions)).orderBy(desc(requestTemplates.createdAt));
  }

  async createRequestTemplate(template: InsertRequestTemplate): Promise<RequestTemplate> {
    const [newTemplate] = await db.insert(requestTemplates).values(template).returning();
    return newTemplate;
  }

  async updateRequestTemplate(id: string, updates: Partial<InsertRequestTemplate>): Promise<RequestTemplate | undefined> {
    const [updated] = await db.update(requestTemplates)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(requestTemplates.id, id))
      .returning();
    return updated || undefined;
  }

  async deleteRequestTemplate(id: string): Promise<boolean> {
    await db.delete(requestTemplateItems).where(eq(requestTemplateItems.templateId, id));
    const result = await db.delete(requestTemplates).where(eq(requestTemplates.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  async incrementTemplateUsage(id: string): Promise<void> {
    await db.update(requestTemplates)
      .set({ 
        usageCount: sql`${requestTemplates.usageCount} + 1`,
        lastUsedAt: new Date(),
        updatedAt: new Date()
      })
      .where(eq(requestTemplates.id, id));
  }

  // ============ REQUEST TEMPLATE ITEMS ============
  async getRequestTemplateItems(templateId: string): Promise<RequestTemplateItem[]> {
    return db.select().from(requestTemplateItems)
      .where(eq(requestTemplateItems.templateId, templateId))
      .orderBy(asc(requestTemplateItems.sortOrder));
  }

  async createRequestTemplateItem(item: InsertRequestTemplateItem): Promise<RequestTemplateItem> {
    const [newItem] = await db.insert(requestTemplateItems).values(item).returning();
    return newItem;
  }

  async deleteRequestTemplateItems(templateId: string): Promise<boolean> {
    const result = await db.delete(requestTemplateItems).where(eq(requestTemplateItems.templateId, templateId));
    return (result.rowCount ?? 0) > 0;
  }

  // ============ FAVORITE LISTS (RF-78) ============
  async getFavoriteList(id: string): Promise<FavoriteList | undefined> {
    const [list] = await db.select().from(favoriteLists).where(eq(favoriteLists.id, id));
    return list || undefined;
  }

  async listFavoriteLists(organizationId: string, userId: string): Promise<FavoriteList[]> {
    const sharedListIds = await db.select({ listId: favoriteListShares.listId })
      .from(favoriteListShares)
      .where(eq(favoriteListShares.sharedWithUserId, userId));
    
    const sharedIds = sharedListIds.map(s => s.listId);
    
    const result = await db.select().from(favoriteLists)
      .where(and(
        eq(favoriteLists.organizationId, organizationId),
        sql`(${favoriteLists.ownerId} = ${userId} OR ${favoriteLists.isPublic} = true${sharedIds.length > 0 ? sql` OR ${favoriteLists.id} IN (${sql.join(sharedIds.map(id => sql`${id}`), sql`, `)})` : sql``})`
      ))
      .orderBy(desc(favoriteLists.updatedAt));
    
    return result;
  }

  async createFavoriteList(list: InsertFavoriteList): Promise<FavoriteList> {
    const [newList] = await db.insert(favoriteLists).values(list).returning();
    return newList;
  }

  async updateFavoriteList(id: string, updates: Partial<InsertFavoriteList>): Promise<FavoriteList | undefined> {
    const [updated] = await db.update(favoriteLists)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(favoriteLists.id, id))
      .returning();
    return updated || undefined;
  }

  async deleteFavoriteList(id: string): Promise<boolean> {
    await db.delete(favoriteListItems).where(eq(favoriteListItems.listId, id));
    await db.delete(favoriteListShares).where(eq(favoriteListShares.listId, id));
    const result = await db.delete(favoriteLists).where(eq(favoriteLists.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  // ============ FAVORITE LIST ITEMS ============
  async getFavoriteListItems(listId: string): Promise<FavoriteListItem[]> {
    return db.select().from(favoriteListItems)
      .where(eq(favoriteListItems.listId, listId))
      .orderBy(asc(favoriteListItems.sortOrder));
  }

  async createFavoriteListItem(item: InsertFavoriteListItem): Promise<FavoriteListItem> {
    const [newItem] = await db.insert(favoriteListItems).values(item).returning();
    await this.updateFavoriteListItemCount(item.listId);
    return newItem;
  }

  async updateFavoriteListItem(id: string, updates: Partial<InsertFavoriteListItem>): Promise<FavoriteListItem | undefined> {
    const [updated] = await db.update(favoriteListItems)
      .set(updates)
      .where(eq(favoriteListItems.id, id))
      .returning();
    return updated || undefined;
  }

  async deleteFavoriteListItem(id: string): Promise<boolean> {
    const [item] = await db.select().from(favoriteListItems).where(eq(favoriteListItems.id, id));
    const result = await db.delete(favoriteListItems).where(eq(favoriteListItems.id, id));
    if (item) {
      await this.updateFavoriteListItemCount(item.listId);
    }
    return (result.rowCount ?? 0) > 0;
  }

  async updateFavoriteListItemCount(listId: string): Promise<void> {
    const [countResult] = await db.select({ count: sql<number>`count(*)` })
      .from(favoriteListItems)
      .where(eq(favoriteListItems.listId, listId));
    
    await db.update(favoriteLists)
      .set({ itemCount: Number(countResult?.count || 0), updatedAt: new Date() })
      .where(eq(favoriteLists.id, listId));
  }

  // ============ FAVORITE LIST SHARES (RF-79) ============
  async getFavoriteListShares(listId: string): Promise<FavoriteListShare[]> {
    return db.select().from(favoriteListShares)
      .where(eq(favoriteListShares.listId, listId))
      .orderBy(desc(favoriteListShares.createdAt));
  }

  async createFavoriteListShare(share: InsertFavoriteListShare): Promise<FavoriteListShare> {
    const [newShare] = await db.insert(favoriteListShares).values(share).returning();
    return newShare;
  }

  async deleteFavoriteListShare(id: string): Promise<boolean> {
    const result = await db.delete(favoriteListShares).where(eq(favoriteListShares.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  async getSharedListsForUser(userId: string): Promise<FavoriteList[]> {
    const shares = await db.select({ listId: favoriteListShares.listId })
      .from(favoriteListShares)
      .where(eq(favoriteListShares.sharedWithUserId, userId));
    
    if (shares.length === 0) {
      return [];
    }
    
    const listIds = shares.map(s => s.listId);
    return db.select().from(favoriteLists)
      .where(sql`${favoriteLists.id} IN (${sql.join(listIds.map(id => sql`${id}`), sql`, `)})`)
      .orderBy(desc(favoriteLists.updatedAt));
  }

  // ============ PRICE UPDATES AND SUPPLIER VALIDATION (RF-80, RF-81) ============
  async getLatestPrice(organizationId: string, itemName: string, ncmCode?: string | null): Promise<{ price: string; companyId: string | null; companyName?: string } | null> {
    let query = db.select({
      unitPrice: priceHistory.unitPrice,
      companyId: priceHistory.companyId,
      companyName: companies.name,
    })
      .from(priceHistory)
      .leftJoin(companies, eq(priceHistory.companyId, companies.id))
      .where(eq(priceHistory.organizationId, organizationId))
      .orderBy(desc(priceHistory.recordedAt))
      .limit(1);

    if (ncmCode) {
      const [result] = await db.select({
        unitPrice: priceHistory.unitPrice,
        companyId: priceHistory.companyId,
        companyName: companies.name,
      })
        .from(priceHistory)
        .leftJoin(companies, eq(priceHistory.companyId, companies.id))
        .where(and(
          eq(priceHistory.organizationId, organizationId),
          eq(priceHistory.ncmCode, ncmCode)
        ))
        .orderBy(desc(priceHistory.recordedAt))
        .limit(1);
      
      if (result) {
        return { price: result.unitPrice, companyId: result.companyId, companyName: result.companyName || undefined };
      }
    }

    const [result] = await db.select({
      unitPrice: priceHistory.unitPrice,
      companyId: priceHistory.companyId,
      companyName: companies.name,
    })
      .from(priceHistory)
      .leftJoin(companies, eq(priceHistory.companyId, companies.id))
      .where(and(
        eq(priceHistory.organizationId, organizationId),
        sql`LOWER(${priceHistory.itemName}) LIKE LOWER(${'%' + itemName + '%'})`
      ))
      .orderBy(desc(priceHistory.recordedAt))
      .limit(1);

    if (result) {
      return { price: result.unitPrice, companyId: result.companyId, companyName: result.companyName || undefined };
    }

    return null;
  }

  async validateSupplier(companyId: string): Promise<{ valid: boolean; reason?: string; company?: any }> {
    const [company] = await db.select().from(companies).where(eq(companies.id, companyId));
    
    if (!company) {
      return { valid: false, reason: 'Fornecedor não encontrado no sistema' };
    }

    if (company.status === 'inactive' || company.status === 'blocked') {
      return { valid: false, reason: `Fornecedor ${company.status === 'inactive' ? 'inativo' : 'bloqueado'}`, company };
    }

    if ((company as any).qualificationStatus === 'Reprovado') {
      return { valid: false, reason: 'Fornecedor reprovado na qualificação', company };
    }

    return { valid: true, company };
  }

  // ============ BUSINESS UNITS HIERARCHY (RF-82 to RF-88) ============
  async getBusinessUnit(id: string): Promise<BusinessUnit | undefined> {
    const [unit] = await db.select().from(businessUnits).where(eq(businessUnits.id, id));
    return unit || undefined;
  }

  async listBusinessUnits(organizationId: string, parentId?: string | null): Promise<BusinessUnit[]> {
    const conditions = [eq(businessUnits.organizationId, organizationId)];
    if (parentId !== undefined) {
      if (parentId === null) {
        conditions.push(sql`${businessUnits.parentId} IS NULL`);
      } else {
        conditions.push(eq(businessUnits.parentId, parentId));
      }
    }
    return db.select().from(businessUnits).where(and(...conditions)).orderBy(asc(businessUnits.level), asc(businessUnits.name));
  }

  async getBusinessUnitHierarchy(organizationId: string): Promise<BusinessUnit[]> {
    return db.select().from(businessUnits)
      .where(eq(businessUnits.organizationId, organizationId))
      .orderBy(asc(businessUnits.path), asc(businessUnits.level), asc(businessUnits.name));
  }

  async getBusinessUnitChildren(unitId: string): Promise<BusinessUnit[]> {
    return db.select().from(businessUnits)
      .where(eq(businessUnits.parentId, unitId))
      .orderBy(asc(businessUnits.name));
  }

  async getBusinessUnitDescendants(unitId: string): Promise<BusinessUnit[]> {
    const unit = await this.getBusinessUnit(unitId);
    if (!unit) return [];
    
    const pathPrefix = unit.path || `/${unit.id}`;
    return db.select().from(businessUnits)
      .where(and(
        eq(businessUnits.organizationId, unit.organizationId),
        sql`${businessUnits.path} LIKE ${pathPrefix + '/%'}`
      ))
      .orderBy(asc(businessUnits.level), asc(businessUnits.name));
  }

  async getBusinessUnitAncestors(unitId: string): Promise<BusinessUnit[]> {
    const unit = await this.getBusinessUnit(unitId);
    if (!unit || !unit.path) return [];
    
    const pathParts = unit.path.split('/').filter(Boolean);
    if (pathParts.length === 0) return [];
    
    const ancestorIds = pathParts.slice(0, -1);
    if (ancestorIds.length === 0) return [];
    
    return db.select().from(businessUnits)
      .where(sql`${businessUnits.id} IN (${sql.join(ancestorIds.map(id => sql`${id}`), sql`, `)})`)
      .orderBy(asc(businessUnits.level));
  }

  async createBusinessUnit(unit: InsertBusinessUnit): Promise<BusinessUnit> {
    const [created] = await db.insert(businessUnits).values(unit).returning();
    await this.updateBusinessUnitPath(created.id);
    const [updated] = await db.select().from(businessUnits).where(eq(businessUnits.id, created.id));
    return updated;
  }

  async updateBusinessUnit(id: string, updates: Partial<InsertBusinessUnit>): Promise<BusinessUnit | undefined> {
    const [updated] = await db.update(businessUnits)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(businessUnits.id, id))
      .returning();
    
    if (updated && updates.parentId !== undefined) {
      await this.updateBusinessUnitPath(id);
      const descendants = await this.getBusinessUnitDescendants(id);
      for (const descendant of descendants) {
        await this.updateBusinessUnitPath(descendant.id);
      }
      const [refreshed] = await db.select().from(businessUnits).where(eq(businessUnits.id, id));
      return refreshed;
    }
    
    return updated || undefined;
  }

  async deleteBusinessUnit(id: string): Promise<boolean> {
    const children = await this.getBusinessUnitChildren(id);
    if (children.length > 0) {
      for (const child of children) {
        await db.update(businessUnits)
          .set({ parentId: null, updatedAt: new Date() })
          .where(eq(businessUnits.id, child.id));
        await this.updateBusinessUnitPath(child.id);
      }
    }
    
    await db.delete(userBusinessUnits).where(eq(userBusinessUnits.businessUnitId, id));
    await db.delete(unitApprovalPolicies).where(eq(unitApprovalPolicies.businessUnitId, id));
    
    const result = await db.delete(businessUnits).where(eq(businessUnits.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  async updateBusinessUnitPath(id: string): Promise<void> {
    const unit = await this.getBusinessUnit(id);
    if (!unit) return;
    
    let path = '';
    if (unit.parentId) {
      const parent = await this.getBusinessUnit(unit.parentId);
      if (parent) {
        path = `${parent.path || '/' + parent.id}/${unit.id}`;
      } else {
        path = `/${unit.id}`;
      }
    } else {
      path = `/${unit.id}`;
    }
    
    const level = path.split('/').filter(Boolean).length - 1;
    
    await db.update(businessUnits)
      .set({ path, level, updatedAt: new Date() })
      .where(eq(businessUnits.id, id));
  }

  // ============ UNIT APPROVAL POLICIES (RF-84) ============
  async getUnitApprovalPolicy(id: string): Promise<UnitApprovalPolicy | undefined> {
    const [policy] = await db.select().from(unitApprovalPolicies).where(eq(unitApprovalPolicies.id, id));
    return policy || undefined;
  }

  async listUnitApprovalPolicies(businessUnitId: string): Promise<UnitApprovalPolicy[]> {
    return db.select().from(unitApprovalPolicies)
      .where(eq(unitApprovalPolicies.businessUnitId, businessUnitId))
      .orderBy(desc(unitApprovalPolicies.priority), asc(unitApprovalPolicies.minAmount));
  }

  async getApplicableApprovalPolicy(businessUnitId: string, amount: number): Promise<UnitApprovalPolicy | null> {
    const policies = await db.select().from(unitApprovalPolicies)
      .where(and(
        eq(unitApprovalPolicies.businessUnitId, businessUnitId),
        eq(unitApprovalPolicies.isActive, true),
        sql`CAST(${unitApprovalPolicies.minAmount} AS DECIMAL) <= ${amount}`,
        sql`(${unitApprovalPolicies.maxAmount} IS NULL OR CAST(${unitApprovalPolicies.maxAmount} AS DECIMAL) >= ${amount})`
      ))
      .orderBy(desc(unitApprovalPolicies.priority))
      .limit(1);
    
    if (policies.length > 0) {
      return policies[0];
    }
    
    const unit = await this.getBusinessUnit(businessUnitId);
    if (unit?.inheritParentApprovalPolicy && unit.parentId) {
      return this.getApplicableApprovalPolicy(unit.parentId, amount);
    }
    
    return null;
  }

  async createUnitApprovalPolicy(policy: InsertUnitApprovalPolicy): Promise<UnitApprovalPolicy> {
    const [created] = await db.insert(unitApprovalPolicies).values(policy).returning();
    return created;
  }

  async updateUnitApprovalPolicy(id: string, updates: Partial<InsertUnitApprovalPolicy>): Promise<UnitApprovalPolicy | undefined> {
    const [updated] = await db.update(unitApprovalPolicies)
      .set(updates)
      .where(eq(unitApprovalPolicies.id, id))
      .returning();
    return updated || undefined;
  }

  async deleteUnitApprovalPolicy(id: string): Promise<boolean> {
    const result = await db.delete(unitApprovalPolicies).where(eq(unitApprovalPolicies.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  // ============ REQUEST TRANSFERS (RF-87) ============
  async getRequestTransfer(id: string): Promise<RequestTransfer | undefined> {
    const [transfer] = await db.select().from(requestTransfers).where(eq(requestTransfers.id, id));
    return transfer || undefined;
  }

  async listRequestTransfers(organizationId: string, filters?: { status?: string; fromUnitId?: string; toUnitId?: string; unitId?: string }): Promise<RequestTransfer[]> {
    const fromUnits = await this.listBusinessUnits(organizationId);
    const unitIds = fromUnits.map(u => u.id);
    
    if (unitIds.length === 0) return [];
    
    let conditions: any[] = [
      sql`(${requestTransfers.fromUnitId} IN (${sql.join(unitIds.map(id => sql`${id}`), sql`, `)}) OR ${requestTransfers.toUnitId} IN (${sql.join(unitIds.map(id => sql`${id}`), sql`, `)}))`
    ];
    
    if (filters?.status) {
      conditions.push(eq(requestTransfers.status, filters.status));
    }
    if (filters?.unitId) {
      conditions.push(
        sql`(${requestTransfers.fromUnitId} = ${filters.unitId} OR ${requestTransfers.toUnitId} = ${filters.unitId})`
      );
    }
    if (filters?.fromUnitId) {
      conditions.push(eq(requestTransfers.fromUnitId, filters.fromUnitId));
    }
    if (filters?.toUnitId) {
      conditions.push(eq(requestTransfers.toUnitId, filters.toUnitId));
    }
    
    return db.select().from(requestTransfers)
      .where(and(...conditions))
      .orderBy(desc(requestTransfers.createdAt));
  }

  async createRequestTransfer(transfer: InsertRequestTransfer): Promise<RequestTransfer> {
    const [created] = await db.insert(requestTransfers).values(transfer).returning();
    return created;
  }

  async updateRequestTransfer(id: string, updates: Partial<InsertRequestTransfer>): Promise<RequestTransfer | undefined> {
    const [updated] = await db.update(requestTransfers)
      .set(updates)
      .where(eq(requestTransfers.id, id))
      .returning();
    return updated || undefined;
  }

  async approveRequestTransfer(id: string, approvedById: string): Promise<RequestTransfer | undefined> {
    const [updated] = await db.update(requestTransfers)
      .set({ 
        status: 'approved', 
        approvedById, 
        approvedAt: new Date() 
      })
      .where(eq(requestTransfers.id, id))
      .returning();
    return updated || undefined;
  }

  async rejectRequestTransfer(id: string, approvedById: string, reason?: string): Promise<RequestTransfer | undefined> {
    const [updated] = await db.update(requestTransfers)
      .set({ 
        status: 'rejected', 
        approvedById, 
        approvedAt: new Date(),
        notes: reason || null
      })
      .where(eq(requestTransfers.id, id))
      .returning();
    return updated || undefined;
  }

  // ============ USER BUSINESS UNIT ASSIGNMENTS ============
  async getUserBusinessUnits(userId: string): Promise<UserBusinessUnit[]> {
    return db.select().from(userBusinessUnits)
      .where(eq(userBusinessUnits.userId, userId))
      .orderBy(desc(userBusinessUnits.isPrimary), asc(userBusinessUnits.createdAt));
  }

  async getUserPrimaryUnit(userId: string): Promise<UserBusinessUnit | undefined> {
    const [assignment] = await db.select().from(userBusinessUnits)
      .where(and(
        eq(userBusinessUnits.userId, userId),
        eq(userBusinessUnits.isPrimary, true)
      ));
    return assignment || undefined;
  }

  async getBusinessUnitUsers(businessUnitId: string): Promise<UserBusinessUnit[]> {
    return db.select().from(userBusinessUnits)
      .where(eq(userBusinessUnits.businessUnitId, businessUnitId))
      .orderBy(asc(userBusinessUnits.role), asc(userBusinessUnits.createdAt));
  }

  async createUserBusinessUnit(assignment: InsertUserBusinessUnit): Promise<UserBusinessUnit> {
    if (assignment.isPrimary) {
      await db.update(userBusinessUnits)
        .set({ isPrimary: false })
        .where(eq(userBusinessUnits.userId, assignment.userId));
    }
    const [created] = await db.insert(userBusinessUnits).values(assignment).returning();
    return created;
  }

  async updateUserBusinessUnit(id: string, updates: Partial<InsertUserBusinessUnit>): Promise<UserBusinessUnit | undefined> {
    if (updates.isPrimary) {
      const existing = await db.select().from(userBusinessUnits).where(eq(userBusinessUnits.id, id));
      if (existing.length > 0) {
        await db.update(userBusinessUnits)
          .set({ isPrimary: false })
          .where(eq(userBusinessUnits.userId, existing[0].userId));
      }
    }
    const [updated] = await db.update(userBusinessUnits)
      .set(updates)
      .where(eq(userBusinessUnits.id, id))
      .returning();
    return updated || undefined;
  }

  async deleteUserBusinessUnit(id: string): Promise<boolean> {
    const result = await db.delete(userBusinessUnits).where(eq(userBusinessUnits.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  // ============ VISIBILITY CONTROL (RF-85, RF-88) ============
  async getVisibleBusinessUnits(userId: string): Promise<BusinessUnit[]> {
    const userAssignments = await this.getUserBusinessUnits(userId);
    
    if (userAssignments.length === 0) return [];
    
    const canViewAll = userAssignments.some(a => a.canViewAll);
    if (canViewAll && userAssignments.length > 0) {
      const firstAssignment = userAssignments[0];
      const unit = await this.getBusinessUnit(firstAssignment.businessUnitId);
      if (unit) {
        return this.listBusinessUnits(unit.organizationId);
      }
    }
    
    const visibleUnits: BusinessUnit[] = [];
    const visitedIds = new Set<string>();
    
    for (const assignment of userAssignments) {
      const unit = await this.getBusinessUnit(assignment.businessUnitId);
      if (unit && !visitedIds.has(unit.id)) {
        visibleUnits.push(unit);
        visitedIds.add(unit.id);
      }
      
      if (assignment.canViewSubordinates) {
        const descendants = await this.getBusinessUnitDescendants(assignment.businessUnitId);
        for (const desc of descendants) {
          if (!visitedIds.has(desc.id)) {
            visibleUnits.push(desc);
            visitedIds.add(desc.id);
          }
        }
      }
    }
    
    return visibleUnits.sort((a, b) => (a.level ?? 0) - (b.level ?? 0) || a.name.localeCompare(b.name));
  }

  async canUserAccessUnit(userId: string, businessUnitId: string): Promise<boolean> {
    const visibleUnits = await this.getVisibleBusinessUnits(userId);
    return visibleUnits.some(u => u.id === businessUnitId);
  }

  // ============ PRODUCT CATALOG (RF-89 to RF-96) ============
  async listProductCatalog(organizationId: string, filters?: { category?: string; supplierId?: string; search?: string; isActive?: boolean }): Promise<ProductCatalog[]> {
    const conditions: any[] = [eq(productCatalog.organizationId, organizationId)];
    
    if (filters?.category) {
      conditions.push(eq(productCatalog.category, filters.category));
    }
    if (filters?.supplierId) {
      conditions.push(eq(productCatalog.supplierId, filters.supplierId));
    }
    if (filters?.search) {
      conditions.push(
        or(
          ilike(productCatalog.name, `%${filters.search}%`),
          ilike(productCatalog.sku, `%${filters.search}%`),
          ilike(productCatalog.description, `%${filters.search}%`)
        )
      );
    }
    if (filters?.isActive !== undefined) {
      conditions.push(eq(productCatalog.isActive, filters.isActive));
    }
    
    return db.select().from(productCatalog)
      .where(and(...conditions))
      .orderBy(asc(productCatalog.name));
  }

  async listEnrichedCatalog(organizationId: string, filters?: { category?: string; supplierId?: string; search?: string; isActive?: boolean; isExclusive?: boolean; hasContract?: boolean }): Promise<any[]> {
    const conditions: SQL[] = [sql`pc.organization_id = ${organizationId}`];

    if (filters?.category) {
      conditions.push(sql`pc.category = ${filters.category}`);
    }
    if (filters?.supplierId) {
      conditions.push(sql`pc.supplier_id = ${filters.supplierId}`);
    }
    if (filters?.search) {
      const searchPattern = `%${filters.search}%`;
      conditions.push(sql`(pc.name ILIKE ${searchPattern} OR pc.sku ILIKE ${searchPattern} OR pc.description ILIKE ${searchPattern})`);
    }
    if (filters?.isActive !== undefined) {
      conditions.push(sql`pc.is_active = ${filters.isActive}`);
    }
    if (filters?.isExclusive) {
      conditions.push(sql`ac.is_exclusive = true`);
    }
    if (filters?.hasContract) {
      conditions.push(sql`sc.id IS NOT NULL`);
    }

    const whereClause = conditions.reduce((acc, cond, i) => 
      i === 0 ? cond : sql`${acc} AND ${cond}`
    );

    const result = await db.execute(sql`
      SELECT
        pc.id,
        pc.organization_id AS "organizationId",
        pc.sku,
        pc.name,
        pc.description,
        pc.category,
        pc.subcategory,
        pc.ncm_code AS "ncmCode",
        pc.unit,
        pc.base_price AS "basePrice",
        pc.market_price AS "marketPrice",
        pc.currency,
        pc.image_url AS "imageUrl",
        pc.specifications,
        pc.is_active AS "isActive",
        pc.created_at AS "createdAt",
        pc.updated_at AS "updatedAt",
        pc.supplier_id AS "supplierId",
        c.name AS "supplierName",
        np.negotiated_price AS "negotiatedPrice",
        COALESCE(ac.is_exclusive, false) AS "isExclusive",
        CASE WHEN sc.id IS NOT NULL THEN true ELSE false END AS "hasContract",
        sc.id AS "contractId",
        1 AS "minQuantity"
      FROM product_catalog pc
      LEFT JOIN companies c ON pc.supplier_id = c.id
      LEFT JOIN LATERAL (
        SELECT negotiated_price
        FROM negotiated_prices
        WHERE product_id = pc.id
          AND is_active = true
          AND valid_from <= NOW()
          AND (valid_until IS NULL OR valid_until >= NOW())
        ORDER BY negotiated_price ASC
        LIMIT 1
      ) np ON true
      LEFT JOIN LATERAL (
        SELECT is_exclusive
        FROM account_catalogs
        WHERE product_id = pc.id
          AND is_approved = true
        LIMIT 1
      ) ac ON true
      LEFT JOIN LATERAL (
        SELECT id
        FROM supplier_contracts
        WHERE supplier_id = pc.supplier_id
          AND status = 'active'
          AND start_date <= NOW()
          AND (end_date IS NULL OR end_date >= NOW())
        LIMIT 1
      ) sc ON true
      WHERE ${whereClause}
      ORDER BY pc.name ASC
    `);

    return (result.rows as any[]).map(row => ({
      ...row,
      isExclusive: row.isExclusive === true || row.isExclusive === 't',
      hasContract: row.hasContract === true || row.hasContract === 't',
      minQuantity: row.minQuantity ?? 1,
      negotiatedPrice: row.negotiatedPrice ?? null,
      supplierName: row.supplierName ?? null,
      contractId: row.contractId ?? null,
    }));
  }

  async getProductCatalogItem(id: string): Promise<ProductCatalog | undefined> {
    const [item] = await db.select().from(productCatalog).where(eq(productCatalog.id, id));
    return item || undefined;
  }

  async createProductCatalogItem(data: InsertProductCatalog): Promise<ProductCatalog> {
    const [created] = await db.insert(productCatalog).values(data).returning();
    return created;
  }

  async updateProductCatalogItem(id: string, data: Partial<InsertProductCatalog>): Promise<ProductCatalog | undefined> {
    const [updated] = await db.update(productCatalog)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(productCatalog.id, id))
      .returning();
    return updated || undefined;
  }

  async deleteProductCatalogItem(id: string): Promise<boolean> {
    const [updated] = await db.update(productCatalog)
      .set({ isActive: false, updatedAt: new Date() })
      .where(eq(productCatalog.id, id))
      .returning();
    return !!updated;
  }

  // ============ ACCOUNT CATALOGS (RF-89) ============
  async getAccountCatalog(accountId: string): Promise<AccountCatalog[]> {
    return db.select().from(accountCatalogs)
      .where(and(
        eq(accountCatalogs.accountId, accountId),
        eq(accountCatalogs.isApproved, true)
      ))
      .orderBy(desc(accountCatalogs.createdAt));
  }

  async addToAccountCatalog(data: InsertAccountCatalog): Promise<AccountCatalog> {
    const [created] = await db.insert(accountCatalogs).values(data).returning();
    return created;
  }

  async removeFromAccountCatalog(id: string): Promise<boolean> {
    const result = await db.delete(accountCatalogs).where(eq(accountCatalogs.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  async setProductExclusive(accountCatalogId: string, isExclusive: boolean): Promise<AccountCatalog | undefined> {
    const [updated] = await db.update(accountCatalogs)
      .set({ isExclusive })
      .where(eq(accountCatalogs.id, accountCatalogId))
      .returning();
    return updated || undefined;
  }

  // ============ NEGOTIATED PRICES (RF-91) ============
  async listNegotiatedPrices(organizationId: string, filters?: { productId?: string; accountId?: string }): Promise<NegotiatedPrice[]> {
    const conditions: any[] = [eq(negotiatedPrices.organizationId, organizationId)];
    
    if (filters?.productId) {
      conditions.push(eq(negotiatedPrices.productId, filters.productId));
    }
    if (filters?.accountId) {
      conditions.push(eq(negotiatedPrices.accountId, filters.accountId));
    }
    
    return db.select().from(negotiatedPrices)
      .where(and(...conditions))
      .orderBy(desc(negotiatedPrices.createdAt));
  }

  async createNegotiatedPrice(data: InsertNegotiatedPrice): Promise<NegotiatedPrice> {
    const [created] = await db.insert(negotiatedPrices).values(data).returning();
    return created;
  }

  async updateNegotiatedPrice(id: string, data: Partial<InsertNegotiatedPrice>): Promise<NegotiatedPrice | undefined> {
    const [updated] = await db.update(negotiatedPrices)
      .set(data)
      .where(eq(negotiatedPrices.id, id))
      .returning();
    return updated || undefined;
  }

  async deleteNegotiatedPrice(id: string): Promise<boolean> {
    const result = await db.delete(negotiatedPrices).where(eq(negotiatedPrices.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  // ============ PRICE TIERS (RF-92) ============
  async listPriceTiers(productId: string, accountId?: string): Promise<PriceTier[]> {
    const conditions: any[] = [
      eq(priceTiers.productId, productId),
      eq(priceTiers.isActive, true)
    ];
    
    if (accountId) {
      conditions.push(or(
        eq(priceTiers.accountId, accountId),
        sql`${priceTiers.accountId} IS NULL`
      ));
    }
    
    return db.select().from(priceTiers)
      .where(and(...conditions))
      .orderBy(asc(priceTiers.minQuantity));
  }

  async createPriceTier(data: InsertPriceTier): Promise<PriceTier> {
    const [created] = await db.insert(priceTiers).values(data).returning();
    return created;
  }

  async updatePriceTier(id: string, data: Partial<InsertPriceTier>): Promise<PriceTier | undefined> {
    const [updated] = await db.update(priceTiers)
      .set(data)
      .where(eq(priceTiers.id, id))
      .returning();
    return updated || undefined;
  }

  async deletePriceTier(id: string): Promise<boolean> {
    const result = await db.delete(priceTiers).where(eq(priceTiers.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  async calculateTieredPrice(productId: string, quantity: number, accountId?: string): Promise<{ price: number; tierApplied: PriceTier | null }> {
    const product = await this.getProductCatalogItem(productId);
    if (!product) {
      return { price: 0, tierApplied: null };
    }
    
    const tiers = await this.listPriceTiers(productId, accountId);
    
    let applicableTier: PriceTier | null = null;
    for (const tier of tiers) {
      if (quantity >= tier.minQuantity && (tier.maxQuantity === null || quantity <= tier.maxQuantity)) {
        if (accountId && tier.accountId === accountId) {
          applicableTier = tier;
          break;
        }
        if (!tier.accountId && !applicableTier) {
          applicableTier = tier;
        }
      }
    }
    
    if (applicableTier) {
      return { price: parseFloat(applicableTier.tierPrice), tierApplied: applicableTier };
    }
    
    return { price: parseFloat(product.basePrice), tierApplied: null };
  }

  // ============ AUTO DISCOUNTS (RF-93) ============
  async listAutoDiscounts(organizationId: string, filters?: { discountType?: string; isActive?: boolean }): Promise<AutoDiscount[]> {
    const conditions: any[] = [eq(autoDiscounts.organizationId, organizationId)];
    
    if (filters?.discountType) {
      conditions.push(eq(autoDiscounts.discountType, filters.discountType));
    }
    if (filters?.isActive !== undefined) {
      conditions.push(eq(autoDiscounts.isActive, filters.isActive));
    }
    
    return db.select().from(autoDiscounts)
      .where(and(...conditions))
      .orderBy(desc(autoDiscounts.priority), desc(autoDiscounts.createdAt));
  }

  async createAutoDiscount(data: InsertAutoDiscount): Promise<AutoDiscount> {
    const [created] = await db.insert(autoDiscounts).values(data).returning();
    return created;
  }

  async updateAutoDiscount(id: string, data: Partial<InsertAutoDiscount>): Promise<AutoDiscount | undefined> {
    const [updated] = await db.update(autoDiscounts)
      .set(data)
      .where(eq(autoDiscounts.id, id))
      .returning();
    return updated || undefined;
  }

  async deleteAutoDiscount(id: string): Promise<boolean> {
    const result = await db.delete(autoDiscounts).where(eq(autoDiscounts.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  async getApplicableDiscounts(organizationId: string, orderTotal: number, category?: string, accountId?: string): Promise<AutoDiscount[]> {
    const now = new Date();
    const conditions: any[] = [
      eq(autoDiscounts.organizationId, organizationId),
      eq(autoDiscounts.isActive, true),
      lte(autoDiscounts.validFrom, now),
      or(
        sql`${autoDiscounts.validUntil} IS NULL`,
        gte(autoDiscounts.validUntil, now)
      )
    ];
    
    const allDiscounts = await db.select().from(autoDiscounts)
      .where(and(...conditions))
      .orderBy(desc(autoDiscounts.priority));
    
    return allDiscounts.filter(discount => {
      if (discount.minOrderTotal && orderTotal < parseFloat(discount.minOrderTotal)) {
        return false;
      }
      if (category && discount.categoryFilter && discount.categoryFilter !== category) {
        return false;
      }
      if (discount.accountId && discount.accountId !== accountId) {
        return false;
      }
      return true;
    });
  }

  // ============ SUPPLIER CONTRACTS (RF-94) ============
  async listSupplierContracts(organizationId: string, filters?: { status?: string; supplierId?: string }): Promise<SupplierContract[]> {
    const conditions: any[] = [eq(supplierContracts.organizationId, organizationId)];
    
    if (filters?.status) {
      conditions.push(eq(supplierContracts.status, filters.status));
    }
    if (filters?.supplierId) {
      conditions.push(eq(supplierContracts.supplierId, filters.supplierId));
    }
    
    return db.select().from(supplierContracts)
      .where(and(...conditions))
      .orderBy(desc(supplierContracts.endDate));
  }

  async getSupplierContract(id: string): Promise<SupplierContract | undefined> {
    const [contract] = await db.select().from(supplierContracts).where(eq(supplierContracts.id, id));
    return contract || undefined;
  }

  async createSupplierContract(data: InsertSupplierContract): Promise<SupplierContract> {
    const [created] = await db.insert(supplierContracts).values(data).returning();
    return created;
  }

  async updateSupplierContract(id: string, data: Partial<InsertSupplierContract>): Promise<SupplierContract | undefined> {
    const [updated] = await db.update(supplierContracts)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(supplierContracts.id, id))
      .returning();
    return updated || undefined;
  }

  async deleteSupplierContract(id: string): Promise<boolean> {
    await db.delete(contractProducts).where(eq(contractProducts.contractId, id));
    await db.delete(contractAlerts).where(eq(contractAlerts.contractId, id));
    const result = await db.delete(supplierContracts).where(eq(supplierContracts.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  // ============ CONTRACT PRODUCTS ============
  async listContractProducts(contractId: string): Promise<any[]> {
    const rows = await db.select({
      id: contractProducts.id,
      contractId: contractProducts.contractId,
      productId: contractProducts.productId,
      contractPrice: contractProducts.contractPrice,
      maxQuantity: contractProducts.maxQuantity,
      usedQuantity: contractProducts.usedQuantity,
      createdAt: contractProducts.createdAt,
      productName: productCatalog.name,
      productSku: productCatalog.sku,
      productCategory: productCatalog.category,
      productBasePrice: productCatalog.basePrice,
    })
      .from(contractProducts)
      .leftJoin(productCatalog, eq(contractProducts.productId, productCatalog.id))
      .where(eq(contractProducts.contractId, contractId))
      .orderBy(desc(contractProducts.createdAt));

    return rows.map((row) => ({
      id: row.id,
      contractId: row.contractId,
      productId: row.productId,
      contractPrice: row.contractPrice,
      maxQuantity: row.maxQuantity,
      usedQuantity: row.usedQuantity,
      createdAt: row.createdAt,
      product: row.productName ? {
        name: row.productName,
        sku: row.productSku,
        category: row.productCategory,
        basePrice: row.productBasePrice,
      } : null,
    }));
  }

  async addContractProduct(data: InsertContractProduct): Promise<ContractProduct> {
    const [created] = await db.insert(contractProducts).values(data).returning();
    return created;
  }

  async updateContractProduct(id: string, data: Partial<InsertContractProduct>): Promise<ContractProduct | undefined> {
    const [updated] = await db.update(contractProducts)
      .set(data)
      .where(eq(contractProducts.id, id))
      .returning();
    return updated || undefined;
  }

  async removeContractProduct(id: string): Promise<boolean> {
    const result = await db.delete(contractProducts).where(eq(contractProducts.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  // ============ CONTRACT ALERTS (RF-95) ============
  async listContractAlerts(contractId?: string, organizationId?: string): Promise<ContractAlert[]> {
    if (contractId) {
      return db.select().from(contractAlerts)
        .where(eq(contractAlerts.contractId, contractId))
        .orderBy(desc(contractAlerts.createdAt));
    }
    if (organizationId) {
      return db.select({
        id: contractAlerts.id,
        contractId: contractAlerts.contractId,
        alertType: contractAlerts.alertType,
        daysUntilExpiry: contractAlerts.daysUntilExpiry,
        sentAt: contractAlerts.sentAt,
        acknowledgedById: contractAlerts.acknowledgedById,
        acknowledgedAt: contractAlerts.acknowledgedAt,
        createdAt: contractAlerts.createdAt,
      }).from(contractAlerts)
        .innerJoin(supplierContracts, eq(contractAlerts.contractId, supplierContracts.id))
        .where(eq(supplierContracts.organizationId, organizationId))
        .orderBy(desc(contractAlerts.createdAt));
    }
    return db.select().from(contractAlerts)
      .orderBy(desc(contractAlerts.createdAt));
  }

  async createContractAlert(data: InsertContractAlert): Promise<ContractAlert> {
    const [created] = await db.insert(contractAlerts).values(data).returning();
    return created;
  }

  async acknowledgeContractAlert(id: string, userId: string): Promise<ContractAlert | undefined> {
    const [updated] = await db.update(contractAlerts)
      .set({ acknowledgedById: userId, acknowledgedAt: new Date() })
      .where(eq(contractAlerts.id, id))
      .returning();
    return updated || undefined;
  }

  async generateContractAlerts(organizationId: string): Promise<number> {
    const activeContracts = await db.select().from(supplierContracts)
      .where(and(
        eq(supplierContracts.organizationId, organizationId),
        eq(supplierContracts.status, 'active')
      ));

    const now = new Date();
    let generatedCount = 0;
    const thresholds: { days: number; alertType: string }[] = [
      { days: 30, alertType: "expiring_30" },
      { days: 15, alertType: "expiring_15" },
      { days: 7, alertType: "expiring_7" },
    ];

    for (const contract of activeContracts) {
      const endDate = new Date(contract.endDate);
      const daysUntilExpiry = Math.ceil((endDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

      if (daysUntilExpiry < 0) {
        const existingExpired = await db.select().from(contractAlerts)
          .where(and(
            eq(contractAlerts.contractId, contract.id),
            eq(contractAlerts.alertType, "expired")
          ));
        if (existingExpired.length === 0) {
          await db.insert(contractAlerts).values({
            contractId: contract.id,
            alertType: "expired",
            daysUntilExpiry: daysUntilExpiry,
          });
          generatedCount++;
        }
        continue;
      }

      for (const threshold of thresholds) {
        if (daysUntilExpiry <= threshold.days) {
          const existing = await db.select().from(contractAlerts)
            .where(and(
              eq(contractAlerts.contractId, contract.id),
              eq(contractAlerts.alertType, threshold.alertType)
            ));
          if (existing.length === 0) {
            await db.insert(contractAlerts).values({
              contractId: contract.id,
              alertType: threshold.alertType,
              daysUntilExpiry: daysUntilExpiry,
            });
            generatedCount++;
          }
        }
      }
    }

    return generatedCount;
  }

  async getExpiringContracts(organizationId: string, daysAhead: number): Promise<SupplierContract[]> {
    const now = new Date();
    const futureDate = new Date();
    futureDate.setDate(now.getDate() + daysAhead);
    
    return db.select().from(supplierContracts)
      .where(and(
        eq(supplierContracts.organizationId, organizationId),
        eq(supplierContracts.status, 'active'),
        gte(supplierContracts.endDate, now),
        lte(supplierContracts.endDate, futureDate)
      ))
      .orderBy(asc(supplierContracts.endDate));
  }

  // ============ REVERSE AUCTIONS (RF-18) ============
  async createReverseAuction(data: InsertReverseAuction): Promise<ReverseAuction> {
    const [created] = await db.insert(reverseAuctions).values(data).returning();
    return created;
  }

  async getReverseAuction(id: string): Promise<ReverseAuction | undefined> {
    const [auction] = await db.select().from(reverseAuctions).where(eq(reverseAuctions.id, id));
    return auction || undefined;
  }

  async getReverseAuctions(organizationId: string): Promise<ReverseAuction[]> {
    return db.select().from(reverseAuctions)
      .where(eq(reverseAuctions.organizationId, organizationId))
      .orderBy(desc(reverseAuctions.createdAt));
  }

  async getActiveAuctions(): Promise<ReverseAuction[]> {
    return db.select().from(reverseAuctions)
      .where(eq(reverseAuctions.status, 'active'))
      .orderBy(asc(reverseAuctions.endTime));
  }

  async updateReverseAuction(id: string, data: Partial<InsertReverseAuction>): Promise<ReverseAuction | undefined> {
    const [updated] = await db.update(reverseAuctions)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(reverseAuctions.id, id))
      .returning();
    return updated || undefined;
  }

  async createAuctionBid(data: InsertAuctionBid): Promise<AuctionBid> {
    const [created] = await db.insert(auctionBids).values(data).returning();
    return created;
  }

  async getAuctionBids(auctionId: string): Promise<AuctionBid[]> {
    return db.select().from(auctionBids)
      .where(eq(auctionBids.auctionId, auctionId))
      .orderBy(asc(auctionBids.bidAmount));
  }

  async getLowestBid(auctionId: string): Promise<AuctionBid | undefined> {
    const [bid] = await db.select().from(auctionBids)
      .where(eq(auctionBids.auctionId, auctionId))
      .orderBy(asc(auctionBids.bidAmount))
      .limit(1);
    return bid || undefined;
  }

  async getSupplierBids(auctionId: string, supplierId: string): Promise<AuctionBid[]> {
    return db.select().from(auctionBids)
      .where(and(
        eq(auctionBids.auctionId, auctionId),
        eq(auctionBids.supplierId, supplierId)
      ))
      .orderBy(desc(auctionBids.createdAt));
  }

  async addAuctionParticipant(data: InsertAuctionParticipant): Promise<AuctionParticipant> {
    const [created] = await db.insert(auctionParticipants).values(data).returning();
    return created;
  }

  async getAuctionParticipants(auctionId: string): Promise<AuctionParticipant[]> {
    return db.select().from(auctionParticipants)
      .where(eq(auctionParticipants.auctionId, auctionId))
      .orderBy(desc(auctionParticipants.createdAt));
  }

  async updateParticipantStatus(id: string, status: string): Promise<AuctionParticipant | undefined> {
    const [updated] = await db.update(auctionParticipants)
      .set({ status, respondedAt: new Date() })
      .where(eq(auctionParticipants.id, id))
      .returning();
    return updated || undefined;
  }

  // ============ ONBOARDING (RF-112 to RF-118) ============

  async getOnboardingProgress(userId: string): Promise<OnboardingProgress | undefined> {
    const [result] = await db.select().from(onboardingProgress)
      .where(eq(onboardingProgress.userId, userId));
    return result || undefined;
  }

  async upsertOnboardingProgress(userId: string, organizationId: string, data: Partial<InsertOnboardingProgress>): Promise<OnboardingProgress> {
    const existing = await this.getOnboardingProgress(userId);
    if (existing) {
      const [updated] = await db.update(onboardingProgress)
        .set({ ...data, updatedAt: new Date() })
        .where(eq(onboardingProgress.userId, userId))
        .returning();
      return updated;
    }
    const [created] = await db.insert(onboardingProgress)
      .values({ userId, organizationId, ...data } as any)
      .returning();
    return created;
  }

  // ============ HELP CENTER (RF-116 to RF-118) ============

  async listHelpTopics(filters?: { type?: string; category?: string; role?: string; isActive?: boolean; organizationId?: string }): Promise<HelpTopic[]> {
    const conditions: any[] = [];
    if (filters?.isActive !== undefined) {
      conditions.push(eq(helpTopics.isActive, filters.isActive));
    }
    if (filters?.type) {
      conditions.push(eq(helpTopics.type, filters.type));
    }
    if (filters?.category) {
      conditions.push(eq(helpTopics.category, filters.category));
    }
    if (filters?.organizationId) {
      conditions.push(
        or(
          eq(helpTopics.organizationId, filters.organizationId),
          sql`${helpTopics.organizationId} IS NULL`
        )
      );
    }
    if (filters?.role) {
      conditions.push(
        or(
          sql`${helpTopics.roles} IS NULL`,
          sql`${helpTopics.roles} @> ARRAY[${filters.role}]::text[]`
        )
      );
    }
    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;
    return db.select().from(helpTopics)
      .where(whereClause)
      .orderBy(desc(helpTopics.sortOrder));
  }

  async getHelpTopic(id: string): Promise<HelpTopic | undefined> {
    const [result] = await db.select().from(helpTopics)
      .where(eq(helpTopics.id, id));
    return result || undefined;
  }

  async getHelpTopicBySlug(slug: string): Promise<HelpTopic | undefined> {
    const [result] = await db.select().from(helpTopics)
      .where(eq(helpTopics.slug, slug));
    return result || undefined;
  }

  async createHelpTopic(data: InsertHelpTopic): Promise<HelpTopic> {
    const [created] = await db.insert(helpTopics).values(data).returning();
    return created;
  }

  async updateHelpTopic(id: string, data: Partial<InsertHelpTopic>): Promise<HelpTopic | undefined> {
    const [updated] = await db.update(helpTopics)
      .set({ ...data, updatedAt: new Date(), version: sql`version + 1` })
      .where(eq(helpTopics.id, id))
      .returning();
    return updated || undefined;
  }

  async deleteHelpTopic(id: string): Promise<HelpTopic | undefined> {
    const [deleted] = await db.delete(helpTopics)
      .where(eq(helpTopics.id, id))
      .returning();
    return deleted || undefined;
  }

  async getHelpFeedback(topicId: string): Promise<HelpFeedback[]> {
    return db.select().from(helpFeedback)
      .where(eq(helpFeedback.topicId, topicId))
      .orderBy(desc(helpFeedback.createdAt));
  }

  async createHelpFeedback(data: InsertHelpFeedback): Promise<HelpFeedback> {
    const [created] = await db.insert(helpFeedback).values(data).returning();
    return created;
  }

  // ============ PASSWORD RESET TOKENS ============
  async findUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username)).limit(1);
    return user;
  }

  async createPasswordResetToken(token: InsertPasswordResetToken): Promise<PasswordResetToken> {
    const [created] = await db.insert(passwordResetTokens).values(token).returning();
    return created;
  }

  async getPasswordResetToken(tokenStr: string): Promise<PasswordResetToken | undefined> {
    const [token] = await db.select().from(passwordResetTokens).where(eq(passwordResetTokens.token, tokenStr)).limit(1);
    return token;
  }

  async consumePasswordResetToken(tokenStr: string): Promise<void> {
    await db.update(passwordResetTokens).set({ usedAt: new Date() }).where(eq(passwordResetTokens.token, tokenStr));
  }
}

export const storage = new DatabaseStorage();
