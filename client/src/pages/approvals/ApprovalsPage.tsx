import { useState, useEffect } from "react";
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle,
  CardDescription
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  CheckCircle2, 
  XCircle, 
  Clock, 
  FileText,
  User,
  Users,
  ChevronRight,
  AlertCircle,
  ArrowRight,
  Forward
} from "lucide-react";
import { approvalsApi, usersApi, ApprovalInstance } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Link } from "wouter";

export default function ApprovalsPage() {
  const [pendingApprovals, setPendingApprovals] = useState<ApprovalInstance[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [selectedApproval, setSelectedApproval] = useState<ApprovalInstance | null>(null);
  const [showApproveDialog, setShowApproveDialog] = useState(false);
  const [showRejectDialog, setShowRejectDialog] = useState(false);
  const [showDelegateDialog, setShowDelegateDialog] = useState(false);
  const [comment, setComment] = useState("");
  const [delegatedToId, setDelegatedToId] = useState("");
  const [users, setUsers] = useState<any[]>([]);
  const { toast } = useToast();
  const { user } = useAuth();

  const organizationId = (user as any)?.organizationId || "";

  useEffect(() => {
    fetchPendingApprovals();
    if (organizationId) {
      fetchUsers();
    }
  }, [organizationId]);

  async function fetchPendingApprovals() {
    try {
      setLoading(true);
      setError(null);
      const data = await approvalsApi.listPending();
      setPendingApprovals(data);
    } catch (err: any) {
      setError(err.message || "Erro ao carregar aprovações pendentes");
    } finally {
      setLoading(false);
    }
  }

  async function fetchUsers() {
    try {
      if (!organizationId) return;
      const data = await usersApi.list(organizationId);
      setUsers(data as any[]);
    } catch (err) {
      console.error("Error fetching users:", err);
    }
  }

  async function handleApprove() {
    if (!selectedApproval) return;
    try {
      setProcessingId(selectedApproval.id);
      await approvalsApi.action(selectedApproval.id, {
        action: "approved",
        comment: comment || undefined,
      });
      toast({
        title: "Aprovado",
        description: "A requisição foi aprovada com sucesso.",
      });
      setShowApproveDialog(false);
      setComment("");
      setSelectedApproval(null);
      fetchPendingApprovals();
    } catch (err: any) {
      toast({
        title: "Erro",
        description: err.message || "Falha ao aprovar",
        variant: "destructive",
      });
    } finally {
      setProcessingId(null);
    }
  }

  async function handleReject() {
    if (!selectedApproval) return;
    if (!comment.trim()) {
      toast({
        title: "Comentário obrigatório",
        description: "Informe o motivo da rejeição.",
        variant: "destructive",
      });
      return;
    }
    try {
      setProcessingId(selectedApproval.id);
      await approvalsApi.action(selectedApproval.id, {
        action: "rejected",
        comment,
      });
      toast({
        title: "Rejeitado",
        description: "A requisição foi rejeitada.",
      });
      setShowRejectDialog(false);
      setComment("");
      setSelectedApproval(null);
      fetchPendingApprovals();
    } catch (err: any) {
      toast({
        title: "Erro",
        description: err.message || "Falha ao rejeitar",
        variant: "destructive",
      });
    } finally {
      setProcessingId(null);
    }
  }

  async function handleDelegate() {
    if (!selectedApproval || !delegatedToId) return;
    try {
      setProcessingId(selectedApproval.id);
      await approvalsApi.action(selectedApproval.id, {
        action: "delegated",
        comment: comment || undefined,
        delegatedToId,
      });
      toast({
        title: "Delegado",
        description: "A aprovação foi delegada com sucesso.",
      });
      setShowDelegateDialog(false);
      setComment("");
      setDelegatedToId("");
      setSelectedApproval(null);
      fetchPendingApprovals();
    } catch (err: any) {
      toast({
        title: "Erro",
        description: err.message || "Falha ao delegar",
        variant: "destructive",
      });
    } finally {
      setProcessingId(null);
    }
  }

  function getApproverTypeIcon(type: string) {
    switch (type) {
      case "user": return <User className="h-4 w-4" />;
      case "role": return <Users className="h-4 w-4" />;
      default: return <Users className="h-4 w-4" />;
    }
  }

  function getRoleName(role: string) {
    const roleNames: Record<string, string> = {
      admin: "Administrador",
      gestor: "Gestor",
      comprador: "Comprador",
      aprovador: "Aprovador",
      requisitante: "Requisitante",
    };
    return roleNames[role] || role;
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-heading font-bold text-foreground">Aprovações Pendentes</h1>
          <p className="text-muted-foreground">Requisições aguardando sua aprovação.</p>
        </div>
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Card key={i}>
              <CardHeader>
                <Skeleton className="h-6 w-64" />
                <Skeleton className="h-4 w-48" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-24 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-heading font-bold text-foreground">Aprovações Pendentes</h1>
          <p className="text-muted-foreground">Requisições aguardando sua aprovação.</p>
        </div>
        <Card className="border-destructive">
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 text-destructive">
              <AlertCircle className="h-5 w-5" />
              <span>{error}</span>
            </div>
            <Button onClick={fetchPendingApprovals} className="mt-4">
              Tentar novamente
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-heading font-bold text-foreground">Aprovações Pendentes</h1>
        <p className="text-muted-foreground">
          {pendingApprovals.length === 0 
            ? "Nenhuma requisição aguardando sua aprovação."
            : `${pendingApprovals.length} requisição(ões) aguardando sua aprovação.`
          }
        </p>
      </div>

      {pendingApprovals.length === 0 ? (
        <Card>
          <CardContent className="pt-6 text-center">
            <CheckCircle2 className="h-12 w-12 text-green-500 mx-auto mb-4" />
            <h3 className="text-lg font-semibold">Tudo em dia!</h3>
            <p className="text-muted-foreground">Você não tem aprovações pendentes no momento.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {pendingApprovals.map((approval) => (
            <Card key={approval.id} className="border-l-4 border-l-[#003467]" data-testid={`approval-card-${approval.id}`}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <FileText className="h-5 w-5 text-[#003467]" />
                      {approval.request?.title || "Requisição"}
                    </CardTitle>
                    <CardDescription>
                      Código: {approval.request?.code || "N/A"} | 
                      Enviado por: {approval.submittedBy?.name || "Usuário"} | 
                      {approval.submittedAt && format(new Date(approval.submittedAt), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR })}
                    </CardDescription>
                  </div>
                  <Badge variant="outline" className="text-orange-600 border-orange-600">
                    <Clock className="h-3 w-3 mr-1" />
                    Aguardando Aprovação
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {approval.request?.description && (
                  <p className="text-sm text-muted-foreground line-clamp-2">
                    {approval.request.description}
                  </p>
                )}

                <div className="flex items-center gap-2 p-3 bg-muted/50 rounded-lg">
                  <span className="text-sm font-medium">Fluxo:</span>
                  <span className="text-sm">{approval.workflow?.name || "Fluxo de aprovação"}</span>
                  <ChevronRight className="h-4 w-4 text-muted-foreground" />
                  <Badge variant="secondary" className="flex items-center gap-1">
                    {getApproverTypeIcon(approval.currentStep?.approverType || "role")}
                    Etapa {approval.currentStepOrder}: {approval.currentStep?.name || "Aprovação"}
                  </Badge>
                </div>

                {approval.steps && approval.steps.length > 1 && (
                  <div className="flex items-center gap-2 overflow-x-auto pb-2">
                    {approval.steps.map((step, index) => (
                      <div key={step.id} className="flex items-center">
                        <div className={`
                          w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold
                          ${step.stepOrder < approval.currentStepOrder 
                            ? "bg-green-500 text-white" 
                            : step.stepOrder === approval.currentStepOrder 
                              ? "bg-[#003467] text-white border-2 border-[#3DDE59]" 
                              : "bg-gray-200 text-gray-500"
                          }
                        `}>
                          {step.stepOrder < approval.currentStepOrder ? (
                            <CheckCircle2 className="h-4 w-4" />
                          ) : (
                            step.stepOrder
                          )}
                        </div>
                        {index < (approval.steps?.length || 0) - 1 && (
                          <ArrowRight className="h-4 w-4 text-gray-400 mx-1" />
                        )}
                      </div>
                    ))}
                  </div>
                )}

                <div className="flex items-center justify-end gap-2 pt-2 border-t">
                  {approval.currentStep?.allowDelegation && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setSelectedApproval(approval);
                        setShowDelegateDialog(true);
                      }}
                      disabled={processingId === approval.id}
                      data-testid={`btn-delegate-${approval.id}`}
                    >
                      <Forward className="h-4 w-4 mr-1" />
                      Delegar
                    </Button>
                  )}
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-red-600 hover:text-red-700 hover:bg-red-50"
                    onClick={() => {
                      setSelectedApproval(approval);
                      setShowRejectDialog(true);
                    }}
                    disabled={processingId === approval.id}
                    data-testid={`btn-reject-${approval.id}`}
                  >
                    <XCircle className="h-4 w-4 mr-1" />
                    Rejeitar
                  </Button>
                  <Button
                    size="sm"
                    className="bg-[#003467] hover:bg-[#002850]"
                    onClick={() => {
                      setSelectedApproval(approval);
                      setShowApproveDialog(true);
                    }}
                    disabled={processingId === approval.id}
                    data-testid={`btn-approve-${approval.id}`}
                  >
                    <CheckCircle2 className="h-4 w-4 mr-1" />
                    Aprovar
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={showApproveDialog} onOpenChange={setShowApproveDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Aprovar Requisição</DialogTitle>
            <DialogDescription>
              Tem certeza que deseja aprovar esta requisição?
              {selectedApproval?.request?.title && (
                <span className="block font-medium text-foreground mt-1">
                  "{selectedApproval.request.title}"
                </span>
              )}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="approve-comment">Comentário (opcional)</Label>
              <Textarea
                id="approve-comment"
                placeholder="Adicione um comentário sobre a aprovação..."
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                data-testid="input-approve-comment"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => {
              setShowApproveDialog(false);
              setComment("");
            }}>
              Cancelar
            </Button>
            <Button
              onClick={handleApprove}
              className="bg-[#003467] hover:bg-[#002850]"
              disabled={processingId !== null}
              data-testid="btn-confirm-approve"
            >
              <CheckCircle2 className="h-4 w-4 mr-1" />
              Confirmar Aprovação
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={showRejectDialog} onOpenChange={setShowRejectDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Rejeitar Requisição</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja rejeitar esta requisição? Esta ação não pode ser desfeita.
              {selectedApproval?.request?.title && (
                <span className="block font-medium text-foreground mt-1">
                  "{selectedApproval.request.title}"
                </span>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="reject-comment">Motivo da rejeição *</Label>
              <Textarea
                id="reject-comment"
                placeholder="Informe o motivo da rejeição..."
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                required
                data-testid="input-reject-comment"
              />
            </div>
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => {
              setComment("");
            }}>
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleReject}
              className="bg-red-600 hover:bg-red-700"
              disabled={processingId !== null}
              data-testid="btn-confirm-reject"
            >
              <XCircle className="h-4 w-4 mr-1" />
              Confirmar Rejeição
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Dialog open={showDelegateDialog} onOpenChange={setShowDelegateDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delegar Aprovação</DialogTitle>
            <DialogDescription>
              Delegue a aprovação desta requisição para outro usuário.
              {selectedApproval?.request?.title && (
                <span className="block font-medium text-foreground mt-1">
                  "{selectedApproval.request.title}"
                </span>
              )}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="delegate-to">Delegar para *</Label>
              <Select value={delegatedToId} onValueChange={setDelegatedToId}>
                <SelectTrigger data-testid="select-delegate-to">
                  <SelectValue placeholder="Selecione um usuário..." />
                </SelectTrigger>
                <SelectContent>
                  {users.map((user) => (
                    <SelectItem key={user.id} value={user.id}>
                      {user.name} ({getRoleName(user.role)})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="delegate-comment">Comentário (opcional)</Label>
              <Textarea
                id="delegate-comment"
                placeholder="Adicione uma nota sobre a delegação..."
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                data-testid="input-delegate-comment"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => {
              setShowDelegateDialog(false);
              setComment("");
              setDelegatedToId("");
            }}>
              Cancelar
            </Button>
            <Button
              onClick={handleDelegate}
              className="bg-[#003467] hover:bg-[#002850]"
              disabled={processingId !== null || !delegatedToId}
              data-testid="btn-confirm-delegate"
            >
              <Forward className="h-4 w-4 mr-1" />
              Confirmar Delegação
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
