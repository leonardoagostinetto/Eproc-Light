// API client for Ahlex E-proc platform
const API_BASE = "/api";

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: "Request failed" }));
    throw new Error(error.error || `HTTP ${response.status}`);
  }
  return response.json();
}

// Centralized fetch wrapper that includes credentials for cookie-based auth
function apiFetch(url: string, options: RequestInit = {}): Promise<Response> {
  return fetch(url, {
    ...options,
    credentials: "include",
    headers: {
      ...options.headers,
    },
  });
}

// Helper for JSON POST/PATCH requests with auth
function apiJsonFetch<T>(url: string, method: string, data: any): Promise<T> {
  return apiFetch(url, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  }).then((res) => handleResponse<T>(res));
}

// ============ DEMO LOGIN ============
export const demoApi = {
  getProfiles: () => apiFetch(`${API_BASE}/demo/profiles`).then(handleResponse),
  login: (profileId: string) =>
    apiJsonFetch(`${API_BASE}/demo/login/${profileId}`, "POST", {}),
};

// ============ ORGANIZATIONS ============
export const organizationsApi = {
  list: () => fetch(`${API_BASE}/organizations`).then(handleResponse),
  get: (id: string) => fetch(`${API_BASE}/organizations/${id}`).then(handleResponse),
  create: (data: any) =>
    fetch(`${API_BASE}/organizations`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }).then(handleResponse),
  update: (id: string, data: any) =>
    fetch(`${API_BASE}/organizations/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }).then(handleResponse),
};

// ============ USERS ============
export const usersApi = {
  list: (organizationId: string) =>
    fetch(`${API_BASE}/users?organizationId=${organizationId}`).then(handleResponse),
  get: (id: string) => fetch(`${API_BASE}/users/${id}`).then(handleResponse),
  create: (data: any) =>
    fetch(`${API_BASE}/users`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }).then(handleResponse),
  update: (id: string, data: any) =>
    fetch(`${API_BASE}/users/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }).then(handleResponse),
};

// ============ COMPANIES ============
export const companiesApi = {
  list: (organizationId: string, filters?: { type?: string; category?: string }) => {
    const params = new URLSearchParams({ organizationId });
    if (filters?.type) params.append("type", filters.type);
    if (filters?.category) params.append("category", filters.category);
    return fetch(`${API_BASE}/companies?${params}`).then(handleResponse);
  },
  get: (id: string) => fetch(`${API_BASE}/companies/${id}`).then(handleResponse),
  create: (data: any) =>
    fetch(`${API_BASE}/companies`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }).then(handleResponse),
  update: (id: string, data: any) =>
    fetch(`${API_BASE}/companies/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }).then(handleResponse),
};

// ============ COST CENTERS ============
export const costCentersApi = {
  list: (organizationId: string) =>
    fetch(`${API_BASE}/cost-centers?organizationId=${organizationId}`).then(handleResponse),
  get: (id: string) => fetch(`${API_BASE}/cost-centers/${id}`).then(handleResponse),
  create: (data: any) =>
    fetch(`${API_BASE}/cost-centers`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }).then(handleResponse),
  update: (id: string, data: any) =>
    fetch(`${API_BASE}/cost-centers/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }).then(handleResponse),
};

// ============ REQUESTS/RFPs ============
export const requestsApi = {
  list: (filters?: { status?: string; createdById?: string; businessUnitId?: string }) => {
    const params = new URLSearchParams();
    if (filters?.status) params.append("status", filters.status);
    if (filters?.createdById) params.append("createdById", filters.createdById);
    if (filters?.businessUnitId) params.append("businessUnitId", filters.businessUnitId);
    const qs = params.toString();
    return fetch(`${API_BASE}/requests${qs ? '?' + qs : ''}`).then(handleResponse);
  },
  get: (id: string) => fetch(`${API_BASE}/requests/${id}`).then(handleResponse),
  create: (data: any) =>
    fetch(`${API_BASE}/requests`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }).then(handleResponse),
  update: (id: string, data: any) =>
    fetch(`${API_BASE}/requests/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }).then(handleResponse),
  publish: (id: string) =>
    fetch(`${API_BASE}/requests/${id}/publish`, {
      method: "POST",
    }).then(handleResponse),
  getItems: (requestId: string) =>
    fetch(`${API_BASE}/requests/${requestId}/items`).then(handleResponse),
};

// ============ REQUEST ITEMS ============
export const requestItemsApi = {
  get: (id: number) => fetch(`${API_BASE}/request-items/${id}`).then(handleResponse),
  create: (data: any) =>
    fetch(`${API_BASE}/request-items`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }).then(handleResponse),
  update: (id: number, data: any) =>
    fetch(`${API_BASE}/request-items/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }).then(handleResponse),
  delete: (id: number) =>
    fetch(`${API_BASE}/request-items/${id}`, {
      method: "DELETE",
    }).then(handleResponse),
};

// ============ PROPOSALS ============
export const proposalsApi = {
  list: (params: { requestId?: string; companyId?: string }) => {
    const queryParams = new URLSearchParams();
    if (params.requestId) queryParams.append("requestId", params.requestId);
    if (params.companyId) queryParams.append("companyId", params.companyId);
    return fetch(`${API_BASE}/proposals?${queryParams}`).then(handleResponse);
  },
  get: (id: string) => fetch(`${API_BASE}/proposals/${id}`).then(handleResponse),
  create: (data: any) =>
    fetch(`${API_BASE}/proposals`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }).then(handleResponse),
  update: (id: string, data: any) =>
    fetch(`${API_BASE}/proposals/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }).then(handleResponse),
  submit: (id: string) =>
    fetch(`${API_BASE}/proposals/${id}/submit`, {
      method: "POST",
    }).then(handleResponse),
  evaluate: (id: string, action: string, comment?: string) =>
    fetch(`${API_BASE}/proposals/${id}/evaluate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, comment }),
    }).then(handleResponse),
  getItems: (proposalId: string) =>
    fetch(`${API_BASE}/proposals/${proposalId}/items`).then(handleResponse),
};

