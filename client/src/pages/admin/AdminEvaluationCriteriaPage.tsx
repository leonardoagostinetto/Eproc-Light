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
import { Textarea } from "@/components/ui/textarea";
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
  Scale,
  Loader2,
  Target
} from "lucide-react";
import { 
  evaluationTemplatesApi, 
  type EvaluationCriteriaTemplate, 
  type EvaluationCriterion 
} from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

const METHOD_LABELS: Record<string, string> = {
  lowest_price: "Menor Preço",
  best_value: "Melhor Valor",
  technical_only: "Apenas Técnico",
};

const CATEGORY_LABELS: Record<string, string> = {
  price: "Preço",
  quality: "Qualidade",
  delivery: "Entrega",
  technical: "Técnico",
  custom: "Personalizado",
};

const CATEGORY_COLORS: Record<string, string> = {
  price: "bg-green-100 text-green-800",
  quality: "bg-blue-100 text-blue-800",
  delivery: "bg-orange-100 text-orange-800",
  technical: "bg-purple-100 text-purple-800",
  custom: "bg-gray-100 text-gray-800",
};

interface NewTemplate {
  name: string;
  description: string;
  evaluationMethod: "lowest_price" | "best_value" | "technical_only";
  isDefault: boolean;
  isActive: boolean;
}

interface NewCriterion {
  name: string;
  description: string;
  category: "price" | "quality" | "delivery" | "technical" | "custom";
  weight: number;
  minScore: number;
  maxScore: number;
  isRequired: boolean;
}

