import type { Request, Response, NextFunction } from "express";
import { db } from "./db";
import { idempotencyKeys } from "@shared/schema";
import { eq, and, gt } from "drizzle-orm";

const IDEMPOTENCY_TTL_HOURS = 24;

export function idempotencyMiddleware(req: Request, res: Response, next: NextFunction) {
  const idempotencyKey = req.headers["x-idempotency-key"] as string | undefined;

  if (!idempotencyKey) {
    return next();
  }

  const userId = (req as any).appUser?.id || (req as any).userId || "anonymous";
  const endpoint = req.originalUrl.split("?")[0];
  const method = req.method;

  (async () => {
    try {
      const existing = await db
        .select()
        .from(idempotencyKeys)
        .where(
          and(
            eq(idempotencyKeys.key, idempotencyKey),
            eq(idempotencyKeys.userId, userId),
            eq(idempotencyKeys.endpoint, endpoint),
            eq(idempotencyKeys.method, method),
            gt(idempotencyKeys.expiresAt, new Date())
          )
        )
        .limit(1);

      if (existing.length > 0 && existing[0].statusCode && existing[0].responseBody) {
        res.setHeader("X-Idempotency-Replayed", "true");
        return res.status(existing[0].statusCode).json(existing[0].responseBody);
      }

      if (existing.length > 0 && !existing[0].statusCode) {
        return res.status(409).json({
          error: "Requisição com esta chave de idempotência está sendo processada",
          code: "IDEMPOTENCY_IN_PROGRESS",
        });
      }

      const expiresAt = new Date();
      expiresAt.setHours(expiresAt.getHours() + IDEMPOTENCY_TTL_HOURS);

      const [record] = await db
        .insert(idempotencyKeys)
        .values({
          key: idempotencyKey,
          userId,
          endpoint,
          method,
          expiresAt,
        })
        .returning();

      const originalJson = res.json.bind(res);
      res.json = function (body: any) {
        db.update(idempotencyKeys)
          .set({
            statusCode: res.statusCode,
            responseBody: body,
          })
          .where(eq(idempotencyKeys.id, record.id))
          .execute()
          .catch((err) => console.error("Idempotency save error:", err));

        return originalJson(body);
      };

      next();
    } catch (error) {
      console.error("Idempotency middleware error:", error);
      next();
    }
  })();
}
