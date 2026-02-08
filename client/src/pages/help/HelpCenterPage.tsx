import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Search,
  FileText,
  Video,
  BookOpen,
  Map,
  ThumbsUp,
  ThumbsDown,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  HelpCircle,
} from "lucide-react";

interface HelpTopic {
  id: string;
  title: string;
  type: "doc" | "video" | "glossary" | "guide";
  category: string;
  content: string;
  excerpt?: string;
}

const TAB_CONFIG = [
  { value: "doc", label: "Documentação", icon: FileText },
  { value: "video", label: "Vídeos", icon: Video },
  { value: "glossary", label: "Glossário", icon: BookOpen },
  { value: "guide", label: "Guias", icon: Map },
] as const;

const FALLBACK_TOPICS: HelpTopic[] = [
  { id: "1", title: "Como criar uma requisição de compra", type: "doc", category: "Requisições", content: "Para criar uma nova requisição de compra, acesse o menu **Requisições** e clique em **Nova Requisição**. Preencha os campos obrigatórios como descrição, quantidade e prazo de entrega. Você também pode usar a IA para gerar RFPs automaticamente a partir de uma descrição simples.", excerpt: "Aprenda a criar requisições de compra passo a passo." },
  { id: "2", title: "Navegando pelo Dashboard", type: "doc", category: "Dashboard", content: "O Dashboard apresenta uma visão geral das suas atividades. Você encontrará métricas de requisições, propostas pendentes, status de aprovações e atalhos rápidos para as ações mais comuns.", excerpt: "Entenda todas as métricas e funcionalidades do painel principal." },
  { id: "3", title: "Avaliação de propostas com critérios ponderados", type: "doc", category: "Propostas", content: "O sistema permite configurar critérios de avaliação com pesos diferentes. Acesse a proposta e utilize a ferramenta de comparação para avaliar múltiplas propostas lado a lado com scoring automático.", excerpt: "Como usar critérios ponderados para avaliar propostas." },
  { id: "4", title: "Tour pela plataforma", type: "video", category: "Introdução", content: "Assista ao vídeo tutorial completo que apresenta todas as funcionalidades da plataforma Ahlex E-proc.", excerpt: "Vídeo introdutório sobre a plataforma." },
  { id: "5", title: "Como enviar uma proposta", type: "video", category: "Fornecedores", content: "Tutorial em vídeo mostrando o passo a passo para fornecedores enviarem propostas competitivas.", excerpt: "Tutorial para fornecedores sobre envio de propostas." },
  { id: "6", title: "RFP - Request for Proposal", type: "glossary", category: "Termos", content: "**RFP (Request for Proposal)** é um documento formal enviado a fornecedores solicitando propostas comerciais para produtos ou serviços específicos. No Ahlex E-proc, RFPs podem ser geradas automaticamente usando inteligência artificial.", excerpt: "Definição de RFP e como é utilizado na plataforma." },
  { id: "7", title: "SLA - Service Level Agreement", type: "glossary", category: "Termos", content: "**SLA (Service Level Agreement)** é um acordo de nível de serviço que define os padrões de qualidade e prazos esperados entre comprador e fornecedor.", excerpt: "Definição de SLA no contexto de compras." },
  { id: "8", title: "Workflow de aprovação", type: "glossary", category: "Termos", content: "**Workflow de aprovação** é o fluxo configurável que define as etapas e aprovadores necessários para que uma requisição ou pedido seja autorizado.", excerpt: "O que é um workflow de aprovação." },
  { id: "9", title: "Guia rápido: Primeira compra", type: "guide", category: "Início Rápido", content: "## Sua primeira compra em 5 passos\n\n1. Acesse **Requisições** → **Nova Requisição**\n2. Descreva o que precisa comprar\n3. Aguarde as propostas dos fornecedores\n4. Compare e avalie as propostas recebidas\n5. Aprove a melhor proposta e gere o pedido", excerpt: "Guia passo a passo para realizar sua primeira compra." },
  { id: "10", title: "Guia: Gestão de fornecedores", type: "guide", category: "Fornecedores", content: "## Gerenciando sua base de fornecedores\n\nMantenha seu diretório atualizado para melhores resultados:\n\n- Cadastre fornecedores com informações completas\n- Envie questionários de qualificação\n- Avalie o desempenho com base nas entregas\n- Monitore documentação e certificações", excerpt: "Como gerenciar eficientemente sua base de fornecedores." },
];

