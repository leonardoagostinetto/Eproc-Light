import { storage } from "../storage";
import type { InsertAuditLog, AuditLog } from "@shared/schema";
import type { Request } from "express";

export type AuditAction = 
  | "create"
  | "update" 
  | "delete"
  | "view"
  | "login"
  | "logout"
  | "publish"
  | "submit"
  | "approve"
  | "reject"
  | "delegate"
  | "evaluate"
  | "export"
  | "import";

export type AuditEntityType =
  | "request"
  | "proposal"
  | "user"
  | "company"
  | "organization"
  | "approval_workflow"
  | "approval_instance"
  | "questionnaire"
  | "document"
  | "evaluation"
  | "chat_message"
  | "cost_center"
  | "notification";

interface AuditContext {
  userId?: string;
  organizationId: string;
  ipAddress?: string;
  userAgent?: string;
}

function getClientInfo(req: Request): { ipAddress: string; userAgent: string } {
  const ipAddress = (req.headers["x-forwarded-for"] as string)?.split(",")[0]?.trim() || 
                    req.socket.remoteAddress || 
                    "unknown";
  const userAgent = req.headers["user-agent"] || "unknown";
  return { ipAddress, userAgent };
}

export class AuditService {
  async log(
    action: AuditAction,
    entityType: AuditEntityType,
    entityId: string | null,
    context: AuditContext,
    options?: {
      oldData?: any;
      newData?: any;
      description?: string;
    }
  ): Promise<AuditLog> {
    const data: InsertAuditLog = {
      action,
      entityType,
      entityId: entityId || undefined,
      organizationId: context.organizationId,
      userId: context.userId,
      ipAddress: context.ipAddress,
      userAgent: context.userAgent,
      oldData: options?.oldData,
      newData: options?.newData,
      description: options?.description,
    };

    return storage.createAuditLog(data);
  }

  async logFromRequest(
    req: Request,
    action: AuditAction,
    entityType: AuditEntityType,
    entityId: string | null,
    options?: {
      oldData?: any;
      newData?: any;
      description?: string;
    }
  ): Promise<AuditLog | null> {
    const user = req.user as any;
    if (!user?.claims?.sub) {
      return null;
    }

    const { ipAddress, userAgent } = getClientInfo(req);

    const organizationId = (req as any).organizationId || user.claims.organizationId;
    if (!organizationId) {
      console.warn("AuditService: No organizationId found for audit log");
      return null;
    }

    return this.log(action, entityType, entityId, {
      userId: user.claims.sub,
      organizationId,
      ipAddress,
      userAgent,
    }, options);
  }

  async getByEntity(entityType: AuditEntityType, entityId: string): Promise<AuditLog[]> {
    return storage.getAuditLogsByEntity(entityType, entityId);
  }

  async getByUser(userId: string): Promise<AuditLog[]> {
    return storage.getAuditLogsByUser(userId);
  }

  async getByOrganization(organizationId: string, filters?: {
    entityType?: string;
    entityId?: string;
    userId?: string;
    action?: string;
    startDate?: Date;
    endDate?: Date;
    limit?: number;
    offset?: number;
  }): Promise<AuditLog[]> {
    return storage.getAuditLogs(organizationId, filters);
  }

  async getCount(organizationId: string, filters?: {
    entityType?: string;
    entityId?: string;
    userId?: string;
    action?: string;
    startDate?: Date;
    endDate?: Date;
  }): Promise<number> {
    return storage.getAuditLogsCount(organizationId, filters);
  }

  async getApprovalTimeline(requestId: string): Promise<AuditLog[]> {
    return storage.getAuditLogsByEntity("request", requestId);
  }

  formatForExport(logs: AuditLog[]): any[] {
    return logs.map(log => ({
      id: log.id,
      data: log.createdAt,
      acao: log.action,
      tipo_entidade: log.entityType,
      entidade_id: log.entityId,
      usuario_id: log.userId,
      descricao: log.description,
      ip: log.ipAddress,
    }));
  }

  generateCSV(logs: AuditLog[]): string {
    const formatted = this.formatForExport(logs);
    if (formatted.length === 0) {
      return "id,data,acao,tipo_entidade,entidade_id,usuario_id,descricao,ip\n";
    }

    const headers = Object.keys(formatted[0]).join(",");
    const rows = formatted.map(row => 
      Object.values(row).map(val => {
        if (val === null || val === undefined) return "";
        const str = String(val);
        if (str.includes(",") || str.includes('"') || str.includes("\n")) {
          return `"${str.replace(/"/g, '""')}"`;
        }
        return str;
      }).join(",")
    );

    return [headers, ...rows].join("\n");
  }
}

export const auditService = new AuditService();
