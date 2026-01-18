import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  insertUserSchema, 
  insertOrganizationSchema,
  insertCompanySchema,
  insertRequestSchema,
  insertRequestItemSchema,
  insertProposalSchema,
  insertProposalItemSchema,
  insertCostCenterSchema,
} from "@shared/schema";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // ============ ORGANIZATIONS ============
  app.get("/api/organizations", async (req, res) => {
    try {
      const organizations = await storage.listOrganizations();
      res.json(organizations);
    } catch (error) {
      console.error("Error fetching organizations:", error);
      res.status(500).json({ error: "Failed to fetch organizations" });
    }
  });

  app.get("/api/organizations/:id", async (req, res) => {
    try {
      const organization = await storage.getOrganization(req.params.id);
      if (!organization) {
        return res.status(404).json({ error: "Organization not found" });
      }
      res.json(organization);
    } catch (error) {
      console.error("Error fetching organization:", error);
      res.status(500).json({ error: "Failed to fetch organization" });
    }
  });

  app.post("/api/organizations", async (req, res) => {
    try {
      const validated = insertOrganizationSchema.parse(req.body);
      const organization = await storage.createOrganization(validated);
      res.status(201).json(organization);
    } catch (error) {
      console.error("Error creating organization:", error);
      res.status(400).json({ error: "Invalid organization data" });
    }
  });

  app.patch("/api/organizations/:id", async (req, res) => {
    try {
      const partialSchema = insertOrganizationSchema.partial();
      const validated = partialSchema.parse(req.body);
      const organization = await storage.updateOrganization(req.params.id, validated);
      if (!organization) {
        return res.status(404).json({ error: "Organization not found" });
      }
      res.json(organization);
    } catch (error) {
      console.error("Error updating organization:", error);
      res.status(400).json({ error: "Invalid organization data" });
    }
  });

  // ============ USERS ============
  app.get("/api/users", async (req, res) => {
    try {
      const { organizationId } = req.query;
      if (!organizationId || typeof organizationId !== 'string') {
        return res.status(400).json({ error: "organizationId is required" });
      }
      const users = await storage.getUsersByOrganization(organizationId);
      res.json(users);
    } catch (error) {
      console.error("Error fetching users:", error);
      res.status(500).json({ error: "Failed to fetch users" });
    }
  });

  app.get("/api/users/:id", async (req, res) => {
    try {
      const user = await storage.getUser(req.params.id);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ error: "Failed to fetch user" });
    }
  });

  app.post("/api/users", async (req, res) => {
    try {
      const validated = insertUserSchema.parse(req.body);
      const user = await storage.createUser(validated);
      res.status(201).json(user);
    } catch (error) {
      console.error("Error creating user:", error);
      res.status(400).json({ error: "Invalid user data" });
    }
  });

  app.patch("/api/users/:id", async (req, res) => {
    try {
      const partialSchema = insertUserSchema.partial();
      const validated = partialSchema.parse(req.body);
      const user = await storage.updateUser(req.params.id, validated);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      res.json(user);
    } catch (error) {
      console.error("Error updating user:", error);
      res.status(400).json({ error: "Invalid user data" });
    }
  });

  // ============ COMPANIES ============
  app.get("/api/companies", async (req, res) => {
    try {
      const { organizationId, type, category } = req.query;
      if (!organizationId || typeof organizationId !== 'string') {
        return res.status(400).json({ error: "organizationId is required" });
      }
      const filters: any = {};
      if (type) filters.type = type;
      if (category) filters.category = category;
      
      const companies = await storage.listCompanies(organizationId, filters);
      res.json(companies);
    } catch (error) {
      console.error("Error fetching companies:", error);
      res.status(500).json({ error: "Failed to fetch companies" });
    }
  });

  app.get("/api/companies/:id", async (req, res) => {
    try {
      const company = await storage.getCompany(req.params.id);
      if (!company) {
        return res.status(404).json({ error: "Company not found" });
      }
      res.json(company);
    } catch (error) {
      console.error("Error fetching company:", error);
      res.status(500).json({ error: "Failed to fetch company" });
    }
  });

  app.post("/api/companies", async (req, res) => {
    try {
      const validated = insertCompanySchema.parse(req.body);
      const company = await storage.createCompany(validated);
      res.status(201).json(company);
    } catch (error) {
      console.error("Error creating company:", error);
      res.status(400).json({ error: "Invalid company data" });
    }
  });

  app.patch("/api/companies/:id", async (req, res) => {
    try {
      const partialSchema = insertCompanySchema.partial();
      const validated = partialSchema.parse(req.body);
      const company = await storage.updateCompany(req.params.id, validated);
      if (!company) {
        return res.status(404).json({ error: "Company not found" });
      }
      res.json(company);
    } catch (error) {
      console.error("Error updating company:", error);
      res.status(400).json({ error: "Invalid company data" });
    }
  });

  // ============ COST CENTERS ============
  app.get("/api/cost-centers", async (req, res) => {
    try {
      const { organizationId } = req.query;
      if (!organizationId || typeof organizationId !== 'string') {
        return res.status(400).json({ error: "organizationId is required" });
      }
      const costCenters = await storage.listCostCenters(organizationId);
      res.json(costCenters);
    } catch (error) {
      console.error("Error fetching cost centers:", error);
      res.status(500).json({ error: "Failed to fetch cost centers" });
    }
  });

  app.get("/api/cost-centers/:id", async (req, res) => {
    try {
      const costCenter = await storage.getCostCenter(req.params.id);
      if (!costCenter) {
        return res.status(404).json({ error: "Cost center not found" });
      }
      res.json(costCenter);
    } catch (error) {
      console.error("Error fetching cost center:", error);
      res.status(500).json({ error: "Failed to fetch cost center" });
    }
  });

  app.post("/api/cost-centers", async (req, res) => {
    try {
      const validated = insertCostCenterSchema.parse(req.body);
      const costCenter = await storage.createCostCenter(validated);
      res.status(201).json(costCenter);
    } catch (error) {
      console.error("Error creating cost center:", error);
      res.status(400).json({ error: "Invalid cost center data" });
    }
  });

  app.patch("/api/cost-centers/:id", async (req, res) => {
    try {
      const partialSchema = insertCostCenterSchema.partial();
      const validated = partialSchema.parse(req.body);
      const costCenter = await storage.updateCostCenter(req.params.id, validated);
      if (!costCenter) {
        return res.status(404).json({ error: "Cost center not found" });
      }
      res.json(costCenter);
    } catch (error) {
      console.error("Error updating cost center:", error);
      res.status(400).json({ error: "Invalid cost center data" });
    }
  });

  // ============ REQUESTS/RFPs ============
  app.get("/api/requests", async (req, res) => {
    try {
      const { organizationId, status, createdById } = req.query;
      if (!organizationId || typeof organizationId !== 'string') {
        return res.status(400).json({ error: "organizationId is required" });
      }
      
      const filters: any = {};
      if (status && typeof status === 'string') filters.status = status;
      if (createdById && typeof createdById === 'string') filters.createdById = createdById;
      
      const requests = await storage.listRequests(organizationId, filters);
      res.json(requests);
    } catch (error) {
      console.error("Error fetching requests:", error);
      res.status(500).json({ error: "Failed to fetch requests" });
    }
  });

  app.get("/api/requests/:id", async (req, res) => {
    try {
      const request = await storage.getRequest(req.params.id);
      if (!request) {
        return res.status(404).json({ error: "Request not found" });
      }
      res.json(request);
    } catch (error) {
      console.error("Error fetching request:", error);
      res.status(500).json({ error: "Failed to fetch request" });
    }
  });

  app.post("/api/requests", async (req, res) => {
    try {
      const validated = insertRequestSchema.parse(req.body);
      const request = await storage.createRequest(validated);
      res.status(201).json(request);
    } catch (error) {
      console.error("Error creating request:", error);
      res.status(400).json({ error: "Invalid request data" });
    }
  });

  app.patch("/api/requests/:id", async (req, res) => {
    try {
      const partialSchema = insertRequestSchema.partial();
      const validated = partialSchema.parse(req.body);
      const request = await storage.updateRequest(req.params.id, validated);
      if (!request) {
        return res.status(404).json({ error: "Request not found" });
      }
      res.json(request);
    } catch (error) {
      console.error("Error updating request:", error);
      res.status(400).json({ error: "Invalid request data" });
    }
  });

  app.post("/api/requests/:id/publish", async (req, res) => {
    try {
      const request = await storage.publishRequest(req.params.id);
      if (!request) {
        return res.status(404).json({ error: "Request not found" });
      }
      res.json(request);
    } catch (error) {
      console.error("Error publishing request:", error);
      res.status(500).json({ error: "Failed to publish request" });
    }
  });

  // ============ REQUEST ITEMS ============
  app.get("/api/requests/:requestId/items", async (req, res) => {
    try {
      const items = await storage.listRequestItems(req.params.requestId);
      res.json(items);
    } catch (error) {
      console.error("Error fetching request items:", error);
      res.status(500).json({ error: "Failed to fetch request items" });
    }
  });

  app.get("/api/request-items/:id", async (req, res) => {
    try {
      const item = await storage.getRequestItem(parseInt(req.params.id));
      if (!item) {
        return res.status(404).json({ error: "Request item not found" });
      }
      res.json(item);
    } catch (error) {
      console.error("Error fetching request item:", error);
      res.status(500).json({ error: "Failed to fetch request item" });
    }
  });

  app.post("/api/request-items", async (req, res) => {
    try {
      const validated = insertRequestItemSchema.parse(req.body);
      const item = await storage.createRequestItem(validated);
      res.status(201).json(item);
    } catch (error) {
      console.error("Error creating request item:", error);
      res.status(400).json({ error: "Invalid request item data" });
    }
  });

  app.patch("/api/request-items/:id", async (req, res) => {
    try {
      const item = await storage.updateRequestItem(parseInt(req.params.id), req.body);
      if (!item) {
        return res.status(404).json({ error: "Request item not found" });
      }
      res.json(item);
    } catch (error) {
      console.error("Error updating request item:", error);
      res.status(500).json({ error: "Failed to update request item" });
    }
  });

  app.delete("/api/request-items/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteRequestItem(parseInt(req.params.id));
      if (!deleted) {
        return res.status(404).json({ error: "Request item not found" });
      }
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting request item:", error);
      res.status(500).json({ error: "Failed to delete request item" });
    }
  });

  // ============ PROPOSALS ============
  app.get("/api/proposals", async (req, res) => {
    try {
      const { requestId, companyId } = req.query;
      
      if (requestId && typeof requestId === 'string') {
        const proposals = await storage.listProposals(requestId);
        return res.json(proposals);
      }
      
      if (companyId && typeof companyId === 'string') {
        const proposals = await storage.listProposalsByCompany(companyId);
        return res.json(proposals);
      }
      
      res.status(400).json({ error: "Either requestId or companyId is required" });
    } catch (error) {
      console.error("Error fetching proposals:", error);
      res.status(500).json({ error: "Failed to fetch proposals" });
    }
  });

  app.get("/api/proposals/:id", async (req, res) => {
    try {
      const proposal = await storage.getProposal(req.params.id);
      if (!proposal) {
        return res.status(404).json({ error: "Proposal not found" });
      }
      res.json(proposal);
    } catch (error) {
      console.error("Error fetching proposal:", error);
      res.status(500).json({ error: "Failed to fetch proposal" });
    }
  });

  app.post("/api/proposals", async (req, res) => {
    try {
      const validated = insertProposalSchema.parse(req.body);
      const proposal = await storage.createProposal(validated);
      res.status(201).json(proposal);
    } catch (error) {
      console.error("Error creating proposal:", error);
      res.status(400).json({ error: "Invalid proposal data" });
    }
  });

  app.patch("/api/proposals/:id", async (req, res) => {
    try {
      const partialSchema = insertProposalSchema.partial();
      const validated = partialSchema.parse(req.body);
      const proposal = await storage.updateProposal(req.params.id, validated);
      if (!proposal) {
        return res.status(404).json({ error: "Proposal not found" });
      }
      res.json(proposal);
    } catch (error) {
      console.error("Error updating proposal:", error);
      res.status(400).json({ error: "Invalid proposal data" });
    }
  });

  app.post("/api/proposals/:id/submit", async (req, res) => {
    try {
      const proposal = await storage.submitProposal(req.params.id);
      if (!proposal) {
        return res.status(404).json({ error: "Proposal not found" });
      }
      res.json(proposal);
    } catch (error) {
      console.error("Error submitting proposal:", error);
      res.status(500).json({ error: "Failed to submit proposal" });
    }
  });

  // ============ PROPOSAL ITEMS ============
  app.get("/api/proposals/:proposalId/items", async (req, res) => {
    try {
      const items = await storage.listProposalItems(req.params.proposalId);
      res.json(items);
    } catch (error) {
      console.error("Error fetching proposal items:", error);
      res.status(500).json({ error: "Failed to fetch proposal items" });
    }
  });

  app.get("/api/proposal-items/:id", async (req, res) => {
    try {
      const item = await storage.getProposalItem(parseInt(req.params.id));
      if (!item) {
        return res.status(404).json({ error: "Proposal item not found" });
      }
      res.json(item);
    } catch (error) {
      console.error("Error fetching proposal item:", error);
      res.status(500).json({ error: "Failed to fetch proposal item" });
    }
  });

  app.post("/api/proposal-items", async (req, res) => {
    try {
      const validated = insertProposalItemSchema.parse(req.body);
      const item = await storage.createProposalItem(validated);
      res.status(201).json(item);
    } catch (error) {
      console.error("Error creating proposal item:", error);
      res.status(400).json({ error: "Invalid proposal item data" });
    }
  });

  app.patch("/api/proposal-items/:id", async (req, res) => {
    try {
      const item = await storage.updateProposalItem(parseInt(req.params.id), req.body);
      if (!item) {
        return res.status(404).json({ error: "Proposal item not found" });
      }
      res.json(item);
    } catch (error) {
      console.error("Error updating proposal item:", error);
      res.status(500).json({ error: "Failed to update proposal item" });
    }
  });

  app.delete("/api/proposal-items/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteProposalItem(parseInt(req.params.id));
      if (!deleted) {
        return res.status(404).json({ error: "Proposal item not found" });
      }
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting proposal item:", error);
      res.status(500).json({ error: "Failed to delete proposal item" });
    }
  });

  return httpServer;
}
