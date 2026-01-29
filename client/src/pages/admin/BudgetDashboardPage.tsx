import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle,
  CardDescription 
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar,
  Legend,
  Cell
} from "recharts";
import { 
  DollarSign, 
  TrendingUp, 
  Wallet, 
  PiggyBank,
  Percent,
  ArrowUpDown
} from "lucide-react";
import { budgetsApi, type BudgetSummary, type BudgetByCostCenter, type MonthlyBudgetData } from "@/lib/api";
import { Skeleton } from "@/components/ui/skeleton";

type SortField = 'costCenterName' | 'total' | 'spent' | 'committed' | 'available' | 'utilizationPercent';
type SortDirection = 'asc' | 'desc';

function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

function formatCurrencyShort(value: number): string {
  if (value >= 1000000) {
    return `R$ ${(value / 1000000).toFixed(1)}M`;
  }
  if (value >= 1000) {
    return `R$ ${(value / 1000).toFixed(0)}k`;
  }
  return formatCurrency(value);
}

function getUtilizationColor(percent: number): string {
  if (percent >= 90) return 'text-red-600';
  if (percent >= 70) return 'text-amber-600';
  return 'text-emerald-600';
}

function getUtilizationBgColor(percent: number): string {
  if (percent >= 90) return 'bg-red-500';
  if (percent >= 70) return 'bg-amber-500';
  return 'bg-emerald-500';
}

function getUtilizationBorderColor(percent: number): string {
  if (percent >= 90) return 'border-l-red-500';
  if (percent >= 70) return 'border-l-amber-500';
  return 'border-l-emerald-500';
}

