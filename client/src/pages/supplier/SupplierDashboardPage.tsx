import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  LayoutDashboard, 
  Package, 
  FileText, 
  DollarSign, 
  TrendingUp, 
  Clock,
  CheckCircle,
  AlertCircle,
  Trophy,
  Star,
  Bell,
  Calendar,
  Target,
  Users
} from "lucide-react";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from "recharts";
import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', notation: 'compact', maximumFractionDigits: 1 }).format(value);
};

const formatCurrencyFull = (value: number) => {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
};

const timeAgo = (dateStr: string) => {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}min atrás`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h atrás`;
  const days = Math.floor(hours / 24);
  return `${days}d atrás`;
};

export default function SupplierDashboardPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["/api/supplier/metrics"],
    queryFn: () => apiRequest("GET", "/api/supplier/metrics").then(r => r.json()),
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <Skeleton className="h-9 w-64 mb-2" />
            <Skeleton className="h-5 w-48" />
          </div>
          <div className="flex gap-2">
            <Skeleton className="h-10 w-32" />
            <Skeleton className="h-10 w-40" />
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(i => (
            <Card key={i} className="border-none shadow-sm bg-white">
              <CardHeader className="pb-2"><Skeleton className="h-4 w-32" /></CardHeader>
              <CardContent><Skeleton className="h-8 w-16" /><Skeleton className="h-3 w-24 mt-2" /></CardContent>
            </Card>
          ))}
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[1, 2, 3, 4].map(i => (
            <Card key={i} className="border-none shadow-sm bg-white">
              <CardContent className="pt-4"><Skeleton className="h-6 w-12" /><Skeleton className="h-3 w-20 mt-1" /></CardContent>
            </Card>
          ))}
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          <Card className="md:col-span-2 border-none shadow-sm">
            <CardHeader><Skeleton className="h-6 w-48" /></CardHeader>
            <CardContent><Skeleton className="h-[200px] w-full" /></CardContent>
          </Card>
          <Card className="border-none shadow-sm">
            <CardHeader><Skeleton className="h-6 w-40" /></CardHeader>
            <CardContent><Skeleton className="h-[200px] w-full" /></CardContent>
          </Card>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          <Card className="md:col-span-2 border-none shadow-sm">
            <CardHeader><Skeleton className="h-6 w-48" /></CardHeader>
            <CardContent><Skeleton className="h-40 w-full" /></CardContent>
          </Card>
          <Card className="border-none shadow-sm">
            <CardHeader><Skeleton className="h-6 w-40" /></CardHeader>
            <CardContent><Skeleton className="h-40 w-full" /></CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const companyName = data?.companyName || "Empresa";
  const companyCode = data?.companyCode || "";
  const verificationStatus = data?.verificationStatus || "pending";
  const openOpportunities = data?.openOpportunities || { count: 0, directInvites: 0 };
  const proposalsSent = data?.proposalsSent || { total: 0, pending: 0 };
  const revenueYTD = data?.revenueYTD || { amount: "0", deliveredOrders: 0 };
  const performanceData = data?.performanceData || [];
  const documentAlerts = data?.documentAlerts || [];
  const participationRate = data?.participationRate || 0;
  const winRate = data?.winRate || 0;
  const totalNegotiatedValue = data?.totalNegotiatedValue || 0;
  const averageRating = data?.averageRating || 0;
  const pendingDeadlines = data?.pendingDeadlines || [];
  const recentNotifications = data?.recentNotifications || [];
  const receivedRequests = data?.receivedRequests || [];

  const statusLabel = verificationStatus === "active" ? "Homologado" : verificationStatus === "pending" ? "Pendente" : verificationStatus;

  const notificationIcon = (type: string) => {
    switch (type) {
      case "proposal_received":
      case "proposal_status":
        return <FileText className="h-4 w-4 text-blue-500" />;
      case "deadline_reminder":
        return <Clock className="h-4 w-4 text-amber-500" />;
      case "rfp_published":
        return <Package className="h-4 w-4 text-[#3DDE59]" />;
      default:
        return <Bell className="h-4 w-4 text-muted-foreground" />;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 data-testid="text-page-title" className="text-3xl font-heading font-bold text-[#003467]">Portal do Fornecedor</h1>
          <p className="text-muted-foreground">Bem-vindo de volta, <span data-testid="text-company-name">{companyName}</span> ({companyCode})</p>
        </div>
        <div className="flex gap-2">
           <Button variant="outline" className="gap-2">
              <CheckCircle className="h-4 w-4 text-[#3DDE59]" /> {statusLabel}
           </Button>
           <Button className="bg-[#003467] text-white hover:bg-[#002850]">
              Atualizar Certidões
           </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
         <Card data-testid="metric-participation-rate" className="border-none shadow-sm bg-white">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
               <CardTitle className="text-sm font-medium text-muted-foreground">Taxa de Participação</CardTitle>
               <TrendingUp className="h-4 w-4 text-[#3DDE59]" />
            </CardHeader>
            <CardContent>
               <div className="text-2xl font-bold">{participationRate}%</div>
               <p className="text-xs text-muted-foreground mt-1">Propostas / Oportunidades</p>
            </CardContent>
         </Card>
         <Card data-testid="metric-win-rate" className="border-none shadow-sm bg-white">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
               <CardTitle className="text-sm font-medium text-muted-foreground">Taxa de Vitórias</CardTitle>
               <Trophy className="h-4 w-4 text-amber-500" />
            </CardHeader>
            <CardContent>
               <div className="text-2xl font-bold">{winRate}%</div>
               <p className="text-xs text-muted-foreground mt-1">Propostas aceitas vs. decididas</p>
            </CardContent>
         </Card>
         <Card data-testid="metric-negotiated-value" className="border-none shadow-sm bg-white">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
               <CardTitle className="text-sm font-medium text-muted-foreground">Valor Total Negociado</CardTitle>
               <DollarSign className="h-4 w-4 text-[#3DDE59]" />
            </CardHeader>
            <CardContent>
               <div className="text-2xl font-bold">{formatCurrency(totalNegotiatedValue)}</div>
               <p className="text-xs text-muted-foreground mt-1">Todas as propostas enviadas</p>
            </CardContent>
         </Card>
         <Card data-testid="metric-avg-rating" className="border-none shadow-sm bg-white">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
               <CardTitle className="text-sm font-medium text-muted-foreground">Avaliação Média</CardTitle>
               <Star className="h-4 w-4 text-yellow-500" />
            </CardHeader>
            <CardContent>
               <div className="text-2xl font-bold flex items-center gap-1">
                  {averageRating.toFixed(1)}<span className="text-sm font-normal text-muted-foreground">/5.0</span>
                  <Star className="h-4 w-4 text-yellow-400 fill-yellow-400 ml-1" />
               </div>
               <p className="text-xs text-muted-foreground mt-1">Qualidade das entregas</p>
            </CardContent>
         </Card>
      </div>

      <div data-testid="section-overview-cards" className="grid grid-cols-2 md:grid-cols-4 gap-3">
         <Card className="border-none shadow-sm bg-white">
            <CardContent className="pt-4 pb-3">
               <div className="flex items-center justify-between">
                  <div>
                     <div className="text-lg font-bold text-[#003467]">{openOpportunities.count}</div>
                     <p className="text-xs text-muted-foreground">Oportunidades Abertas</p>
                  </div>
                  <Package className="h-5 w-5 text-[#3DDE59]" />
               </div>
            </CardContent>
         </Card>
         <Card className="border-none shadow-sm bg-white">
            <CardContent className="pt-4 pb-3">
               <div className="flex items-center justify-between">
                  <div>
                     <div className="text-lg font-bold text-[#003467] flex items-center gap-2">
                        {proposalsSent.total}
                        {proposalsSent.pending > 0 && (
                           <Badge variant="secondary" className="text-xs">{proposalsSent.pending} pendentes</Badge>
                        )}
                     </div>
                     <p className="text-xs text-muted-foreground">Propostas Enviadas</p>
                  </div>
                  <FileText className="h-5 w-5 text-blue-500" />
               </div>
            </CardContent>
         </Card>
         <Card className="border-none shadow-sm bg-white">
            <CardContent className="pt-4 pb-3">
               <div className="flex items-center justify-between">
                  <div>
                     <div className="text-lg font-bold text-[#003467]">{formatCurrency(parseFloat(revenueYTD.amount))}</div>
                     <p className="text-xs text-muted-foreground">Faturamento YTD</p>
                  </div>
                  <DollarSign className="h-5 w-5 text-[#3DDE59]" />
               </div>
            </CardContent>
         </Card>
         <Card className="border-none shadow-sm bg-white">
            <CardContent className="pt-4 pb-3">
               <div className="flex items-center justify-between">
                  <div>
                     <div className="text-lg font-bold text-[#003467] flex items-center gap-2">
                        {documentAlerts.length}
                        {documentAlerts.length > 0 && (
                           <Badge variant="destructive" className="text-xs">alertas</Badge>
                        )}
                     </div>
                     <p className="text-xs text-muted-foreground">Documentos</p>
                  </div>
                  <AlertCircle className="h-5 w-5 text-amber-500" />
               </div>
            </CardContent>
         </Card>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
         <Card data-testid="section-received-requests" className="md:col-span-2 border-none shadow-sm">
            <CardHeader>
               <CardTitle className="font-heading">Requisições Recebidas</CardTitle>
               <CardDescription>Oportunidades publicadas compatíveis com seu perfil.</CardDescription>
            </CardHeader>
            <CardContent>
               {receivedRequests.length === 0 ? (
                 <p className="text-sm text-muted-foreground text-center py-8">Nenhuma requisição disponível no momento.</p>
               ) : (
                 <div className="space-y-3">
                    {receivedRequests.map((req: any) => (
                       <div key={req.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors cursor-pointer group">
                          <div className="flex items-center gap-4">
                             <div className="h-10 w-10 rounded bg-[#003467]/10 flex items-center justify-center text-[#003467] font-bold">
                                {(req.title || "").substring(0, 2).toUpperCase()}
                             </div>
                             <div>
                                <div className="font-bold text-[#003467] group-hover:text-[#3DDE59] transition-colors">
                                   {req.title}
                                </div>
                                <div className="text-xs text-muted-foreground flex items-center gap-2 mt-1">
                                   <span>{req.code}</span>
                                   <span>•</span>
                                   <span>{req.itemCount} {req.itemCount === 1 ? "item" : "itens"}</span>
                                   {parseFloat(req.estimatedValue) > 0 && (
                                     <>
                                       <span>•</span>
                                       <span>{formatCurrencyFull(parseFloat(req.estimatedValue))}</span>
                                     </>
                                   )}
                                   <span>•</span>
                                   <span className="flex items-center gap-1">
                                     <Clock className="h-3 w-3" />
                                     {req.daysRemaining !== null ? `Encerra em ${req.daysRemaining} dias` : "Sem prazo"}
                                   </span>
                                </div>
                             </div>
                          </div>
                          <Button size="sm" variant="outline" className="border-[#3DDE59] text-[#003467] hover:bg-[#3DDE59]">
                             Ver Detalhes
                          </Button>
                       </div>
                    ))}
                 </div>
               )}
            </CardContent>
         </Card>

         <Card data-testid="section-pending-deadlines" className="border-none shadow-sm">
            <CardHeader>
               <CardTitle className="font-heading flex items-center gap-2">
                  <Calendar className="h-5 w-5 text-amber-500" />
                  Prazos Pendentes
               </CardTitle>
            </CardHeader>
            <CardContent>
               {pendingDeadlines.length === 0 ? (
                 <p className="text-sm text-muted-foreground text-center py-8">Nenhum prazo pendente.</p>
               ) : (
                 <div className="space-y-3">
                    {pendingDeadlines.map((item: any) => (
                       <div key={item.id} className="p-3 border rounded-lg">
                          <div className="font-medium text-sm text-[#003467] truncate">{item.title}</div>
                          <div className="text-xs text-muted-foreground mt-1">{item.code}</div>
                          <div className="flex items-center gap-1 mt-2">
                             <Clock className="h-3 w-3" />
                             {item.daysRemaining !== null ? (
                               <Badge variant={item.daysRemaining <= 3 ? "destructive" : item.daysRemaining <= 7 ? "secondary" : "outline"} className="text-xs">
                                  {item.daysRemaining} dias restantes
                               </Badge>
                             ) : (
                               <span className="text-xs text-muted-foreground">Sem prazo definido</span>
                             )}
                          </div>
                       </div>
                    ))}
                 </div>
               )}
            </CardContent>
         </Card>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
         <Card data-testid="chart-performance" className="md:col-span-2 border-none shadow-sm">
            <CardHeader>
               <CardTitle className="font-heading">Desempenho de Vendas</CardTitle>
            </CardHeader>
            <CardContent>
               <div className="h-[250px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                     <BarChart data={performanceData}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                        <XAxis dataKey="month" tick={{fontSize: 12}} axisLine={false} tickLine={false} />
                        <Tooltip cursor={{fill: 'transparent'}} />
                        <Bar dataKey="won" name="Vencidas" fill="#3DDE59" radius={[4, 4, 0, 0]} />
                        <Bar dataKey="lost" name="Perdidas" fill="#e5e7eb" radius={[4, 4, 0, 0]} />
                     </BarChart>
                  </ResponsiveContainer>
               </div>
               {documentAlerts.length > 0 && (
                 <div className="mt-4 space-y-2">
                    {documentAlerts.map((alert: any) => (
                      <div key={alert.id} className="flex items-center gap-2 text-sm">
                         <AlertCircle className="h-4 w-4 text-amber-500" />
                         <span>Documento "{alert.name}" vence em {alert.daysUntilExpiry} dias.</span>
                      </div>
                    ))}
                 </div>
               )}
            </CardContent>
         </Card>

         <Card data-testid="section-notifications" className="border-none shadow-sm">
            <CardHeader>
               <CardTitle className="font-heading flex items-center gap-2">
                  <Bell className="h-5 w-5 text-[#003467]" />
                  Notificações Recentes
               </CardTitle>
            </CardHeader>
            <CardContent>
               {recentNotifications.length === 0 ? (
                 <p className="text-sm text-muted-foreground text-center py-8">Nenhuma notificação recente.</p>
               ) : (
                 <div className="space-y-3">
                    {recentNotifications.map((notif: any) => (
                       <div key={notif.id} className={`flex items-start gap-3 p-3 border rounded-lg ${!notif.read ? 'bg-blue-50/50' : ''}`}>
                          <div className="mt-0.5">{notificationIcon(notif.type)}</div>
                          <div className="flex-1 min-w-0">
                             <div className="text-sm font-medium truncate">{notif.title}</div>
                             <div className="text-xs text-muted-foreground line-clamp-2">{notif.message}</div>
                             <div className="text-xs text-muted-foreground mt-1">{timeAgo(notif.createdAt)}</div>
                          </div>
                          {!notif.read && <div className="h-2 w-2 rounded-full bg-blue-500 mt-2 shrink-0" />}
                       </div>
                    ))}
                 </div>
               )}
            </CardContent>
         </Card>
      </div>
    </div>
  );
}