// ============ PROPOSAL ITEMS ============
export const proposalItemsApi = {
  get: (id: number) => fetch(`${API_BASE}/proposal-items/${id}`).then(handleResponse),
  create: (data: any) =>
    fetch(`${API_BASE}/proposal-items`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }).then(handleResponse),
  update: (id: number, data: any) =>
    fetch(`${API_BASE}/proposal-items/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }).then(handleResponse),
  delete: (id: number) =>
    fetch(`${API_BASE}/proposal-items/${id}`, {
      method: "DELETE",
    }).then(handleResponse),
};

// ============ EVALUATIONS ============
export const evaluationsApi = {
  list: (requestId: string) =>
    fetch(`${API_BASE}/evaluations?requestId=${requestId}`).then(handleResponse),
  get: (id: string) => fetch(`${API_BASE}/evaluations/${id}`).then(handleResponse),
  getByProposal: (proposalId: string) =>
    fetch(`${API_BASE}/proposals/${proposalId}/evaluation`).then(handleResponse),
  create: (data: any) =>
    fetch(`${API_BASE}/evaluations`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }).then(handleResponse),
};

// ============ AI-ASSISTED RFP ============
export interface AIGeneratedItem {
  name: string;
  description: string;
  category: string;
  ncmCode?: string;
  quantity: number;
  unit: string;
  targetPrice?: number;
  specifications?: Record<string, string>;
}

export interface AIGeneratedRFP {
  title: string;
  description: string;
  items: AIGeneratedItem[];
  suggestedDeadlineDays?: number;
  suggestedDeliveryDays?: number;
}

export const aiApi = {
  generateRfp: (description: string, type: "rfp" | "rfq" | "rfi" = "rfp"): Promise<{ success: boolean; rfp: AIGeneratedRFP; type: string }> =>
    apiJsonFetch(`${API_BASE}/ai/generate-rfp`, "POST", { description, type }),
  saveRfp: (data: {
    rfp: AIGeneratedRFP;
    type?: string;
    costCenterId?: string;
    deadline?: string;
    desiredDeliveryDate?: string;
    deliveryLocation?: string;
  }): Promise<{ success: boolean; request: { id: string; code: string }; items: any[] }> =>
    apiJsonFetch(`${API_BASE}/ai/save-rfp`, "POST", data),
};

// ============ NOTIFICATIONS ============
export interface NotificationData {
  id: string;
  organizationId: string;
  userId: string | null;
  type: string;
  title: string;
  message: string;
  link: string | null;
  metadata: any;
  read: boolean;
  createdAt: string;
}

export const notificationsApi = {
  list: (unreadOnly?: boolean): Promise<NotificationData[]> =>
    apiFetch(`${API_BASE}/notifications${unreadOnly ? "?unreadOnly=true" : ""}`).then((res) => handleResponse<NotificationData[]>(res)),
  getCount: (): Promise<{ count: number }> =>
    apiFetch(`${API_BASE}/notifications/count`).then((res) => handleResponse<{ count: number }>(res)),
  markRead: (id: string): Promise<NotificationData> =>
    apiFetch(`${API_BASE}/notifications/${id}/read`, { method: "PATCH" }).then((res) => handleResponse<NotificationData>(res)),
  markAllRead: (): Promise<{ success: boolean; count: number }> =>
    apiFetch(`${API_BASE}/notifications/read-all`, { method: "POST" }).then((res) => handleResponse<{ success: boolean; count: number }>(res)),
};

// ============ SESSION MANAGEMENT ============
export interface SessionInfo {
  timeoutMinutes: number;
  lastActivityAt: number;
  expiresAt: number;
  remainingMs: number;
  remainingMinutes: number;
  remainingSeconds: number;
  showWarning: boolean;
  warningThresholdMinutes: number;
}

export interface SessionRefreshResponse {
  success: boolean;
  message: string;
  lastActivityAt: number;
  expiresAt: number;
  timeoutMinutes: number;
}

export const sessionApi = {
  getInfo: (): Promise<SessionInfo> =>
    apiFetch(`${API_BASE}/session`).then((res) => handleResponse<SessionInfo>(res)),
  refresh: (): Promise<SessionRefreshResponse> =>
    apiFetch(`${API_BASE}/session/refresh`, { method: "POST" }).then((res) => handleResponse<SessionRefreshResponse>(res)),
  updateSettings: (organizationId: string, sessionTimeoutMinutes: number): Promise<{ success: boolean; sessionTimeoutMinutes: number }> =>
    apiFetch(`${API_BASE}/organizations/${organizationId}/session-settings`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sessionTimeoutMinutes }),
    }).then((res) => handleResponse<{ success: boolean; sessionTimeoutMinutes: number }>(res)),
};

// ============ QUESTIONNAIRE TEMPLATES ============
export interface QuestionOption {
  value: string;
  label: string;
}

export interface QuestionnaireQuestion {
  id: string;
  templateId: string;
  text: string;
  description?: string;
  type: "text" | "multiple_choice" | "yes_no" | "numeric" | "file";
  options?: QuestionOption[];
  weight: number;
  required: boolean;
  orderIndex: number;
  minValue?: number;
  maxValue?: number;
  createdAt: string;
}

export interface QuestionnaireTemplate {
  id: string;
  organizationId: string;
  name: string;
  description?: string;
  category?: string;
  status: string;
  createdById: string;
  createdAt: string;
  updatedAt: string;
  questions?: QuestionnaireQuestion[];
}

export interface QuestionnaireResponse {
  id: string;
  assignmentId: string;
  questionId: string;
  answerText?: string;
  answerNumber?: string;
  answerBoolean?: boolean;
  answerOptionIds?: string[];
  fileReference?: string;
  score?: number;
  reviewerComments?: string;
  createdAt: string;
  updatedAt: string;
}

export interface SupplierQuestionnaireAssignment {
  id: string;
  organizationId: string;
  templateId: string;
  companyId: string;
  assignedById: string;
  dueDate?: string;
  status: "assigned" | "in_progress" | "submitted" | "reviewed";
  totalScore?: string;
  maxPossibleScore?: number;
  reviewedById?: string;
  reviewNotes?: string;
  createdAt: string;
  submittedAt?: string;
  reviewedAt?: string;
  template?: QuestionnaireTemplate;
  responses?: QuestionnaireResponse[];
  company?: any;
}

export const questionnairesApi = {
  // Templates
  listTemplates: (filters?: { status?: string; category?: string }): Promise<QuestionnaireTemplate[]> => {
    const params = new URLSearchParams();
    if (filters?.status) params.append("status", filters.status);
    if (filters?.category) params.append("category", filters.category);
    const queryString = params.toString();
    return apiFetch(`${API_BASE}/questionnaire-templates${queryString ? `?${queryString}` : ""}`).then((res) => handleResponse<QuestionnaireTemplate[]>(res));
  },
  getTemplate: (id: string): Promise<QuestionnaireTemplate> =>
    apiFetch(`${API_BASE}/questionnaire-templates/${id}`).then((res) => handleResponse<QuestionnaireTemplate>(res)),
  createTemplate: (data: { name: string; description?: string; category?: string; status?: string }): Promise<QuestionnaireTemplate> =>
    apiJsonFetch(`${API_BASE}/questionnaire-templates`, "POST", data),
  updateTemplate: (id: string, data: Partial<QuestionnaireTemplate>): Promise<QuestionnaireTemplate> =>
    apiJsonFetch(`${API_BASE}/questionnaire-templates/${id}`, "PUT", data),
  deleteTemplate: (id: string): Promise<{ success: boolean }> =>
    apiFetch(`${API_BASE}/questionnaire-templates/${id}`, { method: "DELETE" }).then((res) => handleResponse<{ success: boolean }>(res)),

  // Questions
  addQuestion: (templateId: string, data: Partial<QuestionnaireQuestion>): Promise<QuestionnaireQuestion> =>
    apiJsonFetch(`${API_BASE}/questionnaire-templates/${templateId}/questions`, "POST", data),
  updateQuestion: (id: string, data: Partial<QuestionnaireQuestion>): Promise<QuestionnaireQuestion> =>
    apiJsonFetch(`${API_BASE}/questionnaire-questions/${id}`, "PUT", data),
  deleteQuestion: (id: string): Promise<{ success: boolean }> =>
    apiFetch(`${API_BASE}/questionnaire-questions/${id}`, { method: "DELETE" }).then((res) => handleResponse<{ success: boolean }>(res)),

  // Assignments
  listAssignments: (filters?: { companyId?: string; templateId?: string; status?: string }): Promise<SupplierQuestionnaireAssignment[]> => {
    const params = new URLSearchParams();
    if (filters?.companyId) params.append("companyId", filters.companyId);
    if (filters?.templateId) params.append("templateId", filters.templateId);
    if (filters?.status) params.append("status", filters.status);
    const queryString = params.toString();
    return apiFetch(`${API_BASE}/questionnaire-assignments${queryString ? `?${queryString}` : ""}`).then((res) => handleResponse<SupplierQuestionnaireAssignment[]>(res));
  },
  getAssignment: (id: string): Promise<SupplierQuestionnaireAssignment> =>
    apiFetch(`${API_BASE}/questionnaire-assignments/${id}`).then((res) => handleResponse<SupplierQuestionnaireAssignment>(res)),
  createAssignment: (data: { templateId: string; companyId: string; dueDate?: string }): Promise<SupplierQuestionnaireAssignment> =>
    apiJsonFetch(`${API_BASE}/questionnaire-assignments`, "POST", data),

  // Responses
  submitResponses: (assignmentId: string, responses: Array<{
    questionId: string;
    answerText?: string;
    answerNumber?: string;
    answerBoolean?: boolean;
    answerOptionIds?: string[];
    fileReference?: string;
  }>): Promise<QuestionnaireResponse[]> =>
    apiJsonFetch(`${API_BASE}/questionnaire-assignments/${assignmentId}/responses`, "POST", { responses }),
  submitAssignment: (assignmentId: string): Promise<SupplierQuestionnaireAssignment> =>
    apiFetch(`${API_BASE}/questionnaire-assignments/${assignmentId}/submit`, { method: "POST" }).then((res) => handleResponse<SupplierQuestionnaireAssignment>(res)),
  reviewAssignment: (assignmentId: string, data: {
    scores: Array<{ responseId: string; questionId: string; score: number; comments?: string }>;
    reviewNotes?: string;
  }): Promise<SupplierQuestionnaireAssignment> =>
    apiJsonFetch(`${API_BASE}/questionnaire-assignments/${assignmentId}/review`, "POST", data),
  
  // RF-09: Deadline reminders
  checkDeadlineReminders: (): Promise<{ remindersSent: number; pendingCount: number }> =>
    apiFetch(`${API_BASE}/questionnaire-deadline-reminders`, { method: "POST" }).then((res) => 
      handleResponse<{ remindersSent: number; pendingCount: number }>(res)
    ),
};

// ============ APPROVAL WORKFLOWS (RF-11) ============
export interface ApprovalWorkflow {
  id: string;
  organizationId: string;
  name: string;
  description: string | null;
  isActive: boolean;
  isDefault: boolean;
  createdAt: string;
  steps?: ApprovalWorkflowStep[];
  rules?: ApprovalWorkflowRule[];
}

export interface ApprovalWorkflowStep {
  id: string;
  workflowId: string;
  stepOrder: number;
  name: string;
  approverType: "user" | "role" | "cost_center_manager";
  approverRole: string | null;
  approverUserId: string | null;
  timeoutHours: number | null;
  allowDelegation: boolean;
  requireComment: boolean;
}

export interface ApprovalWorkflowRule {
  id: string;
  workflowId: string;
  field: string;
  operator: string;
  value: string;
}

export interface ApprovalInstance {
  id: string;
  organizationId: string;
  workflowId: string;
  requestId: string;
  status: "pending" | "approved" | "rejected";
  currentStepOrder: number;
  submittedById: string;
  submittedAt: string;
  completedAt: string | null;
  workflow?: ApprovalWorkflow;
  steps?: ApprovalWorkflowStep[];
  actions?: ApprovalAction[];
  request?: any;
  submittedBy?: any;
  currentStep?: ApprovalWorkflowStep;
}

export interface ApprovalAction {
  id: string;
  instanceId: string;
  stepId: string;
  userId: string;
  action: "approved" | "rejected" | "delegated";
  comment: string | null;
  delegatedToId: string | null;
  createdAt: string;
  user?: any;
  step?: ApprovalWorkflowStep;
}

export const approvalWorkflowsApi = {
  // Workflows
  list: (filters?: { isActive?: boolean }): Promise<ApprovalWorkflow[]> => {
    const params = new URLSearchParams();
    if (filters?.isActive !== undefined) params.append("isActive", String(filters.isActive));
    const queryString = params.toString();
    return apiFetch(`${API_BASE}/approval-workflows${queryString ? `?${queryString}` : ""}`).then((res) => 
      handleResponse<ApprovalWorkflow[]>(res)
    );
  },
  get: (id: string): Promise<ApprovalWorkflow> =>
    apiFetch(`${API_BASE}/approval-workflows/${id}`).then((res) => handleResponse<ApprovalWorkflow>(res)),
  create: (data: { name: string; description?: string; isActive?: boolean; isDefault?: boolean }): Promise<ApprovalWorkflow> =>
    apiJsonFetch(`${API_BASE}/approval-workflows`, "POST", data),
  update: (id: string, data: Partial<{ name: string; description: string; isActive: boolean; isDefault: boolean }>): Promise<ApprovalWorkflow> =>
    apiJsonFetch(`${API_BASE}/approval-workflows/${id}`, "PATCH", data),
  delete: (id: string): Promise<{ success: boolean }> =>
    apiFetch(`${API_BASE}/approval-workflows/${id}`, { method: "DELETE" }).then((res) => handleResponse<{ success: boolean }>(res)),

  // Steps
  addStep: (workflowId: string, data: {
    stepOrder: number;
    name: string;
    approverType: "user" | "role" | "cost_center_manager";
    approverRole?: string;
    approverUserId?: string;
    timeoutHours?: number;
    allowDelegation?: boolean;
    requireComment?: boolean;
  }): Promise<ApprovalWorkflowStep> =>
    apiJsonFetch(`${API_BASE}/approval-workflows/${workflowId}/steps`, "POST", data),
  updateStep: (stepId: string, data: Partial<ApprovalWorkflowStep>): Promise<ApprovalWorkflowStep> =>
    apiJsonFetch(`${API_BASE}/approval-workflow-steps/${stepId}`, "PATCH", data),
  deleteStep: (stepId: string): Promise<{ success: boolean }> =>
    apiFetch(`${API_BASE}/approval-workflow-steps/${stepId}`, { method: "DELETE" }).then((res) => handleResponse<{ success: boolean }>(res)),

  // Rules
  addRule: (workflowId: string, data: { field: string; operator: string; value: string }): Promise<ApprovalWorkflowRule> =>
    apiJsonFetch(`${API_BASE}/approval-workflows/${workflowId}/rules`, "POST", data),
  deleteRule: (ruleId: string): Promise<{ success: boolean }> =>
    apiFetch(`${API_BASE}/approval-workflow-rules/${ruleId}`, { method: "DELETE" }).then((res) => handleResponse<{ success: boolean }>(res)),
};

export const approvalsApi = {
  // Submit request for approval
  submit: (data: { requestId: string; workflowId?: string }): Promise<ApprovalInstance> =>
    apiJsonFetch(`${API_BASE}/approval-instances`, "POST", data),
  
  // Get approval instance details
  get: (instanceId: string): Promise<ApprovalInstance> =>
    apiFetch(`${API_BASE}/approval-instances/${instanceId}`).then((res) => handleResponse<ApprovalInstance>(res)),
  
  // List pending approvals for current user
  listPending: (): Promise<ApprovalInstance[]> =>
    apiFetch(`${API_BASE}/approvals/pending`).then((res) => handleResponse<ApprovalInstance[]>(res)),
  
  // Perform approval action
  action: (instanceId: string, data: { action: "approved" | "rejected" | "delegated"; comment?: string; delegatedToId?: string }): Promise<{ success: boolean; action: string }> =>
    apiJsonFetch(`${API_BASE}/approval-instances/${instanceId}/action`, "POST", data),
  
  // Get approval instance for a request
  getForRequest: (requestId: string): Promise<ApprovalInstance | null> =>
    apiFetch(`${API_BASE}/requests/${requestId}/approval`).then((res) => handleResponse<ApprovalInstance | null>(res)),
};

// ============ EVALUATION CRITERIA TEMPLATES (RF-21) ============
export interface EvaluationCriterion {
  id?: string;
  templateId?: string;
  name: string;
  description?: string;
  category: "price" | "quality" | "delivery" | "technical" | "custom";
  weight: number;
  minScore: number;
  maxScore: number;
  isRequired: boolean;
  sortOrder?: number;
}

export interface EvaluationCriteriaTemplate {
  id: string;
  organizationId: string;
  name: string;
  description?: string;
  evaluationMethod: "lowest_price" | "best_value" | "technical_only";
  isDefault: boolean;
  isActive: boolean;
  criteria?: EvaluationCriterion[];
  createdAt: string;
  updatedAt: string;
}

export const evaluationTemplatesApi = {
  list: (): Promise<EvaluationCriteriaTemplate[]> =>
    apiFetch(`${API_BASE}/evaluation-templates`).then((res) => handleResponse<EvaluationCriteriaTemplate[]>(res)),
  
  get: (id: string): Promise<EvaluationCriteriaTemplate> =>
    apiFetch(`${API_BASE}/evaluation-templates/${id}`).then((res) => handleResponse<EvaluationCriteriaTemplate>(res)),
  
  getDefault: (): Promise<EvaluationCriteriaTemplate | null> =>
    apiFetch(`${API_BASE}/evaluation-templates/default`).then((res) => handleResponse<EvaluationCriteriaTemplate | null>(res)),
  
  create: (data: Partial<EvaluationCriteriaTemplate>): Promise<EvaluationCriteriaTemplate> =>
    apiJsonFetch(`${API_BASE}/evaluation-templates`, "POST", data),
  
  update: (id: string, data: Partial<EvaluationCriteriaTemplate>): Promise<EvaluationCriteriaTemplate> =>
    apiJsonFetch(`${API_BASE}/evaluation-templates/${id}`, "PATCH", data),
  
  delete: (id: string): Promise<void> =>
    apiFetch(`${API_BASE}/evaluation-templates/${id}`, { method: "DELETE" }).then(() => {}),
  
  // Request evaluation config
  getRequestConfig: (requestId: string): Promise<any> =>
    apiFetch(`${API_BASE}/requests/${requestId}/evaluation-config`).then((res) => handleResponse<any>(res)),
  
  setRequestConfig: (requestId: string, data: { templateId?: string; customCriteria?: any }): Promise<any> =>
    apiJsonFetch(`${API_BASE}/requests/${requestId}/evaluation-config`, "POST", data),
};

// ============ PRICE HISTORY BENCHMARK (RF-34) ============
export interface BenchmarkResponse {
  avgHistoricalPrice: number | null;
  minHistoricalPrice: number | null;
  maxHistoricalPrice: number | null;
  sampleCount: number;
  hasData: boolean;
}

export const priceHistoryApi = {
  getBenchmark: (params: { ncmCode?: string; itemName?: string }): Promise<BenchmarkResponse> => {
    const queryParams = new URLSearchParams();
    if (params.ncmCode) queryParams.append("ncmCode", params.ncmCode);
    if (params.itemName) queryParams.append("itemName", params.itemName);
    return apiFetch(`${API_BASE}/price-history/benchmark?${queryParams}`).then((res) => handleResponse<BenchmarkResponse>(res));
  },
};

// ============ CHAT (RF-36 to RF-40) ============
export interface ChatChannel {
  id: number;
  requestId: string;
  organizationId: string;
  type: "internal" | "external" | "supplier_specific";
  name: string;
  description?: string;
  supplierId?: string;
  status?: string;
  createdAt: string;
  createdById?: string;
  unreadCount?: number;
  participantCount?: number;
  userRole?: string;
}

export interface ChatParticipant {
  id: number;
  channelId: number;
  userId?: string;
  companyId?: string;
  role: "admin" | "moderator" | "participant" | "view_only";
  department?: string;
  canPost: boolean;
  canMention: boolean;
  lastReadAt?: string;
  joinedAt: string;
  leftAt?: string;
  invitedById?: string;
}

export interface ChatMessage {
  id: number;
  channelId: number;
  senderId?: string;
  senderCompanyId?: string;
  content: string;
  messageType: "text" | "file" | "system";
  replyToId?: number;
  mentions?: string[];
  attachmentUrl?: string;
  attachmentName?: string;
  isEdited: boolean;
  editedAt?: string;
  isDeleted: boolean;
  deletedAt?: string;
  createdAt: string;
}

export interface CreateChannelData {
  type: "internal" | "external" | "supplier_specific";
  name: string;
  description?: string;
  supplierId?: string;
}

export interface SendMessageData {
  content: string;
  messageType?: "text" | "file" | "system";
  replyToId?: number;
  mentions?: string[];
  attachmentUrl?: string;
  attachmentName?: string;
}

export interface AddParticipantData {
  userId?: string;
  companyId?: string;
  role: "admin" | "moderator" | "participant" | "view_only";
  department?: string;
}

export interface UpdateParticipantData {
  role?: "admin" | "moderator" | "participant" | "view_only";
  canPost?: boolean;
  canMention?: boolean;
}

// ============ BUDGETS (RF-66 to RF-73) ============
export interface BudgetCalculation {
  currentAvailable: number;
  afterRequest: number;
  utilizationPercent: number;
  exceedsBudget: boolean;
  warningLevel: 'none' | 'warning' | 'critical';
}

export interface Budget {
  id: string;
  organizationId: string;
  costCenterId: string | null;
  department: string | null;
  year: number;
  month: number | null;
  totalAmount: string;
  committedAmount: string;
  spentAmount: string;
  currency: string;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface BudgetSettings {
  id: string;
  organizationId: string;
  blockOnBudgetExceeded: boolean;
  warningThresholdPercent: number;
  criticalThresholdPercent: number;
  requireApprovalOnExceed: boolean;
  allowOverBudgetWithApproval: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface BudgetSummary {
  total: number;
  committed: number;
  spent: number;
  available: number;
  utilizationPercent: number;
}

export interface BudgetByCostCenter {
  costCenterId: string;
  costCenterName: string;
  costCenterCode: string;
  total: number;
  committed: number;
  spent: number;
  available: number;
  utilizationPercent: number;
}

export interface MonthlyBudgetData {
  month: number;
  monthName: string;
  total: number;
  spent: number;
  committed: number;
}

export const budgetsApi = {
  calculate: (costCenterId: string, estimatedValue: number): Promise<BudgetCalculation> =>
    apiJsonFetch(`${API_BASE}/budgets/calculate`, "POST", { costCenterId, estimatedValue }),
  
  list: (filters?: { costCenterId?: string; department?: string; year?: number; month?: number }): Promise<Budget[]> => {
    const params = new URLSearchParams();
    if (filters?.costCenterId) params.append("costCenterId", filters.costCenterId);
    if (filters?.department) params.append("department", filters.department);
    if (filters?.year) params.append("year", String(filters.year));
    if (filters?.month !== undefined) params.append("month", String(filters.month));
    const queryString = params.toString();
    return apiFetch(`${API_BASE}/budgets${queryString ? `?${queryString}` : ""}`).then((res) => handleResponse<Budget[]>(res));
  },
  
  get: (id: string): Promise<Budget> =>
    apiFetch(`${API_BASE}/budgets/${id}`).then((res) => handleResponse<Budget>(res)),
  
  getSettings: (): Promise<BudgetSettings> =>
    apiFetch(`${API_BASE}/budget-settings`).then((res) => handleResponse<BudgetSettings>(res)),
  
  getSummary: (year?: number, costCenterId?: string): Promise<BudgetSummary> => {
    const params = new URLSearchParams();
    if (year) params.append("year", String(year));
    if (costCenterId) params.append("costCenterId", costCenterId);
    const queryString = params.toString();
    return apiFetch(`${API_BASE}/budgets/summary${queryString ? `?${queryString}` : ""}`).then((res) => handleResponse<BudgetSummary>(res));
  },
  
  getByCostCenter: (year?: number): Promise<BudgetByCostCenter[]> => {
    const params = new URLSearchParams();
    if (year) params.append("year", String(year));
    const queryString = params.toString();
    return apiFetch(`${API_BASE}/budgets/by-cost-center${queryString ? `?${queryString}` : ""}`).then((res) => handleResponse<BudgetByCostCenter[]>(res));
  },
  
  getMonthlyEvolution: (year: number): Promise<MonthlyBudgetData[]> =>
    apiFetch(`${API_BASE}/budgets/monthly-evolution?year=${year}`).then((res) => handleResponse<MonthlyBudgetData[]>(res)),
};

// ============ PROJECTS (RF-72) ============
export interface Project {
  id: string;
  organizationId: string;
  code: string;
  name: string;
  description: string | null;
  costCenterId: string | null;
  department: string | null;
  budgetAmount: string;
  spentAmount: string;
  startDate: string | null;
  endDate: string | null;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export const projectsApi = {
  list: (filters?: { costCenterId?: string; status?: string }): Promise<Project[]> => {
    const params = new URLSearchParams();
    if (filters?.costCenterId) params.append("costCenterId", filters.costCenterId);
    if (filters?.status) params.append("status", filters.status);
    const queryString = params.toString();
    return apiFetch(`${API_BASE}/projects${queryString ? `?${queryString}` : ""}`).then((res) => handleResponse<Project[]>(res));
  },
  
  get: (id: string): Promise<Project> =>
    apiFetch(`${API_BASE}/projects/${id}`).then((res) => handleResponse<Project>(res)),
};

// ============ REQUEST TEMPLATES (RF-74 to RF-79) ============
export interface RequestTemplate {
  id: string;
  organizationId: string;
  name: string;
  description?: string;
  category?: string;
  type: string;
  usageCount: number;
  lastUsedAt?: string;
  items: RequestTemplateItem[];
  createdById: string;
  createdAt: string;
  updatedAt: string;
}

export interface RequestTemplateItem {
  id: string;
  templateId: string;
  name: string;
  description?: string;
  category?: string;
  ncmCode?: string;
  quantity: number;
  unit: string;
  targetPrice?: string;
  specifications?: any;
}

export const requestTemplatesApi = {
  list: (filters?: { category?: string }): Promise<RequestTemplate[]> => {
    const params = new URLSearchParams();
    if (filters?.category) params.append("category", filters.category);
    const queryString = params.toString();
    return apiFetch(`${API_BASE}/request-templates${queryString ? `?${queryString}` : ""}`).then((res) => handleResponse<RequestTemplate[]>(res));
  },
  
  get: (id: string): Promise<RequestTemplate> =>
    apiFetch(`${API_BASE}/request-templates/${id}`).then((res) => handleResponse<RequestTemplate>(res)),
  
  create: (data: { name: string; description?: string; category?: string; type?: string; items?: any[] }): Promise<RequestTemplate> =>
    apiJsonFetch(`${API_BASE}/request-templates`, "POST", data),
  
  update: (id: string, data: Partial<RequestTemplate>): Promise<RequestTemplate> =>
    apiJsonFetch(`${API_BASE}/request-templates/${id}`, "PUT", data),
  
  delete: (id: string): Promise<{ success: boolean }> =>
    apiFetch(`${API_BASE}/request-templates/${id}`, { method: "DELETE" }).then((res) => handleResponse<{ success: boolean }>(res)),
  
  use: (id: string): Promise<{ success: boolean; request: { id: string; code: string } }> =>
    apiFetch(`${API_BASE}/request-templates/${id}/use`, { method: "POST" }).then((res) => handleResponse<{ success: boolean; request: { id: string; code: string } }>(res)),
  
  saveFromRequest: (requestId: string, data: { name: string; description?: string; category?: string }): Promise<RequestTemplate> =>
    apiJsonFetch(`${API_BASE}/requests/${requestId}/save-as-template`, "POST", data),
};

// ============ FAVORITE LISTS (RF-74 to RF-79) ============
export interface FavoriteList {
  id: string;
  organizationId: string;
  name: string;
  description?: string;
  isPublic: boolean;
  itemCount: number;
  ownerId: string;
  ownerName?: string;
  isOwner?: boolean;
  permission?: string;
  shares?: FavoriteListShare[];
  items?: FavoriteListItem[];
  createdAt: string;
  updatedAt: string;
}

export interface FavoriteListItem {
  id: string;
  listId: string;
  name: string;
  description?: string;
  category?: string;
  ncmCode?: string;
  quantity: number;
  unit: string;
  targetPrice?: string;
  specifications?: any;
  createdAt: string;
}

export interface FavoriteListShare {
  id: string;
  listId: string;
  userId: string;
  userName?: string;
  userEmail?: string;
  permission: "view" | "edit";
  createdAt: string;
}

export const favoriteListsApi = {
  list: (): Promise<FavoriteList[]> =>
    apiFetch(`${API_BASE}/favorite-lists`).then((res) => handleResponse<FavoriteList[]>(res)),
  
  get: (id: string): Promise<FavoriteList> =>
    apiFetch(`${API_BASE}/favorite-lists/${id}`).then((res) => handleResponse<FavoriteList>(res)),
  
  create: (data: { name: string; description?: string; isPublic?: boolean }): Promise<FavoriteList> =>
    apiJsonFetch(`${API_BASE}/favorite-lists`, "POST", data),
  
  update: (id: string, data: Partial<FavoriteList>): Promise<FavoriteList> =>
    apiJsonFetch(`${API_BASE}/favorite-lists/${id}`, "PUT", data),
  
  delete: (id: string): Promise<{ success: boolean }> =>
    apiFetch(`${API_BASE}/favorite-lists/${id}`, { method: "DELETE" }).then((res) => handleResponse<{ success: boolean }>(res)),
  
  addItem: (listId: string, data: Partial<FavoriteListItem>): Promise<FavoriteListItem> =>
    apiJsonFetch(`${API_BASE}/favorite-lists/${listId}/items`, "POST", data),
  
  updateItem: (listId: string, itemId: string, data: Partial<FavoriteListItem>): Promise<FavoriteListItem> =>
    apiJsonFetch(`${API_BASE}/favorite-lists/${listId}/items/${itemId}`, "PUT", data),
  
  deleteItem: (listId: string, itemId: string): Promise<{ success: boolean }> =>
    apiFetch(`${API_BASE}/favorite-lists/${listId}/items/${itemId}`, { method: "DELETE" }).then((res) => handleResponse<{ success: boolean }>(res)),
  
  share: (listId: string, data: { email: string; permission: "view" | "edit" }): Promise<FavoriteListShare> =>
    apiJsonFetch(`${API_BASE}/favorite-lists/${listId}/share`, "POST", data),
  
  removeShare: (listId: string, shareId: string): Promise<{ success: boolean }> =>
    apiFetch(`${API_BASE}/favorite-lists/${listId}/share/${shareId}`, { method: "DELETE" }).then((res) => handleResponse<{ success: boolean }>(res)),
  
  addToCart: (listId: string): Promise<{ success: boolean; itemsAdded: number }> =>
    apiFetch(`${API_BASE}/favorite-lists/${listId}/add-to-cart`, { method: "POST" }).then((res) => handleResponse<{ success: boolean; itemsAdded: number }>(res)),
};

// ============ IMPORT (RF-76) ============
export interface ImportValidationResult {
  line: number;
  valid: boolean;
  errors?: string[];
  data?: any;
}

export interface ImportResult {
  success: boolean;
  totalLines: number;
  validLines: number;
  invalidLines: number;
  validationResults: ImportValidationResult[];
  importedCount?: number;
}

export const importApi = {
  downloadTemplate: (): Promise<Blob> =>
    apiFetch(`${API_BASE}/import/template`).then((res) => res.blob()),
  downloadExcelTemplate: (): Promise<Blob> =>
    apiFetch(`${API_BASE}/import/template/excel`).then((res) => res.blob()),
  
  validateItems: (file: File, target: { type: "request" | "template" | "favorite_list"; id?: string }): Promise<ImportResult> => {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("targetType", target.type);
    if (target.id) formData.append("targetId", target.id);
    return apiFetch(`${API_BASE}/import/validate`, {
      method: "POST",
      body: formData,
    }).then((res) => handleResponse<ImportResult>(res));
  },
  
  importItems: (file: File, target: { type: "request" | "template" | "favorite_list"; id?: string }): Promise<ImportResult> => {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("targetType", target.type);
    if (target.id) formData.append("targetId", target.id);
    return apiFetch(`${API_BASE}/import/items`, {
      method: "POST",
      body: formData,
    }).then((res) => handleResponse<ImportResult>(res));
  },
};

// ============ REORDER (RF-74, RF-80, RF-81) ============
export interface ReorderAlert {
  priceUpdates?: Array<{ itemName: string; oldPrice: string | null; newPrice: string; percentChange: number }>;
  supplierAlerts?: Array<{ itemName: string; supplierId: string; supplierName: string; reason: string }>;
}

export interface ReorderResult {
  request: { id: string; code: string; title: string; status: string; items: any[] };
  originalRequestId: string;
  alerts: ReorderAlert;
  summary: { itemsCreated: number; priceChanges: number };
}

export const reorderApi = {
  fromRequest: (requestId: string): Promise<ReorderResult> =>
    apiFetch(`${API_BASE}/reorder/from-request/${requestId}`, { method: "POST" }).then((res) => handleResponse<ReorderResult>(res)),
};

export const chatApi = {
  getChannels: (requestId: string): Promise<ChatChannel[]> =>
    apiFetch(`${API_BASE}/requests/${requestId}/chat/channels`).then((res) => handleResponse<ChatChannel[]>(res)),
  
  createChannel: (requestId: string, data: CreateChannelData): Promise<ChatChannel> =>
    apiJsonFetch(`${API_BASE}/requests/${requestId}/chat/channels`, "POST", data),
  
  getChannel: (channelId: number): Promise<ChatChannel & { participants: ChatParticipant[] }> =>
    apiFetch(`${API_BASE}/chat/channels/${channelId}`).then((res) => handleResponse<ChatChannel & { participants: ChatParticipant[] }>(res)),
  
  getMessages: (channelId: number, options?: { limit?: number; before?: number }): Promise<ChatMessage[]> => {
    const params = new URLSearchParams();
    if (options?.limit) params.append("limit", String(options.limit));
    if (options?.before) params.append("before", String(options.before));
    const queryString = params.toString();
    return apiFetch(`${API_BASE}/chat/channels/${channelId}/messages${queryString ? `?${queryString}` : ""}`).then((res) => handleResponse<ChatMessage[]>(res));
  },
  
  sendMessage: (channelId: number, data: SendMessageData): Promise<ChatMessage> =>
    apiJsonFetch(`${API_BASE}/chat/channels/${channelId}/messages`, "POST", data),
  
  editMessage: (messageId: number, content: string): Promise<ChatMessage> =>
    apiJsonFetch(`${API_BASE}/chat/messages/${messageId}`, "PATCH", { content }),
  
  deleteMessage: (messageId: number): Promise<{ success: boolean; message: ChatMessage }> =>
    apiFetch(`${API_BASE}/chat/messages/${messageId}`, { method: "DELETE" }).then((res) => handleResponse<{ success: boolean; message: ChatMessage }>(res)),
  
  getParticipants: (channelId: number): Promise<ChatParticipant[]> =>
    apiFetch(`${API_BASE}/chat/channels/${channelId}/participants`).then((res) => handleResponse<ChatParticipant[]>(res)),
  
  addParticipant: (channelId: number, data: AddParticipantData): Promise<ChatParticipant> =>
    apiJsonFetch(`${API_BASE}/chat/channels/${channelId}/participants`, "POST", data),
  
  updateParticipant: (participantId: number, data: UpdateParticipantData): Promise<ChatParticipant> =>
    apiJsonFetch(`${API_BASE}/chat/participants/${participantId}`, "PATCH", data),
  
  removeParticipant: (participantId: number): Promise<{ success: boolean; participant: ChatParticipant }> =>
    apiFetch(`${API_BASE}/chat/participants/${participantId}`, { method: "DELETE" }).then((res) => handleResponse<{ success: boolean; participant: ChatParticipant }>(res)),
  
  markAsRead: (channelId: number): Promise<{ success: boolean; lastReadAt?: string }> =>
    apiFetch(`${API_BASE}/chat/channels/${channelId}/read`, { method: "POST" }).then((res) => handleResponse<{ success: boolean; lastReadAt?: string }>(res)),
};

// ============ BUSINESS UNITS (RF-82 to RF-88) ============
export interface BusinessUnit {
  id: string;
  organizationId: string;
  parentId: string | null;
  name: string;
  code: string;
  type: "matriz" | "filial" | "departamento" | "projeto";
  address?: string;
  managerId?: string;
  manager?: { id: string; name: string; email: string };
  budgetTotal: string;
  budgetAllocated: string;
  budgetSpent: string;
  settings?: Record<string, any>;
  status: string;
  createdAt: string;
  updatedAt: string;
  children?: BusinessUnit[];
}

export interface BusinessUnitBudgetSummary {
  unitId: string;
  unitName: string;
  total: number;
  allocated: number;
  spent: number;
  available: number;
  utilizationPercent: number;
  childrenBudget?: BusinessUnitBudgetSummary[];
}

export interface UnitApprovalPolicy {
  id: string;
  unitId: string;
  name: string;
  description?: string;
  minAmount?: string;
  maxAmount?: string;
  approverType: "user" | "role" | "manager";
  approverUserId?: string;
  approverRole?: string;
  requireAllApprovers: boolean;
  isActive: boolean;
  createdAt: string;
}

export interface RequestTransfer {
  id: string;
  requestId: string;
  fromUnitId: string;
  toUnitId: string;
  reason: string;
  status: "pending" | "approved" | "rejected";
  requestedById: string;
  reviewedById?: string;
  reviewedAt?: string;
  reviewNotes?: string;
  createdAt: string;
  request?: { id: string; code: string; title: string };
  fromUnit?: { id: string; name: string; code: string };
  toUnit?: { id: string; name: string; code: string };
  requestedBy?: { id: string; name: string };
}

export const businessUnitsApi = {
  list: (filters?: { type?: string }): Promise<BusinessUnit[]> => {
    const params = new URLSearchParams();
    if (filters?.type) params.append("type", filters.type);
    const queryString = params.toString();
    return apiFetch(`${API_BASE}/business-units${queryString ? `?${queryString}` : ""}`).then((res) => handleResponse<BusinessUnit[]>(res));
  },
  
  getHierarchy: (): Promise<BusinessUnit[]> =>
    apiFetch(`${API_BASE}/business-units/hierarchy`).then((res) => handleResponse<BusinessUnit[]>(res)),
  
  get: (id: string): Promise<BusinessUnit> =>
    apiFetch(`${API_BASE}/business-units/${id}`).then((res) => handleResponse<BusinessUnit>(res)),
  
  create: (data: Partial<BusinessUnit>): Promise<BusinessUnit> =>
    apiJsonFetch(`${API_BASE}/business-units`, "POST", data),
  
  update: (id: string, data: Partial<BusinessUnit>): Promise<BusinessUnit> =>
    apiJsonFetch(`${API_BASE}/business-units/${id}`, "PUT", data),
  
  delete: (id: string): Promise<{ success: boolean }> =>
    apiFetch(`${API_BASE}/business-units/${id}`, { method: "DELETE" }).then((res) => handleResponse<{ success: boolean }>(res)),
  
  getChildren: (id: string): Promise<BusinessUnit[]> =>
    apiFetch(`${API_BASE}/business-units/${id}/children`).then((res) => handleResponse<BusinessUnit[]>(res)),
  
  getDescendants: (id: string): Promise<BusinessUnit[]> =>
    apiFetch(`${API_BASE}/business-units/${id}/descendants`).then((res) => handleResponse<BusinessUnit[]>(res)),
  
  getUsers: (id: string): Promise<any[]> =>
    apiFetch(`${API_BASE}/business-units/${id}/users`).then((res) => handleResponse<any[]>(res)),
  
  addUser: (unitId: string, data: { userId: string; role?: string }): Promise<{ success: boolean }> =>
    apiJsonFetch(`${API_BASE}/business-units/${unitId}/users`, "POST", data),
  
  removeUser: (unitId: string, userId: string): Promise<{ success: boolean }> =>
    apiFetch(`${API_BASE}/business-units/${unitId}/users/${userId}`, { method: "DELETE" }).then((res) => handleResponse<{ success: boolean }>(res)),
  
  getDashboard: (id: string): Promise<any> =>
    apiFetch(`${API_BASE}/business-units/${id}/dashboard`).then((res) => handleResponse<any>(res)),
  
  getBudgetSummary: (id: string): Promise<BusinessUnitBudgetSummary> =>
    apiFetch(`${API_BASE}/business-units/${id}/budget-summary`).then((res) => handleResponse<BusinessUnitBudgetSummary>(res)),
  
  getApprovalPolicies: (id: string): Promise<UnitApprovalPolicy[]> =>
    apiFetch(`${API_BASE}/business-units/${id}/approval-policies`).then((res) => handleResponse<UnitApprovalPolicy[]>(res)),
  
  createApprovalPolicy: (unitId: string, data: Partial<UnitApprovalPolicy>): Promise<UnitApprovalPolicy> =>
    apiJsonFetch(`${API_BASE}/business-units/${unitId}/approval-policies`, "POST", data),
  
  updateApprovalPolicy: (unitId: string, policyId: string, data: Partial<UnitApprovalPolicy>): Promise<UnitApprovalPolicy> =>
    apiJsonFetch(`${API_BASE}/business-units/${unitId}/approval-policies/${policyId}`, "PUT", data),
  
  deleteApprovalPolicy: (unitId: string, policyId: string): Promise<{ success: boolean }> =>
    apiFetch(`${API_BASE}/business-units/${unitId}/approval-policies/${policyId}`, { method: "DELETE" }).then((res) => handleResponse<{ success: boolean }>(res)),
};

export const requestTransfersApi = {
  list: (filters?: { unitId?: string; status?: string }): Promise<RequestTransfer[]> => {
    const params = new URLSearchParams();
    if (filters?.unitId) params.append("unitId", filters.unitId);
    if (filters?.status) params.append("status", filters.status);
    const queryString = params.toString();
    return apiFetch(`${API_BASE}/request-transfers${queryString ? `?${queryString}` : ""}`).then((res) => handleResponse<RequestTransfer[]>(res));
  },
  
  create: (data: { requestId: string; toUnitId: string; reason: string; fromUnitId?: string }): Promise<RequestTransfer> =>
    apiJsonFetch(`${API_BASE}/request-transfers`, "POST", data),
  
  approve: (id: string, notes?: string): Promise<RequestTransfer> =>
    apiJsonFetch(`${API_BASE}/request-transfers/${id}/approve`, "POST", { notes }),
  
  reject: (id: string, notes?: string): Promise<RequestTransfer> =>
    apiJsonFetch(`${API_BASE}/request-transfers/${id}/reject`, "POST", { notes }),
};

// ============ CATALOG (RF-89 to RF-96) ============
export interface CatalogProduct {
  id: string;
  organizationId?: string;
  sku: string | null;
  name: string;
  description?: string | null;
  category: string | null;
  subcategory?: string | null;
  supplierId?: string | null;
  supplierName?: string | null;
  imageUrl?: string | null;
  basePrice: string | number;
  negotiatedPrice?: string | number | null;
  marketPrice?: string | number | null;
  unit: string;
  minQuantity?: number;
  isExclusive?: boolean;
  isActive: boolean | null;
  hasContract?: boolean;
  contractId?: string | null;
  ncmCode?: string | null;
  currency?: string;
  specifications?: Record<string, string> | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface PriceTier {
  id: string;
  productId: string;
  organizationId?: string;
  accountId?: string;
  minQuantity: number;
  maxQuantity?: number | null;
  tierPrice: string; // Decimal from database
  discountPercent?: string | null;
  isActive?: boolean;
  createdAt?: string;
}

export interface NegotiatedPrice {
  id: string;
  organizationId: string;
  productId: string;
  accountId?: string | null;
  contractId?: string | null;
  negotiatedPrice: string; // Decimal from database
  discountPercent?: string | null;
  validFrom: string;
  validUntil?: string | null;
  isActive?: boolean;
  createdAt?: string;
}

export interface ApplicableDiscount {
  id: string;
  name: string;
  type: "volume" | "contract" | "automatic" | "promotional";
  value: number;
  valueType: "percentage" | "fixed";
  minOrderTotal?: number;
  description?: string;
}

export interface CatalogFilters {
  search?: string;
  category?: string;
  supplierId?: string;
  isActive?: boolean;
  isExclusive?: boolean;
  hasContract?: boolean;
  page?: number;
  limit?: number;
}

export interface CatalogProductsResponse {
  products: CatalogProduct[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface CalculatePriceResponse {
  productId: string;
  quantity: number;
  basePrice: number;
  tierPrice: number;
  finalPrice: number;
  totalPrice: number;
  appliedTier?: PriceTier;
  savings: number;
}

// ============ CONTRACTS (RF-94, RF-95) ============
export interface Contract {
  id: string;
  organizationId: string;
  contractNumber: string;
  title: string;
  description?: string;
  supplierId: string;
  supplierName?: string;
  startDate: string;
  endDate: string;
  paymentTerms?: string;
  deliveryTerms?: string;
  minimumOrderValue?: string;
  status: "draft" | "active" | "expiring" | "expired" | "cancelled";
  alertDays?: number[];
  blockOnExpiry?: boolean;
  documentUrl?: string;
  signedById?: string;
  signedAt?: string;
  productCount?: number;
  createdAt: string;
  updatedAt: string;
}

export interface ContractAlert {
  id: string;
  contractId: string;
  alertType: "expiring_30" | "expiring_15" | "expiring_7" | "expired";
  daysUntilExpiry: number | null;
  sentAt?: string;
  acknowledgedById?: string;
  acknowledgedAt?: string;
  createdAt: string;
  contract?: Contract;
}

export interface ContractProduct {
  id: string;
  contractId: string;
  productId: string;
  contractPrice: string;
  maxQuantity?: number;
  usedQuantity?: number;
  createdAt: string;
  product?: CatalogProduct;
}

export const contractsApi = {
  list: (filters?: { status?: string; supplierId?: string }): Promise<Contract[]> => {
    const params = new URLSearchParams();
    if (filters?.status) params.append("status", filters.status);
    if (filters?.supplierId) params.append("supplierId", filters.supplierId);
    const queryString = params.toString();
    return apiFetch(`${API_BASE}/contracts${queryString ? `?${queryString}` : ""}`).then((res) =>
      handleResponse<Contract[]>(res)
    );
  },

  get: (id: string): Promise<Contract> =>
    apiFetch(`${API_BASE}/contracts/${id}`).then((res) => handleResponse<Contract>(res)),

  create: (data: Partial<Contract>): Promise<Contract> =>
    apiJsonFetch(`${API_BASE}/contracts`, "POST", data),

  update: (id: string, data: Partial<Contract>): Promise<Contract> =>
    apiJsonFetch(`${API_BASE}/contracts/${id}`, "PUT", data),

  delete: (id: string): Promise<{ success: boolean }> =>
    apiFetch(`${API_BASE}/contracts/${id}`, { method: "DELETE" }).then((res) =>
      handleResponse<{ success: boolean }>(res)
    ),

  getProducts: (contractId: string): Promise<ContractProduct[]> =>
    apiFetch(`${API_BASE}/contracts/${contractId}/products`).then((res) =>
      handleResponse<ContractProduct[]>(res)
    ),

  addProduct: (contractId: string, data: Partial<ContractProduct>): Promise<ContractProduct> =>
    apiJsonFetch(`${API_BASE}/contracts/${contractId}/products`, "POST", data),

  removeProduct: (contractId: string, productId: string): Promise<{ success: boolean }> =>
    apiFetch(`${API_BASE}/contracts/${contractId}/products/${productId}`, { method: "DELETE" }).then((res) =>
      handleResponse<{ success: boolean }>(res)
    ),

  listAlerts: (): Promise<ContractAlert[]> =>
    apiFetch(`${API_BASE}/contracts/alerts`).then((res) => handleResponse<ContractAlert[]>(res)),

  acknowledgeAlert: (contractId: string, alertId: string): Promise<{ success: boolean }> =>
    apiFetch(`${API_BASE}/contracts/${contractId}/alerts/${alertId}/acknowledge`, { method: "POST" }).then((res) =>
      handleResponse<{ success: boolean }>(res)
    ),

  getExpiring: (daysAhead: number): Promise<Contract[]> =>
    apiFetch(`${API_BASE}/contracts/expiring?daysAhead=${daysAhead}`).then((res) =>
      handleResponse<Contract[]>(res)
    ),

  generateAlerts: (): Promise<{ success: boolean; generatedCount: number }> =>
    apiJsonFetch(`${API_BASE}/contracts/generate-alerts`, "POST", {}),
};

export const catalogApi = {
  listProducts: (filters?: CatalogFilters): Promise<CatalogProduct[]> => {
    const params = new URLSearchParams();
    if (filters?.search) params.append("search", filters.search);
    if (filters?.category) params.append("category", filters.category);
    if (filters?.supplierId) params.append("supplierId", filters.supplierId);
    if (filters?.isActive !== undefined) params.append("isActive", String(filters.isActive));
    if (filters?.isExclusive !== undefined) params.append("isExclusive", String(filters.isExclusive));
    if (filters?.hasContract !== undefined) params.append("hasContract", String(filters.hasContract));
    const queryString = params.toString();
    return apiFetch(`${API_BASE}/catalog/products${queryString ? `?${queryString}` : ""}`).then((res) => 
      handleResponse<CatalogProduct[]>(res)
    );
  },
  
  getProduct: (productId: string): Promise<CatalogProduct> =>
    apiFetch(`${API_BASE}/catalog/products/${productId}`).then((res) => handleResponse<CatalogProduct>(res)),
  
  getProductPrices: (productId: string): Promise<NegotiatedPrice[]> =>
    apiFetch(`${API_BASE}/catalog/products/${productId}/prices`).then((res) => handleResponse<NegotiatedPrice[]>(res)),
  
  getProductTiers: (productId: string): Promise<PriceTier[]> =>
    apiFetch(`${API_BASE}/catalog/products/${productId}/tiers`).then((res) => handleResponse<PriceTier[]>(res)),
  
  calculatePrice: (productId: string, quantity: number): Promise<CalculatePriceResponse> =>
    apiFetch(`${API_BASE}/catalog/calculate-price?productId=${productId}&quantity=${quantity}`).then((res) => 
      handleResponse<CalculatePriceResponse>(res)
    ),
  
  getApplicableDiscounts: (orderTotal: number): Promise<ApplicableDiscount[]> =>
    apiFetch(`${API_BASE}/catalog/discounts/applicable?orderTotal=${orderTotal}`).then((res) => 
      handleResponse<ApplicableDiscount[]>(res)
    ),
};

// ============ ATTACHMENTS ============
export const attachmentsApi = {
  getUploadUrl: (requestId: string, data: { fileName: string; fileSize: number; mimeType: string }) =>
    apiFetch(`${API_BASE}/requests/${requestId}/attachments/upload-url`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }).then((res) => handleResponse<{ uploadURL: string; storagePath: string }>(res)),
  save: (requestId: string, data: { fileName: string; fileSize: number; mimeType: string; storagePath: string }) =>
    apiFetch(`${API_BASE}/requests/${requestId}/attachments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }).then((res) => handleResponse<any>(res)),
  list: (requestId: string) =>
    apiFetch(`${API_BASE}/requests/${requestId}/attachments`).then((res) => handleResponse<any[]>(res)),
  remove: (requestId: string, attachmentId: string) =>
    apiFetch(`${API_BASE}/requests/${requestId}/attachments/${attachmentId}`, {
      method: "DELETE",
    }).then((res) => handleResponse<any>(res)),
};
