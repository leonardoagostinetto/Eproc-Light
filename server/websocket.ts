import { WebSocketServer, WebSocket } from "ws";
import type { Server } from "http";
import type { Notification } from "@shared/schema";

interface AuthenticatedClient {
  ws: WebSocket;
  organizationId: string;
  userId: string;
}

class NotificationWebSocketServer {
  private wss: WebSocketServer | null = null;
  private clients: Map<string, AuthenticatedClient[]> = new Map();

  setup(server: Server) {
    this.wss = new WebSocketServer({ server, path: "/ws/notifications" });

    this.wss.on("connection", (ws, req) => {
      const url = new URL(req.url || "", `http://${req.headers.host}`);
      const organizationId = url.searchParams.get("organizationId");
      const userId = url.searchParams.get("userId");

      if (!organizationId || !userId) {
        ws.close(4001, "Missing organizationId or userId");
        return;
      }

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
}

export const wsServer = new NotificationWebSocketServer();
