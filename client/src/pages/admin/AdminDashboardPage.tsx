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
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  Legend
} from "recharts";
import { 
  Users, 
  ShieldCheck, 
  AlertTriangle, 
  DollarSign, 
  Activity,
  ArrowUpRight,
  Settings,
  BrainCircuit,
  Zap,
  Filter,
  Download,
  Globe
} from "lucide-react";
import { Badge } from "@/components/ui/badge";

const savingsData = [
  { month: "Jan", total: 450000, fee: 45000 },
  { month: "Fev", total: 520000, fee: 52000 },
  { month: "Mar", total: 480000, fee: 48000 },
  { month: "Abr", total: 610000, fee: 61000 },
  { month: "Mai", total: 550000, fee: 55000 },
  { month: "Jun", total: 720000, fee: 72000 },
];

const conversionData = [
  { name: 'Visitantes', value: 5000 },
  { name: 'Leads', value: 800 },
  { name: 'Demos', value: 300 },
  { name: 'Trials', value: 120 },
  { name: 'Clientes', value: 45 },
];

const aiMetrics = [
  { name: 'Tokens (M)', value: 12.5 },
  { name: 'Sucesso Prompt', value: 94 },
  { name: 'Custo API', value: 450 },
  { name: 'Alucinações', value: 0.2 },
];

export default function AdminDashboardPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-heading font-bold text-foreground">Cockpit Executivo (Super Admin)</h1>
          <p className="text-muted-foreground">Visão estratégica global do negócio Ahlex E-proc SaaS.</p>
        </div>
        <div className="flex items-center gap-2">
           <Button variant="outline" className="gap-2">
             <Filter className="h-4 w-4" /> Filtros Globais
           </Button>
           <Button className="bg-[#003467] text-white hover:bg-[#002850] gap-2">
             <Download className="h-4 w-4" /> Relatório Board
           </Button>
        </div>
      </div>

      {/* C-Level KPIs */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card className="border-l-4 border-l-emerald-500 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">GMV Transacionado (YTD)</CardTitle>
            <Globe className="h-4 w-4 text-emerald-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">R$ 142.5M</div>
            <p className="text-xs text-muted-foreground mt-1 flex items-center">
              <ArrowUpRight className="h-3 w-3 text-emerald-600 mr-1" />
              +12.4% vs ano anterior
            </p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-blue-500 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Savings Gerado</CardTitle>
            <DollarSign className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">R$ 18.2M</div>
            <p className="text-xs text-muted-foreground mt-1">
              Base p/ Success Fee
            </p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-purple-500 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Saúde IA (Tokens)</CardTitle>
            <BrainCircuit className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">12.5M</div>
            <p className="text-xs text-muted-foreground mt-1 flex items-center">
              <Zap className="h-3 w-3 text-amber-500 mr-1" />
              98% Taxa de Sucesso
            </p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-amber-500 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Conversão de Leads</CardTitle>
            <Activity className="h-4 w-4 text-amber-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">5.6%</div>
            <p className="text-xs text-muted-foreground mt-1">
              Visitante &rarr; Cliente
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card className="lg:col-span-2 shadow-sm">
          <CardHeader>
            <CardTitle>Receita de Success Fee (Projetada vs Real)</CardTitle>
            <CardDescription>Baseada no % de economia gerada confirmada.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={savingsData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                  <defs>
                    <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#003467" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#003467" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorFee" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3DDE59" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#3DDE59" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} />
                  <YAxis axisLine={false} tickLine={false} tickFormatter={(val) => `R$${val/1000}k`} />
                  <Tooltip 
                    formatter={(val) => [`R$ ${val}`, undefined]}
                    contentStyle={{ borderRadius: "8px", border: "none", boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)" }}
                  />
                  <Area type="monotone" dataKey="total" name="Total Savings" stroke="#003467" fillOpacity={1} fill="url(#colorTotal)" />
                  <Area type="monotone" dataKey="fee" name="Revenue (Fee)" stroke="#3DDE59" fillOpacity={1} fill="url(#colorFee)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle>Funil de Conversão</CardTitle>
            <CardDescription>Eficiência Comercial</CardDescription>
          </CardHeader>
          <CardContent>
             <div className="space-y-4">
                {conversionData.map((stage, i) => (
                  <div key={stage.name} className="relative">
                    <div className="flex justify-between text-sm mb-1">
                      <span className="font-medium">{stage.name}</span>
                      <span className="text-muted-foreground">{stage.value}</span>
                    </div>
                    <div className="h-8 bg-muted/30 rounded-r-lg overflow-hidden relative">
                      <div 
                        className="h-full bg-[#003467] rounded-r-lg flex items-center px-3 text-xs text-white font-bold"
                        style={{ width: `${(stage.value / 5000) * 100}%`, minWidth: '40px' }}
                      >
                         {Math.round((stage.value / 5000) * 100)}%
                      </div>
                    </div>
                  </div>
                ))}
             </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card className="md:col-span-2 shadow-sm">
          <CardHeader>
            <CardTitle>Mapa de Calor de Atividades (Top Regiões)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                { region: "São Paulo (BR)", rfps: 450, suppliers: 1200, status: "Alta" },
                { region: "Rio de Janeiro (BR)", rfps: 120, suppliers: 450, status: "Média" },
                { region: "Minas Gerais (BR)", rfps: 95, suppliers: 320, status: "Média" },
                { region: "Sul (BR)", rfps: 150, suppliers: 580, status: "Alta" },
                { region: "LATAM (Ex-BR)", rfps: 45, suppliers: 110, status: "Baixa" },
              ].map((item, i) => (
                <div key={i} className="flex items-center justify-between p-3 border-b last:border-0">
                   <div className="flex items-center gap-3">
                     <Globe className="h-4 w-4 text-muted-foreground" />
                     <span className="font-medium text-sm">{item.region}</span>
                   </div>
                   <div className="flex gap-6 text-sm">
                      <span className="text-muted-foreground"><strong className="text-foreground">{item.rfps}</strong> RFPs</span>
                      <span className="text-muted-foreground"><strong className="text-foreground">{item.suppliers}</strong> Fornecedores</span>
                   </div>
                   <Badge variant={item.status === 'Alta' ? 'default' : 'secondary'} className={item.status === 'Alta' ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-100' : ''}>
                     {item.status}
                   </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-sm bg-slate-50 border-slate-200">
          <CardHeader>
            <CardTitle>Saúde da IA (LLM Ops)</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
             <div className="flex justify-between items-center p-3 bg-white rounded-lg border shadow-sm">
               <div className="text-sm">
                 <div className="text-muted-foreground">Tokens Consumidos</div>
                 <div className="font-bold text-lg">12.5M</div>
               </div>
               <BrainCircuit className="h-8 w-8 text-purple-200" />
             </div>
             <div className="flex justify-between items-center p-3 bg-white rounded-lg border shadow-sm">
               <div className="text-sm">
                 <div className="text-muted-foreground">Custo API (Est.)</div>
                 <div className="font-bold text-lg text-red-600">$ 450.00</div>
               </div>
               <DollarSign className="h-8 w-8 text-red-200" />
             </div>
             <div className="flex justify-between items-center p-3 bg-white rounded-lg border shadow-sm">
               <div className="text-sm">
                 <div className="text-muted-foreground">Taxa de Alucinação</div>
                 <div className="font-bold text-lg text-emerald-600">0.2%</div>
               </div>
               <ShieldCheck className="h-8 w-8 text-emerald-200" />
             </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}