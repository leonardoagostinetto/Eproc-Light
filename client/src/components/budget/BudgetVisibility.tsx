import { useState, useEffect, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { AlertTriangle, AlertCircle, TrendingDown, Wallet, DollarSign, CheckCircle2, Ban } from "lucide-react";
import { budgetsApi, BudgetCalculation } from "@/lib/api";

interface BudgetVisibilityProps {
  costCenterId: string | null;
  estimatedValue: number;
  currency?: string;
  onBudgetCalculated?: (result: BudgetCalculation) => void;
  isBlocked?: boolean;
}

export function BudgetVisibility({ costCenterId, estimatedValue, currency = "BRL", onBudgetCalculated, isBlocked }: BudgetVisibilityProps) {
  const [calculation, setCalculation] = useState<BudgetCalculation | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const formatCurrency = useCallback((value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: currency,
    }).format(value);
  }, [currency]);

  useEffect(() => {
    if (!costCenterId) {
      setCalculation(null);
      return;
    }

    const fetchBudgetCalculation = async () => {
      setLoading(true);
      setError(null);
      try {
        const result = await budgetsApi.calculate(costCenterId, estimatedValue || 0);
        setCalculation(result);
        onBudgetCalculated?.(result);
      } catch (err) {
        console.error("Error calculating budget:", err);
        setError("Não foi possível calcular o impacto no orçamento");
        setCalculation(null);
      } finally {
        setLoading(false);
      }
    };

    const debounceTimer = setTimeout(fetchBudgetCalculation, 300);
    return () => clearTimeout(debounceTimer);
  }, [costCenterId, estimatedValue]);

  if (!costCenterId) {
    return null;
  }

  if (loading) {
    return (
      <Card className="border-2 border-dashed border-gray-200" data-testid="budget-visibility-loading">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
            <Wallet className="h-4 w-4" />
            Calculando orçamento...
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-3 gap-3">
            <Skeleton className="h-16" />
            <Skeleton className="h-16" />
            <Skeleton className="h-16" />
          </div>
          <Skeleton className="h-2" />
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Alert variant="destructive" data-testid="budget-visibility-error">
        <AlertCircle className="h-4 w-4" />
        <AlertTitle>Erro</AlertTitle>
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    );
  }

  if (!calculation) {
    return null;
  }

  const getWarningStyles = () => {
    switch (calculation.warningLevel) {
      case 'critical':
        return {
          borderColor: 'border-red-300',
          bgColor: 'bg-red-50',
          progressColor: 'bg-red-500',
          textColor: 'text-red-700',
          icon: AlertCircle,
          headerBg: 'bg-red-100'
        };
      case 'warning':
        return {
          borderColor: 'border-amber-300',
          bgColor: 'bg-amber-50',
          progressColor: 'bg-amber-500',
          textColor: 'text-amber-700',
          icon: AlertTriangle,
          headerBg: 'bg-amber-100'
        };
      default:
        return {
          borderColor: 'border-emerald-200',
          bgColor: 'bg-emerald-50/50',
          progressColor: 'bg-[#3DDE59]',
          textColor: 'text-emerald-700',
          icon: CheckCircle2,
          headerBg: 'bg-emerald-50'
        };
    }
  };

  const styles = getWarningStyles();
  const IconComponent = styles.icon;
  const utilizationCapped = Math.min(calculation.utilizationPercent, 100);

  return (
    <div className="space-y-3" data-testid="budget-visibility">
      <Card className={`border-2 ${styles.borderColor} ${styles.bgColor} transition-all duration-300`}>
        <CardHeader className={`pb-2 ${styles.headerBg} rounded-t-lg`}>
          <CardTitle className={`text-sm font-bold ${styles.textColor} flex items-center gap-2`}>
            <Wallet className="h-4 w-4" />
            Controle Orçamentário
            {calculation.warningLevel !== 'none' && (
              <IconComponent className="h-4 w-4 ml-auto" />
            )}
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-4 space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div className="bg-white rounded-lg p-3 border shadow-sm" data-testid="budget-current-available">
              <div className="text-xs text-muted-foreground font-medium uppercase">Saldo Disponível</div>
              <div className="text-lg font-bold text-[#003467] mt-1">
                {formatCurrency(calculation.currentAvailable)}
              </div>
            </div>

            <div className="bg-white rounded-lg p-3 border shadow-sm" data-testid="budget-request-value">
              <div className="text-xs text-muted-foreground font-medium uppercase flex items-center gap-1">
                <TrendingDown className="h-3 w-3" />
                Valor Requisição
              </div>
              <div className={`text-lg font-bold mt-1 ${estimatedValue > 0 ? 'text-amber-600' : 'text-gray-400'}`}>
                {estimatedValue > 0 ? `- ${formatCurrency(estimatedValue)}` : formatCurrency(0)}
              </div>
            </div>

            <div className={`bg-white rounded-lg p-3 border shadow-sm ${calculation.exceedsBudget ? 'border-red-300 bg-red-50' : ''}`} data-testid="budget-after-request">
              <div className="text-xs text-muted-foreground font-medium uppercase">Saldo Após Requisição</div>
              <div className={`text-lg font-bold mt-1 ${calculation.exceedsBudget ? 'text-red-600' : 'text-emerald-600'}`}>
                {formatCurrency(calculation.afterRequest)}
              </div>
            </div>

            <div className="bg-white rounded-lg p-3 border shadow-sm" data-testid="budget-utilization">
              <div className="text-xs text-muted-foreground font-medium uppercase">Utilização</div>
              <div className={`text-lg font-bold mt-1 ${styles.textColor}`}>
                {calculation.utilizationPercent.toFixed(1)}%
              </div>
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Progresso do Orçamento</span>
              <span className={styles.textColor}>{calculation.utilizationPercent.toFixed(1)}% utilizado</span>
            </div>
            <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
              <div 
                className={`h-full ${styles.progressColor} transition-all duration-500 rounded-full`}
                style={{ width: `${utilizationCapped}%` }}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {calculation.warningLevel === 'warning' && (
        <Alert className="border-amber-300 bg-amber-50" data-testid="budget-warning-alert">
          <AlertTriangle className="h-4 w-4 text-amber-600" />
          <AlertTitle className="text-amber-800 font-bold">Atenção: Limite de Orçamento Próximo</AlertTitle>
          <AlertDescription className="text-amber-700">
            A utilização do orçamento está acima de 80%. Considere revisar os gastos ou solicitar aprovação de exceção.
          </AlertDescription>
        </Alert>
      )}

      {calculation.warningLevel === 'critical' && !isBlocked && (
        <Alert className="border-red-300 bg-red-50" data-testid="budget-critical-alert">
          <AlertCircle className="h-4 w-4 text-red-600" />
          <AlertTitle className="text-red-800 font-bold">
            {calculation.exceedsBudget ? 'Orçamento Excedido!' : 'Limite Crítico Atingido!'}
          </AlertTitle>
          <AlertDescription className="text-red-700">
            {calculation.exceedsBudget 
              ? `Esta requisição excede o orçamento disponível em ${formatCurrency(Math.abs(calculation.afterRequest))}. Será necessária aprovação especial.`
              : 'A utilização do orçamento atingiu o limite crítico. Novas requisições podem requerer aprovação extra.'
            }
          </AlertDescription>
        </Alert>
      )}

      {isBlocked && calculation.exceedsBudget && (
        <Alert className="border-red-500 bg-red-100" data-testid="budget-blocked-alert">
          <Ban className="h-4 w-4 text-red-700" />
          <AlertTitle className="text-red-900 font-bold">Submissão Bloqueada</AlertTitle>
          <AlertDescription className="text-red-800">
            Esta requisição não pode ser enviada porque excede o orçamento disponível em {formatCurrency(Math.abs(calculation.afterRequest))}.
            O bloqueio automático está ativado nas configurações de orçamento da organização.
            Reduza o valor estimado ou entre em contato com o administrador.
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
}

export default BudgetVisibility;
