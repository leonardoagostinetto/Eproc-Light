import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle,
  CardDescription 
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  LineChart,
  Line
} from "recharts";
import { 
  Users, 
  ShieldCheck, 
  AlertTriangle, 
  DollarSign, 
  Activity,
  ArrowUpRight,
  Settings
} from "lucide-react";

const spendData = [
  { month: "Jan", actual: 450000, budget: 500000 },
  { month: "Fev", actual: 520000, budget: 500000 },
  { month: "Mar", actual: 480000, budget: 500000 },
  { month: "Abr", actual: 610000, budget: 550000 },
  { month: "Mai", actual: 550000, budget: 550000 },
  { month: "Jun", actual: 720000, budget: 700000 },
];

export default function AdminDashboardPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-heading font-bold text-foreground">Painel do Administrador</h1>
          <p className="text-muted-foreground">Visão holística da saúde operacional e conformidade da plataforma.</p>
        </div>
        <div className="flex items-center gap-2">
           <Button variant="outline" className="gap-2">
             <Settings className="h-4 w-4" /> Configurações Globais
           </Button>
           <Button className="bg-[#003467] text-white hover:bg-[#002850]">
             Relatório Executivo
           </Button>
        </div>
      </div>

      {/* C-Level KPIs */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card className="border-l-4 border-l-emerald-500 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Spend Under Management</CardTitle>
            <DollarSign className="h-4 w-4 text-emerald-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">87.4%</div>
            <p className="text-xs text-muted-foreground mt-1 flex items-center">
              <ArrowUpRight className="h-3 w-3 text-emerald-600 mr-1" />
              +2.1% vs mês anterior
            </p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-blue-500 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Compliance Rate</CardTitle>
            <ShieldCheck className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">94.2%</div>
            <p className="text-xs text-muted-foreground mt-1">
              Pedidos dentro da política
            </p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-amber-500 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Cycle Time Médio</CardTitle>
            <Activity className="h-4 w-4 text-amber-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">4.2 Dias</div>
            <p className="text-xs text-muted-foreground mt-1">
              Req até Pedido (PO)
            </p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-red-500 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Riscos Ativos</CardTitle>
            <AlertTriangle className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">3</div>
            <p className="text-xs text-muted-foreground mt-1">
              Fornecedores críticos
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle>Evolução de Spend (Real vs Orçado)</CardTitle>
            <CardDescription>Acompanhamento semestral de gastos.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={spendData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} />
                  <YAxis axisLine={false} tickLine={false} tickFormatter={(val) => `R$${val/1000}k`} />
                  <Tooltip 
                    formatter={(val) => [`R$ ${val}`, undefined]}
                    contentStyle={{ borderRadius: "8px", border: "none", boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)" }}
                  />
                  <Bar dataKey="actual" name="Realizado" fill="#003467" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="budget" name="Orçado" fill="#e2e8f0" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle>Eficiência de Processo</CardTitle>
            <CardDescription>Tempo médio de aprovação por departamento (dias).</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                { label: "TI / Tecnologia", val: 85, days: "2.1" },
                { label: "Marketing", val: 65, days: "3.5" },
                { label: "Instalações (Facilities)", val: 45, days: "5.2" },
                { label: "Serviços Profissionais", val: 30, days: "6.8" },
                { label: "Manufatura", val: 92, days: "1.5" },
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-4">
                  <div className="w-40 text-sm font-medium text-muted-foreground">{item.label}</div>
                  <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-[#003467] rounded-full" 
                      style={{ width: `${item.val}%`, opacity: 0.7 + (i * 0.05) }} 
                    />
                  </div>
                  <div className="w-12 text-sm font-bold text-right">{item.days}d</div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card className="md:col-span-2 shadow-sm">
          <CardHeader>
            <CardTitle>Alertas de Sistema & Auditoria</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                { type: "error", msg: "Falha na sincronização SAP (IDoc #4492)", time: "10:42 AM" },
                { type: "warn", msg: "Tentativa de login suspeita - Admin User", time: "09:15 AM" },
                { type: "info", msg: "Atualização de taxas (ICMS-ST) aplicada", time: "Ontem" },
                { type: "success", msg: "Backup diário concluído com sucesso", time: "Ontem" },
              ].map((log, i) => (
                <div key={i} className="flex items-center justify-between p-3 border rounded-lg bg-muted/20">
                   <div className="flex items-center gap-3">
                     <div className={`w-2 h-2 rounded-full ${
                       log.type === 'error' ? 'bg-red-500' : 
                       log.type === 'warn' ? 'bg-amber-500' : 
                       log.type === 'success' ? 'bg-emerald-500' : 'bg-blue-500'
                     }`} />
                     <span className="text-sm font-medium">{log.msg}</span>
                   </div>
                   <span className="text-xs text-muted-foreground font-mono">{log.time}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-sm bg-[#003467] text-white">
          <CardHeader>
            <CardTitle className="text-white">Status da Plataforma</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex justify-between items-center">
              <span className="text-white/80">API Gateway</span>
              <span className="flex items-center gap-2 text-[#3DDE59] font-bold text-sm">
                <div className="w-2 h-2 bg-[#3DDE59] rounded-full animate-pulse" /> Operacional
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-white/80">Motor Fiscal</span>
              <span className="flex items-center gap-2 text-[#3DDE59] font-bold text-sm">
                <div className="w-2 h-2 bg-[#3DDE59] rounded-full" /> Online
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-white/80">ERP Connector</span>
              <span className="flex items-center gap-2 text-amber-400 font-bold text-sm">
                <div className="w-2 h-2 bg-amber-400 rounded-full" /> Latência Alta
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-white/80">Email Service</span>
              <span className="flex items-center gap-2 text-[#3DDE59] font-bold text-sm">
                <div className="w-2 h-2 bg-[#3DDE59] rounded-full" /> Operacional
              </span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}