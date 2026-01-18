// API client for Ahlex E-proc platform
const API_BASE = "/api";

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: "Request failed" }));
    throw new Error(error.error || `HTTP ${response.status}`);
  }
  return response.json();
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

// ============ AI FUNCTIONS ============
export const aiApi = {
  async generateRfp(data: { title: string; category?: string; items: Array<{ name: string; quantity: number; unit: string; description?: string }>; deliveryLocation?: string; deadline?: string; additionalContext?: string }) {
    const res = await fetch(`${API_BASE}/ai/generate-rfp`, { method: "POST", headers: { "Content-Type": "application/json" }, credentials: "include", body: JSON.stringify(data) });
    if (!res.ok) throw new Error("Failed to generate RFP");
    return res.json();
  },
  async suggestSpecifications(itemName: string, category?: string) {
    const res = await fetch(`${API_BASE}/ai/suggest-specifications`, { method: "POST", headers: { "Content-Type": "application/json" }, credentials: "include", body: JSON.stringify({ itemName, category }) });
    if (!res.ok) throw new Error("Failed to suggest specifications");
    return res.json();
  }
};

// ============ ATTACHMENTS ============
export const attachmentsApi = {
  list: (entityType: string, entityId: string) =>
    fetch(`${API_BASE}/attachments?entityType=${entityType}&entityId=${entityId}`, {
      credentials: "include"
    }).then(handleResponse),
  create: (data: {
    entityType: string;
    entityId: string;
    fileName: string;
    fileSize: number;
    mimeType: string;
    objectPath: string;
    category?: string;
    description?: string;
  }) =>
    fetch(`${API_BASE}/attachments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(data),
    }).then(handleResponse),
  delete: (id: string) =>
    fetch(`${API_BASE}/attachments/${id}`, {
      method: "DELETE",
      credentials: "include",
    }),
};

// ============ FILE UPLOADS ============
export const uploadsApi = {
  requestUrl: async (file: { name: string; size: number; contentType: string }) => {
    const res = await fetch(`${API_BASE}/uploads/request-url`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(file),
    });
    if (!res.ok) throw new Error("Failed to get upload URL");
    return res.json() as Promise<{ uploadURL: string; objectPath: string; metadata: { name: string; size: number; contentType: string } }>;
  },
  uploadToPresignedUrl: async (uploadURL: string, file: File) => {
    const res = await fetch(uploadURL, {
      method: "PUT",
      body: file,
      headers: { "Content-Type": file.type || "application/octet-stream" },
    });
    if (!res.ok) throw new Error("Failed to upload file");
    return res;
  },
};
