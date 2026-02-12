import React, { useState, useEffect, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Slider } from "@/components/ui/slider";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  ArrowLeft,
  CheckCircle,
  XCircle,
  Building2,
  Calendar,
  Truck,
  DollarSign,
  FileText,
  Star,
  Download,
  TrendingDown,
  Package,
  Clock,
  Shield,
  Award,
  BarChart3,
} from "lucide-react";
import { Link, useRoute, useLocation } from "wouter";
import { requestsApi, proposalsApi, companiesApi, evaluationsApi, priceHistoryApi, type BenchmarkResponse } from "@/lib/api";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { formatCNPJ, BRAZILIAN_STATES } from "@shared/fiscal";
import { analyzeProposals, ComparisonResult, calculateBenchmarkComparison, type BenchmarkData } from "@/lib/comparisonEngine";

type ProposalStatus = "submitted" | "under_review" | "accepted" | "rejected";

interface Request {
  id: string;
  code: string;
  title: string;
  description: string | null;
  currency: string;
}

interface Proposal {
  id: string;
  code: string;
  requestId: string;
  companyId: string;
  currency: string;
  paymentTerms: string | null;
  validUntil: string | null;
  freightType: string | null;
  freightCost: string | null;
  remarks: string | null;
  totalAmount: string;
  totalIcms: string | null;
  totalIpi: string | null;
  status: ProposalStatus;
  createdAt: string;
  submittedAt: string | null;
}

interface Company {
  id: string;
  name: string;
  location: string | null;
  rating: string | null;
  verified: boolean;
  cnpj: string | null;
  stateCode: string | null;
}

interface ProposalItem {
  id: number;
  proposalId: string;
  requestItemId: number;
  unitPrice: string;
  quantity: number;
  brandModel: string | null;
  leadTime: string | null;
  notes: string | null;
  totalPrice: string;
  ncmCode: string | null;
  icmsRate: string | null;
}

interface RequestItem {
  id: number;
  name: string;
  description: string | null;
  unit: string;
  quantity: number;
  ncmCode: string | null;
}

interface Evaluation {
  id: string;
  proposalId: string;
  priceScore: number;
  qualityScore: number;
  deliveryScore: number;
  technicalScore: number;
  priceWeight: number;
  qualityWeight: number;
  deliveryWeight: number;
  technicalWeight: number;
  overallScore: string;
  recommendation: string | null;
  notes: string | null;
}

interface EvaluationForm {
  priceScore: number;
  qualityScore: number;
  deliveryScore: number;
  technicalScore: number;
  priceWeight: number;
  qualityWeight: number;
  deliveryWeight: number;
  technicalWeight: number;
  recommendation: string;
  notes: string;
}

const statusConfig: Record<ProposalStatus, { label: string; className: string }> = {
  submitted: { label: "Enviada", className: "bg-blue-100 text-blue-700 border-blue-200" },
  under_review: { label: "Em Análise", className: "bg-amber-100 text-amber-700 border-amber-200" },
  accepted: { label: "Aceita", className: "bg-emerald-100 text-emerald-700 border-emerald-200" },
  rejected: { label: "Rejeitada", className: "bg-red-100 text-red-700 border-red-200" },
};

const defaultEvaluationForm: EvaluationForm = {
  priceScore: 5,
  qualityScore: 5,
  deliveryScore: 5,
  technicalScore: 5,
  priceWeight: 40,
  qualityWeight: 30,
  deliveryWeight: 15,
  technicalWeight: 15,
  recommendation: "neutral",
  notes: "",
};

