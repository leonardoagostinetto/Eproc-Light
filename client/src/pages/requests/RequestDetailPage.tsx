import { useState, useEffect } from "react";
import { useRoute, Link, useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
  BookmarkPlus,
  RotateCcw,
  ArrowRightLeft,
  Send,
  Globe,
  Lock,
  Paperclip,
  Upload,
  Trash2,
  Download,
} from "lucide-react";
import { requestsApi, requestTemplatesApi, attachmentsApi, reorderApi } from "@/lib/api";
import RequestTransferDialog from "@/components/business-units/RequestTransferDialog";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import ChatPanel from "@/components/chat/ChatPanel";
import { ApprovalTimeline } from "@/components/audit/ApprovalTimeline";

interface RequestDetail {
  id: string;
  code: string;
  organizationId: string;
  title: string;
  description?: string;
  type: string;
  status: string;
  visibility?: string;
  costCenterId?: string;
  deadline?: string;
  desiredDeliveryDate?: string;
  deliveryLocation?: string;
  publishedAt?: string;
  createdById: string;
  createdAt: string;
  updatedAt: string;
}

interface RequestAttachment {
  id: string;
  requestId: string;
  fileName: string;
  fileSize: number;
  mimeType: string | null;
  storagePath: string;
  uploadedBy: string;
  createdAt: string;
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
  const { toast } = useToast();
  const [, navigate] = useLocation();

  const [request, setRequest] = useState<RequestDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState("details");
  
  const [saveTemplateOpen, setSaveTemplateOpen] = useState(false);
  const [savingTemplate, setSavingTemplate] = useState(false);
  const [templateData, setTemplateData] = useState({
    name: "",
    description: "",
    category: "",
  });
  const [reordering, setReordering] = useState(false);
  const [transferDialogOpen, setTransferDialogOpen] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [attachments, setAttachments] = useState<RequestAttachment[]>([]);
  const [uploading, setUploading] = useState(false);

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

