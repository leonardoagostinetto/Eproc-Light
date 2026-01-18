import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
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

const performanceData = [
  { month: "Aug", won: 4, lost: 2 },
  { month: "Sep", won: 5, lost: 3 },
  { month: "Oct", won: 8, lost: 1 },
  { month: "Nov", won: 6, lost: 4 },
  { month: "Dec", won: 9, lost: 1 },
  { month: "Jan", won: 7, lost: 2 },
];

export default function SupplierDashboardPage() {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end bg-[#003467] text-white p-8 rounded-lg relative overflow-hidden">
         <div className="absolute top-0 right-0 w-64 h-64 bg-[#3DDE59] rounded-full blur-[80px] opacity-10 translate-x-1/3 -translate-y-1/3" />
         
         <div className="relative z-10">
           <Badge className="bg-[#3DDE59] text-[#003467] hover:bg-[#3DDE59] border-none mb-3">Portal do Fornecedor</Badge>
           <h1 className="text-3xl font-heading font-bold">TechCorp Inc.</h1>
           <p className="text-white/70 mt-1">ID: SUP-88291 • Status: <span className="text-[#3DDE59] font-medium">Homologado</span></p>
         </div>
         <div className="relative z-10 flex gap-3">
            <Button className="bg-white text-[#003467] hover:bg-gray-100 font-bold">
               Atualizar Certidões
            </Button>
         </div>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
         <Card className="border-none shadow-sm bg-white">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
               <CardTitle className="text-sm font-medium text-muted-foreground">Oportunidades Abertas</CardTitle>
               <Package className="h-4 w-4 text-[#3DDE59]" />
            </CardHeader>
            <CardContent>
               <div className="text-2xl font-bold">12</div>
               <p className="text-xs text-muted-foreground mt-1">3 convites diretos</p>
            </CardContent>
         </Card>
         <Card className="border-none shadow-sm bg-white">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
               <CardTitle className="text-sm font-medium text-muted-foreground">Propostas Enviadas</CardTitle>
               <FileText className="h-4 w-4 text-blue-500" />
            </CardHeader>
            <CardContent>
               <div className="text-2xl font-bold">45</div>
               <p className="text-xs text-muted-foreground mt-1">8 aguardando resposta</p>
            </CardContent>
         </Card>
         <Card className="border-none shadow-sm bg-white">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
               <CardTitle className="text-sm font-medium text-muted-foreground">Taxa de Conversão</CardTitle>
               <TrendingUp className="h-4 w-4 text-amber-500" />
            </CardHeader>
            <CardContent>
               <div className="text-2xl font-bold">68%</div>
               <p className="text-xs text-muted-foreground mt-1">+5% vs mês anterior</p>
            </CardContent>
         </Card>
         <Card className="border-none shadow-sm bg-white">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
               <CardTitle className="text-sm font-medium text-muted-foreground">Faturamento (YTD)</CardTitle>
               <DollarSign className="h-4 w-4 text-[#3DDE59]" />
            </CardHeader>
            <CardContent>
               <div className="text-2xl font-bold">R$ 1.2M</div>
               <p className="text-xs text-muted-foreground mt-1">15 pedidos entregues</p>
            </CardContent>
         </Card>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
         {/* Active RFPs */}
         <Card className="md:col-span-2 border-none shadow-sm">
            <CardHeader>
               <CardTitle>Oportunidades Recentes</CardTitle>
               <CardDescription>Requisições compatíveis com seu perfil.</CardDescription>
            </CardHeader>
            <CardContent>
               <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                     <div key={i} className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors cursor-pointer group">
                        <div className="flex items-center gap-4">
                           <div className="h-10 w-10 rounded bg-[#003467]/10 flex items-center justify-center text-[#003467] font-bold">
                              {i === 1 ? 'DL' : i === 2 ? 'MS' : 'AM'}
                           </div>
                           <div>
                              <div className="font-bold text-[#003467] group-hover:text-[#3DDE59] transition-colors">
                                 {i === 1 ? 'Servidores Rack Alta Performance' : i === 2 ? 'Licenciamento Microsoft 365' : 'Consultoria Cloud AWS'}
                              </div>
                              <div className="text-xs text-muted-foreground flex items-center gap-2 mt-1">
                                 <span>RFP-2026-{800+i}</span>
                                 <span>•</span>
                                 <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> Encerra em 2 dias</span>
                              </div>
                           </div>
                        </div>
                        <Button size="sm" variant="outline" className="border-[#3DDE59] text-[#003467] hover:bg-[#3DDE59]">
                           Ver Detalhes
                        </Button>
                     </div>
                  ))}
               </div>
            </CardContent>
         </Card>

         {/* Performance Chart */}
         <Card className="border-none shadow-sm">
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
               <div className="mt-4 space-y-2">
                  <div className="flex items-center gap-2 text-sm">
                     <AlertCircle className="h-4 w-4 text-amber-500" />
                     <span>Documento "Certidão Negativa" vence em 5 dias.</span>
                  </div>
               </div>
            </CardContent>
         </Card>
      </div>
    </div>
  );
}
