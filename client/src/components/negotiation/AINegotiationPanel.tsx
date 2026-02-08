import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Sparkles,
  Brain,
  Target,
  AlertTriangle,
  CheckCircle,
  TrendingUp,
  ArrowDown,
  MessageSquare,
  Loader2,
} from "lucide-react";

interface AINegotiationPanelProps {
  proposalId: string;
}

interface AnalysisResult {
  overallScore: number;
  summary: string;
  priceAnalysis: {
    assessment: string;
    details: string;
  };
  itemAnalysis: Array<{
    itemName: string;
    proposedPrice: number;
    assessment: string;
    suggestion: string;
  }>;
  negotiationPoints: Array<{
    area: string;
    priority: string;
    suggestion: string;
  }>;
  risks: Array<{
    description: string;
    severity: string;
  }>;
  strengths: string[];
}

interface CounterofferResult {
  summary: string;
  suggestedChanges: Array<{
    area: string;
    original: string;
    suggested: string;
    justification: string;
  }>;
  argumentationScript: string;
  estimatedSavings: string;
  confidenceLevel: string;
}

interface StrategyResult {
  recommendation: string;
  reasoning: string;
  competitivePosition: string;
  marketContext: string;
  nextSteps: string[];
  alternativeSuppliers: string;
}

function getScoreColor(score: number) {
  if (score >= 8) return "bg-emerald-100 text-emerald-700 border-emerald-200";
  if (score >= 5) return "bg-amber-100 text-amber-700 border-amber-200";
  return "bg-red-100 text-red-700 border-red-200";
}

function getPriorityColor(priority: string) {
  if (priority === "alta") return "bg-red-100 text-red-700 border-red-200";
  if (priority === "media") return "bg-amber-100 text-amber-700 border-amber-200";
  return "bg-blue-100 text-blue-700 border-blue-200";
}

function getSeverityColor(severity: string) {
  if (severity === "alta") return "bg-red-100 text-red-700 border-red-200";
  if (severity === "media") return "bg-amber-100 text-amber-700 border-amber-200";
  return "bg-blue-100 text-blue-700 border-blue-200";
}

function getRecommendationConfig(rec: string) {
  if (rec === "aceitar") return { label: "Aceitar", className: "bg-emerald-100 text-emerald-700 border-emerald-200" };
  if (rec === "contrapropor") return { label: "Contrapropor", className: "bg-amber-100 text-amber-700 border-amber-200" };
  return { label: "Buscar Alternativas", className: "bg-red-100 text-red-700 border-red-200" };
}

function getPositionConfig(pos: string) {
  if (pos === "melhor") return { label: "Melhor", className: "bg-emerald-100 text-emerald-700 border-emerald-200" };
  if (pos === "mediana") return { label: "Mediana", className: "bg-amber-100 text-amber-700 border-amber-200" };
  return { label: "Pior", className: "bg-red-100 text-red-700 border-red-200" };
}

function getConfidenceConfig(level: string) {
  if (level === "alta") return { label: "Alta", className: "bg-emerald-100 text-emerald-700 border-emerald-200" };
  if (level === "media") return { label: "Média", className: "bg-amber-100 text-amber-700 border-amber-200" };
  return { label: "Baixa", className: "bg-red-100 text-red-700 border-red-200" };
}

