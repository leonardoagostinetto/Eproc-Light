import { useState, useEffect } from "react";
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle,
  CardFooter
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  ArrowUpRight, 
  ArrowDownRight, 
  Users, 
  FileText, 
  DollarSign, 
  Clock,
  MoreHorizontal
} from "lucide-react";
import { 
  Area, 
  AreaChart, 
  CartesianGrid, 
  XAxis,
  ResponsiveContainer,
  Tooltip,
  BarChart,
  Bar,
  YAxis
} from "recharts";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Link } from "wouter";
import { requestsApi, companiesApi, proposalsApi, questionnairesApi } from "@/lib/api";
import { format } from "date-fns";

const DEMO_ORG_ID = "f99cef50-e6e8-477f-8b92-964a9de1d705";

const chartData = [
  { month: "Jan", requests: 120, savings: 45000 },
  { month: "Fev", requests: 132, savings: 52000 },
  { month: "Mar", requests: 145, savings: 48000 },
  { month: "Abr", requests: 160, savings: 61000 },
  { month: "Mai", requests: 178, savings: 55000 },
  { month: "Jun", requests: 190, savings: 72000 },
];

const categoryData = [
  { category: "Hardware TI", value: 35 },
  { category: "Software", value: 25 },
  { category: "Serviços", value: 20 },
  { category: "Escritório", value: 15 },
  { category: "Marketing", value: 5 },
];

