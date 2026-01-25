import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle,
  CardDescription 
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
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
import { Skeleton } from "@/components/ui/skeleton";
import { 
  Plus, 
  Edit2, 
  Trash2, 
  ChevronDown, 
  ChevronUp,
  ArrowUp,
  ArrowDown,
  UserCircle,
  Users,
  Building2,
  Filter,
  Loader2
} from "lucide-react";
import { 
  approvalWorkflowsApi, 
  type ApprovalWorkflow, 
  type ApprovalWorkflowStep,
  type ApprovalWorkflowRule 
} from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

const ROLE_LABELS: Record<string, string> = {
  admin: "Administrador",
  gestor: "Gestor",
  comprador: "Comprador",
  aprovador: "Aprovador",
  requisitante: "Requisitante",
};

const APPROVER_TYPE_LABELS: Record<string, string> = {
  role: "Perfil",
  user: "Usuário Específico",
  cost_center_manager: "Gestor do Centro de Custo",
};

const RULE_FIELD_LABELS: Record<string, string> = {
  total_amount: "Valor Total",
  cost_center: "Centro de Custo",
  request_type: "Tipo de Requisição",
  category: "Categoria",
};

const RULE_OPERATOR_LABELS: Record<string, string> = {
  equals: "Igual a",
  not_equals: "Diferente de",
  greater_than: "Maior que",
  less_than: "Menor que",
  greater_or_equal: "Maior ou igual a",
  less_or_equal: "Menor ou igual a",
  contains: "Contém",
};