export default function AdminEvaluationCriteriaPage() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  const [expandedTemplateId, setExpandedTemplateId] = useState<string | null>(null);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<EvaluationCriteriaTemplate | null>(null);
  const [deleteTemplateId, setDeleteTemplateId] = useState<string | null>(null);
  const [criterionDialogOpen, setCriterionDialogOpen] = useState(false);
  const [editingCriterion, setEditingCriterion] = useState<EvaluationCriterion | null>(null);
  const [editingCriterionIndex, setEditingCriterionIndex] = useState<number | null>(null);
  
  const [newTemplate, setNewTemplate] = useState<NewTemplate>({ 
    name: "", 
    description: "", 
    evaluationMethod: "best_value",
    isDefault: false,
    isActive: true 
  });
  
  const [newCriterion, setNewCriterion] = useState<NewCriterion>({
    name: "",
    description: "",
    category: "quality",
    weight: 20,
    minScore: 0,
    maxScore: 10,
    isRequired: true,
  });

  const { data: templates, isLoading, error } = useQuery({
    queryKey: ["evaluation-templates"],
    queryFn: () => evaluationTemplatesApi.list(),
  });

  const createTemplateMutation = useMutation({
    mutationFn: (data: Partial<EvaluationCriteriaTemplate>) =>
      evaluationTemplatesApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["evaluation-templates"] });
      setCreateDialogOpen(false);
      resetTemplateForm();
      toast({ title: "Template criado com sucesso" });
    },
    onError: (err: Error) => {
      toast({ title: "Erro ao criar template", description: err.message, variant: "destructive" });
    },
  });

  const updateTemplateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<EvaluationCriteriaTemplate> }) =>
      evaluationTemplatesApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["evaluation-templates"] });
      setEditDialogOpen(false);
      setEditingTemplate(null);
      toast({ title: "Template atualizado com sucesso" });
    },
    onError: (err: Error) => {
      toast({ title: "Erro ao atualizar template", description: err.message, variant: "destructive" });
    },
  });

  const deleteTemplateMutation = useMutation({
    mutationFn: (id: string) => evaluationTemplatesApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["evaluation-templates"] });
      setDeleteTemplateId(null);
      toast({ title: "Template excluído com sucesso" });
    },
    onError: (err: Error) => {
      toast({ title: "Erro ao excluir template", description: err.message, variant: "destructive" });
    },
  });

  const resetTemplateForm = () => {
    setNewTemplate({
      name: "",
      description: "",
      evaluationMethod: "best_value",
      isDefault: false,
      isActive: true,
    });
  };

  const resetCriterionForm = () => {
    setNewCriterion({
      name: "",
      description: "",
      category: "quality",
      weight: 20,
      minScore: 0,
      maxScore: 10,
      isRequired: true,
    });
  };

  const handleCreateTemplate = () => {
    if (!newTemplate.name.trim()) {
      toast({ title: "Nome é obrigatório", variant: "destructive" });
      return;
    }
    createTemplateMutation.mutate({
      name: newTemplate.name,
      description: newTemplate.description || undefined,
      evaluationMethod: newTemplate.evaluationMethod,
      isDefault: newTemplate.isDefault,
      isActive: newTemplate.isActive,
      criteria: [],
    });
  };

  const handleEditTemplate = (template: EvaluationCriteriaTemplate) => {
    setEditingTemplate(template);
    setNewTemplate({
      name: template.name,
      description: template.description || "",
      evaluationMethod: template.evaluationMethod,
      isDefault: template.isDefault,
      isActive: template.isActive,
    });
    setEditDialogOpen(true);
  };

  const handleUpdateTemplate = () => {
    if (!editingTemplate) return;
    if (!newTemplate.name.trim()) {
      toast({ title: "Nome é obrigatório", variant: "destructive" });
      return;
    }
    updateTemplateMutation.mutate({
      id: editingTemplate.id,
      data: {
        name: newTemplate.name,
        description: newTemplate.description || undefined,
        evaluationMethod: newTemplate.evaluationMethod,
        isDefault: newTemplate.isDefault,
        isActive: newTemplate.isActive,
      },
    });
  };

  const handleToggleActive = (template: EvaluationCriteriaTemplate) => {
    updateTemplateMutation.mutate({
      id: template.id,
      data: { isActive: !template.isActive },
    });
  };

  const handleToggleDefault = (template: EvaluationCriteriaTemplate) => {
    updateTemplateMutation.mutate({
      id: template.id,
      data: { isDefault: !template.isDefault },
    });
  };

  const handleAddCriterion = () => {
    if (!expandedTemplateId || !newCriterion.name.trim()) {
      toast({ title: "Nome do critério é obrigatório", variant: "destructive" });
      return;
    }
    
    const template = templates?.find(t => t.id === expandedTemplateId);
    if (!template) return;
    
    const existingCriteria = template.criteria || [];
    const newCriteria = [
      ...existingCriteria,
      {
        ...newCriterion,
        sortOrder: existingCriteria.length,
      },
    ];
    
    updateTemplateMutation.mutate({
      id: expandedTemplateId,
      data: { criteria: newCriteria },
    });
    
    setCriterionDialogOpen(false);
    resetCriterionForm();
  };

  const handleEditCriterion = (criterion: EvaluationCriterion, index: number) => {
    setEditingCriterion(criterion);
    setEditingCriterionIndex(index);
    setNewCriterion({
      name: criterion.name,
      description: criterion.description || "",
      category: criterion.category,
      weight: criterion.weight,
      minScore: criterion.minScore,
      maxScore: criterion.maxScore,
      isRequired: criterion.isRequired,
    });
    setCriterionDialogOpen(true);
  };

  const handleUpdateCriterion = () => {
    if (!expandedTemplateId || editingCriterionIndex === null) return;
    if (!newCriterion.name.trim()) {
      toast({ title: "Nome do critério é obrigatório", variant: "destructive" });
      return;
    }
    
    const template = templates?.find(t => t.id === expandedTemplateId);
    if (!template) return;
    
    const existingCriteria = [...(template.criteria || [])];
    existingCriteria[editingCriterionIndex] = {
      ...existingCriteria[editingCriterionIndex],
      ...newCriterion,
    };
    
    updateTemplateMutation.mutate({
      id: expandedTemplateId,
      data: { criteria: existingCriteria },
    });
    
    setCriterionDialogOpen(false);
    setEditingCriterion(null);
    setEditingCriterionIndex(null);
    resetCriterionForm();
  };

  const handleDeleteCriterion = (index: number) => {
    if (!expandedTemplateId) return;
    
    const template = templates?.find(t => t.id === expandedTemplateId);
    if (!template) return;
    
    const existingCriteria = [...(template.criteria || [])];
    existingCriteria.splice(index, 1);
    
    updateTemplateMutation.mutate({
      id: expandedTemplateId,
      data: { criteria: existingCriteria },
    });
  };

  const getTotalWeight = (criteria: EvaluationCriterion[] | undefined) => {
    return (criteria || []).reduce((sum, c) => sum + c.weight, 0);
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
        <p className="text-destructive mb-4">Erro ao carregar templates: {(error as Error).message}</p>
        <Button onClick={() => queryClient.invalidateQueries({ queryKey: ["evaluation-templates"] })}>
          Tentar novamente
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-heading font-bold text-foreground">Critérios de Avaliação</h1>
          <p className="text-muted-foreground">Gerencie templates de critérios para avaliação de propostas.</p>
        </div>
        <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button 
              className="gap-2 bg-[#003467] text-white hover:bg-[#002850]"
              data-testid="button-new-template"
            >
              <Plus className="h-4 w-4" /> Novo Template
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>Criar Novo Template de Avaliação</DialogTitle>
              <DialogDescription>
                Configure um novo template de critérios para avaliação de propostas.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="template-name">Nome *</Label>
                <Input
                  id="template-name"
                  data-testid="input-template-name"
                  placeholder="Ex: Avaliação Padrão - Melhor Valor"
                  value={newTemplate.name}
                  onChange={(e) => setNewTemplate({ ...newTemplate, name: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="template-description">Descrição</Label>
                <Textarea
                  id="template-description"
                  data-testid="input-template-description"
                  placeholder="Descrição opcional do template"
                  value={newTemplate.description}
                  onChange={(e) => setNewTemplate({ ...newTemplate, description: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="evaluation-method">Método de Avaliação</Label>
                <Select
                  value={newTemplate.evaluationMethod}
                  onValueChange={(v) => setNewTemplate({ ...newTemplate, evaluationMethod: v as any })}
                >
                  <SelectTrigger data-testid="select-evaluation-method">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="lowest_price">Menor Preço</SelectItem>
                    <SelectItem value="best_value">Melhor Valor</SelectItem>
                    <SelectItem value="technical_only">Apenas Técnico</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="template-default"
                    data-testid="checkbox-template-default"
                    checked={newTemplate.isDefault}
                    onCheckedChange={(checked) => 
                      setNewTemplate({ ...newTemplate, isDefault: checked === true })
                    }
                  />
                  <Label htmlFor="template-default">Definir como template padrão</Label>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Switch
                    id="template-active"
                    data-testid="switch-template-active"
                    checked={newTemplate.isActive}
                    onCheckedChange={(checked) => setNewTemplate({ ...newTemplate, isActive: checked })}
                  />
                  <Label htmlFor="template-active">Template ativo</Label>
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setCreateDialogOpen(false)}>
                Cancelar
              </Button>
              <Button 
                onClick={handleCreateTemplate}
                disabled={createTemplateMutation.isPending}
                className="bg-[#003467] hover:bg-[#002850]"
                data-testid="button-save-template"
              >
                {createTemplateMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                Criar Template
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {templates?.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Scale className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">Nenhum template configurado</h3>
            <p className="text-muted-foreground text-center mb-4">
              Crie seu primeiro template de avaliação para começar.
            </p>
            <Button 
              onClick={() => setCreateDialogOpen(true)}
              className="bg-[#003467] hover:bg-[#002850]"
            >
              <Plus className="h-4 w-4 mr-2" /> Criar Template
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6">
          {templates?.map((template) => {
            const isExpanded = expandedTemplateId === template.id;
            const criteria = template.criteria || [];
            const totalWeight = getTotalWeight(criteria);

            return (
              <Card 
                key={template.id} 
                className={`border-l-4 ${template.isActive ? "border-l-[#003467]" : "border-l-gray-300"}`}
                data-testid={`card-template-${template.id}`}
              >
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div 
                      className="flex-1 cursor-pointer" 
                      onClick={() => setExpandedTemplateId(isExpanded ? null : template.id)}
                    >
                      <div className="flex items-center gap-2">
                        <CardTitle className="text-lg">{template.name}</CardTitle>
                        {template.isDefault && (
                          <Badge className="bg-[#3DDE59] text-white hover:bg-[#35c74f]">
                            Padrão
                          </Badge>
                        )}
                        <Badge variant={template.isActive ? "default" : "secondary"}>
                          {template.isActive ? "Ativo" : "Inativo"}
                        </Badge>
                        <Badge variant="outline">
                          {METHOD_LABELS[template.evaluationMethod]}
                        </Badge>
                      </div>
                      {template.description && (
                        <CardDescription className="mt-1">{template.description}</CardDescription>
                      )}
                      <div className="text-sm text-muted-foreground mt-2">
                        {criteria.length} critério{criteria.length !== 1 ? "s" : ""} configurado{criteria.length !== 1 ? "s" : ""}
                        {criteria.length > 0 && (
                          <span className={totalWeight === 100 ? "text-green-600 ml-2" : "text-orange-600 ml-2"}>
                            • Peso total: {totalWeight}%
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-2 mr-4">
                        <Label htmlFor={`active-${template.id}`} className="text-sm">
                          Ativo
                        </Label>
                        <Switch
                          id={`active-${template.id}`}
                          data-testid={`switch-active-${template.id}`}
                          checked={template.isActive}
                          onCheckedChange={() => handleToggleActive(template)}
                        />
                      </div>
                      <Button 
                        variant="ghost" 
                        size="icon"
                        onClick={() => handleEditTemplate(template)}
                        data-testid={`button-edit-template-${template.id}`}
                      >
                        <Edit2 className="h-4 w-4" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="icon"
                        onClick={() => setExpandedTemplateId(isExpanded ? null : template.id)}
                        data-testid={`button-expand-${template.id}`}
                      >
                        {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                
                <CardContent>
                  {criteria.length > 0 && !isExpanded && (
                    <div className="flex flex-wrap gap-2">
                      {criteria.slice(0, 5).map((criterion, idx) => (
                        <Badge 
                          key={idx} 
                          variant="outline"
                          className={CATEGORY_COLORS[criterion.category]}
                        >
                          {criterion.name} ({criterion.weight}%)
                        </Badge>
                      ))}
                      {criteria.length > 5 && (
                        <Badge variant="outline">+{criteria.length - 5} mais</Badge>
                      )}
                    </div>
                  )}

                  {isExpanded && (
                    <div className="space-y-6 pt-4 border-t">
                      <div>
                        <div className="flex items-center justify-between mb-4">
                          <h4 className="font-semibold">Critérios de Avaliação</h4>
                          <Button 
                            size="sm" 
                            onClick={() => {
                              resetCriterionForm();
                              setEditingCriterion(null);
                              setEditingCriterionIndex(null);
                              setCriterionDialogOpen(true);
                            }}
                            className="bg-[#003467] hover:bg-[#002850]"
                            data-testid="button-add-criterion"
                          >
                            <Plus className="h-3 w-3 mr-1" /> Adicionar Critério
                          </Button>
                        </div>

                        {criteria.length === 0 ? (
                          <p className="text-sm text-muted-foreground text-center py-4">
                            Nenhum critério configurado. Adicione o primeiro critério.
                          </p>
                        ) : (
                          <div className="space-y-2">
                            {criteria.map((criterion, idx) => (
                              <div 
                                key={idx}
                                className="flex items-center justify-between p-3 bg-muted/30 rounded border"
                                data-testid={`criterion-item-${idx}`}
                              >
                                <div className="flex items-center gap-4">
                                  <div className="w-10 h-10 rounded-full bg-[#003467] text-white flex items-center justify-center font-bold text-sm">
                                    {criterion.weight}%
                                  </div>
                                  <div>
                                    <div className="flex items-center gap-2">
                                      <span className="font-medium">{criterion.name}</span>
                                      <Badge 
                                        variant="outline" 
                                        className={CATEGORY_COLORS[criterion.category]}
                                      >
                                        {CATEGORY_LABELS[criterion.category]}
                                      </Badge>
                                      {criterion.isRequired && (
                                        <Badge variant="secondary" className="text-xs">Obrigatório</Badge>
                                      )}
                                    </div>
                                    {criterion.description && (
                                      <p className="text-xs text-muted-foreground mt-1">{criterion.description}</p>
                                    )}
                                    <div className="text-xs text-muted-foreground mt-1">
                                      Pontuação: {criterion.minScore} - {criterion.maxScore}
                                    </div>
                                  </div>
                                </div>
                                <div className="flex items-center gap-2">
                                  <Button 
                                    variant="ghost" 
                                    size="icon"
                                    onClick={() => handleEditCriterion(criterion, idx)}
                                    data-testid={`button-edit-criterion-${idx}`}
                                  >
                                    <Edit2 className="h-4 w-4" />
                                  </Button>
                                  <Button 
                                    variant="ghost" 
                                    size="icon"
                                    onClick={() => handleDeleteCriterion(idx)}
                                    data-testid={`button-delete-criterion-${idx}`}
                                  >
                                    <Trash2 className="h-4 w-4 text-destructive" />
                                  </Button>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}

                        {totalWeight !== 100 && criteria.length > 0 && (
                          <div className="mt-4 p-3 bg-orange-50 border border-orange-200 rounded-lg">
                            <p className="text-sm text-orange-800">
                              <Target className="h-4 w-4 inline mr-1" />
                              O peso total dos critérios é {totalWeight}%. Para uma avaliação completa, o total deve ser 100%.
                            </p>
                          </div>
                        )}
                      </div>

                      <div className="flex items-center justify-between pt-4 border-t">
                        <div className="flex items-center gap-2">
                          <Checkbox
                            id={`default-${template.id}`}
                            checked={template.isDefault}
                            onCheckedChange={() => handleToggleDefault(template)}
                            data-testid={`checkbox-default-${template.id}`}
                          />
                          <Label htmlFor={`default-${template.id}`}>
                            Template padrão
                          </Label>
                        </div>
                        <Button 
                          variant="destructive" 
                          size="sm"
                          onClick={() => setDeleteTemplateId(template.id)}
                          data-testid={`button-delete-template-${template.id}`}
                        >
                          <Trash2 className="h-3 w-3 mr-1" /> Excluir Template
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

      <Dialog open={editDialogOpen} onOpenChange={(open) => {
        setEditDialogOpen(open);
        if (!open) {
          setEditingTemplate(null);
          resetTemplateForm();
        }
      }}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Editar Template</DialogTitle>
            <DialogDescription>
              Atualize as configurações do template de avaliação.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="edit-template-name">Nome *</Label>
              <Input
                id="edit-template-name"
                data-testid="input-edit-template-name"
                placeholder="Ex: Avaliação Padrão - Melhor Valor"
                value={newTemplate.name}
                onChange={(e) => setNewTemplate({ ...newTemplate, name: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-template-description">Descrição</Label>
              <Textarea
                id="edit-template-description"
                data-testid="input-edit-template-description"
                placeholder="Descrição opcional do template"
                value={newTemplate.description}
                onChange={(e) => setNewTemplate({ ...newTemplate, description: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-evaluation-method">Método de Avaliação</Label>
              <Select
                value={newTemplate.evaluationMethod}
                onValueChange={(v) => setNewTemplate({ ...newTemplate, evaluationMethod: v as any })}
              >
                <SelectTrigger data-testid="select-edit-evaluation-method">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="lowest_price">Menor Preço</SelectItem>
                  <SelectItem value="best_value">Melhor Valor</SelectItem>
                  <SelectItem value="technical_only">Apenas Técnico</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="edit-template-default"
                  data-testid="checkbox-edit-template-default"
                  checked={newTemplate.isDefault}
                  onCheckedChange={(checked) => 
                    setNewTemplate({ ...newTemplate, isDefault: checked === true })
                  }
                />
                <Label htmlFor="edit-template-default">Template padrão</Label>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Switch
                  id="edit-template-active"
                  data-testid="switch-edit-template-active"
                  checked={newTemplate.isActive}
                  onCheckedChange={(checked) => setNewTemplate({ ...newTemplate, isActive: checked })}
                />
                <Label htmlFor="edit-template-active">Template ativo</Label>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditDialogOpen(false)}>
              Cancelar
            </Button>
            <Button 
              onClick={handleUpdateTemplate}
              disabled={updateTemplateMutation.isPending}
              className="bg-[#003467] hover:bg-[#002850]"
              data-testid="button-update-template"
            >
              {updateTemplateMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Salvar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={criterionDialogOpen} onOpenChange={(open) => {
        setCriterionDialogOpen(open);
        if (!open) {
          setEditingCriterion(null);
          setEditingCriterionIndex(null);
          resetCriterionForm();
        }
      }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{editingCriterion ? "Editar Critério" : "Adicionar Critério"}</DialogTitle>
            <DialogDescription>
              Configure os detalhes deste critério de avaliação.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="criterion-name">Nome do Critério *</Label>
              <Input
                id="criterion-name"
                data-testid="input-criterion-name"
                placeholder="Ex: Preço Unitário"
                value={newCriterion.name}
                onChange={(e) => setNewCriterion({ ...newCriterion, name: e.target.value })}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="criterion-description">Descrição</Label>
              <Textarea
                id="criterion-description"
                data-testid="input-criterion-description"
                placeholder="Descrição opcional do critério"
                value={newCriterion.description}
                onChange={(e) => setNewCriterion({ ...newCriterion, description: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="criterion-category">Categoria</Label>
              <Select
                value={newCriterion.category}
                onValueChange={(v) => setNewCriterion({ ...newCriterion, category: v as any })}
              >
                <SelectTrigger data-testid="select-criterion-category">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="price">Preço</SelectItem>
                  <SelectItem value="quality">Qualidade</SelectItem>
                  <SelectItem value="delivery">Entrega</SelectItem>
                  <SelectItem value="technical">Técnico</SelectItem>
                  <SelectItem value="custom">Personalizado</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="criterion-weight">Peso (%)</Label>
              <Input
                id="criterion-weight"
                data-testid="input-criterion-weight"
                type="number"
                min={0}
                max={100}
                value={newCriterion.weight}
                onChange={(e) => setNewCriterion({ ...newCriterion, weight: parseInt(e.target.value) || 0 })}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="criterion-min-score">Pontuação Mínima</Label>
                <Input
                  id="criterion-min-score"
                  data-testid="input-criterion-min-score"
                  type="number"
                  min={0}
                  value={newCriterion.minScore}
                  onChange={(e) => setNewCriterion({ ...newCriterion, minScore: parseInt(e.target.value) || 0 })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="criterion-max-score">Pontuação Máxima</Label>
                <Input
                  id="criterion-max-score"
                  data-testid="input-criterion-max-score"
                  type="number"
                  min={0}
                  value={newCriterion.maxScore}
                  onChange={(e) => setNewCriterion({ ...newCriterion, maxScore: parseInt(e.target.value) || 10 })}
                />
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <Checkbox
                id="criterion-required"
                data-testid="checkbox-criterion-required"
                checked={newCriterion.isRequired}
                onCheckedChange={(checked) => setNewCriterion({ ...newCriterion, isRequired: checked === true })}
              />
              <Label htmlFor="criterion-required">Critério obrigatório</Label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCriterionDialogOpen(false)}>
              Cancelar
            </Button>
            <Button 
              onClick={editingCriterion ? handleUpdateCriterion : handleAddCriterion}
              disabled={updateTemplateMutation.isPending}
              className="bg-[#003467] hover:bg-[#002850]"
              data-testid="button-save-criterion"
            >
              {updateTemplateMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              {editingCriterion ? "Salvar" : "Adicionar"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteTemplateId} onOpenChange={(open) => !open && setDeleteTemplateId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir Template?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta ação não pode ser desfeita. O template e todos os seus critérios serão permanentemente excluídos.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteTemplateId && deleteTemplateMutation.mutate(deleteTemplateId)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleteTemplateMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
