import { useQuery } from "@tanstack/react-query";
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle,
  CardDescription
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from "recharts";
import { AlertTriangle, AlertCircle, DollarSign, Loader2, Wallet } from "lucide-react";
import { budgetsApi, BudgetSummary, BudgetByCostCenter } from "@/lib/api";

function formatCurrency(value: number) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
}

export default function BudgetPage() {
  const currentYear = new Date().getFullYear();

  const { data: summary, isLoading: loadingSummary } = useQuery<BudgetSummary>({
    queryKey: ["budget-summary", currentYear],
    queryFn: () => budgetsApi.getSummary(currentYear),
  });

  const { data: byCostCenter, isLoading: loadingCC } = useQuery<BudgetByCostCenter[]>({
    queryKey: ["budget-by-cost-center", currentYear],
    queryFn: () => budgetsApi.getByCostCenter(currentYear),
  });

  const isLoading = loadingSummary || loadingCC;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  const total = summary?.total || 0;
  const committed = summary?.committed || 0;
  const spent = summary?.spent || 0;
  const available = summary?.available || 0;
  const utilizationPercent = summary?.utilizationPercent || 0;

  const costCenterData = (byCostCenter || []).map(cc => ({
    department: cc.costCenterName,
    allocated: cc.total,
    spent: cc.spent + cc.committed,
    remaining: cc.available,
    utilizationPercent: cc.utilizationPercent,
  }));

  const criticalAlerts = (byCostCenter || []).filter(cc => cc.utilizationPercent >= 90);
  const warningAlerts = (byCostCenter || []).filter(cc => cc.utilizationPercent >= 70 && cc.utilizationPercent < 90);

  return (
    <div className="space-y-6" data-testid="budget-page">
      <div>
        <h1 className="text-3xl font-heading font-bold text-foreground">Controle Orçamentário</h1>
        <p className="text-muted-foreground">Monitore gastos por centro de custo e alocações restantes.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card className="border-l-4 border-l-emerald-500" data-testid="budget-total-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Orçamento Total ({currentYear})</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="budget-total-value">{formatCurrency(total)}</div>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-amber-500" data-testid="budget-committed-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Comprometido</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="budget-committed-value">{formatCurrency(committed)}</div>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-blue-500" data-testid="budget-spent-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Gasto</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="budget-spent-value">{formatCurrency(spent)}</div>
            <p className="text-xs text-muted-foreground mt-1">{utilizationPercent.toFixed(1)}% utilização</p>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-green-500" data-testid="budget-available-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Disponível</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-emerald-600" data-testid="budget-available-value">{formatCurrency(available)}</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card data-testid="budget-chart-card">
          <CardHeader>
            <CardTitle>Utilização por Centro de Custo</CardTitle>
            <CardDescription>Comprometido + Gasto vs Disponível</CardDescription>
          </CardHeader>
          <CardContent>
            {costCenterData.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Wallet className="h-12 w-12 mx-auto mb-3 opacity-50" />
                <p>Nenhum orçamento cadastrado para {currentYear}.</p>
              </div>
            ) : (
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={costCenterData} layout="vertical" margin={{ left: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                    <XAxis type="number" hide />
                    <YAxis dataKey="department" type="category" width={120} tick={{fontSize: 12}} />
                    <Tooltip 
                      cursor={{fill: 'transparent'}} 
                      formatter={(value: number) => formatCurrency(value)}
                    />
                    <Bar dataKey="spent" stackId="a" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} name="Usado" />
                    <Bar dataKey="remaining" stackId="a" fill="hsl(var(--muted))" radius={[0, 4, 4, 0]} name="Disponível" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>

        <Card data-testid="budget-alerts-card">
          <CardHeader>
            <CardTitle>Alertas de Orçamento</CardTitle>
            <CardDescription>Centros de custo próximos do limite.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {criticalAlerts.length === 0 && warningAlerts.length === 0 && (
              <div className="text-center py-8 text-muted-foreground">
                <DollarSign className="h-12 w-12 mx-auto mb-3 opacity-50" />
                <p>Nenhum alerta no momento. Todos os centros de custo estão dentro do orçamento.</p>
              </div>
            )}

            {criticalAlerts.map(cc => (
              <div key={cc.costCenterId} className="flex items-start gap-4 p-4 border rounded-lg bg-red-50 border-red-100" data-testid={`budget-alert-critical-${cc.costCenterId}`}>
                <AlertCircle className="h-5 w-5 text-red-600 mt-0.5" />
                <div className="flex-1">
                  <h4 className="font-medium text-red-900">Crítico: {cc.costCenterName}</h4>
                  <p className="text-sm text-red-700 mt-1">
                    {cc.utilizationPercent.toFixed(0)}% do orçamento utilizado. Apenas {formatCurrency(cc.available)} disponível de {formatCurrency(cc.total)}.
                  </p>
                  <Progress value={Math.min(cc.utilizationPercent, 100)} className="h-2 mt-3 bg-red-200" />
                </div>
                <Badge variant="destructive" className="text-xs">{cc.utilizationPercent.toFixed(0)}%</Badge>
              </div>
            ))}

            {warningAlerts.map(cc => (
              <div key={cc.costCenterId} className="flex items-start gap-4 p-4 border rounded-lg bg-amber-50 border-amber-100" data-testid={`budget-alert-warning-${cc.costCenterId}`}>
                <AlertTriangle className="h-5 w-5 text-amber-600 mt-0.5" />
                <div className="flex-1">
                  <h4 className="font-medium text-amber-900">Aviso: {cc.costCenterName}</h4>
                  <p className="text-sm text-amber-700 mt-1">
                    {cc.utilizationPercent.toFixed(0)}% do orçamento utilizado. Restam {formatCurrency(cc.available)} de {formatCurrency(cc.total)}.
                  </p>
                  <Progress value={cc.utilizationPercent} className="h-2 mt-3 bg-amber-200" />
                </div>
                <Badge className="bg-amber-100 text-amber-800 border-amber-300 text-xs">{cc.utilizationPercent.toFixed(0)}%</Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {costCenterData.length > 0 && (
        <Card data-testid="budget-detail-table">
          <CardHeader>
            <CardTitle>Detalhamento por Centro de Custo</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b text-left text-sm text-muted-foreground bg-muted/30">
                    <th className="px-6 py-3 font-medium">Centro de Custo</th>
                    <th className="px-6 py-3 font-medium text-right">Orçamento</th>
                    <th className="px-6 py-3 font-medium text-right">Comprometido</th>
                    <th className="px-6 py-3 font-medium text-right">Gasto</th>
                    <th className="px-6 py-3 font-medium text-right">Disponível</th>
                    <th className="px-6 py-3 font-medium text-right">Utilização</th>
                  </tr>
                </thead>
                <tbody>
                  {(byCostCenter || []).map(cc => {
                    const pct = cc.utilizationPercent;
                    const colorClass = pct >= 90 ? 'text-red-600 font-bold' : pct >= 70 ? 'text-amber-600 font-bold' : 'text-emerald-600';
                    return (
                      <tr key={cc.costCenterId} className="border-b hover:bg-muted/20" data-testid={`budget-cc-row-${cc.costCenterId}`}>
                        <td className="px-6 py-4">
                          <span className="font-medium text-[#003467]">{cc.costCenterCode}</span>
                          <span className="text-muted-foreground ml-2">{cc.costCenterName}</span>
                        </td>
                        <td className="px-6 py-4 text-right">{formatCurrency(cc.total)}</td>
                        <td className="px-6 py-4 text-right text-amber-600">{formatCurrency(cc.committed)}</td>
                        <td className="px-6 py-4 text-right text-blue-600">{formatCurrency(cc.spent)}</td>
                        <td className="px-6 py-4 text-right text-emerald-600">{formatCurrency(cc.available)}</td>
                        <td className="px-6 py-4 text-right">
                          <span className={colorClass}>{pct.toFixed(1)}%</span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
