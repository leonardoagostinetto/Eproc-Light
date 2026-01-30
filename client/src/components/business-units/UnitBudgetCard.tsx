import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { DollarSign, TrendingUp, PiggyBank, Wallet, AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";
import type { BusinessUnitBudgetSummary } from "@/lib/api";

interface UnitBudgetCardProps {
  budget: BusinessUnitBudgetSummary;
  showChildren?: boolean;
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

function getStatusColor(percent: number) {
  if (percent >= 90) return "text-red-600";
  if (percent >= 70) return "text-amber-600";
  return "text-[#3DDE59]";
}

function getProgressColor(percent: number) {
  if (percent >= 90) return "bg-red-500";
  if (percent >= 70) return "bg-amber-500";
  return "bg-[#3DDE59]";
}

function getBorderColor(percent: number) {
  if (percent >= 90) return "border-l-red-500";
  if (percent >= 70) return "border-l-amber-500";
  return "border-l-[#3DDE59]";
}

export default function UnitBudgetCard({ budget, showChildren = false }: UnitBudgetCardProps) {
  return (
    <div className="space-y-4" data-testid="unit-budget-card">
      <div className="grid gap-4 md:grid-cols-4">
        <Card className="border-l-4 border-l-[#003467]" data-testid="budget-total">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Orçamento Total</CardTitle>
            <Wallet className="h-4 w-4 text-[#003467]" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(budget.total)}</div>
            <p className="text-xs text-muted-foreground">Valor alocado para esta unidade</p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-amber-500" data-testid="budget-allocated">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Comprometido</CardTitle>
            <TrendingUp className="h-4 w-4 text-amber-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-amber-600">{formatCurrency(budget.allocated)}</div>
            <p className="text-xs text-muted-foreground">Em requisições pendentes</p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-red-500" data-testid="budget-spent">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Gasto</CardTitle>
            <DollarSign className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{formatCurrency(budget.spent)}</div>
            <p className="text-xs text-muted-foreground">Já executado</p>
          </CardContent>
        </Card>

        <Card className={cn("border-l-4", getBorderColor(budget.utilizationPercent))} data-testid="budget-available">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Disponível</CardTitle>
            <PiggyBank className={cn("h-4 w-4", getStatusColor(budget.utilizationPercent))} />
          </CardHeader>
          <CardContent>
            <div className={cn("text-2xl font-bold", getStatusColor(budget.utilizationPercent))}>
              {formatCurrency(budget.available)}
            </div>
            <div className="flex items-center gap-2 mt-2">
              <Progress
                value={Math.min(budget.utilizationPercent, 100)}
                className="h-2"
              />
              <span className={cn("text-sm font-medium", getStatusColor(budget.utilizationPercent))}>
                {budget.utilizationPercent.toFixed(1)}%
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      {budget.utilizationPercent >= 90 && (
        <div className="flex items-center gap-2 p-4 bg-red-50 border border-red-200 rounded-lg" data-testid="budget-alert">
          <AlertTriangle className="h-5 w-5 text-red-600" />
          <div>
            <p className="font-medium text-red-800">Alerta de Orçamento</p>
            <p className="text-sm text-red-600">
              Esta unidade atingiu {budget.utilizationPercent.toFixed(1)}% do orçamento disponível.
            </p>
          </div>
        </div>
      )}

      {showChildren && budget.childrenBudget && budget.childrenBudget.length > 0 && (
        <Card data-testid="children-budget">
          <CardHeader>
            <CardTitle className="text-base">Orçamento das Subunidades</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {budget.childrenBudget.map((child) => (
                <div key={child.unitId} className="flex items-center gap-4" data-testid={`child-budget-${child.unitId}`}>
                  <span className="font-medium w-40 truncate">{child.unitName}</span>
                  <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                    <div
                      className={cn("h-full rounded-full", getProgressColor(child.utilizationPercent))}
                      style={{ width: `${Math.min(child.utilizationPercent, 100)}%` }}
                    />
                  </div>
                  <span className="text-sm text-muted-foreground w-24 text-right">
                    {formatCurrency(child.spent)} / {formatCurrency(child.total)}
                  </span>
                  <span className={cn("text-sm font-medium w-16 text-right", getStatusColor(child.utilizationPercent))}>
                    {child.utilizationPercent.toFixed(1)}%
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
