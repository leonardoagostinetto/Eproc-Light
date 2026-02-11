import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { 
  ArrowRight, 
  Check, 
  ChevronDown,
  Calendar as CalendarIcon, 
  Paperclip, 
  Plus, 
  Trash2,
  Sparkles,
  AlertCircle,
  Building,
  DollarSign,
  Globe,
  Lock,
  Search,
  Zap,
  Bot,
  MapPin, 
  ShieldCheck, 
  CheckCircle2, 
  AlertTriangle, 
  Users, 
  Package, 
  Info,
  FileText
} from "lucide-react";
import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Badge } from "@/components/ui/badge";
import { requestsApi, requestItemsApi, evaluationTemplatesApi, EvaluationCriteriaTemplate, budgetsApi, projectsApi, BudgetSettings, Project, BudgetCalculation, businessUnitsApi, BusinessUnit } from "@/lib/api";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/hooks/use-auth";
import { BudgetVisibility } from "@/components/budget/BudgetVisibility";

const DEMO_ORG_ID = "f99cef50-e6e8-477f-8b92-964a9de1d705";
const DEMO_USER_ID = "285b4b65-9f46-40c1-a86e-ae2579b52aaf";

export default function CreateRequestPage() {
  const [step, setStep] = useState(1);
  const [method, setMethod] = useState<'manual' | 'ai' | null>(null);
  const [, setLocation] = useLocation();
  const [deliveryLocation, setDeliveryLocation] = useState("Matriz - Av. Paulista, 1000 - SP");
  const { user, isAuthenticated } = useAuth();

  const [evaluationTemplates, setEvaluationTemplates] = useState<EvaluationCriteriaTemplate[]>([]);
  const [loadingTemplates, setLoadingTemplates] = useState(false);

  // RF-70: Budget blocking state
  const [budgetBlocked, setBudgetBlocked] = useState(false);
  const [budgetSettings, setBudgetSettings] = useState<BudgetSettings | null>(null);

  // RF-72: Projects state
  const [projects, setProjects] = useState<Project[]>([]);
  const [loadingProjects, setLoadingProjects] = useState(false);

  // Cost centers state (loaded dynamically from API)
  const [costCenters, setCostCenters] = useState<Array<{id: string, name: string, code: string}>>([]);
  const [loadingCostCenters, setLoadingCostCenters] = useState(false);

  // Business units state (RF-82)
  const [businessUnits, setBusinessUnits] = useState<BusinessUnit[]>([]);
  const [loadingBusinessUnits, setLoadingBusinessUnits] = useState(false);

  // State for mandatory fields validation
  const [formData, setFormData] = useState({
    title: "",
    objective: "",
    itemName: "",
    deadline: "",
    desiredDeliveryDate: "",
    deliveryFlexible: false,
    evaluationTemplateId: "",
    costCenterId: "",
    estimatedValue: 0,
    projectId: "",
    businessUnitId: "",
    visibility: "public" as "public" | "private"
  });

  // Effect to fetch evaluation templates when authenticated
  useEffect(() => {
    if (isAuthenticated) {
      setLoadingTemplates(true);
      evaluationTemplatesApi.list()
        .then((templates) => {
          setEvaluationTemplates(templates);
          const defaultTemplate = templates.find(t => t.isDefault);
          if (defaultTemplate) {
            setFormData(prev => ({ ...prev, evaluationTemplateId: defaultTemplate.id }));
          }
        })
        .catch((error) => {
          console.error("Failed to fetch evaluation templates:", error);
        })
        .finally(() => {
          setLoadingTemplates(false);
        });
    }
  }, [isAuthenticated]);

  // RF-70: Fetch budget settings on mount
  useEffect(() => {
    if (isAuthenticated) {
      budgetsApi.getSettings()
        .then((settings) => {
          setBudgetSettings(settings);
        })
        .catch((error) => {
          console.error("Failed to fetch budget settings:", error);
        });
    }
  }, [isAuthenticated]);

  // Load cost centers dynamically from API
  useEffect(() => {
    if (isAuthenticated) {
      const fetchCostCenters = async () => {
        setLoadingCostCenters(true);
        try {
          const response = await fetch('/api/cost-centers', { credentials: 'include' });
          if (response.ok) {
            const data = await response.json();
            setCostCenters(data);
          }
        } catch (error) {
          console.error('Failed to load cost centers:', error);
        } finally {
          setLoadingCostCenters(false);
        }
      };
      fetchCostCenters();
    }
  }, [isAuthenticated]);

  // RF-82: Load business units
  useEffect(() => {
    if (isAuthenticated) {
      const fetchBusinessUnits = async () => {
        setLoadingBusinessUnits(true);
        try {
          const units = await businessUnitsApi.list();
          setBusinessUnits(units);
        } catch (error) {
          console.error('Failed to load business units:', error);
        } finally {
          setLoadingBusinessUnits(false);
        }
      };
      fetchBusinessUnits();
    }
  }, [isAuthenticated]);

  // RF-72: Fetch projects when cost center changes
  useEffect(() => {
    if (isAuthenticated) {
      setLoadingProjects(true);
      const filters = formData.costCenterId ? { costCenterId: formData.costCenterId, status: 'active' } : { status: 'active' };
      projectsApi.list(filters)
        .then((projectsList) => {
          setProjects(projectsList);
          // Clear project selection if it doesn't belong to the new cost center
          if (formData.projectId) {
            const projectStillValid = projectsList.some(p => p.id === formData.projectId);
            if (!projectStillValid) {
              setFormData(prev => ({ ...prev, projectId: "" }));
            }
          }
        })
        .catch((error) => {
          console.error("Failed to fetch projects:", error);
          setProjects([]);
        })
        .finally(() => {
          setLoadingProjects(false);
        });
    }
  }, [isAuthenticated, formData.costCenterId]);

  // RF-70: Handle budget calculation result
  const handleBudgetCalculated = (result: BudgetCalculation) => {
    if (budgetSettings?.blockOnBudgetExceeded && result.exceedsBudget) {
      setBudgetBlocked(true);
    } else {
      setBudgetBlocked(false);
    }
  };

  // Effect to pre-fill data when AI method is selected
  useEffect(() => {
    if (method === 'ai') {
      setFormData(prev => ({
        ...prev,
        title: "Renovação de Notebooks Alta Performance (Q1/2026)",
        objective: "Aquisição de 50 unidades de notebooks de alta performance para atender a expansão do time de engenharia, com garantia on-site de 36 meses.",
        itemName: "Notebook Workstation i9 32GB RAM",
        desiredDeliveryDate: "2026-03-01",
        deliveryFlexible: true,
        costCenterId: costCenters.length > 0 ? costCenters[0].id : "",
        estimatedValue: 600000
      }));
    }
  }, [method, costCenters]);

  const updateField = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const getStepStatus = (stepIndex: number) => {
    if (step === stepIndex) return 'active';
    
    // Check validation for completed steps
    let isValid = false;
    switch(stepIndex) {
      case 2: // Scope
        isValid = !!formData.title && !!formData.objective;
        break;
      case 3: // Details
        isValid = !!formData.itemName;
        break;
      case 4: // Rules
        isValid = !!formData.deadline;
        break;
      default:
        isValid = true; // Other steps (1, 5, 6) assumed valid for now or don't have mandatory text fields
    }

    if (step > stepIndex) {
      return isValid ? 'completed' : 'incomplete';
    }
    
    return 'pending';
  };

  const [saving, setSaving] = useState(false);

  const generateRequestCode = () => {
    const year = new Date().getFullYear();
    const num = Math.floor(Math.random() * 900) + 100;
    return `RFP-${year}-${num}`;
  };

  const handleNext = async () => {
    if (step < 6) {
      setStep(step + 1);
    } else {
      try {
        setSaving(true);
        const requestData = {
          organizationId: DEMO_ORG_ID,
          createdById: DEMO_USER_ID,
          code: generateRequestCode(),
          title: formData.title,
          description: formData.objective,
          type: "rfp",
          currency: "BRL",
          deadline: formData.deadline || null,
          desiredDeliveryDate: formData.desiredDeliveryDate || null,
          deliveryLocation: deliveryLocation,
          deliveryFlexible: formData.deliveryFlexible,
          visibility: formData.visibility,
          status: "draft",
          costCenterId: formData.costCenterId || null,
          projectId: formData.projectId || null,
          businessUnitId: formData.businessUnitId || null,
          estimatedValue: String(formData.estimatedValue || 0),
        };

        const createdRequest = await requestsApi.create(requestData) as any;

        if (formData.itemName) {
          await requestItemsApi.create({
            requestId: createdRequest.id,
            name: formData.itemName,
            description: formData.objective,
            category: "Geral",
            quantity: 1,
            unit: "Unidade",
          });
        }

        if (formData.evaluationTemplateId) {
          await evaluationTemplatesApi.setRequestConfig(createdRequest.id, {
            templateId: formData.evaluationTemplateId
          });
        }

        try {
          await requestsApi.publish(createdRequest.id);
          setLocation("/requests");
        } catch (publishError: any) {
          const msg = publishError?.message || '';
          if (msg.includes('Insufficient permissions') || msg.includes('HTTP 403')) {
            setLocation(`/requests/${createdRequest.id}`);
          } else if (msg.includes('Orçamento insuficiente') || msg.includes('saldo disponível')) {
            alert("Orçamento insuficiente para publicar esta requisição. A requisição foi salva como rascunho.");
            setLocation(`/requests/${createdRequest.id}`);
          } else {
            console.error("Publish error:", publishError);
            alert("Requisição criada, mas houve um erro ao publicar. Você pode tentar publicar pela página da requisição.");
            setLocation(`/requests/${createdRequest.id}`);
          }
        }
        return;
      } catch (error) {
        console.error("Error creating request:", error);
        alert("Erro ao criar requisição. Tente novamente.");
      } finally {
        setSaving(false);
      }
    }
  };

  const handleBack = () => {
    if (step > 1) setStep(step - 1);
  };

  const startManual = () => {
    setMethod('manual');
    setStep(2);
  };

  const startAI = () => {
    setMethod('ai');
    setStep(2); // In a real app this would go to a chat interface, here we mock the pre-fill
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-20">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-heading font-bold text-[#003467]">Nova Requisição (RFP/RFQ)</h1>
          <p className="text-muted-foreground">Crie e publique oportunidades para o mercado.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Main Form */}
        <div className="lg:col-span-2 space-y-6">
          {/* Progress Steps */}
          {step > 1 && (
            <div className="flex items-center justify-between px-6 py-4 bg-white border rounded-lg shadow-sm overflow-x-auto">
              <StepIndicator step={2} currentStep={step} label="Escopo" onClick={() => setStep(2)} status={getStepStatus(2)} />
              <div className={`h-px w-8 mx-2 ${step > 2 ? (getStepStatus(2) === 'completed' ? 'bg-[#3DDE59]' : 'bg-amber-400') : 'bg-gray-200'}`} />
              <StepIndicator step={3} currentStep={step} label="Detalhes" onClick={() => setStep(3)} status={getStepStatus(3)} />
              <div className={`h-px w-8 mx-2 ${step > 3 ? (getStepStatus(3) === 'completed' ? 'bg-[#3DDE59]' : 'bg-amber-400') : 'bg-gray-200'}`} />
              <StepIndicator step={4} currentStep={step} label="Regras" onClick={() => setStep(4)} status={getStepStatus(4)} />
              <div className={`h-px w-8 mx-2 ${step > 4 ? (getStepStatus(4) === 'completed' ? 'bg-[#3DDE59]' : 'bg-amber-400') : 'bg-gray-200'}`} />
              <StepIndicator step={5} currentStep={step} label="Sourcing" onClick={() => setStep(5)} status={getStepStatus(5)} />
              <div className={`h-px w-8 mx-2 ${step > 5 ? 'bg-[#3DDE59]' : 'bg-gray-200'}`} />
              <StepIndicator step={6} currentStep={step} label="Publicar" onClick={() => setStep(6)} status={getStepStatus(6)} />
            </div>
          )}

          <Card className="shadow-md border-none min-h-[500px] flex flex-col">
            <CardHeader>
               <CardTitle>
                 {step === 1 ? 'Iniciar Processo' : 
                  step === 2 ? 'Definição do Escopo' : 
                  step === 3 ? 'Detalhamento Técnico' :
                  step === 4 ? 'Configuração da Concorrência' :
                  step === 5 ? 'Seleção de Fornecedores (AI)' :
                  'Revisão e Publicação'}
               </CardTitle>
               <CardDescription>
                 {step === 1 ? 'Escolha como deseja criar sua RFP.' : 
                  step === 2 ? 'Defina o objetivo principal e categoria.' : 
                  step === 3 ? 'Especifique os itens e requisitos.' :
                  step === 4 ? 'Defina prazos, privacidade e regras de participação.' :
                  step === 5 ? 'Nossa IA identificou os melhores parceiros para você.' :
                  'Confira todos os dados antes de lançar ao mercado.'}
               </CardDescription>
            </CardHeader>
            
            <CardContent className="space-y-6 flex-1">
              {/* STEP 1: Method Selection */}
              {step === 1 && (
                <div className="grid md:grid-cols-2 gap-6 h-full items-center py-8">
                  <div 
                    onClick={startManual}
                    className="group border-2 border-dashed border-gray-200 hover:border-[#003467] rounded-xl p-8 cursor-pointer transition-all hover:bg-blue-50/50 flex flex-col items-center text-center space-y-4"
                  >
                    <div className="h-16 w-16 bg-blue-100 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                      <Zap className="h-8 w-8 text-[#003467]" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-[#003467]">Criação Manual</h3>
                      <p className="text-sm text-muted-foreground mt-2">Defina especificações detalhadas passo a passo. Ideal para compradores experientes.</p>
                    </div>
                    <Button variant="outline" className="mt-4">Selecionar Manual</Button>
                  </div>

                  <div 
                    onClick={startAI}
                    className="group border-2 border-transparent bg-gradient-to-br from-[#3DDE59]/10 to-emerald-50 hover:to-emerald-100 rounded-xl p-8 cursor-pointer transition-all flex flex-col items-center text-center space-y-4 relative overflow-hidden"
                  >
                     <div className="absolute top-0 right-0 p-2 bg-[#3DDE59] text-[#003467] text-xs font-bold rounded-bl-lg">RECOMENDADO</div>
                    <div className="h-16 w-16 bg-[#3DDE59]/20 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                      <Sparkles className="h-8 w-8 text-emerald-700" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-emerald-900">Ahlex AI Agent</h3>
                      <p className="text-sm text-emerald-800/70 mt-2">Descreva sua necessidade em linguagem natural e deixe a IA estruturar a RFP para você.</p>
                    </div>
                    <Button className="mt-4 bg-[#3DDE59] text-[#003467] hover:bg-[#32c94d] border-none font-bold">
                       <Bot className="mr-2 h-4 w-4" /> Conversar com Agent
                    </Button>
                  </div>
                </div>
              )}

              {/* STEP 2: Scope (Pre-filled if AI) */}
              {step === 2 && (
                <div className="grid gap-6 animate-in fade-in slide-in-from-right-4 duration-300">
                  {method === 'ai' && (
                    <Alert className="bg-emerald-50 border-emerald-200 mb-4">
                      <Sparkles className="h-4 w-4 text-emerald-600" />
                      <AlertTitle className="text-emerald-800 font-bold">Estrutura Gerada por IA</AlertTitle>
                      <AlertDescription className="text-emerald-700">
                        O Agente estruturou sua RFP baseada no prompt: "Preciso renovar o parque de notebooks para devs".
                      </AlertDescription>
                    </Alert>
                  )}
                  <div className="grid gap-2">
                    <Label htmlFor="title">Título da Concorrência <span className="text-red-500">*</span></Label>
                    <Input 
                      id="title" 
                      value={formData.title} 
                      onChange={(e) => updateField('title', e.target.value)}
                      placeholder="Ex: Aquisição de Servidores" 
                    />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label>Tipo de Processo</Label>
                      <Select defaultValue="rfp">
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione..." />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="rfp">RFP (Request for Proposal)</SelectItem>
                          <SelectItem value="rfq">RFQ (Request for Quotation)</SelectItem>
                          <SelectItem value="rfi">RFI (Request for Information)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="grid gap-2">
                      <Label>Unidade de Negócio</Label>
                      <Select 
                        value={formData.businessUnitId} 
                        onValueChange={(value) => updateField('businessUnitId', value)}
                        data-testid="select-business-unit"
                        disabled={loadingBusinessUnits}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder={loadingBusinessUnits ? "Carregando..." : "Selecione a unidade..."} />
                        </SelectTrigger>
                        <SelectContent>
                          {businessUnits.length === 0 && !loadingBusinessUnits && (
                            <SelectItem value="__none__" disabled>Nenhuma unidade disponível</SelectItem>
                          )}
                          {businessUnits.map((unit) => (
                            <SelectItem key={unit.id} value={unit.id}>
                              {unit.code} - {unit.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label>Centro de Custo</Label>
                      <Select 
                        value={formData.costCenterId} 
                        onValueChange={(value) => updateField('costCenterId', value)}
                        data-testid="select-cost-center"
                        disabled={loadingCostCenters}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder={loadingCostCenters ? "Carregando..." : "Selecione..."} />
                        </SelectTrigger>
                        <SelectContent>
                          {costCenters.length === 0 && !loadingCostCenters && (
                            <SelectItem value="__none__" disabled>Nenhum centro de custo disponível</SelectItem>
                          )}
                          {costCenters.map((cc) => (
                            <SelectItem key={cc.id} value={cc.id}>
                              {cc.code} - {cc.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="grid gap-2">
                      <Label>Projeto (Opcional)</Label>
                      <Select 
                        value={formData.projectId} 
                        onValueChange={(value) => updateField('projectId', value)}
                        data-testid="select-project"
                        disabled={loadingProjects}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder={loadingProjects ? "Carregando..." : "Selecione um projeto..."} />
                        </SelectTrigger>
                        <SelectContent>
                          {projects.length === 0 ? (
                            <SelectItem value="__none__" disabled>Nenhum projeto disponível</SelectItem>
                          ) : (
                            projects.map((project) => (
                              <SelectItem key={project.id} value={project.id}>
                                {project.code} - {project.name}
                              </SelectItem>
                            ))
                          )}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label>Valor Estimado da Requisição</Label>
                      <div className="relative">
                        <DollarSign className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input 
                          type="number" 
                          className="pl-9"
                          placeholder="0,00"
                          value={formData.estimatedValue || ''}
                          onChange={(e) => updateField('estimatedValue', parseFloat(e.target.value) || 0)}
                          data-testid="input-estimated-value"
                        />
                      </div>
                      <p className="text-xs text-muted-foreground">Valor estimado para cálculo de impacto orçamentário.</p>
                    </div>
                    <div></div>
                  </div>

                  {formData.costCenterId && (
                    <BudgetVisibility 
                      costCenterId={formData.costCenterId}
                      estimatedValue={formData.estimatedValue}
                      currency="BRL"
                      onBudgetCalculated={handleBudgetCalculated}
                      isBlocked={budgetBlocked}
                    />
                  )}

                  <div className="grid grid-cols-2 gap-4">
                     <div className="grid gap-2">
                        <Label>Prazo Desejado de Entrega (Opcional)</Label>
                        <div className="relative">
                           <CalendarIcon className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                           <Input 
                              type="date" 
                              className="pl-9"
                              value={formData.desiredDeliveryDate}
                              onChange={(e) => updateField('desiredDeliveryDate', e.target.value)}
                           />
                        </div>
                     </div>
                     <div className="flex items-center space-x-2 border rounded-lg px-4 h-10 mt-8 bg-gray-50/50">
                        <Switch 
                           id="flexible" 
                           checked={formData.deliveryFlexible}
                           onCheckedChange={(checked) => updateField('deliveryFlexible', checked)}
                        />
                        <Label htmlFor="flexible" className="cursor-pointer font-medium text-sm text-muted-foreground">
                           {formData.deliveryFlexible ? <span className="text-[#3DDE59] font-bold">Data Flexível</span> : <span>Data Fixa/Crítica</span>}
                        </Label>
                     </div>
                  </div>

                  <div className="grid gap-2">
                    <Label>Objetivo / Justificativa <span className="text-red-500">*</span></Label>
                    <Textarea 
                      value={formData.objective}
                      onChange={(e) => updateField('objective', e.target.value)}
                      placeholder="Descreva o objetivo desta contratação..." 
                      className="min-h-[120px]" 
                    />
                  </div>

                  <div className="grid gap-2">
                    <Label htmlFor="tags">Tags</Label>
                    <Input id="tags" placeholder="Ex: hardware, urgente, expansão, q1 (separadas por vírgula)" />
                    <p className="text-xs text-muted-foreground">Adicione etiquetas para facilitar a busca e filtragem futura.</p>
                  </div>

                  <div className="grid gap-2">
                    <Label>Anexos (Upload)</Label>
                    <div className="border-2 border-dashed border-gray-200 rounded-lg p-6 flex flex-col items-center justify-center text-center hover:bg-gray-50 transition-colors cursor-pointer">
                      <Paperclip className="h-8 w-8 text-muted-foreground mb-2" />
                      <p className="text-sm font-medium text-[#003467]">Arraste arquivos ou clique para selecionar</p>
                      <p className="text-xs text-muted-foreground mt-1">PDF, Excel, Word (Max. 10MB)</p>
                      <Input type="file" className="hidden" />
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 3: Details (Items) */}
              {step === 3 && (
                 <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-300">
                   <div className="border rounded-lg p-4 bg-muted/20 space-y-4 relative">
                     <div className="grid grid-cols-12 gap-4 items-end">
                       <div className="col-span-8 grid gap-2">
                         <Label>Item / Serviço <span className="text-red-500">*</span></Label>
                         <Input 
                            value={formData.itemName} 
                            onChange={(e) => updateField('itemName', e.target.value)}
                            placeholder="Nome do item" 
                         />
                       </div>
                       <div className="col-span-4 grid gap-2">
                         <Label>Categoria</Label>
                         <Select defaultValue="hw">
                            <SelectTrigger><SelectValue /></SelectTrigger>
                            <SelectContent>
                               <SelectItem value="hw">Hardware</SelectItem>
                               <SelectItem value="sw">Software</SelectItem>
                            </SelectContent>
                         </Select>
                       </div>
                     </div>
                     <div className="grid grid-cols-12 gap-4">
                        <div className="col-span-3 grid gap-2">
                           <Label>Quantidade</Label>
                           <Input type="number" defaultValue="50" />
                        </div>
                        <div className="col-span-3 grid gap-2">
                           <Label>Unidade</Label>
                           <Select defaultValue="un">
                              <SelectTrigger><SelectValue /></SelectTrigger>
                              <SelectContent>
                                 <SelectItem value="un">Unidade</SelectItem>
                              </SelectContent>
                           </Select>
                        </div>
                        <div className="col-span-6 grid gap-2">
                           <Label>Preço Alvo (Unit.)</Label>
                           <div className="relative">
                              <DollarSign className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                              <Input className="pl-9" defaultValue="12000.00" />
                           </div>
                        </div>
                     </div>

                     <div className="border-t pt-4">
                       <Label className="text-xs text-muted-foreground uppercase font-bold mb-2 block">Anexos do Item</Label>
                       <div className="border border-dashed border-gray-200 rounded-lg p-3 flex items-center justify-between hover:bg-gray-50 transition-colors cursor-pointer group">
                          <div className="flex items-center gap-3">
                             <div className="h-8 w-8 bg-blue-50 rounded-full flex items-center justify-center text-blue-500 group-hover:scale-110 transition-transform">
                                <Paperclip className="h-4 w-4" />
                             </div>
                             <div>
                                <p className="text-sm font-medium text-[#003467]">Anexar especificação técnica</p>
                                <p className="text-xs text-muted-foreground">Opcional • Max. 5MB</p>
                             </div>
                          </div>
                          <Button variant="ghost" size="sm" className="text-blue-600 font-bold text-xs h-7">
                             Upload
                          </Button>
                          <Input type="file" className="hidden" />
                       </div>
                    </div>
                   </div>
                   
                   <Button variant="outline" className="w-full border-dashed border-2 hover:border-[#3DDE59] hover:text-[#003467]">
                     <Plus className="mr-2 h-4 w-4" /> Adicionar Outro Item
                   </Button>
                 </div>
              )}

              {/* STEP 4: Configuration (New) */}
              {step === 4 && (
                <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-4">
                        <h3 className="font-bold text-[#003467] text-lg border-b pb-2">Configuração Básica</h3>
                        
                        <div className="space-y-2">
                           <Label>Prazo para Propostas <span className="text-red-500">*</span></Label>
                           <div className="relative">
                              <CalendarIcon className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                              <Input 
                                className="pl-9" 
                                type="date" 
                                value={formData.deadline}
                                onChange={(e) => updateField('deadline', e.target.value)}
                              />
                           </div>
                        </div>

                        <div className="space-y-2">
                           <Label>Moeda Principal</Label>
                           <Select defaultValue="brl">
                              <SelectTrigger><SelectValue /></SelectTrigger>
                              <SelectContent>
                                 <SelectItem value="brl">BRL - Real Brasileiro</SelectItem>
                                 <SelectItem value="usd">USD - Dólar Americano</SelectItem>
                                 <SelectItem value="eur">EUR - Euro</SelectItem>
                              </SelectContent>
                           </Select>
                        </div>

                        <div className="space-y-2">
                           <Label>Local de Entrega</Label>
                           <div className="relative flex items-center">
                              <Building className="absolute left-3 h-4 w-4 text-muted-foreground z-10" />
                              <Input 
                                 className="pl-9 pr-12" 
                                 placeholder="Selecione ou digite o endereço..." 
                                 value={deliveryLocation}
                                 onChange={(e) => setDeliveryLocation(e.target.value)}
                              />
                              <div className="absolute right-1">
                                 <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                       <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground">
                                          <ChevronDown className="h-4 w-4" />
                                       </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end" className="w-[300px]">
                                       <DropdownMenuItem onClick={() => setDeliveryLocation("Matriz - Av. Paulista, 1000 - SP")}>
                                          Matriz - Av. Paulista, 1000 - SP
                                       </DropdownMenuItem>
                                       <DropdownMenuItem onClick={() => setDeliveryLocation("CD Logístico - Rod. Anhanguera, km 20 - SP")}>
                                          CD Logístico - Rod. Anhanguera, km 20 - SP
                                       </DropdownMenuItem>
                                       <DropdownMenuItem onClick={() => setDeliveryLocation("Filial RJ - Av. Rio Branco, 50 - RJ")}>
                                          Filial RJ - Av. Rio Branco, 50 - RJ
                                       </DropdownMenuItem>
                                       <DropdownMenuItem onClick={() => setDeliveryLocation("Fábrica - Manaus, AM")}>
                                          Fábrica - Manaus, AM
                                       </DropdownMenuItem>
                                    </DropdownMenuContent>
                                 </DropdownMenu>
                              </div>
                           </div>
                        </div>
                      </div>

                      <div className="space-y-4">
                        <h3 className="font-bold text-[#003467] text-lg border-b pb-2">Privacidade e Acesso</h3>
                        <RadioGroup value={formData.visibility} onValueChange={(val) => setFormData(prev => ({ ...prev, visibility: val as "public" | "private" }))} className="space-y-3">
                          <div className="flex items-center space-x-2 border rounded-lg p-3 cursor-pointer hover:bg-gray-50 [&:has(:checked)]:border-[#3DDE59] [&:has(:checked)]:bg-[#3DDE59]/5">
                            <RadioGroupItem value="public" id="visibility-public" data-testid="radio-visibility-public" />
                            <Label htmlFor="visibility-public" className="cursor-pointer flex-1">
                               <div className="flex items-center gap-2 font-bold mb-1"><Globe className="h-4 w-4" /> Aberta (Pública)</div>
                               <div className="text-xs text-muted-foreground">Visível para todo o marketplace.</div>
                            </Label>
                          </div>
                          <div className="flex items-center space-x-2 border rounded-lg p-3 cursor-pointer hover:bg-gray-50 [&:has(:checked)]:border-[#3DDE59] [&:has(:checked)]:bg-[#3DDE59]/5">
                            <RadioGroupItem value="private" id="visibility-private" data-testid="radio-visibility-private" />
                            <Label htmlFor="visibility-private" className="cursor-pointer flex-1">
                               <div className="flex items-center gap-2 font-bold mb-1"><Lock className="h-4 w-4" /> Privada (Fechada)</div>
                               <div className="text-xs text-muted-foreground">Apenas fornecedores verificados.</div>
                            </Label>
                          </div>
                        </RadioGroup>
                      </div>
                   </div>

                   <div className="space-y-4 pt-4 border-t">
                      <h3 className="font-bold text-[#003467] text-lg">Regras de Negócio Avançadas</h3>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Alternative Offers */}
                        <div className="flex items-center justify-between space-x-2 border p-3 rounded-lg bg-white">
                           <div className="flex-1">
                              <Label htmlFor="alternative" className="font-bold cursor-pointer">Aceitar Ofertas Alternativas</Label>
                              <p className="text-xs text-muted-foreground">Fornecedor pode sugerir item similar.</p>
                           </div>
                           <Switch id="alternative" />
                        </div>

                        {/* Partial Bidding */}
                        <div className="flex items-center justify-between space-x-2 border p-3 rounded-lg bg-white">
                           <div className="flex-1">
                              <Label htmlFor="partial" className="font-bold cursor-pointer">Permitir Cotação Parcial</Label>
                              <p className="text-xs text-muted-foreground">Cotar apenas parte dos itens.</p>
                           </div>
                           <Switch id="partial" />
                        </div>

                        {/* Offer Visibility (Sealed Bid) */}
                        <div className="flex items-center justify-between space-x-2 border p-3 rounded-lg bg-white">
                           <div className="flex-1">
                              <Label htmlFor="sealed" className="font-bold cursor-pointer">Blind Sealed Bid</Label>
                              <p className="text-xs text-muted-foreground">Comprador só vê ofertas após deadline.</p>
                           </div>
                           <Switch id="sealed" />
                        </div>
                      </div>

                      <div className="space-y-2 mt-4">
                         <Label>Considerações Fiscais (Contemplação)</Label>
                         <Textarea placeholder="Descreva regras específicas de ICMS, IPI ou isenções aplicáveis a esta compra..." className="h-20" />
                      </div>

                      <div className="space-y-2 mt-4 pt-4 border-t">
                         <div className="flex justify-between items-center mb-2">
                            <Label className="font-bold text-base">Questionário de Qualificação</Label>
                            <Button variant="outline" size="sm" className="h-8 border-dashed">
                               <Plus className="mr-2 h-3 w-3" /> Adicionar Pergunta
                            </Button>
                         </div>
                         <div className="bg-muted/20 p-4 rounded-lg border border-dashed text-center">
                            <p className="text-sm text-muted-foreground mb-2">Nenhum questionário vinculado.</p>
                            <Button variant="link" className="text-[#003467] font-bold h-auto p-0">
                               Carregar Template Padrão de TI &rarr;
                            </Button>
                         </div>
                      </div>

                      <div className="space-y-2 mt-4 pt-4 border-t">
                         <div className="flex justify-between items-center mb-2">
                            <Label className="font-bold text-base">Critérios de Avaliação</Label>
                         </div>
                         <div className="space-y-2">
                            <Label>Template de Avaliação</Label>
                            <Select 
                               value={formData.evaluationTemplateId} 
                               onValueChange={(value) => updateField('evaluationTemplateId', value)}
                               disabled={loadingTemplates}
                            >
                               <SelectTrigger data-testid="select-evaluation-template">
                                  <SelectValue placeholder={loadingTemplates ? "Carregando templates..." : "Selecione o template de avaliação..."} />
                               </SelectTrigger>
                               <SelectContent>
                                  {evaluationTemplates.length === 0 && !loadingTemplates && (
                                     <SelectItem value="__none__" disabled>Nenhum template disponível</SelectItem>
                                  )}
                                  {evaluationTemplates.map((template) => (
                                     <SelectItem key={template.id} value={template.id}>
                                        {template.name}{template.isDefault ? " (Padrão)" : ""}
                                     </SelectItem>
                                  ))}
                               </SelectContent>
                            </Select>
                            <p className="text-xs text-muted-foreground">
                               Os critérios de avaliação definem como as propostas serão pontuadas e comparadas.
                            </p>
                         </div>
                      </div>
                   </div>
                </div>
              )}

              {/* STEP 5: AI Sourcing (New) */}
              {step === 5 && (
                <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                   <Alert className="bg-indigo-50 border-indigo-200">
                      <Sparkles className="h-4 w-4 text-indigo-600" />
                      <AlertTitle className="text-indigo-800 font-bold">Smart Sourcing Ativado</AlertTitle>
                      <AlertDescription className="text-indigo-700">
                         Nossa IA analisou 25.000 fornecedores e encontrou 3 matches ideais para "Notebooks Alta Performance".
                      </AlertDescription>
                   </Alert>

                   <div className="space-y-3">
                      <div className="flex justify-between items-center pb-2 border-b">
                         <h3 className="font-bold text-[#003467]">Fornecedores Sugeridos</h3>
                         <Button variant="ghost" size="sm" className="text-[#3DDE59]">
                            <Plus className="mr-2 h-4 w-4" /> Adicionar Manualmente
                         </Button>
                      </div>

                      {[
                         { name: "Dell Enterprise Solutions", score: 98, status: "Homologado", location: "SP" },
                         { name: "Lenovo Corporate", score: 95, status: "Homologado", location: "SP" },
                         { name: "HP Brasil", score: 92, status: "Homologado", location: "SP" }
                      ].map((supplier, idx) => (
                         <div key={idx} className="flex items-center justify-between p-4 border rounded-lg bg-white hover:shadow-sm transition-shadow">
                            <div className="flex items-center gap-4">
                               <div className={`h-10 w-10 rounded-full flex items-center justify-center font-bold text-white ${idx === 0 ? 'bg-[#3DDE59]' : 'bg-gray-300'}`}>
                                  {supplier.score}%
                               </div>
                               <div>
                                  <div className="font-bold text-[#003467]">{supplier.name}</div>
                                  <div className="flex gap-2 text-xs text-muted-foreground">
                                     <Badge variant="outline" className="text-xs py-0 h-5 border-emerald-200 bg-emerald-50 text-emerald-700">{supplier.status}</Badge>
                                     <span>{supplier.location}</span>
                                  </div>
                               </div>
                            </div>
                            <div className="flex items-center gap-2">
                               <Switch defaultChecked={true} />
                               <Label className="text-sm text-muted-foreground">Convidar</Label>
                            </div>
                         </div>
                      ))}
                   </div>

                   <div className="flex items-center space-x-2 border p-4 rounded-lg bg-amber-50 border-amber-100">
                      <Globe className="h-5 w-5 text-amber-600" />
                      <div className="flex-1">
                         <Label className="font-bold text-amber-900">Publicar no Marketplace Aberto?</Label>
                         <p className="text-xs text-amber-800">Além dos convidados, permitir que outros fornecedores qualificados visualizem.</p>
                      </div>
                      <Switch />
                   </div>
                </div>
              )}

              {/* STEP 6: Review */}
              {step === 6 && (
                <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                   
                   <Alert className="bg-blue-50 border-blue-200">
                      <Info className="h-4 w-4 text-blue-600" />
                      <AlertTitle className="text-blue-800 font-bold">Revisão Final</AlertTitle>
                      <AlertDescription className="text-blue-700">
                         Verifique todos os detalhes abaixo. Após a publicação, algumas regras não poderão ser alteradas para garantir a integridade do processo.
                      </AlertDescription>
                   </Alert>

                   <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {/* Main Info */}
                      <Card className="md:col-span-2 border shadow-sm">
                         <CardHeader className="pb-2 bg-gray-50/50">
                            <div className="flex justify-between items-start">
                               <div>
                                  <CardTitle className="text-xl text-[#003467]">{formData.title}</CardTitle>
                                  <CardDescription className="mt-1">ID: RFP-2026-891 • Criado por: Você</CardDescription>
                               </div>
                               <Badge className="bg-[#3DDE59] text-[#003467] font-bold hover:bg-[#32c94d] px-4 py-1 text-sm shadow-sm border-0">
                                  RFP - Privada
                               </Badge>
                            </div>
                         </CardHeader>
                         <CardContent className="pt-4 grid gap-6">
                            <div>
                               <Label className="text-xs font-bold text-muted-foreground uppercase mb-1 block">Objetivo / Justificativa</Label>
                               <div className="bg-muted/10 p-3 rounded-md border border-muted/20 text-sm leading-relaxed text-gray-700">
                                  {formData.objective}
                               </div>
                            </div>
                            
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                               <div className="space-y-3">
                                  <div>
                                     <Label className="text-xs font-bold text-muted-foreground uppercase">Centro de Custo</Label>
                                     <div className="font-medium text-sm flex items-center gap-2 mt-1">
                                        <div className="h-2 w-2 rounded-full bg-emerald-500"></div>
                                        CC-2026-TI (Tecnologia)
                                     </div>
                                  </div>
                                  <div>
                                     <Label className="text-xs font-bold text-muted-foreground uppercase">Tags</Label>
                                     <div className="flex flex-wrap gap-1 mt-1">
                                        <Badge variant="outline" className="text-xs bg-gray-50 text-gray-600 border-gray-200">hardware</Badge>
                                        <Badge variant="outline" className="text-xs bg-gray-50 text-gray-600 border-gray-200">urgente</Badge>
                                        <Badge variant="outline" className="text-xs bg-gray-50 text-gray-600 border-gray-200">expansão</Badge>
                                        <Badge variant="outline" className="text-xs bg-gray-50 text-gray-600 border-gray-200">q1</Badge>
                                     </div>
                                  </div>
                               </div>

                               <div className="space-y-3">
                                  <div>
                                     <Label className="text-xs font-bold text-muted-foreground uppercase">Categoria</Label>
                                     <div className="font-medium text-sm mt-1">Hardware / Infraestrutura de TI</div>
                                  </div>
                                  <div>
                                     <Label className="text-xs font-bold text-muted-foreground uppercase">Anexos da RFP</Label>
                                     <div className="flex items-center gap-2 mt-1 text-sm text-blue-600 font-medium cursor-pointer hover:underline">
                                        <Paperclip className="h-3 w-3" /> Especificacao_Tecnica_v2.pdf
                                     </div>
                                  </div>
                               </div>

                               <div className="space-y-3">
                                  <div>
                                     <Label className="text-xs font-bold text-muted-foreground uppercase">Moeda</Label>
                                     <div className="font-medium text-sm mt-1">BRL (Real Brasileiro)</div>
                                  </div>
                               </div>
                            </div>
                         </CardContent>
                      </Card>

                      {/* Timeline & Logistics */}
                      <Card className="border shadow-sm">
                         <CardHeader className="pb-2">
                            <CardTitle className="text-base font-bold text-[#003467] flex items-center gap-2">
                               <CalendarIcon className="h-4 w-4" /> Cronograma & Logística
                            </CardTitle>
                         </CardHeader>
                         <CardContent className="pt-2 text-sm space-y-3">
                            <div className="flex justify-between py-1 border-b border-dashed">
                               <span className="text-muted-foreground">Publicação</span>
                               <span className="font-medium">Imediata</span>
                            </div>
                            <div className="flex justify-between py-1 border-b border-dashed">
                               <span className="text-muted-foreground">Deadline Propostas</span>
                               <span className="font-bold text-red-600">{formData.deadline ? new Date(formData.deadline).toLocaleDateString('pt-BR') : '15/02/2026'} às 18:00</span>
                            </div>
                            <div className="flex justify-between py-1 border-b border-dashed">
                               <span className="text-muted-foreground">Entrega Desejada</span>
                               <div className="text-right">
                                  <span className="font-medium">
                                     {formData.desiredDeliveryDate ? new Date(formData.desiredDeliveryDate).toLocaleDateString('pt-BR') : '01/03/2026'}
                                  </span>
                                  <span className={`ml-2 text-[10px] px-1.5 py-0.5 rounded border align-middle ${formData.deliveryFlexible ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-red-50 text-red-700 border-red-200'}`}>
                                     {formData.deliveryFlexible ? 'FLEXÍVEL' : 'CRÍTICO'}
                                  </span>
                               </div>
                            </div>
                            <div className="pt-2">
                               <span className="text-muted-foreground block mb-1">Local de Entrega</span>
                               <div className="flex items-start gap-2 bg-gray-50 p-2 rounded text-xs border border-gray-100">
                                  <MapPin className="h-3 w-3 mt-0.5 shrink-0 text-red-500" />
                                  <span className="font-medium text-gray-700">{deliveryLocation}</span>
                               </div>
                            </div>
                         </CardContent>
                      </Card>

                      {/* Rules & Governance */}
                      <Card className="border shadow-sm">
                         <CardHeader className="pb-2">
                            <CardTitle className="text-base font-bold text-[#003467] flex items-center gap-2">
                               <ShieldCheck className="h-4 w-4" /> Regras & Governança
                            </CardTitle>
                         </CardHeader>
                         <CardContent className="pt-2 text-sm space-y-3">
                            <div className="flex items-center gap-2">
                               <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                               <span>Oferta Sigilosa (Blind Sealed Bid)</span>
                            </div>
                            <div className="flex items-center gap-2">
                               <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                               <span>Permite Ofertas Alternativas</span>
                            </div>
                            <div className="flex items-center gap-2">
                               <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                               <span>Permite Cotação Parcial</span>
                            </div>
                            <div className="flex items-center gap-2">
                               <AlertTriangle className="h-4 w-4 text-amber-500" />
                               <span>Exige Homologação Prévia</span>
                            </div>
                            
                            <Separator className="my-2" />
                            
                            <div className="space-y-2">
                               <div className="flex items-start gap-2 text-xs text-muted-foreground">
                                  <FileText className="h-3 w-3 mt-0.5" />
                                  <div>
                                     <span className="font-bold text-[#003467]">Considerações Fiscais:</span>
                                     <p className="italic mt-0.5">"Atenção para isenção de ICMS aplicável para este centro de custo."</p>
                                  </div>
                               </div>
                               <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                  <Check className="h-3 w-3 text-emerald-600" />
                                  <span>Questionário de Qualificação (TI Padrão) vinculado.</span>
                               </div>
                            </div>
                         </CardContent>
                      </Card>

                      {/* Items Summary */}
                      <Card className="md:col-span-2 border shadow-sm">
                         <CardHeader className="pb-2">
                            <div className="flex justify-between items-center">
                               <CardTitle className="text-base font-bold text-[#003467] flex items-center gap-2">
                                  <Package className="h-4 w-4" /> Itens Solicitados
                               </CardTitle>
                               <span className="text-sm font-bold text-[#003467]">Total Est.: R$ 600.000,00</span>
                            </div>
                         </CardHeader>
                         <CardContent className="pt-0">
                            <div className="relative overflow-x-auto">
                               <table className="w-full text-sm text-left">
                                  <thead className="text-xs text-muted-foreground uppercase bg-gray-50">
                                     <tr>
                                        <th className="px-4 py-2 rounded-l-md">Item</th>
                                        <th className="px-4 py-2">Qtd.</th>
                                        <th className="px-4 py-2">Preço Alvo</th>
                                        <th className="px-4 py-2 rounded-r-md text-right">Total</th>
                                     </tr>
                                  </thead>
                                  <tbody>
                                     <tr className="border-b last:border-0">
                                        <td className="px-4 py-3 font-medium">
                                           {formData.itemName}
                                           <div className="text-xs text-muted-foreground font-normal mb-1">Dell Latitude ou Lenovo Thinkpad T14...</div>
                                           <div className="flex items-center gap-1 text-xs text-blue-600 hover:underline cursor-pointer">
                                              <Paperclip className="h-3 w-3" /> spec_tecnica_notebook.pdf
                                           </div>
                                        </td>
                                        <td className="px-4 py-3">50 un</td>
                                        <td className="px-4 py-3">R$ 12.000,00</td>
                                        <td className="px-4 py-3 text-right font-bold">R$ 600.000,00</td>
                                     </tr>
                                  </tbody>
                               </table>
                            </div>
                         </CardContent>
                      </Card>

                      {/* Suppliers */}
                      <Card className="md:col-span-2 border shadow-sm bg-gray-50/50">
                         <CardHeader className="pb-2">
                            <CardTitle className="text-base font-bold text-[#003467] flex items-center gap-2">
                               <Users className="h-4 w-4" /> Fornecedores Convidados (3)
                            </CardTitle>
                         </CardHeader>
                         <CardContent className="pt-0 flex gap-4 flex-wrap">
                            {["Dell Enterprise Solutions", "Lenovo Corporate", "HP Brasil"].map((sup, i) => (
                               <Badge key={i} variant="secondary" className="bg-white border text-sm py-1 px-3 shadow-sm">
                                  <div className={`h-2 w-2 rounded-full mr-2 ${i===0 ? 'bg-emerald-500' : 'bg-blue-500'}`}></div>
                                  {sup}
                               </Badge>
                            ))}
                            <Badge variant="outline" className="border-dashed border-gray-400 text-muted-foreground">
                               + Marketplace Aberto
                            </Badge>
                         </CardContent>
                      </Card>
                   </div>
                </div>
              )}
            </CardContent>

            <CardFooter className="flex justify-between border-t p-6 bg-gray-50/50">
              {step === 1 ? (
                <div className="w-full text-center text-xs text-muted-foreground">
                   Selecione uma opção acima para começar
                </div>
              ) : (
                <>
                  <Button variant="ghost" onClick={handleBack} disabled={saving} data-testid="button-back">
                    Voltar
                  </Button>
                  <Button 
                    onClick={handleNext} 
                    disabled={saving || (step === 6 && budgetBlocked)}
                    className="gap-2 bg-[#003467] text-white hover:bg-[#002850] font-bold shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                    data-testid="button-next"
                    title={budgetBlocked && step === 6 ? 'Submissão bloqueada: orçamento excedido' : undefined}
                  >
                    {saving ? 'Salvando...' : budgetBlocked && step === 6 ? 'Bloqueado - Orçamento Excedido' : step === 6 ? 'Publicar RFP Agora' : 'Próximo Passo'} 
                    {!saving && !budgetBlocked && <ArrowRight className="h-4 w-4" />}
                  </Button>
                </>
              )}
            </CardFooter>
          </Card>
        </div>

        {/* Sidebar Info (Budget & Helper) */}
        <div className="space-y-6">
           {/* Budget Summary Card */}
           <Card className="border-none shadow-md bg-[#003467] text-white">
              <CardHeader className="pb-2">
                 <CardTitle className="flex items-center gap-2 text-lg">
                    <Building className="h-5 w-5 opacity-80" /> Orçamento
                 </CardTitle>
                 <CardDescription className="text-white/70">
                    {formData.costCenterId ? (costCenters.find(cc => cc.id === formData.costCenterId)?.code + ' - ' + costCenters.find(cc => cc.id === formData.costCenterId)?.name) || 'Centro de custo selecionado' : 'Selecione um centro de custo'}
                 </CardDescription>
              </CardHeader>
              <CardContent>
                 <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                       <div>
                          <p className="text-xs text-white/60">Valor Estimado</p>
                          <p className="font-bold text-lg">
                            {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(formData.estimatedValue)}
                          </p>
                       </div>
                       <div>
                          <p className="text-xs text-white/60">Centro de Custo</p>
                          <p className="font-bold text-sm mt-1">
                            {formData.costCenterId ? costCenters.find(cc => cc.id === formData.costCenterId)?.code || '-' : '-'}
                          </p>
                       </div>
                    </div>

                    {!formData.costCenterId && (
                       <div className="flex items-center gap-2 text-white/80 text-xs bg-white/10 p-2 rounded">
                          <Info className="h-4 w-4" />
                          <span>Selecione um centro de custo para ver o impacto orçamentário.</span>
                       </div>
                    )}
                 </div>
              </CardContent>
           </Card>

           {/* AI Helper */}
           <Card className="border-none shadow-sm bg-gradient-to-br from-indigo-50 to-white border-indigo-100">
              <CardHeader>
                 <CardTitle className="flex items-center gap-2 text-indigo-900">
                    <Sparkles className="h-5 w-5 text-indigo-500" /> Ahlex AI
                 </CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-indigo-800/80">
                 <p className="mb-3">Precisa de ajuda com a especificação técnica?</p>
                 <div className="bg-white p-3 rounded-lg border border-indigo-100 shadow-sm text-xs italic text-gray-500">
                    "Qual a configuração recomendada para notebook de desenvolvedor sênior em 2026?"
                 </div>
                 <Button variant="link" className="px-0 text-indigo-600 font-bold mt-2">
                    Perguntar ao Assistente &rarr;
                 </Button>
              </CardContent>
           </Card>
        </div>

      </div>
    </div>
  );
}

function StepIndicator({ 
  step, 
  currentStep, 
  label, 
  onClick,
  status = 'pending' 
}: { 
  step: number, 
  currentStep: number, 
  label: string, 
  onClick?: () => void,
  status?: 'active' | 'completed' | 'incomplete' | 'pending'
}) {
  // Styles based on status
  const getStyles = () => {
    switch (status) {
      case 'completed':
        return 'bg-[#3DDE59] text-[#003467]';
      case 'incomplete':
        return 'bg-amber-100 text-amber-600 ring-2 ring-amber-400';
      case 'active':
        return 'bg-[#003467] text-white ring-4 ring-[#003467]/10';
      default: // pending
        return 'bg-gray-100 text-gray-400 hover:bg-gray-200';
    }
  };

  const getIcon = () => {
    switch (status) {
      case 'completed':
        return <Check className="h-4 w-4" />;
      case 'incomplete':
        return <span className="h-2 w-2 rounded-full bg-amber-500" />;
      default:
        return step;
    }
  };

  return (
    <div 
      className={`flex flex-col items-center gap-2 min-w-[80px] ${onClick ? 'cursor-pointer' : ''}`}
      onClick={onClick}
    >
      <div className={`
        w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all
        ${getStyles()}
      `}>
        {getIcon()}
      </div>
      <span className={`text-xs font-medium ${status === 'active' ? 'text-[#003467] font-bold' : status === 'incomplete' ? 'text-amber-600 font-medium' : 'text-muted-foreground'}`}>
        {label}
      </span>
    </div>
  );
}
