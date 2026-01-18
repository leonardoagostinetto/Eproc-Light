import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  Bell, 
  Check, 
  Trash2, 
  FileText, 
  AlertTriangle, 
  Info, 
  CheckCircle2,
  Settings
} from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const notifications = [
  { id: 1, type: "urgent", title: "Aprovação Necessária", message: "A Requisição de Compra #REQ-2026-003 requer sua aprovação.", time: "há 10 min", read: false },
  { id: 2, type: "info", title: "Proposta Recebida", message: "TechCorp Inc. enviou uma proposta para 'Migração Nuvem'.", time: "há 1 hora", read: false },
  { id: 3, type: "success", title: "RFP Publicada", message: "RFP-2026-002 foi publicada com sucesso para 5 fornecedores.", time: "há 3 horas", read: true },
  { id: 4, type: "warning", title: "Alerta de Orçamento", message: "Orçamento do departamento Hardware TI está em 85% de utilização.", time: "Ontem", read: true },
  { id: 5, type: "info", title: "Novo Fornecedor", message: "SecureOne Systems completou o onboarding.", time: "Ontem", read: true },
  { id: 6, type: "urgent", title: "Contrato Expirando", message: "Contrato de serviço com OfficeDepot expira em 30 dias.", time: "há 2 dias", read: true },
];

export default function NotificationsPage() {
  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-heading font-bold text-foreground">Notificações</h1>
          <p className="text-muted-foreground">Mantenha-se atualizado com atividades importantes.</p>
        </div>
        <div className="flex items-center gap-2">
           <Button variant="ghost" size="sm" className="text-muted-foreground">
             <Check className="mr-2 h-4 w-4" /> Marcar todas como lidas
           </Button>
           <Button variant="ghost" size="icon">
             <Settings className="h-4 w-4" />
           </Button>
        </div>
      </div>

      <Tabs defaultValue="all" className="w-full">
        <TabsList className="mb-4">
          <TabsTrigger value="all">Todas</TabsTrigger>
          <TabsTrigger value="unread">Não Lidas</TabsTrigger>
          <TabsTrigger value="urgent">Urgentes</TabsTrigger>
          <TabsTrigger value="archived">Arquivadas</TabsTrigger>
        </TabsList>
        
        <TabsContent value="all">
          <Card className="border-none shadow-sm">
            <CardContent className="p-0">
              <ScrollArea className="h-[600px] w-full rounded-md border p-0">
                <div className="flex flex-col">
                  {notifications.map((notif) => (
                    <div 
                      key={notif.id} 
                      className={`flex items-start gap-4 p-4 border-b last:border-0 hover:bg-muted/30 transition-colors ${!notif.read ? 'bg-primary/5' : ''}`}
                    >
                      <div className={`p-2 rounded-full flex-shrink-0 ${getIconStyle(notif.type)}`}>
                        {getIcon(notif.type)}
                      </div>
                      <div className="flex-1 space-y-1">
                        <div className="flex items-center justify-between">
                          <h4 className={`text-sm font-semibold ${!notif.read ? 'text-foreground' : 'text-muted-foreground'}`}>
                            {notif.title}
                          </h4>
                          <span className="text-xs text-muted-foreground">{notif.time}</span>
                        </div>
                        <p className={`text-sm ${!notif.read ? 'text-foreground/90' : 'text-muted-foreground'}`}>
                          {notif.message}
                        </p>
                      </div>
                      <div className="flex flex-col gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                         <Button variant="ghost" size="icon" className="h-6 w-6 text-muted-foreground hover:text-foreground">
                           <Check className="h-3 w-3" />
                         </Button>
                         <Button variant="ghost" size="icon" className="h-6 w-6 text-muted-foreground hover:text-destructive">
                           <Trash2 className="h-3 w-3" />
                         </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function getIcon(type: string) {
  switch (type) {
    case 'urgent': return <AlertTriangle className="h-4 w-4" />;
    case 'success': return <CheckCircle2 className="h-4 w-4" />;
    case 'warning': return <AlertTriangle className="h-4 w-4" />;
    case 'info': 
    default: return <Info className="h-4 w-4" />;
  }
}

function getIconStyle(type: string) {
  switch (type) {
    case 'urgent': return 'bg-red-100 text-red-600';
    case 'success': return 'bg-emerald-100 text-emerald-600';
    case 'warning': return 'bg-amber-100 text-amber-600';
    case 'info': 
    default: return 'bg-blue-100 text-blue-600';
  }
}
