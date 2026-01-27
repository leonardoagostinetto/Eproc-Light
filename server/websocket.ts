import { WebSocketServer, WebSocket } from "ws";
import type { Server } from "http";
import type { Notification } from "@shared/schema";
import { parse as parseCookie } from "cookie";
import { db } from "./db";
import { sessions, users } from "@shared/schema";
import { eq } from "drizzle-orm";

interface AuthenticatedClient {
  ws: WebSocket;
  organizationId: string;
  userId: string;
}

async function validateSession(sessionId: string): Promise<{ userId: string; organizationId: string } | null> {
  try {
    const [session] = await db.select().from(sessions).where(eq(sessions.sid, sessionId));
    if (!session || !session.sess) return null;
    
    const sessionData = session.sess as any;
    const passport = sessionData.passport;
    if (!passport?.user?.claims?.email) return null;
    
    const email = passport.user.claims.email;
    const [appUser] = await db.select().from(users).where(eq(users.email, email));
    if (!appUser) return null;
    
    return { userId: appUser.id, organizationId: appUser.organizationId };
  } catch (error) {
    console.error("Error validating WebSocket session:", error);
    return null;
  }
}

function extractSessionId(cookies: string | undefined): string | null {
  if (!cookies) return null;
  const parsed = parseCookie(cookies);
  const sessionCookie = parsed["connect.sid"];
  if (!sessionCookie) return null;
  
  const match = sessionCookie.match(/^s:(.+)\./);
  return match ? match[1] : null;
}

class NotificationWebSocketServer {
  private wss: WebSocketServer | null = null;
  private clients: Map<string, AuthenticatedClient[]> = new Map();

  setup(server: Server) {
    this.wss = new WebSocketServer({ server, path: "/ws/notifications" });

    this.wss.on("connection", async (ws, req) => {
      const sessionId = extractSessionId(req.headers.cookie);
      if (!sessionId) {
        ws.close(4001, "No session cookie");
        return;
      }

      const authInfo = await validateSession(sessionId);
      if (!authInfo) {
        ws.close(4003, "Invalid or expired session");
        return;
      }

      const { organizationId, userId } = authInfo;
      const client: AuthenticatedClient = { ws, organizationId, userId };
      
      if (!this.clients.has(organizationId)) {
        this.clients.set(organizationId, []);
      }
      this.clients.get(organizationId)!.push(client);

      console.log(`WebSocket client connected: org=${organizationId}, user=${userId}`);

      ws.on("close", () => {
        const orgClients = this.clients.get(organizationId);
        if (orgClients) {
          const index = orgClients.indexOf(client);
          if (index > -1) {
            orgClients.splice(index, 1);
          }
          if (orgClients.length === 0) {
            this.clients.delete(organizationId);
          }
        }
        console.log(`WebSocket client disconnected: org=${organizationId}, user=${userId}`);
      });

      ws.on("error", (error) => {
        console.error("WebSocket error:", error);
      });

      ws.send(JSON.stringify({ type: "connected", message: "Conectado ao servidor de notificações" }));
    });

    console.log("WebSocket server initialized on /ws/notifications");
  }

  broadcast(notification: Notification) {
    const orgClients = this.clients.get(notification.organizationId);
    if (!orgClients || orgClients.length === 0) return;

    const message = JSON.stringify({
      type: "notification",
      data: notification,
    });

    for (const client of orgClients) {
      if (notification.userId === null || notification.userId === client.userId) {
        if (client.ws.readyState === WebSocket.OPEN) {
          client.ws.send(message);
        }
      }
    }
  }

  sendToUser(organizationId: string, userId: string, data: any) {
    const orgClients = this.clients.get(organizationId);
    if (!orgClients) return;

    const message = JSON.stringify(data);

    for (const client of orgClients) {
      if (client.userId === userId && client.ws.readyState === WebSocket.OPEN) {
        client.ws.send(message);
      }
    }
  }

  broadcastToOrg(organizationId: string, data: any) {
    const orgClients = this.clients.get(organizationId);
    if (!orgClients) return;

    const message = JSON.stringify(data);

    for (const client of orgClients) {
      if (client.ws.readyState === WebSocket.OPEN) {
        client.ws.send(message);
      }
    }
  }

  broadcastChatMessage(
    channelId: number,
    organizationId: string,
    chatMessage: any,
    participantUserIds: string[],
    excludeUserId?: string
  ) {
    const orgClients = this.clients.get(organizationId);
    if (!orgClients || orgClients.length === 0) return;

    const message = JSON.stringify({
      type: "chat_message",
      data: {
        channelId,
        message: chatMessage,
      },
    });

    for (const client of orgClients) {
      if (excludeUserId && client.userId === excludeUserId) {
        continue;
      }
      if (participantUserIds.includes(client.userId)) {
        if (client.ws.readyState === WebSocket.OPEN) {
          client.ws.send(message);
        }
      }
    }
  }

  broadcastNotification(notification: Notification, excludeUserId?: string) {
    const orgClients = this.clients.get(notification.organizationId);
    if (!orgClients || orgClients.length === 0) return;

    const message = JSON.stringify({
      type: "notification",
      data: notification,
    });

    for (const client of orgClients) {
      if (excludeUserId && client.userId === excludeUserId) {
        continue;
      }
      if (notification.userId === null || notification.userId === client.userId) {
        if (client.ws.readyState === WebSocket.OPEN) {
          client.ws.send(message);
        }
      }
    }
  }
}

export const wsServer = new NotificationWebSocketServer();
