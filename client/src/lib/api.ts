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
  list: (organizationId: string, filters?: { status?: string; createdById?: string }) => {
    const params = new URLSearchParams({ organizationId });
    if (filters?.status) params.append("status", filters.status);
    if (filters?.createdById) params.append("createdById", filters.createdById);
    return fetch(`${API_BASE}/requests?${params}`).then(handleResponse);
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
