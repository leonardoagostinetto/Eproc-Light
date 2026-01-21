import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  Bell, 
  Check, 
  AlertTriangle, 
  Info, 
  CheckCircle2,
  FileText,
  Settings,
  Loader2
} from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { notificationsApi, type NotificationData } from "@/lib/api";
import { Link } from "wouter";

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<NotificationData[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("all");

  const fetchNotifications = useCallback(async () => {
    try {
      setLoading(true);
      const data = await notificationsApi.list();
      setNotifications(data);
    } catch (error) {
      console.error("Error fetching notifications:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  const handleMarkRead = async (id: string) => {
    try {
      await notificationsApi.markRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, read: true } : n))
      );
    } catch (error) {
      console.error("Error marking notification as read:", error);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await notificationsApi.markAllRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    } catch (error) {
      console.error("Error marking all notifications as read:", error);
    }
  };

  const filteredNotifications = notifications.filter((n) => {
    if (activeTab === "unread") return !n.read;
    if (activeTab === "urgent") return n.type === "deadline_reminder" || n.type === "proposal_received";
    return true;
  });

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-heading font-bold text-foreground" data-testid="notifications-title">
            Notificações
          </h1>
          <p className="text-muted-foreground">
            Mantenha-se atualizado com atividades importantes.
            {unreadCount > 0 && (
              <span className="ml-2 text-primary font-medium">
                ({unreadCount} não lida{unreadCount !== 1 ? "s" : ""})
              </span>
            )}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {unreadCount > 0 && (
            <Button
              variant="ghost"
              size="sm"
              className="text-muted-foreground"
              onClick={handleMarkAllRead}
              data-testid="mark-all-read-btn"
            >
              <Check className="mr-2 h-4 w-4" /> Marcar todas como lidas
            </Button>
          )}
          <Button variant="ghost" size="icon">
            <Settings className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <Tabs defaultValue="all" value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="mb-4">
          <TabsTrigger value="all">Todas</TabsTrigger>
          <TabsTrigger value="unread">Não Lidas</TabsTrigger>
          <TabsTrigger value="urgent">Urgentes</TabsTrigger>
        </TabsList>
        
        <TabsContent value={activeTab}>
          <Card className="border-none shadow-sm">
            <CardContent className="p-0">
              {loading ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                </div>
              ) : filteredNotifications.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <Bell className="h-12 w-12 text-muted-foreground/30 mb-4" />
                  <h3 className="text-lg font-medium text-muted-foreground">
                    Nenhuma notificação
                  </h3>
                  <p className="text-sm text-muted-foreground/70">
                    {activeTab === "unread"
                      ? "Você está em dia com todas as notificações!"
                      : "Novas notificações aparecerão aqui."}
                  </p>
                </div>
              ) : (
                <ScrollArea className="h-[600px] w-full rounded-md border p-0">
                  <div className="flex flex-col">
                    {filteredNotifications.map((notif) => (
                      <div 
                        key={notif.id} 
                        className={`flex items-start gap-4 p-4 border-b last:border-0 hover:bg-muted/30 transition-colors cursor-pointer ${!notif.read ? 'bg-primary/5' : ''}`}
                        onClick={() => !notif.read && handleMarkRead(notif.id)}
                        data-testid={`notification-row-${notif.id}`}
                      >
                        <div className={`p-2 rounded-full flex-shrink-0 ${getIconStyle(notif.type)}`}>
                          {getIcon(notif.type)}
                        </div>
                        <div className="flex-1 space-y-1">
                          <div className="flex items-center justify-between">
                            <h4 className={`text-sm font-semibold ${!notif.read ? 'text-foreground' : 'text-muted-foreground'}`}>
                              {notif.title}
                            </h4>
                            <span className="text-xs text-muted-foreground">
                              {formatTime(notif.createdAt)}
                            </span>
                          </div>
                          <p className={`text-sm ${!notif.read ? 'text-foreground/90' : 'text-muted-foreground'}`}>
                            {notif.message}
                          </p>
                          {notif.link && (
                            <Link href={notif.link}>
                              <Button variant="link" size="sm" className="h-auto p-0 text-xs">
                                Ver detalhes
                              </Button>
                            </Link>
                          )}
                        </div>
                        <div className="flex flex-col gap-1">
                          {!notif.read && (
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-6 w-6 text-muted-foreground hover:text-foreground"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleMarkRead(notif.id);
                              }}
                            >
                              <Check className="h-3 w-3" />
                            </Button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function formatTime(dateStr: string) {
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
  if (diffDays < 7) return `há ${diffDays} dias`;
  return date.toLocaleDateString("pt-BR");
}

function getIcon(type: string) {
  switch (type) {
    case 'proposal_received': return <FileText className="h-4 w-4" />;
    case 'deadline_reminder': return <AlertTriangle className="h-4 w-4" />;
    case 'proposal_status': return <CheckCircle2 className="h-4 w-4" />;
    case 'rfp_published': return <FileText className="h-4 w-4" />;
    default: return <Info className="h-4 w-4" />;
  }
}

function getIconStyle(type: string) {
  switch (type) {
    case 'proposal_received': return 'bg-blue-100 text-blue-600';
    case 'deadline_reminder': return 'bg-amber-100 text-amber-600';
    case 'proposal_status': return 'bg-emerald-100 text-emerald-600';
    case 'rfp_published': return 'bg-purple-100 text-purple-600';
    default: return 'bg-gray-100 text-gray-600';
  }
}