export default function BudgetDashboardPage() {
  const currentYear = new Date().getFullYear();
  const [selectedYear, setSelectedYear] = useState<number>(currentYear);
  const [sortField, setSortField] = useState<SortField>('utilizationPercent');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');

  const { data: summary, isLoading: summaryLoading } = useQuery({
    queryKey: ['budget-summary', selectedYear],
    queryFn: () => budgetsApi.getSummary(selectedYear),
  });

  const { data: costCenterBudgets, isLoading: costCentersLoading } = useQuery({
    queryKey: ['budget-by-cost-center', selectedYear],
    queryFn: () => budgetsApi.getByCostCenter(selectedYear),
  });

  const { data: monthlyEvolution, isLoading: monthlyLoading } = useQuery({
    queryKey: ['budget-monthly-evolution', selectedYear],
    queryFn: () => budgetsApi.getMonthlyEvolution(selectedYear),
  });

  const sortedCostCenterBudgets = useMemo(() => {
    if (!costCenterBudgets) return [];
    return [...costCenterBudgets].sort((a, b) => {
      const aValue = a[sortField];
      const bValue = b[sortField];
      if (typeof aValue === 'string' && typeof bValue === 'string') {
        return sortDirection === 'asc' 
          ? aValue.localeCompare(bValue) 
          : bValue.localeCompare(aValue);
      }
      return sortDirection === 'asc' 
        ? (aValue as number) - (bValue as number) 
        : (bValue as number) - (aValue as number);
    });
  }, [costCenterBudgets, sortField, sortDirection]);

  const top5ByUtilization = useMemo(() => {
    if (!costCenterBudgets) return [];
    return [...costCenterBudgets]
      .sort((a, b) => b.utilizationPercent - a.utilizationPercent)
      .slice(0, 5);
  }, [costCenterBudgets]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
  };

  const years = Array.from({ length: 5 }, (_, i) => currentYear - 2 + i);

  return (
    <div className="space-y-6" data-testid="budget-dashboard-page">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-heading font-bold text-foreground">
            Painel de Controle Orçamentário
          </h1>
          <p className="text-muted-foreground">
            Visão consolidada do orçamento por centro de custo
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Select
            value={String(selectedYear)}
            onValueChange={(value) => setSelectedYear(parseInt(value))}
          >
            <SelectTrigger className="w-[120px]" data-testid="year-selector">
              <SelectValue placeholder="Ano" />
            </SelectTrigger>
            <SelectContent>
              {years.map((year) => (
                <SelectItem key={year} value={String(year)}>
                  {year}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-5">
        <Card className="border-l-4 border-l-[#003467] shadow-sm" data-testid="kpi-total-budget">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Orçamento Total</CardTitle>
            <Wallet className="h-4 w-4 text-[#003467]" />
          </CardHeader>
          <CardContent>
            {summaryLoading ? (
              <Skeleton className="h-8 w-28" />
            ) : (
              <div className="text-2xl font-bold" data-testid="value-total-budget">
                {formatCurrency(summary?.total || 0)}
              </div>
            )}
            <p className="text-xs text-muted-foreground mt-1">
              Todos os centros de custo
            </p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-red-500 shadow-sm" data-testid="kpi-spent-amount">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Valor Gasto</CardTitle>
            <DollarSign className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            {summaryLoading ? (
              <Skeleton className="h-8 w-28" />
            ) : (
              <div className="text-2xl font-bold text-red-600" data-testid="value-spent-amount">
                {formatCurrency(summary?.spent || 0)}
              </div>
            )}
            <p className="text-xs text-muted-foreground mt-1">
              Já pago
            </p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-amber-500 shadow-sm" data-testid="kpi-committed-amount">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Valor Comprometido</CardTitle>
            <TrendingUp className="h-4 w-4 text-amber-600" />
          </CardHeader>
          <CardContent>
            {summaryLoading ? (
              <Skeleton className="h-8 w-28" />
            ) : (
              <div className="text-2xl font-bold text-amber-600" data-testid="value-committed-amount">
                {formatCurrency(summary?.committed || 0)}
              </div>
            )}
            <p className="text-xs text-muted-foreground mt-1">
              Em requisições pendentes
            </p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-[#3DDE59] shadow-sm" data-testid="kpi-available-balance">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Saldo Disponível</CardTitle>
            <PiggyBank className="h-4 w-4 text-[#3DDE59]" />
          </CardHeader>
          <CardContent>
            {summaryLoading ? (
              <Skeleton className="h-8 w-28" />
            ) : (
              <div className="text-2xl font-bold text-[#3DDE59]" data-testid="value-available-balance">
                {formatCurrency(summary?.available || 0)}
              </div>
            )}
            <p className="text-xs text-muted-foreground mt-1">
              Livre para uso
            </p>
          </CardContent>
        </Card>

        <Card 
          className={`border-l-4 shadow-sm ${getUtilizationBorderColor(summary?.utilizationPercent || 0)}`}
          data-testid="kpi-utilization"
        >
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Utilização Geral</CardTitle>
            <Percent className={`h-4 w-4 ${getUtilizationColor(summary?.utilizationPercent || 0)}`} />
          </CardHeader>
          <CardContent>
            {summaryLoading ? (
              <Skeleton className="h-8 w-20" />
            ) : (
              <div 
                className={`text-2xl font-bold ${getUtilizationColor(summary?.utilizationPercent || 0)}`}
                data-testid="value-utilization-percent"
              >
                {(summary?.utilizationPercent || 0).toFixed(1)}%
              </div>
            )}
            <Progress 
              value={Math.min(summary?.utilizationPercent || 0, 100)} 
              className="h-2 mt-2"
            />
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="shadow-sm" data-testid="monthly-evolution-chart">
          <CardHeader>
            <CardTitle>Evolução Mensal do Orçamento</CardTitle>
            <CardDescription>
              Tendência de gastos ao longo do ano de {selectedYear}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {monthlyLoading ? (
              <Skeleton className="h-[300px] w-full" />
            ) : (
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart 
                    data={monthlyEvolution} 
                    margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis 
                      dataKey="monthName" 
                      axisLine={false} 
                      tickLine={false}
                    />
                    <YAxis 
                      axisLine={false} 
                      tickLine={false} 
                      tickFormatter={(val) => formatCurrencyShort(val)}
                    />
                    <Tooltip 
                      formatter={(val: number, name: string) => {
                        const labels: Record<string, string> = {
                          total: 'Orçamento Total',
                          spent: 'Gasto',
                          committed: 'Comprometido'
                        };
                        return [formatCurrency(val), labels[name] || name];
                      }}
                      contentStyle={{ 
                        borderRadius: "8px", 
                        border: "none", 
                        boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)" 
                      }}
                    />
                    <Legend 
                      formatter={(value: string) => {
                        const labels: Record<string, string> = {
                          total: 'Orçamento',
                          spent: 'Gasto',
                          committed: 'Comprometido'
                        };
                        return labels[value] || value;
                      }}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="total" 
                      stroke="#003467" 
                      strokeWidth={2}
                      dot={{ fill: '#003467', strokeWidth: 2 }}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="spent" 
                      stroke="#ef4444" 
                      strokeWidth={2}
                      dot={{ fill: '#ef4444', strokeWidth: 2 }}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="committed" 
                      stroke="#f59e0b" 
                      strokeWidth={2}
                      dot={{ fill: '#f59e0b', strokeWidth: 2 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="shadow-sm" data-testid="cost-center-comparison-chart">
          <CardHeader>
            <CardTitle>Top 5 Centros de Custo por Utilização</CardTitle>
            <CardDescription>
              Comparativo de orçamento vs gasto
            </CardDescription>
          </CardHeader>
          <CardContent>
            {costCentersLoading ? (
              <Skeleton className="h-[300px] w-full" />
            ) : (
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart 
                    data={top5ByUtilization} 
                    layout="vertical"
                    margin={{ top: 20, right: 30, left: 100, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} />
                    <XAxis 
                      type="number" 
                      axisLine={false} 
                      tickLine={false}
                      tickFormatter={(val) => formatCurrencyShort(val)}
                    />
                    <YAxis 
                      type="category" 
                      dataKey="costCenterName" 
                      axisLine={false} 
                      tickLine={false}
                      width={90}
                      tick={{ fontSize: 12 }}
                    />
                    <Tooltip 
                      formatter={(val: number, name: string) => {
                        const labels: Record<string, string> = {
                          total: 'Orçamento',
                          spent: 'Gasto'
                        };
                        return [formatCurrency(val), labels[name] || name];
                      }}
                      contentStyle={{ 
                        borderRadius: "8px", 
                        border: "none", 
                        boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)" 
                      }}
                    />
                    <Legend 
                      formatter={(value: string) => {
                        const labels: Record<string, string> = {
                          total: 'Orçamento',
                          spent: 'Gasto'
                        };
                        return labels[value] || value;
                      }}
                    />
                    <Bar dataKey="total" fill="#003467" name="total" radius={[0, 4, 4, 0]} />
                    <Bar dataKey="spent" fill="#3DDE59" name="spent" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card className="shadow-sm" data-testid="budget-by-cost-center-table">
        <CardHeader>
          <CardTitle>Orçamento por Centro de Custo</CardTitle>
          <CardDescription>
            Detalhamento completo de todos os centros de custo
          </CardDescription>
        </CardHeader>
        <CardContent>
          {costCentersLoading ? (
            <div className="space-y-2">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead 
                      className="cursor-pointer hover:bg-muted/50"
                      onClick={() => handleSort('costCenterName')}
                    >
                      <div className="flex items-center gap-1">
                        Centro de Custo
                        <ArrowUpDown className="h-3 w-3" />
                      </div>
                    </TableHead>
                    <TableHead 
                      className="text-right cursor-pointer hover:bg-muted/50"
                      onClick={() => handleSort('total')}
                    >
                      <div className="flex items-center justify-end gap-1">
                        Orçamento
                        <ArrowUpDown className="h-3 w-3" />
                      </div>
                    </TableHead>
                    <TableHead 
                      className="text-right cursor-pointer hover:bg-muted/50"
                      onClick={() => handleSort('spent')}
                    >
                      <div className="flex items-center justify-end gap-1">
                        Gasto
                        <ArrowUpDown className="h-3 w-3" />
                      </div>
                    </TableHead>
                    <TableHead 
                      className="text-right cursor-pointer hover:bg-muted/50"
                      onClick={() => handleSort('committed')}
                    >
                      <div className="flex items-center justify-end gap-1">
                        Comprometido
                        <ArrowUpDown className="h-3 w-3" />
                      </div>
                    </TableHead>
                    <TableHead 
                      className="text-right cursor-pointer hover:bg-muted/50"
                      onClick={() => handleSort('available')}
                    >
                      <div className="flex items-center justify-end gap-1">
                        Disponível
                        <ArrowUpDown className="h-3 w-3" />
                      </div>
                    </TableHead>
                    <TableHead 
                      className="cursor-pointer hover:bg-muted/50"
                      onClick={() => handleSort('utilizationPercent')}
                    >
                      <div className="flex items-center gap-1">
                        Utilização
                        <ArrowUpDown className="h-3 w-3" />
                      </div>
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sortedCostCenterBudgets.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                        Nenhum orçamento encontrado para o ano selecionado
                      </TableCell>
                    </TableRow>
                  ) : (
                    sortedCostCenterBudgets.map((budget) => (
                      <TableRow 
                        key={budget.costCenterId}
                        data-testid={`budget-row-${budget.costCenterId}`}
                      >
                        <TableCell className="font-medium">
                          <div>
                            <span>{budget.costCenterName}</span>
                            {budget.costCenterCode && (
                              <span className="text-muted-foreground text-xs ml-2">
                                ({budget.costCenterCode})
                              </span>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="text-right font-medium">
                          {formatCurrency(budget.total)}
                        </TableCell>
                        <TableCell className="text-right text-red-600">
                          {formatCurrency(budget.spent)}
                        </TableCell>
                        <TableCell className="text-right text-amber-600">
                          {formatCurrency(budget.committed)}
                        </TableCell>
                        <TableCell className="text-right text-emerald-600">
                          {formatCurrency(budget.available)}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <div className="w-20 h-2 bg-muted rounded-full overflow-hidden">
                              <div 
                                className={`h-full rounded-full ${getUtilizationBgColor(budget.utilizationPercent)}`}
                                style={{ width: `${Math.min(budget.utilizationPercent, 100)}%` }}
                              />
                            </div>
                            <span className={`text-sm font-medium ${getUtilizationColor(budget.utilizationPercent)}`}>
                              {budget.utilizationPercent.toFixed(1)}%
                            </span>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
