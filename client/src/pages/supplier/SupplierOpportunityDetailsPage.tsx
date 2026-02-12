import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { 
  ArrowLeft, 
  Clock, 
  MapPin, 
  Building, 
  FileText, 
  Package, 
  CheckCircle2, 
  AlertTriangle,
  Send,
  Loader2,
  Calendar,
  MessageSquare
} from "lucide-react";
import { useLocation, useRoute } from "wouter";
import ChatPanel from "@/components/chat/ChatPanel";
import { useAuth } from "@/hooks/use-auth";

interface RequestItem {
  id: number;
  name: string;
  description: string | null;
  category: string | null;
  ncmCode: string | null;
  quantity: number;
  unit: string;
  targetPrice: string | null;
}

interface Opportunity {
  id: string;
  code: string;
  title: string;
  description: string | null;
  type: string;
  currency: string;
  deadline: string | null;
  desiredDeliveryDate: string | null;
  deliveryLocation: string | null;
  deliveryFlexible: boolean | null;
  visibility: string;
  status: string;
  publishedAt: string | null;
  buyerName: string;
  items: RequestItem[];
}

export default function SupplierOpportunityDetailsPage() {
  const [, setLocation] = useLocation();
  const [match, params] = useRoute("/supplier/opportunities/:id");
  const { user } = useAuth();
  
  const [opportunity, setOpportunity] = useState<Opportunity | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (params?.id) {
      fetchOpportunity(params.id);
    }
  }, [params?.id]);

  const fetchOpportunity = async (id: string) => {
    try {
      const response = await fetch(`/api/supplier/opportunities/${id}`, {
        credentials: "include",
      });
      
      if (!response.ok) {
        if (response.status === 404) {
          setError("Oportunidade não encontrada ou não disponível.");
        } else {
          setError("Erro ao carregar oportunidade.");
        }
        return;
      }
      
      const data = await response.json();
      setOpportunity(data);
    } catch (err) {
      console.error("Error fetching opportunity:", err);
      setError("Erro ao carregar oportunidade.");
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (date: string | null) => {
    if (!date) return "-";
    return new Date(date).toLocaleDateString("pt-BR");
  };

  const formatDeadline = (deadline: string | null) => {
    if (!deadline) return { text: "Sem prazo definido", days: null, urgent: false };
    const date = new Date(deadline);
    const now = new Date();
    const diff = date.getTime() - now.getTime();
    const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
    
    if (days < 0) return { text: "Encerrado", days: 0, urgent: true };
    if (days === 0) return { text: "Último dia", days: 0, urgent: true };
    if (days === 1) return { text: "1 dia restante", days: 1, urgent: true };
    if (days <= 3) return { text: `${days} dias restantes`, days, urgent: true };
    if (days <= 7) return { text: `${days} dias restantes`, days, urgent: false };
    return { text: `${Math.ceil(days / 7)} semanas restantes`, days, urgent: false };
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case "rfp": return "RFP - Proposta";
      case "rfq": return "RFQ - Cotação";
      case "rfi": return "RFI - Informação";
      default: return type.toUpperCase();
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2 className="h-8 w-8 animate-spin text-[#003467]" />
      </div>
    );
  }

  if (error || !opportunity) {
    return (
      <div className="max-w-2xl mx-auto py-12">
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <AlertTriangle className="h-12 w-12 text-amber-500 mb-4" />
            <h3 className="text-lg font-semibold text-[#003467]">
              {error || "Oportunidade não encontrada"}
            </h3>
            <p className="text-muted-foreground mb-4">
              A oportunidade pode ter sido encerrada ou removida.
            </p>
            <Button
              onClick={() => setLocation("/supplier/opportunities")}
              className="bg-[#003467] hover:bg-[#002850]"
            >
              Voltar para Oportunidades
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const deadlineInfo = formatDeadline(opportunity.deadline);

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-20" data-testid="opportunity-details-page">
      <div className="flex flex-col gap-4">
        <Button 
          variant="ghost" 
          className="w-fit pl-0 hover:bg-transparent hover:text-[#003467]" 
          onClick={() => setLocation("/supplier/opportunities")}
          data-testid="back-btn"
        >
          <ArrowLeft className="mr-2 h-4 w-4" /> Voltar para Oportunidades
        </Button>
        
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b pb-6">
          <div>
            <div className="flex items-center gap-3 mb-2 flex-wrap">
              <Badge variant="outline" className="border-[#003467] text-[#003467] bg-blue-50/50">
                {opportunity.code}
              </Badge>
              <Badge className={`
                ${opportunity.type === "rfp" ? "bg-blue-500 hover:bg-blue-600" : ""}
                ${opportunity.type === "rfq" ? "bg-green-500 hover:bg-green-600" : ""}
                ${opportunity.type === "rfi" ? "bg-amber-500 hover:bg-amber-600" : ""}
              `}>
                {getTypeLabel(opportunity.type)}
              </Badge>
              <Badge className="bg-[#3DDE59] text-[#003467] hover:bg-[#32c94d]">
                Aberta
              </Badge>
            </div>
            <h1 className="text-3xl font-heading font-bold text-[#003467]" data-testid="opportunity-title">
              {opportunity.title}
            </h1>
            <div className="flex items-center gap-4 mt-2 text-muted-foreground flex-wrap">
              <span className="font-medium text-foreground flex items-center gap-2">
                <Building className="h-4 w-4" /> {opportunity.buyerName}
              </span>
              {opportunity.deliveryLocation && (
                <span className="flex items-center gap-2">
                  <MapPin className="h-4 w-4" /> {opportunity.deliveryLocation}
                </span>
              )}
            </div>
          </div>

          <div className="flex flex-col items-end gap-2">
            <div className={`text-right px-4 py-2 rounded-lg border ${
              deadlineInfo.urgent 
                ? "bg-amber-50 border-amber-100" 
                : "bg-green-50 border-green-100"
            }`}>
              <p className={`text-xs uppercase font-bold mb-1 ${
                deadlineInfo.urgent ? "text-amber-800" : "text-green-800"
              }`}>Prazo de Envio</p>
              <div className={`flex items-center gap-2 font-bold ${
                deadlineInfo.urgent ? "text-amber-700" : "text-green-700"
              }`}>
                <Clock className="h-4 w-4" /> {formatDate(opportunity.deadline)}
              </div>
              <p className={`text-xs mt-1 ${
                deadlineInfo.urgent ? "text-amber-600" : "text-green-600"
              }`}>{deadlineInfo.text}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-[#003467] flex items-center gap-2">
                <FileText className="h-5 w-5" /> Escopo e Objetivo
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {opportunity.description ? (
                <div className="bg-gray-50 p-4 rounded-lg border">
                  <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
                    {opportunity.description}
                  </p>
                </div>
              ) : (
                <p className="text-muted-foreground text-sm">
                  Nenhuma descrição fornecida.
                </p>
              )}
              
              {opportunity.desiredDeliveryDate && (
                <div className="flex items-center gap-2 text-sm">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span className="text-muted-foreground">Data desejada de entrega:</span>
                  <span className="font-medium">{formatDate(opportunity.desiredDeliveryDate)}</span>
                  {opportunity.deliveryFlexible && (
                    <Badge variant="secondary" className="text-xs">Flexível</Badge>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-[#003467] flex items-center gap-2">
                <Package className="h-5 w-5" /> Itens Solicitados ({opportunity.items.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              {opportunity.items.length === 0 ? (
                <p className="text-muted-foreground text-sm text-center py-4">
                  Nenhum item cadastrado.
                </p>
              ) : (
                <div className="space-y-4">
                  {opportunity.items.map((item) => (
                    <div key={item.id} className="border rounded-lg p-4 space-y-3" data-testid={`item-${item.id}`}>
                      <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
                        <div>
                          <div className="flex items-center gap-2 mb-1 flex-wrap">
                            {item.category && (
                              <Badge variant="outline" className="text-xs">{item.category}</Badge>
                            )}
                            {item.ncmCode && (
                              <Badge variant="secondary" className="text-xs font-mono">
                                NCM: {item.ncmCode}
                              </Badge>
                            )}
                          </div>
                          <h3 className="font-bold text-lg text-[#003467]">{item.name}</h3>
                          {item.description && (
                            <p className="text-sm text-muted-foreground mt-1">{item.description}</p>
                          )}
                        </div>
                        <div className="flex items-center gap-8 bg-gray-50 px-4 py-2 rounded-lg shrink-0">
                          <div className="text-center">
                            <p className="text-xs text-muted-foreground uppercase font-bold">Qtd</p>
                            <p className="font-bold text-lg">{item.quantity}</p>
                          </div>
                          <div className="text-center">
                            <p className="text-xs text-muted-foreground uppercase font-bold">Unid</p>
                            <p className="font-medium">{item.unit}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="bg-[#003467] text-white border-none shadow-lg">
            <CardHeader>
              <CardTitle className="text-lg">Sua Proposta</CardTitle>
              <CardDescription className="text-white/70">
                Esta oportunidade está aberta para receber propostas.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Button 
                onClick={() => setLocation(`/supplier/opportunities/${opportunity.id}/proposal`)}
                className="w-full bg-[#3DDE59] text-[#003467] font-bold hover:bg-[#32c94d] h-12 text-base shadow-sm"
                data-testid="start-proposal-btn"
              >
                <Send className="mr-2 h-4 w-4" /> Iniciar Proposta
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base text-[#003467]">Informações da Concorrência</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <div className="flex justify-between items-center py-2 border-b">
                <span className="text-muted-foreground">Tipo</span>
                <span className="font-bold">{getTypeLabel(opportunity.type)}</span>
              </div>
              
              <div className="flex justify-between items-center py-2 border-b">
                <span className="text-muted-foreground">Moeda</span>
                <span className="font-bold">{opportunity.currency}</span>
              </div>
              
              <div className="flex justify-between items-center py-2 border-b">
                <span className="text-muted-foreground">Total de Itens</span>
                <span className="font-bold">{opportunity.items.length}</span>
              </div>
              
              {opportunity.deliveryLocation && (
                <div className="flex justify-between items-center py-2 border-b">
                  <span className="text-muted-foreground">Local de Entrega</span>
                  <span className="font-medium text-right max-w-[150px] truncate" title={opportunity.deliveryLocation}>
                    {opportunity.deliveryLocation}
                  </span>
                </div>
              )}

              <div className="space-y-3 pt-2">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                  <span>Aceita Propostas Online</span>
                </div>
                {opportunity.visibility === "public" && (
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                    <span>Concorrência Pública</span>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {opportunity.publishedAt && (
            <Card className="bg-blue-50 border-blue-100">
              <CardContent className="pt-4">
                <p className="text-xs text-blue-700">
                  <span className="font-bold">Publicada em:</span> {formatDate(opportunity.publishedAt)}
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      <div data-testid="section-messages">
        <Card>
          <CardHeader>
            <CardTitle className="text-[#003467] flex items-center gap-2">
              <MessageSquare className="h-5 w-5" /> Mensagens
            </CardTitle>
            <CardDescription>
              Comunicação bidirecional sobre esta requisição
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ChatPanel
              requestId={opportunity.id}
              userId={(user as any)?.id || ""}
              userRole={(user as any)?.role || "supplier"}
              companyId={(user as any)?.companyId}
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
