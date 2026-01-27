import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { CheckCircle, XCircle, Clock, UserCircle, ArrowRight, FileText, Send, Eye } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

interface AuditLog {
  id: string;
  action: string;
  entityType: string;
  entityId: string;
  userId: string | null;
  description: string | null;
  oldData: any;
  newData: any;
  createdAt: string;
  ipAddress: string | null;
}

interface ApprovalTimelineProps {
  entityType: string;
  entityId: string;
}

const actionConfig: Record<string, { icon: any; color: string; label: string }> = {
  create: { icon: FileText, color: "bg-blue-500", label: "Criado" },
  update: { icon: ArrowRight, color: "bg-yellow-500", label: "Atualizado" },
  publish: { icon: Send, color: "bg-purple-500", label: "Publicado" },
  submit: { icon: Send, color: "bg-indigo-500", label: "Enviado" },
  approve: { icon: CheckCircle, color: "bg-green-500", label: "Aprovado" },
  reject: { icon: XCircle, color: "bg-red-500", label: "Rejeitado" },
  delegate: { icon: UserCircle, color: "bg-orange-500", label: "Delegado" },
  view: { icon: Eye, color: "bg-gray-400", label: "Visualizado" },
};

export function ApprovalTimeline({ entityType, entityId }: ApprovalTimelineProps) {
  const { data: logs, isLoading } = useQuery<AuditLog[]>({
    queryKey: ["/api/audit/entity", entityType, entityId],
    queryFn: async () => {
      const res = await fetch(`/api/audit/entity/${entityType}/${entityId}`, {
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to fetch timeline");
      return res.json();
    },
  });

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Linha do Tempo</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex gap-4">
                <Skeleton className="w-10 h-10 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-1/3" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!logs || logs.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Linha do Tempo</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-2 text-muted-foreground">
            <Clock className="w-4 h-4" />
            <span>Nenhum evento registrado</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card data-testid="approval-timeline">
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2">
          <Clock className="w-5 h-5 text-[#003467]" />
          Linha do Tempo
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="relative">
          <div className="absolute left-5 top-0 bottom-0 w-0.5 bg-gray-200" />
          
          <div className="space-y-6">
            {logs.map((log, index) => {
              const config = actionConfig[log.action] || { 
                icon: Clock, 
                color: "bg-gray-500", 
                label: log.action 
              };
              const Icon = config.icon;

              return (
                <div key={log.id} className="relative flex gap-4" data-testid={`timeline-item-${index}`}>
                  <div className={`relative z-10 flex items-center justify-center w-10 h-10 rounded-full ${config.color} text-white shadow-md`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  
                  <div className="flex-1 pb-4">
                    <div className="flex items-center gap-2 flex-wrap">
                      <Badge variant="outline" className="text-xs">
                        {config.label}
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        {format(new Date(log.createdAt), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR })}
                      </span>
                    </div>
                    
                    {log.description && (
                      <p className="mt-1 text-sm text-gray-700">{log.description}</p>
                    )}
                    
                    {log.ipAddress && (
                      <p className="mt-1 text-xs text-muted-foreground">
                        IP: {log.ipAddress}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