export default function AINegotiationPanel({ proposalId }: AINegotiationPanelProps) {
  const [instructions, setInstructions] = useState("");

  const analyzeMutation = useMutation<AnalysisResult>({
    mutationFn: () => apiRequest("POST", "/api/ai/analyze-proposal", { proposalId }).then(r => r.json()),
  });

  const counterofferMutation = useMutation<CounterofferResult>({
    mutationFn: () => apiRequest("POST", "/api/ai/suggest-counteroffer", { proposalId, instructions }).then(r => r.json()),
  });

  const strategyMutation = useMutation<StrategyResult>({
    mutationFn: () => apiRequest("POST", "/api/ai/negotiation-strategy", { proposalId }).then(r => r.json()),
  });

  return (
    <Card className="shadow-sm" data-testid="ai-negotiation-panel">
      <CardHeader>
        <CardTitle className="text-base flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-[#003467]" />
          Negociação Assistida por IA
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="analysis">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="analysis" data-testid="tab-analysis" className="gap-1.5">
              <Brain className="h-3.5 w-3.5" /> Análise
            </TabsTrigger>
            <TabsTrigger value="counteroffer" data-testid="tab-counteroffer" className="gap-1.5">
              <MessageSquare className="h-3.5 w-3.5" /> Contraproposta
            </TabsTrigger>
            <TabsTrigger value="strategy" data-testid="tab-strategy" className="gap-1.5">
              <Target className="h-3.5 w-3.5" /> Estratégia
            </TabsTrigger>
          </TabsList>

          <TabsContent value="analysis" className="mt-4 space-y-4">
            {!analyzeMutation.data && (
              <div className="text-center py-6">
                <Brain className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
                <p className="text-sm text-muted-foreground mb-4">
                  Clique para obter uma análise detalhada da proposta com inteligência artificial
                </p>
                <Button
                  onClick={() => analyzeMutation.mutate()}
                  disabled={analyzeMutation.isPending}
                  className="bg-[#003467] hover:bg-[#002a52]"
                  data-testid="btn-analyze"
                >
                  {analyzeMutation.isPending ? (
                    <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Analisando...</>
                  ) : (
                    <><Sparkles className="h-4 w-4 mr-2" /> Analisar Proposta</>
                  )}
                </Button>
              </div>
            )}

            {analyzeMutation.isError && (
              <div className="text-center py-4 text-red-600 text-sm" data-testid="error-analysis">
                <AlertTriangle className="h-5 w-5 mx-auto mb-2" />
                Erro ao analisar proposta. Tente novamente.
              </div>
            )}

            {analyzeMutation.data && (
              <div className="space-y-4" data-testid="analysis-results">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Pontuação Geral</span>
                  <Badge className={getScoreColor(analyzeMutation.data.overallScore)} data-testid="badge-score">
                    {analyzeMutation.data.overallScore}/10
                  </Badge>
                </div>

                <p className="text-sm text-muted-foreground" data-testid="text-summary">
                  {analyzeMutation.data.summary}
                </p>

                <Separator />

                <div>
                  <h4 className="text-sm font-medium mb-2 flex items-center gap-1.5">
                    <TrendingUp className="h-3.5 w-3.5 text-[#003467]" /> Análise de Preços
                  </h4>
                  <Badge variant="outline" className="mb-2">
                    {analyzeMutation.data.priceAnalysis.assessment === "competitivo" ? "Competitivo" :
                     analyzeMutation.data.priceAnalysis.assessment === "acima_mercado" ? "Acima do Mercado" : "Abaixo do Mercado"}
                  </Badge>
                  <p className="text-sm text-muted-foreground">{analyzeMutation.data.priceAnalysis.details}</p>
                </div>

                <Separator />

                <div>
                  <h4 className="text-sm font-medium mb-2">Análise por Item</h4>
                  <div className="space-y-2">
                    {analyzeMutation.data.itemAnalysis.map((item, idx) => (
                      <div key={idx} className="p-3 bg-muted/30 rounded-lg border text-sm">
                        <div className="flex justify-between items-center mb-1">
                          <span className="font-medium">{item.itemName}</span>
                          <span className="text-muted-foreground">R$ {typeof item.proposedPrice === 'number' ? item.proposedPrice.toLocaleString("pt-BR", { minimumFractionDigits: 2 }) : item.proposedPrice}</span>
                        </div>
                        <p className="text-muted-foreground text-xs">{item.assessment}</p>
                        {item.suggestion && (
                          <p className="text-xs mt-1 text-[#003467]"><strong>Sugestão:</strong> {item.suggestion}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                <Separator />

                <div>
                  <h4 className="text-sm font-medium mb-2">Pontos de Negociação</h4>
                  <div className="space-y-2">
                    {analyzeMutation.data.negotiationPoints.map((point, idx) => (
                      <div key={idx} className="flex items-start gap-2">
                        <Badge className={`${getPriorityColor(point.priority)} text-xs shrink-0`}>
                          {point.priority}
                        </Badge>
                        <div className="text-sm">
                          <span className="font-medium capitalize">{point.area}: </span>
                          <span className="text-muted-foreground">{point.suggestion}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <Separator />

                {analyzeMutation.data.risks.length > 0 && (
                  <div>
                    <h4 className="text-sm font-medium mb-2 flex items-center gap-1.5">
                      <AlertTriangle className="h-3.5 w-3.5 text-amber-500" /> Riscos
                    </h4>
                    <div className="space-y-2">
                      {analyzeMutation.data.risks.map((risk, idx) => (
                        <div key={idx} className="flex items-start gap-2">
                          <Badge className={`${getSeverityColor(risk.severity)} text-xs shrink-0`}>
                            {risk.severity}
                          </Badge>
                          <span className="text-sm text-muted-foreground">{risk.description}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {analyzeMutation.data.strengths.length > 0 && (
                  <div>
                    <h4 className="text-sm font-medium mb-2 flex items-center gap-1.5">
                      <CheckCircle className="h-3.5 w-3.5 text-emerald-500" /> Pontos Fortes
                    </h4>
                    <ul className="space-y-1">
                      {analyzeMutation.data.strengths.map((str, idx) => (
                        <li key={idx} className="text-sm text-muted-foreground flex items-center gap-2">
                          <CheckCircle className="h-3 w-3 text-[#3DDE59] shrink-0" /> {str}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="pt-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => analyzeMutation.mutate()}
                    disabled={analyzeMutation.isPending}
                    data-testid="btn-reanalyze"
                  >
                    {analyzeMutation.isPending ? (
                      <><Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" /> Reanalisando...</>
                    ) : (
                      <><Sparkles className="h-3.5 w-3.5 mr-1.5" /> Reanalisar</>
                    )}
                  </Button>
                </div>
              </div>
            )}
          </TabsContent>

          <TabsContent value="counteroffer" className="mt-4 space-y-4">
            <div>
              <label className="text-sm font-medium mb-1.5 block">Instruções para Negociação</label>
              <Textarea
                value={instructions}
                onChange={(e) => setInstructions(e.target.value)}
                placeholder="Descreva o que deseja negociar... Ex: quero 10% desconto no frete e prazo de entrega mais curto"
                className="min-h-[80px]"
                data-testid="input-instructions"
              />
            </div>
            <Button
              onClick={() => counterofferMutation.mutate()}
              disabled={counterofferMutation.isPending || !instructions.trim()}
              className="bg-[#003467] hover:bg-[#002a52]"
              data-testid="btn-counteroffer"
            >
              {counterofferMutation.isPending ? (
                <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Gerando...</>
              ) : (
                <><MessageSquare className="h-4 w-4 mr-2" /> Gerar Contraproposta</>
              )}
            </Button>

            {counterofferMutation.isError && (
              <div className="text-center py-4 text-red-600 text-sm" data-testid="error-counteroffer">
                <AlertTriangle className="h-5 w-5 mx-auto mb-2" />
                Erro ao gerar contraproposta. Tente novamente.
              </div>
            )}

            {counterofferMutation.data && (
              <div className="space-y-4" data-testid="counteroffer-results">
                <p className="text-sm text-muted-foreground" data-testid="text-counteroffer-summary">
                  {counterofferMutation.data.summary}
                </p>

                <Separator />

                <div>
                  <h4 className="text-sm font-medium mb-2">Mudanças Sugeridas</h4>
                  <div className="border rounded-lg overflow-hidden">
                    <table className="w-full text-sm">
                      <thead className="bg-muted/50">
                        <tr>
                          <th className="text-left p-2 font-medium">Área</th>
                          <th className="text-left p-2 font-medium">Original</th>
                          <th className="text-left p-2 font-medium">Sugerido</th>
                          <th className="text-left p-2 font-medium">Justificativa</th>
                        </tr>
                      </thead>
                      <tbody>
                        {counterofferMutation.data.suggestedChanges.map((change, idx) => (
                          <tr key={idx} className="border-t">
                            <td className="p-2 capitalize font-medium">{change.area}</td>
                            <td className="p-2 text-muted-foreground">{change.original}</td>
                            <td className="p-2 text-[#003467] font-medium">{change.suggested}</td>
                            <td className="p-2 text-xs text-muted-foreground">{change.justification}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <Separator />

                <div>
                  <h4 className="text-sm font-medium mb-2 flex items-center gap-1.5">
                    <MessageSquare className="h-3.5 w-3.5 text-[#003467]" /> Script de Argumentação
                  </h4>
                  <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg text-sm whitespace-pre-wrap" data-testid="text-argumentation">
                    {counterofferMutation.data.argumentationScript}
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium">Economia Estimada:</span>
                    <Badge className="bg-[#3DDE59]/20 text-emerald-700 border-[#3DDE59]" data-testid="badge-savings">
                      <ArrowDown className="h-3 w-3 mr-1" /> {counterofferMutation.data.estimatedSavings}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium">Confiança:</span>
                    <Badge className={getConfidenceConfig(counterofferMutation.data.confidenceLevel).className} data-testid="badge-confidence">
                      {getConfidenceConfig(counterofferMutation.data.confidenceLevel).label}
                    </Badge>
                  </div>
                </div>
              </div>
            )}
          </TabsContent>

          <TabsContent value="strategy" className="mt-4 space-y-4">
            {!strategyMutation.data && (
              <div className="text-center py-6">
                <Target className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
                <p className="text-sm text-muted-foreground mb-4">
                  Analise a estratégia ideal considerando o contexto competitivo
                </p>
                <Button
                  onClick={() => strategyMutation.mutate()}
                  disabled={strategyMutation.isPending}
                  className="bg-[#003467] hover:bg-[#002a52]"
                  data-testid="btn-strategy"
                >
                  {strategyMutation.isPending ? (
                    <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Analisando...</>
                  ) : (
                    <><Target className="h-4 w-4 mr-2" /> Analisar Estratégia</>
                  )}
                </Button>
              </div>
            )}

            {strategyMutation.isError && (
              <div className="text-center py-4 text-red-600 text-sm" data-testid="error-strategy">
                <AlertTriangle className="h-5 w-5 mx-auto mb-2" />
                Erro ao gerar estratégia. Tente novamente.
              </div>
            )}

            {strategyMutation.data && (
              <div className="space-y-4" data-testid="strategy-results">
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium">Recomendação:</span>
                    <Badge className={getRecommendationConfig(strategyMutation.data.recommendation).className} data-testid="badge-recommendation">
                      {getRecommendationConfig(strategyMutation.data.recommendation).label}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium">Posição:</span>
                    <Badge className={getPositionConfig(strategyMutation.data.competitivePosition).className} data-testid="badge-position">
                      {getPositionConfig(strategyMutation.data.competitivePosition).label}
                    </Badge>
                  </div>
                </div>

                <Separator />

                <div>
                  <h4 className="text-sm font-medium mb-2">Justificativa</h4>
                  <p className="text-sm text-muted-foreground" data-testid="text-reasoning">
                    {strategyMutation.data.reasoning}
                  </p>
                </div>

                <Separator />

                <div>
                  <h4 className="text-sm font-medium mb-2 flex items-center gap-1.5">
                    <TrendingUp className="h-3.5 w-3.5 text-[#003467]" /> Contexto de Mercado
                  </h4>
                  <p className="text-sm text-muted-foreground" data-testid="text-market">
                    {strategyMutation.data.marketContext}
                  </p>
                </div>

                <Separator />

                <div>
                  <h4 className="text-sm font-medium mb-2">Próximos Passos</h4>
                  <ol className="space-y-1.5">
                    {strategyMutation.data.nextSteps.map((step, idx) => (
                      <li key={idx} className="text-sm text-muted-foreground flex items-start gap-2">
                        <span className="bg-[#003467] text-white rounded-full h-5 w-5 flex items-center justify-center text-xs shrink-0 mt-0.5">
                          {idx + 1}
                        </span>
                        {step}
                      </li>
                    ))}
                  </ol>
                </div>

                <Separator />

                <div>
                  <h4 className="text-sm font-medium mb-2">Fornecedores Alternativos</h4>
                  <p className="text-sm text-muted-foreground" data-testid="text-alternatives">
                    {strategyMutation.data.alternativeSuppliers}
                  </p>
                </div>

                <div className="pt-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => strategyMutation.mutate()}
                    disabled={strategyMutation.isPending}
                    data-testid="btn-restrategy"
                  >
                    {strategyMutation.isPending ? (
                      <><Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" /> Reanalisando...</>
                    ) : (
                      <><Target className="h-3.5 w-3.5 mr-1.5" /> Reanalisar Estratégia</>
                    )}
                  </Button>
                </div>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