export default function AdminWorkflowPage() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  const [expandedWorkflowId, setExpandedWorkflowId] = useState<string | null>(null);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [deleteWorkflowId, setDeleteWorkflowId] = useState<string | null>(null);
  const [stepDialogOpen, setStepDialogOpen] = useState(false);
  const [editingStep, setEditingStep] = useState<ApprovalWorkflowStep | null>(null);
  const [ruleDialogOpen, setRuleDialogOpen] = useState(false);
  const [deleteStepId, setDeleteStepId] = useState<string | null>(null);
  const [deleteRuleId, setDeleteRuleId] = useState<string | null>(null);
  
  const [newWorkflow, setNewWorkflow] = useState({ name: "", description: "", isDefault: false });
  const [newStep, setNewStep] = useState({
    name: "",
    approverType: "role" as "role" | "user" | "cost_center_manager",
    approverRole: "gestor",
    approverUserId: "",
    timeoutHours: 24,
    allowDelegation: true,
    requireComment: false,
  });
  const [newRule, setNewRule] = useState({
    field: "total_amount",
    operator: "greater_than",
    value: "",
  });

  const { data: workflows, isLoading, error } = useQuery({
    queryKey: ["approval-workflows"],
    queryFn: () => approvalWorkflowsApi.list(),
  });

  const createWorkflowMutation = useMutation({
    mutationFn: (data: { name: string; description?: string; isDefault?: boolean }) =>
      approvalWorkflowsApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["approval-workflows"] });
      setCreateDialogOpen(false);
      setNewWorkflow({ name: "", description: "", isDefault: false });
      toast({ title: "Workflow criado com sucesso" });
    },
    onError: (err: Error) => {
      toast({ title: "Erro ao criar workflow", description: err.message, variant: "destructive" });
    },
  });

  const updateWorkflowMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<{ name: string; description: string; isActive: boolean; isDefault: boolean }> }) =>
      approvalWorkflowsApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["approval-workflows"] });
      toast({ title: "Workflow atualizado com sucesso" });
    },
    onError: (err: Error) => {
      toast({ title: "Erro ao atualizar workflow", description: err.message, variant: "destructive" });
    },
  });

  const deleteWorkflowMutation = useMutation({
    mutationFn: (id: string) => approvalWorkflowsApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["approval-workflows"] });
      setDeleteWorkflowId(null);
      toast({ title: "Workflow excluído com sucesso" });
    },
    onError: (err: Error) => {
      toast({ title: "Erro ao excluir workflow", description: err.message, variant: "destructive" });
    },
  });

  const addStepMutation = useMutation({
    mutationFn: ({ workflowId, data }: { workflowId: string; data: any }) =>
      approvalWorkflowsApi.addStep(workflowId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["approval-workflows"] });
      setStepDialogOpen(false);
      resetStepForm();
      toast({ title: "Etapa adicionada com sucesso" });
    },
    onError: (err: Error) => {
      toast({ title: "Erro ao adicionar etapa", description: err.message, variant: "destructive" });
    },
  });

  const updateStepMutation = useMutation({
    mutationFn: ({ stepId, data }: { stepId: string; data: any }) =>
      approvalWorkflowsApi.updateStep(stepId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["approval-workflows"] });
      setEditingStep(null);
      setStepDialogOpen(false);
      resetStepForm();
      toast({ title: "Etapa atualizada com sucesso" });
    },
    onError: (err: Error) => {
      toast({ title: "Erro ao atualizar etapa", description: err.message, variant: "destructive" });
    },
  });

  const deleteStepMutation = useMutation({
    mutationFn: (stepId: string) => approvalWorkflowsApi.deleteStep(stepId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["approval-workflows"] });
      setDeleteStepId(null);
      toast({ title: "Etapa excluída com sucesso" });
    },
    onError: (err: Error) => {
      toast({ title: "Erro ao excluir etapa", description: err.message, variant: "destructive" });
    },
  });

  const addRuleMutation = useMutation({
    mutationFn: ({ workflowId, data }: { workflowId: string; data: any }) =>
      approvalWorkflowsApi.addRule(workflowId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["approval-workflows"] });
      setRuleDialogOpen(false);
      setNewRule({ field: "total_amount", operator: "greater_than", value: "" });
      toast({ title: "Regra adicionada com sucesso" });
    },
    onError: (err: Error) => {
      toast({ title: "Erro ao adicionar regra", description: err.message, variant: "destructive" });
    },
  });

  const deleteRuleMutation = useMutation({
    mutationFn: (ruleId: string) => approvalWorkflowsApi.deleteRule(ruleId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["approval-workflows"] });
      setDeleteRuleId(null);
      toast({ title: "Regra excluída com sucesso" });
    },
    onError: (err: Error) => {
      toast({ title: "Erro ao excluir regra", description: err.message, variant: "destructive" });
    },
  });

  const resetStepForm = () => {
    setNewStep({
      name: "",
      approverType: "role",
      approverRole: "gestor",
      approverUserId: "",
      timeoutHours: 24,
      allowDelegation: true,
      requireComment: false,
    });
  };

  const handleCreateWorkflow = () => {
    if (!newWorkflow.name.trim()) {
      toast({ title: "Nome é obrigatório", variant: "destructive" });
      return;
    }
    createWorkflowMutation.mutate({
      name: newWorkflow.name,
      description: newWorkflow.description || undefined,
      isDefault: newWorkflow.isDefault,
    });
  };

  const handleToggleActive = (workflow: ApprovalWorkflow) => {
    updateWorkflowMutation.mutate({
      id: workflow.id,
      data: { isActive: !workflow.isActive },
    });
  };

  const handleToggleDefault = (workflow: ApprovalWorkflow) => {
    updateWorkflowMutation.mutate({
      id: workflow.id,
      data: { isDefault: !workflow.isDefault },
    });
  };

  const handleAddStep = () => {
    if (!expandedWorkflowId || !newStep.name.trim()) {
      toast({ title: "Nome da etapa é obrigatório", variant: "destructive" });
      return;
    }
    const workflow = workflows?.find(w => w.id === expandedWorkflowId);
    const stepOrder = (workflow?.steps?.length || 0) + 1;
    
    addStepMutation.mutate({
      workflowId: expandedWorkflowId,
      data: {
        stepOrder,
        name: newStep.name,
        approverType: newStep.approverType,
        approverRole: newStep.approverType === "role" ? newStep.approverRole : undefined,
        approverUserId: newStep.approverType === "user" ? newStep.approverUserId : undefined,
        timeoutHours: newStep.timeoutHours,
        allowDelegation: newStep.allowDelegation,
        requireComment: newStep.requireComment,
      },
    });
  };

  const handleUpdateStep = () => {
    if (!editingStep) return;
    updateStepMutation.mutate({
      stepId: editingStep.id,
      data: {
        name: newStep.name,
        approverType: newStep.approverType,
        approverRole: newStep.approverType === "role" ? newStep.approverRole : null,
        approverUserId: newStep.approverType === "user" ? newStep.approverUserId : null,
        timeoutHours: newStep.timeoutHours,
        allowDelegation: newStep.allowDelegation,
        requireComment: newStep.requireComment,
      },
    });
  };

  const handleEditStep = (step: ApprovalWorkflowStep) => {
    setEditingStep(step);
    setNewStep({
      name: step.name,
      approverType: step.approverType as "role" | "user" | "cost_center_manager",
      approverRole: step.approverRole || "gestor",
      approverUserId: step.approverUserId || "",
      timeoutHours: step.timeoutHours || 24,
      allowDelegation: step.allowDelegation,
      requireComment: step.requireComment,
    });
    setStepDialogOpen(true);
  };

  const handleMoveStep = (step: ApprovalWorkflowStep, direction: "up" | "down") => {
    const workflow = workflows?.find(w => w.id === step.workflowId);
    if (!workflow?.steps) return;
    
    const sortedSteps = [...workflow.steps].sort((a, b) => a.stepOrder - b.stepOrder);
    const currentIndex = sortedSteps.findIndex(s => s.id === step.id);
    const newIndex = direction === "up" ? currentIndex - 1 : currentIndex + 1;
    
    if (newIndex < 0 || newIndex >= sortedSteps.length) return;
    
    const otherStep = sortedSteps[newIndex];
    
    Promise.all([
      approvalWorkflowsApi.updateStep(step.id, { stepOrder: otherStep.stepOrder }),
      approvalWorkflowsApi.updateStep(otherStep.id, { stepOrder: step.stepOrder }),
    ]).then(() => {
      queryClient.invalidateQueries({ queryKey: ["approval-workflows"] });
    });
  };

  const handleAddRule = () => {
    if (!expandedWorkflowId || !newRule.value.trim()) {
      toast({ title: "Valor é obrigatório", variant: "destructive" });
      return;
    }
    addRuleMutation.mutate({
      workflowId: expandedWorkflowId,
      data: newRule,
    });
  };

  const getApproverIcon = (type: string) => {
    switch (type) {
      case "user": return <UserCircle className="h-4 w-4" />;
      case "role": return <Users className="h-4 w-4" />;
      case "cost_center_manager": return <Building2 className="h-4 w-4" />;
      default: return <Users className="h-4 w-4" />;
    }
  };

  const getApproverLabel = (step: ApprovalWorkflowStep) => {
    if (step.approverType === "role" && step.approverRole) {
      return ROLE_LABELS[step.approverRole] || step.approverRole;
    }
    if (step.approverType === "cost_center_manager") {
      return "Gestor do CC";
    }
    if (step.approverType === "user") {
      return "Usuário específico";
    }
    return APPROVER_TYPE_LABELS[step.approverType] || step.approverType;
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <Skeleton className="h-8 w-64 mb-2" />
            <Skeleton className="h-4 w-96" />
          </div>
          <Skeleton className="h-10 w-48" />
        </div>
        <div className="grid gap-4">
          {[1, 2, 3].map(i => (
            <Skeleton key={i} className="h-40 w-full" />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <p className="text-destructive mb-4">Erro ao carregar workflows: {(error as Error).message}</p>
        <Button onClick={() => queryClient.invalidateQueries({ queryKey: ["approval-workflows"] })}>
          Tentar novamente
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-heading font-bold text-foreground">Governança & Workflow</h1>
          <p className="text-muted-foreground">Definição de cadeias de aprovação e limites de alçada.</p>
        </div>
        <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button 
              className="gap-2 bg-[#003467] text-white hover:bg-[#002850]"
              data-testid="button-new-workflow"
            >
              <Plus className="h-4 w-4" /> Novo Workflow
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Criar Novo Workflow de Aprovação</DialogTitle>
              <DialogDescription>
                Configure um novo fluxo de aprovação para requisições.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="workflow-name">Nome *</Label>
                <Input
                  id="workflow-name"
                  data-testid="input-workflow-name"
                  placeholder="Ex: Fluxo Padrão - Acima de R$ 50k"
                  value={newWorkflow.name}
                  onChange={(e) => setNewWorkflow({ ...newWorkflow, name: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="workflow-description">Descrição</Label>
                <Input
                  id="workflow-description"
                  data-testid="input-workflow-description"
                  placeholder="Descrição opcional do workflow"
                  value={newWorkflow.description}
                  onChange={(e) => setNewWorkflow({ ...newWorkflow, description: e.target.value })}
                />
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="workflow-default"
                  data-testid="checkbox-workflow-default"
                  checked={newWorkflow.isDefault}
                  onCheckedChange={(checked) => 
                    setNewWorkflow({ ...newWorkflow, isDefault: checked === true })
                  }
                />
                <Label htmlFor="workflow-default">Definir como workflow padrão</Label>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setCreateDialogOpen(false)}>
                Cancelar
              </Button>
              <Button 
                onClick={handleCreateWorkflow}
                disabled={createWorkflowMutation.isPending}
                className="bg-[#003467] hover:bg-[#002850]"
                data-testid="button-save-workflow"
              >
                {createWorkflowMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                Criar Workflow
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {workflows?.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Filter className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">Nenhum workflow configurado</h3>
            <p className="text-muted-foreground text-center mb-4">
              Crie seu primeiro workflow de aprovação para começar.
            </p>
            <Button 
              onClick={() => setCreateDialogOpen(true)}
              className="bg-[#003467] hover:bg-[#002850]"
            >
              <Plus className="h-4 w-4 mr-2" /> Criar Workflow
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6">
          {workflows?.map((workflow) => {
            const isExpanded = expandedWorkflowId === workflow.id;
            const sortedSteps = [...(workflow.steps || [])].sort((a, b) => a.stepOrder - b.stepOrder);

            return (
              <Card 
                key={workflow.id} 
                className={`border-l-4 ${workflow.isActive ? "border-l-[#003467]" : "border-l-gray-300"}`}
                data-testid={`card-workflow-${workflow.id}`}
              >
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div 
                      className="flex-1 cursor-pointer" 
                      onClick={() => setExpandedWorkflowId(isExpanded ? null : workflow.id)}
                    >
                      <div className="flex items-center gap-2">
                        <CardTitle className="text-lg">{workflow.name}</CardTitle>
                        {workflow.isDefault && (
                          <Badge className="bg-[#3DDE59] text-white hover:bg-[#35c74f]">
                            Padrão
                          </Badge>
                        )}
                        <Badge variant={workflow.isActive ? "default" : "secondary"}>
                          {workflow.isActive ? "Ativo" : "Inativo"}
                        </Badge>
                      </div>
                      {workflow.description && (
                        <CardDescription className="mt-1">{workflow.description}</CardDescription>
                      )}
                      <div className="text-sm text-muted-foreground mt-2">
                        {sortedSteps.length} etapa{sortedSteps.length !== 1 ? "s" : ""} de aprovação
                        {workflow.rules && workflow.rules.length > 0 && (
                          <> • {workflow.rules.length} regra{workflow.rules.length !== 1 ? "s" : ""}</>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-2 mr-4">
                        <Label htmlFor={`active-${workflow.id}`} className="text-sm">
                          Ativo
                        </Label>
                        <Switch
                          id={`active-${workflow.id}`}
                          data-testid={`switch-active-${workflow.id}`}
                          checked={workflow.isActive}
                          onCheckedChange={() => handleToggleActive(workflow)}
                        />
                      </div>
                      <Button 
                        variant="ghost" 
                        size="icon"
                        onClick={() => setExpandedWorkflowId(isExpanded ? null : workflow.id)}
                        data-testid={`button-expand-${workflow.id}`}
                      >
                        {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                
                <CardContent>
                  {sortedSteps.length > 0 && (
                    <div className="relative flex items-center justify-between px-4 py-6 bg-muted/20 rounded-lg border border-dashed mb-4">
                      <div className="absolute top-1/2 left-8 right-8 h-0.5 bg-gray-300 -translate-y-1/2 z-0" />
                      
                      {sortedSteps.map((step) => (
                        <div key={step.id} className="flex flex-col items-center gap-2 z-10">
                          <div className="w-12 h-12 rounded-full bg-white border-2 border-[#003467] flex items-center justify-center font-bold text-[#003467]">
                            {step.stepOrder}
                          </div>
                          <div className="text-center">
                            <div className="font-bold text-sm">{step.name}</div>
                            <div className="text-xs text-muted-foreground flex items-center justify-center gap-1">
                              {getApproverIcon(step.approverType)}
                              {getApproverLabel(step)}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {isExpanded && (
                    <div className="space-y-6 pt-4 border-t">
                      <div>
                        <div className="flex items-center justify-between mb-4">
                          <h4 className="font-semibold">Etapas de Aprovação</h4>
                          <Button 
                            size="sm" 
                            onClick={() => {
                              resetStepForm();
                              setEditingStep(null);
                              setStepDialogOpen(true);
                            }}
                            className="bg-[#003467] hover:bg-[#002850]"
                            data-testid="button-add-step"
                          >
                            <Plus className="h-3 w-3 mr-1" /> Adicionar Etapa
                          </Button>
                        </div>

                        {sortedSteps.length === 0 ? (
                          <p className="text-sm text-muted-foreground text-center py-4">
                            Nenhuma etapa configurada. Adicione a primeira etapa.
                          </p>
                        ) : (
                          <div className="space-y-2">
                            {sortedSteps.map((step, idx) => (
                              <div 
                                key={step.id}
                                className="flex items-center justify-between p-3 bg-muted/30 rounded border"
                                data-testid={`step-item-${step.id}`}
                              >
                                <div className="flex items-center gap-4">
                                  <div className="flex flex-col gap-1">
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      className="h-6 w-6"
                                      disabled={idx === 0}
                                      onClick={() => handleMoveStep(step, "up")}
                                      data-testid={`button-step-up-${step.id}`}
                                    >
                                      <ArrowUp className="h-3 w-3" />
                                    </Button>
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      className="h-6 w-6"
                                      disabled={idx === sortedSteps.length - 1}
                                      onClick={() => handleMoveStep(step, "down")}
                                      data-testid={`button-step-down-${step.id}`}
                                    >
                                      <ArrowDown className="h-3 w-3" />
                                    </Button>
                                  </div>
                                  <div className="w-8 h-8 rounded-full bg-[#003467] text-white flex items-center justify-center font-bold text-sm">
                                    {step.stepOrder}
                                  </div>
                                  <div>
                                    <div className="font-medium">{step.name}</div>
                                    <div className="text-xs text-muted-foreground flex items-center gap-2">
                                      <span className="flex items-center gap-1">
                                        {getApproverIcon(step.approverType)}
                                        {APPROVER_TYPE_LABELS[step.approverType]}:
                                      </span>
                                      <span className="font-medium">{getApproverLabel(step)}</span>
                                    </div>
                                    <div className="text-xs text-muted-foreground flex gap-3 mt-1">
                                      {step.allowDelegation && <span className="text-green-600">✓ Permite delegação</span>}
                                      {step.requireComment && <span className="text-blue-600">✓ Requer comentário</span>}
                                      {step.timeoutHours && <span>⏱ Timeout: {step.timeoutHours}h</span>}
                                    </div>
                                  </div>
                                </div>
                                <div className="flex items-center gap-2">
                                  <Button 
                                    variant="ghost" 
                                    size="icon"
                                    onClick={() => handleEditStep(step)}
                                    data-testid={`button-edit-step-${step.id}`}
                                  >
                                    <Edit2 className="h-4 w-4" />
                                  </Button>
                                  <Button 
                                    variant="ghost" 
                                    size="icon"
                                    onClick={() => setDeleteStepId(step.id)}
                                    data-testid={`button-delete-step-${step.id}`}
                                  >
                                    <Trash2 className="h-4 w-4 text-destructive" />
                                  </Button>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      <div>
                        <div className="flex items-center justify-between mb-4">
                          <h4 className="font-semibold">Regras de Aplicação</h4>
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => setRuleDialogOpen(true)}
                            data-testid="button-add-rule"
                          >
                            <Plus className="h-3 w-3 mr-1" /> Adicionar Regra
                          </Button>
                        </div>

                        {(!workflow.rules || workflow.rules.length === 0) ? (
                          <p className="text-sm text-muted-foreground text-center py-4">
                            Nenhuma regra configurada. Este workflow se aplicará manualmente.
                          </p>
                        ) : (
                          <div className="space-y-2">
                            {workflow.rules.map((rule) => (
                              <div 
                                key={rule.id}
                                className="flex items-center justify-between p-3 bg-muted/30 rounded border"
                                data-testid={`rule-item-${rule.id}`}
                              >
                                <div className="flex items-center gap-2">
                                  <Filter className="h-4 w-4 text-muted-foreground" />
                                  <span className="font-medium">
                                    {RULE_FIELD_LABELS[rule.field] || rule.field}
                                  </span>
                                  <span className="text-muted-foreground">
                                    {RULE_OPERATOR_LABELS[rule.operator] || rule.operator}
                                  </span>
                                  <span className="font-medium text-[#003467]">
                                    {rule.field === "total_amount" ? `R$ ${rule.value}` : rule.value}
                                  </span>
                                </div>
                                <Button 
                                  variant="ghost" 
                                  size="icon"
                                  onClick={() => setDeleteRuleId(rule.id)}
                                  data-testid={`button-delete-rule-${rule.id}`}
                                >
                                  <Trash2 className="h-4 w-4 text-destructive" />
                                </Button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="flex items-center justify-between pt-4 border-t">
                        <div className="flex items-center gap-2">
                          <Checkbox
                            id={`default-${workflow.id}`}
                            checked={workflow.isDefault}
                            onCheckedChange={() => handleToggleDefault(workflow)}
                            data-testid={`checkbox-default-${workflow.id}`}
                          />
                          <Label htmlFor={`default-${workflow.id}`}>
                            Workflow padrão
                          </Label>
                        </div>
                        <Button 
                          variant="destructive" 
                          size="sm"
                          onClick={() => setDeleteWorkflowId(workflow.id)}
                          data-testid={`button-delete-workflow-${workflow.id}`}
                        >
                          <Trash2 className="h-3 w-3 mr-1" /> Excluir Workflow
                        </Button>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <Dialog open={stepDialogOpen} onOpenChange={(open) => {
        setStepDialogOpen(open);
        if (!open) {
          setEditingStep(null);
          resetStepForm();
        }
      }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{editingStep ? "Editar Etapa" : "Adicionar Etapa"}</DialogTitle>
            <DialogDescription>
              Configure os detalhes desta etapa de aprovação.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="step-name">Nome da Etapa *</Label>
              <Input
                id="step-name"
                data-testid="input-step-name"
                placeholder="Ex: Aprovação Gerencial"
                value={newStep.name}
                onChange={(e) => setNewStep({ ...newStep, name: e.target.value })}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="approver-type">Tipo de Aprovador</Label>
              <Select
                value={newStep.approverType}
                onValueChange={(v) => setNewStep({ ...newStep, approverType: v as any })}
              >
                <SelectTrigger data-testid="select-approver-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="role">Por Perfil</SelectItem>
                  <SelectItem value="user">Usuário Específico</SelectItem>
                  <SelectItem value="cost_center_manager">Gestor do Centro de Custo</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {newStep.approverType === "role" && (
              <div className="space-y-2">
                <Label htmlFor="approver-role">Perfil do Aprovador</Label>
                <Select
                  value={newStep.approverRole}
                  onValueChange={(v) => setNewStep({ ...newStep, approverRole: v })}
                >
                  <SelectTrigger data-testid="select-approver-role">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="admin">Administrador</SelectItem>
                    <SelectItem value="gestor">Gestor</SelectItem>
                    <SelectItem value="comprador">Comprador</SelectItem>
                    <SelectItem value="aprovador">Aprovador</SelectItem>
                    <SelectItem value="requisitante">Requisitante</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}

            {newStep.approverType === "user" && (
              <div className="space-y-2">
                <Label htmlFor="approver-user">ID do Usuário</Label>
                <Input
                  id="approver-user"
                  data-testid="input-approver-user"
                  placeholder="ID do usuário aprovador"
                  value={newStep.approverUserId}
                  onChange={(e) => setNewStep({ ...newStep, approverUserId: e.target.value })}
                />
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="timeout">Timeout (horas)</Label>
              <Input
                id="timeout"
                data-testid="input-timeout"
                type="number"
                min={1}
                value={newStep.timeoutHours}
                onChange={(e) => setNewStep({ ...newStep, timeoutHours: parseInt(e.target.value) || 24 })}
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Switch
                  id="allow-delegation"
                  data-testid="switch-allow-delegation"
                  checked={newStep.allowDelegation}
                  onCheckedChange={(checked) => setNewStep({ ...newStep, allowDelegation: checked })}
                />
                <Label htmlFor="allow-delegation">Permitir delegação</Label>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Switch
                  id="require-comment"
                  data-testid="switch-require-comment"
                  checked={newStep.requireComment}
                  onCheckedChange={(checked) => setNewStep({ ...newStep, requireComment: checked })}
                />
                <Label htmlFor="require-comment">Exigir comentário</Label>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setStepDialogOpen(false)}>
              Cancelar
            </Button>
            <Button 
              onClick={editingStep ? handleUpdateStep : handleAddStep}
              disabled={addStepMutation.isPending || updateStepMutation.isPending}
              className="bg-[#003467] hover:bg-[#002850]"
              data-testid="button-save-step"
            >
              {(addStepMutation.isPending || updateStepMutation.isPending) && (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              )}
              {editingStep ? "Salvar" : "Adicionar"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={ruleDialogOpen} onOpenChange={setRuleDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Adicionar Regra</DialogTitle>
            <DialogDescription>
              Defina quando este workflow deve ser aplicado automaticamente.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Campo</Label>
              <Select
                value={newRule.field}
                onValueChange={(v) => setNewRule({ ...newRule, field: v })}
              >
                <SelectTrigger data-testid="select-rule-field">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="total_amount">Valor Total</SelectItem>
                  <SelectItem value="cost_center">Centro de Custo</SelectItem>
                  <SelectItem value="request_type">Tipo de Requisição</SelectItem>
                  <SelectItem value="category">Categoria</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Operador</Label>
              <Select
                value={newRule.operator}
                onValueChange={(v) => setNewRule({ ...newRule, operator: v })}
              >
                <SelectTrigger data-testid="select-rule-operator">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="equals">Igual a</SelectItem>
                  <SelectItem value="not_equals">Diferente de</SelectItem>
                  <SelectItem value="greater_than">Maior que</SelectItem>
                  <SelectItem value="less_than">Menor que</SelectItem>
                  <SelectItem value="greater_or_equal">Maior ou igual a</SelectItem>
                  <SelectItem value="less_or_equal">Menor ou igual a</SelectItem>
                  <SelectItem value="contains">Contém</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="rule-value">Valor *</Label>
              <Input
                id="rule-value"
                data-testid="input-rule-value"
                placeholder={newRule.field === "total_amount" ? "50000" : "Digite o valor"}
                value={newRule.value}
                onChange={(e) => setNewRule({ ...newRule, value: e.target.value })}
              />
              {newRule.field === "total_amount" && (
                <p className="text-xs text-muted-foreground">Digite o valor em reais (ex: 50000 para R$ 50.000)</p>
              )}
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRuleDialogOpen(false)}>
              Cancelar
            </Button>
            <Button 
              onClick={handleAddRule}
              disabled={addRuleMutation.isPending}
              className="bg-[#003467] hover:bg-[#002850]"
              data-testid="button-save-rule"
            >
              {addRuleMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Adicionar Regra
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteWorkflowId} onOpenChange={(open) => !open && setDeleteWorkflowId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir Workflow?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta ação não pode ser desfeita. O workflow e todas as suas etapas e regras serão permanentemente excluídos.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteWorkflowId && deleteWorkflowMutation.mutate(deleteWorkflowId)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleteWorkflowMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={!!deleteStepId} onOpenChange={(open) => !open && setDeleteStepId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir Etapa?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta etapa será removida do workflow de aprovação.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteStepId && deleteStepMutation.mutate(deleteStepId)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleteStepMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={!!deleteRuleId} onOpenChange={(open) => !open && setDeleteRuleId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir Regra?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta regra será removida do workflow.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteRuleId && deleteRuleMutation.mutate(deleteRuleId)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleteRuleMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
