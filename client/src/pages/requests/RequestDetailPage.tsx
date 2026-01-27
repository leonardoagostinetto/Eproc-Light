import { useState, useEffect } from "react";
import { useRoute, Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  ArrowLeft,
  FileText,
  MessageSquare,
  Users,
  ClipboardList,
  Clock,
  Calendar,
  Building,
  Loader2,
} from "lucide-react";
import { requestsApi } from "@/lib/api";
import { useAuth } from "@/hooks/use-auth";
import { format } from "date-fns";
import ChatPanel from "@/components/chat/ChatPanel";

interface RequestDetail {
  id: string;
  code: string;
  organizationId: string;
  title: string;
  description?: string;
  type: string;
  status: string;
  costCenterId?: string;
  deadline?: string;
  desiredDeliveryDate?: string;
  deliveryLocation?: string;
  createdById: string;
  createdAt: string;
  updatedAt: string;
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    published: "bg-sky-50 text-sky-700 border-sky-200",
    draft: "bg-slate-100 text-slate-600 border-slate-200",
    closed: "bg-gray-100 text-gray-500 border-gray-200",
    cancelled: "bg-red-50 text-red-700 border-red-200",
    pending_approval: "bg-orange-50 text-orange-700 border-orange-200",
    approved: "bg-green-50 text-green-700 border-green-200",
    rejected: "bg-red-50 text-red-700 border-red-200",
  };

  const labels: Record<string, string> = {
    published: "Publicado",
    draft: "Rascunho",
    closed: "Fechado",
    cancelled: "Cancelado",
    pending_approval: "Aguardando Aprovação",
    approved: "Aprovado",
    rejected: "Rejeitado",
  };

  const style = styles[status] || styles.draft;
  const label = labels[status] || status;

  return (
    <Badge variant="outline" className={`${style} border px-2.5 py-0.5 font-medium`}>
      {label}
    </Badge>
  );
}

export default function RequestDetailPage() {
  const [, params] = useRoute("/requests/:id");
  const requestId = params?.id || "";
  const { user } = useAuth();

  const [request, setRequest] = useState<RequestDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState("details");

  useEffect(() => {
    async function fetchRequest() {
      if (!requestId) return;

      try {
        setLoading(true);
        const data = await requestsApi.get(requestId);
        setRequest(data as RequestDetail);
      } catch (err: any) {
        console.error("Error fetching request:", err);
        setError(err.message || "Erro ao carregar requisição");
      } finally {
        setLoading(false);
      }
    }

    fetchRequest();
  }, [requestId]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (error || !request) {
    return (
      <div className="space-y-4">
        <Link href="/requests">
          <Button variant="ghost" className="gap-2">
            <ArrowLeft className="h-4 w-4" />
            Voltar
          </Button>
        </Link>
        <Card className="p-8 text-center">
          <p className="text-muted-foreground">{error || "Requisição não encontrada"}</p>
        </Card>
      </div>
    );
  }

  const userId = (user as any)?.id || "";
  const userRole = (user as any)?.role || "viewer";
  const companyId = (user as any)?.companyId;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/requests">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-heading font-bold">{request.title}</h1>
              <StatusBadge status={request.status} />
            </div>
            <p className="text-sm text-muted-foreground">
              <span className="font-mono">{request.code}</span> • Criado em{" "}
              {format(new Date(request.createdAt), "dd/MM/yyyy")}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="secondary" className="uppercase text-xs">
            {request.type}
          </Badge>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList>
          <TabsTrigger value="details" className="gap-2">
            <FileText className="h-4 w-4" />
            Detalhes
          </TabsTrigger>
          <TabsTrigger value="items" className="gap-2">
            <ClipboardList className="h-4 w-4" />
            Itens
          </TabsTrigger>
          <TabsTrigger value="proposals" className="gap-2">
            <Users className="h-4 w-4" />
            Propostas
          </TabsTrigger>
          <TabsTrigger value="chat" className="gap-2" data-testid="tab-chat">
            <MessageSquare className="h-4 w-4" />
            Comunicação
          </TabsTrigger>
        </TabsList>

        <TabsContent value="details" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Informações da Requisição</CardTitle>
              <CardDescription>Detalhes gerais sobre esta requisição</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-2">
              <div className="space-y-1">
                <label className="text-xs text-muted-foreground">Código</label>
                <p className="font-mono text-sm">{request.code}</p>
              </div>
              <div className="space-y-1">
                <label className="text-xs text-muted-foreground">Tipo</label>
                <p className="uppercase text-sm">{request.type}</p>
              </div>
              <div className="space-y-1">
                <label className="text-xs text-muted-foreground">Status</label>
                <div>
                  <StatusBadge status={request.status} />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-xs text-muted-foreground">Centro de Custo</label>
                <p className="text-sm">{request.costCenterId || "N/A"}</p>
              </div>
              {request.deadline && (
                <div className="space-y-1">
                  <label className="text-xs text-muted-foreground flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    Prazo de Propostas
                  </label>
                  <p className="text-sm">
                    {format(new Date(request.deadline), "dd/MM/yyyy")}
                  </p>
                </div>
              )}
              {request.desiredDeliveryDate && (
                <div className="space-y-1">
                  <label className="text-xs text-muted-foreground flex items-center gap-1">
                    <Calendar className="h-3 w-3" />
                    Entrega Desejada
                  </label>
                  <p className="text-sm">
                    {format(new Date(request.desiredDeliveryDate), "dd/MM/yyyy")}
                  </p>
                </div>
              )}
              {request.deliveryLocation && (
                <div className="space-y-1 md:col-span-2">
                  <label className="text-xs text-muted-foreground flex items-center gap-1">
                    <Building className="h-3 w-3" />
                    Local de Entrega
                  </label>
                  <p className="text-sm">{request.deliveryLocation}</p>
                </div>
              )}
              {request.description && (
                <div className="space-y-1 md:col-span-2">
                  <label className="text-xs text-muted-foreground">Descrição</label>
                  <p className="text-sm whitespace-pre-wrap">{request.description}</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="items">
          <Card>
            <CardHeader>
              <CardTitle>Itens da Requisição</CardTitle>
              <CardDescription>Lista de produtos/serviços solicitados</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground text-sm text-center py-8">
                Carregue os itens da requisição aqui
              </p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="proposals">
          <Card>
            <CardHeader>
              <CardTitle>Propostas Recebidas</CardTitle>
              <CardDescription>Propostas de fornecedores para esta requisição</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground text-sm text-center py-8">
                Nenhuma proposta recebida ainda
              </p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="chat" data-testid="chat-tab-content">
          <ChatPanel
            requestId={requestId}
            userId={userId}
            userRole={userRole}
            companyId={companyId}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