export default function CompareProposalsPage() {
  const [, params] = useRoute("/requests/:id/compare");
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const requestId = params?.id || "";

  const [request, setRequest] = useState<Request | null>(null);
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [companies, setCompanies] = useState<Record<string, Company>>({});
  const [requestItems, setRequestItems] = useState<RequestItem[]>([]);
  const [proposalItems, setProposalItems] = useState<Record<string, ProposalItem[]>>({});
  const [evaluations, setEvaluations] = useState<Record<string, Evaluation>>({});
  const [evaluationForms, setEvaluationForms] = useState<Record<string, EvaluationForm>>({});
  const [loading, setLoading] = useState(true);
  const [submittingEvaluation, setSubmittingEvaluation] = useState<string | null>(null);
  const [updatingStatus, setUpdatingStatus] = useState<string | null>(null);
  const [comparisonResult, setComparisonResult] = useState<ComparisonResult | null>(null);
  const [benchmarkData, setBenchmarkData] = useState<Record<number, BenchmarkData>>({});

  useEffect(() => {
    async function fetchData() {
      if (!requestId) return;

      try {
        setLoading(true);

        const requestData = await requestsApi.get(requestId) as Request;
        setRequest(requestData);

        const [proposalsData, requestItemsData] = await Promise.all([
          proposalsApi.list({ requestId }) as Promise<Proposal[]>,
          requestsApi.getItems(requestId) as Promise<RequestItem[]>,
        ]);

        setProposals(proposalsData);
        setRequestItems(requestItemsData);

        const companyPromises = proposalsData.map((p) =>
          companiesApi.get(p.companyId) as Promise<Company>
        );
        const companiesData = await Promise.all(companyPromises);
        const companiesMap: Record<string, Company> = {};
        companiesData.forEach((c) => {
          companiesMap[c.id] = c;
        });
        setCompanies(companiesMap);

        const itemsPromises = proposalsData.map((p) =>
          proposalsApi.getItems(p.id) as Promise<ProposalItem[]>
        );
        const allItems = await Promise.all(itemsPromises);
        const itemsMap: Record<string, ProposalItem[]> = {};
        proposalsData.forEach((p, i) => {
          itemsMap[p.id] = allItems[i];
        });
        setProposalItems(itemsMap);

        const evaluationPromises = proposalsData.map((p) =>
          evaluationsApi.getByProposal(p.id).catch(() => null) as Promise<Evaluation | null>
        );
        const evalsData = await Promise.all(evaluationPromises);
        const evalsMap: Record<string, Evaluation> = {};
        const formsMap: Record<string, EvaluationForm> = {};
        proposalsData.forEach((p, i) => {
          if (evalsData[i]) {
            evalsMap[p.id] = evalsData[i]!;
            formsMap[p.id] = {
              priceScore: evalsData[i]!.priceScore,
              qualityScore: evalsData[i]!.qualityScore,
              deliveryScore: evalsData[i]!.deliveryScore,
              technicalScore: evalsData[i]!.technicalScore,
              priceWeight: evalsData[i]!.priceWeight,
              qualityWeight: evalsData[i]!.qualityWeight,
              deliveryWeight: evalsData[i]!.deliveryWeight,
              technicalWeight: evalsData[i]!.technicalWeight,
              recommendation: evalsData[i]!.recommendation || "neutral",
              notes: evalsData[i]!.notes || "",
            };
          } else {
            formsMap[p.id] = { ...defaultEvaluationForm };
          }
        });
        setEvaluations(evalsMap);
        setEvaluationForms(formsMap);

        const analysisResult = analyzeProposals(
          proposalsData,
          itemsMap,
          requestItemsData,
          companiesMap
        );
        setComparisonResult(analysisResult);
        
        // Fetch benchmark data for each request item (RF-34)
        const benchmarkMap: Record<number, BenchmarkData> = {};
        await Promise.all(
          requestItemsData.map(async (item) => {
            try {
              const benchmark = await priceHistoryApi.getBenchmark({
                ncmCode: item.ncmCode || undefined,
                itemName: item.name,
              });
              benchmarkMap[item.id] = benchmark;
            } catch {
              benchmarkMap[item.id] = {
                avgHistoricalPrice: null,
                minHistoricalPrice: null,
                maxHistoricalPrice: null,
                sampleCount: 0,
                hasData: false,
              };
            }
          })
        );
        setBenchmarkData(benchmarkMap);
      } catch (error) {
        console.error("Error fetching comparison data:", error);
        toast({
          title: "Erro",
          description: "Não foi possível carregar os dados para comparação.",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, [requestId, toast]);

  const formatCurrency = (value: string | number, currency: string = "BRL") => {
    const numValue = typeof value === "string" ? parseFloat(value) : value;
    return numValue.toLocaleString("pt-BR", { style: "currency", currency });
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return "—";
    return format(new Date(dateString), "dd/MM/yyyy");
  };

  const lowestPrices = useMemo(() => {
    const pricesMap: Record<number, number> = {};
    requestItems.forEach((item) => {
      let minPrice = Infinity;
      proposals.forEach((proposal) => {
        const pItems = proposalItems[proposal.id] || [];
        const pItem = pItems.find((pi) => pi.requestItemId === item.id);
        if (pItem) {
          const price = parseFloat(pItem.unitPrice);
          if (price < minPrice) minPrice = price;
        }
      });
      if (minPrice !== Infinity) pricesMap[item.id] = minPrice;
    });
    return pricesMap;
  }, [requestItems, proposals, proposalItems]);

  const calculateOverallScore = (form: EvaluationForm) => {
    const totalWeight = form.priceWeight + form.qualityWeight + form.deliveryWeight + form.technicalWeight;
    if (totalWeight === 0) return 0;
    return (
      (form.priceScore * form.priceWeight +
        form.qualityScore * form.qualityWeight +
        form.deliveryScore * form.deliveryWeight +
        form.technicalScore * form.technicalWeight) /
      totalWeight
    );
  };

  const updateEvaluationForm = (proposalId: string, field: keyof EvaluationForm, value: any) => {
    setEvaluationForms((prev) => ({
      ...prev,
      [proposalId]: {
        ...prev[proposalId],
        [field]: value,
      },
    }));
  };

  const handleSubmitEvaluation = async (proposalId: string) => {
    const form = evaluationForms[proposalId];
    if (!form) return;

    try {
      setSubmittingEvaluation(proposalId);
      const overallScore = calculateOverallScore(form);

      await evaluationsApi.create({
        proposalId,
        evaluatedById: "demo-user-id",
        priceScore: form.priceScore,
        qualityScore: form.qualityScore,
        deliveryScore: form.deliveryScore,
        technicalScore: form.technicalScore,
        priceWeight: form.priceWeight,
        qualityWeight: form.qualityWeight,
        deliveryWeight: form.deliveryWeight,
        technicalWeight: form.technicalWeight,
        overallScore: overallScore.toFixed(2),
        recommendation: form.recommendation,
        notes: form.notes,
      });

      toast({
        title: "Sucesso",
        description: "Avaliação salva com sucesso!",
      });

      const newEval = await evaluationsApi.getByProposal(proposalId) as Evaluation;
      setEvaluations((prev) => ({ ...prev, [proposalId]: newEval }));
    } catch (error) {
      console.error("Error submitting evaluation:", error);
      toast({
        title: "Erro",
        description: "Não foi possível salvar a avaliação.",
        variant: "destructive",
      });
    } finally {
      setSubmittingEvaluation(null);
    }
  };

  const handleStatusUpdate = async (proposalId: string, newStatus: ProposalStatus) => {
    try {
      setUpdatingStatus(proposalId);
      await proposalsApi.evaluate(proposalId, newStatus);
      setProposals((prev) =>
        prev.map((p) => (p.id === proposalId ? { ...p, status: newStatus } : p))
      );
      toast({
        title: "Sucesso",
        description: newStatus === "accepted" ? "Proposta aceita!" : "Proposta rejeitada.",
      });
    } catch (error) {
      console.error("Error updating proposal status:", error);
      toast({
        title: "Erro",
        description: "Não foi possível atualizar o status.",
        variant: "destructive",
      });
    } finally {
      setUpdatingStatus(null);
    }
  };

  const handleExportCSV = () => {
    if (!request || proposals.length === 0) return;
    const BOM = "\uFEFF";
    const lines: string[] = [];
    lines.push("Comparação de Propostas - " + request.code + " - " + request.title);
    lines.push("");
    const header = ["Fornecedor", "CNPJ", "Valor Total (" + (request.currency || "BRL") + ")", "ICMS Total", "IPI Total", "Frete", "Custo Frete", "Cond. Pagamento", "Status"];
    lines.push(header.join(";"));
    for (const p of proposals) {
      const company = companies[p.companyId];
      lines.push([
        company?.name || p.companyId,
        company?.cnpj || "",
        Number(p.totalAmount || 0).toFixed(2),
        Number(p.totalIcms || 0).toFixed(2),
        Number(p.totalIpi || 0).toFixed(2),
        p.freightType || "",
        p.freightCost || "0",
        p.paymentTerms || "",
        statusConfig[p.status]?.label || p.status,
      ].map(v => `"${v}"`).join(";"));
    }
    if (comparisonResult) {
      lines.push("");
      lines.push("Análise Comparativa");
      lines.push("Fornecedor;Valor Total;Score Preço;Score Cobertura;Economia Potencial");
      comparisonResult.proposalAnalysis.forEach((a: any) => {
        const company = companies[a.companyId];
        lines.push([
          company?.name || a.companyId,
          Number(a.totalAmount || 0).toFixed(2),
          a.priceScore?.toFixed(2) || "N/A",
          a.coverageScore?.toFixed(2) || "N/A",
          a.isLowestPrice ? "Menor Preço" : "",
        ].map(v => `"${v}"`).join(";"));
      });
      lines.push("");
      lines.push(`Economia Potencial;${comparisonResult.summary.potentialSavings.toFixed(2)}`);
      lines.push(`Variação Média de Preço;${comparisonResult.summary.averagePriceVariance.toFixed(2)}%`);
    }
    const blob = new Blob([BOM + lines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `comparacao_${request.code}_${new Date().toISOString().split("T")[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast({ title: "Exportado", description: "Arquivo CSV gerado com sucesso." });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]" data-testid="loading-spinner">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#003467]"></div>
      </div>
    );
  }

  if (!request) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
        <p className="text-muted-foreground">Requisição não encontrada.</p>
        <Link href="/requests">
          <Button variant="outline">Voltar para Requisições</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="compare-proposals-page">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Link href="/requests">
            <Button variant="ghost" size="icon" data-testid="button-back">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="font-mono text-xs" data-testid="text-request-code">
                {request.code}
              </Badge>
              <Badge className="bg-[#003467] text-white">
                {proposals.length} {proposals.length === 1 ? "proposta" : "propostas"}
              </Badge>
            </div>
            <h1 className="text-2xl font-heading font-bold text-foreground mt-1" data-testid="text-request-title">
              {request.title}
            </h1>
          </div>
        </div>
        <Button variant="outline" className="gap-2" data-testid="button-export" onClick={handleExportCSV}>
          <Download className="h-4 w-4" /> Exportar Comparação
        </Button>
      </div>

      {proposals.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <FileText className="h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-lg font-medium text-muted-foreground">
              Nenhuma proposta recebida ainda.
            </p>
          </CardContent>
        </Card>
      ) : (
        <>
          {comparisonResult && (
            <Card className="shadow-sm border-2 border-[#003467]/20" data-testid="card-analysis-summary">
              <CardHeader className="pb-2">
                <CardTitle className="text-lg flex items-center gap-2">
                  <BarChart3 className="h-5 w-5 text-[#003467]" />
                  Resumo da Análise
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="bg-blue-50 rounded-lg p-4 text-center" data-testid="stat-total-proposals">
                    <div className="text-3xl font-bold text-[#003467]">
                      {comparisonResult.totalProposals}
                    </div>
                    <div className="text-sm text-muted-foreground">Propostas Recebidas</div>
                  </div>
                  <div className="bg-green-50 rounded-lg p-4 text-center" data-testid="stat-potential-savings">
                    <div className="text-3xl font-bold text-green-600">
                      {formatCurrency(comparisonResult.summary.potentialSavings)}
                    </div>
                    <div className="text-sm text-muted-foreground flex items-center justify-center gap-1">
                      <TrendingDown className="h-3 w-3" />
                      Economia Potencial
                    </div>
                  </div>
                  <div className="bg-amber-50 rounded-lg p-4 text-center" data-testid="stat-price-variance">
                    <div className="text-3xl font-bold text-amber-600">
                      {comparisonResult.summary.averagePriceVariance.toFixed(1)}%
                    </div>
                    <div className="text-sm text-muted-foreground">Variação Média de Preços</div>
                  </div>
                  <div className="bg-emerald-50 rounded-lg p-4 text-center border-2 border-emerald-200" data-testid="stat-best-proposal">
                    <div className="text-lg font-bold text-emerald-600 truncate">
                      {comparisonResult.proposalAnalysis.find(p => p.overallRank === 1)?.companyName || "—"}
                    </div>
                    <div className="text-sm text-muted-foreground flex items-center justify-center gap-1">
                      <Award className="h-3 w-3" />
                      Melhor Proposta Geral
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {comparisonResult && comparisonResult.proposalAnalysis.length > 0 && (
            <Card className="shadow-sm" data-testid="card-automatic-ranking">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Award className="h-5 w-5 text-amber-500" />
                  Classificação Automática
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ScrollArea className="w-full">
                  <div className="flex gap-4 pb-4">
                    {[...comparisonResult.proposalAnalysis]
                      .sort((a, b) => a.overallRank - b.overallRank)
                      .map((analysis) => {
                        const proposal = proposals.find(p => p.id === analysis.proposalId);
                        const company = proposal ? companies[proposal.companyId] : null;
                        const rankBadge = analysis.overallRank === 1 ? "🥇" : analysis.overallRank === 2 ? "🥈" : analysis.overallRank === 3 ? "🥉" : `#${analysis.overallRank}`;
                        const isBest = analysis.overallRank === 1;

                        return (
                          <Card
                            key={analysis.proposalId}
                            className={`min-w-[280px] max-w-[280px] flex-shrink-0 border-2 transition-shadow ${
                              isBest ? "border-green-500 bg-green-50/50" : "hover:shadow-md"
                            }`}
                            data-testid={`card-ranking-${analysis.proposalId}`}
                          >
                            <CardHeader className="pb-2">
                              <div className="flex items-center justify-between">
                                <span className="text-2xl" data-testid={`badge-rank-${analysis.proposalId}`}>{rankBadge}</span>
                                <Badge variant={isBest ? "default" : "outline"} className={isBest ? "bg-green-600" : ""}>
                                  Score: {analysis.overallScore.toFixed(1)}
                                </Badge>
                              </div>
                              <CardTitle className="text-base font-semibold" data-testid={`text-ranking-company-${analysis.proposalId}`}>
                                {analysis.companyName}
                              </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3">
                              <div className="space-y-2">
                                <div className="flex justify-between items-center text-sm">
                                  <span className="text-muted-foreground flex items-center gap-1">
                                    <DollarSign className="h-3 w-3" /> Preço
                                  </span>
                                  <div className="flex items-center gap-2">
                                    <Badge variant="outline" className="text-xs">
                                      #{analysis.priceRank}
                                    </Badge>
                                    <span className="font-semibold">{formatCurrency(analysis.totalAmount)}</span>
                                  </div>
                                </div>
                                <Progress 
                                  value={analysis.priceScore} 
                                  className="h-2"
                                  data-testid={`progress-price-${analysis.proposalId}`}
                                />
                              </div>

                              <div className="space-y-2">
                                <div className="flex justify-between items-center text-sm">
                                  <span className="text-muted-foreground flex items-center gap-1">
                                    <Package className="h-3 w-3" /> Cobertura
                                  </span>
                                  <span className={`font-semibold ${analysis.itemCoverage === 100 ? "text-green-600" : analysis.itemCoverage < 50 ? "text-red-600" : ""}`}>
                                    {analysis.itemCoverage.toFixed(0)}%
                                  </span>
                                </div>
                                <Progress 
                                  value={analysis.coverageScore} 
                                  className="h-2"
                                  data-testid={`progress-coverage-${analysis.proposalId}`}
                                />
                              </div>

                              {analysis.savingsPercent > 0 && (
                                <div className="bg-green-100 rounded-md p-2 text-center" data-testid={`text-savings-${analysis.proposalId}`}>
                                  <span className="text-sm font-medium text-green-700">
                                    Economia de {analysis.savingsPercent.toFixed(1)}%
                                  </span>
                                </div>
                              )}
                            </CardContent>
                          </Card>
                        );
                      })}
                  </div>
                  <ScrollBar orientation="horizontal" />
                </ScrollArea>
              </CardContent>
            </Card>
          )}

          <Card className="shadow-sm" data-testid="card-non-financial-factors">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Clock className="h-5 w-5 text-[#003467]" />
                Fatores Não-Financeiros
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ScrollArea className="w-full">
                <Table data-testid="table-non-financial">
                  <TableHeader>
                    <TableRow className="bg-muted/50">
                      <TableHead className="sticky left-0 bg-muted/50 z-10 min-w-[180px]">Fator</TableHead>
                      {proposals.map((proposal) => (
                        <TableHead key={proposal.id} className="text-center min-w-[160px]">
                          {companies[proposal.companyId]?.name || "Fornecedor"}
                        </TableHead>
                      ))}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <TableRow data-testid="row-lead-time">
                      <TableCell className="sticky left-0 bg-background z-10 font-medium">
                        <div className="flex items-center gap-2">
                          <Clock className="h-4 w-4 text-muted-foreground" />
                          Prazo de Entrega
                        </div>
                      </TableCell>
                      {proposals.map((proposal) => {
                        const analysis = comparisonResult?.proposalAnalysis.find(p => p.proposalId === proposal.id);
                        const isBest = analysis?.leadTimeRank === 1 && (analysis?.averageLeadTime || 0) > 0;
                        return (
                          <TableCell 
                            key={proposal.id} 
                            className={`text-center ${isBest ? "bg-green-50 text-green-700 font-semibold" : ""}`}
                            data-testid={`cell-leadtime-${proposal.id}`}
                          >
                            {analysis?.averageLeadTime ? `${analysis.averageLeadTime.toFixed(0)} dias` : "—"}
                            {isBest && <span className="ml-1">✓</span>}
                          </TableCell>
                        );
                      })}
                    </TableRow>
                    <TableRow data-testid="row-coverage">
                      <TableCell className="sticky left-0 bg-background z-10 font-medium">
                        <div className="flex items-center gap-2">
                          <Package className="h-4 w-4 text-muted-foreground" />
                          Cobertura de Itens
                        </div>
                      </TableCell>
                      {proposals.map((proposal) => {
                        const analysis = comparisonResult?.proposalAnalysis.find(p => p.proposalId === proposal.id);
                        const coverage = analysis?.itemCoverage || 0;
                        const isFull = coverage === 100;
                        const isLow = coverage < 50;
                        return (
                          <TableCell 
                            key={proposal.id} 
                            className={`text-center ${isFull ? "bg-green-50 text-green-700 font-semibold" : isLow ? "bg-red-50 text-red-600" : ""}`}
                            data-testid={`cell-coverage-${proposal.id}`}
                          >
                            {coverage.toFixed(0)}%
                          </TableCell>
                        );
                      })}
                    </TableRow>
                    <TableRow data-testid="row-payment">
                      <TableCell className="sticky left-0 bg-background z-10 font-medium">
                        <div className="flex items-center gap-2">
                          <DollarSign className="h-4 w-4 text-muted-foreground" />
                          Condições de Pagamento
                        </div>
                      </TableCell>
                      {proposals.map((proposal) => (
                        <TableCell key={proposal.id} className="text-center" data-testid={`cell-payment-${proposal.id}`}>
                          {proposal.paymentTerms || "—"}
                        </TableCell>
                      ))}
                    </TableRow>
                    <TableRow data-testid="row-freight">
                      <TableCell className="sticky left-0 bg-background z-10 font-medium">
                        <div className="flex items-center gap-2">
                          <Truck className="h-4 w-4 text-muted-foreground" />
                          Frete
                        </div>
                      </TableCell>
                      {proposals.map((proposal) => {
                        const freightCost = proposal.freightCost ? parseFloat(proposal.freightCost) : 0;
                        const isFree = proposal.freightType?.toLowerCase() === "cif" || freightCost === 0;
                        return (
                          <TableCell 
                            key={proposal.id} 
                            className={`text-center ${isFree ? "bg-green-50 text-green-700" : ""}`}
                            data-testid={`cell-freight-${proposal.id}`}
                          >
                            <div>
                              <span className="font-medium">{proposal.freightType?.toUpperCase() || "—"}</span>
                              {freightCost > 0 && <div className="text-xs text-muted-foreground">{formatCurrency(freightCost)}</div>}
                            </div>
                          </TableCell>
                        );
                      })}
                    </TableRow>
                    <TableRow data-testid="row-company-status">
                      <TableCell className="sticky left-0 bg-background z-10 font-medium">
                        <div className="flex items-center gap-2">
                          <Shield className="h-4 w-4 text-muted-foreground" />
                          Status / Avaliação
                        </div>
                      </TableCell>
                      {proposals.map((proposal) => {
                        const company = companies[proposal.companyId];
                        return (
                          <TableCell key={proposal.id} className="text-center" data-testid={`cell-status-${proposal.id}`}>
                            <div className="flex flex-col items-center gap-1">
                              {company?.verified && (
                                <Badge className="bg-blue-600 text-xs">
                                  <Shield className="h-3 w-3 mr-1" />
                                  Verificado
                                </Badge>
                              )}
                              {company?.rating && (
                                <div className="flex items-center gap-1 text-sm">
                                  <Star className="h-3 w-3 text-amber-500 fill-amber-500" />
                                  {parseFloat(company.rating).toFixed(1)}
                                </div>
                              )}
                              {!company?.verified && !company?.rating && "—"}
                            </div>
                          </TableCell>
                        );
                      })}
                    </TableRow>
                  </TableBody>
                </Table>
                <ScrollBar orientation="horizontal" />
              </ScrollArea>
            </CardContent>
          </Card>

          {comparisonResult && comparisonResult.itemAnalysis.length > 0 && (
            <Card className="shadow-sm" data-testid="card-item-analysis">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <BarChart3 className="h-5 w-5 text-[#003467]" />
                  Análise por Item
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ScrollArea className="w-full">
                  <Table data-testid="table-item-analysis">
                    <TableHeader>
                      <TableRow className="bg-muted/50">
                        <TableHead className="sticky left-0 bg-muted/50 z-10 min-w-[200px]">Item</TableHead>
                        <TableHead className="text-center min-w-[120px]">Menor Preço</TableHead>
                        <TableHead className="text-center min-w-[120px]">Maior Preço</TableHead>
                        <TableHead className="text-center min-w-[120px]">Média</TableHead>
                        <TableHead className="text-center min-w-[100px]">Variação</TableHead>
                        <TableHead className="text-center min-w-[160px]">Benchmark Histórico</TableHead>
                        <TableHead className="text-center min-w-[160px]">Melhor Fornecedor</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {comparisonResult.itemAnalysis.map((item) => {
                        const bestCompany = item.proposalPrices.find(p => p.isLowest)?.companyName;
                        const itemBenchmark = benchmarkData[item.requestItemId];
                        const benchmarkComparison = item.lowestPrice > 0 && itemBenchmark
                          ? calculateBenchmarkComparison(item.lowestPrice, itemBenchmark)
                          : { vsHistoricalAvg: null, trend: "no_data" as const };
                        return (
                          <TableRow key={item.requestItemId} data-testid={`row-item-analysis-${item.requestItemId}`}>
                            <TableCell className="sticky left-0 bg-background z-10 font-medium">
                              {item.itemName}
                            </TableCell>
                            <TableCell className="text-center bg-green-50">
                              <span className="font-semibold text-green-700" data-testid={`text-lowest-${item.requestItemId}`}>
                                {item.lowestPrice > 0 ? formatCurrency(item.lowestPrice) : "—"}
                              </span>
                            </TableCell>
                            <TableCell className="text-center bg-red-50">
                              <span className="font-semibold text-red-600" data-testid={`text-highest-${item.requestItemId}`}>
                                {item.highestPrice > 0 ? formatCurrency(item.highestPrice) : "—"}
                              </span>
                            </TableCell>
                            <TableCell className="text-center" data-testid={`text-average-${item.requestItemId}`}>
                              {item.averagePrice > 0 ? formatCurrency(item.averagePrice) : "—"}
                            </TableCell>
                            <TableCell className="text-center">
                              <Badge 
                                variant={item.priceVariance > 20 ? "destructive" : item.priceVariance > 10 ? "outline" : "secondary"}
                                data-testid={`badge-variance-${item.requestItemId}`}
                              >
                                {item.priceVariance.toFixed(1)}%
                              </Badge>
                            </TableCell>
                            <TableCell className="text-center" data-testid={`cell-benchmark-${item.requestItemId}`}>
                              {itemBenchmark?.hasData ? (
                                <div className="flex flex-col items-center gap-1">
                                  <span className="text-xs text-muted-foreground">
                                    Média: {formatCurrency(itemBenchmark.avgHistoricalPrice || 0)}
                                  </span>
                                  {benchmarkComparison.vsHistoricalAvg !== null && (
                                    <Badge 
                                      className={
                                        benchmarkComparison.trend === "below" 
                                          ? "bg-green-600" 
                                          : benchmarkComparison.trend === "above" 
                                            ? "bg-red-600" 
                                            : "bg-gray-500"
                                      }
                                      data-testid={`badge-benchmark-${item.requestItemId}`}
                                    >
                                      {benchmarkComparison.vsHistoricalAvg > 0 ? "+" : ""}
                                      {benchmarkComparison.vsHistoricalAvg.toFixed(1)}%
                                    </Badge>
                                  )}
                                  <span className="text-xs text-muted-foreground">
                                    ({itemBenchmark.sampleCount} registro{itemBenchmark.sampleCount !== 1 ? "s" : ""})
                                  </span>
                                </div>
                              ) : (
                                <span className="text-xs text-muted-foreground">Sem histórico</span>
                              )}
                            </TableCell>
                            <TableCell className="text-center">
                              <Badge className="bg-green-600" data-testid={`badge-best-supplier-${item.requestItemId}`}>
                                {bestCompany || "—"}
                              </Badge>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                  <ScrollBar orientation="horizontal" />
                </ScrollArea>
              </CardContent>
            </Card>
          )}

          <Card className="shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg">Propostas Recebidas</CardTitle>
            </CardHeader>
            <CardContent>
              <ScrollArea className="w-full whitespace-nowrap">
                <div className="flex gap-4 pb-4">
                  {proposals.map((proposal) => {
                    const company = companies[proposal.companyId];
                    const status = statusConfig[proposal.status];
                    const evaluation = evaluations[proposal.id];

                    return (
                      <Card
                        key={proposal.id}
                        className="min-w-[320px] max-w-[320px] flex-shrink-0 border-2 hover:shadow-md transition-shadow"
                        data-testid={`card-proposal-${proposal.id}`}
                      >
                        <CardHeader className="pb-2">
                          <div className="flex items-start justify-between">
                            <div className="flex items-center gap-2">
                              <Building2 className="h-5 w-5 text-[#003467]" />
                              <div>
                                <CardTitle className="text-base font-semibold" data-testid={`text-company-${proposal.id}`}>
                                  {company?.name || "Fornecedor"}
                                </CardTitle>
                                {(company?.cnpj || company?.stateCode) && (
                                  <div className="text-xs text-muted-foreground mt-0.5" data-testid={`text-company-fiscal-${proposal.id}`}>
                                    {company.cnpj && <span className="font-mono">{formatCNPJ(company.cnpj)}</span>}
                                    {company.cnpj && company.stateCode && <span className="mx-1">•</span>}
                                    {company.stateCode && <span>{company.stateCode}</span>}
                                  </div>
                                )}
                              </div>
                            </div>
                            <Badge variant="outline" className={`${status.className} border text-xs`}>
                              {status.label}
                            </Badge>
                          </div>
                        </CardHeader>
                        <CardContent className="space-y-3">
                          <div className="flex items-center justify-between">
                            <span className="text-sm text-muted-foreground">Total:</span>
                            <span className="text-xl font-bold text-[#003467]" data-testid={`text-amount-${proposal.id}`}>
                              {formatCurrency(proposal.totalAmount, proposal.currency)}
                            </span>
                          </div>

                          <Separator />

                          <div className="grid grid-cols-2 gap-2 text-sm">
                            <div className="flex items-center gap-1.5">
                              <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
                              <span className="text-muted-foreground">Enviada:</span>
                            </div>
                            <span className="text-right">{formatDate(proposal.submittedAt)}</span>

                            <div className="flex items-center gap-1.5">
                              <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
                              <span className="text-muted-foreground">Válida até:</span>
                            </div>
                            <span className="text-right">{formatDate(proposal.validUntil)}</span>

                            <div className="flex items-center gap-1.5">
                              <DollarSign className="h-3.5 w-3.5 text-muted-foreground" />
                              <span className="text-muted-foreground">Pagamento:</span>
                            </div>
                            <span className="text-right truncate" title={proposal.paymentTerms || ""}>
                              {proposal.paymentTerms || "—"}
                            </span>

                            <div className="flex items-center gap-1.5">
                              <Truck className="h-3.5 w-3.5 text-muted-foreground" />
                              <span className="text-muted-foreground">Frete:</span>
                            </div>
                            <span className="text-right">
                              {proposal.freightType?.toUpperCase() || "—"}{" "}
                              {proposal.freightCost ? formatCurrency(proposal.freightCost) : ""}
                            </span>
                          </div>

                          {(proposal.totalIcms || proposal.totalIpi) && (
                            <>
                              <Separator />
                              <div className="text-xs space-y-1">
                                <div className="flex justify-between text-muted-foreground">
                                  <span>Total Impostos (ICMS + IPI):</span>
                                  <span className="font-medium text-[#003467]" data-testid={`text-taxes-${proposal.id}`}>
                                    {formatCurrency(
                                      (parseFloat(proposal.totalIcms || "0") + parseFloat(proposal.totalIpi || "0")),
                                      proposal.currency
                                    )}
                                  </span>
                                </div>
                              </div>
                            </>
                          )}

                          {evaluation && (
                            <>
                              <Separator />
                              <div className="flex items-center justify-between">
                                <span className="text-sm text-muted-foreground flex items-center gap-1">
                                  <Star className="h-4 w-4 text-amber-500 fill-amber-500" />
                                  Score:
                                </span>
                                <span className="text-lg font-bold text-[#3DDE59]">
                                  {parseFloat(evaluation.overallScore).toFixed(1)}/10
                                </span>
                              </div>
                            </>
                          )}

                          <div className="flex gap-2 pt-2">
                            {(proposal.status === "submitted" || proposal.status === "under_review") && (
                              <>
                                <Button
                                  size="sm"
                                  className="flex-1 bg-[#3DDE59] hover:bg-[#2bc548] text-white"
                                  onClick={() => handleStatusUpdate(proposal.id, "accepted")}
                                  disabled={updatingStatus === proposal.id}
                                  data-testid={`button-accept-${proposal.id}`}
                                >
                                  <CheckCircle className="h-4 w-4 mr-1" />
                                  Aceitar
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="flex-1 text-red-600 border-red-200 hover:bg-red-50"
                                  onClick={() => handleStatusUpdate(proposal.id, "rejected")}
                                  disabled={updatingStatus === proposal.id}
                                  data-testid={`button-reject-${proposal.id}`}
                                >
                                  <XCircle className="h-4 w-4 mr-1" />
                                  Rejeitar
                                </Button>
                              </>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
                <ScrollBar orientation="horizontal" />
              </ScrollArea>
            </CardContent>
          </Card>

          <Card className="shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg">Comparação de Itens</CardTitle>
            </CardHeader>
            <CardContent>
              <ScrollArea className="w-full">
                <Table data-testid="table-items-comparison">
                  <TableHeader>
                    <TableRow className="bg-muted/50">
                      <TableHead className="sticky left-0 bg-muted/50 z-10 min-w-[160px]">Item</TableHead>
                      <TableHead className="sticky left-[160px] bg-muted/50 z-10 w-[60px]">Qtd.</TableHead>
                      <TableHead className="bg-muted/50 text-center w-[100px]">NCM</TableHead>
                      {proposals.map((proposal) => (
                        <TableHead
                          key={proposal.id}
                          className="text-center min-w-[180px]"
                          colSpan={2}
                        >
                          <div className="flex flex-col items-center gap-1">
                            <span className="font-semibold">{companies[proposal.companyId]?.name}</span>
                            <Badge variant="outline" className="text-xs font-mono">
                              {proposal.code}
                            </Badge>
                          </div>
                        </TableHead>
                      ))}
                    </TableRow>
                    <TableRow className="bg-muted/30">
                      <TableHead className="sticky left-0 bg-muted/30 z-10"></TableHead>
                      <TableHead className="sticky left-[160px] bg-muted/30 z-10"></TableHead>
                      <TableHead className="bg-muted/30"></TableHead>
                      {proposals.map((proposal) => (
                        <React.Fragment key={`${proposal.id}-subheader`}>
                          <TableHead className="text-center text-xs">Preço Unit.</TableHead>
                          <TableHead className="text-center text-xs">ICMS %</TableHead>
                        </React.Fragment>
                      ))}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {requestItems.map((item) => (
                      <TableRow key={item.id} data-testid={`row-item-${item.id}`}>
                        <TableCell className="sticky left-0 bg-background z-10 font-medium">
                          {item.name}
                        </TableCell>
                        <TableCell className="sticky left-[160px] bg-background z-10">
                          {item.quantity} {item.unit}
                        </TableCell>
                        <TableCell className="text-center text-xs font-mono text-muted-foreground">
                          {item.ncmCode || "—"}
                        </TableCell>
                        {proposals.map((proposal) => {
                          const pItems = proposalItems[proposal.id] || [];
                          const pItem = pItems.find((pi) => pi.requestItemId === item.id);
                          const unitPrice = pItem ? parseFloat(pItem.unitPrice) : null;
                          const isLowest = unitPrice !== null && unitPrice === lowestPrices[item.id];

                          return (
                            <React.Fragment key={`${proposal.id}-${item.id}`}>
                              <TableCell
                                className={`text-center ${isLowest ? "bg-emerald-50" : ""}`}
                                data-testid={`cell-price-${item.id}-${proposal.id}`}
                              >
                                {pItem ? (
                                  <div className="flex flex-col gap-1">
                                    <span
                                      className={`font-semibold ${
                                        isLowest ? "text-[#3DDE59]" : ""
                                      }`}
                                    >
                                      {formatCurrency(pItem.unitPrice)}
                                    </span>
                                    {pItem.brandModel && (
                                      <span className="text-xs text-muted-foreground truncate max-w-[120px]">
                                        {pItem.brandModel}
                                      </span>
                                    )}
                                  </div>
                                ) : (
                                  <span className="text-muted-foreground">—</span>
                                )}
                              </TableCell>
                              <TableCell
                                className="text-center text-sm"
                                data-testid={`cell-icms-${item.id}-${proposal.id}`}
                              >
                                {pItem?.icmsRate && parseFloat(pItem.icmsRate) > 0 ? (
                                  <span className="text-muted-foreground">{pItem.icmsRate}%</span>
                                ) : (
                                  <span className="text-muted-foreground">—</span>
                                )}
                              </TableCell>
                            </React.Fragment>
                          );
                        })}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                <ScrollBar orientation="horizontal" />
              </ScrollArea>
            </CardContent>
          </Card>

          <Card className="shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg">Avaliação das Propostas</CardTitle>
            </CardHeader>
            <CardContent>
              <ScrollArea className="w-full">
                <div className="flex gap-6 pb-4">
                  {proposals.map((proposal) => {
                    const form = evaluationForms[proposal.id] || defaultEvaluationForm;
                    const overallScore = calculateOverallScore(form);
                    const hasEvaluation = !!evaluations[proposal.id];

                    return (
                      <Card
                        key={proposal.id}
                        className="min-w-[360px] max-w-[360px] flex-shrink-0 border"
                        data-testid={`card-evaluation-${proposal.id}`}
                      >
                        <CardHeader className="pb-3">
                          <div className="flex items-center justify-between">
                            <CardTitle className="text-base">
                              {companies[proposal.companyId]?.name}
                            </CardTitle>
                            <div className="text-center">
                              <div className="text-2xl font-bold text-[#003467]">
                                {overallScore.toFixed(1)}
                              </div>
                              <div className="text-xs text-muted-foreground">Score</div>
                            </div>
                          </div>
                        </CardHeader>
                        <CardContent className="space-y-4">
                          <div className="space-y-3">
                            <div>
                              <div className="flex items-center justify-between mb-2">
                                <Label className="text-sm">Preço ({form.priceWeight}%)</Label>
                                <span className="font-semibold">{form.priceScore}</span>
                              </div>
                              <Slider
                                value={[form.priceScore]}
                                min={1}
                                max={10}
                                step={1}
                                onValueChange={([value]) =>
                                  updateEvaluationForm(proposal.id, "priceScore", value)
                                }
                                disabled={hasEvaluation}
                                data-testid={`slider-price-${proposal.id}`}
                              />
                            </div>

                            <div>
                              <div className="flex items-center justify-between mb-2">
                                <Label className="text-sm">Qualidade ({form.qualityWeight}%)</Label>
                                <span className="font-semibold">{form.qualityScore}</span>
                              </div>
                              <Slider
                                value={[form.qualityScore]}
                                min={1}
                                max={10}
                                step={1}
                                onValueChange={([value]) =>
                                  updateEvaluationForm(proposal.id, "qualityScore", value)
                                }
                                disabled={hasEvaluation}
                                data-testid={`slider-quality-${proposal.id}`}
                              />
                            </div>

                            <div>
                              <div className="flex items-center justify-between mb-2">
                                <Label className="text-sm">Entrega ({form.deliveryWeight}%)</Label>
                                <span className="font-semibold">{form.deliveryScore}</span>
                              </div>
                              <Slider
                                value={[form.deliveryScore]}
                                min={1}
                                max={10}
                                step={1}
                                onValueChange={([value]) =>
                                  updateEvaluationForm(proposal.id, "deliveryScore", value)
                                }
                                disabled={hasEvaluation}
                                data-testid={`slider-delivery-${proposal.id}`}
                              />
                            </div>

                            <div>
                              <div className="flex items-center justify-between mb-2">
                                <Label className="text-sm">Técnico ({form.technicalWeight}%)</Label>
                                <span className="font-semibold">{form.technicalScore}</span>
                              </div>
                              <Slider
                                value={[form.technicalScore]}
                                min={1}
                                max={10}
                                step={1}
                                onValueChange={([value]) =>
                                  updateEvaluationForm(proposal.id, "technicalScore", value)
                                }
                                disabled={hasEvaluation}
                                data-testid={`slider-technical-${proposal.id}`}
                              />
                            </div>
                          </div>

                          <Separator />

                          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-center">
                            <div>
                              <Label className="text-xs text-muted-foreground">Preço</Label>
                              <Input
                                type="number"
                                min={0}
                                max={100}
                                value={form.priceWeight}
                                onChange={(e) =>
                                  updateEvaluationForm(proposal.id, "priceWeight", parseInt(e.target.value) || 0)
                                }
                                disabled={hasEvaluation}
                                className="text-center text-sm h-8"
                                data-testid={`input-weight-price-${proposal.id}`}
                              />
                            </div>
                            <div>
                              <Label className="text-xs text-muted-foreground">Qual.</Label>
                              <Input
                                type="number"
                                min={0}
                                max={100}
                                value={form.qualityWeight}
                                onChange={(e) =>
                                  updateEvaluationForm(proposal.id, "qualityWeight", parseInt(e.target.value) || 0)
                                }
                                disabled={hasEvaluation}
                                className="text-center text-sm h-8"
                                data-testid={`input-weight-quality-${proposal.id}`}
                              />
                            </div>
                            <div>
                              <Label className="text-xs text-muted-foreground">Entrega</Label>
                              <Input
                                type="number"
                                min={0}
                                max={100}
                                value={form.deliveryWeight}
                                onChange={(e) =>
                                  updateEvaluationForm(proposal.id, "deliveryWeight", parseInt(e.target.value) || 0)
                                }
                                disabled={hasEvaluation}
                                className="text-center text-sm h-8"
                                data-testid={`input-weight-delivery-${proposal.id}`}
                              />
                            </div>
                            <div>
                              <Label className="text-xs text-muted-foreground">Técn.</Label>
                              <Input
                                type="number"
                                min={0}
                                max={100}
                                value={form.technicalWeight}
                                onChange={(e) =>
                                  updateEvaluationForm(proposal.id, "technicalWeight", parseInt(e.target.value) || 0)
                                }
                                disabled={hasEvaluation}
                                className="text-center text-sm h-8"
                                data-testid={`input-weight-technical-${proposal.id}`}
                              />
                            </div>
                          </div>

                          <div>
                            <Label className="text-sm">Recomendação</Label>
                            <Select
                              value={form.recommendation}
                              onValueChange={(value) =>
                                updateEvaluationForm(proposal.id, "recommendation", value)
                              }
                              disabled={hasEvaluation}
                            >
                              <SelectTrigger className="mt-1" data-testid={`select-recommendation-${proposal.id}`}>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="recommend">Recomendada</SelectItem>
                                <SelectItem value="neutral">Neutra</SelectItem>
                                <SelectItem value="not_recommend">Não Recomendada</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>

                          <div>
                            <Label className="text-sm">Observações</Label>
                            <Textarea
                              value={form.notes}
                              onChange={(e) =>
                                updateEvaluationForm(proposal.id, "notes", e.target.value)
                              }
                              disabled={hasEvaluation}
                              placeholder="Adicione observações sobre a proposta..."
                              className="mt-1 min-h-[80px]"
                              data-testid={`textarea-notes-${proposal.id}`}
                            />
                          </div>

                          {!hasEvaluation && (
                            <Button
                              className="w-full bg-[#003467] hover:bg-[#002850]"
                              onClick={() => handleSubmitEvaluation(proposal.id)}
                              disabled={submittingEvaluation === proposal.id}
                              data-testid={`button-submit-evaluation-${proposal.id}`}
                            >
                              {submittingEvaluation === proposal.id
                                ? "Salvando..."
                                : "Salvar Avaliação"}
                            </Button>
                          )}

                          {hasEvaluation && (
                            <div className="text-center text-sm text-muted-foreground">
                              ✓ Avaliação registrada
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
                <ScrollBar orientation="horizontal" />
              </ScrollArea>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
