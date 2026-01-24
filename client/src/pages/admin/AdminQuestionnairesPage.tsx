import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useToast } from "@/hooks/use-toast";
import { usePermissions } from "@/hooks/usePermissions";
import { questionnairesApi, companiesApi, type QuestionnaireTemplate, type QuestionnaireQuestion } from "@/lib/api";
import { Plus, FileText, Edit, Trash2, ChevronRight, GripVertical, ArrowLeft, Save, Check, Eye, Users, CalendarIcon } from "lucide-react";
import { Link } from "wouter";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/use-auth";

const QUESTION_TYPES = [
  { value: "text", label: "Texto Livre" },
  { value: "multiple_choice", label: "Múltipla Escolha" },
  { value: "yes_no", label: "Sim/Não" },
  { value: "numeric", label: "Numérico" },
  { value: "file", label: "Arquivo" },
];

const TEMPLATE_CATEGORIES = [
  { value: "technical", label: "Técnica" },
  { value: "financial", label: "Financeira" },
  { value: "compliance", label: "Conformidade" },
  { value: "general", label: "Geral" },
];

const STATUS_LABELS: Record<string, string> = {
  draft: "Rascunho",
  active: "Ativo",
  archived: "Arquivado",
};

interface Company {
  id: string;
  name: string;
  type: string;
  cnpj?: string;
}

