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
  AlertCircle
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
        <div className="grid md:grid-cols-3 gap-6">
          <Card className="md:col-span-2 border-none shadow-sm">
            <CardHeader><Skeleton className="h-6 w-48" /></CardHeader>
            <CardContent><Skeleton className="h-40 w-full" /></CardContent>
          </Card>
          <Card className="border-none shadow-sm">
            <CardHeader><Skeleton className="h-6 w-40" /></CardHeader>
            <CardContent><Skeleton className="h-[250px] w-full" /></CardContent>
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
  const conversionRate = data?.conversionRate || { rate: 0, trend: 0 };
  const revenueYTD = data?.revenueYTD || { amount: "0", deliveredOrders: 0 };
  const performanceData = data?.performanceData || [];
  const recentOpportunities = data?.recentOpportunities || [];
  const documentAlerts = data?.documentAlerts || [];

  const statusLabel = verificationStatus === "active" ? "Homologado" : verificationStatus === "pending" ? "Pendente" : verificationStatus;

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
         <Card data-testid="metric-open-opportunities" className="border-none shadow-sm bg-white">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
               <CardTitle className="text-sm font-medium text-muted-foreground">Oportunidades Abertas</CardTitle>
               <Package className="h-4 w-4 text-[#3DDE59]" />
            </CardHeader>
            <CardContent>
               <div className="text-2xl font-bold">{openOpportunities.count}</div>
               <p className="text-xs text-muted-foreground mt-1">{openOpportunities.directInvites} convites diretos</p>
            </CardContent>
         </Card>
         <Card data-testid="metric-proposals-sent" className="border-none shadow-sm bg-white">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
               <CardTitle className="text-sm font-medium text-muted-foreground">Propostas Enviadas</CardTitle>
               <FileText className="h-4 w-4 text-blue-500" />
            </CardHeader>
            <CardContent>
               <div className="text-2xl font-bold">{proposalsSent.total}</div>
               <p className="text-xs text-muted-foreground mt-1">{proposalsSent.pending} aguardando resposta</p>
            </CardContent>
         </Card>
         <Card data-testid="metric-conversion-rate" className="border-none shadow-sm bg-white">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
               <CardTitle className="text-sm font-medium text-muted-foreground">Taxa de Conversão</CardTitle>
               <TrendingUp className="h-4 w-4 text-amber-500" />
            </CardHeader>
            <CardContent>
               <div className="text-2xl font-bold">{conversionRate.rate}%</div>
               <p className="text-xs text-muted-foreground mt-1">{conversionRate.trend >= 0 ? "+" : ""}{conversionRate.trend}% vs mês anterior</p>
            </CardContent>
         </Card>
         <Card data-testid="metric-revenue-ytd" className="border-none shadow-sm bg-white">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
               <CardTitle className="text-sm font-medium text-muted-foreground">Faturamento (YTD)</CardTitle>
               <DollarSign className="h-4 w-4 text-[#3DDE59]" />
            </CardHeader>
            <CardContent>
               <div className="text-2xl font-bold">{formatCurrency(parseFloat(revenueYTD.amount))}</div>
               <p className="text-xs text-muted-foreground mt-1">{revenueYTD.deliveredOrders} pedidos entregues</p>
            </CardContent>
         </Card>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
         <Card data-testid="list-recent-opportunities" className="md:col-span-2 border-none shadow-sm">
            <CardHeader>
               <CardTitle>Oportunidades Recentes</CardTitle>
               <CardDescription>Requisições compatíveis com seu perfil.</CardDescription>
            </CardHeader>
            <CardContent>
               {recentOpportunities.length === 0 ? (
                 <p className="text-sm text-muted-foreground text-center py-8">Nenhuma oportunidade disponível no momento.</p>
               ) : (
                 <div className="space-y-4">
                    {recentOpportunities.map((opp: any) => (
                       <div key={opp.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors cursor-pointer group">
                          <div className="flex items-center gap-4">
                             <div className="h-10 w-10 rounded bg-[#003467]/10 flex items-center justify-center text-[#003467] font-bold">
                                {(opp.title || "").substring(0, 2).toUpperCase()}
                             </div>
                             <div>
                                <div className="font-bold text-[#003467] group-hover:text-[#3DDE59] transition-colors">
                                   {opp.title}
                                </div>
                                <div className="text-xs text-muted-foreground flex items-center gap-2 mt-1">
                                   <span>{opp.code}</span>
                                   <span>•</span>
                                   <span className="flex items-center gap-1">
                                     <Clock className="h-3 w-3" />
                                     {opp.daysRemaining !== null ? `Encerra em ${opp.daysRemaining} dias` : "Sem prazo"}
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

         <Card data-testid="chart-performance" className="border-none shadow-sm">
            <CardHeader>
               <CardTitle>Desempenho de Vendas</CardTitle>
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
      </div>
    </div>
  );
}