export default function DashboardPage() {
  const [requests, setRequests] = useState<any[]>([]);
  const [companies, setCompanies] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalRequests: 0,
    pendingApproval: 0,
    totalSuppliers: 0,
  });

  useEffect(() => {
    async function fetchDashboardData() {
      try {
        setLoading(true);
        const [requestsData, companiesData] = await Promise.all([
          requestsApi.list(),
          companiesApi.list(DEMO_ORG_ID, { type: "supplier" }),
        ]);
        
        setRequests(requestsData as any[]);
        setCompanies(companiesData as any[]);
        
        const reqs = requestsData as any[];
        setStats({
          totalRequests: reqs.length,
          pendingApproval: reqs.filter((r: any) => r.status === "draft").length,
          totalSuppliers: (companiesData as any[]).length,
        });
        
        // RF-09: Check for questionnaire deadline reminders silently
        questionnairesApi.checkDeadlineReminders().catch(() => {});
      } catch (error) {
        console.error("Error fetching dashboard data:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchDashboardData();
  }, []);

  const recentRequests = requests.slice(0, 4);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-heading font-bold text-foreground" data-testid="text-dashboard-title">Dashboard</h1>
          <p className="text-muted-foreground text-sm sm:text-base">Visão geral das suas atividades de compras.</p>
        </div>
        <div className="flex items-center gap-2">
           <Button variant="outline" data-testid="button-export-report">Exportar Relatório</Button>
           <Link href="/requests/new">
             <Button className="bg-[#003467] text-white hover:bg-[#002850]" data-testid="button-new-request">Nova Requisição</Button>
           </Link>
        </div>
      </div>

      <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="hover:shadow-md transition-shadow" data-testid="card-total-requests">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total de Requisições</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-total-requests">{loading ? "..." : stats.totalRequests}</div>
            <p className="text-xs text-muted-foreground flex items-center mt-1">
              <span className="text-emerald-600 flex items-center mr-1">
                <ArrowUpRight className="h-3 w-3 mr-0.5" /> +12%
              </span>
              vs mês anterior
            </p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow" data-testid="card-pending-approval">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Rascunhos</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-pending-count">{loading ? "..." : stats.pendingApproval}</div>
            <p className="text-xs text-muted-foreground flex items-center mt-1">
              Aguardando publicação
            </p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow" data-testid="card-savings">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Economia Total (Savings)</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">R$ 342.000</div>
            <p className="text-xs text-muted-foreground flex items-center mt-1">
              <span className="text-emerald-600 flex items-center mr-1">
                <ArrowUpRight className="h-3 w-3 mr-0.5" /> +8.2%
              </span>
              vs meta
            </p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow" data-testid="card-suppliers">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Fornecedores Ativos</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-suppliers-count">{loading ? "..." : stats.totalSuppliers}</div>
            <p className="text-xs text-muted-foreground flex items-center mt-1">
              <span className="text-emerald-600 flex items-center mr-1">
                <ArrowUpRight className="h-3 w-3 mr-0.5" /> +{stats.totalSuppliers}
              </span>
              cadastrados
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-7">
        <Card className="md:col-span-2 lg:col-span-4 shadow-sm">
          <CardHeader>
            <CardTitle>Volume de Requisições & Savings</CardTitle>
            <CardDescription>
              Análise de tendência de eficiência de compras (6 meses).
            </CardDescription>
          </CardHeader>
          <CardContent className="pl-2">
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="colorRequests" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorSavings" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--chart-2))" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="hsl(var(--chart-2))" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="month" className="text-xs" />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'hsl(var(--card))', 
                      borderColor: 'hsl(var(--border))',
                      borderRadius: '8px'
                    }} 
                  />
                  <Area 
                    type="monotone" 
                    dataKey="requests" 
                    stroke="hsl(var(--primary))" 
                    fillOpacity={1} 
                    fill="url(#colorRequests)" 
                    name="Requisições"
                  />
                  <Area 
                    type="monotone" 
                    dataKey="savings" 
                    stroke="hsl(var(--chart-2))" 
                    fillOpacity={1} 
                    fill="url(#colorSavings)" 
                    name="Economia (R$)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="md:col-span-2 lg:col-span-3 shadow-sm">
          <CardHeader>
            <CardTitle>Gastos por Categoria</CardTitle>
            <CardDescription>Distribuição de requisições por categoria no período.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" horizontal={false} />
                  <XAxis type="number" className="text-xs" />
                  <YAxis dataKey="category" type="category" width={100} className="text-xs" />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'hsl(var(--card))', 
                      borderColor: 'hsl(var(--border))',
                      borderRadius: '8px'
                    }} 
                  />
                  <Bar dataKey="value" fill="#003467" radius={[0, 4, 4, 0]} name="%" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="shadow-sm">
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Últimas Requisições</CardTitle>
            <CardDescription>Requisições recentes do sistema.</CardDescription>
          </div>
          <Link href="/requests">
            <Button variant="outline" size="sm" data-testid="button-view-all-requests">Ver Todas</Button>
          </Link>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Título</TableHead>
                <TableHead>Tipo</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Prazo</TableHead>
                <TableHead className="w-[50px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                    Carregando...
                  </TableCell>
                </TableRow>
              ) : recentRequests.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                    Nenhuma requisição encontrada
                  </TableCell>
                </TableRow>
              ) : (
                recentRequests.map((req) => (
                  <TableRow key={req.id} className="hover:bg-muted/30 cursor-pointer group transition-colors" data-testid={`row-request-${req.id}`}>
                    <TableCell className="font-mono text-xs font-medium text-primary">{req.code}</TableCell>
                    <TableCell className="font-medium">{req.title}</TableCell>
                    <TableCell>
                      <Badge variant="secondary" className="font-normal text-xs uppercase">{req.type}</Badge>
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={req.status} />
                    </TableCell>
                    <TableCell className="text-right text-muted-foreground text-sm">
                      {req.deadline ? format(new Date(req.deadline), "dd/MM/yyyy") : "N/A"}
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem>Ver Detalhes</DropdownMenuItem>
                          <DropdownMenuItem>Ver Propostas</DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem>Editar</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    "published": "bg-sky-50 text-sky-700 border-sky-200",
    "draft": "bg-slate-100 text-slate-600 border-slate-200",
    "closed": "bg-gray-100 text-gray-500 border-gray-200",
    "cancelled": "bg-red-50 text-red-700 border-red-200",
  };

  const labels: Record<string, string> = {
    "published": "Publicado",
    "draft": "Rascunho",
    "closed": "Fechado",
    "cancelled": "Cancelado",
  };

  const style = styles[status] || styles["draft"];
  const label = labels[status] || status;

  return (
    <Badge variant="outline" className={`${style} border px-2.5 py-0.5 font-medium`}>
      {label}
    </Badge>
  );
}
