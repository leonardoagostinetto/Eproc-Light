import type { Express, Request, Response, NextFunction, RequestHandler } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { isAuthenticated } from "./replit_integrations/auth";
import { registerObjectStorageRoutes } from "./replit_integrations/object_storage";
import { 
  insertUserSchema, 
  insertOrganizationSchema,
  insertCompanySchema,
  insertRequestSchema,
  insertRequestItemSchema,
  insertProposalSchema,
  insertProposalItemSchema,
  insertCostCenterSchema,
  insertProposalEvaluationSchema,
} from "@shared/schema";
import { validateCNPJ } from "@shared/fiscal";
import { generateRFPDescription, suggestItemSpecifications, analyzeProposal } from "./replit_integrations/ai/openai";

declare global {
  namespace Express {
    interface Request {
      organizationId?: string;
      appUser?: {
        id: string;
        organizationId: string;
        email: string;
        name: string;
        role: string;
      };
    }
  }
}

const requireOrganization: RequestHandler = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = req.user as any;
    if (!user?.claims?.email) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const appUser = await storage.getUserByEmail(user.claims.email);
    if (!appUser) {
      return res.status(403).json({ error: "No organization access" });
    }

    req.organizationId = appUser.organizationId;
    req.appUser = {
      id: appUser.id,
      organizationId: appUser.organizationId,
      email: appUser.email,
      name: appUser.name,
      role: appUser.role,
    };
    next();
  } catch (error) {
    console.error("Error in requireOrganization middleware:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

const protectedRoute: RequestHandler[] = [isAuthenticated, requireOrganization];

const requireAdmin: RequestHandler = async (req: Request, res: Response, next: NextFunction) => {
  if (!req.appUser || req.appUser.role !== 'admin') {
    return res.status(403).json({ error: "Admin access required" });
  }
  next();
};

const adminRoute: RequestHandler[] = [isAuthenticated, requireOrganization, requireAdmin];

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  // ============ OBJECT STORAGE ROUTES ============
  registerObjectStorageRoutes(app);

  // ============ CURRENT USER (ME) ============
  app.get("/api/me", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      if (!user?.claims?.email) {
        return res.status(401).json({ error: "Unauthorized" });
      }

      const appUser = await storage.getUserByEmail(user.claims.email);
      if (!appUser) {
        return res.status(403).json({ error: "No organization access" });
      }

      const organization = await storage.getOrganization(appUser.organizationId);

      res.json({
        id: appUser.id,
        email: appUser.email,
        name: appUser.name,
        role: appUser.role,
        department: appUser.department,
        organizationId: appUser.organizationId,
        organization: organization ? { id: organization.id, name: organization.name } : null,
      });
    } catch (error) {
      console.error("Error fetching current user:", error);
      res.status(500).json({ error: "Failed to fetch user profile" });
    }
  });
  
  // ============ ORGANIZATIONS ============
  app.get("/api/organizations", async (req: Request, res: Response) => {
    try {
      const organizations = await storage.listOrganizations();
      res.json(organizations);
    } catch (error) {
      console.error("Error fetching organizations:", error);
      res.status(500).json({ error: "Failed to fetch organizations" });
    }
  });

  app.get("/api/organizations/:id", async (req: Request, res: Response) => {
    try {
      const organization = await storage.getOrganization(req.params.id as string);
      if (!organization) {
        return res.status(404).json({ error: "Organization not found" });
      }
      res.json(organization);
    } catch (error) {
      console.error("Error fetching organization:", error);
      res.status(500).json({ error: "Failed to fetch organization" });
    }
  });

  app.post("/api/organizations", adminRoute, async (req: Request, res: Response) => {
    try {
      const validated = insertOrganizationSchema.parse(req.body);
      const organization = await storage.createOrganization(validated);
      res.status(201).json(organization);
    } catch (error) {
      console.error("Error creating organization:", error);
      res.status(400).json({ error: "Invalid organization data" });
    }
  });

  app.patch("/api/organizations/:id", adminRoute, async (req: Request, res: Response) => {
    try {
      if (req.organizationId !== req.params.id) {
        return res.status(403).json({ error: "Can only modify your own organization" });
      }
      const partialSchema = insertOrganizationSchema.partial();
      const validated = partialSchema.parse(req.body);
      const organization = await storage.updateOrganization(req.params.id as string, validated);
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
  app.get("/api/users", protectedRoute, async (req: Request, res: Response) => {
    try {
      const users = await storage.getUsersByOrganization(req.organizationId!);
      res.json(users);
    } catch (error) {
      console.error("Error fetching users:", error);
      res.status(500).json({ error: "Failed to fetch users" });
    }
  });

  app.get("/api/users/:id", protectedRoute, async (req: Request, res: Response) => {
    try {
      const user = await storage.getUser(req.params.id as string);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      if (user.organizationId !== req.organizationId) {
        return res.status(403).json({ error: "Access denied" });
      }
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ error: "Failed to fetch user" });
    }
  });

  app.post("/api/users", protectedRoute, async (req: Request, res: Response) => {
    try {
      const validated = insertUserSchema.parse({
        ...req.body,
        organizationId: req.organizationId,
      });
      const user = await storage.createUser(validated);
      res.status(201).json(user);
    } catch (error) {
      console.error("Error creating user:", error);
      res.status(400).json({ error: "Invalid user data" });
    }
  });

  app.patch("/api/users/:id", protectedRoute, async (req: Request, res: Response) => {
    try {
      const existingUser = await storage.getUser(req.params.id as string);
      if (!existingUser || existingUser.organizationId !== req.organizationId) {
        return res.status(404).json({ error: "User not found" });
      }
      const partialSchema = insertUserSchema.partial();
      const validated = partialSchema.parse(req.body);
      const user = await storage.updateUser(req.params.id as string, validated);
      res.json(user);
    } catch (error) {
      console.error("Error updating user:", error);
      res.status(400).json({ error: "Invalid user data" });
    }
  });

  // ============ COMPANIES ============
  app.get("/api/companies", protectedRoute, async (req: Request, res: Response) => {
    try {
      const { type, category } = req.query;
      const filters: any = {};
      if (type) filters.type = type;
      if (category) filters.category = category;
      
      const companies = await storage.listCompanies(req.organizationId!, filters);
      res.json(companies);
    } catch (error) {
      console.error("Error fetching companies:", error);
      res.status(500).json({ error: "Failed to fetch companies" });
    }
  });

  app.get("/api/companies/:id", protectedRoute, async (req: Request, res: Response) => {
    try {
      const company = await storage.getCompany(req.params.id as string);
      if (!company) {
        return res.status(404).json({ error: "Company not found" });
      }
      if (company.organizationId !== req.organizationId) {
        return res.status(403).json({ error: "Access denied" });
      }
      res.json(company);
    } catch (error) {
      console.error("Error fetching company:", error);
      res.status(500).json({ error: "Failed to fetch company" });
    }
  });

  app.post("/api/companies", protectedRoute, async (req: Request, res: Response) => {
    try {
      // Validate CNPJ if provided
      if (req.body.cnpj) {
        const cnpjValidation = validateCNPJ(req.body.cnpj);
        if (!cnpjValidation.valid) {
          return res.status(400).json({ error: cnpjValidation.error || "CNPJ inválido" });
        }
      }
      
      const validated = insertCompanySchema.parse({
        ...req.body,
        organizationId: req.organizationId,
      });
      const company = await storage.createCompany(validated);
      res.status(201).json(company);
    } catch (error) {
      console.error("Error creating company:", error);
      res.status(400).json({ error: "Invalid company data" });
    }
  });

  app.patch("/api/companies/:id", protectedRoute, async (req: Request, res: Response) => {
    try {
      const existingCompany = await storage.getCompany(req.params.id as string);
      if (!existingCompany || existingCompany.organizationId !== req.organizationId) {
        return res.status(404).json({ error: "Company not found" });
      }
      
      // Validate CNPJ if being updated
      if (req.body.cnpj) {
        const cnpjValidation = validateCNPJ(req.body.cnpj);
        if (!cnpjValidation.valid) {
          return res.status(400).json({ error: cnpjValidation.error || "CNPJ inválido" });
        }
      }
      
      const partialSchema = insertCompanySchema.partial();
      const validated = partialSchema.parse(req.body);
      const company = await storage.updateCompany(req.params.id as string, validated);
      res.json(company);
    } catch (error) {
      console.error("Error updating company:", error);
      res.status(400).json({ error: "Invalid company data" });
    }
  });

  // ============ COST CENTERS ============
  app.get("/api/cost-centers", protectedRoute, async (req: Request, res: Response) => {
    try {
      const costCenters = await storage.listCostCenters(req.organizationId!);
      res.json(costCenters);
    } catch (error) {
      console.error("Error fetching cost centers:", error);
      res.status(500).json({ error: "Failed to fetch cost centers" });
    }
  });

  app.get("/api/cost-centers/:id", protectedRoute, async (req: Request, res: Response) => {
    try {
      const costCenter = await storage.getCostCenter(req.params.id as string);
      if (!costCenter) {
        return res.status(404).json({ error: "Cost center not found" });
      }
      if (costCenter.organizationId !== req.organizationId) {
        return res.status(403).json({ error: "Access denied" });
      }
      res.json(costCenter);
    } catch (error) {
      console.error("Error fetching cost center:", error);
      res.status(500).json({ error: "Failed to fetch cost center" });
    }
  });

  app.post("/api/cost-centers", protectedRoute, async (req: Request, res: Response) => {
    try {
      const validated = insertCostCenterSchema.parse({
        ...req.body,
        organizationId: req.organizationId,
      });
      const costCenter = await storage.createCostCenter(validated);
      res.status(201).json(costCenter);
    } catch (error) {
      console.error("Error creating cost center:", error);
      res.status(400).json({ error: "Invalid cost center data" });
    }
  });

  app.patch("/api/cost-centers/:id", protectedRoute, async (req: Request, res: Response) => {
    try {
      const existingCostCenter = await storage.getCostCenter(req.params.id as string);
      if (!existingCostCenter || existingCostCenter.organizationId !== req.organizationId) {
        return res.status(404).json({ error: "Cost center not found" });
      }
      const partialSchema = insertCostCenterSchema.partial();
      const validated = partialSchema.parse(req.body);
      const costCenter = await storage.updateCostCenter(req.params.id as string, validated);
      res.json(costCenter);
    } catch (error) {
      console.error("Error updating cost center:", error);
      res.status(400).json({ error: "Invalid cost center data" });
    }
  });

  // ============ REQUESTS/RFPs ============
  app.get("/api/requests", protectedRoute, async (req: Request, res: Response) => {
    try {
      const { status, createdById } = req.query;
      
      const filters: any = {};
      if (status && typeof status === 'string') filters.status = status;
      if (createdById && typeof createdById === 'string') filters.createdById = createdById;
      
      const requests = await storage.listRequests(req.organizationId!, filters);
      res.json(requests);
    } catch (error) {
      console.error("Error fetching requests:", error);
      res.status(500).json({ error: "Failed to fetch requests" });
    }
  });

  app.get("/api/requests/:id", protectedRoute, async (req: Request, res: Response) => {
    try {
      const request = await storage.getRequest(req.params.id as string);
      if (!request) {
        return res.status(404).json({ error: "Request not found" });
      }
      if (request.organizationId !== req.organizationId) {
        return res.status(403).json({ error: "Access denied" });
      }
      res.json(request);
    } catch (error) {
      console.error("Error fetching request:", error);
      res.status(500).json({ error: "Failed to fetch request" });
    }
  });

  app.post("/api/requests", protectedRoute, async (req: Request, res: Response) => {
    try {
      // Convert date strings to Date objects for Zod validation
      const body = {
        ...req.body,
        organizationId: req.organizationId,
        createdById: req.appUser!.id,
        deadline: req.body.deadline ? new Date(req.body.deadline) : null,
        desiredDeliveryDate: req.body.desiredDeliveryDate ? new Date(req.body.desiredDeliveryDate) : null,
      };
      const validated = insertRequestSchema.parse(body);
      const request = await storage.createRequest(validated);
      res.status(201).json(request);
    } catch (error) {
      console.error("Error creating request:", error);
      res.status(400).json({ error: "Invalid request data" });
    }
  });

  app.patch("/api/requests/:id", protectedRoute, async (req: Request, res: Response) => {
    try {
      const existingRequest = await storage.getRequest(req.params.id as string);
      if (!existingRequest || existingRequest.organizationId !== req.organizationId) {
        return res.status(404).json({ error: "Request not found" });
      }
      // Convert date strings to Date objects for Zod validation
      const body = {
        ...req.body,
        ...(req.body.deadline !== undefined && { deadline: req.body.deadline ? new Date(req.body.deadline) : null }),
        ...(req.body.desiredDeliveryDate !== undefined && { desiredDeliveryDate: req.body.desiredDeliveryDate ? new Date(req.body.desiredDeliveryDate) : null }),
      };
      const partialSchema = insertRequestSchema.partial();
      const validated = partialSchema.parse(body);
      const request = await storage.updateRequest(req.params.id as string, validated);
      res.json(request);
    } catch (error) {
      console.error("Error updating request:", error);
      res.status(400).json({ error: "Invalid request data" });
    }
  });

  app.post("/api/requests/:id/publish", protectedRoute, async (req: Request, res: Response) => {
    try {
      const existingRequest = await storage.getRequest(req.params.id as string);
      if (!existingRequest || existingRequest.organizationId !== req.organizationId) {
        return res.status(404).json({ error: "Request not found" });
      }
      const request = await storage.publishRequest(req.params.id as string);
      res.json(request);
    } catch (error) {
      console.error("Error publishing request:", error);
      res.status(500).json({ error: "Failed to publish request" });
    }
  });

  // ============ REQUEST ITEMS ============
  app.get("/api/requests/:requestId/items", protectedRoute, async (req: Request, res: Response) => {
    try {
      const request = await storage.getRequest(req.params.requestId as string);
      if (!request || request.organizationId !== req.organizationId) {
        return res.status(404).json({ error: "Request not found" });
      }
      const items = await storage.listRequestItems(req.params.requestId as string);
      res.json(items);
    } catch (error) {
      console.error("Error fetching request items:", error);
      res.status(500).json({ error: "Failed to fetch request items" });
    }
  });

  app.get("/api/request-items/:id", protectedRoute, async (req: Request, res: Response) => {
    try {
      const item = await storage.getRequestItem(parseInt(req.params.id as string));
      if (!item) {
        return res.status(404).json({ error: "Request item not found" });
      }
      const request = await storage.getRequest(item.requestId);
      if (!request || request.organizationId !== req.organizationId) {
        return res.status(403).json({ error: "Access denied" });
      }
      res.json(item);
    } catch (error) {
      console.error("Error fetching request item:", error);
      res.status(500).json({ error: "Failed to fetch request item" });
    }
  });

  app.post("/api/request-items", protectedRoute, async (req: Request, res: Response) => {
    try {
      const request = await storage.getRequest(req.body.requestId);
      if (!request || request.organizationId !== req.organizationId) {
        return res.status(403).json({ error: "Access denied" });
      }
      const validated = insertRequestItemSchema.parse(req.body);
      const item = await storage.createRequestItem(validated);
      res.status(201).json(item);
    } catch (error) {
      console.error("Error creating request item:", error);
      res.status(400).json({ error: "Invalid request item data" });
    }
  });

  app.patch("/api/request-items/:id", protectedRoute, async (req: Request, res: Response) => {
    try {
      const existingItem = await storage.getRequestItem(parseInt(req.params.id as string));
      if (!existingItem) {
        return res.status(404).json({ error: "Request item not found" });
      }
      const request = await storage.getRequest(existingItem.requestId);
      if (!request || request.organizationId !== req.organizationId) {
        return res.status(403).json({ error: "Access denied" });
      }
      const item = await storage.updateRequestItem(parseInt(req.params.id as string), req.body);
      res.json(item);
    } catch (error) {
      console.error("Error updating request item:", error);
      res.status(500).json({ error: "Failed to update request item" });
    }
  });

  app.delete("/api/request-items/:id", protectedRoute, async (req: Request, res: Response) => {
    try {
      const existingItem = await storage.getRequestItem(parseInt(req.params.id as string));
      if (!existingItem) {
        return res.status(404).json({ error: "Request item not found" });
      }
      const request = await storage.getRequest(existingItem.requestId);
      if (!request || request.organizationId !== req.organizationId) {
        return res.status(403).json({ error: "Access denied" });
      }
      await storage.deleteRequestItem(parseInt(req.params.id as string));
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting request item:", error);
      res.status(500).json({ error: "Failed to delete request item" });
    }
  });

  // ============ PROPOSALS ============
  app.get("/api/proposals", protectedRoute, async (req: Request, res: Response) => {
    try {
      const { requestId, companyId } = req.query;
      
      if (requestId && typeof requestId === 'string') {
        const request = await storage.getRequest(requestId);
        if (!request || request.organizationId !== req.organizationId) {
          return res.status(403).json({ error: "Access denied" });
        }
        const proposals = await storage.listProposals(requestId);
        return res.json(proposals);
      }
      
      if (companyId && typeof companyId === 'string') {
        const company = await storage.getCompany(companyId);
        if (!company || company.organizationId !== req.organizationId) {
          return res.status(403).json({ error: "Access denied" });
        }
        const proposals = await storage.listProposalsByCompany(companyId);
        return res.json(proposals);
      }
      
      res.status(400).json({ error: "Either requestId or companyId is required" });
    } catch (error) {
      console.error("Error fetching proposals:", error);
      res.status(500).json({ error: "Failed to fetch proposals" });
    }
  });

  app.get("/api/proposals/:id", protectedRoute, async (req: Request, res: Response) => {
    try {
      const proposal = await storage.getProposal(req.params.id as string);
      if (!proposal) {
        return res.status(404).json({ error: "Proposal not found" });
      }
      const request = await storage.getRequest(proposal.requestId);
      if (!request || request.organizationId !== req.organizationId) {
        return res.status(403).json({ error: "Access denied" });
      }
      res.json(proposal);
    } catch (error) {
      console.error("Error fetching proposal:", error);
      res.status(500).json({ error: "Failed to fetch proposal" });
    }
  });

  app.post("/api/proposals", protectedRoute, async (req: Request, res: Response) => {
    try {
      const request = await storage.getRequest(req.body.requestId);
      if (!request) {
        return res.status(404).json({ error: "Request not found" });
      }
      const validated = insertProposalSchema.parse({
        ...req.body,
        submittedById: req.appUser!.id,
      });
      const proposal = await storage.createProposal(validated);
      res.status(201).json(proposal);
    } catch (error) {
      console.error("Error creating proposal:", error);
      res.status(400).json({ error: "Invalid proposal data" });
    }
  });

  app.patch("/api/proposals/:id", protectedRoute, async (req: Request, res: Response) => {
    try {
      const existingProposal = await storage.getProposal(req.params.id as string);
      if (!existingProposal) {
        return res.status(404).json({ error: "Proposal not found" });
      }
      const request = await storage.getRequest(existingProposal.requestId);
      if (!request || request.organizationId !== req.organizationId) {
        return res.status(403).json({ error: "Access denied" });
      }
      const partialSchema = insertProposalSchema.partial();
      const validated = partialSchema.parse(req.body);
      const proposal = await storage.updateProposal(req.params.id as string, validated);
      res.json(proposal);
    } catch (error) {
      console.error("Error updating proposal:", error);
      res.status(400).json({ error: "Invalid proposal data" });
    }
  });

  app.post("/api/proposals/:id/submit", protectedRoute, async (req: Request, res: Response) => {
    try {
      const existingProposal = await storage.getProposal(req.params.id as string);
      if (!existingProposal) {
        return res.status(404).json({ error: "Proposal not found" });
      }
      const request = await storage.getRequest(existingProposal.requestId);
      if (!request || request.organizationId !== req.organizationId) {
        return res.status(403).json({ error: "Access denied" });
      }
      const proposal = await storage.submitProposal(req.params.id as string);
      res.json(proposal);
    } catch (error) {
      console.error("Error submitting proposal:", error);
      res.status(500).json({ error: "Failed to submit proposal" });
    }
  });

  // ============ PROPOSAL ITEMS ============
  app.get("/api/proposals/:proposalId/items", protectedRoute, async (req: Request, res: Response) => {
    try {
      const proposal = await storage.getProposal(req.params.proposalId as string);
      if (!proposal) {
        return res.status(404).json({ error: "Proposal not found" });
      }
      const request = await storage.getRequest(proposal.requestId);
      if (!request || request.organizationId !== req.organizationId) {
        return res.status(403).json({ error: "Access denied" });
      }
      const items = await storage.listProposalItems(req.params.proposalId as string);
      res.json(items);
    } catch (error) {
      console.error("Error fetching proposal items:", error);
      res.status(500).json({ error: "Failed to fetch proposal items" });
    }
  });

  app.get("/api/proposal-items/:id", protectedRoute, async (req: Request, res: Response) => {
    try {
      const item = await storage.getProposalItem(parseInt(req.params.id as string));
      if (!item) {
        return res.status(404).json({ error: "Proposal item not found" });
      }
      const proposal = await storage.getProposal(item.proposalId);
      if (!proposal) {
        return res.status(404).json({ error: "Proposal not found" });
      }
      const request = await storage.getRequest(proposal.requestId);
      if (!request || request.organizationId !== req.organizationId) {
        return res.status(403).json({ error: "Access denied" });
      }
      res.json(item);
    } catch (error) {
      console.error("Error fetching proposal item:", error);
      res.status(500).json({ error: "Failed to fetch proposal item" });
    }
  });

  app.post("/api/proposal-items", protectedRoute, async (req: Request, res: Response) => {
    try {
      const proposal = await storage.getProposal(req.body.proposalId);
      if (!proposal) {
        return res.status(404).json({ error: "Proposal not found" });
      }
      const request = await storage.getRequest(proposal.requestId);
      if (!request || request.organizationId !== req.organizationId) {
        return res.status(403).json({ error: "Access denied" });
      }
      const validated = insertProposalItemSchema.parse(req.body);
      const item = await storage.createProposalItem(validated);
      res.status(201).json(item);
    } catch (error) {
      console.error("Error creating proposal item:", error);
      res.status(400).json({ error: "Invalid proposal item data" });
    }
  });

  app.patch("/api/proposal-items/:id", protectedRoute, async (req: Request, res: Response) => {
    try {
      const existingItem = await storage.getProposalItem(parseInt(req.params.id as string));
      if (!existingItem) {
        return res.status(404).json({ error: "Proposal item not found" });
      }
      const proposal = await storage.getProposal(existingItem.proposalId);
      if (!proposal) {
        return res.status(404).json({ error: "Proposal not found" });
      }
      const request = await storage.getRequest(proposal.requestId);
      if (!request || request.organizationId !== req.organizationId) {
        return res.status(403).json({ error: "Access denied" });
      }
      const item = await storage.updateProposalItem(parseInt(req.params.id as string), req.body);
      res.json(item);
    } catch (error) {
      console.error("Error updating proposal item:", error);
      res.status(500).json({ error: "Failed to update proposal item" });
    }
  });

  app.delete("/api/proposal-items/:id", protectedRoute, async (req: Request, res: Response) => {
    try {
      const existingItem = await storage.getProposalItem(parseInt(req.params.id as string));
      if (!existingItem) {
        return res.status(404).json({ error: "Proposal item not found" });
      }
      const proposal = await storage.getProposal(existingItem.proposalId);
      if (!proposal) {
        return res.status(404).json({ error: "Proposal not found" });
      }
      const request = await storage.getRequest(proposal.requestId);
      if (!request || request.organizationId !== req.organizationId) {
        return res.status(403).json({ error: "Access denied" });
      }
      await storage.deleteProposalItem(parseInt(req.params.id as string));
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting proposal item:", error);
      res.status(500).json({ error: "Failed to delete proposal item" });
    }
  });

  // ============ PROPOSAL EVALUATIONS ============
  app.get("/api/evaluations", protectedRoute, async (req: Request, res: Response) => {
    try {
      const { requestId } = req.query;
      if (!requestId) {
        return res.status(400).json({ error: "requestId query parameter required" });
      }
      const request = await storage.getRequest(requestId as string);
      if (!request || request.organizationId !== req.organizationId) {
        return res.status(403).json({ error: "Access denied" });
      }
      const evaluations = await storage.listEvaluationsByRequest(requestId as string);
      res.json(evaluations);
    } catch (error) {
      console.error("Error fetching evaluations:", error);
      res.status(500).json({ error: "Failed to fetch evaluations" });
    }
  });

  app.get("/api/evaluations/:id", protectedRoute, async (req: Request, res: Response) => {
    try {
      const evaluation = await storage.getProposalEvaluation(req.params.id as string);
      if (!evaluation) {
        return res.status(404).json({ error: "Evaluation not found" });
      }
      const proposal = await storage.getProposal(evaluation.proposalId);
      if (!proposal) {
        return res.status(404).json({ error: "Proposal not found" });
      }
      const request = await storage.getRequest(proposal.requestId);
      if (!request || request.organizationId !== req.organizationId) {
        return res.status(403).json({ error: "Access denied" });
      }
      res.json(evaluation);
    } catch (error) {
      console.error("Error fetching evaluation:", error);
      res.status(500).json({ error: "Failed to fetch evaluation" });
    }
  });

  app.get("/api/proposals/:proposalId/evaluation", protectedRoute, async (req: Request, res: Response) => {
    try {
      const proposal = await storage.getProposal(req.params.proposalId as string);
      if (!proposal) {
        return res.status(404).json({ error: "Proposal not found" });
      }
      const request = await storage.getRequest(proposal.requestId);
      if (!request || request.organizationId !== req.organizationId) {
        return res.status(403).json({ error: "Access denied" });
      }
      const evaluation = await storage.getEvaluationByProposal(req.params.proposalId as string);
      res.json(evaluation || null);
    } catch (error) {
      console.error("Error fetching proposal evaluation:", error);
      res.status(500).json({ error: "Failed to fetch evaluation" });
    }
  });

  app.post("/api/evaluations", protectedRoute, async (req: Request, res: Response) => {
    try {
      const proposal = await storage.getProposal(req.body.proposalId);
      if (!proposal) {
        return res.status(404).json({ error: "Proposal not found" });
      }
      const request = await storage.getRequest(proposal.requestId);
      if (!request || request.organizationId !== req.organizationId) {
        return res.status(403).json({ error: "Access denied" });
      }
      
      // Calculate overall score from weighted criteria
      const { priceScore, qualityScore, deliveryScore, technicalScore, 
              priceWeight = 40, qualityWeight = 30, deliveryWeight = 15, technicalWeight = 15 } = req.body;
      const overallScore = (
        (priceScore * priceWeight) + 
        (qualityScore * qualityWeight) + 
        (deliveryScore * deliveryWeight) + 
        (technicalScore * technicalWeight)
      ) / 100;

      const validated = insertProposalEvaluationSchema.parse({
        ...req.body,
        evaluatedById: req.appUser!.id,
        overallScore: overallScore.toFixed(2),
      });
      
      const evaluation = await storage.createProposalEvaluation(validated);
      
      // Update proposal status to under_review if it was submitted
      if (proposal.status === "submitted") {
        await storage.updateProposal(proposal.id, { status: "under_review" });
      }
      
      res.status(201).json(evaluation);
    } catch (error) {
      console.error("Error creating evaluation:", error);
      res.status(400).json({ error: "Invalid evaluation data" });
    }
  });

  app.patch("/api/evaluations/:id", protectedRoute, async (req: Request, res: Response) => {
    try {
      const existingEval = await storage.getProposalEvaluation(req.params.id as string);
      if (!existingEval) {
        return res.status(404).json({ error: "Evaluation not found" });
      }
      const proposal = await storage.getProposal(existingEval.proposalId);
      if (!proposal) {
        return res.status(404).json({ error: "Proposal not found" });
      }
      const request = await storage.getRequest(proposal.requestId);
      if (!request || request.organizationId !== req.organizationId) {
        return res.status(403).json({ error: "Access denied" });
      }
      
      // Recalculate overall score if scores changed
      const priceScore = req.body.priceScore ?? existingEval.priceScore;
      const qualityScore = req.body.qualityScore ?? existingEval.qualityScore;
      const deliveryScore = req.body.deliveryScore ?? existingEval.deliveryScore;
      const technicalScore = req.body.technicalScore ?? existingEval.technicalScore;
      const priceWeight = req.body.priceWeight ?? existingEval.priceWeight;
      const qualityWeight = req.body.qualityWeight ?? existingEval.qualityWeight;
      const deliveryWeight = req.body.deliveryWeight ?? existingEval.deliveryWeight;
      const technicalWeight = req.body.technicalWeight ?? existingEval.technicalWeight;
      
      const overallScore = (
        (priceScore * priceWeight) + 
        (qualityScore * qualityWeight) + 
        (deliveryScore * deliveryWeight) + 
        (technicalScore * technicalWeight)
      ) / 100;

      const partialSchema = insertProposalEvaluationSchema.partial();
      const validated = partialSchema.parse({
        ...req.body,
        overallScore: overallScore.toFixed(2),
      });
      
      const evaluation = await storage.updateProposalEvaluation(req.params.id as string, validated);
      res.json(evaluation);
    } catch (error) {
      console.error("Error updating evaluation:", error);
      res.status(400).json({ error: "Invalid evaluation data" });
    }
  });

  // ============ ATTACHMENTS ============
  app.get("/api/attachments", protectedRoute, async (req: Request, res: Response) => {
    try {
      const { entityType, entityId } = req.query;
      if (!entityType || !entityId) {
        return res.status(400).json({ error: "entityType and entityId query parameters required" });
      }
      const attachments = await storage.listAttachments(entityType as string, entityId as string, req.organizationId);
      res.json(attachments);
    } catch (error) {
      console.error("Error fetching attachments:", error);
      res.status(500).json({ error: "Failed to fetch attachments" });
    }
  });

  app.post("/api/attachments", protectedRoute, async (req: Request, res: Response) => {
    try {
      const { entityType, entityId, fileName, fileSize, mimeType, objectPath, category, description } = req.body;
      
      if (!entityType || !entityId || !fileName || !fileSize || !mimeType || !objectPath) {
        return res.status(400).json({ error: "Missing required fields" });
      }

      // Verify entity belongs to the organization
      let entityOwnerOrgId: string | undefined;
      if (entityType === 'request') {
        const request = await storage.getRequest(entityId);
        entityOwnerOrgId = request?.organizationId;
      } else if (entityType === 'proposal') {
        const proposal = await storage.getProposal(entityId);
        if (proposal) {
          const request = await storage.getRequest(proposal.requestId);
          entityOwnerOrgId = request?.organizationId;
        }
      } else if (entityType === 'company') {
        const company = await storage.getCompany(entityId);
        entityOwnerOrgId = company?.organizationId;
      }

      if (!entityOwnerOrgId || entityOwnerOrgId !== req.organizationId) {
        return res.status(403).json({ error: "Access denied - entity does not belong to your organization" });
      }

      const attachment = await storage.createAttachment({
        organizationId: req.organizationId!,
        uploadedById: req.appUser!.id,
        entityType,
        entityId,
        fileName,
        fileSize,
        mimeType,
        objectPath,
        category: category || null,
        description: description || null,
      });

      res.status(201).json(attachment);
    } catch (error) {
      console.error("Error creating attachment:", error);
      res.status(500).json({ error: "Failed to create attachment" });
    }
  });

  app.delete("/api/attachments/:id", protectedRoute, async (req: Request, res: Response) => {
    try {
      const attachment = await storage.getAttachment(req.params.id as string);
      if (!attachment) {
        return res.status(404).json({ error: "Attachment not found" });
      }
      if (attachment.organizationId !== req.organizationId) {
        return res.status(403).json({ error: "Access denied" });
      }
      await storage.deleteAttachment(req.params.id as string);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting attachment:", error);
      res.status(500).json({ error: "Failed to delete attachment" });
    }
  });

  // ============ AI-ASSISTED RFP CREATION ============
  app.post("/api/ai/generate-rfp", protectedRoute, async (req: Request, res: Response) => {
    try {
      const { title, category, items, deliveryLocation, deadline, additionalContext } = req.body;
      
      if (!title || !items || !Array.isArray(items) || items.length === 0) {
        return res.status(400).json({ error: "Title and items are required" });
      }

      const result = await generateRFPDescription({
        title,
        category,
        items,
        deliveryLocation,
        deadline,
        additionalContext,
      });

      res.json(result);
    } catch (error) {
      console.error("Error generating RFP:", error);
      res.status(500).json({ error: "Failed to generate RFP description" });
    }
  });

  app.post("/api/ai/suggest-specifications", protectedRoute, async (req: Request, res: Response) => {
    try {
      const { itemName, category } = req.body;
      
      if (!itemName) {
        return res.status(400).json({ error: "Item name is required" });
      }

      const result = await suggestItemSpecifications(itemName, category);
      res.json(result);
    } catch (error) {
      console.error("Error suggesting specifications:", error);
      res.status(500).json({ error: "Failed to suggest specifications" });
    }
  });

  app.post("/api/ai/analyze-proposal", protectedRoute, async (req: Request, res: Response) => {
    try {
      const { proposalId } = req.body;
      
      if (!proposalId) {
        return res.status(400).json({ error: "Proposal ID is required" });
      }

      const proposal = await storage.getProposal(proposalId);
      if (!proposal) {
        return res.status(404).json({ error: "Proposal not found" });
      }

      const request = await storage.getRequest(proposal.requestId);
      if (!request || request.organizationId !== req.organizationId) {
        return res.status(403).json({ error: "Access denied" });
      }

      const company = await storage.getCompany(proposal.companyId);
      const proposalItems = await storage.listProposalItems(proposalId);

      const result = await analyzeProposal(
        {
          supplierName: company?.name || "Unknown",
          totalAmount: parseFloat(proposal.totalAmount),
          items: proposalItems.map((item) => ({
            name: `Item ${item.requestItemId}`,
            unitPrice: parseFloat(item.unitPrice),
            quantity: item.quantity,
          })),
          paymentTerms: proposal.paymentTerms || undefined,
          leadTime: proposalItems[0]?.leadTime || undefined,
        },
        {
          title: request.title,
          desiredDeliveryDate: request.desiredDeliveryDate?.toISOString(),
        }
      );

      res.json(result);
    } catch (error) {
      console.error("Error analyzing proposal:", error);
      res.status(500).json({ error: "Failed to analyze proposal" });
    }
  });

  return httpServer;
}