export default function AdminQuestionnairesPage() {
  const [templates, setTemplates] = useState<QuestionnaireTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTemplate, setSelectedTemplate] = useState<QuestionnaireTemplate | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [isAddingQuestion, setIsAddingQuestion] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState<QuestionnaireQuestion | null>(null);
  
  const [isAssigning, setIsAssigning] = useState(false);
  const [assigningTemplateId, setAssigningTemplateId] = useState<string | null>(null);
  const [suppliers, setSuppliers] = useState<Company[]>([]);
  const [loadingSuppliers, setLoadingSuppliers] = useState(false);
  const [selectedSupplierId, setSelectedSupplierId] = useState<string>("");
  const [assignmentDueDate, setAssignmentDueDate] = useState<Date | undefined>(undefined);
  const [creatingAssignment, setCreatingAssignment] = useState(false);
  
  const [newTemplate, setNewTemplate] = useState({
    name: "",
    description: "",
    category: "general",
  });
  
  const [newQuestion, setNewQuestion] = useState({
    text: "",
    description: "",
    type: "text" as QuestionnaireQuestion["type"],
    weight: 1,
    required: true,
    options: [] as { value: string; label: string }[],
    minValue: undefined as number | undefined,
    maxValue: undefined as number | undefined,
  });
  
  const { toast } = useToast();
  const { can, canAccessAdmin } = usePermissions();
  const { user } = useAuth();

  useEffect(() => {
    loadTemplates();
  }, []);

  async function loadSuppliers() {
    if (!user) return;
    try {
      setLoadingSuppliers(true);
      const orgId = (user as any).organizationId || "";
      const data = await companiesApi.list(orgId, { type: "supplier" }) as Company[];
      setSuppliers(data);
    } catch (error) {
      toast({
        title: "Erro",
        description: "Falha ao carregar fornecedores",
        variant: "destructive",
      });
    } finally {
      setLoadingSuppliers(false);
    }
  }

  function openAssignDialog(templateId: string) {
    setAssigningTemplateId(templateId);
    setSelectedSupplierId("");
    setAssignmentDueDate(undefined);
    setIsAssigning(true);
    loadSuppliers();
  }

  async function handleCreateAssignment() {
    if (!assigningTemplateId || !selectedSupplierId) return;
    
    try {
      setCreatingAssignment(true);
      await questionnairesApi.createAssignment({
        templateId: assigningTemplateId,
        companyId: selectedSupplierId,
        dueDate: assignmentDueDate?.toISOString(),
      });
      
      toast({
        title: "Sucesso",
        description: "Questionário atribuído ao fornecedor com sucesso",
      });
      
      setIsAssigning(false);
      setAssigningTemplateId(null);
      setSelectedSupplierId("");
      setAssignmentDueDate(undefined);
    } catch (error) {
      toast({
        title: "Erro",
        description: "Falha ao atribuir questionário",
        variant: "destructive",
      });
    } finally {
      setCreatingAssignment(false);
    }
  }

  async function loadTemplates() {
    try {
      setLoading(true);
      const data = await questionnairesApi.listTemplates();
      setTemplates(data);
    } catch (error) {
      toast({
        title: "Erro",
        description: "Falha ao carregar modelos de questionário",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }

  async function loadTemplateDetails(id: string) {
    try {
      const data = await questionnairesApi.getTemplate(id);
      setSelectedTemplate(data);
    } catch (error) {
      toast({
        title: "Erro",
        description: "Falha ao carregar detalhes do modelo",
        variant: "destructive",
      });
    }
  }

  async function handleCreateTemplate() {
    try {
      const created = await questionnairesApi.createTemplate(newTemplate);
      setTemplates([created, ...templates]);
      setIsCreating(false);
      setNewTemplate({ name: "", description: "", category: "general" });
      toast({
        title: "Sucesso",
        description: "Modelo de questionário criado com sucesso",
      });
      loadTemplateDetails(created.id);
    } catch (error) {
      toast({
        title: "Erro",
        description: "Falha ao criar modelo de questionário",
        variant: "destructive",
      });
    }
  }

  async function handleUpdateTemplateStatus(id: string, status: string) {
    try {
      await questionnairesApi.updateTemplate(id, { status });
      setTemplates(templates.map(t => t.id === id ? { ...t, status } : t));
      if (selectedTemplate?.id === id) {
        setSelectedTemplate({ ...selectedTemplate, status });
      }
      toast({
        title: "Sucesso",
        description: "Status atualizado com sucesso",
      });
    } catch (error) {
      toast({
        title: "Erro",
        description: "Falha ao atualizar status",
        variant: "destructive",
      });
    }
  }

  async function handleDeleteTemplate(id: string) {
    if (!confirm("Tem certeza que deseja excluir este modelo?")) return;
    try {
      await questionnairesApi.deleteTemplate(id);
      setTemplates(templates.filter(t => t.id !== id));
      if (selectedTemplate?.id === id) {
        setSelectedTemplate(null);
      }
      toast({
        title: "Sucesso",
        description: "Modelo excluído com sucesso",
      });
    } catch (error) {
      toast({
        title: "Erro",
        description: "Falha ao excluir modelo",
        variant: "destructive",
      });
    }
  }

  async function handleAddQuestion() {
    if (!selectedTemplate) return;
    try {
      const orderIndex = (selectedTemplate.questions?.length || 0);
      const question = await questionnairesApi.addQuestion(selectedTemplate.id, {
        ...newQuestion,
        orderIndex,
        options: newQuestion.type === "multiple_choice" ? newQuestion.options : undefined,
        minValue: newQuestion.type === "numeric" ? newQuestion.minValue : undefined,
        maxValue: newQuestion.type === "numeric" ? newQuestion.maxValue : undefined,
      });
      setSelectedTemplate({
        ...selectedTemplate,
        questions: [...(selectedTemplate.questions || []), question],
      });
      setIsAddingQuestion(false);
      resetNewQuestion();
      toast({
        title: "Sucesso",
        description: "Pergunta adicionada com sucesso",
      });
    } catch (error) {
      toast({
        title: "Erro",
        description: "Falha ao adicionar pergunta",
        variant: "destructive",
      });
    }
  }

  async function handleUpdateQuestion() {
    if (!editingQuestion || !selectedTemplate) return;
    try {
      const updated = await questionnairesApi.updateQuestion(editingQuestion.id, {
        text: editingQuestion.text,
        description: editingQuestion.description,
        type: editingQuestion.type,
        weight: editingQuestion.weight,
        required: editingQuestion.required,
        options: editingQuestion.type === "multiple_choice" ? editingQuestion.options : undefined,
        minValue: editingQuestion.type === "numeric" ? editingQuestion.minValue : undefined,
        maxValue: editingQuestion.type === "numeric" ? editingQuestion.maxValue : undefined,
      });
      setSelectedTemplate({
        ...selectedTemplate,
        questions: selectedTemplate.questions?.map(q => q.id === updated.id ? updated : q),
      });
      setEditingQuestion(null);
      toast({
        title: "Sucesso",
        description: "Pergunta atualizada com sucesso",
      });
    } catch (error) {
      toast({
        title: "Erro",
        description: "Falha ao atualizar pergunta",
        variant: "destructive",
      });
    }
  }

  async function handleDeleteQuestion(questionId: string) {
    if (!selectedTemplate) return;
    if (!confirm("Tem certeza que deseja excluir esta pergunta?")) return;
    try {
      await questionnairesApi.deleteQuestion(questionId);
      setSelectedTemplate({
        ...selectedTemplate,
        questions: selectedTemplate.questions?.filter(q => q.id !== questionId),
      });
      toast({
        title: "Sucesso",
        description: "Pergunta excluída com sucesso",
      });
    } catch (error) {
      toast({
        title: "Erro",
        description: "Falha ao excluir pergunta",
        variant: "destructive",
      });
    }
  }

  function resetNewQuestion() {
    setNewQuestion({
      text: "",
      description: "",
      type: "text",
      weight: 1,
      required: true,
      options: [],
      minValue: undefined,
      maxValue: undefined,
    });
  }

  function addOption() {
    const value = `opt_${Date.now()}`;
    setNewQuestion({
      ...newQuestion,
      options: [...newQuestion.options, { value, label: "" }],
    });
  }

  function updateOption(index: number, label: string) {
    const updated = [...newQuestion.options];
    updated[index].label = label;
    setNewQuestion({ ...newQuestion, options: updated });
  }

  function removeOption(index: number) {
    setNewQuestion({
      ...newQuestion,
      options: newQuestion.options.filter((_, i) => i !== index),
    });
  }

  if (!canAccessAdmin) {
    return (
      <div className="p-6">
        <Card>
          <CardContent className="p-6 text-center">
            <p className="text-muted-foreground">Você não tem permissão para acessar esta página.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (selectedTemplate) {
    return (
      <div className="p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" onClick={() => setSelectedTemplate(null)} data-testid="back-button">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Voltar
            </Button>
            <div>
              <h1 className="text-2xl font-bold" data-testid="template-title">{selectedTemplate.name}</h1>
              <p className="text-muted-foreground">{selectedTemplate.description}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Select value={selectedTemplate.status} onValueChange={(v) => handleUpdateTemplateStatus(selectedTemplate.id, v)}>
              <SelectTrigger className="w-[140px]" data-testid="status-select">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="draft">Rascunho</SelectItem>
                <SelectItem value="active">Ativo</SelectItem>
                <SelectItem value="archived">Arquivado</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Perguntas</CardTitle>
              <CardDescription>
                {selectedTemplate.questions?.length || 0} perguntas neste modelo
              </CardDescription>
            </div>
            <Dialog open={isAddingQuestion} onOpenChange={setIsAddingQuestion}>
              <DialogTrigger asChild>
                <Button data-testid="add-question-button">
                  <Plus className="h-4 w-4 mr-2" />
                  Adicionar Pergunta
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-lg">
                <DialogHeader>
                  <DialogTitle>Nova Pergunta</DialogTitle>
                  <DialogDescription>
                    Adicione uma nova pergunta ao questionário.
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label>Pergunta *</Label>
                    <Input
                      value={newQuestion.text}
                      onChange={(e) => setNewQuestion({ ...newQuestion, text: e.target.value })}
                      placeholder="Digite a pergunta"
                      data-testid="question-text-input"
                    />
                  </div>
                  <div>
                    <Label>Descrição (opcional)</Label>
                    <Textarea
                      value={newQuestion.description}
                      onChange={(e) => setNewQuestion({ ...newQuestion, description: e.target.value })}
                      placeholder="Instruções adicionais para o fornecedor"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>Tipo de Resposta</Label>
                      <Select 
                        value={newQuestion.type} 
                        onValueChange={(v) => setNewQuestion({ ...newQuestion, type: v as any })}
                      >
                        <SelectTrigger data-testid="question-type-select">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {QUESTION_TYPES.map((t) => (
                            <SelectItem key={t.value} value={t.value}>
                              {t.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label>Peso (1-10)</Label>
                      <Input
                        type="number"
                        min={1}
                        max={10}
                        value={newQuestion.weight}
                        onChange={(e) => setNewQuestion({ ...newQuestion, weight: parseInt(e.target.value) || 1 })}
                        data-testid="question-weight-input"
                      />
                    </div>
                  </div>
                  
                  {newQuestion.type === "multiple_choice" && (
                    <div>
                      <Label>Opções</Label>
                      <div className="space-y-2 mt-2">
                        {newQuestion.options.map((opt, i) => (
                          <div key={opt.value} className="flex gap-2">
                            <Input
                              value={opt.label}
                              onChange={(e) => updateOption(i, e.target.value)}
                              placeholder={`Opção ${i + 1}`}
                            />
                            <Button variant="ghost" size="icon" onClick={() => removeOption(i)}>
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        ))}
                        <Button variant="outline" size="sm" onClick={addOption}>
                          <Plus className="h-4 w-4 mr-2" />
                          Adicionar Opção
                        </Button>
                      </div>
                    </div>
                  )}

                  {newQuestion.type === "numeric" && (
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label>Valor Mínimo</Label>
                        <Input
                          type="number"
                          value={newQuestion.minValue || ""}
                          onChange={(e) => setNewQuestion({ ...newQuestion, minValue: e.target.value ? parseInt(e.target.value) : undefined })}
                        />
                      </div>
                      <div>
                        <Label>Valor Máximo</Label>
                        <Input
                          type="number"
                          value={newQuestion.maxValue || ""}
                          onChange={(e) => setNewQuestion({ ...newQuestion, maxValue: e.target.value ? parseInt(e.target.value) : undefined })}
                        />
                      </div>
                    </div>
                  )}

                  <div className="flex items-center gap-2">
                    <Switch
                      checked={newQuestion.required}
                      onCheckedChange={(checked) => setNewQuestion({ ...newQuestion, required: checked })}
                      id="required-switch"
                    />
                    <Label htmlFor="required-switch">Resposta obrigatória</Label>
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setIsAddingQuestion(false)}>
                    Cancelar
                  </Button>
                  <Button onClick={handleAddQuestion} disabled={!newQuestion.text.trim()} data-testid="save-question-button">
                    Adicionar
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </CardHeader>
          <CardContent>
            {!selectedTemplate.questions?.length ? (
              <div className="text-center py-8 text-muted-foreground">
                Nenhuma pergunta adicionada. Clique em "Adicionar Pergunta" para começar.
              </div>
            ) : (
              <div className="space-y-3">
                {selectedTemplate.questions.map((question, index) => (
                  <div
                    key={question.id}
                    className="flex items-start gap-4 p-4 border rounded-lg hover:bg-muted/50"
                    data-testid={`question-item-${question.id}`}
                  >
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <GripVertical className="h-4 w-4" />
                      <span className="font-mono text-sm">{index + 1}</span>
                    </div>
                    <div className="flex-1">
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="font-medium">{question.text}</p>
                          {question.description && (
                            <p className="text-sm text-muted-foreground mt-1">{question.description}</p>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant="outline">
                            {QUESTION_TYPES.find(t => t.value === question.type)?.label}
                          </Badge>
                          <Badge variant="secondary">Peso: {question.weight}</Badge>
                          {question.required && <Badge>Obrigatória</Badge>}
                        </div>
                      </div>
                      {question.type === "multiple_choice" && question.options && (
                        <div className="flex gap-2 mt-2 flex-wrap">
                          {(question.options as any[]).map((opt: any) => (
                            <Badge key={opt.value} variant="outline" className="text-xs">
                              {opt.label}
                            </Badge>
                          ))}
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setEditingQuestion(question)}
                        data-testid={`edit-question-${question.id}`}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDeleteQuestion(question.id)}
                        data-testid={`delete-question-${question.id}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Questionários de Qualificação</h1>
          <p className="text-muted-foreground">
            Crie e gerencie modelos de questionário para qualificação de fornecedores
          </p>
        </div>
        <Dialog open={isCreating} onOpenChange={setIsCreating}>
          <DialogTrigger asChild>
            <Button data-testid="create-template-button">
              <Plus className="h-4 w-4 mr-2" />
              Novo Modelo
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Novo Modelo de Questionário</DialogTitle>
              <DialogDescription>
                Crie um novo modelo de questionário para qualificação de fornecedores.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label>Nome do Modelo *</Label>
                <Input
                  value={newTemplate.name}
                  onChange={(e) => setNewTemplate({ ...newTemplate, name: e.target.value })}
                  placeholder="Ex: Qualificação Técnica"
                  data-testid="template-name-input"
                />
              </div>
              <div>
                <Label>Descrição</Label>
                <Textarea
                  value={newTemplate.description}
                  onChange={(e) => setNewTemplate({ ...newTemplate, description: e.target.value })}
                  placeholder="Descreva o propósito deste questionário"
                  data-testid="template-description-input"
                />
              </div>
              <div>
                <Label>Categoria</Label>
                <Select 
                  value={newTemplate.category} 
                  onValueChange={(v) => setNewTemplate({ ...newTemplate, category: v })}
                >
                  <SelectTrigger data-testid="template-category-select">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {TEMPLATE_CATEGORIES.map((c) => (
                      <SelectItem key={c.value} value={c.value}>
                        {c.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsCreating(false)}>
                Cancelar
              </Button>
              <Button onClick={handleCreateTemplate} disabled={!newTemplate.name.trim()} data-testid="save-template-button">
                Criar Modelo
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {loading ? (
        <div className="text-center py-12">
          <p className="text-muted-foreground">Carregando...</p>
        </div>
      ) : templates.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-2">Nenhum modelo criado</h3>
            <p className="text-muted-foreground mb-4">
              Crie seu primeiro modelo de questionário para começar a qualificar fornecedores.
            </p>
            <Button onClick={() => setIsCreating(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Criar Primeiro Modelo
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {templates.map((template) => (
            <Card
              key={template.id}
              className="cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => loadTemplateDetails(template.id)}
              data-testid={`template-card-${template.id}`}
            >
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between">
                  <CardTitle className="text-lg">{template.name}</CardTitle>
                  <Badge variant={template.status === "active" ? "default" : "secondary"}>
                    {STATUS_LABELS[template.status] || template.status}
                  </Badge>
                </div>
                <CardDescription className="line-clamp-2">
                  {template.description || "Sem descrição"}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between text-sm text-muted-foreground">
                  <span>
                    {TEMPLATE_CATEGORIES.find(c => c.value === template.category)?.label || "Geral"}
                  </span>
                  <div className="flex items-center gap-1">
                    <FileText className="h-4 w-4" />
                    <span>{template.questions?.length || 0} perguntas</span>
                  </div>
                </div>
                <div className="flex justify-end mt-4 gap-2">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="gap-1"
                    onClick={(e) => {
                      e.stopPropagation();
                      openAssignDialog(template.id);
                    }}
                    disabled={template.status !== "active"}
                    data-testid={`assign-template-${template.id}`}
                  >
                    <Users className="h-4 w-4" />
                    Atribuir
                  </Button>
                  <Button variant="ghost" size="sm" className="gap-1">
                    Editar <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={isAssigning} onOpenChange={setIsAssigning}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Atribuir Questionário</DialogTitle>
            <DialogDescription>
              Selecione um fornecedor para enviar este questionário de qualificação.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Fornecedor *</Label>
              <Select 
                value={selectedSupplierId} 
                onValueChange={setSelectedSupplierId}
                disabled={loadingSuppliers}
              >
                <SelectTrigger data-testid="supplier-select">
                  <SelectValue placeholder={loadingSuppliers ? "Carregando..." : "Selecione um fornecedor"} />
                </SelectTrigger>
                <SelectContent>
                  {suppliers.map((supplier) => (
                    <SelectItem key={supplier.id} value={supplier.id}>
                      {supplier.name} {supplier.cnpj && `(${supplier.cnpj})`}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {suppliers.length === 0 && !loadingSuppliers && (
                <p className="text-sm text-muted-foreground mt-1">
                  Nenhum fornecedor encontrado. Cadastre fornecedores primeiro.
                </p>
              )}
            </div>
            <div>
              <Label>Prazo de Entrega</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !assignmentDueDate && "text-muted-foreground"
                    )}
                    data-testid="due-date-picker"
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {assignmentDueDate ? format(assignmentDueDate, "dd/MM/yyyy", { locale: ptBR }) : "Selecionar data"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={assignmentDueDate}
                    onSelect={setAssignmentDueDate}
                    disabled={(date) => date < new Date()}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAssigning(false)}>
              Cancelar
            </Button>
            <Button 
              onClick={handleCreateAssignment} 
              disabled={!selectedSupplierId || creatingAssignment}
              data-testid="confirm-assign-button"
            >
              {creatingAssignment ? "Atribuindo..." : "Atribuir Questionário"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