export default function HelpCenterPage() {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState("");
  const [expandedTopicId, setExpandedTopicId] = useState<string | null>(null);
  const [feedbackGiven, setFeedbackGiven] = useState<Record<string, "useful" | "not_useful">>({});

  const { data: topics } = useQuery<HelpTopic[]>({
    queryKey: ["/api/help/topics"],
    retry: false,
    staleTime: 1000 * 60 * 10,
  });

  const feedbackMutation = useMutation({
    mutationFn: async ({ topicId, useful }: { topicId: string; useful: boolean }) => {
      await apiRequest("POST", `/api/help/topics/${topicId}/feedback`, { useful });
    },
  });

  const resetTourMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("PUT", "/api/onboarding/progress", {
        tourCompleted: false,
        tourDismissed: false,
        tourCurrentStep: 0,
      });
      return res.json();
    },
    onSuccess: (data) => {
      queryClient.setQueryData(["/api/onboarding/progress"], data);
    },
  });

  const allTopics = topics && topics.length > 0 ? topics : FALLBACK_TOPICS;

  const filterTopics = (type: string) => {
    return allTopics.filter((t) => {
      const matchesType = t.type === type;
      const matchesSearch =
        !searchTerm ||
        t.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        t.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (t.excerpt || "").toLowerCase().includes(searchTerm.toLowerCase());
      return matchesType && matchesSearch;
    });
  };

  const handleFeedback = (topicId: string, useful: boolean) => {
    setFeedbackGiven((prev) => ({ ...prev, [topicId]: useful ? "useful" : "not_useful" }));
    feedbackMutation.mutate({ topicId, useful });
  };

  const toggleExpand = (topicId: string) => {
    setExpandedTopicId((prev) => (prev === topicId ? null : topicId));
  };

  const renderTopicCard = (topic: HelpTopic) => {
    const isExpanded = expandedTopicId === topic.id;
    const feedback = feedbackGiven[topic.id];

    return (
      <Card
        key={topic.id}
        className="border border-gray-200 hover:border-[#003467]/30 transition-colors cursor-pointer"
        data-testid={`card-help-topic-${topic.id}`}
      >
        <CardHeader className="pb-2" onClick={() => toggleExpand(topic.id)}>
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <Badge
                  variant="secondary"
                  className="text-xs shrink-0"
                  style={{ backgroundColor: "#003467", color: "white" }}
                  data-testid={`badge-category-${topic.id}`}
                >
                  {topic.category}
                </Badge>
              </div>
              <CardTitle className="text-base font-semibold text-gray-900" data-testid={`text-title-${topic.id}`}>
                {topic.title}
              </CardTitle>
              {!isExpanded && topic.excerpt && (
                <p className="text-sm text-gray-500 mt-1 line-clamp-2" data-testid={`text-excerpt-${topic.id}`}>
                  {topic.excerpt}
                </p>
              )}
            </div>
            <Button variant="ghost" size="sm" className="shrink-0 text-gray-400" data-testid={`button-expand-${topic.id}`}>
              {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </Button>
          </div>
        </CardHeader>
        {isExpanded && (
          <CardContent className="pt-0" data-testid={`content-expanded-${topic.id}`}>
            <div className="border-t pt-3 mt-1">
              <div className="prose prose-sm max-w-none text-gray-700 whitespace-pre-wrap">
                {topic.content}
              </div>
              <div className="flex items-center gap-3 mt-4 pt-3 border-t">
                <span className="text-sm text-gray-500">Este artigo foi útil?</span>
                <Button
                  variant={feedback === "useful" ? "default" : "outline"}
                  size="sm"
                  onClick={(e) => { e.stopPropagation(); handleFeedback(topic.id, true); }}
                  className={feedback === "useful" ? "bg-[#3DDE59] text-[#003467] hover:bg-[#35c750]" : ""}
                  disabled={!!feedback}
                  data-testid={`button-useful-${topic.id}`}
                >
                  <ThumbsUp className="h-3.5 w-3.5 mr-1" />
                  Útil
                </Button>
                <Button
                  variant={feedback === "not_useful" ? "default" : "outline"}
                  size="sm"
                  onClick={(e) => { e.stopPropagation(); handleFeedback(topic.id, false); }}
                  className={feedback === "not_useful" ? "bg-red-500 text-white hover:bg-red-600" : ""}
                  disabled={!!feedback}
                  data-testid={`button-not-useful-${topic.id}`}
                >
                  <ThumbsDown className="h-3.5 w-3.5 mr-1" />
                  Não útil
                </Button>
                {feedback && (
                  <span className="text-xs text-gray-400 ml-2">Obrigado pelo feedback!</span>
                )}
              </div>
            </div>
          </CardContent>
        )}
      </Card>
    );
  };

  const renderTopicList = (type: string) => {
    const filtered = filterTopics(type);
    if (filtered.length === 0) {
      return (
        <div className="text-center py-12 text-gray-400" data-testid={`empty-${type}`}>
          <HelpCircle className="h-12 w-12 mx-auto mb-3 opacity-50" />
          <p className="text-base font-medium">Nenhum tópico encontrado</p>
          <p className="text-sm mt-1">Tente ajustar sua busca</p>
        </div>
      );
    }
    return (
      <div className="space-y-3" data-testid={`list-topics-${type}`}>
        {filtered.map(renderTopicCard)}
      </div>
    );
  };

  return (
    <div className="p-6 max-w-4xl mx-auto" data-testid="page-help-center">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-[#003467]" data-testid="text-page-title">
            Centro de Ajuda
          </h1>
          <p className="text-gray-500 text-sm mt-1">
            Encontre respostas, tutoriais e guias para utilizar a plataforma
          </p>
        </div>
        <Button
          variant="outline"
          onClick={() => resetTourMutation.mutate()}
          disabled={resetTourMutation.isPending}
          className="border-[#003467] text-[#003467] hover:bg-[#003467] hover:text-white"
          data-testid="button-reset-tour"
        >
          <RotateCcw className="h-4 w-4 mr-2" />
          Refazer Tour
        </Button>
      </div>

      <div className="relative mb-6">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
        <Input
          placeholder="Buscar tópicos de ajuda..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-10"
          data-testid="input-search-help"
        />
      </div>

      <Tabs defaultValue="doc" data-testid="tabs-help-categories">
        <TabsList className="w-full grid grid-cols-4 mb-4">
          {TAB_CONFIG.map(({ value, label, icon: Icon }) => (
            <TabsTrigger key={value} value={value} className="text-sm" data-testid={`tab-${value}`}>
              <Icon className="h-4 w-4 mr-1.5" />
              {label}
            </TabsTrigger>
          ))}
        </TabsList>
        {TAB_CONFIG.map(({ value }) => (
          <TabsContent key={value} value={value}>
            {renderTopicList(value)}
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
