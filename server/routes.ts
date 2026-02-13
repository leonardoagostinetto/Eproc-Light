import bcrypt from "bcrypt";
import crypto from "crypto";
import type { Express, Request, Response, NextFunction, RequestHandler } from "express";
import { createServer, type Server } from "http";
import swaggerUi from "swagger-ui-express";
import { openApiSpec } from "./openapi";
import { storage } from "./storage";
import { db } from "./db";
import { sql, eq, and, gt, lt, gte, lte, desc, inArray } from "drizzle-orm";
import { isAuthenticated, authStorage } from "./replit_integrations/auth";
import OpenAI from "openai";
import { z } from "zod";
import multer from "multer";
import ExcelJS from "exceljs";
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
  insertNotificationSchema,
  insertQuestionnaireTemplateSchema,
  insertQuestionnaireQuestionSchema,
  insertSupplierQuestionnaireAssignmentSchema,
  insertSupplierDocumentSchema,
  insertApprovalWorkflowSchema,
  insertApprovalWorkflowStepSchema,
  insertApprovalWorkflowRuleSchema,
  insertApprovalInstanceSchema,
  insertApprovalActionSchema,
  insertCartItemSchema,
  insertOrderSchema,
  insertOrderItemSchema,
  insertBudgetSchema,
  insertProjectSchema,
  insertBudgetSettingsSchema,
  insertRequestTemplateSchema,
  insertRequestTemplateItemSchema,
  insertFavoriteListSchema,
  insertFavoriteListItemSchema,
  insertFavoriteListShareSchema,
  insertBusinessUnitSchema,
  insertUnitApprovalPolicySchema,
  insertRequestTransferSchema,
  insertUserBusinessUnitSchema,
  insertProductCatalogSchema,
  insertAccountCatalogSchema,
  insertNegotiatedPriceSchema,
  insertPriceTierSchema,
  insertAutoDiscountSchema,
  insertSupplierContractSchema,
  insertContractProductSchema,
  insertContractAlertSchema,
  insertReverseAuctionSchema,
  insertAuctionBidSchema,
  insertAuctionParticipantSchema,
  requests,
  notifications,
  proposals,
  supplierQuestionnaireAssignments,
  budgets,
  orders,
  companies,
} from "@shared/schema";
import { wsServer } from "./websocket";
import { hasPermission, type Permission } from "@shared/permissions";
import { registerObjectStorageRoutes, ObjectStorageService, ObjectNotFoundError } from "./replit_integrations/object_storage";
import { DEMO_PROFILES, type DemoProfile } from "@shared/demoProfiles";
import { auditService } from "./services/auditService";
import { idempotencyMiddleware } from "./idempotency";

// OpenAI client for AI-assisted RFP generation
const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

// Helper to extract string from route params (handles string | string[])
function getParam(param: string | string[]): string {
  return Array.isArray(param) ? param[0] : param;
}

declare global {
  namespace Express {
    interface Request {
      organizationId?: string;
      userId?: string;
      appUser?: {
        id: string;
        organizationId: string;
        email: string;
        name: string;
        role: string;
        department: string | null;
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
      department: appUser.department,
    };

    // Check session timeout based on organization settings
    const session = req.session as any;
    const org = await storage.getOrganization(appUser.organizationId);
    const timeoutMinutes = org?.sessionTimeoutMinutes ?? 30;
    const timeoutMs = timeoutMinutes * 60 * 1000;
    
    const now = Date.now();
    const lastActivity = session.lastActivityAt || now;
    
    if (now - lastActivity > timeoutMs) {
      // Session has timed out - destroy the session
      return new Promise<void>((resolve) => {
        req.session.destroy((err) => {
          if (err) {
            console.error("Error destroying session:", err);
          }
          res.clearCookie("connect.sid");
          res.status(440).json({ 
            error: "Session expired", 
            code: "SESSION_TIMEOUT",
            message: "Sua sessão expirou por inatividade. Por favor, faça login novamente."
          });
          resolve();
        });
      });
    }
    
    // Update last activity timestamp (skip for session info endpoint to avoid extending on polling)
    if (!req.path.includes('/api/session')) {
      session.lastActivityAt = now;
    }
    
    next();
  } catch (error) {
    console.error("Error in requireOrganization middleware:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

const protectedRoute: RequestHandler[] = [isAuthenticated, requireOrganization];

// Middleware to extract userId from OIDC claims without requiring organization
// Used for supplier endpoints that don't need organization context
const extractUserId: RequestHandler = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = req.user as any;
    if (!user?.claims?.email) {
      return res.status(401).json({ error: "Unauthorized - No user email in claims" });
    }
    const appUser = await storage.getUserByEmail(user.claims.email);
    if (!appUser) {
      return res.status(404).json({ error: "Usuário não encontrado" });
    }
    req.userId = appUser.id;
    req.organizationId = appUser.organizationId;
    req.appUser = {
      id: appUser.id,
      organizationId: appUser.organizationId,
      email: appUser.email,
      name: appUser.name,
      role: appUser.role,
      department: appUser.department,
    };
    next();
  } catch (error) {
    console.error("Error extracting user ID:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

const requireAdmin: RequestHandler = async (req: Request, res: Response, next: NextFunction) => {
  if (!req.appUser || !hasPermission(req.appUser.role, 'admin:access')) {
    return res.status(403).json({ error: "Admin access required" });
  }
  next();
};

const requirePermission = (permission: Permission): RequestHandler => {
  return async (req: Request, res: Response, next: NextFunction) => {
    if (!req.appUser) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    
    if (!hasPermission(req.appUser.role, permission)) {
      return res.status(403).json({ 
        error: "Insufficient permissions",
        required: permission,
        userRole: req.appUser.role
      });
    }
    next();
  };
};

const requireAnyPermission = (...permissions: Permission[]): RequestHandler => {
  return async (req: Request, res: Response, next: NextFunction) => {
    if (!req.appUser) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    
    const hasAny = permissions.some(p => hasPermission(req.appUser!.role, p));
    if (!hasAny) {
      return res.status(403).json({ 
        error: "Insufficient permissions",
        required: permissions,
        userRole: req.appUser.role
      });
    }
    next();
  };
};

const adminRoute: RequestHandler[] = [isAuthenticated, requireOrganization, requireAdmin];

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(openApiSpec, {
    customCss: '.swagger-ui .topbar { display: none }',
    customSiteTitle: 'Ahlex E-proc API Documentation'
  }));

  const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (_req, file, cb) => {
      const allowed = ['.csv', '.xlsx', '.xls'];
      const ext = '.' + file.originalname.split('.').pop()?.toLowerCase();
      if (allowed.includes(ext)) cb(null, true);
      else cb(new Error('Formato de arquivo não suportado. Use CSV ou Excel (.xlsx/.xls)'));
    }
  });

  // Initialize WebSocket server for real-time notifications
  wsServer.setup(httpServer);

  // ============ WIDGET EMBARCÁVEL (RF-52 a RF-54) ============
  app.options("/api/widget/tenders/:orgId", (_req, res) => {
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");
    res.status(204).send();
  });

  app.options("/api/widget/config/:orgId", (_req, res) => {
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");
    res.status(204).send();
  });

  app.get("/api/widget/tenders/:orgId", async (req: Request, res: Response) => {
    try {
      const { orgId } = req.params;
      const org = await storage.getOrganization(orgId);
      if (!org) {
        return res.status(404).json({ error: "Organization not found" });
      }
      const allRequests = await storage.listRequests(orgId);
      const publicTenders = allRequests
        .filter((r: any) => r.status === 'published' && r.visibility === 'public')
        .map((r: any) => ({
          id: r.id,
          code: r.code,
          title: r.title,
          description: r.description,
          type: r.type,
          deadline: r.deadline,
          currency: r.currency,
          estimatedValue: r.estimatedValue,
          publishedAt: r.publishedAt,
          createdAt: r.createdAt,
        }))
        .slice(0, 20);

      res.setHeader("Access-Control-Allow-Origin", "*");
      res.json({
        organization: { id: org.id, name: org.name },
        tenders: publicTenders,
        total: publicTenders.length,
        updatedAt: new Date().toISOString(),
      });
    } catch (error) {
      console.error("Widget tenders error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.get("/api/widget/config/:orgId", async (req: Request, res: Response) => {
    try {
      const { orgId } = req.params;
      const org = await storage.getOrganization(orgId);
      if (!org) return res.status(404).json({ error: "Organization not found" });

      res.setHeader("Access-Control-Allow-Origin", "*");
      res.json({
        organizationId: orgId,
        organizationName: org.name,
        primaryColor: "#003467",
        accentColor: "#3DDE59",
        logoUrl: null,
        refreshInterval: 60,
        maxItems: 10,
        showDeadline: true,
        showEstimatedValue: false,
        showType: true,
        language: "pt-BR",
      });
    } catch (error) {
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // ============ CORPORATE AUTH (RF-01, RF-02, RF-04) ============
  app.post("/api/auth/login", async (req: Request, res: Response) => {
    try {
      const { email, password } = req.body;
      if (!email || !password) {
        return res.status(400).json({ error: "E-mail e senha são obrigatórios" });
      }
      const user = await storage.getUserByEmail(email);
      if (!user) {
        return res.status(401).json({ error: "E-mail ou senha inválidos" });
      }
      if (user.status !== "active") {
        return res.status(403).json({ error: "Conta desativada. Contate o administrador." });
      }
      let passwordValid = false;
      if (user.password.startsWith("$2")) {
        passwordValid = await bcrypt.compare(password, user.password);
      } else {
        passwordValid = user.password === password;
      }
      if (!passwordValid) {
        return res.status(401).json({ error: "E-mail ou senha inválidos" });
      }
      const session = req.session as any;
      session.corporateLogin = true;
      session.lastActivityAt = Date.now();
      req.login({
        claims: {
          sub: `corp-${user.id}`,
          email: user.email,
          first_name: user.name.split(' ')[0],
          last_name: user.name.split(' ').slice(1).join(' ') || '',
        },
        access_token: `corp-token-${user.id}`,
        expires_at: Math.floor(Date.now() / 1000) + 3600,
      } as any, (err) => {
        if (err) {
          return res.status(500).json({ error: "Erro ao criar sessão" });
        }
        const supplierRoles = ["representante_comercial", "gerente_fornecedor"];
        const adminRoles = ["admin"];
        let redirectTo = "/dashboard";
        if (supplierRoles.includes(user.role)) {
          redirectTo = "/supplier/dashboard";
        } else if (adminRoles.includes(user.role)) {
          redirectTo = "/admin/dashboard";
        }
        res.json({ success: true, redirectTo });
      });
    } catch (error) {
      console.error("Corporate login error:", error);
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  });

  app.post("/api/auth/register/buyer", async (req: Request, res: Response) => {
    try {
      const { name, email, password, organizationName, cnpj } = req.body;
      if (!name || !email || !password || !organizationName) {
        return res.status(400).json({ error: "Todos os campos obrigatórios devem ser preenchidos" });
      }
      if (password.length < 6) {
        return res.status(400).json({ error: "A senha deve ter no mínimo 6 caracteres" });
      }
      const existingUser = await storage.getUserByEmail(email);
      if (existingUser) {
        return res.status(409).json({ error: "Este e-mail já está cadastrado" });
      }
      const orgs = await storage.listOrganizations();
      let org = orgs.find(o => o.name.toLowerCase() === organizationName.toLowerCase());
      if (!org) {
        org = await storage.createOrganization({
          name: organizationName,
          cnpj: cnpj || null,
          sessionTimeoutMinutes: 30,
        });
      }
      const hashedPassword = await bcrypt.hash(password, 10);
      const username = email.split("@")[0] + "-" + Date.now().toString(36);
      const user = await storage.createUser({
        organizationId: org.id,
        username,
        email,
        password: hashedPassword,
        name,
        role: "requisitante",
        department: null,
        status: "active",
      });
      res.status(201).json({ success: true, message: "Conta criada com sucesso! Faça login para continuar." });
    } catch (error) {
      console.error("Buyer registration error:", error);
      res.status(500).json({ error: "Erro ao criar conta. Tente novamente." });
    }
  });

  app.post("/api/auth/register/supplier", async (req: Request, res: Response) => {
    try {
      const { name, email, password, companyName, cnpj } = req.body;
      if (!name || !email || !password || !companyName) {
        return res.status(400).json({ error: "Todos os campos obrigatórios devem ser preenchidos" });
      }
      if (password.length < 6) {
        return res.status(400).json({ error: "A senha deve ter no mínimo 6 caracteres" });
      }
      const existingUser = await storage.getUserByEmail(email);
      if (existingUser) {
        return res.status(409).json({ error: "Este e-mail já está cadastrado" });
      }
      const orgs = await storage.listOrganizations();
      let org = orgs.find(o => o.name.toLowerCase() === companyName.toLowerCase());
      if (!org) {
        org = await storage.createOrganization({
          name: companyName,
          cnpj: cnpj || null,
          sessionTimeoutMinutes: 30,
        });
      }
      const hashedPassword = await bcrypt.hash(password, 10);
      const username = email.split("@")[0] + "-" + Date.now().toString(36);
      const user = await storage.createUser({
        organizationId: org.id,
        username,
        email,
        password: hashedPassword,
        name,
        role: "representante_comercial",
        department: "Vendas",
        status: "active",
      });
      res.status(201).json({ success: true, message: "Conta de fornecedor criada com sucesso! Faça login para continuar." });
    } catch (error) {
      console.error("Supplier registration error:", error);
      res.status(500).json({ error: "Erro ao criar conta. Tente novamente." });
    }
  });

  app.post("/api/auth/password/forgot", async (req: Request, res: Response) => {
    try {
      const { email } = req.body;
      if (!email) {
        return res.status(400).json({ error: "E-mail é obrigatório" });
      }
      const user = await storage.getUserByEmail(email);
      if (!user) {
        return res.json({ success: true, message: "Se o e-mail estiver cadastrado, você receberá instruções para redefinir sua senha." });
      }
      const token = crypto.randomBytes(48).toString("hex");
      const expiresAt = new Date(Date.now() + 60 * 60 * 1000);
      await storage.createPasswordResetToken({
        userId: user.id,
        token,
        expiresAt,
      });
      const resetLink = `/reset-password?token=${token}`;
      res.json({ 
        success: true, 
        message: "Se o e-mail estiver cadastrado, você receberá instruções para redefinir sua senha.",
        _demo_resetLink: resetLink
      });
    } catch (error) {
      console.error("Password forgot error:", error);
      res.status(500).json({ error: "Erro ao processar solicitação" });
    }
  });

  app.post("/api/auth/password/reset", async (req: Request, res: Response) => {
    try {
      const { token, newPassword } = req.body;
      if (!token || !newPassword) {
        return res.status(400).json({ error: "Token e nova senha são obrigatórios" });
      }
      if (newPassword.length < 6) {
        return res.status(400).json({ error: "A senha deve ter no mínimo 6 caracteres" });
      }
      const resetToken = await storage.getPasswordResetToken(token);
      if (!resetToken) {
        return res.status(400).json({ error: "Token inválido ou expirado" });
      }
      if (resetToken.usedAt) {
        return res.status(400).json({ error: "Este token já foi utilizado" });
      }
      if (new Date() > resetToken.expiresAt) {
        return res.status(400).json({ error: "Token expirado. Solicite uma nova redefinição." });
      }
      const hashedPassword = await bcrypt.hash(newPassword, 10);
      await storage.updateUser(resetToken.userId, { password: hashedPassword });
      await storage.consumePasswordResetToken(token);
      res.json({ success: true, message: "Senha redefinida com sucesso! Faça login com sua nova senha." });
    } catch (error) {
      console.error("Password reset error:", error);
      res.status(500).json({ error: "Erro ao redefinir senha" });
    }
  });

  // ============ DEMO LOGIN (Acesso Rápido) ============
  // Get all demo profiles for the login page
  app.get("/api/demo/profiles", (req: Request, res: Response) => {
    res.json(DEMO_PROFILES);
  });

  function requireAppUser(req: Request, res: Response): req is Request & { appUser: NonNullable<Request['appUser']> } {
    if (!req.appUser) {
      res.status(401).json({ error: "Unauthorized" });
      return false;
    }
    return true;
  }

  function requireOrgContext(req: Request, res: Response): boolean {
    if (!req.appUser) {
      res.status(401).json({ error: "Unauthorized" });
      return false;
    }
    if (!req.organizationId) {
      res.status(403).json({ error: "No organization context" });
      return false;
    }
    return true;
  }


  // Demo login - authenticates with a demo profile (no password required)
  app.post("/api/demo/login/:profileId", async (req: Request, res: Response) => {
    try {
      const { profileId } = req.params;
      const profile = DEMO_PROFILES.find(p => p.id === profileId);
      
      if (!profile) {
        return res.status(404).json({ error: "Perfil demo não encontrado" });
      }

      // Find or create a demo organization
      const orgs = await storage.listOrganizations();
      let demoOrg = orgs.find(o => o.name === "Empresa Demo Ahlex");
      if (!demoOrg) {
        demoOrg = await storage.createOrganization({
          name: "Empresa Demo Ahlex",
          cnpj: "00.000.000/0001-00",
          sessionTimeoutMinutes: 60,
        });
      }

      // Find or create the demo user
      let demoUser = await storage.getUserByEmail(profile.email);
      if (!demoUser) {
        demoUser = await storage.createUser({
          organizationId: demoOrg.id,
          username: profile.id,
          email: profile.email,
          password: "demo123", // Not used for demo login
          name: profile.name,
          role: profile.role,
          department: profile.side === 'buyer' ? 'Compras' : 'Vendas',
          status: "active",
        });
      } else {
        // Update the role if it changed
        if (demoUser.role !== profile.role) {
          await storage.updateUser(demoUser.id, { role: profile.role });
          demoUser = { ...demoUser, role: profile.role };
        }
      }

      // For supplier profiles, ensure a supplier company exists
      if (profile.side === 'supplier') {
        const existingCompanies = await storage.listCompanies(demoOrg.id, { type: "supplier" });
        if (existingCompanies.length === 0) {
          await storage.createCompany({
            organizationId: demoOrg.id,
            name: "Fornecedor Demo Ahlex",
            type: "supplier",
            cnpj: "11222333000181",
            category: "Tecnologia",
            email: profile.email,
            phone: "+55 11 3000-0000",
            location: "São Paulo, SP",
            stateCode: "SP",
            fiscalRegime: "simples_nacional",
            status: "active",
          });
        }
      }

      // Create a demo session (bypass OIDC)
      const session = req.session as any;
      session.demoLogin = true;
      session.lastActivityAt = Date.now();
      
      const demoSub = `demo-${profile.id}`;
      await authStorage.upsertUser({
        id: demoSub,
        email: profile.email,
        firstName: profile.name.split(' ')[0],
        lastName: profile.name.split(' ').slice(1).join(' ') || '',
      });

      // Set user object for passport compatibility
      req.login({
        claims: {
          sub: demoSub,
          email: profile.email,
          first_name: profile.name.split(' ')[0],
          last_name: profile.name.split(' ').slice(1).join(' ') || '',
        },
        access_token: `demo-token-${profile.id}`,
        expires_at: Math.floor(Date.now() / 1000) + 3600, // 1 hour
      } as any, (err) => {
        if (err) {
          console.error("Demo login error:", err);
          return res.status(500).json({ error: "Erro ao fazer login demo" });
        }
        
        res.json({
          success: true,
          user: {
            id: demoUser!.id,
            email: demoUser!.email,
            name: demoUser!.name,
            role: profile.role,
          },
          redirectTo: profile.dashboard,
        });
      });
    } catch (error) {
      console.error("Demo login error:", error);
      res.status(500).json({ error: "Erro ao fazer login demo" });
    }
  });

  // ============ CURRENT USER (ME) ============
  app.get("/api/me", protectedRoute, async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      const organization = await storage.getOrganization(req.organizationId!);

      res.json({
        id: req.appUser!.id,
        email: req.appUser!.email,
        name: req.appUser!.name,
        role: req.appUser!.role,
        department: req.appUser!.department,
        organizationId: req.organizationId,
        organization: organization ? { id: organization.id, name: organization.name } : null,
      });
    } catch (error) {
      console.error("Error fetching current user:", error);
      res.status(500).json({ error: "Failed to fetch user profile" });
    }
  });

  // ============ SESSION MANAGEMENT ============
  app.get("/api/session", protectedRoute, async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      const session = req.session as any;
      const org = await storage.getOrganization(req.organizationId!);
      const timeoutMinutes = org?.sessionTimeoutMinutes ?? 30;
      const timeoutMs = timeoutMinutes * 60 * 1000;
      const warningThresholdMs = 5 * 60 * 1000; // 5 minutes before timeout
      
      const now = Date.now();
      const lastActivity = session.lastActivityAt || now;
      const expiresAt = lastActivity + timeoutMs;
      const remainingMs = Math.max(0, expiresAt - now);
      const showWarning = remainingMs > 0 && remainingMs <= warningThresholdMs;
      
      res.json({
        timeoutMinutes,
        lastActivityAt: lastActivity,
        expiresAt,
        remainingMs,
        remainingMinutes: Math.floor(remainingMs / 60000),
        remainingSeconds: Math.floor((remainingMs % 60000) / 1000),
        showWarning,
        warningThresholdMinutes: 5,
      });
    } catch (error) {
      console.error("Error fetching session info:", error);
      res.status(500).json({ error: "Failed to fetch session info" });
    }
  });

  app.post("/api/session/refresh", protectedRoute, async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      const session = req.session as any;
      const org = await storage.getOrganization(req.organizationId!);
      const timeoutMinutes = org?.sessionTimeoutMinutes ?? 30;
      const timeoutMs = timeoutMinutes * 60 * 1000;
      
      // Update last activity to extend session
      const now = Date.now();
      session.lastActivityAt = now;
      
      res.json({
        success: true,
        message: "Sessão renovada com sucesso",
        lastActivityAt: now,
        expiresAt: now + timeoutMs,
        timeoutMinutes,
      });
    } catch (error) {
      console.error("Error refreshing session:", error);
      res.status(500).json({ error: "Failed to refresh session" });
    }
  });

  // Update organization session timeout settings (admin only)
  app.patch("/api/organizations/:id/session-settings", [...protectedRoute, requireAdmin], async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      if (!requireAppUser(req, res)) return;
      if (req.organizationId !== req.params.id && !hasPermission(req.appUser!.role, 'admin:access')) {
        return res.status(403).json({ error: "Can only modify your own organization" });
      }
      
      const { sessionTimeoutMinutes } = req.body;
      
      if (!sessionTimeoutMinutes || sessionTimeoutMinutes < 5 || sessionTimeoutMinutes > 480) {
        return res.status(400).json({ 
          error: "Session timeout must be between 5 and 480 minutes (8 hours)" 
        });
      }
      
      const organization = await storage.updateOrganization(req.params.id as string, {
        sessionTimeoutMinutes,
      });
      
      if (!organization) {
        return res.status(404).json({ error: "Organization not found" });
      }
      
      res.json({
        success: true,
        message: "Configuração de timeout atualizada",
        sessionTimeoutMinutes: organization.sessionTimeoutMinutes,
      });
    } catch (error) {
      console.error("Error updating session settings:", error);
      res.status(400).json({ error: "Invalid session settings" });
    }
  });
  
  // ============ ORGANIZATIONS ============
  app.get("/api/organizations", adminRoute, async (req: Request, res: Response) => {
    try {
      const organizations = await storage.listOrganizations();
      res.json(organizations);
    } catch (error) {
      console.error("Error fetching organizations:", error);
      res.status(500).json({ error: "Failed to fetch organizations" });
    }
  });

  app.get("/api/organizations/:id", [...protectedRoute, requirePermission('organization:read')], async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      if (!requireAppUser(req, res)) return;
      // Users can only view their own organization unless admin
      if (req.organizationId !== req.params.id && !hasPermission(req.appUser!.role, 'admin:access')) {
        return res.status(403).json({ error: "Access denied" });
      }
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
  app.get("/api/users", [...protectedRoute, requirePermission('users:read')], async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      const users = await storage.getUsersByOrganization(req.organizationId!);
      res.json(users);
    } catch (error) {
      console.error("Error fetching users:", error);
      res.status(500).json({ error: "Failed to fetch users" });
    }
  });

  app.get("/api/users/:id", [...protectedRoute, requirePermission('users:read')], async (req: Request, res: Response) => {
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

  app.post("/api/users", [...protectedRoute, requirePermission('users:create')], async (req: Request, res: Response) => {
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

  app.patch("/api/users/:id", [...protectedRoute, requirePermission('users:update')], async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      if (!requireAppUser(req, res)) return;
      const existingUser = await storage.getUser(req.params.id as string);
      if (!existingUser || existingUser.organizationId !== req.organizationId) {
        return res.status(404).json({ error: "User not found" });
      }
      
      // Check if changing role requires manage_roles permission
      if (req.body.role && req.body.role !== existingUser.role) {
        if (!hasPermission(req.appUser!.role, 'users:manage_roles')) {
          return res.status(403).json({ error: "Permission to change roles required" });
        }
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
  
  app.delete("/api/users/:id", [...protectedRoute, requirePermission('users:delete')], async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      if (!requireAppUser(req, res)) return;
      const existingUser = await storage.getUser(req.params.id as string);
      if (!existingUser || existingUser.organizationId !== req.organizationId) {
        return res.status(404).json({ error: "User not found" });
      }
      
      // Prevent self-deletion
      if (existingUser.id === req.appUser!.id) {
        return res.status(400).json({ error: "Cannot delete own account" });
      }
      
      // Soft delete by setting status to 'inactive'
      const user = await storage.updateUser(req.params.id as string, { status: 'inactive' });
      res.json({ success: true, user });
    } catch (error) {
      console.error("Error deleting user:", error);
      res.status(500).json({ error: "Failed to delete user" });
    }
  });

  // ============ COMPANIES ============
  app.get("/api/companies", [...protectedRoute, requirePermission('companies:read')], async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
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

  app.get("/api/companies/:id", [...protectedRoute, requirePermission('companies:read')], async (req: Request, res: Response) => {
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

  app.post("/api/companies", [...protectedRoute, requirePermission('companies:create'), idempotencyMiddleware], async (req: Request, res: Response) => {
    try {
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

  app.patch("/api/companies/:id", [...protectedRoute, requirePermission('companies:update')], async (req: Request, res: Response) => {
    try {
      const existingCompany = await storage.getCompany(req.params.id as string);
      if (!existingCompany || existingCompany.organizationId !== req.organizationId) {
        return res.status(404).json({ error: "Company not found" });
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
  app.get("/api/cost-centers", [...protectedRoute, requirePermission('cost_centers:read')], async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      const costCenters = await storage.listCostCenters(req.organizationId!);
      res.json(costCenters);
    } catch (error) {
      console.error("Error fetching cost centers:", error);
      res.status(500).json({ error: "Failed to fetch cost centers" });
    }
  });

  app.get("/api/cost-centers/:id", [...protectedRoute, requirePermission('cost_centers:read')], async (req: Request, res: Response) => {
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

  app.post("/api/cost-centers", [...protectedRoute, requirePermission('cost_centers:create')], async (req: Request, res: Response) => {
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

  app.patch("/api/cost-centers/:id", [...protectedRoute, requirePermission('cost_centers:update')], async (req: Request, res: Response) => {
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
  app.get("/api/requests", [...protectedRoute, requirePermission('requests:read')], async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      const { status, createdById, businessUnitId } = req.query;
      
      const filters: any = {};
      if (status && typeof status === 'string') filters.status = status;
      if (createdById && typeof createdById === 'string') filters.createdById = createdById;
      
      const isAdmin = req.appUser?.role === 'admin';
      
      if (businessUnitId && typeof businessUnitId === 'string') {
        filters.businessUnitIds = [businessUnitId];
      } else if (!isAdmin && req.appUser) {
        const visibleUnits = await storage.getVisibleBusinessUnits(req.appUser.id);
        if (visibleUnits.length > 0) {
          filters.businessUnitIds = visibleUnits.map(u => u.id);
        }
      }
      
      const requests = await storage.listRequests(req.organizationId!, filters);
      res.json(requests);
    } catch (error) {
      console.error("Error fetching requests:", error);
      res.status(500).json({ error: "Failed to fetch requests" });
    }
  });

  app.get("/api/requests/:id", [...protectedRoute, requirePermission('requests:read')], async (req: Request, res: Response) => {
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

  app.post("/api/requests", [...protectedRoute, requirePermission('requests:create'), idempotencyMiddleware], async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      if (!requireAppUser(req, res)) return;
      const body = { ...req.body };
      if (typeof body.deadline === 'string') body.deadline = new Date(body.deadline);
      if (typeof body.desiredDeliveryDate === 'string') body.desiredDeliveryDate = new Date(body.desiredDeliveryDate);
      if (typeof body.estimatedValue === 'number') body.estimatedValue = String(body.estimatedValue);
      if (!body.title || typeof body.title !== 'string' || body.title.trim().length === 0) {
        return res.status(400).json({ error: "O campo 'title' é obrigatório e não pode ser vazio" });
      }
      if (!body.code) {
        const typePrefix = (body.type || "rfp").toUpperCase();
        const year = new Date().getFullYear();
        const seq = String(Date.now()).slice(-6);
        body.code = `${typePrefix}-${year}-${seq}`;
      }
      const validated = insertRequestSchema.parse({
        ...body,
        organizationId: req.organizationId,
        createdById: req.appUser!.id,
      });
      const request = await storage.createRequest(validated);
      
      // Audit log: request created
      try {
        await auditService.logFromRequest(req, "create", "request", request.id, {
          newData: request,
          description: `Requisição ${request.code} criada`
        });
      } catch (auditError) {
        console.error("Audit log error:", auditError);
      }
      
      res.status(201).json(request);
    } catch (error) {
      console.error("Error creating request:", error);
      res.status(400).json({ error: "Invalid request data" });
    }
  });

  app.patch("/api/requests/:id", [...protectedRoute, requirePermission('requests:update')], async (req: Request, res: Response) => {
    try {
      const existingRequest = await storage.getRequest(req.params.id as string);
      if (!existingRequest || existingRequest.organizationId !== req.organizationId) {
        return res.status(404).json({ error: "Request not found" });
      }
      const body = { ...req.body };
      if (typeof body.deadline === 'string') body.deadline = new Date(body.deadline);
      if (typeof body.desiredDeliveryDate === 'string') body.desiredDeliveryDate = new Date(body.desiredDeliveryDate);
      if (typeof body.estimatedValue === 'number') body.estimatedValue = String(body.estimatedValue);
      const partialSchema = insertRequestSchema.partial();
      const validated = partialSchema.parse(body);
      const request = await storage.updateRequest(req.params.id as string, validated);
      
      // Audit log: request updated
      try {
        await auditService.logFromRequest(req, "update", "request", req.params.id as string, {
          oldData: existingRequest,
          newData: request,
          description: `Requisição ${existingRequest.code} atualizada`
        });
      } catch (auditError) {
        console.error("Audit log error:", auditError);
      }
      
      res.json(request);
    } catch (error) {
      console.error("Error updating request:", error);
      res.status(400).json({ error: "Invalid request data" });
    }
  });

  app.post("/api/requests/:id/publish", [...protectedRoute, requirePermission('requests:publish')], async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      const existingRequest = await storage.getRequest(req.params.id as string);
      if (!existingRequest || existingRequest.organizationId !== req.organizationId) {
        return res.status(404).json({ error: "Request not found" });
      }

      // RF-70: Budget enforcement before publishing
      let budgetWarning: { message: string; available: number; requested: number; deficit: number } | null = null;
      const estimatedValue = parseFloat(existingRequest.estimatedValue || "0");
      if (estimatedValue > 0) {
        const budgetSettings = await storage.getBudgetSettings(req.organizationId!);
        if (budgetSettings) {
          let exceedsBudget = false;
          let currentAvailable = 0;
          let afterRequest = 0;

          if (existingRequest.costCenterId) {
            const ccBudget = await storage.calculateBudgetForRequest(req.organizationId!, existingRequest.costCenterId, estimatedValue);
            exceedsBudget = ccBudget.exceedsBudget;
            currentAvailable = ccBudget.currentAvailable;
            afterRequest = ccBudget.afterRequest;
          } else {
            const orgBudget = await storage.calculateBudgetImpact(req.organizationId!, estimatedValue);
            exceedsBudget = orgBudget.exceedsBudget;
            currentAvailable = orgBudget.currentAvailable;
            afterRequest = orgBudget.afterRequest;
          }

          if (exceedsBudget) {
            if (budgetSettings.blockOnBudgetExceeded) {
              if (budgetSettings.requireApprovalOnExceed && budgetSettings.allowOverBudgetWithApproval) {
                budgetWarning = {
                  message: "Orçamento excedido. Requer aprovação adicional.",
                  available: currentAvailable,
                  requested: estimatedValue,
                  deficit: Math.abs(afterRequest),
                };
              } else {
                return res.status(400).json({
                  error: "Orçamento insuficiente. O valor estimado desta requisição excede o saldo disponível.",
                  budgetInfo: {
                    available: currentAvailable,
                    requested: estimatedValue,
                    deficit: Math.abs(afterRequest),
                  },
                });
              }
            }
          }
        }
      }

      const request = await storage.publishRequest(req.params.id as string);
      
      if (!request) {
        return res.status(400).json({ error: "Requisição não está em rascunho ou já foi publicada" });
      }

      // Create notification for all organization users about new RFP
      if (request) {
        const notification = await storage.createNotification({
          organizationId: request.organizationId,
          userId: null, // broadcast to all org users
          type: "rfp_published",
          title: "Nova RFP Publicada",
          message: `A requisição "${request.title}" foi publicada e está aberta para propostas`,
          link: `/requests/${request.id}`,
          metadata: { requestId: request.id, code: request.code },
          read: false,
        });
        wsServer.broadcast(notification);
        
        // RF-57: Send notifications to suppliers with matching alert preferences
        try {
          const matchingAlerts = await storage.getMatchingSupplierAlerts(request);
          for (const alert of matchingAlerts) {
            const supplierNotification = await storage.createNotification({
              organizationId: request.organizationId,
              userId: alert.userId,
              type: "new_opportunity",
              title: "Nova Oportunidade Disponível",
              message: `Uma nova ${request.type.toUpperCase()} foi publicada: "${request.title}"`,
              link: `/supplier/opportunities/${request.id}`,
              metadata: { requestId: request.id, code: request.code, type: request.type },
              read: false,
            });
            wsServer.broadcast(supplierNotification);
          }
        } catch (alertError) {
          console.error("Error sending supplier alerts:", alertError);
        }
        
        // Audit log: request published
        try {
          await auditService.logFromRequest(req, "publish", "request", request.id, {
            oldData: existingRequest,
            newData: request,
            description: `Requisição ${request.code} publicada`
          });
        } catch (auditError) {
          console.error("Audit log error:", auditError);
        }
      }
      
      if (budgetWarning) {
        res.json({ ...request, budgetWarning });
      } else {
        res.json(request);
      }
    } catch (error) {
      console.error("Error publishing request:", error);
      res.status(500).json({ error: "Failed to publish request" });
    }
  });

  // ============ REQUEST ATTACHMENTS ============
  const attachmentStorageService = new ObjectStorageService();

  async function validateRequestOwnership(req: any, res: any): Promise<boolean> {
    const request = await storage.getRequest(req.params.id);
    if (!request) {
      res.status(404).json({ error: "Requisição não encontrada" });
      return false;
    }
    if (request.organizationId !== req.organizationId) {
      res.status(403).json({ error: "Sem permissão para acessar esta requisição" });
      return false;
    }
    return true;
  }

  app.post("/api/requests/:id/attachments/upload-url", ...protectedRoute, async (req, res) => {
    try {
      if (!(await validateRequestOwnership(req, res))) return;

      const { fileName } = req.body;
      if (!fileName) {
        return res.status(400).json({ error: "Nome do arquivo é obrigatório" });
      }

      const uploadURL = await attachmentStorageService.getObjectEntityUploadURL();
      const storagePath = attachmentStorageService.normalizeObjectEntityPath(uploadURL);

      res.json({ uploadURL, storagePath });
    } catch (error) {
      console.error("Error generating upload URL:", error);
      res.status(500).json({ error: "Erro ao gerar URL de upload" });
    }
  });

  app.post("/api/requests/:id/attachments", ...protectedRoute, async (req, res) => {
    try {
      if (!(await validateRequestOwnership(req, res))) return;

      const { fileName, fileSize, mimeType, storagePath } = req.body;
      if (!fileName || !storagePath) {
        return res.status(400).json({ error: "fileName e storagePath são obrigatórios" });
      }

      const attachment = await storage.createRequestAttachment({
        requestId: req.params.id,
        fileName,
        fileSize: fileSize || 0,
        mimeType: mimeType || null,
        storagePath,
        uploadedBy: req.appUser?.id || req.userId || "",
      });

      res.json(attachment);
    } catch (error) {
      console.error("Error saving attachment:", error);
      res.status(500).json({ error: "Erro ao salvar anexo" });
    }
  });

  app.get("/api/requests/:id/attachments", ...protectedRoute, async (req, res) => {
    try {
      if (!(await validateRequestOwnership(req, res))) return;

      const attachments = await storage.listRequestAttachments(req.params.id);
      res.json(attachments);
    } catch (error) {
      console.error("Error listing attachments:", error);
      res.status(500).json({ error: "Erro ao listar anexos" });
    }
  });

  app.delete("/api/requests/:id/attachments/:attachmentId", ...protectedRoute, async (req, res) => {
    try {
      if (!(await validateRequestOwnership(req, res))) return;

      const deleted = await storage.deleteRequestAttachment(req.params.attachmentId);
      if (!deleted) {
        return res.status(404).json({ error: "Anexo não encontrado" });
      }
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting attachment:", error);
      res.status(500).json({ error: "Erro ao remover anexo" });
    }
  });

  // ============ REQUEST ITEMS ============
  app.get("/api/requests/:requestId/items", [...protectedRoute, requirePermission('requests:read')], async (req: Request, res: Response) => {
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

  app.get("/api/request-items/:id", [...protectedRoute, requirePermission('requests:read')], async (req: Request, res: Response) => {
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

  app.post("/api/request-items", [...protectedRoute, requirePermission('requests:update')], async (req: Request, res: Response) => {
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

  app.patch("/api/request-items/:id", [...protectedRoute, requirePermission('requests:update')], async (req: Request, res: Response) => {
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

  app.delete("/api/request-items/:id", [...protectedRoute, requirePermission('requests:update')], async (req: Request, res: Response) => {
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
  app.get("/api/proposals", [...protectedRoute, requirePermission('proposals:read')], async (req: Request, res: Response) => {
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

  app.get("/api/proposals/:id", [...protectedRoute, requirePermission('proposals:read')], async (req: Request, res: Response) => {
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

  app.post("/api/proposals", [...protectedRoute, requirePermission('proposals:create'), idempotencyMiddleware], async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      if (!requireAppUser(req, res)) return;
      const request = await storage.getRequest(req.body.requestId);
      if (!request) {
        return res.status(404).json({ error: "Request not found" });
      }
      const validated = insertProposalSchema.parse({
        ...req.body,
        submittedById: req.appUser!.id,
      });
      const proposal = await storage.createProposal(validated);
      
      // Audit log: proposal created
      try {
        await auditService.logFromRequest(req, "create", "proposal", proposal.id, {
          newData: proposal,
          description: `Proposta ${proposal.code} criada para requisição ${request.code}`
        });
      } catch (auditError) {
        console.error("Audit log error:", auditError);
      }
      
      res.status(201).json(proposal);
    } catch (error) {
      console.error("Error creating proposal:", error);
      res.status(400).json({ error: "Invalid proposal data" });
    }
  });

  // PATCH /api/proposals/:id — update proposal fields (status changes NOT allowed here)
  // Status transitions must use dedicated endpoints:
  //   POST /api/proposals/:id/submit   (draft -> submitted)         requires proposals:submit
  //   POST /api/proposals/:id/evaluate (submitted -> under_review,
  //                                     under_review -> accepted/rejected) requires proposals:evaluate
  app.patch("/api/proposals/:id", [...protectedRoute, requirePermission('proposals:update')], async (req: Request, res: Response) => {
    try {
      const existingProposal = await storage.getProposal(req.params.id as string);
      if (!existingProposal) {
        return res.status(404).json({ error: "Proposal not found" });
      }
      const request = await storage.getRequest(existingProposal.requestId);
      if (!request || request.organizationId !== req.organizationId) {
        return res.status(403).json({ error: "Access denied" });
      }
      const { status, ...bodyWithoutStatus } = req.body;
      if (status !== undefined) {
        return res.status(400).json({
          error: "Alteração de status não é permitida via PATCH. Use POST /api/proposals/:id/submit ou POST /api/proposals/:id/evaluate."
        });
      }
      const partialSchema = insertProposalSchema.partial();
      const validated = partialSchema.parse(bodyWithoutStatus);
      const proposal = await storage.updateProposal(req.params.id as string, validated);
      res.json(proposal);
    } catch (error) {
      console.error("Error updating proposal:", error);
      res.status(400).json({ error: "Invalid proposal data" });
    }
  });

  // POST /api/proposals/:id/evaluate — controlled status transitions for proposal evaluation
  // Allowed transitions:
  //   submitted    -> under_review
  //   under_review -> accepted
  //   under_review -> rejected
  // Requires proposals:evaluate permission (comprador, aprovador, gestor, admin)
  app.post("/api/proposals/:id/evaluate", [...protectedRoute, requirePermission('proposals:evaluate')], async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      const { action, comment } = req.body;
      if (!action || !["under_review", "accepted", "rejected"].includes(action)) {
        return res.status(400).json({ error: "Ação inválida. Use: under_review, accepted ou rejected" });
      }

      const existingProposal = await storage.getProposal(req.params.id as string);
      if (!existingProposal) {
        return res.status(404).json({ error: "Proposal not found" });
      }
      const request = await storage.getRequest(existingProposal.requestId);
      if (!request || request.organizationId !== req.organizationId) {
        return res.status(403).json({ error: "Access denied" });
      }

      const allowedTransitions: Record<string, string[]> = {
        "submitted": ["under_review"],
        "under_review": ["accepted", "rejected"],
      };
      const allowed = allowedTransitions[existingProposal.status];
      if (!allowed || !allowed.includes(action)) {
        return res.status(400).json({
          error: `Transição inválida: ${existingProposal.status} -> ${action}. Transições permitidas: ${allowed?.join(", ") || "nenhuma"}`
        });
      }

      const proposal = await storage.updateProposal(req.params.id as string, { status: action });

      // Audit log
      try {
        await auditService.logFromRequest(req, "evaluate", "proposal", req.params.id as string, {
          oldData: { status: existingProposal.status },
          newData: { status: action },
          description: `Proposta ${existingProposal.code} avaliada: ${existingProposal.status} -> ${action}${comment ? ` (${comment})` : ''}`
        });
      } catch (auditError) {
        console.error("Audit log error:", auditError);
      }

      // RF-64: Auto-convert accepted proposal to order
      if (action === "accepted" && proposal) {
        try {
          if (!requireOrgContext(req, res)) return;
          const existingOrders = await storage.listOrders(req.organizationId!, { limit: 1 });
          const orderAlreadyExists = existingOrders.some(o => o.proposalId === proposal.id);
          if (orderAlreadyExists) {
            console.log(`[RF-64] Order already exists for proposal ${proposal.id}, skipping creation`);
          } else {
            const proposalItems = await storage.listProposalItems(proposal.id);
            const requestItems = await storage.listRequestItems(proposal.requestId);
            const requestItemsMap = new Map(requestItems.map(item => [item.id, item]));
            const orderCode = await storage.generateOrderCode(req.organizationId!);

            let totalAmount = 0;
            for (const item of proposalItems) {
              totalAmount += parseFloat(item.unitPrice) * item.quantity;
            }

            const company = await storage.getCompany(proposal.companyId);

            const order = await storage.createOrder({
              code: orderCode,
              organizationId: req.organizationId!,
              buyerId: req.appUser!.id,
              supplierId: proposal.companyId,
              supplierName: company?.name || "Fornecedor",
              status: "pending",
              subtotal: totalAmount.toString(),
              totalAmount: totalAmount.toString(),
              deliveryAddress: request.deliveryLocation || "Brasil",
              proposalId: proposal.id,
              requestId: request.id,
            });

            for (const item of proposalItems) {
              const requestItem = requestItemsMap.get(item.requestItemId);
              const itemTotal = parseFloat(item.unitPrice) * item.quantity;
              await storage.createOrderItem({
                orderId: order.id,
                productName: requestItem?.name || "Produto",
                productCategory: requestItem?.category || null,
                ncmCode: item.ncmCode || requestItem?.ncmCode || null,
                quantity: item.quantity,
                unitPrice: item.unitPrice,
                totalPrice: itemTotal.toString(),
              });
            }

            console.log(`[RF-64] Created order ${order.code} from accepted proposal ${proposal.code}`);

            const notification = await storage.createNotification({
              organizationId: req.organizationId!,
              userId: request.createdById,
              type: "order_created",
              title: "Pedido Criado Automaticamente",
              message: `Pedido ${order.code} foi criado a partir da proposta aceita para "${request.title}"`,
              link: `/orders/${order.id}`,
              metadata: { orderId: order.id, proposalId: proposal.id },
              read: false,
            });
            wsServer.broadcast(notification);

            console.log(`[RF-64] Order ${order.code} created successfully`);
          }
        } catch (orderError) {
          console.error("[RF-64] Error creating order from accepted proposal:", orderError);
        }
      }

      // Notify supplier about evaluation result
      if (proposal && (action === "accepted" || action === "rejected") && request) {
        try {
          if (!requireOrgContext(req, res)) return;
          const company = await storage.getCompany(proposal.companyId);
          const statusLabel = action === "accepted" ? "aceita" : "rejeitada";
          const notification = await storage.createNotification({
            organizationId: req.organizationId!,
            userId: proposal.submittedById || request.createdById,
            type: action === "accepted" ? "proposal_accepted" : "proposal_rejected",
            title: `Proposta ${statusLabel}`,
            message: `Sua proposta ${proposal.code} para "${request.title}" foi ${statusLabel}${comment ? `: ${comment}` : ''}`,
            link: `/proposals/${proposal.id}`,
            metadata: { proposalId: proposal.id, requestId: request.id },
            read: false,
          });
          wsServer.broadcast(notification);
        } catch (notifError) {
          console.error("Notification error:", notifError);
        }
      }

      res.json(proposal);
    } catch (error) {
      console.error("Error evaluating proposal:", error);
      res.status(400).json({ error: "Erro ao avaliar proposta" });
    }
  });

  app.post("/api/proposals/:id/submit", [...protectedRoute, requirePermission('proposals:submit')], async (req: Request, res: Response) => {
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
      
      // Record price history for each proposal item (RF-34)
      if (proposal) {
        try {
          const proposalItems = await storage.listProposalItems(proposal.id);
          const requestItems = await storage.listRequestItems(proposal.requestId);
          const requestItemsMap = new Map(requestItems.map(item => [item.id, item]));
          
          for (const proposalItem of proposalItems) {
            const requestItem = requestItemsMap.get(proposalItem.requestItemId);
            if (requestItem) {
              await storage.createPriceHistory({
                organizationId: request.organizationId,
                ncmCode: proposalItem.ncmCode || requestItem.ncmCode || null,
                itemName: requestItem.name,
                unitPrice: proposalItem.unitPrice,
                currency: proposal.currency || "BRL",
                companyId: proposal.companyId,
                proposalId: proposal.id,
              });
            }
          }
          console.log(`[RF-34] Recorded price history for ${proposalItems.length} items from proposal ${proposal.code}`);
        } catch (priceHistoryError) {
          console.error("[RF-34] Error recording price history:", priceHistoryError);
        }
      }
      
      // Create notification for request creator
      if (proposal && request) {
        const company = await storage.getCompany(proposal.companyId);
        const notification = await storage.createNotification({
          organizationId: request.organizationId,
          userId: request.createdById,
          type: "proposal_received",
          title: "Nova Proposta Recebida",
          message: `${company?.name || "Um fornecedor"} enviou uma proposta para "${request.title}"`,
          link: `/proposals/${proposal.id}`,
          metadata: { proposalId: proposal.id, requestId: request.id },
          read: false,
        });
        wsServer.broadcast(notification);
        
        // Audit log: proposal submitted
        try {
          await auditService.logFromRequest(req, "submit", "proposal", proposal.id, {
            oldData: existingProposal,
            newData: proposal,
            description: `Proposta ${proposal.code} submetida para requisição ${request.code}`
          });
        } catch (auditError) {
          console.error("Audit log error:", auditError);
        }
      }
      
      res.json(proposal);
    } catch (error) {
      console.error("Error submitting proposal:", error);
      res.status(500).json({ error: "Failed to submit proposal" });
    }
  });

  // ============ PROPOSAL ITEMS ============
  app.get("/api/proposals/:proposalId/items", [...protectedRoute, requirePermission('proposals:read')], async (req: Request, res: Response) => {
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

  app.get("/api/proposal-items/:id", [...protectedRoute, requirePermission('proposals:read')], async (req: Request, res: Response) => {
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

  app.post("/api/proposal-items", [...protectedRoute, requirePermission('proposals:update')], async (req: Request, res: Response) => {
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

  app.patch("/api/proposal-items/:id", [...protectedRoute, requirePermission('proposals:update')], async (req: Request, res: Response) => {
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

  app.delete("/api/proposal-items/:id", [...protectedRoute, requirePermission('proposals:update')], async (req: Request, res: Response) => {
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
  app.get("/api/evaluations", [...protectedRoute, requirePermission('proposals:evaluate')], async (req: Request, res: Response) => {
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

  app.get("/api/evaluations/:id", [...protectedRoute, requirePermission('proposals:evaluate')], async (req: Request, res: Response) => {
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

  app.get("/api/proposals/:proposalId/evaluation", [...protectedRoute, requirePermission('proposals:evaluate')], async (req: Request, res: Response) => {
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

  app.post("/api/evaluations", [...protectedRoute, requirePermission('proposals:evaluate')], async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      if (!requireAppUser(req, res)) return;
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

  app.patch("/api/evaluations/:id", [...protectedRoute, requirePermission('proposals:evaluate')], async (req: Request, res: Response) => {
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

  // ============ AI-ASSISTED RFP GENERATION ============
  
  // Schema for AI-generated RFP request
  const aiRfpRequestSchema = z.object({
    description: z.string().min(10, "Descrição deve ter pelo menos 10 caracteres"),
    type: z.enum(["rfp", "rfq", "rfi"]).optional().default("rfp"),
  });

  // Schema for AI-generated items
  const aiGeneratedItemSchema = z.object({
    name: z.string(),
    description: z.string(),
    category: z.string(),
    ncmCode: z.string().optional(),
    quantity: z.number().int().positive(),
    unit: z.string(),
    targetPrice: z.number().optional(),
    specifications: z.record(z.string()).optional(),
  });

  const aiGeneratedRfpSchema = z.object({
    title: z.string(),
    description: z.string(),
    items: z.array(aiGeneratedItemSchema),
    suggestedDeadlineDays: z.number().int().positive().optional(),
    suggestedDeliveryDays: z.number().int().positive().optional(),
  });

  app.post("/api/ai/generate-rfp", protectedRoute, async (req: Request, res: Response) => {
    try {
      const { description, type } = aiRfpRequestSchema.parse(req.body);

      const systemPrompt = `Você é um especialista em compras corporativas (procurement) brasileiro. 
Sua tarefa é transformar uma descrição de necessidade de compra em uma requisição de compra estruturada (RFP/RFQ/RFI).

IMPORTANTE:
- Responda SOMENTE em português brasileiro
- Use códigos NCM reais quando possível (ex: 8471.30.19 para notebooks, 9403.30.00 para móveis de escritório)
- Preços de referência devem ser em Reais (BRL) e realistas para o mercado brasileiro
- Unidades devem ser em português (Unidade, Caixa, Metro, Kg, Litro, etc.)
- Categorias devem ser claras: "Informática", "Mobiliário", "Material de Escritório", "Serviços", etc.

Retorne APENAS um objeto JSON válido no seguinte formato, sem explicações adicionais:
{
  "title": "Título conciso da requisição",
  "description": "Descrição detalhada da necessidade incluindo contexto e requisitos",
  "items": [
    {
      "name": "Nome do item",
      "description": "Descrição detalhada do item",
      "category": "Categoria do item",
      "ncmCode": "XXXX.XX.XX",
      "quantity": 1,
      "unit": "Unidade",
      "targetPrice": 1000.00,
      "specifications": {"especificação1": "valor1"}
    }
  ],
  "suggestedDeadlineDays": 15,
  "suggestedDeliveryDays": 30
}`;

      const userPrompt = `Crie uma requisição de compra do tipo ${type.toUpperCase()} baseada na seguinte descrição:

"${description}"

Extraia todos os itens necessários, sugira quantidades razoáveis se não especificadas, e estime preços de mercado para referência.`;

      const completion = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        temperature: 0.3,
        max_tokens: 2000,
        response_format: { type: "json_object" },
      });

      const responseContent = completion.choices[0]?.message?.content;
      if (!responseContent) {
        return res.status(500).json({ error: "Não foi possível gerar a requisição" });
      }

      let parsedResponse;
      try {
        parsedResponse = JSON.parse(responseContent);
      } catch (parseError) {
        console.error("Error parsing AI response:", parseError, responseContent);
        return res.status(500).json({ error: "Resposta da IA inválida" });
      }

      // Validate the response structure
      const validatedRfp = aiGeneratedRfpSchema.parse(parsedResponse);

      res.json({
        success: true,
        rfp: validatedRfp,
        type,
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        console.error("Validation error:", error.errors);
        return res.status(400).json({ 
          error: "Dados de entrada inválidos", 
          details: error.errors 
        });
      }
      console.error("Error generating RFP with AI:", error);
      res.status(500).json({ error: "Falha ao gerar requisição com IA" });
    }
  });

  // ============ AI CHAT ASSISTANT ============

  const aiChatSchema = z.object({
    messages: z.array(z.object({
      role: z.enum(['user', 'ai']),
      content: z.string(),
    })),
  });

  app.post("/api/ai/chat", protectedRoute, async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      const { messages } = aiChatSchema.parse(req.body);

      const systemPrompt = `Você é o Ahlex AI, assistente inteligente de compras corporativas da plataforma Ahlex E-proc.
Seu papel é ajudar compradores e gestores brasileiros com tarefas de procurement.

CAPACIDADES:
- Ajudar a criar requisições de compra (RFP, RFQ, RFI)
- Sugerir especificações técnicas de produtos
- Orientar sobre processos de licitação e compras
- Responder dúvidas sobre funcionalidades da plataforma
- Auxiliar na análise de propostas de fornecedores
- Dar dicas sobre negociação com fornecedores
- Explicar códigos NCM e regulamentações fiscais brasileiras

REGRAS:
- Sempre responda em português brasileiro
- Seja conciso e direto nas respostas
- Use linguagem profissional mas acessível
- Quando o usuário pedir para criar uma requisição, oriente-o passo a passo
- Sugira usar a página "Nova Requisição" quando apropriado
- Forneça exemplos práticos quando possível
- Se não souber algo específico, seja honesto e sugira alternativas`;

      const openaiMessages = [
        { role: "system" as const, content: systemPrompt },
        ...messages.map(m => ({
          role: (m.role === 'ai' ? 'assistant' : 'user') as 'assistant' | 'user',
          content: m.content,
        })),
      ];

      const completion = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: openaiMessages,
        temperature: 0.7,
        max_tokens: 1000,
      });

      const responseContent = completion.choices[0]?.message?.content;
      if (!responseContent) {
        return res.status(500).json({ error: "Não foi possível gerar resposta" });
      }

      res.json({ response: responseContent });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Dados inválidos", details: error.errors });
      }
      console.error("AI chat error:", error);
      res.status(500).json({ error: "Erro ao processar mensagem" });
    }
  });

  // ============ AI NEGOTIATION ENDPOINTS ============

  const analyzeProposalSchema = z.object({
    proposalId: z.string().min(1),
  });

  app.post("/api/ai/analyze-proposal", [...protectedRoute, requirePermission('proposals:read')], async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      const { proposalId } = analyzeProposalSchema.parse(req.body);
      const organizationId = req.organizationId!;

      const proposal = await storage.getProposal(proposalId);
      if (!proposal) {
        return res.status(404).json({ error: "Proposta não encontrada" });
      }

      const [proposalItemsList, request] = await Promise.all([
        storage.listProposalItems(proposalId),
        storage.getRequest(proposal.requestId),
      ]);

      if (!request) {
        return res.status(404).json({ error: "Requisição não encontrada" });
      }

      if (request.organizationId !== organizationId) {
        return res.status(403).json({ error: "Acesso negado" });
      }

      const [requestItemsList, company] = await Promise.all([
        storage.listRequestItems(proposal.requestId),
        storage.getCompany(proposal.companyId),
      ]);

      const benchmarks: Record<string, any> = {};
      for (const item of requestItemsList) {
        if (item.ncmCode) {
          try {
            const avg = await storage.getAveragePriceByNcm(organizationId, item.ncmCode);
            if (avg) {
              benchmarks[item.name] = avg;
            }
          } catch {}
        }
      }

      const itemsDetail = proposalItemsList.map((pi) => {
        const ri = requestItemsList.find((r) => r.id === pi.requestItemId);
        return {
          itemName: ri?.name || "Item",
          description: ri?.description || "",
          quantity: pi.quantity,
          unitPrice: pi.unitPrice,
          totalPrice: pi.totalPrice,
          ncmCode: pi.ncmCode || ri?.ncmCode || "",
          estimatedPrice: ri?.targetPrice || null,
          benchmark: ri ? benchmarks[ri.name] || null : null,
        };
      });

      const systemPrompt = `Você é um especialista sênior em compras corporativas (procurement) brasileiro.
Analise a proposta de fornecedor abaixo e forneça uma análise detalhada para o comprador.

Considere:
- Competitividade de preços (compare com valores estimados e benchmarks quando disponíveis)
- Condições de pagamento
- Frete e entrega
- Implicações fiscais
- Pontuação geral (1-10)
- Pontos de negociação (o que pode ser melhorado)
- Riscos identificados
- Pontos fortes

Retorne SOMENTE um objeto JSON válido no seguinte formato:
{
  "overallScore": 7,
  "summary": "Resumo geral da análise...",
  "priceAnalysis": {
    "assessment": "competitivo|acima_mercado|abaixo_mercado",
    "details": "Detalhes da análise de preços..."
  },
  "itemAnalysis": [
    { "itemName": "Nome do item", "proposedPrice": 100, "assessment": "Avaliação do preço", "suggestion": "Sugestão de negociação" }
  ],
  "negotiationPoints": [
    { "area": "preço|prazo|frete|pagamento", "priority": "alta|media|baixa", "suggestion": "Sugestão específica" }
  ],
  "risks": [
    { "description": "Descrição do risco", "severity": "alta|media|baixa" }
  ],
  "strengths": ["Ponto forte 1", "Ponto forte 2"]
}`;

      const userPrompt = `Analise esta proposta:

Fornecedor: ${company?.name || "N/A"} (CNPJ: ${company?.cnpj || "N/A"}, UF: ${company?.stateCode || "N/A"}, Regime: ${company?.fiscalRegime || "N/A"})
Requisição: ${request.title} (${request.code})
Valor Total: R$ ${proposal.totalAmount}
Frete: ${proposal.freightType || "N/A"} - R$ ${proposal.freightCost || "0"}
Pagamento: ${proposal.paymentTerms || "N/A"}
Validade: ${proposal.validUntil || "N/A"}
Observações: ${proposal.remarks || "Nenhuma"}

Itens da proposta:
${itemsDetail.map((item, i) => `${i + 1}. ${item.itemName}: Qtd ${item.quantity} x R$ ${item.unitPrice} = R$ ${item.totalPrice} (NCM: ${item.ncmCode || "N/A"})${item.estimatedPrice ? ` | Estimado: R$ ${item.estimatedPrice}` : ""}${item.benchmark ? ` | Benchmark: Média R$ ${item.benchmark.avgPrice}, Min R$ ${item.benchmark.minPrice}, Max R$ ${item.benchmark.maxPrice}` : ""}`).join("\n")}

Impostos totais - ICMS: R$ ${proposal.totalIcms || "0"}, IPI: R$ ${proposal.totalIpi || "0"}, PIS: R$ ${proposal.totalPis || "0"}, COFINS: R$ ${proposal.totalCofins || "0"}
Total com impostos: R$ ${proposal.totalWithTaxes || proposal.totalAmount}`;

      const completion = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        temperature: 0.3,
        max_tokens: 3000,
        response_format: { type: "json_object" },
      });

      const responseContent = completion.choices[0]?.message?.content;
      if (!responseContent) {
        return res.status(500).json({ error: "Não foi possível analisar a proposta" });
      }

      let parsedResponse;
      try {
        parsedResponse = JSON.parse(responseContent);
      } catch {
        return res.status(500).json({ error: "Resposta da IA inválida" });
      }

      res.json(parsedResponse);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Dados de entrada inválidos", details: error.errors });
      }
      console.error("Error analyzing proposal with AI:", error);
      res.status(500).json({ error: "Falha ao analisar proposta com IA" });
    }
  });

  const suggestCounterofferSchema = z.object({
    proposalId: z.string().min(1),
    instructions: z.string().min(1),
  });

  app.post("/api/ai/suggest-counteroffer", [...protectedRoute, requirePermission('proposals:read')], async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      const { proposalId, instructions } = suggestCounterofferSchema.parse(req.body);

      const organizationId = req.organizationId!;

      const proposal = await storage.getProposal(proposalId);
      if (!proposal) {
        return res.status(404).json({ error: "Proposta não encontrada" });
      }

      const [proposalItemsList, request] = await Promise.all([
        storage.listProposalItems(proposalId),
        storage.getRequest(proposal.requestId),
      ]);

      if (!request) {
        return res.status(404).json({ error: "Requisição não encontrada" });
      }

      if (request.organizationId !== organizationId) {
        return res.status(403).json({ error: "Acesso negado" });
      }

      const [requestItemsList, company] = await Promise.all([
        storage.listRequestItems(proposal.requestId),
        storage.getCompany(proposal.companyId),
      ]);

      const itemsDetail = proposalItemsList.map((pi) => {
        const ri = requestItemsList.find((r) => r.id === pi.requestItemId);
        return {
          itemName: ri?.name || "Item",
          quantity: pi.quantity,
          unitPrice: pi.unitPrice,
          totalPrice: pi.totalPrice,
        };
      });

      const systemPrompt = `Você é um especialista sênior em negociação de compras corporativas brasileiro.
O comprador deseja gerar uma contraproposta baseada em suas instruções.

Retorne SOMENTE um objeto JSON válido no seguinte formato:
{
  "summary": "Resumo da contraproposta sugerida...",
  "suggestedChanges": [
    { "area": "preço|frete|prazo|pagamento", "original": "valor original", "suggested": "valor sugerido", "justification": "Justificativa para a mudança" }
  ],
  "argumentationScript": "Texto completo sugerido para o comprador usar na negociação com o fornecedor...",
  "estimatedSavings": "R$ X.XXX,XX",
  "confidenceLevel": "alta|media|baixa"
}`;

      const userPrompt = `Proposta atual:
Fornecedor: ${company?.name || "N/A"}
Valor Total: R$ ${proposal.totalAmount}
Frete: ${proposal.freightType || "N/A"} - R$ ${proposal.freightCost || "0"}
Pagamento: ${proposal.paymentTerms || "N/A"}

Itens:
${itemsDetail.map((item, i) => `${i + 1}. ${item.itemName}: Qtd ${item.quantity} x R$ ${item.unitPrice} = R$ ${item.totalPrice}`).join("\n")}

Instruções do comprador para negociação:
"${instructions}"

Gere uma contraproposta detalhada baseada nas instruções acima.`;

      const completion = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        temperature: 0.3,
        max_tokens: 3000,
        response_format: { type: "json_object" },
      });

      const responseContent = completion.choices[0]?.message?.content;
      if (!responseContent) {
        return res.status(500).json({ error: "Não foi possível gerar a contraproposta" });
      }

      let parsedResponse;
      try {
        parsedResponse = JSON.parse(responseContent);
      } catch {
        return res.status(500).json({ error: "Resposta da IA inválida" });
      }

      res.json(parsedResponse);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Dados de entrada inválidos", details: error.errors });
      }
      console.error("Error generating counteroffer with AI:", error);
      res.status(500).json({ error: "Falha ao gerar contraproposta com IA" });
    }
  });

  const negotiationStrategySchema = z.object({
    proposalId: z.string().min(1),
  });

  app.post("/api/ai/negotiation-strategy", [...protectedRoute, requirePermission('proposals:read')], async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      const { proposalId } = negotiationStrategySchema.parse(req.body);

      const organizationId = req.organizationId!;

      const proposal = await storage.getProposal(proposalId);
      if (!proposal) {
        return res.status(404).json({ error: "Proposta não encontrada" });
      }

      const [proposalItemsList, request] = await Promise.all([
        storage.listProposalItems(proposalId),
        storage.getRequest(proposal.requestId),
      ]);

      if (!request) {
        return res.status(404).json({ error: "Requisição não encontrada" });
      }

      if (request.organizationId !== organizationId) {
        return res.status(403).json({ error: "Acesso negado" });
      }

      const [requestItemsList, allProposals, company] = await Promise.all([
        storage.listRequestItems(proposal.requestId),
        storage.listProposals(proposal.requestId),
        storage.getCompany(proposal.companyId),
      ]);

      const otherProposals = allProposals.filter((p) => p.id !== proposalId);

      const competitiveContext = otherProposals.length > 0
        ? otherProposals.map((p, i) => `Proposta ${i + 1}: R$ ${p.totalAmount} (Status: ${p.status})`).join("\n")
        : "Nenhuma outra proposta recebida para esta requisição.";

      const itemsDetail = proposalItemsList.map((pi) => {
        const ri = requestItemsList.find((r) => r.id === pi.requestItemId);
        return `${ri?.name || "Item"}: Qtd ${pi.quantity} x R$ ${pi.unitPrice} = R$ ${pi.totalPrice}`;
      });

      const systemPrompt = `Você é um estrategista sênior de compras corporativas brasileiro.
Analise a proposta e o contexto competitivo para recomendar a melhor estratégia de negociação.

Retorne SOMENTE um objeto JSON válido no seguinte formato:
{
  "recommendation": "aceitar|contrapropor|buscar_alternativas",
  "reasoning": "Justificativa detalhada para a recomendação...",
  "competitivePosition": "melhor|mediana|pior",
  "marketContext": "Análise do contexto de mercado e posição competitiva...",
  "nextSteps": ["Passo 1", "Passo 2", "Passo 3"],
  "alternativeSuppliers": "Considerações sobre buscar outros fornecedores ou manter este..."
}`;

      const userPrompt = `Proposta em análise:
Fornecedor: ${company?.name || "N/A"}
Valor Total: R$ ${proposal.totalAmount}
Frete: ${proposal.freightType || "N/A"} - R$ ${proposal.freightCost || "0"}
Pagamento: ${proposal.paymentTerms || "N/A"}
Status: ${proposal.status}

Itens:
${itemsDetail.join("\n")}

Contexto competitivo (outras propostas para a mesma requisição "${request.title}"):
${competitiveContext}

Total de propostas recebidas: ${allProposals.length}

Determine a melhor estratégia de negociação.`;

      const completion = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        temperature: 0.3,
        max_tokens: 3000,
        response_format: { type: "json_object" },
      });

      const responseContent = completion.choices[0]?.message?.content;
      if (!responseContent) {
        return res.status(500).json({ error: "Não foi possível gerar a estratégia" });
      }

      let parsedResponse;
      try {
        parsedResponse = JSON.parse(responseContent);
      } catch {
        return res.status(500).json({ error: "Resposta da IA inválida" });
      }

      res.json(parsedResponse);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Dados de entrada inválidos", details: error.errors });
      }
      console.error("Error generating negotiation strategy with AI:", error);
      res.status(500).json({ error: "Falha ao gerar estratégia de negociação com IA" });
    }
  });

  // Schema for saving AI-generated RFP
  const saveAiRfpSchema = z.object({
    rfp: z.object({
      title: z.string().min(1, "Título é obrigatório"),
      description: z.string().optional(),
      items: z.array(z.object({
        name: z.string().min(1, "Nome do item é obrigatório"),
        description: z.string().optional(),
        category: z.string().optional(),
        ncmCode: z.string().optional().nullable(),
        quantity: z.number().int().positive("Quantidade deve ser positiva"),
        unit: z.string().default("Unidade"),
        targetPrice: z.number().optional().nullable(),
        specifications: z.record(z.string()).optional().nullable(),
      })).min(1, "Pelo menos um item é necessário"),
    }),
    type: z.enum(["rfp", "rfq", "rfi"]).optional().default("rfp"),
    costCenterId: z.string().optional().nullable(),
    deadline: z.string().optional().nullable(),
    desiredDeliveryDate: z.string().optional().nullable(),
    deliveryLocation: z.string().optional().nullable(),
  });

  // Save AI-generated RFP to database
  app.post("/api/ai/save-rfp", protectedRoute, async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      // Validate request body with Zod
      const validated = saveAiRfpSchema.parse(req.body);
      const { rfp, type, costCenterId, deadline, desiredDeliveryDate, deliveryLocation } = validated;

      const code = await storage.generateRequestCode(req.organizationId!);

      // Create the request using validated data
      const requestData = {
        organizationId: req.organizationId!,
        createdById: req.appUser!.id,
        code,
        title: rfp.title,
        description: rfp.description || null,
        type: type,
        costCenterId: costCenterId || null,
        currency: "BRL",
        deadline: deadline ? new Date(deadline) : null,
        desiredDeliveryDate: desiredDeliveryDate ? new Date(desiredDeliveryDate) : null,
        deliveryLocation: deliveryLocation || null,
        visibility: "private",
        status: "draft",
      };

      const createdRequest = await storage.createRequest(requestData);

      // Create request items with validated data
      const createdItems = [];
      for (const item of rfp.items) {
        const itemData = {
          requestId: createdRequest.id,
          name: item.name,
          description: item.description || null,
          category: item.category || null,
          ncmCode: item.ncmCode || null,
          quantity: item.quantity,
          unit: item.unit || "Unidade",
          targetPrice: item.targetPrice ? String(item.targetPrice) : null,
          specifications: item.specifications || null,
        };
        const createdItem = await storage.createRequestItem(itemData);
        createdItems.push(createdItem);
      }

      res.json({
        success: true,
        request: createdRequest,
        items: createdItems,
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        console.error("Validation error in save-rfp:", error.errors);
        return res.status(400).json({ 
          error: "Dados da requisição inválidos", 
          details: error.errors 
        });
      }
      console.error("Error saving AI-generated RFP:", error);
      res.status(500).json({ error: "Falha ao salvar requisição" });
    }
  });

  // ============ NOTIFICATIONS ============
  
  // Get notifications for current user
  app.get("/api/notifications", isAuthenticated, requireOrganization, async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      const { unreadOnly } = req.query;
      const notifications = await storage.listNotifications(
        req.organizationId!,
        req.appUser!.id,
        unreadOnly === "true"
      );
      res.json(notifications);
    } catch (error) {
      console.error("Error fetching notifications:", error);
      res.status(500).json({ error: "Failed to fetch notifications" });
    }
  });

  // Get unread count
  app.get("/api/notifications/count", isAuthenticated, requireOrganization, async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      const count = await storage.getUnreadCount(req.organizationId!, req.appUser!.id);
      res.json({ count });
    } catch (error) {
      console.error("Error fetching notification count:", error);
      res.status(500).json({ error: "Failed to fetch notification count" });
    }
  });

  // Mark notification as read
  app.patch("/api/notifications/:id/read", isAuthenticated, requireOrganization, async (req: Request, res: Response) => {
    try {
      const notificationId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
      const notification = await storage.markNotificationRead(notificationId);
      if (!notification) {
        return res.status(404).json({ error: "Notification not found" });
      }
      res.json(notification);
    } catch (error) {
      console.error("Error marking notification as read:", error);
      res.status(500).json({ error: "Failed to mark notification as read" });
    }
  });

  // Mark all notifications as read
  app.post("/api/notifications/read-all", isAuthenticated, requireOrganization, async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      const count = await storage.markAllNotificationsRead(req.organizationId!, req.appUser!.id);
      res.json({ success: true, count });
    } catch (error) {
      console.error("Error marking all notifications as read:", error);
      res.status(500).json({ error: "Failed to mark all notifications as read" });
    }
  });

  // Create notification (internal use, but exposed for testing)
  app.post("/api/notifications", isAuthenticated, requireOrganization, async (req: Request, res: Response) => {
    try {
      const validatedData = insertNotificationSchema.parse({
        ...req.body,
        organizationId: req.organizationId,
      });
      
      const notification = await storage.createNotification(validatedData);
      
      // Broadcast via WebSocket
      wsServer.broadcast(notification);
      
      res.status(201).json(notification);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid notification data", details: error.errors });
      }
      console.error("Error creating notification:", error);
      res.status(500).json({ error: "Failed to create notification" });
    }
  });

  // ============ ADVANCED SEARCH (RF-105 to RF-111) ============

  const searchQuerySchema = z.object({
    q: z.string().min(2),
    categories: z.string().optional(),
    status: z.string().optional(),
    dateFrom: z.string().optional(),
    dateTo: z.string().optional(),
    limit: z.coerce.number().int().min(1).max(100).default(20),
    offset: z.coerce.number().int().min(0).default(0),
  });

  app.get("/api/search/autocomplete", protectedRoute, async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      const q = (req.query.q as string || "").trim();
      if (q.length < 2) return res.json({ suggestions: [] });
      
      const organizationId = req.organizationId!;
      
      await db.execute(sql`SET pg_trgm.similarity_threshold = 0.1`);
      
      const suggestions: Array<{text: string, type: string, id: string, url: string, meta?: string}> = [];
      
      const productResults = await db.execute(sql`
        SELECT pc.id, pc.name, pc.sku, pc.category, pc.ncm_code, pc.base_price,
               similarity(COALESCE(pc.name, ''), ${q}) AS name_score,
               c.name AS supplier_name
        FROM product_catalog pc
        LEFT JOIN companies c ON pc.supplier_id = c.id
        WHERE pc.organization_id = ${organizationId}
          AND pc.is_active = true
          AND (
            pc.name % ${q} OR pc.name ILIKE ${'%' + q + '%'}
            OR pc.sku % ${q} OR pc.sku ILIKE ${'%' + q + '%'}
            OR pc.ncm_code ILIKE ${'%' + q + '%'}
            OR pc.description % ${q} OR pc.description ILIKE ${'%' + q + '%'}
          )
        ORDER BY name_score DESC
        LIMIT 8
      `);
      
      for (const row of productResults.rows as any[]) {
        suggestions.push({
          text: row.name,
          type: 'product',
          id: row.id,
          url: `/catalog`,
          meta: row.sku ? `SKU: ${row.sku}` : row.category || undefined,
        });
      }
      
      const companyResults = await db.execute(sql`
        SELECT c.id, c.name, c.category, c.cnpj,
               similarity(COALESCE(c.name, ''), ${q}) AS name_score
        FROM companies c
        WHERE c.organization_id = ${organizationId}
          AND (
            c.name % ${q} OR c.name ILIKE ${'%' + q + '%'}
            OR c.cnpj ILIKE ${'%' + q + '%'}
          )
        ORDER BY name_score DESC
        LIMIT 4
      `);
      
      for (const row of companyResults.rows as any[]) {
        suggestions.push({
          text: row.name,
          type: 'company',
          id: row.id,
          url: `/companies/${row.id}`,
          meta: row.category || undefined,
        });
      }
      
      const requestResults = await db.execute(sql`
        SELECT r.id, r.code, r.title,
               similarity(COALESCE(r.title, ''), ${q}) AS name_score
        FROM requests r
        WHERE r.organization_id = ${organizationId}
          AND (
            r.title % ${q} OR r.title ILIKE ${'%' + q + '%'}
            OR r.code % ${q} OR r.code ILIKE ${'%' + q + '%'}
          )
        ORDER BY name_score DESC
        LIMIT 4
      `);
      
      for (const row of requestResults.rows as any[]) {
        suggestions.push({
          text: row.title || row.code,
          type: 'request',
          id: row.id,
          url: `/requests/${row.id}`,
          meta: row.code || undefined,
        });
      }
      
      res.json({ suggestions: suggestions.slice(0, 10) });
    } catch (error) {
      console.error("Error in autocomplete:", error);
      res.json({ suggestions: [] });
    }
  });

  app.get("/api/search/facets", protectedRoute, async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      const organizationId = req.organizationId!;
      const q = (req.query.q as string || "").trim();
      
      const categoryResult = await db.execute(sql`
        SELECT category, COUNT(*) as count
        FROM product_catalog
        WHERE organization_id = ${organizationId} AND is_active = true
          ${q.length >= 2 ? sql`AND (name ILIKE ${'%' + q + '%'} OR description ILIKE ${'%' + q + '%'} OR sku ILIKE ${'%' + q + '%'} OR ncm_code ILIKE ${'%' + q + '%'})` : sql``}
        GROUP BY category
        ORDER BY count DESC
      `);
      
      const supplierResult = await db.execute(sql`
        SELECT c.id, c.name, COUNT(*) as count
        FROM product_catalog pc
        JOIN companies c ON pc.supplier_id = c.id
        WHERE pc.organization_id = ${organizationId} AND pc.is_active = true
          ${q.length >= 2 ? sql`AND (pc.name ILIKE ${'%' + q + '%'} OR pc.description ILIKE ${'%' + q + '%'} OR pc.sku ILIKE ${'%' + q + '%'})` : sql``}
        GROUP BY c.id, c.name
        ORDER BY count DESC
      `);
      
      const priceResult = await db.execute(sql`
        SELECT MIN(CAST(base_price AS numeric)) as min_price, MAX(CAST(base_price AS numeric)) as max_price
        FROM product_catalog
        WHERE organization_id = ${organizationId} AND is_active = true
          ${q.length >= 2 ? sql`AND (name ILIKE ${'%' + q + '%'} OR description ILIKE ${'%' + q + '%'} OR sku ILIKE ${'%' + q + '%'})` : sql``}
      `);
      
      const subcategoryResult = await db.execute(sql`
        SELECT category, subcategory, COUNT(*) as count
        FROM product_catalog
        WHERE organization_id = ${organizationId} AND is_active = true
          ${q.length >= 2 ? sql`AND (name ILIKE ${'%' + q + '%'} OR description ILIKE ${'%' + q + '%'} OR sku ILIKE ${'%' + q + '%'})` : sql``}
        GROUP BY category, subcategory
        ORDER BY category, subcategory
      `);
      
      const priceRow = priceResult.rows[0] as any;
      
      res.json({
        categories: (categoryResult.rows as any[]).map(r => ({ name: r.category, count: parseInt(r.count) })),
        subcategories: (subcategoryResult.rows as any[]).map(r => ({ category: r.category, subcategory: r.subcategory, count: parseInt(r.count) })),
        suppliers: (supplierResult.rows as any[]).map(r => ({ id: r.id, name: r.name, count: parseInt(r.count) })),
        priceRange: {
          min: priceRow ? parseFloat(priceRow.min_price || 0) : 0,
          max: priceRow ? parseFloat(priceRow.max_price || 0) : 0,
        },
      });
    } catch (error) {
      console.error("Error fetching facets:", error);
      res.status(500).json({ error: "Failed to fetch facets" });
    }
  });

  app.get("/api/search", [...protectedRoute, requireAnyPermission('requests:read', 'proposals:read', 'companies:read')], async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      const parsed = searchQuerySchema.safeParse(req.query);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid search parameters", details: parsed.error.errors });
      }

      const { q, categories, status, dateFrom, dateTo, limit, offset } = parsed.data;
      const organizationId = req.organizationId!;

      const selectedCategories = categories
        ? categories.split(',').map(c => c.trim()).filter(c => ['requests', 'proposals', 'companies', 'products', 'items'].includes(c))
        : ['requests', 'proposals', 'companies', 'products', 'items'];

      if (selectedCategories.length === 0) {
        return res.status(400).json({ error: "No valid categories specified" });
      }

      await db.execute(sql`SET pg_trgm.similarity_threshold = 0.1`);

      const allResults: any[] = [];

      const queries: Promise<void>[] = [];

      if (selectedCategories.includes('requests')) {
        const statusF = status ? sql`AND r.status = ${status}` : sql``;
        const dateFromF = dateFrom ? sql`AND r.created_at >= ${dateFrom}::timestamp` : sql``;
        const dateToF = dateTo ? sql`AND r.created_at <= ${dateTo}::timestamp` : sql``;

        queries.push(
          db.execute(sql`
            SELECT
              r.id, r.code, r.title, r.description, r.type, r.status, r.deadline, r.created_at,
              GREATEST(
                similarity(COALESCE(r.title, ''), ${q}),
                similarity(COALESCE(r.description, ''), ${q}),
                similarity(COALESCE(r.code, ''), ${q})
              ) AS score
            FROM requests r
            WHERE r.organization_id = ${organizationId}
              AND (
                r.title % ${q} OR r.title ILIKE ${'%' + q + '%'}
                OR r.description % ${q} OR r.description ILIKE ${'%' + q + '%'}
                OR r.code % ${q} OR r.code ILIKE ${'%' + q + '%'}
              )
              ${statusF}
              ${dateFromF}
              ${dateToF}
            ORDER BY score DESC
          `).then(result => {
            for (const r of result.rows) {
              const row = r as any;
              allResults.push({
                type: 'request',
                id: row.id,
                title: row.title || row.code,
                subtitle: `${row.type?.toUpperCase()} - ${row.status} - ${row.code}`,
                score: parseFloat(row.score as string),
                url: `/requests/${row.id}`,
                data: {
                  id: row.id,
                  code: row.code,
                  title: row.title,
                  description: row.description,
                  type: row.type,
                  status: row.status,
                  deadline: row.deadline,
                  createdAt: row.created_at,
                },
              });
            }
          })
        );
      }

      if (selectedCategories.includes('proposals')) {
        const statusF = status ? sql`AND p.status = ${status}` : sql``;
        const dateFromF = dateFrom ? sql`AND p.created_at >= ${dateFrom}::timestamp` : sql``;
        const dateToF = dateTo ? sql`AND p.created_at <= ${dateTo}::timestamp` : sql``;

        queries.push(
          db.execute(sql`
            SELECT
              p.id, p.code, p.total_amount, p.status, p.created_at,
              c.name AS company_name,
              GREATEST(
                similarity(COALESCE(p.code, ''), ${q}),
                similarity(COALESCE(p.remarks, ''), ${q}),
                similarity(COALESCE(p.payment_terms, ''), ${q}),
                similarity(COALESCE(c.name, ''), ${q})
              ) AS score
            FROM proposals p
            JOIN requests r ON p.request_id = r.id
            LEFT JOIN companies c ON p.company_id = c.id
            WHERE r.organization_id = ${organizationId}
              AND (
                p.code % ${q} OR p.code ILIKE ${'%' + q + '%'}
                OR p.remarks % ${q} OR p.remarks ILIKE ${'%' + q + '%'}
                OR p.payment_terms % ${q} OR p.payment_terms ILIKE ${'%' + q + '%'}
                OR c.name % ${q} OR c.name ILIKE ${'%' + q + '%'}
              )
              ${statusF}
              ${dateFromF}
              ${dateToF}
            ORDER BY score DESC
          `).then(result => {
            for (const r of result.rows) {
              const row = r as any;
              allResults.push({
                type: 'proposal',
                id: row.id,
                title: row.code,
                subtitle: `${row.company_name || 'N/A'} - R$ ${row.total_amount}`,
                score: parseFloat(row.score as string),
                url: `/proposals/${row.id}`,
                data: {
                  id: row.id,
                  code: row.code,
                  totalAmount: row.total_amount,
                  status: row.status,
                  createdAt: row.created_at,
                  companyName: row.company_name,
                },
              });
            }
          })
        );
      }

      if (selectedCategories.includes('companies')) {
        const statusF = status ? sql`AND c.status = ${status}` : sql``;
        const dateFromF = dateFrom ? sql`AND c.created_at >= ${dateFrom}::timestamp` : sql``;
        const dateToF = dateTo ? sql`AND c.created_at <= ${dateTo}::timestamp` : sql``;

        queries.push(
          db.execute(sql`
            SELECT
              c.id, c.name, c.type, c.cnpj, c.category, c.location, c.email, c.rating, c.status,
              GREATEST(
                similarity(COALESCE(c.name, ''), ${q}),
                similarity(COALESCE(c.cnpj, ''), ${q}),
                similarity(COALESCE(c.email, ''), ${q}),
                similarity(COALESCE(c.category, ''), ${q}),
                similarity(COALESCE(c.location, ''), ${q})
              ) AS score
            FROM companies c
            WHERE c.organization_id = ${organizationId}
              AND (
                c.name % ${q} OR c.name ILIKE ${'%' + q + '%'}
                OR c.cnpj % ${q} OR c.cnpj ILIKE ${'%' + q + '%'}
                OR c.email % ${q} OR c.email ILIKE ${'%' + q + '%'}
                OR c.category % ${q} OR c.category ILIKE ${'%' + q + '%'}
                OR c.location % ${q} OR c.location ILIKE ${'%' + q + '%'}
              )
              ${statusF}
              ${dateFromF}
              ${dateToF}
            ORDER BY score DESC
          `).then(result => {
            for (const r of result.rows) {
              const row = r as any;
              allResults.push({
                type: 'company',
                id: row.id,
                title: row.name,
                subtitle: `${row.type} - ${row.category || 'N/A'} - ${row.cnpj || 'N/A'}`,
                score: parseFloat(row.score as string),
                url: `/companies/${row.id}`,
                data: {
                  id: row.id,
                  name: row.name,
                  type: row.type,
                  cnpj: row.cnpj,
                  category: row.category,
                  location: row.location,
                  email: row.email,
                  rating: row.rating,
                  status: row.status,
                },
              });
            }
          })
        );
      }

      if (selectedCategories.includes('products')) {
        const dateFromF = dateFrom ? sql`AND pc.created_at >= ${dateFrom}::timestamp` : sql``;
        const dateToF = dateTo ? sql`AND pc.created_at <= ${dateTo}::timestamp` : sql``;

        queries.push(
          db.execute(sql`
            SELECT
              pc.id, pc.name, pc.sku, pc.category, pc.base_price, pc.unit, pc.subcategory, pc.ncm_code, pc.specifications, pc.supplier_id,
              GREATEST(
                similarity(COALESCE(pc.name, ''), ${q}),
                similarity(COALESCE(pc.description, ''), ${q}),
                similarity(COALESCE(pc.sku, ''), ${q}),
                similarity(COALESCE(pc.category, ''), ${q})
              ) AS score
            FROM product_catalog pc
            WHERE pc.organization_id = ${organizationId}
              AND (
                pc.name % ${q} OR pc.name ILIKE ${'%' + q + '%'}
                OR pc.description % ${q} OR pc.description ILIKE ${'%' + q + '%'}
                OR pc.sku % ${q} OR pc.sku ILIKE ${'%' + q + '%'}
                OR pc.category % ${q} OR pc.category ILIKE ${'%' + q + '%'}
                OR pc.ncm_code ILIKE ${'%' + q + '%'}
                OR pc.subcategory % ${q} OR pc.subcategory ILIKE ${'%' + q + '%'}
                OR COALESCE(pc.specifications::text, '') ILIKE ${'%' + q + '%'}
              )
              ${dateFromF}
              ${dateToF}
            ORDER BY score DESC
          `).then(result => {
            for (const r of result.rows) {
              const row = r as any;
              allResults.push({
                type: 'product',
                id: row.id,
                title: row.name,
                subtitle: `SKU: ${row.sku || 'N/A'} - ${row.category || 'N/A'}`,
                score: parseFloat(row.score as string),
                url: `/catalog/${row.id}`,
                data: {
                  id: row.id,
                  name: row.name,
                  sku: row.sku,
                  category: row.category,
                  subcategory: row.subcategory,
                  basePrice: row.base_price,
                  unit: row.unit,
                  ncmCode: row.ncm_code,
                  specifications: row.specifications,
                  supplierId: row.supplier_id,
                },
              });
            }
          })
        );
      }

      if (selectedCategories.includes('items')) {
        const dateFromF = dateFrom ? sql`AND ri.created_at >= ${dateFrom}::timestamp` : sql``;
        const dateToF = dateTo ? sql`AND ri.created_at <= ${dateTo}::timestamp` : sql``;

        queries.push(
          db.execute(sql`
            SELECT
              ri.id, ri.name, ri.description, ri.quantity, ri.unit, ri.target_price, ri.category, ri.ncm_code,
              r.code AS request_code,
              GREATEST(
                similarity(COALESCE(ri.name, ''), ${q}),
                similarity(COALESCE(ri.description, ''), ${q}),
                similarity(COALESCE(ri.category, ''), ${q}),
                similarity(COALESCE(ri.ncm_code, ''), ${q})
              ) AS score
            FROM request_items ri
            JOIN requests r ON ri.request_id = r.id
            WHERE r.organization_id = ${organizationId}
              AND (
                ri.name % ${q} OR ri.name ILIKE ${'%' + q + '%'}
                OR ri.description % ${q} OR ri.description ILIKE ${'%' + q + '%'}
                OR ri.category % ${q} OR ri.category ILIKE ${'%' + q + '%'}
                OR ri.ncm_code % ${q} OR ri.ncm_code ILIKE ${'%' + q + '%'}
              )
              ${dateFromF}
              ${dateToF}
            ORDER BY score DESC
          `).then(result => {
            for (const r of result.rows) {
              const row = r as any;
              allResults.push({
                type: 'item',
                id: String(row.id),
                title: row.name,
                subtitle: `${row.request_code} - ${row.quantity} ${row.unit}`,
                score: parseFloat(row.score as string),
                url: `/requests/${row.request_code}`,
                data: {
                  id: row.id,
                  name: row.name,
                  description: row.description,
                  quantity: row.quantity,
                  unit: row.unit,
                  targetPrice: row.target_price,
                  requestCode: row.request_code,
                },
              });
            }
          })
        );
      }

      await Promise.all(queries);

      allResults.sort((a, b) => b.score - a.score);

      const total = allResults.length;
      const paginatedResults = allResults.slice(offset, offset + limit);
      
      const typeCounts: Record<string, number> = {};
      for (const r of allResults) {
        typeCounts[r.type] = (typeCounts[r.type] || 0) + 1;
      }

      res.json({
        results: paginatedResults,
        total,
        query: q,
        typeCounts,
      });
    } catch (error) {
      console.error("Error in advanced search:", error);
      res.status(500).json({ error: "Failed to perform search" });
    }
  });

  // ============ QUESTIONNAIRE TEMPLATES ============
  
  // List questionnaire templates
  app.get("/api/questionnaire-templates", protectedRoute, requirePermission("questionnaires:read"), async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      const { status, category } = req.query;
      const templates = await storage.listQuestionnaireTemplates(req.organizationId!, {
        status: status as string | undefined,
        category: category as string | undefined,
      });
      res.json(templates);
    } catch (error) {
      console.error("Error fetching questionnaire templates:", error);
      res.status(500).json({ error: "Falha ao buscar modelos de questionário" });
    }
  });

  // Get single questionnaire template with questions
  app.get("/api/questionnaire-templates/:id", protectedRoute, requirePermission("questionnaires:read"), async (req: Request, res: Response) => {
    try {
      const template = await storage.getQuestionnaireTemplate(getParam(req.params.id));
      if (!template || template.organizationId !== req.organizationId) {
        return res.status(404).json({ error: "Modelo não encontrado" });
      }
      const questions = await storage.listQuestionnaireQuestions(template.id);
      res.json({ ...template, questions });
    } catch (error) {
      console.error("Error fetching questionnaire template:", error);
      res.status(500).json({ error: "Falha ao buscar modelo de questionário" });
    }
  });

  // Create questionnaire template
  app.post("/api/questionnaire-templates", protectedRoute, requirePermission("questionnaires:create"), async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      if (!requireAppUser(req, res)) return;
      const validatedData = insertQuestionnaireTemplateSchema.parse({
        ...req.body,
        organizationId: req.organizationId,
        createdById: req.appUser!.id,
      });
      const template = await storage.createQuestionnaireTemplate(validatedData);
      res.status(201).json(template);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Dados inválidos", details: error.errors });
      }
      console.error("Error creating questionnaire template:", error);
      res.status(500).json({ error: "Falha ao criar modelo de questionário" });
    }
  });

  // Update questionnaire template
  app.put("/api/questionnaire-templates/:id", protectedRoute, requirePermission("questionnaires:update"), async (req: Request, res: Response) => {
    try {
      const existing = await storage.getQuestionnaireTemplate(getParam(req.params.id));
      if (!existing || existing.organizationId !== req.organizationId) {
        return res.status(404).json({ error: "Modelo não encontrado" });
      }
      const template = await storage.updateQuestionnaireTemplate(getParam(req.params.id), req.body);
      res.json(template);
    } catch (error) {
      console.error("Error updating questionnaire template:", error);
      res.status(500).json({ error: "Falha ao atualizar modelo de questionário" });
    }
  });

  // Delete questionnaire template
  app.delete("/api/questionnaire-templates/:id", protectedRoute, requirePermission("questionnaires:delete"), async (req: Request, res: Response) => {
    try {
      const existing = await storage.getQuestionnaireTemplate(getParam(req.params.id));
      if (!existing || existing.organizationId !== req.organizationId) {
        return res.status(404).json({ error: "Modelo não encontrado" });
      }
      await storage.deleteQuestionnaireTemplate(getParam(req.params.id));
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting questionnaire template:", error);
      res.status(500).json({ error: "Falha ao excluir modelo de questionário" });
    }
  });

  // ============ QUESTIONNAIRE QUESTIONS ============
  
  // Add question to template
  app.post("/api/questionnaire-templates/:templateId/questions", protectedRoute, requirePermission("questionnaires:update"), async (req: Request, res: Response) => {
    try {
      const template = await storage.getQuestionnaireTemplate(getParam(req.params.templateId));
      if (!template || template.organizationId !== req.organizationId) {
        return res.status(404).json({ error: "Modelo não encontrado" });
      }
      const validatedData = insertQuestionnaireQuestionSchema.parse({
        ...req.body,
        templateId: getParam(req.params.templateId),
      });
      const question = await storage.createQuestionnaireQuestion(validatedData);
      res.status(201).json(question);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Dados inválidos", details: error.errors });
      }
      console.error("Error creating questionnaire question:", error);
      res.status(500).json({ error: "Falha ao criar pergunta" });
    }
  });

  // Update question
  app.put("/api/questionnaire-questions/:id", protectedRoute, requirePermission("questionnaires:update"), async (req: Request, res: Response) => {
    try {
      const question = await storage.getQuestionnaireQuestion(getParam(req.params.id));
      if (!question) {
        return res.status(404).json({ error: "Pergunta não encontrada" });
      }
      const template = await storage.getQuestionnaireTemplate(question.templateId);
      if (!template || template.organizationId !== req.organizationId) {
        return res.status(404).json({ error: "Pergunta não encontrada" });
      }
      const updated = await storage.updateQuestionnaireQuestion(getParam(req.params.id), req.body);
      res.json(updated);
    } catch (error) {
      console.error("Error updating questionnaire question:", error);
      res.status(500).json({ error: "Falha ao atualizar pergunta" });
    }
  });

  // Delete question
  app.delete("/api/questionnaire-questions/:id", protectedRoute, requirePermission("questionnaires:update"), async (req: Request, res: Response) => {
    try {
      const question = await storage.getQuestionnaireQuestion(getParam(req.params.id));
      if (!question) {
        return res.status(404).json({ error: "Pergunta não encontrada" });
      }
      const template = await storage.getQuestionnaireTemplate(question.templateId);
      if (!template || template.organizationId !== req.organizationId) {
        return res.status(404).json({ error: "Pergunta não encontrada" });
      }
      await storage.deleteQuestionnaireQuestion(getParam(req.params.id));
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting questionnaire question:", error);
      res.status(500).json({ error: "Falha ao excluir pergunta" });
    }
  });

  // ============ SUPPLIER QUESTIONNAIRE ASSIGNMENTS ============
  
  // List assignments
  app.get("/api/questionnaire-assignments", protectedRoute, requirePermission("questionnaires:read"), async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      const { companyId, templateId, status } = req.query;
      const assignments = await storage.listSupplierQuestionnaireAssignments(req.organizationId!, {
        companyId: companyId as string | undefined,
        templateId: templateId as string | undefined,
        status: status as string | undefined,
      });
      res.json(assignments);
    } catch (error) {
      console.error("Error fetching questionnaire assignments:", error);
      res.status(500).json({ error: "Falha ao buscar atribuições" });
    }
  });

  // Get single assignment with responses
  app.get("/api/questionnaire-assignments/:id", protectedRoute, requirePermission("questionnaires:read"), async (req: Request, res: Response) => {
    try {
      const assignment = await storage.getSupplierQuestionnaireAssignment(getParam(req.params.id));
      if (!assignment || assignment.organizationId !== req.organizationId) {
        return res.status(404).json({ error: "Atribuição não encontrada" });
      }
      const template = await storage.getQuestionnaireTemplate(assignment.templateId);
      const questions = template ? await storage.listQuestionnaireQuestions(template.id) : [];
      const responses = await storage.listQuestionnaireResponses(assignment.id);
      const company = await storage.getCompany(assignment.companyId);
      res.json({ 
        ...assignment, 
        template: template ? { ...template, questions } : null, 
        responses,
        company 
      });
    } catch (error) {
      console.error("Error fetching questionnaire assignment:", error);
      res.status(500).json({ error: "Falha ao buscar atribuição" });
    }
  });

  // Create assignment (assign questionnaire to supplier)
  app.post("/api/questionnaire-assignments", protectedRoute, requirePermission("questionnaires:assign"), async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      // Verify template exists and belongs to org
      const template = await storage.getQuestionnaireTemplate(req.body.templateId);
      if (!template || template.organizationId !== req.organizationId) {
        return res.status(404).json({ error: "Modelo não encontrado" });
      }
      // Verify company exists and belongs to org
      const company = await storage.getCompany(req.body.companyId);
      if (!company || company.organizationId !== req.organizationId) {
        return res.status(404).json({ error: "Fornecedor não encontrado" });
      }
      // Calculate max possible score
      const questions = await storage.listQuestionnaireQuestions(template.id);
      const maxPossibleScore = questions.reduce((sum, q) => sum + (q.weight * 10), 0); // max 10 per question
      
      const validatedData = insertSupplierQuestionnaireAssignmentSchema.parse({
        ...req.body,
        organizationId: req.organizationId,
        assignedById: req.appUser!.id,
        maxPossibleScore,
      });
      const assignment = await storage.createSupplierQuestionnaireAssignment(validatedData);
      
      // RF-09: Notify supplier about new questionnaire assignment
      const notification = await storage.createNotification({
        organizationId: req.organizationId!,
        userId: null, // broadcast to org (ideally filter to supplier users)
        type: "questionnaire_assigned",
        title: "Novo Questionário Atribuído",
        message: `O questionário "${template.name}" foi atribuído para ${company.name}. Prazo: ${req.body.dueDate ? new Date(req.body.dueDate).toLocaleDateString('pt-BR') : 'Não definido'}`,
        link: `/supplier/questionnaires/${assignment.id}`,
        metadata: { assignmentId: assignment.id, templateId: template.id, companyId: company.id },
        read: false,
      });
      wsServer.broadcast(notification);
      
      res.status(201).json(assignment);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Dados inválidos", details: error.errors });
      }
      console.error("Error creating questionnaire assignment:", error);
      res.status(500).json({ error: "Falha ao atribuir questionário" });
    }
  });

  // ============ QUESTIONNAIRE RESPONSES ============
  
  // Submit/update responses for an assignment
  app.post("/api/questionnaire-assignments/:id/responses", protectedRoute, requirePermission("questionnaires:respond"), async (req: Request, res: Response) => {
    try {
      const assignment = await storage.getSupplierQuestionnaireAssignment(getParam(req.params.id));
      if (!assignment || assignment.organizationId !== req.organizationId) {
        return res.status(404).json({ error: "Atribuição não encontrada" });
      }
      if (assignment.status === "reviewed") {
        return res.status(400).json({ error: "Este questionário já foi avaliado" });
      }
      
      const { responses } = req.body;
      if (!Array.isArray(responses)) {
        return res.status(400).json({ error: "Respostas devem ser um array" });
      }
      
      const savedResponses = [];
      for (const response of responses) {
        const saved = await storage.upsertQuestionnaireResponse({
          assignmentId: getParam(req.params.id),
          questionId: response.questionId,
          answerText: response.answerText,
          answerNumber: response.answerNumber,
          answerBoolean: response.answerBoolean,
          answerOptionIds: response.answerOptionIds,
          fileReference: response.fileReference,
        });
        savedResponses.push(saved);
      }
      
      // Update assignment status to in_progress
      if (assignment.status === "assigned") {
        await storage.updateSupplierQuestionnaireAssignment(getParam(req.params.id), { status: "in_progress" });
      }
      
      res.json(savedResponses);
    } catch (error) {
      console.error("Error saving questionnaire responses:", error);
      res.status(500).json({ error: "Falha ao salvar respostas" });
    }
  });

  // Submit assignment for review
  app.post("/api/questionnaire-assignments/:id/submit", protectedRoute, requirePermission("questionnaires:respond"), async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      const assignment = await storage.getSupplierQuestionnaireAssignment(getParam(req.params.id));
      if (!assignment || assignment.organizationId !== req.organizationId) {
        return res.status(404).json({ error: "Atribuição não encontrada" });
      }
      if (assignment.status === "reviewed" || assignment.status === "submitted") {
        return res.status(400).json({ error: "Questionário já foi submetido" });
      }
      
      const updated = await storage.updateSupplierQuestionnaireAssignment(getParam(req.params.id), {
        status: "submitted",
        submittedAt: new Date(),
      } as any);
      
      // RF-09: Notify gestors/admins about submitted questionnaire
      const template = await storage.getQuestionnaireTemplate(assignment.templateId);
      const company = await storage.getCompany(assignment.companyId);
      const notification = await storage.createNotification({
        organizationId: req.organizationId!,
        userId: assignment.assignedById, // notify the person who assigned it
        type: "questionnaire_submitted",
        title: "Questionário Submetido",
        message: `${company?.name || 'Fornecedor'} respondeu o questionário "${template?.name || 'Qualificação'}"`,
        link: `/admin/questionnaires?assignmentId=${assignment.id}`,
        metadata: { assignmentId: assignment.id, templateId: assignment.templateId, companyId: assignment.companyId },
        read: false,
      });
      wsServer.broadcast(notification);
      
      res.json(updated);
    } catch (error) {
      console.error("Error submitting questionnaire:", error);
      res.status(500).json({ error: "Falha ao submeter questionário" });
    }
  });

  // Review assignment (score responses)
  app.post("/api/questionnaire-assignments/:id/review", protectedRoute, requirePermission("questionnaires:review"), async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      const assignment = await storage.getSupplierQuestionnaireAssignment(getParam(req.params.id));
      if (!assignment || assignment.organizationId !== req.organizationId) {
        return res.status(404).json({ error: "Atribuição não encontrada" });
      }
      
      const { scores, reviewNotes } = req.body;
      if (!Array.isArray(scores)) {
        return res.status(400).json({ error: "Scores devem ser um array" });
      }
      
      // Update each response with score and comments
      let totalWeightedScore = 0;
      const questions = await storage.listQuestionnaireQuestions(assignment.templateId);
      const questionWeights = new Map(questions.map(q => [q.id, q.weight]));
      
      for (const scoreData of scores) {
        await storage.updateQuestionnaireResponse(scoreData.responseId, {
          score: scoreData.score,
          reviewerComments: scoreData.comments,
        });
        const weight = questionWeights.get(scoreData.questionId) || 1;
        totalWeightedScore += scoreData.score * weight;
      }
      
      // Update assignment with total score
      const updated = await storage.updateSupplierQuestionnaireAssignment(getParam(req.params.id), {
        status: "reviewed",
        totalScore: totalWeightedScore.toString(),
        reviewedById: req.appUser!.id,
        reviewNotes,
        reviewedAt: new Date(),
      } as any);
      
      // RF-09: Notify supplier about review completion
      const template = await storage.getQuestionnaireTemplate(assignment.templateId);
      const company = await storage.getCompany(assignment.companyId);
      const maxScore = assignment.maxPossibleScore || 100;
      const percentage = maxScore > 0 ? (totalWeightedScore / maxScore) * 100 : 0;
      const qualified = percentage >= 70;
      
      const notification = await storage.createNotification({
        organizationId: req.organizationId!,
        userId: null, // broadcast to org (supplier users will see)
        type: "questionnaire_reviewed",
        title: qualified ? "Qualificação Aprovada" : "Qualificação Reprovada",
        message: qualified 
          ? `${company?.name || 'Fornecedor'} foi qualificado no questionário "${template?.name}" com ${percentage.toFixed(0)}%`
          : `${company?.name || 'Fornecedor'} não atingiu a pontuação mínima (70%) no questionário "${template?.name}". Pontuação: ${percentage.toFixed(0)}%`,
        link: `/supplier/questionnaires/${assignment.id}`,
        metadata: { 
          assignmentId: assignment.id, 
          templateId: assignment.templateId, 
          companyId: assignment.companyId,
          score: percentage,
          qualified 
        },
        read: false,
      });
      wsServer.broadcast(notification);
      
      res.json(updated);
    } catch (error) {
      console.error("Error reviewing questionnaire:", error);
      res.status(500).json({ error: "Falha ao avaliar questionário" });
    }
  });

  // RF-09: Check for upcoming deadlines and send reminders (called on dashboard load or periodically)
  app.post("/api/questionnaire-deadline-reminders", protectedRoute, requirePermission("questionnaires:read"), async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      const assignments = await storage.listSupplierQuestionnaireAssignments(req.organizationId!);
      const now = new Date();
      const threeDaysFromNow = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000);
      const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
      
      // Filter assignments: pending status, due within 3 days, not yet due, and no recent reminder sent
      const pendingAssignments = assignments.filter(a => 
        (a.status === "assigned" || a.status === "in_progress") && 
        a.dueDate && 
        new Date(a.dueDate) <= threeDaysFromNow &&
        new Date(a.dueDate) > now &&
        // Check lastReminderSentAt field instead of scanning all notifications
        (!a.lastReminderSentAt || new Date(a.lastReminderSentAt) < oneDayAgo)
      );
      
      let remindersSent = 0;
      for (const assignment of pendingAssignments) {
        const template = await storage.getQuestionnaireTemplate(assignment.templateId);
        const company = await storage.getCompany(assignment.companyId);
        const daysLeft = Math.ceil((new Date(assignment.dueDate!).getTime() - now.getTime()) / (24 * 60 * 60 * 1000));
        
        // Update assignment with lastReminderSentAt to prevent duplicate reminders
        await storage.updateSupplierQuestionnaireAssignment(assignment.id, {
          lastReminderSentAt: now,
        } as any);
        
        const notification = await storage.createNotification({
          organizationId: req.organizationId!,
          userId: assignment.assignedById, // Notify the person who assigned it (buyer/gestor)
          type: "deadline_reminder",
          title: "Prazo de Questionário Próximo",
          message: `O questionário "${template?.name}" para ${company?.name} vence em ${daysLeft} dia(s)`,
          link: `/admin/questionnaires?assignmentId=${assignment.id}`,
          metadata: { assignmentId: assignment.id, templateId: assignment.templateId, companyId: assignment.companyId, dueDate: assignment.dueDate },
          read: false,
        });
        wsServer.broadcast(notification);
        remindersSent++;
      }
      
      res.json({ remindersSent, pendingCount: pendingAssignments.length });
    } catch (error) {
      console.error("Error sending deadline reminders:", error);
      res.status(500).json({ error: "Falha ao enviar lembretes" });
    }
  });

  // ============ SUPPLIER DOCUMENTS (RF-10) ============
  const objectStorageService = new ObjectStorageService();
  registerObjectStorageRoutes(app);

  // Request upload URL for supplier document
  app.post("/api/supplier-documents/request-upload", protectedRoute, async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      const { name, size, contentType, companyId, type, displayName, expiresAt } = req.body;

      if (!name || !companyId || !type) {
        return res.status(400).json({ error: "Campos obrigatórios: name, companyId, type" });
      }

      // Verify company belongs to organization
      const company = await storage.getCompany(companyId);
      if (!company || company.organizationId !== req.organizationId) {
        return res.status(404).json({ error: "Empresa não encontrada" });
      }

      // For suppliers, verify they can only upload to their own company
      if (req.appUser?.role === "fornecedor") {
        const supplierCompanies = await storage.listCompanies(req.organizationId!, { type: "supplier" });
        const userCompany = supplierCompanies.find(c => c.email === req.appUser?.email);
        if (!userCompany || userCompany.id !== companyId) {
          return res.status(403).json({ error: "Acesso não autorizado" });
        }
      }

      const uploadURL = await objectStorageService.getObjectEntityUploadURL();
      const objectPath = objectStorageService.normalizeObjectEntityPath(uploadURL);

      res.json({
        uploadURL,
        objectPath,
        metadata: { name, size, contentType, companyId, type, displayName, expiresAt },
      });
    } catch (error) {
      console.error("Error generating upload URL:", error);
      res.status(500).json({ error: "Falha ao gerar URL de upload" });
    }
  });

  // Confirm upload and save document metadata
  app.post("/api/supplier-documents", protectedRoute, async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      const result = insertSupplierDocumentSchema.safeParse({
        ...req.body,
        organizationId: req.organizationId,
        uploadedById: req.appUser?.id,
      });

      if (!result.success) {
        return res.status(400).json({ error: "Dados inválidos", details: result.error.issues });
      }

      // Verify company belongs to organization
      const company = await storage.getCompany(result.data.companyId);
      if (!company || company.organizationId !== req.organizationId) {
        return res.status(404).json({ error: "Empresa não encontrada" });
      }

      // For suppliers, verify they can only upload to their own company
      if (req.appUser?.role === "fornecedor") {
        const supplierCompanies = await storage.listCompanies(req.organizationId!, { type: "supplier" });
        const userCompany = supplierCompanies.find(c => c.email === req.appUser?.email);
        if (!userCompany || userCompany.id !== result.data.companyId) {
          return res.status(403).json({ error: "Acesso não autorizado" });
        }
      }

      const document = await storage.createSupplierDocument(result.data);

      // Notify admin/gestores about new document
      const admins = (await storage.getUsersByOrganization(req.organizationId!)).filter((u: { role: string }) => 
        u.role === "admin" || u.role === "gestor"
      );
      for (const admin of admins) {
        const notification = await storage.createNotification({
          organizationId: req.organizationId!,
          userId: admin.id,
          type: "document_uploaded",
          title: "Novo Documento Enviado",
          message: `${company.name} enviou um documento: ${result.data.name}`,
          link: `/admin/suppliers/${company.id}?tab=documents`,
          metadata: { documentId: document.id, companyId: company.id },
          read: false,
        });
        wsServer.broadcast(notification);
      }

      res.status(201).json(document);
    } catch (error) {
      console.error("Error creating supplier document:", error);
      res.status(500).json({ error: "Falha ao salvar documento" });
    }
  });

  // List supplier documents
  app.get("/api/supplier-documents", protectedRoute, async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      const { companyId, type, status } = req.query;
      
      let filters: { companyId?: string; type?: string; status?: string } = {};
      if (companyId) filters.companyId = String(companyId);
      if (type) filters.type = String(type);
      if (status) filters.status = String(status);

      // For suppliers, only show their own documents
      if (req.appUser?.role === "fornecedor") {
        const supplierCompanies = await storage.listCompanies(req.organizationId!, { type: "supplier" });
        const userCompany = supplierCompanies.find(c => c.email === req.appUser?.email);
        if (!userCompany) {
          return res.json([]);
        }
        filters.companyId = userCompany.id;
      }

      const documents = await storage.listSupplierDocuments(req.organizationId!, filters);
      res.json(documents);
    } catch (error) {
      console.error("Error listing supplier documents:", error);
      res.status(500).json({ error: "Falha ao listar documentos" });
    }
  });

  // Get single document
  app.get("/api/supplier-documents/:id", protectedRoute, async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      const documentId = getParam(req.params.id);
      const document = await storage.getSupplierDocument(documentId);
      
      if (!document || document.organizationId !== req.organizationId) {
        return res.status(404).json({ error: "Documento não encontrado" });
      }

      // For suppliers, only show their own documents
      if (req.appUser?.role === "fornecedor") {
        const supplierCompanies = await storage.listCompanies(req.organizationId!, { type: "supplier" });
        const userCompany = supplierCompanies.find(c => c.email === req.appUser?.email);
        if (!userCompany || userCompany.id !== document.companyId) {
          return res.status(403).json({ error: "Acesso não autorizado" });
        }
      }

      res.json(document);
    } catch (error) {
      console.error("Error getting supplier document:", error);
      res.status(500).json({ error: "Falha ao obter documento" });
    }
  });

  // Download document (stream from object storage)
  app.get("/api/supplier-documents/:id/download", protectedRoute, async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      const documentId = getParam(req.params.id);
      const document = await storage.getSupplierDocument(documentId);
      
      if (!document || document.organizationId !== req.organizationId) {
        return res.status(404).json({ error: "Documento não encontrado" });
      }

      // For suppliers, only allow access to their own documents
      if (req.appUser?.role === "fornecedor") {
        const supplierCompanies = await storage.listCompanies(req.organizationId!, { type: "supplier" });
        const userCompany = supplierCompanies.find(c => c.email === req.appUser?.email);
        if (!userCompany || userCompany.id !== document.companyId) {
          return res.status(403).json({ error: "Acesso não autorizado" });
        }
      }

      const objectFile = await objectStorageService.getObjectEntityFile(document.objectPath);
      await objectStorageService.downloadObject(objectFile, res);
    } catch (error) {
      console.error("Error downloading supplier document:", error);
      if (error instanceof ObjectNotFoundError) {
        return res.status(404).json({ error: "Arquivo não encontrado no storage" });
      }
      res.status(500).json({ error: "Falha ao baixar documento" });
    }
  });

  // Update document (status, expiry, etc.)
  app.patch("/api/supplier-documents/:id", protectedRoute, requirePermission("companies:update"), async (req: Request, res: Response) => {
    try {
      const documentId = getParam(req.params.id);
      const document = await storage.getSupplierDocument(documentId);
      
      if (!document || document.organizationId !== req.organizationId) {
        return res.status(404).json({ error: "Documento não encontrado" });
      }

      const { status, expiresAt, name } = req.body;
      const updates: any = {};
      if (status !== undefined) updates.status = status;
      if (expiresAt !== undefined) updates.expiresAt = expiresAt ? new Date(expiresAt) : null;
      if (name !== undefined) updates.name = name;

      const updated = await storage.updateSupplierDocument(documentId, updates);
      res.json(updated);
    } catch (error) {
      console.error("Error updating supplier document:", error);
      res.status(500).json({ error: "Falha ao atualizar documento" });
    }
  });

  // Delete document
  app.delete("/api/supplier-documents/:id", protectedRoute, async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      const documentId = getParam(req.params.id);
      const document = await storage.getSupplierDocument(documentId);
      
      if (!document || document.organizationId !== req.organizationId) {
        return res.status(404).json({ error: "Documento não encontrado" });
      }

      // For suppliers, only allow deleting their own documents
      if (req.appUser?.role === "fornecedor") {
        const supplierCompanies = await storage.listCompanies(req.organizationId!, { type: "supplier" });
        const userCompany = supplierCompanies.find(c => c.email === req.appUser?.email);
        if (!userCompany || userCompany.id !== document.companyId) {
          return res.status(403).json({ error: "Acesso não autorizado" });
        }
      }

      await storage.deleteSupplierDocument(documentId);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting supplier document:", error);
      res.status(500).json({ error: "Falha ao excluir documento" });
    }
  });

  // ============ APPROVAL WORKFLOWS (RF-11) ============
  
  // List approval workflows
  app.get("/api/approval-workflows", protectedRoute, requirePermission("requests:update"), async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      const { isActive } = req.query;
      const filters: { isActive?: boolean } = {};
      if (isActive !== undefined) {
        filters.isActive = isActive === "true";
      }
      const workflows = await storage.listApprovalWorkflows(req.organizationId!, filters);
      res.json(workflows);
    } catch (error) {
      console.error("Error listing approval workflows:", error);
      res.status(500).json({ error: "Falha ao listar fluxos de aprovação" });
    }
  });

  // Get single workflow with steps and rules
  app.get("/api/approval-workflows/:id", protectedRoute, requirePermission("requests:update"), async (req: Request, res: Response) => {
    try {
      const workflowId = getParam(req.params.id);
      const workflow = await storage.getApprovalWorkflow(workflowId);
      
      if (!workflow || workflow.organizationId !== req.organizationId) {
        return res.status(404).json({ error: "Fluxo não encontrado" });
      }
      
      const steps = await storage.listApprovalWorkflowSteps(workflowId);
      const rules = await storage.listApprovalWorkflowRules(workflowId);
      
      res.json({ ...workflow, steps, rules });
    } catch (error) {
      console.error("Error getting approval workflow:", error);
      res.status(500).json({ error: "Falha ao obter fluxo de aprovação" });
    }
  });

  // Create approval workflow
  app.post("/api/approval-workflows", protectedRoute, requirePermission("requests:update"), async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      const result = insertApprovalWorkflowSchema.safeParse({
        ...req.body,
        organizationId: req.organizationId,
      });
      
      if (!result.success) {
        return res.status(400).json({ error: "Dados inválidos", details: result.error.issues });
      }
      
      // If this is set as default, remove default from others
      if (result.data.isDefault) {
        const existing = await storage.getDefaultApprovalWorkflow(req.organizationId!);
        if (existing) {
          await storage.updateApprovalWorkflow(existing.id, { isDefault: false });
        }
      }
      
      const workflow = await storage.createApprovalWorkflow(result.data);
      res.status(201).json(workflow);
    } catch (error) {
      console.error("Error creating approval workflow:", error);
      res.status(500).json({ error: "Falha ao criar fluxo de aprovação" });
    }
  });

  // Update approval workflow
  app.patch("/api/approval-workflows/:id", protectedRoute, requirePermission("requests:update"), async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      const workflowId = getParam(req.params.id);
      const workflow = await storage.getApprovalWorkflow(workflowId);
      
      if (!workflow || workflow.organizationId !== req.organizationId) {
        return res.status(404).json({ error: "Fluxo não encontrado" });
      }
      
      // If setting as default, remove default from others
      if (req.body.isDefault && !workflow.isDefault) {
        const existing = await storage.getDefaultApprovalWorkflow(req.organizationId!);
        if (existing && existing.id !== workflowId) {
          await storage.updateApprovalWorkflow(existing.id, { isDefault: false });
        }
      }
      
      const updated = await storage.updateApprovalWorkflow(workflowId, req.body);
      res.json(updated);
    } catch (error) {
      console.error("Error updating approval workflow:", error);
      res.status(500).json({ error: "Falha ao atualizar fluxo de aprovação" });
    }
  });

  // Delete approval workflow
  app.delete("/api/approval-workflows/:id", protectedRoute, requirePermission("requests:update"), async (req: Request, res: Response) => {
    try {
      const workflowId = getParam(req.params.id);
      const workflow = await storage.getApprovalWorkflow(workflowId);
      
      if (!workflow || workflow.organizationId !== req.organizationId) {
        return res.status(404).json({ error: "Fluxo não encontrado" });
      }
      
      await storage.deleteApprovalWorkflow(workflowId);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting approval workflow:", error);
      res.status(500).json({ error: "Falha ao excluir fluxo de aprovação" });
    }
  });

  // ============ APPROVAL WORKFLOW STEPS ============
  
  // Add step to workflow
  app.post("/api/approval-workflows/:id/steps", protectedRoute, requirePermission("requests:update"), async (req: Request, res: Response) => {
    try {
      const workflowId = getParam(req.params.id);
      const workflow = await storage.getApprovalWorkflow(workflowId);
      
      if (!workflow || workflow.organizationId !== req.organizationId) {
        return res.status(404).json({ error: "Fluxo não encontrado" });
      }
      
      const result = insertApprovalWorkflowStepSchema.safeParse({
        ...req.body,
        workflowId,
      });
      
      if (!result.success) {
        return res.status(400).json({ error: "Dados inválidos", details: result.error.issues });
      }
      
      const step = await storage.createApprovalWorkflowStep(result.data);
      res.status(201).json(step);
    } catch (error) {
      console.error("Error adding workflow step:", error);
      res.status(500).json({ error: "Falha ao adicionar etapa" });
    }
  });

  // Update workflow step
  app.patch("/api/approval-workflow-steps/:id", protectedRoute, requirePermission("requests:update"), async (req: Request, res: Response) => {
    try {
      const stepId = getParam(req.params.id);
      const step = await storage.getApprovalWorkflowStep(stepId);
      
      if (!step) {
        return res.status(404).json({ error: "Etapa não encontrada" });
      }
      
      const workflow = await storage.getApprovalWorkflow(step.workflowId);
      if (!workflow || workflow.organizationId !== req.organizationId) {
        return res.status(403).json({ error: "Acesso não autorizado" });
      }
      
      const updated = await storage.updateApprovalWorkflowStep(stepId, req.body);
      res.json(updated);
    } catch (error) {
      console.error("Error updating workflow step:", error);
      res.status(500).json({ error: "Falha ao atualizar etapa" });
    }
  });

  // Delete workflow step
  app.delete("/api/approval-workflow-steps/:id", protectedRoute, requirePermission("requests:update"), async (req: Request, res: Response) => {
    try {
      const stepId = getParam(req.params.id);
      const step = await storage.getApprovalWorkflowStep(stepId);
      
      if (!step) {
        return res.status(404).json({ error: "Etapa não encontrada" });
      }
      
      const workflow = await storage.getApprovalWorkflow(step.workflowId);
      if (!workflow || workflow.organizationId !== req.organizationId) {
        return res.status(403).json({ error: "Acesso não autorizado" });
      }
      
      await storage.deleteApprovalWorkflowStep(stepId);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting workflow step:", error);
      res.status(500).json({ error: "Falha ao excluir etapa" });
    }
  });

  // ============ APPROVAL WORKFLOW RULES ============
  
  // Add rule to workflow
  app.post("/api/approval-workflows/:id/rules", protectedRoute, requirePermission("requests:update"), async (req: Request, res: Response) => {
    try {
      const workflowId = getParam(req.params.id);
      const workflow = await storage.getApprovalWorkflow(workflowId);
      
      if (!workflow || workflow.organizationId !== req.organizationId) {
        return res.status(404).json({ error: "Fluxo não encontrado" });
      }
      
      const result = insertApprovalWorkflowRuleSchema.safeParse({
        ...req.body,
        workflowId,
      });
      
      if (!result.success) {
        return res.status(400).json({ error: "Dados inválidos", details: result.error.issues });
      }
      
      const rule = await storage.createApprovalWorkflowRule(result.data);
      res.status(201).json(rule);
    } catch (error) {
      console.error("Error adding workflow rule:", error);
      res.status(500).json({ error: "Falha ao adicionar regra" });
    }
  });

  // Delete workflow rule
  app.delete("/api/approval-workflow-rules/:id", protectedRoute, requirePermission("requests:update"), async (req: Request, res: Response) => {
    try {
      const ruleId = getParam(req.params.id);
      const rule = await storage.getApprovalWorkflowRule(ruleId);
      
      if (!rule) {
        return res.status(404).json({ error: "Regra não encontrada" });
      }
      
      const workflow = await storage.getApprovalWorkflow(rule.workflowId);
      if (!workflow || workflow.organizationId !== req.organizationId) {
        return res.status(403).json({ error: "Acesso não autorizado" });
      }
      
      await storage.deleteApprovalWorkflowRule(ruleId);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting workflow rule:", error);
      res.status(500).json({ error: "Falha ao excluir regra" });
    }
  });

  // ============ APPROVAL INSTANCES ============
  
  // Submit request for approval
  app.post("/api/approval-instances", protectedRoute, async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      const { requestId, workflowId } = req.body;
      
      if (!requestId) {
        return res.status(400).json({ error: "requestId é obrigatório" });
      }
      
      // Verify request exists and belongs to org
      const request = await storage.getRequest(requestId);
      if (!request || request.organizationId !== req.organizationId) {
        return res.status(404).json({ error: "Requisição não encontrada" });
      }
      
      // Check if already has an approval instance
      const existing = await storage.getApprovalInstanceByRequest(requestId);
      if (existing) {
        return res.status(400).json({ error: "Requisição já está em processo de aprovação" });
      }
      
      // Get workflow (use provided or default)
      let workflow;
      if (workflowId) {
        workflow = await storage.getApprovalWorkflow(workflowId);
      } else {
        workflow = await storage.getDefaultApprovalWorkflow(req.organizationId!);
      }
      
      if (!workflow) {
        return res.status(400).json({ error: "Nenhum fluxo de aprovação disponível. Configure um fluxo primeiro." });
      }
      
      // Verify workflow has steps
      const steps = await storage.listApprovalWorkflowSteps(workflow.id);
      if (steps.length === 0) {
        return res.status(400).json({ error: "Fluxo de aprovação não possui etapas configuradas" });
      }
      
      const instance = await storage.createApprovalInstance({
        organizationId: req.organizationId!,
        workflowId: workflow.id,
        requestId,
        status: "pending",
        currentStepOrder: 1,
        submittedById: req.appUser!.id,
      });
      
      // Update request status to pending_approval
      await storage.updateRequest(requestId, { status: "pending_approval" });
      
      // Notify approvers for step 1
      const firstStep = steps.find(s => s.stepOrder === 1);
      if (firstStep) {
        await notifyApprovers(req.organizationId!, firstStep, request, instance.id);
      }
      
      res.status(201).json(instance);
    } catch (error) {
      console.error("Error submitting for approval:", error);
      res.status(500).json({ error: "Falha ao enviar para aprovação" });
    }
  });

  // Helper to notify approvers
  async function notifyApprovers(organizationId: string, step: any, request: any, instanceId: string) {
    const users = await storage.getUsersByOrganization(organizationId);
    let approvers: any[] = [];
    
    if (step.approverType === "user" && step.approverUserId) {
      const user = users.find(u => u.id === step.approverUserId);
      if (user) approvers.push(user);
    } else if (step.approverType === "role" && step.approverRole) {
      approvers = users.filter(u => u.role === step.approverRole);
    }
    
    for (const approver of approvers) {
      const notification = await storage.createNotification({
        organizationId,
        userId: approver.id,
        type: "approval_required",
        title: "Aprovação Pendente",
        message: `A requisição "${request.title}" aguarda sua aprovação`,
        link: `/approvals/${instanceId}`,
        metadata: { instanceId, requestId: request.id },
        read: false,
      });
      wsServer.broadcast(notification);
    }
  }

  // Get approval instance with details
  app.get("/api/approval-instances/:id", protectedRoute, async (req: Request, res: Response) => {
    try {
      const instanceId = getParam(req.params.id);
      const instance = await storage.getApprovalInstance(instanceId);
      
      if (!instance || instance.organizationId !== req.organizationId) {
        return res.status(404).json({ error: "Instância não encontrada" });
      }
      
      const workflow = await storage.getApprovalWorkflow(instance.workflowId);
      const steps = await storage.listApprovalWorkflowSteps(instance.workflowId);
      const actions = await storage.listApprovalActions(instanceId);
      const request = await storage.getRequest(instance.requestId);
      const submittedBy = await storage.getUser(instance.submittedById);
      
      // Enrich actions with user info
      const enrichedActions = await Promise.all(actions.map(async (action) => {
        const user = await storage.getUser(action.userId);
        const step = steps.find(s => s.id === action.stepId);
        return { ...action, user, step };
      }));
      
      res.json({
        ...instance,
        workflow,
        steps,
        actions: enrichedActions,
        request,
        submittedBy,
      });
    } catch (error) {
      console.error("Error getting approval instance:", error);
      res.status(500).json({ error: "Falha ao obter instância de aprovação" });
    }
  });

  // List pending approvals for current user
  app.get("/api/approvals/pending", protectedRoute, async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      const instances = await storage.listPendingApprovals(
        req.organizationId!,
        req.appUser!.id,
        req.appUser!.role
      );
      
      // Enrich with request details
      const enriched = await Promise.all(instances.map(async (instance) => {
        const request = await storage.getRequest(instance.requestId);
        const workflow = await storage.getApprovalWorkflow(instance.workflowId);
        const steps = await storage.listApprovalWorkflowSteps(instance.workflowId);
        const currentStep = steps.find(s => s.stepOrder === instance.currentStepOrder);
        const submittedBy = await storage.getUser(instance.submittedById);
        return { ...instance, request, workflow, currentStep, steps, submittedBy };
      }));
      
      res.json(enriched);
    } catch (error) {
      console.error("Error listing pending approvals:", error);
      res.status(500).json({ error: "Falha ao listar aprovações pendentes" });
    }
  });

  // Approve or reject
  app.post("/api/approval-instances/:id/action", protectedRoute, async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      const instanceId = getParam(req.params.id);
      const { action, comment, delegatedToId } = req.body;
      
      if (!["approved", "rejected", "delegated"].includes(action)) {
        return res.status(400).json({ error: "Ação inválida" });
      }
      
      const instance = await storage.getApprovalInstance(instanceId);
      if (!instance || instance.organizationId !== req.organizationId) {
        return res.status(404).json({ error: "Instância não encontrada" });
      }
      
      if (instance.status !== "pending") {
        return res.status(400).json({ error: "Esta aprovação já foi finalizada" });
      }
      
      const steps = await storage.listApprovalWorkflowSteps(instance.workflowId);
      const currentStep = steps.find(s => s.stepOrder === instance.currentStepOrder);
      
      if (!currentStep) {
        return res.status(500).json({ error: "Etapa de aprovação não encontrada" });
      }
      
      // Verify user can approve this step
      let canApprove = 
        (currentStep.approverType === "user" && currentStep.approverUserId === req.appUser!.id) ||
        (currentStep.approverType === "role" && currentStep.approverRole === req.appUser!.role);
      
      if (!canApprove && currentStep.approverType === "cost_center_manager") {
        const relatedRequest = await storage.getRequest(instance.requestId);
        if (relatedRequest?.costCenterId) {
          const costCenter = await storage.getCostCenter(relatedRequest.costCenterId);
          if (costCenter && costCenter.managerId === req.appUser!.id) {
            canApprove = true;
          }
        }
      }
      
      if (!canApprove) {
        return res.status(403).json({ error: "Você não tem permissão para aprovar esta etapa" });
      }
      
      // Record the action
      await storage.createApprovalAction({
        instanceId,
        stepId: currentStep.id,
        userId: req.appUser!.id,
        action,
        comment: comment || null,
        delegatedToId: delegatedToId || null,
      });
      
      const request = await storage.getRequest(instance.requestId);
      
      if (action === "rejected") {
        await storage.updateApprovalInstance(instanceId, {
          status: "rejected",
          completedAt: new Date(),
        });
        await storage.updateRequest(instance.requestId, { status: "rejected" });
        
        // Notify requester
        if (request) {
          const notification = await storage.createNotification({
            organizationId: req.organizationId!,
            userId: instance.submittedById,
            type: "approval_rejected",
            title: "Requisição Rejeitada",
            message: `Sua requisição "${request.title}" foi rejeitada${comment ? `: ${comment}` : ""}`,
            link: `/requests/${request.id}`,
            metadata: { instanceId, requestId: request.id },
            read: false,
          });
          wsServer.broadcast(notification);
        }
      } else if (action === "approved") {
        const nextStep = steps.find(s => s.stepOrder === instance.currentStepOrder + 1);
        
        if (nextStep) {
          // Move to next step
          await storage.updateApprovalInstance(instanceId, {
            currentStepOrder: nextStep.stepOrder,
          });
          
          // Notify next approvers
          if (request) {
            await notifyApprovers(req.organizationId!, nextStep, request, instanceId);
          }
        } else {
          // All steps completed - approved
          await storage.updateApprovalInstance(instanceId, {
            status: "approved",
            completedAt: new Date(),
          });
          await storage.updateRequest(instance.requestId, { status: "approved" });
          
          // Notify requester
          if (request) {
            const notification = await storage.createNotification({
              organizationId: req.organizationId!,
              userId: instance.submittedById,
              type: "approval_completed",
              title: "Requisição Aprovada",
              message: `Sua requisição "${request.title}" foi aprovada`,
              link: `/requests/${request.id}`,
              metadata: { instanceId, requestId: request.id },
              read: false,
            });
            wsServer.broadcast(notification);
          }
        }
      } else if (action === "delegated" && delegatedToId) {
        // Handle delegation - notify the delegated user
        const delegatedTo = await storage.getUser(delegatedToId);
        if (delegatedTo && request) {
          const notification = await storage.createNotification({
            organizationId: req.organizationId!,
            userId: delegatedToId,
            type: "approval_delegated",
            title: "Aprovação Delegada",
            message: `${req.appUser!.name} delegou a aprovação da requisição "${request.title}" para você`,
            link: `/approvals/${instanceId}`,
            metadata: { instanceId, requestId: request.id },
            read: false,
          });
          wsServer.broadcast(notification);
        }
      }
      
      // Audit log: approval action (approve/reject/delegate)
      try {
        const auditAction = action === "approved" ? "approve" : action === "rejected" ? "reject" : "delegate";
        await auditService.logFromRequest(req, auditAction as any, "approval_instance", instanceId, {
          oldData: { status: "pending", currentStepOrder: instance.currentStepOrder },
          newData: { action, comment },
          description: `Instância de aprovação ${instanceId} - ação: ${action}${request ? ` para requisição ${request.code}` : ""}`
        });
      } catch (auditError) {
        console.error("Audit log error:", auditError);
      }
      
      res.json({ success: true, action });
    } catch (error) {
      console.error("Error processing approval action:", error);
      res.status(500).json({ error: "Falha ao processar ação" });
    }
  });

  // Get approval instance for a request
  app.get("/api/requests/:id/approval", protectedRoute, async (req: Request, res: Response) => {
    try {
      const requestId = getParam(req.params.id);
      const instance = await storage.getApprovalInstanceByRequest(requestId);
      
      if (!instance) {
        return res.json(null);
      }
      
      if (instance.organizationId !== req.organizationId) {
        return res.status(403).json({ error: "Acesso não autorizado" });
      }
      
      const workflow = await storage.getApprovalWorkflow(instance.workflowId);
      const steps = await storage.listApprovalWorkflowSteps(instance.workflowId);
      const actions = await storage.listApprovalActions(instance.id);
      
      // Enrich actions with user info
      const enrichedActions = await Promise.all(actions.map(async (action) => {
        const user = await storage.getUser(action.userId);
        const step = steps.find(s => s.id === action.stepId);
        return { ...action, user, step };
      }));
      
      res.json({
        ...instance,
        workflow,
        steps,
        actions: enrichedActions,
      });
    } catch (error) {
      console.error("Error getting request approval:", error);
      res.status(500).json({ error: "Falha ao obter aprovação da requisição" });
    }
  });

  // ============ PRICE HISTORY BENCHMARK (RF-34) ============
  
  const benchmarkQuerySchema = z.object({
    ncmCode: z.string().optional(),
    itemName: z.string().optional(),
  });
  
  app.get("/api/price-history/benchmark", protectedRoute, async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      const parseResult = benchmarkQuerySchema.safeParse(req.query);
      if (!parseResult.success) {
        return res.status(400).json({ 
          error: "Invalid query parameters", 
          details: parseResult.error.issues 
        });
      }
      
      const { ncmCode, itemName } = parseResult.data;
      
      const benchmark = await storage.getBenchmarkData(
        req.organizationId!,
        ncmCode,
        itemName
      );
      
      if (!benchmark) {
        return res.json({
          avgHistoricalPrice: null,
          minHistoricalPrice: null,
          maxHistoricalPrice: null,
          sampleCount: 0,
          hasData: false,
        });
      }
      
      res.json({
        avgHistoricalPrice: benchmark.avgPrice,
        minHistoricalPrice: benchmark.minPrice,
        maxHistoricalPrice: benchmark.maxPrice,
        sampleCount: benchmark.count,
        hasData: true,
      });
    } catch (error: any) {
      console.error("Error fetching benchmark data:", error);
      res.status(500).json({ error: error.message });
    }
  });
  
  app.post("/api/price-history/backfill", adminRoute, async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      const organizationId = req.organizationId!;
      const allRequests = await storage.listRequests(organizationId, {});
      
      let totalRecords = 0;
      let processedProposals = 0;
      const errors: string[] = [];
      
      for (const request of allRequests) {
        const proposals = await storage.listProposals(request.id);
        const submittedProposals = proposals.filter(p => p.status === 'submitted' || p.status === 'under_review' || p.status === 'accepted');
        
        for (const proposal of submittedProposals) {
          try {
            const proposalItems = await storage.listProposalItems(proposal.id);
            const requestItems = await storage.listRequestItems(proposal.requestId);
            const requestItemsMap = new Map(requestItems.map(item => [item.id, item]));
            
            for (const proposalItem of proposalItems) {
              const requestItem = requestItemsMap.get(proposalItem.requestItemId);
              if (requestItem) {
                await storage.createPriceHistory({
                  organizationId: organizationId,
                  ncmCode: proposalItem.ncmCode || requestItem.ncmCode || null,
                  itemName: requestItem.name,
                  unitPrice: proposalItem.unitPrice,
                  currency: proposal.currency || "BRL",
                  companyId: proposal.companyId,
                  proposalId: proposal.id,
                });
                totalRecords++;
              }
            }
            processedProposals++;
          } catch (proposalError: any) {
            errors.push(`Proposal ${proposal.code}: ${proposalError.message}`);
          }
        }
      }
      
      console.log(`[RF-34] Backfill complete: ${totalRecords} price history records from ${processedProposals} proposals`);
      
      res.json({
        success: true,
        message: `Backfill completo`,
        totalRecords,
        processedProposals,
        errors: errors.length > 0 ? errors : undefined,
      });
    } catch (error: any) {
      console.error("[RF-34] Error during price history backfill:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // ============ EVALUATION CRITERIA TEMPLATES (RF-21) ============
  
  // List all templates for organization
  app.get("/api/evaluation-templates", protectedRoute, requirePermission("requests:update"), async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      const templates = await storage.listEvaluationCriteriaTemplates(req.organizationId!);
      
      // Enrich templates with criteria
      const enrichedTemplates = await Promise.all(templates.map(async (template) => {
        const criteria = await storage.listEvaluationCriteria(template.id);
        return { ...template, criteria };
      }));
      
      res.json(enrichedTemplates);
    } catch (error) {
      console.error("Error listing evaluation templates:", error);
      res.status(500).json({ error: "Falha ao listar templates de avaliação" });
    }
  });
  
  // Get a specific template with criteria
  app.get("/api/evaluation-templates/:id", protectedRoute, async (req: Request, res: Response) => {
    try {
      const templateId = getParam(req.params.id);
      const template = await storage.getEvaluationCriteriaTemplate(templateId);
      if (!template) {
        return res.status(404).json({ error: "Template não encontrado" });
      }
      if (template.organizationId !== req.organizationId) {
        return res.status(403).json({ error: "Acesso não autorizado" });
      }
      
      const criteria = await storage.listEvaluationCriteria(template.id);
      res.json({ ...template, criteria });
    } catch (error) {
      console.error("Error getting evaluation template:", error);
      res.status(500).json({ error: "Falha ao obter template de avaliação" });
    }
  });
  
  // Create new template
  app.post("/api/evaluation-templates", protectedRoute, requirePermission("requests:update"), async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      const { criteria, ...templateData } = req.body;
      
      // If setting as default, unset other defaults
      if (templateData.isDefault) {
        const existingDefault = await storage.getDefaultEvaluationTemplate(req.organizationId!);
        if (existingDefault) {
          await storage.updateEvaluationCriteriaTemplate(existingDefault.id, { isDefault: false });
        }
      }
      
      const template = await storage.createEvaluationCriteriaTemplate({
        ...templateData,
        organizationId: req.organizationId!,
      });
      
      // Create criteria if provided
      if (criteria && Array.isArray(criteria)) {
        for (let i = 0; i < criteria.length; i++) {
          await storage.createEvaluationCriterion({
            ...criteria[i],
            templateId: template.id,
            sortOrder: i,
          });
        }
      }
      
      const allCriteria = await storage.listEvaluationCriteria(template.id);
      res.status(201).json({ ...template, criteria: allCriteria });
    } catch (error) {
      console.error("Error creating evaluation template:", error);
      res.status(500).json({ error: "Falha ao criar template de avaliação" });
    }
  });
  
  // Update template
  app.patch("/api/evaluation-templates/:id", protectedRoute, requirePermission("requests:update"), async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      const templateId = getParam(req.params.id);
      const template = await storage.getEvaluationCriteriaTemplate(templateId);
      if (!template) {
        return res.status(404).json({ error: "Template não encontrado" });
      }
      if (template.organizationId !== req.organizationId) {
        return res.status(403).json({ error: "Acesso não autorizado" });
      }
      
      const { criteria, ...templateData } = req.body;
      
      // If setting as default, unset other defaults
      if (templateData.isDefault && !template.isDefault) {
        const existingDefault = await storage.getDefaultEvaluationTemplate(req.organizationId!);
        if (existingDefault && existingDefault.id !== template.id) {
          await storage.updateEvaluationCriteriaTemplate(existingDefault.id, { isDefault: false });
        }
      }
      
      const updated = await storage.updateEvaluationCriteriaTemplate(templateId, templateData);
      
      // Update criteria if provided
      if (criteria && Array.isArray(criteria)) {
        // Delete existing criteria not in the new list
        const existingCriteria = await storage.listEvaluationCriteria(template.id);
        const newCriteriaIds = criteria.filter((c: any) => c.id).map((c: any) => c.id);
        
        for (const existing of existingCriteria) {
          if (!newCriteriaIds.includes(existing.id)) {
            await storage.deleteEvaluationCriterion(existing.id);
          }
        }
        
        // Update or create criteria
        for (let i = 0; i < criteria.length; i++) {
          const crit = criteria[i];
          if (crit.id) {
            await storage.updateEvaluationCriterion(crit.id, { ...crit, sortOrder: i });
          } else {
            await storage.createEvaluationCriterion({
              ...crit,
              templateId: template.id,
              sortOrder: i,
            });
          }
        }
      }
      
      const allCriteria = await storage.listEvaluationCriteria(template.id);
      res.json({ ...updated, criteria: allCriteria });
    } catch (error) {
      console.error("Error updating evaluation template:", error);
      res.status(500).json({ error: "Falha ao atualizar template de avaliação" });
    }
  });
  
  // Delete template
  app.delete("/api/evaluation-templates/:id", protectedRoute, requirePermission("requests:update"), async (req: Request, res: Response) => {
    try {
      const templateId = getParam(req.params.id);
      const template = await storage.getEvaluationCriteriaTemplate(templateId);
      if (!template) {
        return res.status(404).json({ error: "Template não encontrado" });
      }
      if (template.organizationId !== req.organizationId) {
        return res.status(403).json({ error: "Acesso não autorizado" });
      }
      
      await storage.deleteEvaluationCriteriaTemplate(templateId);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting evaluation template:", error);
      res.status(500).json({ error: "Falha ao excluir template de avaliação" });
    }
  });
  
  // Get default template
  app.get("/api/evaluation-templates/default", protectedRoute, async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      const template = await storage.getDefaultEvaluationTemplate(req.organizationId!);
      if (!template) {
        return res.json(null);
      }
      
      const criteria = await storage.listEvaluationCriteria(template.id);
      res.json({ ...template, criteria });
    } catch (error) {
      console.error("Error getting default evaluation template:", error);
      res.status(500).json({ error: "Falha ao obter template padrão" });
    }
  });
  
  // Get request evaluation config
  app.get("/api/requests/:id/evaluation-config", protectedRoute, async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      const requestId = getParam(req.params.id);
      const request = await storage.getRequest(requestId);
      if (!request) {
        return res.status(404).json({ error: "Requisição não encontrada" });
      }
      if (request.organizationId !== req.organizationId) {
        return res.status(403).json({ error: "Acesso não autorizado" });
      }
      
      const config = await storage.getRequestEvaluationConfig(requestId);
      if (!config) {
        // Return default template if no specific config
        const defaultTemplate = await storage.getDefaultEvaluationTemplate(req.organizationId!);
        if (defaultTemplate) {
          const criteria = await storage.listEvaluationCriteria(defaultTemplate.id);
          return res.json({ template: { ...defaultTemplate, criteria }, customCriteria: null });
        }
        return res.json(null);
      }
      
      let template = null;
      if (config.templateId) {
        template = await storage.getEvaluationCriteriaTemplate(config.templateId);
        if (template) {
          const criteria = await storage.listEvaluationCriteria(template.id);
          template = { ...template, criteria };
        }
      }
      
      res.json({ ...config, template });
    } catch (error) {
      console.error("Error getting request evaluation config:", error);
      res.status(500).json({ error: "Falha ao obter configuração de avaliação" });
    }
  });
  
  // Set request evaluation config
  app.post("/api/requests/:id/evaluation-config", protectedRoute, requirePermission("requests:update"), async (req: Request, res: Response) => {
    try {
      const requestId = getParam(req.params.id);
      const request = await storage.getRequest(requestId);
      if (!request) {
        return res.status(404).json({ error: "Requisição não encontrada" });
      }
      if (request.organizationId !== req.organizationId) {
        return res.status(403).json({ error: "Acesso não autorizado" });
      }
      
      const existing = await storage.getRequestEvaluationConfig(requestId);
      let config;
      
      if (existing) {
        config = await storage.updateRequestEvaluationConfig(requestId, req.body);
      } else {
        config = await storage.createRequestEvaluationConfig({
          requestId: requestId,
          ...req.body,
        });
      }
      
      res.json(config);
    } catch (error) {
      console.error("Error setting request evaluation config:", error);
      res.status(500).json({ error: "Falha ao configurar avaliação da requisição" });
    }
  });

  // ============ CHAT CHANNELS (RF-36 to RF-40) ============
  
  // Zod schemas for chat validation
  const createChannelSchema = z.object({
    type: z.enum(["internal", "external", "supplier_specific"]),
    name: z.string().min(1).max(100),
    description: z.string().optional(),
    supplierId: z.string().optional(),
  });

  const createMessageSchema = z.object({
    content: z.string().min(1),
    messageType: z.enum(["text", "file", "system"]).optional(),
    replyToId: z.number().optional(),
    mentions: z.array(z.string()).optional(),
    attachmentUrl: z.string().optional(),
    attachmentName: z.string().optional(),
  });

  const addParticipantSchema = z.object({
    userId: z.string().optional(),
    companyId: z.string().optional(),
    role: z.enum(["admin", "moderator", "participant", "view_only"]),
    department: z.string().optional(),
  });

  const updateParticipantSchema = z.object({
    role: z.enum(["admin", "moderator", "participant", "view_only"]).optional(),
    canPost: z.boolean().optional(),
    canMention: z.boolean().optional(),
  });

  // Helper function to check channel access
  async function checkChannelAccess(
    channelId: number, 
    userId: string, 
    userRole: string,
    organizationId: string
  ): Promise<{ hasAccess: boolean; participant?: any; channel?: any; isAdmin: boolean }> {
    const channel = await storage.getChatChannel(channelId);
    if (!channel || channel.organizationId !== organizationId) {
      return { hasAccess: false, isAdmin: false };
    }
    
    const isOrgAdmin = hasPermission(userRole, 'admin:access');
    const participant = await storage.getChatParticipantByUser(channelId, userId);
    
    return { 
      hasAccess: isOrgAdmin || !!participant, 
      participant, 
      channel,
      isAdmin: isOrgAdmin || participant?.role === 'admin' || participant?.role === 'moderator'
    };
  }

  // Get channels for a request
  app.get("/api/requests/:requestId/chat/channels", protectedRoute, async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      if (!requireAppUser(req, res)) return;
      const requestId = getParam(req.params.requestId);
      const request = await storage.getRequest(requestId);
      
      if (!request) {
        return res.status(404).json({ error: "Requisição não encontrada" });
      }
      if (request.organizationId !== req.organizationId) {
        return res.status(403).json({ error: "Acesso não autorizado" });
      }
      
      const allChannels = await storage.getChatChannelsByRequest(requestId);
      const isOrgAdmin = hasPermission(req.appUser!.role, 'admin:access');
      
      const channelsWithUnread = await Promise.all(
        allChannels.map(async (channel) => {
          const participant = await storage.getChatParticipantByUser(channel.id, req.appUser!.id);
          const hasAccess = isOrgAdmin || !!participant;
          
          if (!hasAccess) {
            return null;
          }
          
          const unreadCount = await storage.getChatUnreadCount(channel.id, req.appUser!.id);
          const participants = await storage.getChatParticipants(channel.id);
          
          return {
            ...channel,
            unreadCount,
            participantCount: participants.length,
            userRole: participant?.role || (isOrgAdmin ? 'admin' : null),
          };
        })
      );
      
      res.json(channelsWithUnread.filter(Boolean));
    } catch (error) {
      console.error("Error fetching chat channels:", error);
      res.status(500).json({ error: "Falha ao carregar canais de chat" });
    }
  });

  // Create a new channel
  app.post("/api/requests/:requestId/chat/channels", protectedRoute, async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      const requestId = getParam(req.params.requestId);
      const request = await storage.getRequest(requestId);
      
      if (!request) {
        return res.status(404).json({ error: "Requisição não encontrada" });
      }
      if (request.organizationId !== req.organizationId) {
        return res.status(403).json({ error: "Acesso não autorizado" });
      }
      
      const validated = createChannelSchema.parse(req.body);
      
      const channel = await storage.createChatChannel({
        requestId,
        organizationId: req.organizationId!,
        type: validated.type,
        name: validated.name,
        description: validated.description,
        supplierId: validated.supplierId,
        createdById: req.appUser!.id,
      });
      
      await storage.addChatParticipant({
        channelId: channel.id,
        userId: req.appUser!.id,
        role: "admin",
        invitedById: req.appUser!.id,
        canPost: true,
        canMention: true,
      });
      
      res.status(201).json(channel);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Dados inválidos", details: error.errors });
      }
      console.error("Error creating chat channel:", error);
      res.status(500).json({ error: "Falha ao criar canal de chat" });
    }
  });

  // Get single channel details
  app.get("/api/chat/channels/:channelId", protectedRoute, async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      const channelId = parseInt(req.params.channelId as string, 10);
      if (isNaN(channelId)) {
        return res.status(400).json({ error: "ID do canal inválido" });
      }
      
      const { hasAccess, channel, participant } = await checkChannelAccess(
        channelId, 
        req.appUser!.id, 
        req.appUser!.role, 
        req.organizationId!
      );
      
      if (!hasAccess || !channel) {
        return res.status(404).json({ error: "Canal não encontrado" });
      }
      
      const participants = await storage.getChatParticipants(channelId);
      const unreadCount = await storage.getChatUnreadCount(channelId, req.appUser!.id);
      
      res.json({
        ...channel,
        participants,
        unreadCount,
        userRole: participant?.role,
      });
    } catch (error) {
      console.error("Error fetching chat channel:", error);
      res.status(500).json({ error: "Falha ao carregar canal de chat" });
    }
  });

  // Get messages for a channel
  app.get("/api/chat/channels/:channelId/messages", protectedRoute, async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      const channelId = parseInt(req.params.channelId as string, 10);
      if (isNaN(channelId)) {
        return res.status(400).json({ error: "ID do canal inválido" });
      }
      
      const { hasAccess } = await checkChannelAccess(
        channelId, 
        req.appUser!.id, 
        req.appUser!.role, 
        req.organizationId!
      );
      
      if (!hasAccess) {
        return res.status(403).json({ error: "Acesso não autorizado" });
      }
      
      const limit = parseInt(req.query.limit as string, 10) || 50;
      const before = req.query.before ? parseInt(req.query.before as string, 10) : undefined;
      
      const messages = await storage.getChatMessages(channelId, { limit, before });
      
      res.json(messages.reverse());
    } catch (error) {
      console.error("Error fetching chat messages:", error);
      res.status(500).json({ error: "Falha ao carregar mensagens" });
    }
  });

  // Send a message
  app.post("/api/chat/channels/:channelId/messages", protectedRoute, async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      const channelId = parseInt(req.params.channelId as string, 10);
      if (isNaN(channelId)) {
        return res.status(400).json({ error: "ID do canal inválido" });
      }
      
      const { hasAccess, participant } = await checkChannelAccess(
        channelId, 
        req.appUser!.id, 
        req.appUser!.role, 
        req.organizationId!
      );
      
      if (!hasAccess) {
        return res.status(403).json({ error: "Acesso não autorizado" });
      }
      
      if (participant && !participant.canPost) {
        return res.status(403).json({ error: "Você não tem permissão para enviar mensagens neste canal" });
      }
      
      const validated = createMessageSchema.parse(req.body);
      
      const message = await storage.createChatMessage({
        channelId,
        senderId: req.appUser!.id,
        content: validated.content,
        messageType: validated.messageType || "text",
        replyToId: validated.replyToId,
        mentions: validated.mentions,
        attachmentUrl: validated.attachmentUrl,
        attachmentName: validated.attachmentName,
      });
      
      await storage.markChannelAsRead(channelId, req.appUser!.id);
      
      // Get channel and participants for notifications
      const channel = await storage.getChatChannel(channelId);
      const participants = await storage.getChatParticipants(channelId);
      const senderName = req.appUser!.name;
      const contentPreview = validated.content.length > 100 
        ? validated.content.substring(0, 100) + '...' 
        : validated.content;
      
      // Create notifications for each participant (except sender)
      const participantUserIds: string[] = [];
      for (const p of participants) {
        if (p.userId && p.userId !== req.appUser!.id) {
          participantUserIds.push(p.userId);
          
          const notification = await storage.createNotification({
            organizationId: req.organizationId!,
            userId: p.userId,
            type: 'chat_message',
            title: `Nova mensagem em ${channel?.name || 'Canal'}`,
            message: `${senderName}: ${contentPreview}`,
            metadata: { channelId, messageId: message.id, requestId: channel?.requestId },
            read: false,
          });
          
          // Broadcast notification via WebSocket
          wsServer.broadcastNotification(notification, req.appUser!.id);
        }
      }
      
      // Broadcast the chat message via WebSocket to all participants
      if (channel) {
        wsServer.broadcastChatMessage(
          channelId,
          req.organizationId!,
          message,
          participantUserIds,
          req.appUser!.id
        );
      }
      
      res.status(201).json(message);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Dados inválidos", details: error.errors });
      }
      console.error("Error sending message:", error);
      res.status(500).json({ error: "Falha ao enviar mensagem" });
    }
  });

  // Edit a message
  app.patch("/api/chat/messages/:messageId", protectedRoute, async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      const messageId = parseInt(req.params.messageId as string, 10);
      if (isNaN(messageId)) {
        return res.status(400).json({ error: "ID da mensagem inválido" });
      }
      
      const existingMessage = await storage.getChatMessage(messageId);
      if (!existingMessage) {
        return res.status(404).json({ error: "Mensagem não encontrada" });
      }
      
      const { hasAccess, isAdmin } = await checkChannelAccess(
        existingMessage.channelId, 
        req.appUser!.id, 
        req.appUser!.role, 
        req.organizationId!
      );
      
      if (!hasAccess) {
        return res.status(403).json({ error: "Acesso não autorizado" });
      }
      
      const isSender = existingMessage.senderId === req.appUser!.id;
      if (!isSender && !isAdmin) {
        return res.status(403).json({ error: "Apenas o autor ou moderador pode editar esta mensagem" });
      }
      
      const { content } = z.object({ content: z.string().min(1) }).parse(req.body);
      
      const message = await storage.updateChatMessage(messageId, { content });
      res.json(message);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Dados inválidos", details: error.errors });
      }
      console.error("Error editing message:", error);
      res.status(500).json({ error: "Falha ao editar mensagem" });
    }
  });

  // Delete a message (soft)
  app.delete("/api/chat/messages/:messageId", protectedRoute, async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      const messageId = parseInt(req.params.messageId as string, 10);
      if (isNaN(messageId)) {
        return res.status(400).json({ error: "ID da mensagem inválido" });
      }
      
      const existingMessage = await storage.getChatMessage(messageId);
      if (!existingMessage) {
        return res.status(404).json({ error: "Mensagem não encontrada" });
      }
      
      const { hasAccess, isAdmin } = await checkChannelAccess(
        existingMessage.channelId, 
        req.appUser!.id, 
        req.appUser!.role, 
        req.organizationId!
      );
      
      if (!hasAccess) {
        return res.status(403).json({ error: "Acesso não autorizado" });
      }
      
      const isSender = existingMessage.senderId === req.appUser!.id;
      if (!isSender && !isAdmin) {
        return res.status(403).json({ error: "Apenas o autor ou moderador pode excluir esta mensagem" });
      }
      
      const message = await storage.deleteChatMessage(messageId);
      res.json({ success: true, message });
    } catch (error) {
      console.error("Error deleting message:", error);
      res.status(500).json({ error: "Falha ao excluir mensagem" });
    }
  });

  // Get participants
  app.get("/api/chat/channels/:channelId/participants", protectedRoute, async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      const channelId = parseInt(req.params.channelId as string, 10);
      if (isNaN(channelId)) {
        return res.status(400).json({ error: "ID do canal inválido" });
      }
      
      const { hasAccess } = await checkChannelAccess(
        channelId, 
        req.appUser!.id, 
        req.appUser!.role, 
        req.organizationId!
      );
      
      if (!hasAccess) {
        return res.status(403).json({ error: "Acesso não autorizado" });
      }
      
      const participants = await storage.getChatParticipants(channelId);
      res.json(participants);
    } catch (error) {
      console.error("Error fetching participants:", error);
      res.status(500).json({ error: "Falha ao carregar participantes" });
    }
  });

  // Add participant
  app.post("/api/chat/channels/:channelId/participants", protectedRoute, async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      const channelId = parseInt(req.params.channelId as string, 10);
      if (isNaN(channelId)) {
        return res.status(400).json({ error: "ID do canal inválido" });
      }
      
      const { hasAccess, isAdmin } = await checkChannelAccess(
        channelId, 
        req.appUser!.id, 
        req.appUser!.role, 
        req.organizationId!
      );
      
      if (!hasAccess) {
        return res.status(403).json({ error: "Acesso não autorizado" });
      }
      
      if (!isAdmin) {
        return res.status(403).json({ error: "Apenas administradores podem adicionar participantes" });
      }
      
      const validated = addParticipantSchema.parse(req.body);
      
      if (!validated.userId && !validated.companyId) {
        return res.status(400).json({ error: "É necessário informar userId ou companyId" });
      }
      
      const participant = await storage.addChatParticipant({
        channelId,
        userId: validated.userId,
        companyId: validated.companyId,
        role: validated.role,
        department: validated.department,
        invitedById: req.appUser!.id,
        canPost: true,
        canMention: true,
      });
      
      res.status(201).json(participant);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Dados inválidos", details: error.errors });
      }
      console.error("Error adding participant:", error);
      res.status(500).json({ error: "Falha ao adicionar participante" });
    }
  });

  // Update participant
  app.patch("/api/chat/participants/:participantId", protectedRoute, async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      const participantId = parseInt(req.params.participantId as string, 10);
      if (isNaN(participantId)) {
        return res.status(400).json({ error: "ID do participante inválido" });
      }
      
      const existingParticipant = await storage.getChatParticipant(participantId);
      if (!existingParticipant) {
        return res.status(404).json({ error: "Participante não encontrado" });
      }
      
      const { hasAccess, isAdmin, participant: currentUserParticipant } = await checkChannelAccess(
        existingParticipant.channelId, 
        req.appUser!.id, 
        req.appUser!.role, 
        req.organizationId!
      );
      
      if (!hasAccess) {
        return res.status(403).json({ error: "Acesso não autorizado" });
      }
      
      const isChannelAdmin = currentUserParticipant?.role === 'admin' || hasPermission(req.appUser!.role, 'admin:access');
      if (!isChannelAdmin) {
        return res.status(403).json({ error: "Apenas administradores podem alterar participantes" });
      }
      
      const validated = updateParticipantSchema.parse(req.body);
      
      const participant = await storage.updateChatParticipant(participantId, validated);
      res.json(participant);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Dados inválidos", details: error.errors });
      }
      console.error("Error updating participant:", error);
      res.status(500).json({ error: "Falha ao atualizar participante" });
    }
  });

  // Remove participant
  app.delete("/api/chat/participants/:participantId", protectedRoute, async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      const participantId = parseInt(req.params.participantId as string, 10);
      if (isNaN(participantId)) {
        return res.status(400).json({ error: "ID do participante inválido" });
      }
      
      const existingParticipant = await storage.getChatParticipant(participantId);
      if (!existingParticipant) {
        return res.status(404).json({ error: "Participante não encontrado" });
      }
      
      const { hasAccess, isAdmin } = await checkChannelAccess(
        existingParticipant.channelId, 
        req.appUser!.id, 
        req.appUser!.role, 
        req.organizationId!
      );
      
      if (!hasAccess) {
        return res.status(403).json({ error: "Acesso não autorizado" });
      }
      
      const isSelf = existingParticipant.userId === req.appUser!.id;
      if (!isSelf && !isAdmin) {
        return res.status(403).json({ error: "Apenas administradores podem remover participantes" });
      }
      
      const participant = await storage.removeChatParticipant(participantId);
      res.json({ success: true, participant });
    } catch (error) {
      console.error("Error removing participant:", error);
      res.status(500).json({ error: "Falha ao remover participante" });
    }
  });

  // Mark channel as read
  app.post("/api/chat/channels/:channelId/read", protectedRoute, async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      const channelId = parseInt(req.params.channelId as string, 10);
      if (isNaN(channelId)) {
        return res.status(400).json({ error: "ID do canal inválido" });
      }
      
      const { hasAccess } = await checkChannelAccess(
        channelId, 
        req.appUser!.id, 
        req.appUser!.role, 
        req.organizationId!
      );
      
      if (!hasAccess) {
        return res.status(403).json({ error: "Acesso não autorizado" });
      }
      
      const participant = await storage.markChannelAsRead(channelId, req.appUser!.id);
      res.json({ success: true, lastReadAt: participant?.lastReadAt });
    } catch (error) {
      console.error("Error marking channel as read:", error);
      res.status(500).json({ error: "Falha ao marcar canal como lido" });
    }
  });

  // ============ AUDIT LOGS ============
  // List audit logs for organization
  app.get("/api/audit", [...protectedRoute, requirePermission('admin:access')], async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      const { entityType, entityId, userId, action, startDate, endDate, limit, offset } = req.query;
      
      const filters: any = {};
      if (entityType) filters.entityType = entityType as string;
      if (entityId) filters.entityId = entityId as string;
      if (userId) filters.userId = userId as string;
      if (action) filters.action = action as string;
      if (startDate) filters.startDate = new Date(startDate as string);
      if (endDate) filters.endDate = new Date(endDate as string);
      if (limit) filters.limit = parseInt(limit as string, 10);
      if (offset) filters.offset = parseInt(offset as string, 10);
      
      const [logs, total] = await Promise.all([
        storage.getAuditLogs(req.organizationId!, filters),
        storage.getAuditLogsCount(req.organizationId!, filters)
      ]);
      
      res.json({ logs, total, limit: filters.limit || 50, offset: filters.offset || 0 });
    } catch (error) {
      console.error("Error fetching audit logs:", error);
      res.status(500).json({ error: "Falha ao buscar logs de auditoria" });
    }
  });

  // Export audit logs as CSV
  app.get("/api/audit/export", [...protectedRoute, requirePermission('admin:access')], async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      const { entityType, entityId, userId, action, startDate, endDate } = req.query;
      
      const filters: any = { limit: 10000 };
      if (entityType) filters.entityType = entityType as string;
      if (entityId) filters.entityId = entityId as string;
      if (userId) filters.userId = userId as string;
      if (action) filters.action = action as string;
      if (startDate) filters.startDate = new Date(startDate as string);
      if (endDate) filters.endDate = new Date(endDate as string);
      
      const logs = await storage.getAuditLogs(req.organizationId!, filters);
      const csv = auditService.generateCSV(logs);
      
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename="audit_logs_${new Date().toISOString().split('T')[0]}.csv"`);
      res.send(csv);
    } catch (error) {
      console.error("Error exporting audit logs:", error);
      res.status(500).json({ error: "Falha ao exportar logs de auditoria" });
    }
  });

  app.get("/api/audit/entity/:entityType/:entityId", [...protectedRoute], async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      const { entityType, entityId } = req.params;

      if (entityType === "request") {
        const request = await storage.getRequest(entityId);
        if (!request || request.organizationId !== req.organizationId) {
          return res.status(404).json({ error: "Entidade não encontrada" });
        }
      } else if (entityType === "proposal") {
        const proposal = await storage.getProposal(entityId);
        if (!proposal) {
          return res.status(404).json({ error: "Entidade não encontrada" });
        }
        const request = await storage.getRequest(proposal.requestId);
        if (!request || request.organizationId !== req.organizationId) {
          return res.status(404).json({ error: "Entidade não encontrada" });
        }
      } else {
        if (!req.appUser || !hasPermission(req.appUser.role, 'admin:access')) {
          return res.status(403).json({ error: "Acesso negado" });
        }
      }

      const logs = await storage.getAuditLogsByEntity(entityType as string, entityId as string);
      const filteredLogs = logs.filter(log => log.organizationId === req.organizationId);
      
      res.json(filteredLogs);
    } catch (error) {
      console.error("Error fetching entity audit logs:", error);
      res.status(500).json({ error: "Falha ao buscar logs de auditoria da entidade" });
    }
  });

  // ============ SUPPLIER PORTAL (RF-55 to RF-59) ============
  // Note: These endpoints use isAuthenticated + extractUserId (not protectedRoute) 
  // because suppliers may not have an organization assigned
  
  // RF-55 & RF-56: List published opportunities with search and filters
  app.get("/api/supplier/opportunities", isAuthenticated, extractUserId, async (req: Request, res: Response) => {
    try {
      const { search, category, type, region, minVolume, maxVolume, limit, offset } = req.query;
      
      const opportunities = await storage.listPublishedOpportunities({
        search: search as string,
        category: category as string,
        type: type as string,
        region: region as string,
        minVolume: minVolume ? parseInt(minVolume as string) : undefined,
        maxVolume: maxVolume ? parseInt(maxVolume as string) : undefined,
        limit: limit ? parseInt(limit as string) : 20,
        offset: offset ? parseInt(offset as string) : 0,
      });
      
      const userId = (req as any).userId;
      let supplierCompany: any = null;
      if (userId) {
        const user = await storage.getUser(userId);
        if (user) {
          const supplierCompanies = await storage.listCompanies(user.organizationId, { type: "supplier" });
          supplierCompany = supplierCompanies[0];
        }
      }

      const isVerified = supplierCompany?.verified === true;
      const filteredOpportunities = opportunities.filter(opp => {
        if (opp.visibility === "public") return true;
        if (opp.visibility === "private" && isVerified) return true;
        return false;
      });
      
      // Get items for each opportunity to calculate total volume and get categories
      const opportunitiesWithDetails = await Promise.all(
        filteredOpportunities.map(async (opp) => {
          const items = await storage.listRequestItems(opp.id);
          const totalVolume = items.reduce((sum, item) => sum + (item.quantity || 0), 0);
          const categories = Array.from(new Set(items.map(item => item.category).filter(Boolean)));
          
          // Get organization name
          const org = await storage.getOrganization(opp.organizationId);
          
          return {
            ...opp,
            buyerName: org?.name || "Empresa",
            itemCount: items.length,
            totalVolume,
            categories,
          };
        })
      );
      
      res.json({
        opportunities: opportunitiesWithDetails,
        total: filteredOpportunities.length,
        limit: limit ? parseInt(limit as string) : 20,
        offset: offset ? parseInt(offset as string) : 0,
      });
    } catch (error) {
      console.error("Error fetching opportunities:", error);
      res.status(500).json({ error: "Falha ao buscar oportunidades" });
    }
  });
  
  // Get single opportunity details for suppliers
  app.get("/api/supplier/opportunities/:id", isAuthenticated, extractUserId, async (req: Request, res: Response) => {
    try {
      const id = req.params.id as string;
      const request = await storage.getRequest(id);
      
      if (!request) {
        return res.status(404).json({ error: "Oportunidade não encontrada" });
      }
      
      // Only show published opportunities
      if (request.status !== "published") {
        return res.status(404).json({ error: "Oportunidade não disponível" });
      }
      
      const items = await storage.listRequestItems(id);
      const org = await storage.getOrganization(request.organizationId);
      
      res.json({
        ...request,
        buyerName: org?.name || "Empresa",
        items,
      });
    } catch (error) {
      console.error("Error fetching opportunity:", error);
      res.status(500).json({ error: "Falha ao buscar oportunidade" });
    }
  });
  
  // RF-57: Supplier alert preferences
  app.get("/api/supplier/alert-preferences", isAuthenticated, extractUserId, async (req: Request, res: Response) => {
    try {
      if (!req.userId) return res.status(401).json({ error: "Unauthorized" });
      const userId = req.userId!;
      const prefs = await storage.getSupplierAlertPreferences(userId);
      res.json(prefs || null);
    } catch (error) {
      console.error("Error fetching alert preferences:", error);
      res.status(500).json({ error: "Falha ao buscar preferências de alerta" });
    }
  });
  
  app.post("/api/supplier/alert-preferences", isAuthenticated, extractUserId, async (req: Request, res: Response) => {
    try {
      if (!req.userId) return res.status(401).json({ error: "Unauthorized" });
      const userId = req.userId!;
      const { companyId, categories, regions, types, minVolume, maxVolume, active } = req.body;
      
      // Check if preferences already exist
      const existing = await storage.getSupplierAlertPreferences(userId);
      
      if (existing) {
        const updated = await storage.updateSupplierAlertPreferences(existing.id, {
          categories,
          regions,
          types,
          minVolume,
          maxVolume,
          active: active ?? true,
        });
        return res.json(updated);
      }
      
      const prefs = await storage.createSupplierAlertPreferences({
        userId,
        companyId: companyId || null,
        categories: categories || [],
        regions: regions || [],
        types: types || [],
        minVolume,
        maxVolume,
        active: active ?? true,
      });
      
      res.status(201).json(prefs);
    } catch (error) {
      console.error("Error saving alert preferences:", error);
      res.status(500).json({ error: "Falha ao salvar preferências de alerta" });
    }
  });
  
  app.put("/api/supplier/alert-preferences", isAuthenticated, extractUserId, async (req: Request, res: Response) => {
    try {
      if (!req.userId) return res.status(401).json({ error: "Unauthorized" });
      const userId = req.userId!;
      const { categories, regions, types, minVolume, maxVolume, active } = req.body;
      
      const existing = await storage.getSupplierAlertPreferences(userId);
      
      if (!existing) {
        return res.status(404).json({ error: "Preferências não encontradas" });
      }
      
      const updated = await storage.updateSupplierAlertPreferences(existing.id, {
        categories,
        regions,
        types,
        minVolume,
        maxVolume,
        active,
      });
      
      res.json(updated);
    } catch (error) {
      console.error("Error updating alert preferences:", error);
      res.status(500).json({ error: "Falha ao atualizar preferências de alerta" });
    }
  });

  app.get("/api/supplier/my-company", protectedRoute, async (req: Request, res: Response) => {
    try {
      if (!req.organizationId) return res.status(401).json({ error: "Not authenticated" });

      const supplierCompanies = await storage.listCompanies(req.organizationId, { type: "supplier" });
      const primaryCompany = supplierCompanies[0];

      if (!primaryCompany) {
        return res.status(404).json({ error: "No supplier company found" });
      }

      res.json(primaryCompany);
    } catch (error) {
      console.error("Error fetching supplier company:", error);
      res.status(500).json({ error: "Failed to fetch company profile" });
    }
  });

  app.patch("/api/supplier/my-company", protectedRoute, async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      if (!req.organizationId) return res.status(401).json({ error: "Not authenticated" });

      const supplierCompanies = await storage.listCompanies(req.organizationId!, { type: "supplier" });
      const primaryCompany = supplierCompanies[0];

      if (!primaryCompany) {
        return res.status(404).json({ error: "No supplier company found" });
      }

      const { id, organizationId, verified, type, createdAt, ...allowedUpdates } = req.body;

      const updated = await storage.updateCompany(primaryCompany.id, allowedUpdates);
      res.json(updated);
    } catch (error) {
      console.error("Error updating supplier company:", error);
      res.status(500).json({ error: "Failed to update company profile" });
    }
  });

  // Supplier Dashboard Metrics
  app.get("/api/supplier/metrics", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const userClaims = (req.user as any)?.claims;
      if (!userClaims?.email) {
        return res.status(401).json({ error: "Não autorizado" });
      }
      const user = await storage.getUserByEmail(userClaims.email);
      if (!user) {
        return res.status(404).json({ error: "Usuário não encontrado" });
      }

      const supplierCompanies = await storage.listCompanies(user.organizationId, { type: "supplier" });
      const primaryCompany = supplierCompanies[0];

      if (!primaryCompany) {
        return res.json({
          openOpportunities: { count: 0, directInvites: 0 },
          proposalsSent: { total: 0, pending: 0 },
          conversionRate: { rate: 0, trend: 0 },
          revenueYTD: { amount: "0", deliveredOrders: 0 },
          performanceData: [],
          recentOpportunities: [],
          documentAlerts: [],
          companyName: "Empresa não encontrada",
          companyCode: "",
          verificationStatus: "pending",
          participationRate: 0,
          winRate: 0,
          totalNegotiatedValue: 0,
          averageRating: 0,
          pendingDeadlines: [],
          recentNotifications: [],
          receivedRequests: [],
        });
      }

      const allProposals = await storage.listProposalsByCompany(primaryCompany.id);

      const publishedRequests = await storage.listRequests(user.organizationId, { status: "published" });

      const totalProposals = allProposals.length;
      const pendingProposals = allProposals.filter(p => p.status === "submitted" || p.status === "under_review").length;
      const acceptedProposals = allProposals.filter(p => p.status === "accepted");
      const rejectedProposals = allProposals.filter(p => p.status === "rejected");
      const conversionRate = totalProposals > 0 ? Math.round((acceptedProposals.length / totalProposals) * 100) : 0;

      const currentYear = new Date().getFullYear();
      const acceptedThisYear = acceptedProposals.filter(p => {
        const created = new Date(p.createdAt);
        return created.getFullYear() === currentYear;
      });
      const revenueYTD = acceptedThisYear.reduce((sum: number, p: any) => sum + parseFloat(p.totalAmount || "0"), 0);

      const monthAbbr = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];
      const now = new Date();
      const performanceData = [];
      for (let i = 5; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const month = d.getMonth();
        const year = d.getFullYear();
        const won = allProposals.filter(p => {
          const c = new Date(p.createdAt);
          return c.getMonth() === month && c.getFullYear() === year && p.status === "accepted";
        }).length;
        const lost = allProposals.filter(p => {
          const c = new Date(p.createdAt);
          return c.getMonth() === month && c.getFullYear() === year && p.status === "rejected";
        }).length;
        performanceData.push({ month: monthAbbr[month], won, lost });
      }

      const recentOpportunities = publishedRequests
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, 5)
        .map(r => {
          const daysRemaining = r.deadline
            ? Math.max(0, Math.ceil((new Date(r.deadline).getTime() - now.getTime()) / (1000 * 60 * 60 * 24)))
            : null;
          return {
            id: r.id,
            title: r.title,
            code: r.code,
            deadline: r.deadline,
            daysRemaining,
          };
        });

      const docs = await storage.listSupplierDocuments(user.organizationId, { companyId: primaryCompany.id });
      const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
      const documentAlerts = docs
        .filter(d => d.expiresAt && new Date(d.expiresAt) <= thirtyDaysFromNow && new Date(d.expiresAt) >= now)
        .map(d => ({
          id: d.id,
          name: d.name,
          daysUntilExpiry: Math.ceil((new Date(d.expiresAt!).getTime() - now.getTime()) / (1000 * 60 * 60 * 24)),
        }));

      const participationRate = publishedRequests.length > 0
        ? Math.round((totalProposals / publishedRequests.length) * 100)
        : 0;

      const decidedCount = acceptedProposals.length + rejectedProposals.length;
      const winRate = decidedCount > 0
        ? Math.round((acceptedProposals.length / decidedCount) * 100)
        : 0;

      const totalNegotiatedValue = allProposals.reduce((sum: number, p: any) => sum + parseFloat(p.totalAmount || "0"), 0);

      // TODO: Replace with real ratings from a ratings table when implemented
      const averageRating = 4.2;

      const pendingProposalsList = allProposals.filter(p => p.status === "submitted" || p.status === "under_review");
      const pendingDeadlines = await Promise.all(
        pendingProposalsList.map(async (p: any) => {
          const req = publishedRequests.find(r => r.id === p.requestId) || await storage.getRequest(p.requestId);
          const deadline = req?.deadline ? new Date(req.deadline) : null;
          const daysRemaining = deadline
            ? Math.max(0, Math.ceil((deadline.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)))
            : null;
          return {
            id: p.id,
            title: req?.title || "Proposta",
            code: p.code,
            deadline: req?.deadline || null,
            daysRemaining,
          };
        })
      );

      const userNotifications = await storage.listNotifications(user.organizationId, user.id);
      const recentNotifications = userNotifications
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, 5)
        .map(n => ({
          id: n.id,
          type: n.type,
          title: n.title,
          message: n.message,
          read: n.read,
          createdAt: n.createdAt,
          link: n.link,
        }));

      const receivedRequests = await Promise.all(
        publishedRequests
          .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
          .slice(0, 5)
          .map(async (r) => {
            const items = await storage.listRequestItems(r.id);
            const daysRemaining = r.deadline
              ? Math.max(0, Math.ceil((new Date(r.deadline).getTime() - now.getTime()) / (1000 * 60 * 60 * 24)))
              : null;
            return {
              id: r.id,
              title: r.title,
              code: r.code,
              deadline: r.deadline,
              daysRemaining,
              itemCount: items.length,
              estimatedValue: r.estimatedValue || "0",
            };
          })
      );

      res.json({
        openOpportunities: { count: publishedRequests.length, directInvites: 0 },
        proposalsSent: { total: totalProposals, pending: pendingProposals },
        conversionRate: { rate: conversionRate, trend: 0 },
        revenueYTD: { amount: revenueYTD.toString(), deliveredOrders: acceptedThisYear.length },
        performanceData,
        recentOpportunities,
        documentAlerts,
        companyName: primaryCompany?.name || "Empresa não encontrada",
        companyCode: primaryCompany ? `SUP-${primaryCompany.id.slice(-5).toUpperCase()}` : "",
        verificationStatus: primaryCompany?.status || "pending",
        participationRate,
        winRate,
        totalNegotiatedValue,
        averageRating,
        pendingDeadlines,
        recentNotifications,
        receivedRequests,
      });
    } catch (error) {
      console.error("Error fetching supplier metrics:", error);
      res.status(500).json({ error: "Falha ao buscar métricas do fornecedor" });
    }
  });

  // RF-59: Supplier's proposals tracking
  app.get("/api/supplier/my-proposals", isAuthenticated, extractUserId, async (req: Request, res: Response) => {
    try {
      if (!req.userId) return res.status(401).json({ error: "Unauthorized" });
      const userId = req.userId!;
      
      // Get user to find their company
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ error: "Usuário não encontrado" });
      }
      
      // Get all companies the user might be associated with
      const companies = await storage.listCompanies(user.organizationId, { type: "supplier" });
      
      // For demo purposes, get proposals from all supplier companies in the organization
      // In a real scenario, you'd have a direct user-company link
      let allProposals: any[] = [];
      
      for (const company of companies) {
        const proposals = await storage.listProposalsByCompany(company.id);
        allProposals = allProposals.concat(proposals.map(p => ({ ...p, companyName: company.name })));
      }
      
      // Enrich proposals with request information
      const enrichedProposals = await Promise.all(
        allProposals.map(async (proposal) => {
          const request = await storage.getRequest(proposal.requestId);
          return {
            ...proposal,
            requestTitle: request?.title || "Requisição não encontrada",
            requestCode: request?.code || "",
            requestStatus: request?.status || "",
            requestDeadline: request?.deadline,
          };
        })
      );
      
      res.json(enrichedProposals);
    } catch (error) {
      console.error("Error fetching supplier proposals:", error);
      res.status(500).json({ error: "Falha ao buscar propostas" });
    }
  });

  // ============ SUPPLIER PROPOSAL SUBMISSION ============

  app.post("/api/supplier/proposals/validate", isAuthenticated, extractUserId, async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      const { requestId, items, paymentTerms, validUntil, freightType, freightCost, remarks } = req.body;
      const errors: string[] = [];

      if (!requestId) errors.push("requestId is required");
      if (!items || !Array.isArray(items) || items.length === 0) errors.push("items array is required and must not be empty");
      if (!paymentTerms) errors.push("paymentTerms is required");
      if (!validUntil) errors.push("validUntil is required");
      if (!freightType || !["cif", "fob"].includes(freightType)) errors.push("freightType must be 'cif' or 'fob'");

      if (items && Array.isArray(items)) {
        items.forEach((item: any, idx: number) => {
          if (!item.requestItemId) errors.push(`items[${idx}].requestItemId is required`);
          if (item.unitPrice == null || isNaN(Number(item.unitPrice)) || Number(item.unitPrice) <= 0) errors.push(`items[${idx}].unitPrice must be a positive number`);
          if (item.quantity == null || isNaN(Number(item.quantity)) || Number(item.quantity) <= 0) errors.push(`items[${idx}].quantity must be a positive number`);
        });
      }

      if (validUntil && isNaN(Date.parse(validUntil))) errors.push("validUntil must be a valid date string");

      if (errors.length > 0) {
        return res.json({ valid: false, errors });
      }

      const supplierCompanies = await storage.listCompanies(req.organizationId!, { type: "supplier" });
      if (supplierCompanies.length === 0) {
        return res.json({ valid: false, errors: ["No supplier company found for your organization"] });
      }

      const request = await storage.getRequest(requestId);
      if (!request) {
        return res.json({ valid: false, errors: ["Request not found"] });
      }
      if (request.status !== "published") {
        return res.json({ valid: false, errors: ["Request is not published"] });
      }

      return res.json({ valid: true });
    } catch (error) {
      console.error("Supplier proposal validate error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.post("/api/supplier/proposals", isAuthenticated, extractUserId, async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      const { requestId, items, paymentTerms, validUntil, freightType, freightCost, remarks } = req.body;

      if (!requestId || !items || !Array.isArray(items) || items.length === 0 || !paymentTerms || !validUntil || !freightType) {
        return res.status(400).json({ error: "Missing required fields: requestId, items, paymentTerms, validUntil, freightType" });
      }

      if (!["cif", "fob"].includes(freightType)) {
        return res.status(400).json({ error: "freightType must be 'cif' or 'fob'" });
      }

      const supplierCompanies = await storage.listCompanies(req.organizationId!, { type: "supplier" });
      if (supplierCompanies.length === 0) {
        return res.status(403).json({ error: "No supplier company found for your organization" });
      }
      const supplierCompany = supplierCompanies[0];

      const request = await storage.getRequest(requestId);
      if (!request) {
        return res.status(404).json({ error: "Request not found" });
      }
      if (request.status !== "published") {
        return res.status(400).json({ error: "Request is not published" });
      }

      const nanoid = Date.now().toString(36).slice(-6);
      const year = new Date().getFullYear();
      const code = `PROP-${year}-${nanoid}`;

      let totalAmount = 0;
      const parsedItems = items.map((item: any) => {
        const unitPrice = Number(item.unitPrice);
        const quantity = Number(item.quantity);
        const totalPrice = unitPrice * quantity;
        totalAmount += totalPrice;
        return {
          requestItemId: item.requestItemId,
          unitPrice: unitPrice.toFixed(2),
          quantity,
          brandModel: item.brandModel || null,
          leadTime: item.leadTime || null,
          notes: item.notes || null,
          totalPrice: totalPrice.toFixed(2),
        };
      });

      let proposal = await storage.createProposal({
        requestId,
        companyId: supplierCompany.id,
        submittedById: req.userId!,
        code,
        currency: "BRL",
        paymentTerms,
        validUntil: new Date(validUntil),
        freightType,
        freightCost: freightCost ? String(freightCost) : "0",
        remarks: remarks || null,
        totalAmount: totalAmount.toFixed(2),
        status: "submitted",
      });

      const submitted = await storage.submitProposal(proposal.id);
      if (submitted) proposal = submitted;

      const createdItems = [];
      for (const item of parsedItems) {
        const created = await storage.createProposalItem({
          proposalId: proposal.id,
          ...item,
        });
        createdItems.push(created);
      }

      res.status(201).json({ ...proposal, items: createdItems });
    } catch (error) {
      console.error("Supplier proposal submission error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // ============ CART (RF-60 to RF-65) ============
  
  // GET /api/cart - Get all cart items for the current user with summary
  app.get("/api/cart", protectedRoute, async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      const userId = req.appUser!.id;
      const organizationId = req.organizationId!;
      
      const items = await storage.getCartItems(userId, organizationId);
      const summary = await storage.getCartSummary(userId, organizationId);
      
      res.json({
        items,
        summary,
      });
    } catch (error) {
      console.error("Error fetching cart:", error);
      res.status(500).json({ error: "Falha ao buscar carrinho" });
    }
  });
  
  // POST /api/cart - Add item to cart
  app.post("/api/cart", protectedRoute, async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      const userId = req.appUser!.id;
      const organizationId = req.organizationId!;
      
      const { 
        productId, 
        productName, 
        productCategory, 
        productNcmCode,
        quantity, 
        unitPrice, 
        supplierId, 
        supplierName, 
        contractId, 
        hasContract, 
        mode,
        metadata,
      } = req.body;
      
      if (!productName) {
        return res.status(400).json({ error: "Nome do produto é obrigatório" });
      }
      
      if (!quantity || quantity < 1) {
        return res.status(400).json({ error: "Quantidade deve ser maior que zero" });
      }
      
      if (!unitPrice || parseFloat(unitPrice) <= 0) {
        return res.status(400).json({ error: "Preço unitário deve ser maior que zero" });
      }
      
      const cartItem = await storage.addToCart({
        userId,
        organizationId,
        productId: productId || null,
        productName,
        productCategory: productCategory || null,
        productNcmCode: productNcmCode || null,
        quantity: parseInt(quantity),
        unitPrice: unitPrice.toString(),
        supplierId: supplierId || null,
        supplierName: supplierName || null,
        contractId: contractId || null,
        hasContract: hasContract ?? false,
        mode: mode || "checkout",
        metadata: metadata || null,
      });
      
      res.status(201).json(cartItem);
    } catch (error) {
      console.error("Error adding to cart:", error);
      res.status(500).json({ error: "Falha ao adicionar ao carrinho" });
    }
  });
  
  // PUT /api/cart/:id - Update cart item
  app.put("/api/cart/:id", protectedRoute, async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      const userId = req.appUser!.id;
      const organizationId = req.organizationId!;
      const id = req.params.id as string;
      
      const existingItem = await storage.getCartItem(id);
      if (!existingItem) {
        return res.status(404).json({ error: "Item não encontrado" });
      }
      
      if (existingItem.userId !== userId || existingItem.organizationId !== organizationId) {
        return res.status(403).json({ error: "Acesso negado a este item" });
      }
      
      const { quantity, unitPrice, mode, metadata } = req.body;
      
      const updates: any = {};
      if (quantity !== undefined) {
        if (quantity < 1) {
          return res.status(400).json({ error: "Quantidade deve ser maior que zero" });
        }
        updates.quantity = parseInt(quantity);
      }
      if (unitPrice !== undefined) {
        if (parseFloat(unitPrice) <= 0) {
          return res.status(400).json({ error: "Preço unitário deve ser maior que zero" });
        }
        updates.unitPrice = unitPrice.toString();
      }
      if (mode !== undefined) {
        if (!["checkout", "rfq"].includes(mode)) {
          return res.status(400).json({ error: "Modo inválido. Use 'checkout' ou 'rfq'" });
        }
        updates.mode = mode;
      }
      if (metadata !== undefined) {
        updates.metadata = metadata;
      }
      
      const updatedItem = await storage.updateCartItem(id, updates);
      res.json(updatedItem);
    } catch (error) {
      console.error("Error updating cart item:", error);
      res.status(500).json({ error: "Falha ao atualizar item do carrinho" });
    }
  });
  
  // DELETE /api/cart/:id - Remove item from cart
  app.delete("/api/cart/:id", protectedRoute, async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      const userId = req.appUser!.id;
      const organizationId = req.organizationId!;
      const id = req.params.id as string;
      
      const existingItem = await storage.getCartItem(id);
      if (!existingItem) {
        return res.status(404).json({ error: "Item não encontrado" });
      }
      
      if (existingItem.userId !== userId || existingItem.organizationId !== organizationId) {
        return res.status(403).json({ error: "Acesso negado a este item" });
      }
      
      await storage.removeFromCart(id);
      res.json({ success: true, message: "Item removido do carrinho" });
    } catch (error) {
      console.error("Error removing from cart:", error);
      res.status(500).json({ error: "Falha ao remover item do carrinho" });
    }
  });
  
  // DELETE /api/cart - Clear entire cart
  app.delete("/api/cart", protectedRoute, async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      const userId = req.appUser!.id;
      const organizationId = req.organizationId!;
      
      await storage.clearCart(userId, organizationId);
      res.json({ success: true, message: "Carrinho limpo com sucesso" });
    } catch (error) {
      console.error("Error clearing cart:", error);
      res.status(500).json({ error: "Falha ao limpar carrinho" });
    }
  });
  
  // PATCH /api/cart/mode - Change cart mode between 'checkout' and 'rfq'
  app.patch("/api/cart/mode", protectedRoute, async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      const userId = req.appUser!.id;
      const organizationId = req.organizationId!;
      const { mode } = req.body;
      
      if (!mode || !["checkout", "rfq"].includes(mode)) {
        return res.status(400).json({ error: "Modo inválido. Use 'checkout' ou 'rfq'" });
      }
      
      await storage.updateCartMode(userId, organizationId, mode);
      
      const items = await storage.getCartItems(userId, organizationId);
      const summary = await storage.getCartSummary(userId, organizationId);
      
      res.json({
        success: true,
        message: `Modo do carrinho alterado para ${mode}`,
        items,
        summary,
      });
    } catch (error) {
      console.error("Error updating cart mode:", error);
      res.status(500).json({ error: "Falha ao alterar modo do carrinho" });
    }
  });
  
  // POST /api/cart/checkout - Create order from cart (direct checkout for contract items)
  app.post("/api/cart/checkout", protectedRoute, async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      const userId = req.appUser!.id;
      const organizationId = req.organizationId!;
      
      const items = await storage.getCartItems(userId, organizationId);
      
      if (items.length === 0) {
        return res.status(400).json({ error: "Carrinho vazio" });
      }
      
      const checkoutItems = items.filter(item => item.hasContract);
      
      if (checkoutItems.length === 0) {
        return res.status(400).json({ 
          error: "Nenhum item com contrato no carrinho para checkout direto",
          hint: "Apenas itens com contrato podem ser comprados diretamente. Use /api/cart/rfq para itens sem contrato."
        });
      }
      
      // RF-70: Budget enforcement before checkout
      const checkoutTotal = checkoutItems.reduce((sum, item) => {
        return sum + (parseFloat(item.unitPrice) * item.quantity);
      }, 0);
      if (checkoutTotal > 0) {
        const budgetSettings = await storage.getBudgetSettings(organizationId);
        if (budgetSettings) {
          const budgetImpact = await storage.calculateBudgetImpact(organizationId, checkoutTotal);
          if (budgetImpact.exceedsBudget) {
            if (budgetSettings.blockOnBudgetExceeded) {
              if (budgetSettings.requireApprovalOnExceed && budgetSettings.allowOverBudgetWithApproval) {
                // Allow but add warning - don't block
              } else {
                return res.status(400).json({
                  error: "Orçamento insuficiente. O valor estimado desta requisição excede o saldo disponível.",
                  budgetInfo: {
                    available: budgetImpact.currentAvailable,
                    requested: checkoutTotal,
                    deficit: Math.abs(budgetImpact.afterRequest),
                  },
                });
              }
            }
          }
        }
      }

      const subtotal = checkoutItems.reduce((sum, item) => {
        return sum + (parseFloat(item.unitPrice) * item.quantity);
      }, 0);
      
      const orderCode = await storage.generateOrderCode(organizationId);
      
      const supplierName = checkoutItems[0].supplierName;
      const supplierId = checkoutItems[0].supplierId;
      
      const order = await storage.createOrder({
        organizationId,
        code: orderCode,
        buyerId: userId,
        supplierId: supplierId || undefined,
        supplierName: supplierName || undefined,
        status: "pending",
        paymentStatus: "pending",
        subtotal: subtotal.toFixed(2),
        totalAmount: subtotal.toFixed(2),
        currency: "BRL",
        notes: `Pedido criado via checkout direto com ${checkoutItems.length} item(s)`,
      });
      
      for (const item of checkoutItems) {
        const totalPrice = parseFloat(item.unitPrice) * item.quantity;
        await storage.createOrderItem({
          orderId: order.id,
          productId: item.productId || undefined,
          productName: item.productName,
          productCategory: item.productCategory || undefined,
          ncmCode: item.productNcmCode || undefined,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          totalPrice: totalPrice.toFixed(2),
        });
      }
      
      await storage.clearCart(userId, organizationId);
      
      res.status(201).json({
        success: true,
        message: "Pedido criado com sucesso",
        order,
        itemCount: checkoutItems.length,
      });
    } catch (error) {
      console.error("Error creating order from cart:", error);
      res.status(500).json({ error: "Falha ao criar pedido" });
    }
  });
  
  // POST /api/cart/rfq - Create RFQ/Request from cart
  app.post("/api/cart/rfq", protectedRoute, async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      const userId = req.appUser!.id;
      const organizationId = req.organizationId!;
      const { title, description, deadline, deliveryLocation } = req.body;
      
      const items = await storage.getCartItems(userId, organizationId);
      
      if (items.length === 0) {
        return res.status(400).json({ error: "Carrinho vazio" });
      }
      
      const code = await storage.generateRequestCode(req.organizationId!, "RFQ");
      
      const requestTitle = title || `Solicitação de Cotação - ${items.length} item(s)`;
      const requestDescription = description || items.map(item => 
        `${item.productName} (Qtd: ${item.quantity})`
      ).join(", ");
      
      const request = await storage.createRequest({
        organizationId,
        createdById: userId,
        code,
        title: requestTitle,
        description: requestDescription,
        type: "rfq",
        currency: "BRL",
        deadline: deadline ? new Date(deadline) : undefined,
        deliveryLocation: deliveryLocation || undefined,
        visibility: "private",
        status: "draft",
      });
      
      for (const item of items) {
        const targetPrice = parseFloat(item.unitPrice);
        await storage.createRequestItem({
          requestId: request.id,
          name: item.productName,
          category: item.productCategory || undefined,
          ncmCode: item.productNcmCode || undefined,
          quantity: item.quantity,
          unit: "Unidade",
          targetPrice: targetPrice > 0 ? targetPrice.toFixed(2) : undefined,
        });
      }
      
      await storage.clearCart(userId, organizationId);
      
      res.status(201).json({
        success: true,
        message: "Solicitação de cotação criada com sucesso",
        request,
        itemCount: items.length,
      });
    } catch (error) {
      console.error("Error creating RFQ from cart:", error);
      res.status(500).json({ error: "Falha ao criar solicitação de cotação" });
    }
  });

  // ============ BUYER ORDERS ============
  app.get("/api/orders", protectedRoute, async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      const organizationId = req.organizationId!;
      const { status, limit, offset, supplierId } = req.query;
      const ordersList = await storage.listOrders(organizationId, {
        status: status as string | undefined,
        supplierId: supplierId as string | undefined,
        limit: limit ? parseInt(limit as string) : 50,
        offset: offset ? parseInt(offset as string) : 0,
      });
      const ordersWithItems = await Promise.all(
        ordersList.map(async (order) => {
          const items = await storage.getOrderItems(order.id);
          return { ...order, items };
        })
      );
      res.json({ orders: ordersWithItems, total: ordersList.length });
    } catch (error) {
      console.error("Error listing orders:", error);
      res.status(500).json({ error: "Falha ao listar pedidos" });
    }
  });

  app.get("/api/orders/:id", protectedRoute, async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      const organizationId = req.organizationId!;
      const order = await storage.getOrder(req.params.id);
      if (!order) {
        return res.status(404).json({ error: "Pedido não encontrado" });
      }
      if (order.organizationId !== organizationId) {
        return res.status(403).json({ error: "Acesso negado" });
      }
      const items = await storage.getOrderItems(order.id);
      res.json({ ...order, items });
    } catch (error) {
      console.error("Error getting order:", error);
      res.status(500).json({ error: "Falha ao buscar pedido" });
    }
  });

  app.put("/api/orders/:id/status", protectedRoute, async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      const order = await storage.getOrder(req.params.id);
      if (!order || order.organizationId !== req.organizationId) {
        return res.status(404).json({ error: "Pedido não encontrado" });
      }
      const { status } = req.body;
      const validStatuses = ["pending", "confirmed", "in_production", "shipped", "delivered", "cancelled"];
      if (!validStatuses.includes(status)) {
        return res.status(400).json({ error: "Status inválido" });
      }
      const updated = await storage.updateOrder(order.id, { status });
      res.json(updated);
    } catch (error) {
      console.error("Error updating order status:", error);
      res.status(500).json({ error: "Falha ao atualizar status" });
    }
  });

  // ============ BUDGET CONTROL (RF-66 to RF-73) ============
  
  // GET /api/budgets/summary - Get budget summary with KPIs (must come before :id route)
  app.get("/api/budgets/summary", protectedRoute, async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      const { costCenterId, year } = req.query;
      const summary = await storage.getBudgetSummary(
        req.organizationId!,
        costCenterId as string | undefined,
        year ? parseInt(year as string) : undefined
      );
      res.json(summary);
    } catch (error) {
      console.error("Error fetching budget summary:", error);
      res.status(500).json({ error: "Failed to fetch budget summary" });
    }
  });

  // GET /api/budgets/by-cost-center - Get budget breakdown by cost center (RF-71)
  app.get("/api/budgets/by-cost-center", protectedRoute, async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      const { year } = req.query;
      const budgetsByCostCenter = await storage.getBudgetsByCostCenter(
        req.organizationId!,
        year ? parseInt(year as string) : undefined
      );
      res.json(budgetsByCostCenter);
    } catch (error) {
      console.error("Error fetching budgets by cost center:", error);
      res.status(500).json({ error: "Failed to fetch budgets by cost center" });
    }
  });

  // GET /api/budgets/monthly-evolution - Get monthly budget evolution data (RF-73)
  app.get("/api/budgets/monthly-evolution", protectedRoute, async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      const { year } = req.query;
      const targetYear = year ? parseInt(year as string) : new Date().getFullYear();
      const monthlyData = await storage.getMonthlyBudgetEvolution(
        req.organizationId!,
        targetYear
      );
      res.json(monthlyData);
    } catch (error) {
      console.error("Error fetching monthly budget evolution:", error);
      res.status(500).json({ error: "Failed to fetch monthly budget evolution" });
    }
  });

  // POST /api/budgets/calculate - Calculate budget impact for a request
  app.post("/api/budgets/calculate", protectedRoute, async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      const { costCenterId, estimatedValue } = req.body;
      
      if (!costCenterId || estimatedValue === undefined) {
        return res.status(400).json({ error: "costCenterId and estimatedValue are required" });
      }
      
      const calculation = await storage.calculateBudgetForRequest(
        req.organizationId!,
        costCenterId,
        parseFloat(estimatedValue)
      );
      res.json(calculation);
    } catch (error) {
      console.error("Error calculating budget:", error);
      res.status(500).json({ error: "Failed to calculate budget impact" });
    }
  });

  // GET /api/budgets - List budgets with filters
  app.get("/api/budgets", protectedRoute, async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      const { costCenterId, department, year, month } = req.query;
      const filters: any = {};
      
      if (costCenterId) filters.costCenterId = costCenterId;
      if (department) filters.department = department;
      if (year) filters.year = parseInt(year as string);
      if (month !== undefined) filters.month = parseInt(month as string);
      
      const budgetsList = await storage.listBudgets(req.organizationId!, filters);
      res.json(budgetsList);
    } catch (error) {
      console.error("Error fetching budgets:", error);
      res.status(500).json({ error: "Failed to fetch budgets" });
    }
  });

  // POST /api/budgets - Create budget
  app.post("/api/budgets", protectedRoute, async (req: Request, res: Response) => {
    try {
      const validated = insertBudgetSchema.parse({
        ...req.body,
        organizationId: req.organizationId,
      });
      const budget = await storage.createBudget(validated);
      res.status(201).json(budget);
    } catch (error) {
      console.error("Error creating budget:", error);
      res.status(400).json({ error: "Invalid budget data" });
    }
  });

  // GET /api/budgets/:id - Get single budget
  app.get("/api/budgets/:id", protectedRoute, async (req: Request, res: Response) => {
    try {
      const budget = await storage.getBudget(req.params.id as string);
      if (!budget) {
        return res.status(404).json({ error: "Budget not found" });
      }
      if (budget.organizationId !== req.organizationId) {
        return res.status(403).json({ error: "Access denied" });
      }
      res.json(budget);
    } catch (error) {
      console.error("Error fetching budget:", error);
      res.status(500).json({ error: "Failed to fetch budget" });
    }
  });

  // PUT /api/budgets/:id - Update budget
  app.put("/api/budgets/:id", protectedRoute, async (req: Request, res: Response) => {
    try {
      const existingBudget = await storage.getBudget(req.params.id as string);
      if (!existingBudget) {
        return res.status(404).json({ error: "Budget not found" });
      }
      if (existingBudget.organizationId !== req.organizationId) {
        return res.status(403).json({ error: "Access denied" });
      }
      
      const partialSchema = insertBudgetSchema.partial();
      const validated = partialSchema.parse(req.body);
      const budget = await storage.updateBudget(req.params.id as string, validated);
      res.json(budget);
    } catch (error) {
      console.error("Error updating budget:", error);
      res.status(400).json({ error: "Invalid budget data" });
    }
  });

  // DELETE /api/budgets/:id - Delete budget
  app.delete("/api/budgets/:id", protectedRoute, async (req: Request, res: Response) => {
    try {
      const existingBudget = await storage.getBudget(req.params.id as string);
      if (!existingBudget) {
        return res.status(404).json({ error: "Budget not found" });
      }
      if (existingBudget.organizationId !== req.organizationId) {
        return res.status(403).json({ error: "Access denied" });
      }
      
      const deleted = await storage.deleteBudget(req.params.id as string);
      res.json({ success: deleted });
    } catch (error) {
      console.error("Error deleting budget:", error);
      res.status(500).json({ error: "Failed to delete budget" });
    }
  });

  // GET /api/projects - List projects
  app.get("/api/projects", protectedRoute, async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      const { costCenterId, status, department } = req.query;
      const filters: any = {};
      
      if (costCenterId) filters.costCenterId = costCenterId;
      if (status) filters.status = status;
      if (department) filters.department = department;
      
      const projectsList = await storage.listProjects(req.organizationId!, filters);
      res.json(projectsList);
    } catch (error) {
      console.error("Error fetching projects:", error);
      res.status(500).json({ error: "Failed to fetch projects" });
    }
  });

  // POST /api/projects - Create project
  app.post("/api/projects", protectedRoute, async (req: Request, res: Response) => {
    try {
      const validated = insertProjectSchema.parse({
        ...req.body,
        organizationId: req.organizationId,
      });
      const project = await storage.createProject(validated);
      res.status(201).json(project);
    } catch (error) {
      console.error("Error creating project:", error);
      res.status(400).json({ error: "Invalid project data" });
    }
  });

  // GET /api/projects/:id - Get single project
  app.get("/api/projects/:id", protectedRoute, async (req: Request, res: Response) => {
    try {
      const project = await storage.getProject(req.params.id as string);
      if (!project) {
        return res.status(404).json({ error: "Project not found" });
      }
      if (project.organizationId !== req.organizationId) {
        return res.status(403).json({ error: "Access denied" });
      }
      res.json(project);
    } catch (error) {
      console.error("Error fetching project:", error);
      res.status(500).json({ error: "Failed to fetch project" });
    }
  });

  // PUT /api/projects/:id - Update project
  app.put("/api/projects/:id", protectedRoute, async (req: Request, res: Response) => {
    try {
      const existingProject = await storage.getProject(req.params.id as string);
      if (!existingProject) {
        return res.status(404).json({ error: "Project not found" });
      }
      if (existingProject.organizationId !== req.organizationId) {
        return res.status(403).json({ error: "Access denied" });
      }
      
      const partialSchema = insertProjectSchema.partial();
      const validated = partialSchema.parse(req.body);
      const project = await storage.updateProject(req.params.id as string, validated);
      res.json(project);
    } catch (error) {
      console.error("Error updating project:", error);
      res.status(400).json({ error: "Invalid project data" });
    }
  });

  // DELETE /api/projects/:id - Delete project
  app.delete("/api/projects/:id", protectedRoute, async (req: Request, res: Response) => {
    try {
      const existingProject = await storage.getProject(req.params.id as string);
      if (!existingProject) {
        return res.status(404).json({ error: "Project not found" });
      }
      if (existingProject.organizationId !== req.organizationId) {
        return res.status(403).json({ error: "Access denied" });
      }
      
      const deleted = await storage.deleteProject(req.params.id as string);
      res.json({ success: deleted });
    } catch (error) {
      console.error("Error deleting project:", error);
      res.status(500).json({ error: "Failed to delete project" });
    }
  });

  // GET /api/budget-settings - Get budget settings
  app.get("/api/budget-settings", protectedRoute, async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      const settings = await storage.getBudgetSettings(req.organizationId!);
      if (!settings) {
        return res.json({
          organizationId: req.organizationId,
          blockOnBudgetExceeded: false,
          warningThresholdPercent: 80,
          criticalThresholdPercent: 100,
          requireApprovalOnExceed: true,
          allowOverBudgetWithApproval: true,
        });
      }
      res.json(settings);
    } catch (error) {
      console.error("Error fetching budget settings:", error);
      res.status(500).json({ error: "Failed to fetch budget settings" });
    }
  });

  // PUT /api/budget-settings - Create or update budget settings
  app.put("/api/budget-settings", protectedRoute, async (req: Request, res: Response) => {
    try {
      const validated = insertBudgetSettingsSchema.parse({
        ...req.body,
        organizationId: req.organizationId,
      });
      const settings = await storage.createOrUpdateBudgetSettings(validated);
      res.json(settings);
    } catch (error) {
      console.error("Error updating budget settings:", error);
      res.status(400).json({ error: "Invalid budget settings data" });
    }
  });

  // ============ REQUEST TEMPLATES (RF-74, RF-75) ============

  // GET /api/request-templates - List templates
  app.get("/api/request-templates", protectedRoute, async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      const { category, createdById, isPublic } = req.query;
      const filters: any = {};
      if (category) filters.category = category as string;
      if (createdById) filters.createdById = createdById as string;
      if (isPublic !== undefined) filters.isPublic = isPublic === 'true';
      
      const templates = await storage.listRequestTemplates(req.organizationId!, filters);
      res.json(templates);
    } catch (error) {
      console.error("Error fetching request templates:", error);
      res.status(500).json({ error: "Failed to fetch request templates" });
    }
  });

  // POST /api/request-templates - Create template
  app.post("/api/request-templates", protectedRoute, async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      if (!requireAppUser(req, res)) return;
      const { items, ...templateData } = req.body;
      const validated = insertRequestTemplateSchema.parse({
        ...templateData,
        organizationId: req.organizationId,
        createdById: req.appUser!.id,
      });
      
      const template = await storage.createRequestTemplate(validated);
      
      if (items && Array.isArray(items)) {
        for (const item of items) {
          const itemValidated = insertRequestTemplateItemSchema.parse({
            ...item,
            templateId: template.id,
          });
          await storage.createRequestTemplateItem(itemValidated);
        }
      }
      
      const templateItems = await storage.getRequestTemplateItems(template.id);
      res.status(201).json({ ...template, items: templateItems });
    } catch (error) {
      console.error("Error creating request template:", error);
      res.status(400).json({ error: "Invalid request template data" });
    }
  });

  // GET /api/request-templates/:id - Get template with items
  app.get("/api/request-templates/:id", protectedRoute, async (req: Request, res: Response) => {
    try {
      const template = await storage.getRequestTemplate(req.params.id as string);
      if (!template) {
        return res.status(404).json({ error: "Template not found" });
      }
      if (template.organizationId !== req.organizationId) {
        return res.status(403).json({ error: "Access denied" });
      }
      
      const items = await storage.getRequestTemplateItems(template.id);
      res.json({ ...template, items });
    } catch (error) {
      console.error("Error fetching request template:", error);
      res.status(500).json({ error: "Failed to fetch request template" });
    }
  });

  // PUT /api/request-templates/:id - Update template
  app.put("/api/request-templates/:id", protectedRoute, async (req: Request, res: Response) => {
    try {
      const existingTemplate = await storage.getRequestTemplate(req.params.id as string);
      if (!existingTemplate) {
        return res.status(404).json({ error: "Template not found" });
      }
      if (existingTemplate.organizationId !== req.organizationId) {
        return res.status(403).json({ error: "Access denied" });
      }
      
      const { items, ...templateData } = req.body;
      const partialSchema = insertRequestTemplateSchema.partial();
      const validated = partialSchema.parse(templateData);
      
      const template = await storage.updateRequestTemplate(req.params.id as string, validated);
      
      if (items && Array.isArray(items)) {
        await storage.deleteRequestTemplateItems(template!.id);
        for (const item of items) {
          const itemValidated = insertRequestTemplateItemSchema.parse({
            ...item,
            templateId: template!.id,
          });
          await storage.createRequestTemplateItem(itemValidated);
        }
      }
      
      const templateItems = await storage.getRequestTemplateItems(template!.id);
      res.json({ ...template, items: templateItems });
    } catch (error) {
      console.error("Error updating request template:", error);
      res.status(400).json({ error: "Invalid request template data" });
    }
  });

  // DELETE /api/request-templates/:id - Delete template
  app.delete("/api/request-templates/:id", protectedRoute, async (req: Request, res: Response) => {
    try {
      const existingTemplate = await storage.getRequestTemplate(req.params.id as string);
      if (!existingTemplate) {
        return res.status(404).json({ error: "Template not found" });
      }
      if (existingTemplate.organizationId !== req.organizationId) {
        return res.status(403).json({ error: "Access denied" });
      }
      
      const deleted = await storage.deleteRequestTemplate(req.params.id as string);
      res.json({ success: deleted });
    } catch (error) {
      console.error("Error deleting request template:", error);
      res.status(500).json({ error: "Failed to delete request template" });
    }
  });

  // POST /api/request-templates/:id/use - Create new request from template (RF-74)
  app.post("/api/request-templates/:id/use", protectedRoute, async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      const template = await storage.getRequestTemplate(req.params.id as string);
      if (!template) {
        return res.status(404).json({ error: "Template not found" });
      }
      if (template.organizationId !== req.organizationId) {
        return res.status(403).json({ error: "Access denied" });
      }
      
      const templateItems = await storage.getRequestTemplateItems(template.id);
      
      const nextCode = await storage.generateRequestCode(req.organizationId!);
      
      const deadline = template.defaultDeadlineDays 
        ? new Date(Date.now() + template.defaultDeadlineDays * 24 * 60 * 60 * 1000)
        : undefined;
      
      const body = req.body || {};
      const requestData = {
        organizationId: req.organizationId!,
        createdById: req.appUser!.id,
        code: nextCode,
        title: body.title || `Requisição baseada em: ${template.name}`,
        description: body.description || template.description,
        type: template.type || 'rfp',
        deliveryLocation: template.deliveryLocation,
        deadline: deadline,
        visibility: 'private',
        status: 'draft',
        currency: 'BRL',
      };
      
      const newRequest = await storage.createRequest(requestData as any);
      
      for (const templateItem of templateItems) {
        const requestItemData = {
          requestId: newRequest.id,
          name: templateItem.name,
          description: templateItem.description,
          category: templateItem.category,
          ncmCode: templateItem.ncmCode,
          quantity: templateItem.defaultQuantity || 1,
          unit: templateItem.unit || 'Unidade',
          specifications: templateItem.specifications ? { details: templateItem.specifications } : undefined,
        };
        await storage.createRequestItem(requestItemData as any);
      }
      
      await storage.incrementTemplateUsage(template.id);
      
      const items = await storage.listRequestItems(newRequest.id);
      res.status(201).json({ success: true, request: { ...newRequest, items } });
    } catch (error: any) {
      console.error("Error creating request from template:", error?.message || error, error?.stack);
      res.status(500).json({ error: "Failed to create request from template", details: error?.message });
    }
  });

  // POST /api/requests/:id/save-as-template - Save existing request as template (RF-75)
  app.post("/api/requests/:id/save-as-template", protectedRoute, async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      if (!requireAppUser(req, res)) return;
      const request = await storage.getRequest(req.params.id as string);
      if (!request) {
        return res.status(404).json({ error: "Request not found" });
      }
      if (request.organizationId !== req.organizationId) {
        return res.status(403).json({ error: "Access denied" });
      }
      
      const requestItems = await storage.listRequestItems(request.id);
      
      const templateData = insertRequestTemplateSchema.parse({
        organizationId: req.organizationId,
        createdById: req.appUser!.id,
        name: req.body.name || `Template: ${request.title}`,
        category: req.body.category,
        description: req.body.description || request.description,
        type: request.type,
        deliveryLocation: request.deliveryLocation,
        defaultDeadlineDays: req.body.defaultDeadlineDays || 14,
        isPublic: req.body.isPublic || false,
      });
      
      const template = await storage.createRequestTemplate(templateData);
      
      for (let i = 0; i < requestItems.length; i++) {
        const item = requestItems[i];
        const templateItemData = insertRequestTemplateItemSchema.parse({
          templateId: template.id,
          name: item.name,
          description: item.description,
          category: item.category,
          ncmCode: item.ncmCode,
          unit: item.unit,
          defaultQuantity: item.quantity,
          specifications: item.specifications ? JSON.stringify(item.specifications) : undefined,
          sortOrder: i,
        });
        await storage.createRequestTemplateItem(templateItemData);
      }
      
      const templateItems = await storage.getRequestTemplateItems(template.id);
      res.status(201).json({ ...template, items: templateItems });
    } catch (error: any) {
      console.error("Error saving request as template:", error?.message || error, error?.stack);
      res.status(400).json({ error: "Failed to save request as template", details: error?.message });
    }
  });

  // ============ CSV/EXCEL IMPORT (RF-76, RF-77) ============

  function parseCSVLine(line: string): string[] {
    const result: string[] = [];
    let current = '';
    let inQuotes = false;
    
    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      
      if (char === '"') {
        if (inQuotes && line[i + 1] === '"') {
          current += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (char === ',' && !inQuotes) {
        result.push(current);
        current = '';
      } else {
        current += char;
      }
    }
    
    result.push(current);
    return result;
  }

  interface ParsedItem {
    name: string;
    description: string | null;
    category: string | null;
    ncmCode: string | null;
    quantity: number;
    unit: string;
    specifications: string | null;
  }

  interface ValidationResult {
    line: number;
    valid: boolean;
    errors?: string[];
    data?: any;
  }

  interface ParseFileResult {
    validItems: ParsedItem[];
    validationErrors: Array<{ line: number; error: string; data?: any }>;
    totalLines: number;
    validLines: number;
    invalidLines: number;
    validationResults: ValidationResult[];
  }

  async function parseImportFile(file: Express.Multer.File): Promise<ParseFileResult> {
    const ext = '.' + file.originalname.split('.').pop()?.toLowerCase();
    let rows: Record<string, string>[] = [];
    let headers: string[] = [];

    if (ext === '.csv') {
      const csvContent = file.buffer.toString('utf-8');
      const lines = csvContent.trim().split('\n');
      if (lines.length < 2) {
        return { validItems: [], validationErrors: [], totalLines: 0, validLines: 0, invalidLines: 0, validationResults: [] };
      }
      headers = parseCSVLine(lines[0]).map(h => h.trim().toLowerCase().replace(/"/g, ''));
      for (let i = 1; i < lines.length; i++) {
        const line = lines[i].trim();
        if (!line) continue;
        const values = parseCSVLine(line);
        const row: Record<string, string> = {};
        headers.forEach((header, index) => {
          row[header] = values[index]?.replace(/^"|"$/g, '').trim() || '';
        });
        row._line = String(i + 1);
        rows.push(row);
      }
    } else {
      const workbook = new ExcelJS.Workbook();
      await workbook.xlsx.load(file.buffer as unknown as Buffer);
      const worksheet = workbook.worksheets[0];
      if (!worksheet || worksheet.rowCount < 1) {
        return { validItems: [], validationErrors: [], totalLines: 0, validLines: 0, invalidLines: 0, validationResults: [] };
      }
      const headerRow = worksheet.getRow(1);
      headerRow.eachCell((cell, colNumber) => {
        headers[colNumber - 1] = String(cell.value ?? '').trim().toLowerCase();
      });
      if (headers.length === 0) {
        return { validItems: [], validationErrors: [], totalLines: 0, validLines: 0, invalidLines: 0, validationResults: [] };
      }
      for (let i = 2; i <= worksheet.rowCount; i++) {
        const row = worksheet.getRow(i);
        const mapped: Record<string, string> = {};
        let hasData = false;
        headers.forEach((header, idx) => {
          const cellValue = row.getCell(idx + 1).value;
          const strValue = String(cellValue ?? '').trim();
          mapped[header] = strValue;
          if (strValue) hasData = true;
        });
        if (!hasData) continue;
        mapped._line = String(i);
        rows.push(mapped);
      }
    }

    const validItems: ParsedItem[] = [];
    const validationErrors: Array<{ line: number; error: string; data?: any }> = [];
    const validationResults: ValidationResult[] = [];

    for (const row of rows) {
      const lineNum = parseInt(row._line, 10);
      const errors: string[] = [];

      if (!row.nome) {
        errors.push('Nome é obrigatório');
      }

      const rawQty = row.quantidade || row.quantity || '1';
      const quantity = parseInt(String(rawQty), 10);
      if (isNaN(quantity) || quantity <= 0) {
        errors.push('Quantidade deve ser um número positivo');
      }

      if (row.ncm_code && !/^\d{4}\.\d{2}\.\d{2}$/.test(row.ncm_code) && !/^\d{8}$/.test(row.ncm_code.replace(/\./g, ''))) {
        errors.push('Código NCM inválido (formato: 9999.99.99)');
      }

      if (errors.length > 0) {
        validationErrors.push({ line: lineNum, error: errors.join('; '), data: row });
        validationResults.push({ line: lineNum, valid: false, errors, data: row });
      } else {
        const item: ParsedItem = {
          name: row.nome,
          description: row.descricao || null,
          category: row.categoria || null,
          ncmCode: row.ncm_code || null,
          quantity: quantity,
          unit: row.unidade || 'unidade',
          specifications: row.especificacoes || null,
        };
        validItems.push(item);
        validationResults.push({ line: lineNum, valid: true, data: { name: item.name, quantity: item.quantity, unit: item.unit } });
      }
    }

    return {
      validItems,
      validationErrors,
      totalLines: rows.length,
      validLines: validItems.length,
      invalidLines: validationErrors.length,
      validationResults,
    };
  }

  // GET /api/import/template - Download CSV template for bulk import (RF-77)
  app.get("/api/import/template", protectedRoute, (_req: Request, res: Response) => {
    const csvTemplate = `nome,descricao,categoria,ncm_code,quantidade,unidade,especificacoes
"Papel A4 500 folhas","Resma de papel sulfite A4 branco 75g/m²","Material de Escritório","4802.56.10",10,"pacote","Gramatura: 75g/m², Cor: Branco"
"Caneta esferográfica azul","Caneta BIC Cristal ponta média","Material de Escritório","9608.10.00",100,"unidade","Cor: Azul, Ponta: Média"
"Toner HP 85A","Cartucho de toner original HP LaserJet","Suprimentos de TI","8443.99.33",5,"unidade","Modelo: CE285A, Rendimento: 1600 páginas"`;
    
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="template_importacao_itens.csv"');
    res.send(csvTemplate);
  });

  // GET /api/import/template/excel - Download Excel template for bulk import (RF-77)
  app.get("/api/import/template/excel", protectedRoute, async (_req: Request, res: Response) => {
    try {
      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet('Itens');
      worksheet.columns = [
        { header: 'nome', key: 'nome' },
        { header: 'descricao', key: 'descricao' },
        { header: 'categoria', key: 'categoria' },
        { header: 'ncm_code', key: 'ncm_code' },
        { header: 'quantidade', key: 'quantidade' },
        { header: 'unidade', key: 'unidade' },
        { header: 'especificacoes', key: 'especificacoes' },
      ];
      worksheet.addRows([
        { nome: 'Papel A4 500 folhas', descricao: 'Resma de papel sulfite A4 branco 75g/m²', categoria: 'Material de Escritório', ncm_code: '4802.56.10', quantidade: 10, unidade: 'pacote', especificacoes: 'Gramatura: 75g/m², Cor: Branco' },
        { nome: 'Caneta esferográfica azul', descricao: 'Caneta BIC Cristal ponta média', categoria: 'Material de Escritório', ncm_code: '9608.10.00', quantidade: 100, unidade: 'unidade', especificacoes: 'Cor: Azul, Ponta: Média' },
        { nome: 'Toner HP 85A', descricao: 'Cartucho de toner original HP LaserJet', categoria: 'Suprimentos de TI', ncm_code: '8443.99.33', quantidade: 5, unidade: 'unidade', especificacoes: 'Modelo: CE285A, Rendimento: 1600 páginas' },
      ]);
      const buffer = await workbook.xlsx.writeBuffer();
      
      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.setHeader('Content-Disposition', 'attachment; filename="template_importacao_itens.xlsx"');
      res.send(Buffer.from(buffer));
    } catch (error) {
      console.error("Error generating Excel template:", error);
      res.status(500).json({ error: "Failed to generate Excel template" });
    }
  });

  // POST /api/import/validate - Validate import file without creating items (RF-76)
  app.post("/api/import/validate", protectedRoute, upload.single('file'), async (req: Request, res: Response) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: "Arquivo é obrigatório" });
      }

      const result = await parseImportFile(req.file);

      res.json({
        success: true,
        totalLines: result.totalLines,
        validLines: result.validLines,
        invalidLines: result.invalidLines,
        validationResults: result.validationResults,
      });
    } catch (error) {
      console.error("Error validating import file:", error);
      res.status(500).json({ error: "Failed to validate file" });
    }
  });

  // POST /api/import/items - Import items from CSV/Excel (RF-76)
  app.post("/api/import/items", protectedRoute, upload.single('file'), async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      if (!req.file) {
        return res.status(400).json({ error: "Arquivo é obrigatório" });
      }

      const { targetType, targetId } = req.body;
      const result = await parseImportFile(req.file);

      if (result.validItems.length === 0) {
        return res.json({
          success: false,
          totalLines: result.totalLines,
          validLines: 0,
          invalidLines: result.invalidLines,
          validationResults: result.validationResults,
          importedCount: 0,
        });
      }

      let createdItems: any[] = [];
      const normalizedTargetType = targetType?.replace(/_/g, '-');
      let resolvedTargetId = targetId;

      if (normalizedTargetType === 'request' && !resolvedTargetId) {
        const importCode = await storage.generateRequestCode(req.organizationId!, "IMP");
        const newRequest = await storage.createRequest({
          organizationId: req.organizationId!,
          createdById: req.appUser!.id,
          code: importCode,
          title: `Importação em massa - ${new Date().toLocaleDateString('pt-BR')}`,
          description: `Requisição criada via importação de ${result.validItems.length} itens`,
          type: 'rfp',
          status: 'draft',
          deadline: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
        } as any);
        resolvedTargetId = newRequest.id;
      } else if (normalizedTargetType === 'template' && !resolvedTargetId) {
        const newTemplate = await storage.createRequestTemplate({
          organizationId: req.organizationId!,
          createdById: req.appUser!.id,
          name: `Importação - ${new Date().toLocaleDateString('pt-BR')}`,
          description: `Template criado via importação de ${result.validItems.length} itens`,
          type: 'rfp',
          category: result.validItems[0]?.category || 'Geral',
          isPublic: false,
        } as any);
        resolvedTargetId = String(newTemplate.id);
      } else if ((normalizedTargetType === 'favorite-list' || normalizedTargetType === 'favorite_list') && !resolvedTargetId) {
        const newList = await storage.createFavoriteList({
          organizationId: req.organizationId!,
          createdById: req.appUser!.id,
          name: `Importação - ${new Date().toLocaleDateString('pt-BR')}`,
          description: `Lista criada via importação de ${result.validItems.length} itens`,
        } as any);
        resolvedTargetId = String(newList.id);
      }

      if (normalizedTargetType === 'request' && resolvedTargetId) {
        if (targetId) {
          const request = await storage.getRequest(resolvedTargetId);
          if (!request || request.organizationId !== req.organizationId) {
            return res.status(404).json({ error: "Request not found" });
          }
        }
        for (const item of result.validItems) {
          const requestItem = await storage.createRequestItem({
            requestId: resolvedTargetId,
            name: item.name,
            description: item.description,
            category: item.category,
            ncmCode: item.ncmCode,
            quantity: item.quantity,
            unit: item.unit,
            specifications: item.specifications ? { details: item.specifications } : undefined,
          } as any);
          createdItems.push(requestItem);
        }
      } else if (normalizedTargetType === 'template' && resolvedTargetId) {
        if (targetId) {
          const template = await storage.getRequestTemplate(resolvedTargetId);
          if (!template || template.organizationId !== req.organizationId) {
            return res.status(404).json({ error: "Template not found" });
          }
        }
        for (const item of result.validItems) {
          const templateItem = await storage.createRequestTemplateItem({
            templateId: resolvedTargetId,
            name: item.name,
            description: item.description,
            category: item.category,
            ncmCode: item.ncmCode,
            defaultQuantity: item.quantity,
            unit: item.unit,
            specifications: item.specifications,
          });
          createdItems.push(templateItem);
        }
      } else if ((normalizedTargetType === 'favorite-list' || normalizedTargetType === 'favorite_list') && resolvedTargetId) {
        if (targetId) {
          const list = await storage.getFavoriteList(resolvedTargetId);
          if (!list || list.organizationId !== req.organizationId) {
            return res.status(404).json({ error: "Favorite list not found" });
          }
        }
        for (const item of result.validItems) {
          const listItem = await storage.createFavoriteListItem({
            listId: resolvedTargetId,
            productName: item.name,
            productCategory: item.category,
            ncmCode: item.ncmCode,
            defaultQuantity: item.quantity,
            unit: item.unit,
            notes: item.specifications,
          });
          createdItems.push(listItem);
        }
        await storage.updateFavoriteListItemCount(resolvedTargetId);
      } else {
        return res.json({
          success: true,
          totalLines: result.totalLines,
          validLines: result.validLines,
          invalidLines: result.invalidLines,
          validationResults: result.validationResults,
          importedCount: 0,
        });
      }

      res.json({
        success: true,
        totalLines: result.totalLines,
        validLines: result.validLines,
        invalidLines: result.invalidLines,
        validationResults: result.validationResults,
        importedCount: createdItems.length,
      });
    } catch (error) {
      console.error("Error importing items:", error);
      res.status(500).json({ error: "Failed to import items" });
    }
  });

  // ============ FAVORITE LISTS (RF-78, RF-79) ============

  // GET /api/favorite-lists - List user's favorite lists (owned + shared + public)
  app.get("/api/favorite-lists", protectedRoute, async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      const lists = await storage.listFavoriteLists(req.organizationId!, req.appUser!.id);
      const enriched = await Promise.all(lists.map(async (list) => {
        const items = await storage.getFavoriteListItems(list.id);
        const shares = await storage.getFavoriteListShares(list.id);
        return {
          ...list,
          isOwner: list.ownerId === req.appUser!.id,
          itemCount: items.length,
          shares: shares.map(s => ({ id: s.id, permission: s.permission })),
        };
      }));
      res.json(enriched);
    } catch (error) {
      console.error("Error fetching favorite lists:", error);
      res.status(500).json({ error: "Failed to fetch favorite lists" });
    }
  });

  // POST /api/favorite-lists - Create new favorite list
  app.post("/api/favorite-lists", protectedRoute, async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      if (!requireAppUser(req, res)) return;
      const validated = insertFavoriteListSchema.parse({
        ...req.body,
        organizationId: req.organizationId,
        ownerId: req.appUser!.id,
      });
      
      const list = await storage.createFavoriteList(validated);
      res.status(201).json({ ...list, isOwner: true, itemCount: 0, shares: [] });
    } catch (error) {
      console.error("Error creating favorite list:", error);
      res.status(400).json({ error: "Invalid favorite list data" });
    }
  });

  // GET /api/favorite-lists/:id - Get list with items
  app.get("/api/favorite-lists/:id", protectedRoute, async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      if (!requireAppUser(req, res)) return;
      const list = await storage.getFavoriteList(req.params.id as string);
      if (!list) {
        return res.status(404).json({ error: "Favorite list not found" });
      }
      if (list.organizationId !== req.organizationId) {
        return res.status(403).json({ error: "Access denied" });
      }
      
      const canAccess = list.ownerId === req.appUser!.id || 
        list.isPublic || 
        (await storage.getFavoriteListShares(list.id)).some(s => s.sharedWithUserId === req.appUser!.id);
      
      if (!canAccess) {
        return res.status(403).json({ error: "Access denied" });
      }
      
      const items = await storage.getFavoriteListItems(list.id);
      const shares = await storage.getFavoriteListShares(list.id);
      const userShare = shares.find(s => s.sharedWithUserId === req.appUser!.id);
      const mappedItems = items.map(item => ({
        ...item,
        name: item.productName,
        description: item.notes,
        category: item.productCategory,
        quantity: item.defaultQuantity,
        targetPrice: item.lastKnownPrice,
      }));
      res.json({ 
        ...list, 
        items: mappedItems, 
        shares,
        isOwner: list.ownerId === req.appUser!.id,
        permission: userShare?.permission || (list.ownerId === req.appUser!.id ? 'edit' : 'view'),
        itemCount: items.length,
      });
    } catch (error) {
      console.error("Error fetching favorite list:", error);
      res.status(500).json({ error: "Failed to fetch favorite list" });
    }
  });

  // PUT /api/favorite-lists/:id - Update list
  app.put("/api/favorite-lists/:id", protectedRoute, async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      if (!requireAppUser(req, res)) return;
      const existingList = await storage.getFavoriteList(req.params.id as string);
      if (!existingList) {
        return res.status(404).json({ error: "Favorite list not found" });
      }
      if (existingList.organizationId !== req.organizationId) {
        return res.status(403).json({ error: "Access denied" });
      }
      
      const shares = await storage.getFavoriteListShares(existingList.id);
      const canEdit = existingList.ownerId === req.appUser!.id ||
        shares.some(s => s.sharedWithUserId === req.appUser!.id && s.permission === 'edit');
      
      if (!canEdit) {
        return res.status(403).json({ error: "No edit permission" });
      }
      
      const partialSchema = insertFavoriteListSchema.partial();
      const validated = partialSchema.parse(req.body);
      const list = await storage.updateFavoriteList(req.params.id as string, validated);
      res.json(list);
    } catch (error) {
      console.error("Error updating favorite list:", error);
      res.status(400).json({ error: "Invalid favorite list data" });
    }
  });

  // DELETE /api/favorite-lists/:id - Delete list
  app.delete("/api/favorite-lists/:id", protectedRoute, async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      if (!requireAppUser(req, res)) return;
      const existingList = await storage.getFavoriteList(req.params.id as string);
      if (!existingList) {
        return res.status(404).json({ error: "Favorite list not found" });
      }
      if (existingList.organizationId !== req.organizationId) {
        return res.status(403).json({ error: "Access denied" });
      }
      if (existingList.ownerId !== req.appUser!.id) {
        return res.status(403).json({ error: "Only the owner can delete this list" });
      }
      
      const deleted = await storage.deleteFavoriteList(req.params.id as string);
      res.json({ success: deleted });
    } catch (error) {
      console.error("Error deleting favorite list:", error);
      res.status(500).json({ error: "Failed to delete favorite list" });
    }
  });

  // POST /api/favorite-lists/:id/items - Add item to list
  app.post("/api/favorite-lists/:id/items", protectedRoute, async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      if (!requireAppUser(req, res)) return;
      const list = await storage.getFavoriteList(req.params.id as string);
      if (!list) {
        return res.status(404).json({ error: "Favorite list not found" });
      }
      if (list.organizationId !== req.organizationId) {
        return res.status(403).json({ error: "Access denied" });
      }
      
      const shares = await storage.getFavoriteListShares(list.id);
      const canEdit = list.ownerId === req.appUser!.id ||
        shares.some(s => s.sharedWithUserId === req.appUser!.id && s.permission === 'edit');
      
      if (!canEdit) {
        return res.status(403).json({ error: "No edit permission" });
      }
      
      const body = req.body || {};
      const validated = insertFavoriteListItemSchema.parse({
        listId: list.id,
        productName: body.productName || body.name,
        productCategory: body.productCategory || body.category || null,
        ncmCode: body.ncmCode || null,
        unit: body.unit || 'unidade',
        defaultQuantity: body.defaultQuantity || body.quantity || 1,
        lastKnownPrice: body.lastKnownPrice || body.targetPrice || null,
        notes: body.notes || body.description || null,
        productId: body.productId || null,
        preferredSupplierId: body.preferredSupplierId || null,
        preferredSupplierName: body.preferredSupplierName || null,
        sortOrder: body.sortOrder || 0,
      });
      
      const item = await storage.createFavoriteListItem(validated);
      res.status(201).json({
        ...item,
        name: item.productName,
        description: item.notes,
        category: item.productCategory,
        quantity: item.defaultQuantity,
        targetPrice: item.lastKnownPrice,
      });
    } catch (error) {
      console.error("Error adding favorite list item:", error);
      res.status(400).json({ error: "Invalid favorite list item data" });
    }
  });

  // PUT /api/favorite-lists/:id/items/:itemId - Update item
  app.put("/api/favorite-lists/:id/items/:itemId", protectedRoute, async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      if (!requireAppUser(req, res)) return;
      const list = await storage.getFavoriteList(req.params.id as string);
      if (!list) {
        return res.status(404).json({ error: "Favorite list not found" });
      }
      if (list.organizationId !== req.organizationId) {
        return res.status(403).json({ error: "Access denied" });
      }
      
      const shares = await storage.getFavoriteListShares(list.id);
      const canEdit = list.ownerId === req.appUser!.id ||
        shares.some(s => s.sharedWithUserId === req.appUser!.id && s.permission === 'edit');
      
      if (!canEdit) {
        return res.status(403).json({ error: "No edit permission" });
      }
      
      const body = req.body || {};
      const updateData: any = {};
      if (body.name || body.productName) updateData.productName = body.productName || body.name;
      if (body.category || body.productCategory) updateData.productCategory = body.productCategory || body.category;
      if (body.ncmCode !== undefined) updateData.ncmCode = body.ncmCode;
      if (body.unit !== undefined) updateData.unit = body.unit;
      if (body.quantity || body.defaultQuantity) updateData.defaultQuantity = body.defaultQuantity || body.quantity;
      if (body.targetPrice || body.lastKnownPrice) updateData.lastKnownPrice = body.lastKnownPrice || body.targetPrice;
      if (body.description || body.notes) updateData.notes = body.notes || body.description;
      
      const item = await storage.updateFavoriteListItem(req.params.itemId as string, updateData);
      
      if (!item) {
        return res.status(404).json({ error: "Item not found" });
      }
      res.json({
        ...item,
        name: item.productName,
        description: item.notes,
        category: item.productCategory,
        quantity: item.defaultQuantity,
        targetPrice: item.lastKnownPrice,
      });
    } catch (error) {
      console.error("Error updating favorite list item:", error);
      res.status(400).json({ error: "Invalid favorite list item data" });
    }
  });

  // DELETE /api/favorite-lists/:id/items/:itemId - Remove item from list
  app.delete("/api/favorite-lists/:id/items/:itemId", protectedRoute, async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      if (!requireAppUser(req, res)) return;
      const list = await storage.getFavoriteList(req.params.id as string);
      if (!list) {
        return res.status(404).json({ error: "Favorite list not found" });
      }
      if (list.organizationId !== req.organizationId) {
        return res.status(403).json({ error: "Access denied" });
      }
      
      const shares = await storage.getFavoriteListShares(list.id);
      const canEdit = list.ownerId === req.appUser!.id ||
        shares.some(s => s.sharedWithUserId === req.appUser!.id && s.permission === 'edit');
      
      if (!canEdit) {
        return res.status(403).json({ error: "No edit permission" });
      }
      
      const deleted = await storage.deleteFavoriteListItem(req.params.itemId as string);
      res.json({ success: deleted });
    } catch (error) {
      console.error("Error deleting favorite list item:", error);
      res.status(500).json({ error: "Failed to delete favorite list item" });
    }
  });

  // POST /api/favorite-lists/:id/share - Share list with user (RF-79)
  app.post("/api/favorite-lists/:id/share", protectedRoute, async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      if (!requireAppUser(req, res)) return;
      const list = await storage.getFavoriteList(req.params.id as string);
      if (!list) {
        return res.status(404).json({ error: "Favorite list not found" });
      }
      if (list.organizationId !== req.organizationId) {
        return res.status(403).json({ error: "Access denied" });
      }
      if (list.ownerId !== req.appUser!.id) {
        return res.status(403).json({ error: "Only the owner can share this list" });
      }
      if (!list.allowSharing) {
        return res.status(400).json({ error: "Sharing is disabled for this list" });
      }
      
      const { userId, permission = 'view' } = req.body;
      if (!userId) {
        return res.status(400).json({ error: "userId is required" });
      }
      
      const targetUser = await storage.getUser(userId);
      if (!targetUser || targetUser.organizationId !== req.organizationId) {
        return res.status(404).json({ error: "User not found in organization" });
      }
      
      const existingShares = await storage.getFavoriteListShares(list.id);
      if (existingShares.some(s => s.sharedWithUserId === userId)) {
        return res.status(400).json({ error: "List is already shared with this user" });
      }
      
      const validated = insertFavoriteListShareSchema.parse({
        listId: list.id,
        sharedWithUserId: userId,
        permission: permission,
        sharedById: req.appUser!.id,
      });
      
      const share = await storage.createFavoriteListShare(validated);
      res.status(201).json(share);
    } catch (error) {
      console.error("Error sharing favorite list:", error);
      res.status(400).json({ error: "Failed to share favorite list" });
    }
  });

  // DELETE /api/favorite-lists/:id/share/:shareId - Remove share
  app.delete("/api/favorite-lists/:id/share/:shareId", protectedRoute, async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      if (!requireAppUser(req, res)) return;
      const list = await storage.getFavoriteList(req.params.id as string);
      if (!list) {
        return res.status(404).json({ error: "Favorite list not found" });
      }
      if (list.organizationId !== req.organizationId) {
        return res.status(403).json({ error: "Access denied" });
      }
      if (list.ownerId !== req.appUser!.id) {
        return res.status(403).json({ error: "Only the owner can manage shares" });
      }
      
      const deleted = await storage.deleteFavoriteListShare(req.params.shareId as string);
      res.json({ success: deleted });
    } catch (error) {
      console.error("Error removing favorite list share:", error);
      res.status(500).json({ error: "Failed to remove share" });
    }
  });

  // POST /api/favorite-lists/:id/add-to-cart - Add all items to cart
  app.post("/api/favorite-lists/:id/add-to-cart", protectedRoute, async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      if (!requireAppUser(req, res)) return;
      const list = await storage.getFavoriteList(req.params.id as string);
      if (!list) {
        return res.status(404).json({ error: "Favorite list not found" });
      }
      if (list.organizationId !== req.organizationId) {
        return res.status(403).json({ error: "Access denied" });
      }
      
      const canAccess = list.ownerId === req.appUser!.id || 
        list.isPublic || 
        (await storage.getFavoriteListShares(list.id)).some(s => s.sharedWithUserId === req.appUser!.id);
      
      if (!canAccess) {
        return res.status(403).json({ error: "Access denied" });
      }
      
      const items = await storage.getFavoriteListItems(list.id);
      const addedItems = [];
      
      for (const item of items) {
        const cartItemData = insertCartItemSchema.parse({
          userId: req.appUser!.id,
          organizationId: req.organizationId,
          productId: item.productId,
          productName: item.productName,
          productCategory: item.productCategory,
          productNcmCode: item.ncmCode,
          quantity: item.defaultQuantity || 1,
          unitPrice: item.lastKnownPrice || '0',
          supplierId: item.preferredSupplierId,
          supplierName: item.preferredSupplierName,
          hasContract: false,
          mode: 'checkout',
        });
        const cartItem = await storage.addToCart(cartItemData);
        addedItems.push(cartItem);
      }
      
      res.status(201).json({ 
        success: true, 
        message: `${addedItems.length} items added to cart`,
        items: addedItems 
      });
    } catch (error) {
      console.error("Error adding favorite list items to cart:", error);
      res.status(500).json({ error: "Failed to add items to cart" });
    }
  });

  // ============ REORDER WITH PRICE UPDATES AND SUPPLIER VALIDATION (RF-80, RF-81) ============

  // POST /api/reorder/validate - Validate items with updated prices and supplier status
  app.post("/api/reorder/validate", protectedRoute, async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      const { items } = req.body;
      
      if (!items || !Array.isArray(items)) {
        return res.status(400).json({ error: "Items array is required" });
      }
      
      const validationResults = [];
      const supplierAlerts: Array<{ itemName: string; supplierId: string; supplierName: string; reason: string }> = [];
      const priceUpdates: Array<{ itemName: string; oldPrice: string | null; newPrice: string; percentChange: number }> = [];
      
      for (const item of items) {
        const result: any = {
          itemName: item.name,
          ncmCode: item.ncmCode,
          originalPrice: item.lastKnownPrice || null,
          updatedPrice: null,
          supplierValid: true,
          supplierAlert: null,
          preferredSupplierId: item.preferredSupplierId,
        };
        
        // RF-80: Update prices automatically
        const latestPrice = await storage.getLatestPrice(req.organizationId!, item.name, item.ncmCode);
        if (latestPrice) {
          result.updatedPrice = latestPrice.price;
          result.priceSource = latestPrice.companyName || 'Histórico de preços';
          
          if (item.lastKnownPrice && parseFloat(item.lastKnownPrice) > 0) {
            const oldPrice = parseFloat(item.lastKnownPrice);
            const newPrice = parseFloat(latestPrice.price);
            const percentChange = ((newPrice - oldPrice) / oldPrice) * 100;
            
            if (Math.abs(percentChange) >= 5) {
              priceUpdates.push({
                itemName: item.name,
                oldPrice: item.lastKnownPrice,
                newPrice: latestPrice.price,
                percentChange: Math.round(percentChange * 100) / 100,
              });
            }
          }
        }
        
        // RF-81: Validate suppliers
        if (item.preferredSupplierId) {
          const supplierValidation = await storage.validateSupplier(item.preferredSupplierId);
          result.supplierValid = supplierValidation.valid;
          
          if (!supplierValidation.valid) {
            result.supplierAlert = supplierValidation.reason;
            supplierAlerts.push({
              itemName: item.name,
              supplierId: item.preferredSupplierId,
              supplierName: item.preferredSupplierName || 'Desconhecido',
              reason: supplierValidation.reason || 'Fornecedor não disponível',
            });
          }
        }
        
        validationResults.push(result);
      }
      
      res.json({
        items: validationResults,
        summary: {
          totalItems: items.length,
          priceChanges: priceUpdates.length,
          supplierAlerts: supplierAlerts.length,
        },
        alerts: {
          priceUpdates: priceUpdates.length > 0 ? priceUpdates : undefined,
          supplierAlerts: supplierAlerts.length > 0 ? supplierAlerts : undefined,
        },
      });
    } catch (error) {
      console.error("Error validating reorder items:", error);
      res.status(500).json({ error: "Failed to validate reorder items" });
    }
  });

  // POST /api/reorder/from-request/:id - Reorder from previous request with price updates (RF-74, RF-80, RF-81)
  app.post("/api/reorder/from-request/:id", protectedRoute, async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      const originalRequest = await storage.getRequest(req.params.id as string);
      if (!originalRequest) {
        return res.status(404).json({ error: "Request not found" });
      }
      if (originalRequest.organizationId !== req.organizationId) {
        return res.status(403).json({ error: "Access denied" });
      }
      
      const originalItems = await storage.listRequestItems(originalRequest.id);
      
      // Validate all items for price updates
      const validationResults = [];
      const priceUpdates: any[] = [];
      
      for (const item of originalItems) {
        const latestPrice = await storage.getLatestPrice(req.organizationId!, item.name, item.ncmCode);
        
        validationResults.push({
          ...item,
          updatedPrice: latestPrice?.price || null,
          priceSource: latestPrice?.companyName || null,
        });
        
        if (latestPrice && item.targetPrice) {
          const oldPrice = parseFloat(item.targetPrice);
          const newPrice = parseFloat(latestPrice.price);
          const percentChange = oldPrice > 0 ? ((newPrice - oldPrice) / oldPrice) * 100 : 0;
          if (Math.abs(percentChange) >= 5) {
            priceUpdates.push({
              itemName: item.name,
              oldPrice: item.targetPrice,
              newPrice: latestPrice.price,
              percentChange: Math.round(percentChange * 100) / 100,
            });
          }
        }
      }
      
      // Create new request
      const nextCode = await storage.generateRequestCode(req.organizationId!);
      const body = req.body || {};
      
      const newRequest = await storage.createRequest({
        organizationId: req.organizationId!,
        createdById: req.appUser!.id,
        code: nextCode,
        title: body.title || `Recompra: ${originalRequest.title}`,
        description: body.description || originalRequest.description,
        type: originalRequest.type,
        deliveryLocation: originalRequest.deliveryLocation,
        deadline: body.deadline || undefined,
        visibility: 'private',
        status: 'draft',
        currency: originalRequest.currency,
        costCenterId: body.costCenterId || originalRequest.costCenterId,
        projectId: body.projectId || originalRequest.projectId,
      } as any);
      
      // Create items with updated prices
      const newItems = [];
      for (const validatedItem of validationResults) {
        const itemData = {
          requestId: newRequest.id,
          name: validatedItem.name,
          description: validatedItem.description,
          category: validatedItem.category,
          ncmCode: validatedItem.ncmCode,
          quantity: validatedItem.quantity,
          unit: validatedItem.unit,
          specifications: validatedItem.specifications,
          targetPrice: validatedItem.updatedPrice || validatedItem.targetPrice,
        };
        const newItem = await storage.createRequestItem(itemData as any);
        newItems.push(newItem);
      }
      
      res.status(201).json({
        request: { ...newRequest, items: newItems },
        originalRequestId: originalRequest.id,
        alerts: {
          priceUpdates: priceUpdates.length > 0 ? priceUpdates : undefined,
        },
        summary: {
          itemsCreated: newItems.length,
          priceChanges: priceUpdates.length,
        },
      });
    } catch (error) {
      console.error("Error creating reorder from request:", error);
      res.status(500).json({ error: "Failed to create reorder" });
    }
  });

  // ============ BUSINESS UNITS HIERARCHY (RF-82 to RF-88) ============
  
  // GET /api/business-units - List all units (with hierarchy info)
  app.get("/api/business-units", protectedRoute, async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      const { parentId } = req.query;
      const units = await storage.listBusinessUnits(
        req.organizationId!, 
        parentId === 'null' ? null : parentId as string | undefined
      );
      res.json(units);
    } catch (error) {
      console.error("Error listing business units:", error);
      res.status(500).json({ error: "Failed to list business units" });
    }
  });

  // GET /api/business-units/hierarchy - Get full hierarchy
  app.get("/api/business-units/hierarchy", protectedRoute, async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      const units = await storage.getBusinessUnitHierarchy(req.organizationId!);
      res.json(units);
    } catch (error) {
      console.error("Error getting business unit hierarchy:", error);
      res.status(500).json({ error: "Failed to get business unit hierarchy" });
    }
  });

  // GET /api/business-units/consolidated-dashboard - Admin consolidated dashboard
  // MUST be registered before /api/business-units/:id to avoid :id matching "consolidated-dashboard"
  app.get("/api/business-units/consolidated-dashboard", [...protectedRoute, requirePermission('admin:access')], async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      
      const allUnits = await storage.listBusinessUnits(req.organizationId!);
      const allRequests = await storage.listRequests(req.organizationId!);
      const allTransfers = await storage.listRequestTransfers(req.organizationId!);
      
      const levels: Record<string, { name: string; units: number; budget: number; allocated: number; spent: number; available: number; requests: number }> = {};
      const typeLabels: Record<string, string> = {
        'matriz': 'Matriz',
        'filial': 'Filiais',
        'departamento': 'Departamentos',
        'projeto': 'Projetos',
      };
      
      for (const unit of allUnits) {
        const type = unit.type || 'outro';
        if (!levels[type]) {
          levels[type] = { name: typeLabels[type] || type, units: 0, budget: 0, allocated: 0, spent: 0, available: 0, requests: 0 };
        }
        levels[type].units += 1;
        levels[type].budget += parseFloat(unit.budgetTotal || '0');
        levels[type].allocated += parseFloat(unit.budgetAllocated || '0');
        levels[type].spent += parseFloat(unit.budgetSpent || '0');
        levels[type].available += parseFloat(unit.budgetTotal || '0') - parseFloat(unit.budgetSpent || '0');
      }
      
      for (const request of allRequests) {
        if (request.businessUnitId) {
          const unit = allUnits.find(u => u.id === request.businessUnitId);
          if (unit) {
            const type = unit.type || 'outro';
            if (levels[type]) {
              levels[type].requests += 1;
            }
          }
        }
      }
      
      const totalBudget = allUnits.reduce((sum, u) => sum + parseFloat(u.budgetTotal || '0'), 0);
      const totalAllocated = allUnits.reduce((sum, u) => sum + parseFloat(u.budgetAllocated || '0'), 0);
      const totalSpent = allUnits.reduce((sum, u) => sum + parseFloat(u.budgetSpent || '0'), 0);
      
      const totalRequests = allRequests.length;
      const requestsByStatus: Record<string, number> = {};
      for (const r of allRequests) {
        requestsByStatus[r.status] = (requestsByStatus[r.status] || 0) + 1;
      }
      
      const pendingTransfers = allTransfers.filter(t => t.status === 'pending').length;
      const completedTransfers = allTransfers.filter(t => t.status === 'approved').length;
      
      res.json({
        totalUnits: allUnits.length,
        budget: {
          total: totalBudget,
          allocated: totalAllocated,
          spent: totalSpent,
          available: totalBudget - totalSpent,
          utilizationPercent: totalBudget > 0 ? Math.round((totalSpent / totalBudget) * 100) : 0,
        },
        requests: {
          total: totalRequests,
          byStatus: requestsByStatus,
        },
        transfers: {
          pending: pendingTransfers,
          completed: completedTransfers,
          total: allTransfers.length,
        },
        byLevel: Object.entries(levels).map(([type, data]) => ({
          type,
          ...data,
          utilizationPercent: data.budget > 0 ? Math.round((data.spent / data.budget) * 100) : 0,
        })),
      });
    } catch (error) {
      console.error("Error fetching consolidated dashboard:", error);
      res.status(500).json({ error: "Failed to fetch consolidated dashboard" });
    }
  });

  // POST /api/business-units - Create new unit
  app.post("/api/business-units", [...protectedRoute, requirePermission('admin:access')], async (req: Request, res: Response) => {
    try {
      const validated = insertBusinessUnitSchema.parse({
        ...req.body,
        organizationId: req.organizationId,
      });
      const unit = await storage.createBusinessUnit(validated);
      res.status(201).json(unit);
    } catch (error) {
      console.error("Error creating business unit:", error);
      res.status(400).json({ error: "Invalid business unit data" });
    }
  });

  // GET /api/business-units/:id - Get unit details
  app.get("/api/business-units/:id", protectedRoute, async (req: Request, res: Response) => {
    try {
      const unit = await storage.getBusinessUnit(req.params.id as string);
      if (!unit) {
        return res.status(404).json({ error: "Business unit not found" });
      }
      if (unit.organizationId !== req.organizationId) {
        return res.status(403).json({ error: "Access denied" });
      }
      res.json(unit);
    } catch (error) {
      console.error("Error fetching business unit:", error);
      res.status(500).json({ error: "Failed to fetch business unit" });
    }
  });

  // PUT /api/business-units/:id - Update unit
  app.put("/api/business-units/:id", [...protectedRoute, requirePermission('admin:access')], async (req: Request, res: Response) => {
    try {
      const existing = await storage.getBusinessUnit(req.params.id as string);
      if (!existing || existing.organizationId !== req.organizationId) {
        return res.status(404).json({ error: "Business unit not found" });
      }
      const partialSchema = insertBusinessUnitSchema.partial();
      const validated = partialSchema.parse(req.body);
      const unit = await storage.updateBusinessUnit(req.params.id as string, validated);
      res.json(unit);
    } catch (error) {
      console.error("Error updating business unit:", error);
      res.status(400).json({ error: "Invalid business unit data" });
    }
  });

  // DELETE /api/business-units/:id - Delete unit
  app.delete("/api/business-units/:id", [...protectedRoute, requirePermission('admin:access')], async (req: Request, res: Response) => {
    try {
      const existing = await storage.getBusinessUnit(req.params.id as string);
      if (!existing || existing.organizationId !== req.organizationId) {
        return res.status(404).json({ error: "Business unit not found" });
      }
      const success = await storage.deleteBusinessUnit(req.params.id as string);
      res.json({ success });
    } catch (error) {
      console.error("Error deleting business unit:", error);
      res.status(500).json({ error: "Failed to delete business unit" });
    }
  });

  // GET /api/business-units/:id/children - Get direct children
  app.get("/api/business-units/:id/children", protectedRoute, async (req: Request, res: Response) => {
    try {
      const existing = await storage.getBusinessUnit(req.params.id as string);
      if (!existing || existing.organizationId !== req.organizationId) {
        return res.status(404).json({ error: "Business unit not found" });
      }
      const children = await storage.getBusinessUnitChildren(req.params.id as string);
      res.json(children);
    } catch (error) {
      console.error("Error fetching business unit children:", error);
      res.status(500).json({ error: "Failed to fetch business unit children" });
    }
  });

  // GET /api/business-units/:id/descendants - Get all descendants
  app.get("/api/business-units/:id/descendants", protectedRoute, async (req: Request, res: Response) => {
    try {
      const existing = await storage.getBusinessUnit(req.params.id as string);
      if (!existing || existing.organizationId !== req.organizationId) {
        return res.status(404).json({ error: "Business unit not found" });
      }
      const descendants = await storage.getBusinessUnitDescendants(req.params.id as string);
      res.json(descendants);
    } catch (error) {
      console.error("Error fetching business unit descendants:", error);
      res.status(500).json({ error: "Failed to fetch business unit descendants" });
    }
  });

  // GET /api/business-units/:id/ancestors - Get ancestors (path to root)
  app.get("/api/business-units/:id/ancestors", protectedRoute, async (req: Request, res: Response) => {
    try {
      const existing = await storage.getBusinessUnit(req.params.id as string);
      if (!existing || existing.organizationId !== req.organizationId) {
        return res.status(404).json({ error: "Business unit not found" });
      }
      const ancestors = await storage.getBusinessUnitAncestors(req.params.id as string);
      res.json(ancestors);
    } catch (error) {
      console.error("Error fetching business unit ancestors:", error);
      res.status(500).json({ error: "Failed to fetch business unit ancestors" });
    }
  });

  // GET /api/business-units/:id/users - Get users in unit
  app.get("/api/business-units/:id/users", protectedRoute, async (req: Request, res: Response) => {
    try {
      const existing = await storage.getBusinessUnit(req.params.id as string);
      if (!existing || existing.organizationId !== req.organizationId) {
        return res.status(404).json({ error: "Business unit not found" });
      }
      const assignments = await storage.getBusinessUnitUsers(req.params.id as string);
      res.json(assignments);
    } catch (error) {
      console.error("Error fetching business unit users:", error);
      res.status(500).json({ error: "Failed to fetch business unit users" });
    }
  });

  // POST /api/business-units/:id/users - Assign user to unit
  app.post("/api/business-units/:id/users", [...protectedRoute, requirePermission('admin:access')], async (req: Request, res: Response) => {
    try {
      const existing = await storage.getBusinessUnit(req.params.id as string);
      if (!existing || existing.organizationId !== req.organizationId) {
        return res.status(404).json({ error: "Business unit not found" });
      }
      const validated = insertUserBusinessUnitSchema.parse({
        ...req.body,
        businessUnitId: req.params.id,
      });
      const assignment = await storage.createUserBusinessUnit(validated);
      res.status(201).json(assignment);
    } catch (error) {
      console.error("Error assigning user to business unit:", error);
      res.status(400).json({ error: "Failed to assign user to business unit" });
    }
  });

  // DELETE /api/business-units/:id/users/:assignmentId - Remove user assignment
  app.delete("/api/business-units/:id/users/:assignmentId", [...protectedRoute, requirePermission('admin:access')], async (req: Request, res: Response) => {
    try {
      const existing = await storage.getBusinessUnit(req.params.id as string);
      if (!existing || existing.organizationId !== req.organizationId) {
        return res.status(404).json({ error: "Business unit not found" });
      }
      const deleted = await storage.deleteUserBusinessUnit(req.params.assignmentId as string);
      res.json({ success: deleted });
    } catch (error) {
      console.error("Error removing user from business unit:", error);
      res.status(500).json({ error: "Failed to remove user from business unit" });
    }
  });

  // ============ UNIT APPROVAL POLICIES (RF-84) ============

  // GET /api/business-units/:id/approval-policies - List policies for unit
  app.get("/api/business-units/:id/approval-policies", protectedRoute, async (req: Request, res: Response) => {
    try {
      const existing = await storage.getBusinessUnit(req.params.id as string);
      if (!existing || existing.organizationId !== req.organizationId) {
        return res.status(404).json({ error: "Business unit not found" });
      }
      const policies = await storage.listUnitApprovalPolicies(req.params.id as string);
      const mapped = policies.map((p: any) => ({
        ...p,
        approverType: p.approverUserIds?.length ? 'user' : p.approverRoles?.length ? 'role' : 'manager',
        approverUserId: p.approverUserIds?.[0] || null,
        approverRole: p.approverRoles?.[0] || null,
        requireAllApprovers: false,
      }));
      res.json(mapped);
    } catch (error) {
      console.error("Error listing approval policies:", error);
      res.status(500).json({ error: "Failed to list approval policies" });
    }
  });

  // POST /api/business-units/:id/approval-policies - Create policy
  app.post("/api/business-units/:id/approval-policies", [...protectedRoute, requirePermission('admin:access')], async (req: Request, res: Response) => {
    try {
      const existing = await storage.getBusinessUnit(req.params.id as string);
      if (!existing || existing.organizationId !== req.organizationId) {
        return res.status(404).json({ error: "Business unit not found" });
      }
      const body = req.body || {};
      const policyData: any = {
        businessUnitId: req.params.id,
        name: body.name,
        description: body.description || null,
        minAmount: body.minAmount || "0",
        maxAmount: body.maxAmount || null,
        requiresApproval: true,
        isActive: body.isActive !== undefined ? body.isActive : true,
      };
      if (body.approverType === 'role' && body.approverRole) {
        policyData.approverRoles = [body.approverRole];
      } else if (body.approverType === 'user' && body.approverUserId) {
        policyData.approverUserIds = [body.approverUserId];
      }
      const policy = await storage.createUnitApprovalPolicy(policyData);
      res.status(201).json(policy);
    } catch (error) {
      console.error("Error creating approval policy:", error);
      res.status(400).json({ error: "Invalid approval policy data" });
    }
  });

  // PUT /api/business-units/:unitId/approval-policies/:id - Update policy
  app.put("/api/business-units/:unitId/approval-policies/:id", [...protectedRoute, requirePermission('admin:access')], async (req: Request, res: Response) => {
    try {
      const unit = await storage.getBusinessUnit(req.params.unitId as string);
      if (!unit || unit.organizationId !== req.organizationId) {
        return res.status(404).json({ error: "Business unit not found" });
      }
      const existingPolicy = await storage.getUnitApprovalPolicy(req.params.id as string);
      if (!existingPolicy || existingPolicy.businessUnitId !== req.params.unitId) {
        return res.status(404).json({ error: "Approval policy not found" });
      }
      const body = req.body || {};
      const updateData: any = {};
      if (body.name !== undefined) updateData.name = body.name;
      if (body.description !== undefined) updateData.description = body.description || null;
      if (body.minAmount !== undefined) updateData.minAmount = body.minAmount || "0";
      if (body.maxAmount !== undefined) updateData.maxAmount = body.maxAmount || null;
      if (body.isActive !== undefined) updateData.isActive = body.isActive;
      if (body.approverType === 'role' && body.approverRole) {
        updateData.approverRoles = [body.approverRole];
        updateData.approverUserIds = null;
      } else if (body.approverType === 'user' && body.approverUserId) {
        updateData.approverUserIds = [body.approverUserId];
        updateData.approverRoles = null;
      } else if (body.approverType === 'manager') {
        updateData.approverRoles = null;
        updateData.approverUserIds = null;
      }
      const policy = await storage.updateUnitApprovalPolicy(req.params.id as string, updateData);
      res.json(policy);
    } catch (error) {
      console.error("Error updating approval policy:", error);
      res.status(400).json({ error: "Invalid approval policy data" });
    }
  });

  // DELETE /api/business-units/:unitId/approval-policies/:id - Delete policy
  app.delete("/api/business-units/:unitId/approval-policies/:id", [...protectedRoute, requirePermission('admin:access')], async (req: Request, res: Response) => {
    try {
      const unit = await storage.getBusinessUnit(req.params.unitId as string);
      if (!unit || unit.organizationId !== req.organizationId) {
        return res.status(404).json({ error: "Business unit not found" });
      }
      const existingPolicy = await storage.getUnitApprovalPolicy(req.params.id as string);
      if (!existingPolicy || existingPolicy.businessUnitId !== req.params.unitId) {
        return res.status(404).json({ error: "Approval policy not found" });
      }
      const success = await storage.deleteUnitApprovalPolicy(req.params.id as string);
      res.json({ success });
    } catch (error) {
      console.error("Error deleting approval policy:", error);
      res.status(500).json({ error: "Failed to delete approval policy" });
    }
  });

  // GET /api/business-units/:id/applicable-policy - Get applicable policy for amount
  app.get("/api/business-units/:id/applicable-policy", protectedRoute, async (req: Request, res: Response) => {
    try {
      const existing = await storage.getBusinessUnit(req.params.id as string);
      if (!existing || existing.organizationId !== req.organizationId) {
        return res.status(404).json({ error: "Business unit not found" });
      }
      const amount = parseFloat(req.query.amount as string) || 0;
      const policy = await storage.getApplicableApprovalPolicy(req.params.id as string, amount);
      res.json(policy);
    } catch (error) {
      console.error("Error getting applicable policy:", error);
      res.status(500).json({ error: "Failed to get applicable policy" });
    }
  });

  // ============ REQUEST TRANSFERS (RF-87) ============

  // GET /api/request-transfers - List transfers
  app.get("/api/request-transfers", protectedRoute, async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      const { status, fromUnitId, toUnitId, unitId } = req.query;
      const filters: { status?: string; fromUnitId?: string; toUnitId?: string; unitId?: string } = {};
      if (status) filters.status = status as string;
      if (fromUnitId) filters.fromUnitId = fromUnitId as string;
      if (toUnitId) filters.toUnitId = toUnitId as string;
      if (unitId) filters.unitId = unitId as string;
      
      const transfers = await storage.listRequestTransfers(req.organizationId!, filters);
      res.json(transfers);
    } catch (error) {
      console.error("Error listing request transfers:", error);
      res.status(500).json({ error: "Failed to list request transfers" });
    }
  });

  // POST /api/request-transfers - Create transfer request
  app.post("/api/request-transfers", protectedRoute, async (req: Request, res: Response) => {
    try {
      if (!requireAppUser(req, res)) return;
      if (!requireOrgContext(req, res)) return;
      
      const { requestId, toUnitId, reason, fromUnitId: bodyFromUnitId } = req.body;
      
      if (!requestId || !toUnitId) {
        return res.status(400).json({ error: "requestId and toUnitId are required" });
      }
      
      const request = await storage.getRequest(requestId);
      if (!request || request.organizationId !== req.organizationId) {
        return res.status(404).json({ error: "Request not found" });
      }
      
      const fromUnitId = bodyFromUnitId || request.businessUnitId;
      if (!fromUnitId) {
        return res.status(400).json({ error: "Request has no business unit assigned" });
      }
      
      const fromUnit = await storage.getBusinessUnit(fromUnitId);
      if (!fromUnit || fromUnit.organizationId !== req.organizationId) {
        return res.status(400).json({ error: "Invalid source unit" });
      }
      if (!fromUnit.allowRequestTransfer) {
        return res.status(400).json({ error: "Transfer not allowed from this unit" });
      }
      
      const toUnit = await storage.getBusinessUnit(toUnitId);
      if (!toUnit || toUnit.organizationId !== req.organizationId) {
        return res.status(400).json({ error: "Invalid destination unit" });
      }
      
      if (fromUnitId === toUnitId) {
        return res.status(400).json({ error: "Cannot transfer to the same unit" });
      }
      
      const transfer = await storage.createRequestTransfer({
        requestId,
        fromUnitId,
        toUnitId,
        transferredById: req.appUser!.id,
        reason: reason || null,
        status: 'pending',
      });
      res.status(201).json(transfer);
    } catch (error) {
      console.error("Error creating request transfer:", error);
      res.status(400).json({ error: "Invalid request transfer data" });
    }
  });

  // GET /api/request-transfers/:id - Get transfer details
  app.get("/api/request-transfers/:id", protectedRoute, async (req: Request, res: Response) => {
    try {
      const transfer = await storage.getRequestTransfer(req.params.id as string);
      if (!transfer) {
        return res.status(404).json({ error: "Request transfer not found" });
      }
      
      const fromUnit = await storage.getBusinessUnit(transfer.fromUnitId);
      if (!fromUnit || fromUnit.organizationId !== req.organizationId) {
        return res.status(403).json({ error: "Access denied" });
      }
      
      res.json(transfer);
    } catch (error) {
      console.error("Error fetching request transfer:", error);
      res.status(500).json({ error: "Failed to fetch request transfer" });
    }
  });

  // POST /api/request-transfers/:id/approve - Approve transfer
  app.post("/api/request-transfers/:id/approve", [...protectedRoute, requireAnyPermission('requests:approve', 'admin:access')], async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      if (!requireAppUser(req, res)) return;
      const transfer = await storage.getRequestTransfer(req.params.id as string);
      if (!transfer) {
        return res.status(404).json({ error: "Request transfer not found" });
      }
      
      const toUnit = await storage.getBusinessUnit(transfer.toUnitId);
      if (!toUnit || toUnit.organizationId !== req.organizationId) {
        return res.status(403).json({ error: "Access denied" });
      }
      
      if (transfer.status !== 'pending') {
        return res.status(400).json({ error: "Transfer is not pending" });
      }
      
      const approved = await storage.approveRequestTransfer(req.params.id as string, req.appUser!.id);
      
      if (approved) {
        await storage.updateRequest(transfer.requestId, { businessUnitId: transfer.toUnitId });
      }
      
      res.json(approved);
    } catch (error) {
      console.error("Error approving request transfer:", error);
      res.status(500).json({ error: "Failed to approve request transfer" });
    }
  });

  // POST /api/request-transfers/:id/reject - Reject transfer
  app.post("/api/request-transfers/:id/reject", [...protectedRoute, requireAnyPermission('requests:approve', 'admin:access')], async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      if (!requireAppUser(req, res)) return;
      const transfer = await storage.getRequestTransfer(req.params.id as string);
      if (!transfer) {
        return res.status(404).json({ error: "Request transfer not found" });
      }
      
      const toUnit = await storage.getBusinessUnit(transfer.toUnitId);
      if (!toUnit || toUnit.organizationId !== req.organizationId) {
        return res.status(403).json({ error: "Access denied" });
      }
      
      if (transfer.status !== 'pending') {
        return res.status(400).json({ error: "Transfer is not pending" });
      }
      
      const { reason } = req.body;
      const rejected = await storage.rejectRequestTransfer(req.params.id as string, req.appUser!.id, reason);
      res.json(rejected);
    } catch (error) {
      console.error("Error rejecting request transfer:", error);
      res.status(500).json({ error: "Failed to reject request transfer" });
    }
  });

  // ============ USER BUSINESS UNIT ASSIGNMENTS ============

  // GET /api/users/:userId/business-units - Get user's unit assignments
  app.get("/api/users/:userId/business-units", protectedRoute, async (req: Request, res: Response) => {
    try {
      const user = await storage.getUser(req.params.userId as string);
      if (!user || user.organizationId !== req.organizationId) {
        return res.status(404).json({ error: "User not found" });
      }
      const assignments = await storage.getUserBusinessUnits(req.params.userId as string);
      res.json(assignments);
    } catch (error) {
      console.error("Error fetching user business units:", error);
      res.status(500).json({ error: "Failed to fetch user business units" });
    }
  });

  // POST /api/users/:userId/business-units - Assign user to unit
  app.post("/api/users/:userId/business-units", [...protectedRoute, requirePermission('users:update')], async (req: Request, res: Response) => {
    try {
      const user = await storage.getUser(req.params.userId as string);
      if (!user || user.organizationId !== req.organizationId) {
        return res.status(404).json({ error: "User not found" });
      }
      
      const validated = insertUserBusinessUnitSchema.parse({
        ...req.body,
        userId: req.params.userId,
      });
      
      const unit = await storage.getBusinessUnit(validated.businessUnitId);
      if (!unit || unit.organizationId !== req.organizationId) {
        return res.status(400).json({ error: "Invalid business unit" });
      }
      
      const assignment = await storage.createUserBusinessUnit(validated);
      res.status(201).json(assignment);
    } catch (error) {
      console.error("Error creating user business unit assignment:", error);
      res.status(400).json({ error: "Invalid assignment data" });
    }
  });

  // PUT /api/users/:userId/business-units/:id - Update assignment
  app.put("/api/users/:userId/business-units/:id", [...protectedRoute, requirePermission('users:update')], async (req: Request, res: Response) => {
    try {
      const user = await storage.getUser(req.params.userId as string);
      if (!user || user.organizationId !== req.organizationId) {
        return res.status(404).json({ error: "User not found" });
      }
      
      const partialSchema = insertUserBusinessUnitSchema.partial();
      const validated = partialSchema.parse(req.body);
      const assignment = await storage.updateUserBusinessUnit(req.params.id as string, validated);
      
      if (!assignment) {
        return res.status(404).json({ error: "Assignment not found" });
      }
      
      res.json(assignment);
    } catch (error) {
      console.error("Error updating user business unit assignment:", error);
      res.status(400).json({ error: "Invalid assignment data" });
    }
  });

  // DELETE /api/users/:userId/business-units/:id - Remove assignment
  app.delete("/api/users/:userId/business-units/:id", [...protectedRoute, requirePermission('users:update')], async (req: Request, res: Response) => {
    try {
      const user = await storage.getUser(req.params.userId as string);
      if (!user || user.organizationId !== req.organizationId) {
        return res.status(404).json({ error: "User not found" });
      }
      
      const success = await storage.deleteUserBusinessUnit(req.params.id as string);
      res.json({ success });
    } catch (error) {
      console.error("Error deleting user business unit assignment:", error);
      res.status(500).json({ error: "Failed to delete assignment" });
    }
  });

  // GET /api/business-units/:id/dashboard - Get dashboard data for unit
  app.get("/api/business-units/:id/dashboard", protectedRoute, async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      if (!requireAppUser(req, res)) return;
      const unit = await storage.getBusinessUnit(req.params.id as string);
      if (!unit || unit.organizationId !== req.organizationId) {
        return res.status(404).json({ error: "Business unit not found" });
      }
      
      const isAdmin = req.appUser!.role === 'admin';
      const canAccess = isAdmin || await storage.canUserAccessUnit(req.appUser!.id, req.params.id as string);
      if (!canAccess) {
        return res.status(403).json({ error: "Access denied to this business unit" });
      }
      
      const children = await storage.getBusinessUnitChildren(req.params.id as string);
      const descendants = await storage.getBusinessUnitDescendants(req.params.id as string);
      const users = await storage.getBusinessUnitUsers(req.params.id as string);
      
      let totalBudget = parseFloat(unit.budgetTotal || '0');
      let totalAllocated = parseFloat(unit.budgetAllocated || '0');
      let totalSpent = parseFloat(unit.budgetSpent || '0');
      
      for (const child of children) {
        totalBudget += parseFloat(child.budgetTotal || '0');
        totalAllocated += parseFloat(child.budgetAllocated || '0');
        totalSpent += parseFloat(child.budgetSpent || '0');
      }
      
      res.json({
        unit,
        children,
        descendantsCount: descendants.length,
        usersCount: users.length,
        budget: {
          total: totalBudget,
          allocated: totalAllocated,
          spent: totalSpent,
          available: totalBudget - totalSpent,
          utilizationPercent: totalBudget > 0 ? Math.round((totalSpent / totalBudget) * 100) : 0,
        },
      });
    } catch (error) {
      console.error("Error fetching business unit dashboard:", error);
      res.status(500).json({ error: "Failed to fetch business unit dashboard" });
    }
  });

  // GET /api/business-units/:id/budget-summary - Get budget summary with allocations from children
  app.get("/api/business-units/:id/budget-summary", protectedRoute, async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      if (!requireAppUser(req, res)) return;
      const unit = await storage.getBusinessUnit(req.params.id as string);
      if (!unit || unit.organizationId !== req.organizationId) {
        return res.status(404).json({ error: "Business unit not found" });
      }
      
      const isAdmin = req.appUser!.role === 'admin';
      const canAccess = isAdmin || await storage.canUserAccessUnit(req.appUser!.id, req.params.id as string);
      if (!canAccess) {
        return res.status(403).json({ error: "Access denied to this business unit" });
      }
      
      const descendants = await storage.getBusinessUnitDescendants(req.params.id as string);
      
      const unitBudget = {
        id: unit.id,
        name: unit.name,
        code: unit.code,
        level: unit.level,
        budgetTotal: parseFloat(unit.budgetTotal || '0'),
        budgetAllocated: parseFloat(unit.budgetAllocated || '0'),
        budgetSpent: parseFloat(unit.budgetSpent || '0'),
      };
      
      const childBudgets = descendants.map(d => ({
        id: d.id,
        name: d.name,
        code: d.code,
        level: d.level,
        parentId: d.parentId,
        budgetTotal: parseFloat(d.budgetTotal || '0'),
        budgetAllocated: parseFloat(d.budgetAllocated || '0'),
        budgetSpent: parseFloat(d.budgetSpent || '0'),
      }));
      
      const consolidatedTotal = unitBudget.budgetTotal + childBudgets.reduce((sum, c) => sum + c.budgetTotal, 0);
      const consolidatedSpent = unitBudget.budgetSpent + childBudgets.reduce((sum, c) => sum + c.budgetSpent, 0);
      
      res.json({
        unitId: unit.id,
        unitName: unit.name,
        total: consolidatedTotal,
        allocated: unitBudget.budgetAllocated + childBudgets.reduce((sum, c) => sum + c.budgetAllocated, 0),
        spent: consolidatedSpent,
        available: consolidatedTotal - consolidatedSpent,
        utilizationPercent: consolidatedTotal > 0 ? Math.round((consolidatedSpent / consolidatedTotal) * 100) : 0,
        childrenBudget: childBudgets.map(c => ({
          unitId: c.id,
          unitName: c.name,
          total: c.budgetTotal,
          allocated: c.budgetAllocated,
          spent: c.budgetSpent,
          available: c.budgetTotal - c.budgetSpent,
          utilizationPercent: c.budgetTotal > 0 ? Math.round((c.budgetSpent / c.budgetTotal) * 100) : 0,
        })),
      });
    } catch (error) {
      console.error("Error fetching business unit budget summary:", error);
      res.status(500).json({ error: "Failed to fetch business unit budget summary" });
    }
  });

  // GET /api/my/visible-business-units - Get visible units for current user
  app.get("/api/my/visible-business-units", protectedRoute, async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      if (!requireAppUser(req, res)) return;
      const visibleUnits = await storage.getVisibleBusinessUnits(req.appUser!.id);
      res.json(visibleUnits);
    } catch (error) {
      console.error("Error fetching visible business units:", error);
      res.status(500).json({ error: "Failed to fetch visible business units" });
    }
  });

  // ============ PRODUCT CATALOG (RF-89 to RF-96) ============

  // GET /api/catalog/products - List products (enriched with supplier, contract, price data)
  app.get("/api/catalog/products", protectedRoute, async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      const { category, supplierId, search, isActive, isExclusive, hasContract } = req.query;
      const filters: { category?: string; supplierId?: string; search?: string; isActive?: boolean; isExclusive?: boolean; hasContract?: boolean } = {};
      if (category) filters.category = category as string;
      if (supplierId) filters.supplierId = supplierId as string;
      if (search) filters.search = search as string;
      if (isActive !== undefined) filters.isActive = isActive === 'true';
      if (isExclusive !== undefined) filters.isExclusive = isExclusive === 'true';
      if (hasContract !== undefined) filters.hasContract = hasContract === 'true';
      
      const products = await storage.listEnrichedCatalog(req.organizationId!, filters);
      res.json(products);
    } catch (error) {
      console.error("Error fetching product catalog:", error);
      res.status(500).json({ error: "Failed to fetch product catalog" });
    }
  });

  // GET /api/catalog/products/:id - Get product by ID
  app.get("/api/catalog/products/:id", protectedRoute, async (req: Request, res: Response) => {
    try {
      const product = await storage.getProductCatalogItem(req.params.id as string);
      if (!product) {
        return res.status(404).json({ error: "Product not found" });
      }
      if (product.organizationId !== req.organizationId) {
        return res.status(403).json({ error: "Access denied" });
      }
      res.json(product);
    } catch (error) {
      console.error("Error fetching product:", error);
      res.status(500).json({ error: "Failed to fetch product" });
    }
  });

  // POST /api/catalog/products - Create product (admin only)
  app.post("/api/catalog/products", [...protectedRoute, requirePermission('admin:access')], async (req: Request, res: Response) => {
    try {
      const validated = insertProductCatalogSchema.parse({
        ...req.body,
        organizationId: req.organizationId,
      });
      const product = await storage.createProductCatalogItem(validated);
      res.status(201).json(product);
    } catch (error) {
      console.error("Error creating product:", error);
      res.status(400).json({ error: "Invalid product data" });
    }
  });

  // PUT /api/catalog/products/:id - Update product (admin only)
  app.put("/api/catalog/products/:id", [...protectedRoute, requirePermission('admin:access')], async (req: Request, res: Response) => {
    try {
      const existing = await storage.getProductCatalogItem(req.params.id as string);
      if (!existing || existing.organizationId !== req.organizationId) {
        return res.status(404).json({ error: "Product not found" });
      }
      
      const partialSchema = insertProductCatalogSchema.partial();
      const validated = partialSchema.parse(req.body);
      const product = await storage.updateProductCatalogItem(req.params.id as string, validated);
      res.json(product);
    } catch (error) {
      console.error("Error updating product:", error);
      res.status(400).json({ error: "Invalid product data" });
    }
  });

  // DELETE /api/catalog/products/:id - Soft delete product (admin only)
  app.delete("/api/catalog/products/:id", [...protectedRoute, requirePermission('admin:access')], async (req: Request, res: Response) => {
    try {
      const existing = await storage.getProductCatalogItem(req.params.id as string);
      if (!existing || existing.organizationId !== req.organizationId) {
        return res.status(404).json({ error: "Product not found" });
      }
      
      const product = await storage.updateProductCatalogItem(req.params.id as string, { isActive: false });
      res.json({ success: true, product });
    } catch (error) {
      console.error("Error deleting product:", error);
      res.status(500).json({ error: "Failed to delete product" });
    }
  });

  // ============ ACCOUNT CATALOGS (RF-89/90) ============

  // GET /api/catalog/accounts/:accountId/products - Get account's approved products
  app.get("/api/catalog/accounts/:accountId/products", protectedRoute, async (req: Request, res: Response) => {
    try {
      const accountCatalog = await storage.getAccountCatalog(req.params.accountId as string);
      res.json(accountCatalog);
    } catch (error) {
      console.error("Error fetching account catalog:", error);
      res.status(500).json({ error: "Failed to fetch account catalog" });
    }
  });

  // POST /api/catalog/accounts/:accountId/products - Add product to account catalog (admin only)
  app.post("/api/catalog/accounts/:accountId/products", [...protectedRoute, requirePermission('admin:access')], async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      if (!requireAppUser(req, res)) return;
      const validated = insertAccountCatalogSchema.parse({
        ...req.body,
        organizationId: req.organizationId,
        accountId: req.params.accountId,
        approvedById: req.appUser!.id,
        approvedAt: new Date(),
      });
      const catalogEntry = await storage.addToAccountCatalog(validated);
      res.status(201).json(catalogEntry);
    } catch (error) {
      console.error("Error adding product to account catalog:", error);
      res.status(400).json({ error: "Invalid catalog entry data" });
    }
  });

  // DELETE /api/catalog/accounts/:accountId/products/:catalogId - Remove from catalog (admin only)
  app.delete("/api/catalog/accounts/:accountId/products/:catalogId", [...protectedRoute, requirePermission('admin:access')], async (req: Request, res: Response) => {
    try {
      const success = await storage.removeFromAccountCatalog(req.params.catalogId as string);
      res.json({ success });
    } catch (error) {
      console.error("Error removing product from account catalog:", error);
      res.status(500).json({ error: "Failed to remove product from account catalog" });
    }
  });

  // PUT /api/catalog/accounts/:accountId/products/:catalogId/exclusive - Toggle exclusive (admin only)
  app.put("/api/catalog/accounts/:accountId/products/:catalogId/exclusive", [...protectedRoute, requirePermission('admin:access')], async (req: Request, res: Response) => {
    try {
      const { isExclusive } = req.body;
      if (typeof isExclusive !== 'boolean') {
        return res.status(400).json({ error: "isExclusive must be a boolean" });
      }
      
      const catalogEntry = await storage.setProductExclusive(req.params.catalogId as string, isExclusive);
      if (!catalogEntry) {
        return res.status(404).json({ error: "Catalog entry not found" });
      }
      res.json(catalogEntry);
    } catch (error) {
      console.error("Error toggling product exclusivity:", error);
      res.status(500).json({ error: "Failed to toggle product exclusivity" });
    }
  });

  // ============ NEGOTIATED PRICES (RF-91) ============

  // GET /api/catalog/products/:productId/prices - List negotiated prices for product
  app.get("/api/catalog/products/:productId/prices", protectedRoute, async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      const prices = await storage.listNegotiatedPrices(req.organizationId!, { productId: req.params.productId as string });
      res.json(prices);
    } catch (error) {
      console.error("Error fetching negotiated prices:", error);
      res.status(500).json({ error: "Failed to fetch negotiated prices" });
    }
  });

  // POST /api/catalog/products/:productId/prices - Create negotiated price (admin only)
  app.post("/api/catalog/products/:productId/prices", [...protectedRoute, requirePermission('admin:access')], async (req: Request, res: Response) => {
    try {
      const validated = insertNegotiatedPriceSchema.parse({
        ...req.body,
        organizationId: req.organizationId,
        productId: req.params.productId,
      });
      const price = await storage.createNegotiatedPrice(validated);
      res.status(201).json(price);
    } catch (error) {
      console.error("Error creating negotiated price:", error);
      res.status(400).json({ error: "Invalid negotiated price data" });
    }
  });

  // PUT /api/catalog/prices/:id - Update negotiated price (admin only)
  app.put("/api/catalog/prices/:id", [...protectedRoute, requirePermission('admin:access')], async (req: Request, res: Response) => {
    try {
      const partialSchema = insertNegotiatedPriceSchema.partial();
      const validated = partialSchema.parse(req.body);
      const price = await storage.updateNegotiatedPrice(req.params.id as string, validated);
      if (!price) {
        return res.status(404).json({ error: "Negotiated price not found" });
      }
      res.json(price);
    } catch (error) {
      console.error("Error updating negotiated price:", error);
      res.status(400).json({ error: "Invalid negotiated price data" });
    }
  });

  // DELETE /api/catalog/prices/:id - Delete negotiated price (admin only)
  app.delete("/api/catalog/prices/:id", [...protectedRoute, requirePermission('admin:access')], async (req: Request, res: Response) => {
    try {
      const success = await storage.deleteNegotiatedPrice(req.params.id as string);
      res.json({ success });
    } catch (error) {
      console.error("Error deleting negotiated price:", error);
      res.status(500).json({ error: "Failed to delete negotiated price" });
    }
  });

  // ============ PRICE TIERS (RF-92) ============

  // GET /api/catalog/products/:productId/tiers - List price tiers
  app.get("/api/catalog/products/:productId/tiers", protectedRoute, async (req: Request, res: Response) => {
    try {
      const { accountId } = req.query;
      const tiers = await storage.listPriceTiers(req.params.productId as string, accountId as string | undefined);
      res.json(tiers);
    } catch (error) {
      console.error("Error fetching price tiers:", error);
      res.status(500).json({ error: "Failed to fetch price tiers" });
    }
  });

  // POST /api/catalog/products/:productId/tiers - Create tier (admin only)
  app.post("/api/catalog/products/:productId/tiers", [...protectedRoute, requirePermission('admin:access')], async (req: Request, res: Response) => {
    try {
      const validated = insertPriceTierSchema.parse({
        ...req.body,
        organizationId: req.organizationId,
        productId: req.params.productId,
      });
      const tier = await storage.createPriceTier(validated);
      res.status(201).json(tier);
    } catch (error) {
      console.error("Error creating price tier:", error);
      res.status(400).json({ error: "Invalid price tier data" });
    }
  });

  // PUT /api/catalog/tiers/:id - Update tier (admin only)
  app.put("/api/catalog/tiers/:id", [...protectedRoute, requirePermission('admin:access')], async (req: Request, res: Response) => {
    try {
      const partialSchema = insertPriceTierSchema.partial();
      const validated = partialSchema.parse(req.body);
      const tier = await storage.updatePriceTier(req.params.id as string, validated);
      if (!tier) {
        return res.status(404).json({ error: "Price tier not found" });
      }
      res.json(tier);
    } catch (error) {
      console.error("Error updating price tier:", error);
      res.status(400).json({ error: "Invalid price tier data" });
    }
  });

  // DELETE /api/catalog/tiers/:id - Delete tier (admin only)
  app.delete("/api/catalog/tiers/:id", [...protectedRoute, requirePermission('admin:access')], async (req: Request, res: Response) => {
    try {
      const success = await storage.deletePriceTier(req.params.id as string);
      res.json({ success });
    } catch (error) {
      console.error("Error deleting price tier:", error);
      res.status(500).json({ error: "Failed to delete price tier" });
    }
  });

  // GET /api/catalog/calculate-price - Calculate tiered price
  app.get("/api/catalog/calculate-price", protectedRoute, async (req: Request, res: Response) => {
    try {
      const { productId, quantity, accountId } = req.query;
      if (!productId || !quantity) {
        return res.status(400).json({ error: "productId and quantity are required" });
      }
      
      const result = await storage.calculateTieredPrice(
        productId as string,
        parseInt(quantity as string, 10),
        accountId as string | undefined
      );
      res.json(result);
    } catch (error) {
      console.error("Error calculating tiered price:", error);
      res.status(500).json({ error: "Failed to calculate tiered price" });
    }
  });

  // ============ AUTO DISCOUNTS (RF-93) ============

  // GET /api/catalog/discounts - List auto discounts
  app.get("/api/catalog/discounts", protectedRoute, async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      const { discountType, isActive } = req.query;
      const filters: { discountType?: string; isActive?: boolean } = {};
      if (discountType) filters.discountType = discountType as string;
      if (isActive !== undefined) filters.isActive = isActive === 'true';
      
      const discounts = await storage.listAutoDiscounts(req.organizationId!, filters);
      res.json(discounts);
    } catch (error) {
      console.error("Error fetching auto discounts:", error);
      res.status(500).json({ error: "Failed to fetch auto discounts" });
    }
  });

  // POST /api/catalog/discounts - Create discount (admin only)
  app.post("/api/catalog/discounts", [...protectedRoute, requirePermission('admin:access')], async (req: Request, res: Response) => {
    try {
      const validated = insertAutoDiscountSchema.parse({
        ...req.body,
        organizationId: req.organizationId,
      });
      const discount = await storage.createAutoDiscount(validated);
      res.status(201).json(discount);
    } catch (error) {
      console.error("Error creating auto discount:", error);
      res.status(400).json({ error: "Invalid auto discount data" });
    }
  });

  // PUT /api/catalog/discounts/:id - Update discount (admin only)
  app.put("/api/catalog/discounts/:id", [...protectedRoute, requirePermission('admin:access')], async (req: Request, res: Response) => {
    try {
      const partialSchema = insertAutoDiscountSchema.partial();
      const validated = partialSchema.parse(req.body);
      const discount = await storage.updateAutoDiscount(req.params.id as string, validated);
      if (!discount) {
        return res.status(404).json({ error: "Auto discount not found" });
      }
      res.json(discount);
    } catch (error) {
      console.error("Error updating auto discount:", error);
      res.status(400).json({ error: "Invalid auto discount data" });
    }
  });

  // DELETE /api/catalog/discounts/:id - Delete discount (admin only)
  app.delete("/api/catalog/discounts/:id", [...protectedRoute, requirePermission('admin:access')], async (req: Request, res: Response) => {
    try {
      const success = await storage.deleteAutoDiscount(req.params.id as string);
      res.json({ success });
    } catch (error) {
      console.error("Error deleting auto discount:", error);
      res.status(500).json({ error: "Failed to delete auto discount" });
    }
  });

  // GET /api/catalog/discounts/applicable - Get applicable discounts
  app.get("/api/catalog/discounts/applicable", protectedRoute, async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      const { orderTotal, category, accountId } = req.query;
      if (!orderTotal) {
        return res.status(400).json({ error: "orderTotal is required" });
      }
      
      const discounts = await storage.getApplicableDiscounts(
        req.organizationId!,
        parseFloat(orderTotal as string),
        category as string | undefined,
        accountId as string | undefined
      );
      res.json(discounts);
    } catch (error) {
      console.error("Error fetching applicable discounts:", error);
      res.status(500).json({ error: "Failed to fetch applicable discounts" });
    }
  });

  // ============ SUPPLIER CONTRACTS (RF-94) ============

  // GET /api/contracts - List contracts
  app.get("/api/contracts", protectedRoute, async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      const { status, supplierId } = req.query;
      const filters: { status?: string; supplierId?: string } = {};
      if (status) filters.status = status as string;
      if (supplierId) filters.supplierId = supplierId as string;
      
      const contracts = await storage.listSupplierContracts(req.organizationId!, filters);
      res.json(contracts);
    } catch (error) {
      console.error("Error fetching contracts:", error);
      res.status(500).json({ error: "Failed to fetch contracts" });
    }
  });

  // GET /api/contracts/alerts - List all alerts (must be before :id route)
  app.get("/api/contracts/alerts", protectedRoute, async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      const alerts = await storage.listContractAlerts(undefined, req.organizationId!);
      res.json(alerts);
    } catch (error) {
      console.error("Error fetching contract alerts:", error);
      res.status(500).json({ error: "Failed to fetch contract alerts" });
    }
  });

  // GET /api/contracts/expiring - Get expiring contracts (must be before :id route)
  app.get("/api/contracts/expiring", protectedRoute, async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      const { daysAhead } = req.query;
      const days = daysAhead ? parseInt(daysAhead as string, 10) : 30;
      const contracts = await storage.getExpiringContracts(req.organizationId!, days);
      res.json(contracts);
    } catch (error) {
      console.error("Error fetching expiring contracts:", error);
      res.status(500).json({ error: "Failed to fetch expiring contracts" });
    }
  });

  app.post("/api/contracts/generate-alerts", [...protectedRoute, requirePermission('admin:access')], async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      const count = await storage.generateContractAlerts(req.organizationId!);
      res.json({ success: true, generatedCount: count });
    } catch (error) {
      console.error("Error generating contract alerts:", error);
      res.status(500).json({ error: "Failed to generate contract alerts" });
    }
  });

  // GET /api/contracts/:id - Get contract by ID
  app.get("/api/contracts/:id", protectedRoute, async (req: Request, res: Response) => {
    try {
      const contract = await storage.getSupplierContract(req.params.id as string);
      if (!contract) {
        return res.status(404).json({ error: "Contract not found" });
      }
      if (contract.organizationId !== req.organizationId) {
        return res.status(403).json({ error: "Access denied" });
      }
      res.json(contract);
    } catch (error) {
      console.error("Error fetching contract:", error);
      res.status(500).json({ error: "Failed to fetch contract" });
    }
  });

  // POST /api/contracts - Create contract (admin only)
  app.post("/api/contracts", [...protectedRoute, requirePermission('admin:access')], async (req: Request, res: Response) => {
    try {
      const body = { ...req.body, organizationId: req.organizationId };
      if (typeof body.startDate === 'string') body.startDate = new Date(body.startDate);
      if (typeof body.endDate === 'string') body.endDate = new Date(body.endDate);
      const validated = insertSupplierContractSchema.parse(body);
      const contract = await storage.createSupplierContract(validated);
      res.status(201).json(contract);
    } catch (error) {
      console.error("Error creating contract:", error);
      res.status(400).json({ error: "Invalid contract data" });
    }
  });

  // PUT /api/contracts/:id - Update contract (admin only)
  app.put("/api/contracts/:id", [...protectedRoute, requirePermission('admin:access')], async (req: Request, res: Response) => {
    try {
      const existing = await storage.getSupplierContract(req.params.id as string);
      if (!existing || existing.organizationId !== req.organizationId) {
        return res.status(404).json({ error: "Contract not found" });
      }
      
      const body = { ...req.body };
      if (typeof body.startDate === 'string') body.startDate = new Date(body.startDate);
      if (typeof body.endDate === 'string') body.endDate = new Date(body.endDate);
      const partialSchema = insertSupplierContractSchema.partial();
      const validated = partialSchema.parse(body);
      const contract = await storage.updateSupplierContract(req.params.id as string, validated);
      res.json(contract);
    } catch (error) {
      console.error("Error updating contract:", error);
      res.status(400).json({ error: "Invalid contract data" });
    }
  });

  // DELETE /api/contracts/:id - Delete contract (admin only)
  app.delete("/api/contracts/:id", [...protectedRoute, requirePermission('admin:access')], async (req: Request, res: Response) => {
    try {
      const existing = await storage.getSupplierContract(req.params.id as string);
      if (!existing || existing.organizationId !== req.organizationId) {
        return res.status(404).json({ error: "Contract not found" });
      }
      
      const success = await storage.deleteSupplierContract(req.params.id as string);
      res.json({ success });
    } catch (error) {
      console.error("Error deleting contract:", error);
      res.status(500).json({ error: "Failed to delete contract" });
    }
  });

  // ============ CONTRACT PRODUCTS ============

  // GET /api/contracts/:id/products - List products in contract
  app.get("/api/contracts/:id/products", protectedRoute, async (req: Request, res: Response) => {
    try {
      const contract = await storage.getSupplierContract(req.params.id as string);
      if (!contract) {
        return res.status(404).json({ error: "Contract not found" });
      }
      if (contract.organizationId !== req.organizationId) {
        return res.status(403).json({ error: "Access denied" });
      }
      
      const products = await storage.listContractProducts(req.params.id as string);
      res.json(products);
    } catch (error) {
      console.error("Error fetching contract products:", error);
      res.status(500).json({ error: "Failed to fetch contract products" });
    }
  });

  // POST /api/contracts/:id/products - Add product to contract (admin only)
  app.post("/api/contracts/:id/products", [...protectedRoute, requirePermission('admin:access')], async (req: Request, res: Response) => {
    try {
      const contract = await storage.getSupplierContract(req.params.id as string);
      if (!contract || contract.organizationId !== req.organizationId) {
        return res.status(404).json({ error: "Contract not found" });
      }
      
      const validated = insertContractProductSchema.parse({
        ...req.body,
        contractId: req.params.id,
      });
      const product = await storage.addContractProduct(validated);
      res.status(201).json(product);
    } catch (error) {
      console.error("Error adding product to contract:", error);
      res.status(400).json({ error: "Invalid contract product data" });
    }
  });

  // PUT /api/contracts/:id/products/:productId - Update contract product (admin only)
  app.put("/api/contracts/:id/products/:productId", [...protectedRoute, requirePermission('admin:access')], async (req: Request, res: Response) => {
    try {
      const contract = await storage.getSupplierContract(req.params.id as string);
      if (!contract || contract.organizationId !== req.organizationId) {
        return res.status(404).json({ error: "Contract not found" });
      }
      
      const partialSchema = insertContractProductSchema.partial();
      const validated = partialSchema.parse(req.body);
      const product = await storage.updateContractProduct(req.params.productId as string, validated);
      if (!product) {
        return res.status(404).json({ error: "Contract product not found" });
      }
      res.json(product);
    } catch (error) {
      console.error("Error updating contract product:", error);
      res.status(400).json({ error: "Invalid contract product data" });
    }
  });

  // DELETE /api/contracts/:id/products/:productId - Remove from contract (admin only)
  app.delete("/api/contracts/:id/products/:productId", [...protectedRoute, requirePermission('admin:access')], async (req: Request, res: Response) => {
    try {
      const contract = await storage.getSupplierContract(req.params.id as string);
      if (!contract || contract.organizationId !== req.organizationId) {
        return res.status(404).json({ error: "Contract not found" });
      }
      
      const success = await storage.removeContractProduct(req.params.productId as string);
      res.json({ success });
    } catch (error) {
      console.error("Error removing product from contract:", error);
      res.status(500).json({ error: "Failed to remove product from contract" });
    }
  });

  // ============ CONTRACT ALERTS (RF-95) ============

  // GET /api/contracts/:id/alerts - List alerts for contract
  app.get("/api/contracts/:id/alerts", protectedRoute, async (req: Request, res: Response) => {
    try {
      const contract = await storage.getSupplierContract(req.params.id as string);
      if (!contract) {
        return res.status(404).json({ error: "Contract not found" });
      }
      if (contract.organizationId !== req.organizationId) {
        return res.status(403).json({ error: "Access denied" });
      }
      
      const alerts = await storage.listContractAlerts(req.params.id as string);
      res.json(alerts);
    } catch (error) {
      console.error("Error fetching contract alerts:", error);
      res.status(500).json({ error: "Failed to fetch contract alerts" });
    }
  });

  // POST /api/contracts/:id/alerts/:alertId/acknowledge - Acknowledge alert
  app.post("/api/contracts/:id/alerts/:alertId/acknowledge", protectedRoute, async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      if (!requireAppUser(req, res)) return;
      const contract = await storage.getSupplierContract(req.params.id as string);
      if (!contract) {
        return res.status(404).json({ error: "Contract not found" });
      }
      if (contract.organizationId !== req.organizationId) {
        return res.status(403).json({ error: "Access denied" });
      }
      
      const alert = await storage.acknowledgeContractAlert(req.params.alertId as string, req.appUser!.id);
      if (!alert) {
        return res.status(404).json({ error: "Alert not found" });
      }
      res.json(alert);
    } catch (error) {
      console.error("Error acknowledging contract alert:", error);
      res.status(500).json({ error: "Failed to acknowledge contract alert" });
    }
  });

  // ============ REVERSE AUCTIONS (RF-18) ============

  // GET /api/auctions - List auctions for the organization
  app.get("/api/auctions", protectedRoute, async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      const auctions = await storage.getReverseAuctions(req.organizationId!);
      res.json(auctions);
    } catch (error) {
      console.error("Error fetching auctions:", error);
      res.status(500).json({ error: "Failed to fetch auctions" });
    }
  });

  // GET /api/auctions/active - List all active auctions (for suppliers)
  app.get("/api/auctions/active", protectedRoute, async (req: Request, res: Response) => {
    try {
      const auctions = await storage.getActiveAuctions();
      res.json(auctions);
    } catch (error) {
      console.error("Error fetching active auctions:", error);
      res.status(500).json({ error: "Failed to fetch active auctions" });
    }
  });

  // GET /api/auctions/:id - Get auction details with bids and participants
  app.get("/api/auctions/:id", protectedRoute, async (req: Request, res: Response) => {
    try {
      const auction = await storage.getReverseAuction(req.params.id as string);
      if (!auction) {
        return res.status(404).json({ error: "Auction not found" });
      }
      const bids = await storage.getAuctionBids(req.params.id as string);
      const participants = await storage.getAuctionParticipants(req.params.id as string);
      res.json({ ...auction, bids, participants });
    } catch (error) {
      console.error("Error fetching auction:", error);
      res.status(500).json({ error: "Failed to fetch auction" });
    }
  });

  // POST /api/auctions - Create a new reverse auction
  app.post("/api/auctions", protectedRoute, async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      const allowedRoles = ['admin', 'gestor', 'comprador'];
      if (!allowedRoles.includes(req.appUser!.role)) {
        return res.status(403).json({ error: "Insufficient permissions to create auctions" });
      }
      const data = {
        ...req.body,
        organizationId: req.organizationId!,
        createdById: req.appUser!.id,
        originalEndTime: req.body.endTime,
      };
      const auction = await storage.createReverseAuction(data);
      res.status(201).json(auction);
    } catch (error) {
      console.error("Error creating auction:", error);
      res.status(500).json({ error: "Failed to create auction" });
    }
  });

  // PATCH /api/auctions/:id - Update auction (status, extend time, etc.)
  app.patch("/api/auctions/:id", protectedRoute, async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      if (!requireAppUser(req, res)) return;
      const allowedRoles = ['admin', 'gestor', 'comprador'];
      if (!allowedRoles.includes(req.appUser!.role)) {
        return res.status(403).json({ error: "Insufficient permissions to modify auctions" });
      }
      const auction = await storage.getReverseAuction(req.params.id as string);
      if (!auction) {
        return res.status(404).json({ error: "Auction not found" });
      }
      if (auction.organizationId !== req.organizationId) {
        return res.status(403).json({ error: "Access denied" });
      }
      const updated = await storage.updateReverseAuction(req.params.id as string, req.body);
      res.json(updated);
    } catch (error) {
      console.error("Error updating auction:", error);
      res.status(500).json({ error: "Failed to update auction" });
    }
  });

  // POST /api/auctions/:id/bids - Place a bid
  app.post("/api/auctions/:id/bids", protectedRoute, async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      if (!requireAppUser(req, res)) return;
      const auction = await storage.getReverseAuction(req.params.id as string);
      if (!auction) {
        return res.status(404).json({ error: "Auction not found" });
      }
      if (auction.status !== 'active') {
        return res.status(400).json({ error: "Auction is not active" });
      }
      const now = new Date();
      if (now > new Date(auction.endTime)) {
        return res.status(400).json({ error: "Auction has ended" });
      }

      const bidAmount = parseFloat(req.body.bidAmount);
      const startingPrice = parseFloat(auction.startingPrice);
      if (bidAmount >= startingPrice) {
        return res.status(400).json({ error: "Bid must be lower than starting price" });
      }

      const currentLowest = auction.currentLowestBid ? parseFloat(auction.currentLowestBid) : startingPrice;
      if (bidAmount >= currentLowest) {
        return res.status(400).json({ error: "Bid must be lower than current lowest bid" });
      }

      const minDecrement = parseFloat(auction.minimumDecrement || "0.01");
      if (auction.decrementType === 'value' && (currentLowest - bidAmount) < minDecrement) {
        return res.status(400).json({ error: `Bid must be at least R$${minDecrement} lower than current lowest` });
      }
      if (auction.decrementType === 'percentage') {
        const requiredDecrement = currentLowest * (minDecrement / 100);
        if ((currentLowest - bidAmount) < requiredDecrement) {
          return res.status(400).json({ error: `Bid must be at least ${minDecrement}% lower than current lowest` });
        }
      }

      const bid = await storage.createAuctionBid({
        auctionId: req.params.id as string,
        supplierId: req.appUser!.id,
        supplierUserId: req.appUser!.id,
        bidAmount: req.body.bidAmount,
        previousBidAmount: auction.currentLowestBid || auction.startingPrice,
        notes: req.body.notes,
        isAutoBid: req.body.isAutoBid || false,
        isWinning: true,
        rank: 1,
      });

      await storage.updateReverseAuction(req.params.id as string, {
        currentLowestBid: req.body.bidAmount,
        totalBids: (auction.totalBids || 0) + 1,
      } as any);

      if (auction.autoExtend) {
        const endTime = new Date(auction.endTime);
        const triggerMinutes = auction.extensionTriggerMinutes || 2;
        const timeRemaining = (endTime.getTime() - now.getTime()) / (1000 * 60);
        if (timeRemaining <= triggerMinutes && (auction.extensionsUsed || 0) < (auction.maxExtensions || 10)) {
          const newEndTime = new Date(endTime.getTime() + (auction.extensionMinutes || 5) * 60 * 1000);
          await storage.updateReverseAuction(req.params.id as string, {
            endTime: newEndTime,
            extensionsUsed: (auction.extensionsUsed || 0) + 1,
          } as any);
        }
      }

      res.status(201).json(bid);
    } catch (error) {
      console.error("Error placing bid:", error);
      res.status(500).json({ error: "Failed to place bid" });
    }
  });

  // GET /api/auctions/:id/bids - Get all bids for an auction
  app.get("/api/auctions/:id/bids", protectedRoute, async (req: Request, res: Response) => {
    try {
      const bids = await storage.getAuctionBids(req.params.id as string);
      res.json(bids);
    } catch (error) {
      console.error("Error fetching bids:", error);
      res.status(500).json({ error: "Failed to fetch bids" });
    }
  });

  // POST /api/auctions/:id/participants - Add participant
  app.post("/api/auctions/:id/participants", protectedRoute, async (req: Request, res: Response) => {
    try {
      const participant = await storage.addAuctionParticipant({
        auctionId: req.params.id as string,
        supplierId: req.body.supplierId,
        status: req.body.status || "invited",
        invitedAt: new Date(),
      });
      res.status(201).json(participant);
    } catch (error) {
      console.error("Error adding participant:", error);
      res.status(500).json({ error: "Failed to add participant" });
    }
  });

  // PATCH /api/auctions/:id/participants/:participantId - Update participant status
  app.patch("/api/auctions/:id/participants/:participantId", protectedRoute, async (req: Request, res: Response) => {
    try {
      const updated = await storage.updateParticipantStatus(req.params.participantId as string, req.body.status);
      if (!updated) {
        return res.status(404).json({ error: "Participant not found" });
      }
      res.json(updated);
    } catch (error) {
      console.error("Error updating participant:", error);
      res.status(500).json({ error: "Failed to update participant" });
    }
  });

  // ============ RF-126: Deadline Cron Job ============
  const DEADLINE_CHECK_INTERVAL = 60 * 60 * 1000; // 60 minutes
  const DEADLINE_WINDOW = 48 * 60 * 60 * 1000; // 48 hours

  if (!(global as any).__deadlineCronStarted) {
  (global as any).__deadlineCronStarted = true;
  setInterval(async () => {
    try {
      console.log("[RF-126] Running deadline check cron job...");
      const now = new Date();
      const windowEnd = new Date(Date.now() + DEADLINE_WINDOW);

      // Check requests with approaching deadlines
      const upcomingDeadlines = await db.select().from(requests)
        .where(and(
          eq(requests.status, 'published'),
          gt(requests.deadline, now),
          lt(requests.deadline, windowEnd)
        ));

      console.log(`[RF-126] Found ${upcomingDeadlines.length} requests with approaching deadlines`);

      for (const request of upcomingDeadlines) {
        const existingNotifications = await db.select().from(notifications)
          .where(and(
            eq(notifications.type, 'deadline_reminder'),
            sql`${notifications.metadata}->>'requestId' = ${request.id}`
          ));

        if (existingNotifications.length === 0) {
          await storage.createNotification({
            organizationId: request.organizationId,
            userId: request.createdById,
            type: "deadline_reminder",
            title: "Prazo Aproximando",
            message: `A requisição "${request.title}" (${request.code}) tem prazo em menos de 48 horas.`,
            link: `/requests/${request.id}`,
            metadata: { requestId: request.id, code: request.code, deadline: request.deadline },
            read: false,
          });
          console.log(`[RF-126] Sent deadline reminder for request ${request.code}`);
        }
      }

      // Check proposals with validUntil approaching
      const upcomingProposals = await db.select().from(proposals)
        .where(and(
          eq(proposals.status, 'submitted'),
          gt(proposals.validUntil, now),
          lt(proposals.validUntil, windowEnd)
        ));

      console.log(`[RF-126] Found ${upcomingProposals.length} proposals with approaching validUntil`);

      for (const proposal of upcomingProposals) {
        const existingNotifications = await db.select().from(notifications)
          .where(and(
            eq(notifications.type, 'deadline_reminder'),
            sql`${notifications.metadata}->>'proposalId' = ${proposal.id}`
          ));

        if (existingNotifications.length === 0) {
          const parentRequest = await storage.getRequest(proposal.requestId);
          if (parentRequest) {
            await storage.createNotification({
              organizationId: parentRequest.organizationId,
              userId: parentRequest.createdById,
              type: "deadline_reminder",
              title: "Validade de Proposta Aproximando",
              message: `A proposta para "${parentRequest.title}" expira em menos de 48 horas.`,
              link: `/requests/${parentRequest.id}`,
              metadata: { proposalId: proposal.id, requestId: parentRequest.id },
              read: false,
            });
            console.log(`[RF-126] Sent validity reminder for proposal ${proposal.id}`);
          }
        }
      }

      // Check questionnaire assignments with dueDate approaching
      const upcomingAssignments = await db.select().from(supplierQuestionnaireAssignments)
        .where(and(
          eq(supplierQuestionnaireAssignments.status, 'pending'),
          gt(supplierQuestionnaireAssignments.dueDate, now),
          lt(supplierQuestionnaireAssignments.dueDate, windowEnd)
        ));

      console.log(`[RF-126] Found ${upcomingAssignments.length} questionnaire assignments with approaching dueDate`);

      for (const assignment of upcomingAssignments) {
        const existingNotifications = await db.select().from(notifications)
          .where(and(
            eq(notifications.type, 'deadline_reminder'),
            sql`${notifications.metadata}->>'assignmentId' = ${assignment.id}`
          ));

        if (existingNotifications.length === 0) {
          await storage.createNotification({
            organizationId: assignment.organizationId,
            userId: null,
            type: "deadline_reminder",
            title: "Prazo de Questionário Aproximando",
            message: `Um questionário tem prazo de resposta em menos de 48 horas.`,
            link: `/supplier/questionnaires`,
            metadata: { assignmentId: assignment.id, templateId: assignment.templateId },
            read: false,
          });
          console.log(`[RF-126] Sent due date reminder for questionnaire assignment ${assignment.id}`);
        }
      }

      console.log("[RF-126] Deadline check cron job completed.");
    } catch (error) {
      console.error("[RF-126] Error in deadline check cron job:", error);
    }
  }, DEADLINE_CHECK_INTERVAL);
  }

  // ============ REPORTS (RF-127) ============

  app.get("/api/reports/requests", [...protectedRoute, requirePermission('requests:read')], async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      const { status, dateFrom, dateTo } = req.query;
      const conditions = [eq(requests.organizationId, req.organizationId!)];
      if (status && typeof status === 'string') conditions.push(eq(requests.status, status));
      if (dateFrom) conditions.push(gte(requests.createdAt, new Date(dateFrom as string)));
      if (dateTo) conditions.push(lte(requests.createdAt, new Date(dateTo as string)));

      const data = await db.select().from(requests).where(and(...conditions)).orderBy(desc(requests.createdAt));

      if (req.query.format === 'csv') {
        const csvHeader = 'Código,Título,Tipo,Status,Valor Estimado,Moeda,Data Criação,Prazo\n';
        const csvRows = data.map(r =>
          `"${r.code}","${r.title}","${r.type}","${r.status}","${r.estimatedValue || 0}","${r.currency}","${r.createdAt?.toISOString().split('T')[0] || ''}","${r.deadline?.toISOString().split('T')[0] || ''}"`
        ).join('\n');
        res.setHeader('Content-Type', 'text/csv; charset=utf-8');
        res.setHeader('Content-Disposition', `attachment; filename=requisicoes_${new Date().toISOString().split('T')[0]}.csv`);
        return res.send('\uFEFF' + csvHeader + csvRows);
      }
      res.json({ data, total: data.length });
    } catch (error) {
      console.error("Error generating requests report:", error);
      res.status(500).json({ error: "Failed to generate report" });
    }
  });

  app.get("/api/reports/proposals", [...protectedRoute, requirePermission('proposals:read')], async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      const { status, requestId, dateFrom, dateTo } = req.query;
      const orgRequestIds = (await db.select({ id: requests.id }).from(requests).where(eq(requests.organizationId, req.organizationId!))).map(r => r.id);
      
      if (orgRequestIds.length === 0) {
        if (req.query.format === 'csv') {
          res.setHeader('Content-Type', 'text/csv; charset=utf-8');
          return res.send('\uFEFF' + 'Código,Valor Total,Status\n');
        }
        return res.json({ data: [], total: 0 });
      }
      
      const conditions: any[] = [inArray(proposals.requestId, orgRequestIds)];
      if (status && typeof status === 'string') conditions.push(eq(proposals.status, status));
      if (requestId && typeof requestId === 'string') conditions.push(eq(proposals.requestId, requestId));
      if (dateFrom) conditions.push(gte(proposals.createdAt, new Date(dateFrom as string)));
      if (dateTo) conditions.push(lte(proposals.createdAt, new Date(dateTo as string)));

      const data = await db.select().from(proposals).where(and(...conditions)).orderBy(desc(proposals.createdAt));

      if (req.query.format === 'csv') {
        const csvHeader = 'Código,Valor Total,ICMS Total,IPI Total,Status,Cond. Pagamento,Frete,Custo Frete,Moeda,Data Criação,Válida Até\n';
        const csvRows = data.map(p =>
          `"${p.code}","${p.totalAmount}","${p.totalIcms || 0}","${p.totalIpi || 0}","${p.status}","${p.paymentTerms || ''}","${p.freightType || ''}","${p.freightCost || 0}","${p.currency}","${p.createdAt?.toISOString().split('T')[0] || ''}","${p.validUntil?.toISOString().split('T')[0] || ''}"`
        ).join('\n');
        res.setHeader('Content-Type', 'text/csv; charset=utf-8');
        res.setHeader('Content-Disposition', `attachment; filename=propostas_${new Date().toISOString().split('T')[0]}.csv`);
        return res.send('\uFEFF' + csvHeader + csvRows);
      }
      res.json({ data, total: data.length });
    } catch (error) {
      console.error("Error generating proposals report:", error);
      res.status(500).json({ error: "Failed to generate report" });
    }
  });

  app.get("/api/reports/budgets", [...protectedRoute, requirePermission('reports:view')], async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      const { year } = req.query;
      const conditions = [eq(budgets.organizationId, req.organizationId!)];
      if (year) conditions.push(eq(budgets.year, parseInt(year as string)));

      const data = await db.select().from(budgets).where(and(...conditions)).orderBy(desc(budgets.year));

      if (req.query.format === 'csv') {
        const csvHeader = 'Ano,Mês,Departamento,Total,Comprometido,Gasto,Moeda,Notas\n';
        const csvRows = data.map(b =>
          `"${b.year}","${b.month || 'Anual'}","${b.department || ''}","${b.totalAmount}","${b.committedAmount}","${b.spentAmount}","${b.currency}","${b.notes || ''}"`
        ).join('\n');
        res.setHeader('Content-Type', 'text/csv; charset=utf-8');
        res.setHeader('Content-Disposition', `attachment; filename=orcamentos_${new Date().toISOString().split('T')[0]}.csv`);
        return res.send('\uFEFF' + csvHeader + csvRows);
      }
      res.json({ data, total: data.length });
    } catch (error) {
      console.error("Error generating budgets report:", error);
      res.status(500).json({ error: "Failed to generate report" });
    }
  });

  app.get("/api/reports/orders", [...protectedRoute, requirePermission('requests:read')], async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      const { status, dateFrom, dateTo } = req.query;
      const conditions = [eq(orders.organizationId, req.organizationId!)];
      if (status && typeof status === 'string') conditions.push(eq(orders.status, status));
      if (dateFrom) conditions.push(gte(orders.createdAt, new Date(dateFrom as string)));
      if (dateTo) conditions.push(lte(orders.createdAt, new Date(dateTo as string)));

      const data = await db.select().from(orders).where(and(...conditions)).orderBy(desc(orders.createdAt));

      if (req.query.format === 'csv') {
        const csvHeader = 'Código,Status,Valor Total,Status Pagamento,Cond. Pagamento,Data Entrega,Data Criação\n';
        const csvRows = data.map(o =>
          `"${o.code}","${o.status}","${o.totalAmount}","${o.paymentStatus || ''}","${o.paymentTerms || ''}","${o.deliveryDate?.toISOString().split('T')[0] || ''}","${o.createdAt?.toISOString().split('T')[0] || ''}"`
        ).join('\n');
        res.setHeader('Content-Type', 'text/csv; charset=utf-8');
        res.setHeader('Content-Disposition', `attachment; filename=pedidos_${new Date().toISOString().split('T')[0]}.csv`);
        return res.send('\uFEFF' + csvHeader + csvRows);
      }
      res.json({ data, total: data.length });
    } catch (error) {
      console.error("Error generating orders report:", error);
      res.status(500).json({ error: "Failed to generate report" });
    }
  });

  app.get("/api/reports/suppliers", [...protectedRoute, requirePermission('companies:read')], async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      const data = await db.select().from(companies).where(and(
        eq(companies.organizationId, req.organizationId!),
        eq(companies.type, 'supplier')
      )).orderBy(companies.name);

      if (req.query.format === 'csv') {
        const csvHeader = 'Nome,CNPJ,Categoria,UF,Regime Fiscal,Email,Telefone,Rating,Status\n';
        const csvRows = data.map(c =>
          `"${c.name}","${c.cnpj || ''}","${c.category || ''}","${c.stateCode || ''}","${c.fiscalRegime || ''}","${c.email || ''}","${c.phone || ''}","${c.rating || ''}","${c.status}"`
        ).join('\n');
        res.setHeader('Content-Type', 'text/csv; charset=utf-8');
        res.setHeader('Content-Disposition', `attachment; filename=fornecedores_${new Date().toISOString().split('T')[0]}.csv`);
        return res.send('\uFEFF' + csvHeader + csvRows);
      }
      res.json({ data, total: data.length });
    } catch (error) {
      console.error("Error generating suppliers report:", error);
      res.status(500).json({ error: "Failed to generate report" });
    }
  });

  // ============ ONBOARDING PROGRESS ============
  app.get("/api/onboarding/progress", protectedRoute, async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      const progress = await storage.getOnboardingProgress(req.appUser!.id);
      if (!progress) {
        return res.json({
          userId: req.appUser!.id,
          organizationId: req.organizationId!,
          tourCompleted: false,
          tourDismissed: false,
          tourCurrentStep: 0,
          checklistItems: {},
        });
      }
      res.json(progress);
    } catch (error) {
      console.error("Error fetching onboarding progress:", error);
      res.status(500).json({ error: "Failed to fetch onboarding progress" });
    }
  });

  app.put("/api/onboarding/progress", protectedRoute, async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      const progress = await storage.upsertOnboardingProgress(req.appUser!.id, req.organizationId!, {
        ...req.body,
        role: req.appUser!.role,
      });
      res.json(progress);
    } catch (error) {
      console.error("Error updating onboarding progress:", error);
      res.status(500).json({ error: "Failed to update onboarding progress" });
    }
  });

  // ============ HELP TOPICS (Public for authenticated users) ============
  app.get("/api/help/topics", protectedRoute, async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      const { type, category, role } = req.query;
      const filters: any = { isActive: true, organizationId: req.organizationId! };
      if (type && typeof type === 'string') filters.type = type;
      if (category && typeof category === 'string') filters.category = category;
      if (role && typeof role === 'string') filters.role = role;
      const topics = await storage.listHelpTopics(filters);
      res.json(topics);
    } catch (error) {
      console.error("Error fetching help topics:", error);
      res.status(500).json({ error: "Failed to fetch help topics" });
    }
  });

  app.get("/api/help/topics/slug/:slug", protectedRoute, async (req: Request, res: Response) => {
    try {
      const topic = await storage.getHelpTopicBySlug(req.params.slug as string);
      if (!topic) {
        return res.status(404).json({ error: "Help topic not found" });
      }
      if (topic.organizationId && topic.organizationId !== req.organizationId) {
        return res.status(404).json({ error: "Help topic not found" });
      }
      res.json(topic);
    } catch (error) {
      console.error("Error fetching help topic by slug:", error);
      res.status(500).json({ error: "Failed to fetch help topic" });
    }
  });

  app.get("/api/help/topics/:id", protectedRoute, async (req: Request, res: Response) => {
    try {
      const topic = await storage.getHelpTopic(req.params.id as string);
      if (!topic) {
        return res.status(404).json({ error: "Help topic not found" });
      }
      if (topic.organizationId && topic.organizationId !== req.organizationId) {
        return res.status(404).json({ error: "Help topic not found" });
      }
      res.json(topic);
    } catch (error) {
      console.error("Error fetching help topic:", error);
      res.status(500).json({ error: "Failed to fetch help topic" });
    }
  });

  // ============ HELP TOPICS ADMIN CRUD ============
  app.post("/api/help/topics", [...protectedRoute, requirePermission('admin:access')], async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      const topic = await storage.createHelpTopic({
        ...req.body,
        organizationId: req.organizationId!,
        createdBy: req.appUser!.id,
      });
      res.status(201).json(topic);
    } catch (error) {
      console.error("Error creating help topic:", error);
      res.status(500).json({ error: "Failed to create help topic" });
    }
  });

  app.put("/api/help/topics/:id", [...protectedRoute, requirePermission('admin:access')], async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      const existing = await storage.getHelpTopic(req.params.id as string);
      if (!existing) {
        return res.status(404).json({ error: "Help topic not found" });
      }
      if (existing.organizationId && existing.organizationId !== req.organizationId) {
        return res.status(403).json({ error: "Access denied" });
      }
      const topic = await storage.updateHelpTopic(req.params.id as string, {
        ...req.body,
        updatedBy: req.appUser!.id,
      });
      if (!topic) {
        return res.status(404).json({ error: "Help topic not found" });
      }
      res.json(topic);
    } catch (error) {
      console.error("Error updating help topic:", error);
      res.status(500).json({ error: "Failed to update help topic" });
    }
  });

  app.delete("/api/help/topics/:id", [...protectedRoute, requirePermission('admin:access')], async (req: Request, res: Response) => {
    try {
      const existing = await storage.getHelpTopic(req.params.id as string);
      if (!existing) {
        return res.status(404).json({ error: "Help topic not found" });
      }
      if (existing.organizationId && existing.organizationId !== req.organizationId) {
        return res.status(403).json({ error: "Access denied" });
      }
      const topic = await storage.deleteHelpTopic(req.params.id as string);
      if (!topic) {
        return res.status(404).json({ error: "Help topic not found" });
      }
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting help topic:", error);
      res.status(500).json({ error: "Failed to delete help topic" });
    }
  });

  // ============ HELP FEEDBACK ============
  app.get("/api/help/topics/:topicId/feedback", protectedRoute, async (req: Request, res: Response) => {
    try {
      const feedback = await storage.getHelpFeedback(req.params.topicId as string);
      res.json(feedback);
    } catch (error) {
      console.error("Error fetching help feedback:", error);
      res.status(500).json({ error: "Failed to fetch help feedback" });
    }
  });

  app.post("/api/help/topics/:topicId/feedback", protectedRoute, async (req: Request, res: Response) => {
    try {
      if (!requireOrgContext(req, res)) return;
      if (!requireAppUser(req, res)) return;
      const feedback = await storage.createHelpFeedback({
        ...req.body,
        topicId: req.params.topicId as string,
        userId: req.appUser!.id,
      });
      res.status(201).json(feedback);
    } catch (error) {
      console.error("Error submitting help feedback:", error);
      res.status(500).json({ error: "Failed to submit help feedback" });
    }
  });

  return httpServer;
}
