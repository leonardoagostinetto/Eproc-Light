import { useState, useEffect, useCallback } from "react";
import { Bell, Check, FileText, AlertTriangle, Info, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { ScrollArea } from "@/components/ui/scroll-area";
import { notificationsApi, type NotificationData } from "@/lib/api";
import { useNotificationWebSocket } from "@/hooks/useWebSocket";
import { useAuth } from "@/hooks/use-auth";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";

interface AppUser {
  id: string;
  organizationId: string;
  name: string;
  email: string;
  role: string;
}

export function NotificationBell() {
  const { isAuthenticated } = useAuth();
  const [notifications, setNotifications] = useState<NotificationData[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isOpen, setIsOpen] = useState(false);

  const { data: appUser } = useQuery<{ user: AppUser }>({
    queryKey: ["/api/me"],
    queryFn: async () => {
      const res = await fetch("/api/me", { credentials: "include" });
      if (!res.ok) throw new Error("Not authenticated");
      return res.json();
    },
    enabled: isAuthenticated,
    retry: false,
  });

  const fetchNotifications = useCallback(async () => {
    if (!isAuthenticated || !appUser?.user) return;
    try {
      const [notifs, countData] = await Promise.all([
        notificationsApi.list(),
        notificationsApi.getCount(),
      ]);
      setNotifications(notifs);
      setUnreadCount(countData.count);
    } catch (error) {
      console.error("Error fetching notifications:", error);
    }
  }, [isAuthenticated, appUser]);

  const handleNewNotification = useCallback((notification: NotificationData) => {
    setNotifications((prev) => [notification, ...prev.slice(0, 49)]);
    setUnreadCount((prev) => prev + 1);
  }, []);

  useNotificationWebSocket({
    enabled: isAuthenticated && !!appUser?.user,
    onNotification: handleNewNotification,
  });

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  const handleMarkRead = async (id: string) => {
    try {
      await notificationsApi.markRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, read: true } : n))
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch (error) {
      console.error("Error marking notification as read:", error);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await notificationsApi.markAllRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
      setUnreadCount(0);
    } catch (error) {
      console.error("Error marking all notifications as read:", error);
    }
  };

  const getIcon = (type: string) => {
    switch (type) {
      case "proposal_received":
        return <FileText className="h-4 w-4" />;
      case "deadline_reminder":
        return <AlertTriangle className="h-4 w-4" />;
      case "proposal_status":
        return <CheckCircle2 className="h-4 w-4" />;
      default:
        return <Info className="h-4 w-4" />;
    }
  };

  const getIconStyle = (type: string) => {
    switch (type) {
      case "proposal_received":
        return "bg-blue-100 text-blue-600";
      case "deadline_reminder":
        return "bg-amber-100 text-amber-600";
      case "proposal_status":
        return "bg-emerald-100 text-emerald-600";
      default:
        return "bg-gray-100 text-gray-600";
    }
  };

  const formatTime = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return "agora";
    if (diffMins < 60) return `há ${diffMins} min`;
    if (diffHours < 24) return `há ${diffHours}h`;
    if (diffDays === 1) return "ontem";
    return `há ${diffDays} dias`;
  };

  if (!isAuthenticated) {
    return null;
  }

  return (
    <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="relative text-muted-foreground hover:text-primary hover:bg-primary/5 rounded-full"
          data-testid="notification-bell"
          aria-label={unreadCount > 0 ? `Notificações, ${unreadCount} não lidas` : "Notificações"}
        >
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 h-5 w-5 flex items-center justify-center rounded-full bg-destructive text-destructive-foreground text-xs font-medium">
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-80" align="end" forceMount>
        <DropdownMenuLabel className="flex items-center justify-between">
          <span>Notificações</span>
          {unreadCount > 0 && (
            <Button
              variant="ghost"
              size="sm"
              className="h-auto p-0 text-xs text-muted-foreground hover:text-primary"
              onClick={handleMarkAllRead}
              data-testid="mark-all-read"
            >
              <Check className="mr-1 h-3 w-3" />
              Marcar todas
            </Button>
          )}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <ScrollArea className="h-80">
          {notifications.length === 0 ? (
            <div className="p-4 text-center text-sm text-muted-foreground">
              Nenhuma notificação
            </div>
          ) : (
            <div className="flex flex-col">
              {notifications.slice(0, 10).map((notif) => (
                <div
                  key={notif.id}
                  className={`flex items-start gap-3 p-3 hover:bg-muted/50 cursor-pointer transition-colors ${
                    !notif.read ? "bg-primary/5" : ""
                  }`}
                  onClick={() => !notif.read && handleMarkRead(notif.id)}
                  data-testid={`notification-item-${notif.id}`}
                >
                  <div
                    className={`p-2 rounded-full flex-shrink-0 ${getIconStyle(
                      notif.type
                    )}`}
                  >
                    {getIcon(notif.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <h4
                        className={`text-sm font-medium truncate ${
                          !notif.read
                            ? "text-foreground"
                            : "text-muted-foreground"
                        }`}
                      >
                        {notif.title}
                      </h4>
                      <span className="text-xs text-muted-foreground flex-shrink-0">
                        {formatTime(notif.createdAt)}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground line-clamp-2">
                      {notif.message}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
        <DropdownMenuSeparator />
        <div className="p-2">
          <Link href="/notifications">
            <Button
              variant="ghost"
              size="sm"
              className="w-full"
              onClick={() => setIsOpen(false)}
              data-testid="view-all-notifications"
            >
              Ver todas as notificações
            </Button>
          </Link>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