  useEffect(() => {
    async function fetchAttachments() {
      if (!requestId) return;
      try {
        const data = await attachmentsApi.list(requestId);
        setAttachments(data);
      } catch (err) {
        console.error("Error fetching attachments:", err);
      }
    }
    fetchAttachments();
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

  async function handleSaveAsTemplate() {
    if (!templateData.name.trim()) {
      toast({
        title: "Erro",
        description: "O nome do modelo é obrigatório.",
        variant: "destructive",
      });
      return;
    }

    try {
      setSavingTemplate(true);
      await requestTemplatesApi.saveFromRequest(requestId, templateData);
      toast({
        title: "Sucesso",
        description: "Requisição salva como modelo.",
      });
      setSaveTemplateOpen(false);
      setTemplateData({ name: "", description: "", category: "" });
    } catch (err: any) {
      console.error("Error saving as template:", err);
      toast({
        title: "Erro",
        description: err.message || "Não foi possível salvar como modelo.",
        variant: "destructive",
      });
    } finally {
      setSavingTemplate(false);
    }
  }

  async function handleReorder() {
    try {
      setReordering(true);
      const result = await reorderApi.fromRequest(requestId);
      
      let alertMessages: string[] = [];
      if (result.alerts?.priceUpdates && result.alerts.priceUpdates.length > 0) {
        alertMessages.push(`${result.alerts.priceUpdates.length} item(ns) com preço atualizado`);
      }
      if (result.alerts?.supplierAlerts && result.alerts.supplierAlerts.length > 0) {
        alertMessages.push(`${result.alerts.supplierAlerts.length} fornecedor(es) com alerta`);
      }
      
      toast({
        title: "Sucesso",
        description: `Nova requisição ${result.request.code} criada.${alertMessages.length > 0 ? ' ⚠ ' + alertMessages.join('; ') : ''}`,
      });
      navigate(`/requests/${result.request.id}`);
    } catch (err: any) {
      console.error("Error reordering:", err);
      toast({
        title: "Erro",
        description: err.message || "Não foi possível reordenar.",
        variant: "destructive",
      });
    } finally {
      setReordering(false);
    }
  }

  async function handlePublish() {
    if (!request || request.status !== "draft") return;
    try {
      setPublishing(true);
      const published = await requestsApi.publish(request.id) as RequestDetail;
      setRequest(published);
      toast({
        title: "Sucesso",
        description: `Requisição ${request.code} publicada com sucesso.`,
      });
    } catch (err: any) {
      console.error("Error publishing request:", err);
      toast({
        title: "Erro ao Publicar",
        description: err.message || "Não foi possível publicar a requisição.",
        variant: "destructive",
      });
    } finally {
      setPublishing(false);
    }
  }

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploading(true);
    try {
      for (const file of Array.from(files)) {
        const { uploadURL, storagePath } = await attachmentsApi.getUploadUrl(requestId, {
          fileName: file.name,
          fileSize: file.size,
          mimeType: file.type,
        });

        await fetch(uploadURL, {
          method: "PUT",
          body: file,
          headers: {
            "Content-Type": file.type || "application/octet-stream",
          },
        });

        const attachment = await attachmentsApi.save(requestId, {
          fileName: file.name,
          fileSize: file.size,
          mimeType: file.type,
          storagePath,
        });

        setAttachments(prev => [...prev, attachment]);
      }
      toast({
        title: "Anexo adicionado",
        description: `${files.length} arquivo(s) enviado(s) com sucesso.`,
      });
    } catch (err: any) {
      console.error("Error uploading file:", err);
      toast({
        title: "Erro no upload",
        description: err.message || "Não foi possível enviar o arquivo.",
        variant: "destructive",
      });
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  }

  async function removeAttachment(id: string) {
    try {
      await attachmentsApi.remove(requestId, id);
      setAttachments(prev => prev.filter(a => a.id !== id));
      toast({
        title: "Anexo removido",
        description: "O anexo foi removido com sucesso.",
      });
    } catch (err: any) {
      console.error("Error removing attachment:", err);
      toast({
        title: "Erro",
        description: err.message || "Não foi possível remover o anexo.",
        variant: "destructive",
      });
    }
  }

  function formatFileSize(bytes: number) {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }

  const isCompleted = request?.status === "closed" || request?.status === "approved";
  const isDraft = request?.status === "draft";
  const canReorder = !isDraft;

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
          {isDraft && (
            <Button
              onClick={handlePublish}
              disabled={publishing}
              className="bg-[#3DDE59] hover:bg-[#35c550] text-white"
              data-testid="button-publish"
            >
              {publishing ? (
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
              ) : (
                <Send className="h-4 w-4 mr-2" />
              )}
              Publicar
            </Button>
          )}
          {!isCompleted && !isDraft && (
            <Button
              variant="outline"
              onClick={() => setTransferDialogOpen(true)}
              data-testid="button-transfer"
            >
              <ArrowRightLeft className="h-4 w-4 mr-2" />
              Transferir
            </Button>
          )}
          {canReorder && (
            <Button
              variant="outline"
              onClick={handleReorder}
              disabled={reordering}
              data-testid="button-reorder"
            >
              {reordering ? (
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
              ) : (
                <RotateCcw className="h-4 w-4 mr-2" />
              )}
              Comprar Novamente
            </Button>
          )}
          <Button
            variant="outline"
            onClick={() => {
              setTemplateData({
                name: request.title,
                description: request.description || "",
                category: "",
              });
              setSaveTemplateOpen(true);
            }}
            data-testid="button-save-as-template"
          >
            <BookmarkPlus className="h-4 w-4 mr-2" />
            Salvar como Modelo
          </Button>
          <Badge variant="secondary" className="uppercase text-xs">
            {request.type}
          </Badge>
          {request.visibility && (
            <Badge 
              variant="secondary" 
              className={request.visibility === "public" 
                ? "bg-emerald-100 text-emerald-700" 
                : "bg-orange-100 text-orange-700"
              }
              data-testid="badge-visibility"
            >
              {request.visibility === "public" 
                ? <><Globe className="h-3 w-3 mr-1 inline" />Aberta</> 
                : <><Lock className="h-3 w-3 mr-1 inline" />Privada</>
              }
            </Badge>
          )}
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
          <TabsTrigger value="attachments" className="gap-2" data-testid="tab-attachments">
            <Paperclip className="h-4 w-4" />
            Anexos {attachments.length > 0 && <Badge variant="secondary" className="ml-1 h-5 px-1.5">{attachments.length}</Badge>}
          </TabsTrigger>
          <TabsTrigger value="chat" className="gap-2" data-testid="tab-chat">
            <MessageSquare className="h-4 w-4" />
            Comunicação
          </TabsTrigger>
          <TabsTrigger value="timeline" className="gap-2" data-testid="tab-timeline">
            <Clock className="h-4 w-4" />
            Histórico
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
                <div className="space-y-1" data-testid="detail-deadline">
                  <label className="text-xs text-muted-foreground flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    Prazo de Propostas
                  </label>
                  <p className="text-sm font-medium">
                    {format(new Date(request.deadline), "dd/MM/yyyy")}
                  </p>
                </div>
              )}
              {request.publishedAt && (
                <div className="space-y-1" data-testid="detail-published-at">
                  <label className="text-xs text-muted-foreground flex items-center gap-1">
                    <Send className="h-3 w-3" />
                    Publicado em
                  </label>
                  <p className="text-sm font-medium">
                    {format(new Date(request.publishedAt), "dd/MM/yyyy 'às' HH:mm")}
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

        <TabsContent value="attachments" data-testid="attachments-tab-content">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Anexos da Requisição</CardTitle>
                  <CardDescription>Documentos, especificações e NDAs anexados</CardDescription>
                </div>
                <div>
                  <input
                    type="file"
                    id="file-upload"
                    className="hidden"
                    multiple
                    accept=".pdf,.doc,.docx,.xls,.xlsx,.png,.jpg,.jpeg"
                    onChange={handleFileUpload}
                    data-testid="input-file-upload"
                  />
                  <Button
                    variant="outline"
                    onClick={() => document.getElementById('file-upload')?.click()}
                    disabled={uploading}
                    data-testid="button-upload-attachment"
                  >
                    {uploading ? (
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    ) : (
                      <Upload className="h-4 w-4 mr-2" />
                    )}
                    {uploading ? "Enviando..." : "Anexar Arquivo"}
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {attachments.length === 0 ? (
                <div className="text-center py-8 border-2 border-dashed rounded-lg" data-testid="empty-attachments">
                  <Paperclip className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
                  <p className="text-muted-foreground text-sm">Nenhum anexo adicionado.</p>
                  <p className="text-xs text-muted-foreground mt-1">Clique em "Anexar Arquivo" para adicionar documentos.</p>
                </div>
              ) : (
                <div className="space-y-2" data-testid="attachments-list">
                  {attachments.map((att) => (
                    <div key={att.id} className="flex items-center justify-between border rounded-lg p-3 hover:bg-gray-50" data-testid={`attachment-${att.id}`}>
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 bg-blue-50 rounded-full flex items-center justify-center text-blue-500">
                          <FileText className="h-4 w-4" />
                        </div>
                        <div>
                          <p className="text-sm font-medium">{att.fileName}</p>
                          <p className="text-xs text-muted-foreground">{formatFileSize(att.fileSize)} • {format(new Date(att.createdAt), "dd/MM/yyyy HH:mm")}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        <Button variant="ghost" size="icon" className="h-8 w-8" asChild>
                          <a href={att.storagePath} target="_blank" rel="noopener noreferrer" data-testid={`download-attachment-${att.id}`}>
                            <Download className="h-4 w-4" />
                          </a>
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-red-500 hover:text-red-700" onClick={() => removeAttachment(att.id)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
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

        <TabsContent value="timeline" data-testid="timeline-tab-content">
          <ApprovalTimeline entityType="request" entityId={requestId} />
        </TabsContent>
      </Tabs>

      <Dialog open={saveTemplateOpen} onOpenChange={setSaveTemplateOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Salvar como Modelo</DialogTitle>
            <DialogDescription>
              Salve esta requisição como um modelo para usar novamente no futuro.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="template-name">Nome do Modelo *</Label>
              <Input
                id="template-name"
                placeholder="Ex: Notebook Padrão Funcionário"
                value={templateData.name}
                onChange={(e) => setTemplateData({ ...templateData, name: e.target.value })}
                data-testid="input-template-name"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="template-description">Descrição</Label>
              <Textarea
                id="template-description"
                placeholder="Descreva o uso deste modelo..."
                value={templateData.description}
                onChange={(e) => setTemplateData({ ...templateData, description: e.target.value })}
                data-testid="input-template-description"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="template-category">Categoria</Label>
              <Input
                id="template-category"
                placeholder="Ex: Hardware TI, Serviços, Consumíveis"
                value={templateData.category}
                onChange={(e) => setTemplateData({ ...templateData, category: e.target.value })}
                data-testid="input-template-category"
              />
            </div>
          </div>
          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => setSaveTemplateOpen(false)}
              data-testid="button-cancel-template"
            >
              Cancelar
            </Button>
            <Button 
              onClick={handleSaveAsTemplate}
              disabled={savingTemplate || !templateData.name.trim()}
              data-testid="button-confirm-template"
            >
              {savingTemplate ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
              Salvar Modelo
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <RequestTransferDialog
        open={transferDialogOpen}
        onOpenChange={setTransferDialogOpen}
        requestId={requestId}
        requestCode={request.code}
        currentUnitId={(request as any).businessUnitId}
        onSuccess={() => {
          toast({
            title: "Sucesso",
            description: "Solicitação de transferência enviada com sucesso.",
          });
        }}
      />
    </div>
  );
}
