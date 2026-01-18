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
import { 
  ArrowRight, 
  Check, 
  Calendar as CalendarIcon, 
  Paperclip, 
  Plus, 
  Trash2,
  Sparkles,
  AlertCircle,
  Building,
  DollarSign
} from "lucide-react";
import { useState } from "react";
import { useLocation } from "wouter";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Progress } from "@/components/ui/progress";

export default function CreateRequestPage() {
  const [step, setStep] = useState(1);
  const [, setLocation] = useLocation();

  // Mock Budget Logic (RF-66 to RF-73)
  const budget = {
    total: 50000,
    used: 35000,
    pending: 5000,
    currentRequest: 8000,
  };
  const budgetUtilization = ((budget.used + budget.pending + budget.currentRequest) / budget.total) * 100;
  const isOverBudget = budgetUtilization > 100;
  const isWarningBudget = budgetUtilization > 80 && !isOverBudget;

  const handleNext = () => {
    if (step < 3) setStep(step + 1);
    else setLocation("/requests");
  };

  const handleBack = () => {
    if (step > 1) setStep(step - 1);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-heading font-bold text-[#003467]">Nova Requisição</h1>
          <p className="text-muted-foreground">Preencha os dados abaixo para iniciar um processo de compra.</p>
        </div>
        <Button className="bg-gradient-to-r from-[#3DDE59] to-emerald-400 text-[#003467] font-bold border-none shadow-md hover:opacity-90">
           <Sparkles className="mr-2 h-4 w-4" /> Preencher com IA
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Main Form */}
        <div className="lg:col-span-2 space-y-6">
          {/* Progress Steps */}
          <div className="flex items-center justify-between px-6 py-4 bg-white border rounded-lg shadow-sm">
            <StepIndicator step={1} currentStep={step} label="Dados Básicos" />
            <div className={`h-px flex-1 mx-4 ${step > 1 ? 'bg-[#3DDE59]' : 'bg-gray-200'}`} />
            <StepIndicator step={2} currentStep={step} label="Itens" />
            <div className={`h-px flex-1 mx-4 ${step > 2 ? 'bg-[#3DDE59]' : 'bg-gray-200'}`} />
            <StepIndicator step={3} currentStep={step} label="Revisão" />
          </div>

          <Card className="shadow-md border-none">
            <CardHeader>
               <CardTitle>{step === 1 ? 'Informações Gerais' : step === 2 ? 'Itens da Requisição' : 'Revisão e Envio'}</CardTitle>
               <CardDescription>
                 {step === 1 ? 'Defina o escopo, centro de custo e prazos.' : step === 2 ? 'Adicione produtos ou serviços detalhados.' : 'Confira os dados antes de submeter para aprovação.'}
               </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {step === 1 && (
                <div className="grid gap-6">
                  <div className="grid gap-2">
                    <Label htmlFor="title">Título da Requisição</Label>
                    <Input id="title" placeholder="Ex: Equipamentos de TI para Novos Funcionários" />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label>Centro de Custo</Label>
                      <Select defaultValue="cc-it">
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione..." />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="cc-it">CC-2026-TI (Tecnologia)</SelectItem>
                          <SelectItem value="cc-mkt">CC-2026-MKT (Marketing)</SelectItem>
                          <SelectItem value="cc-hr">CC-2026-RH (Recursos Humanos)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="grid gap-2">
                      <Label>Data Necessária</Label>
                      <Button variant="outline" className="w-full justify-start text-left font-normal text-muted-foreground">
                        <CalendarIcon className="mr-2 h-4 w-4" /> Selecione uma data
                      </Button>
                    </div>
                  </div>

                  <div className="grid gap-2">
                    <Label>Justificativa</Label>
                    <Textarea placeholder="Explique a necessidade desta compra..." className="min-h-[100px]" />
                  </div>
                </div>
              )}

              {step === 2 && (
                 <div className="space-y-4">
                   <div className="border rounded-lg p-4 bg-muted/20 space-y-4 relative group">
                     <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button variant="ghost" size="icon" className="text-destructive hover:bg-destructive/10 h-8 w-8">
                           <Trash2 className="h-4 w-4" />
                        </Button>
                     </div>
                     <div className="grid grid-cols-12 gap-4 items-end">
                       <div className="col-span-8 grid gap-2">
                         <Label>Item / Serviço</Label>
                         <Input placeholder="Nome do produto ou serviço" defaultValue="Notebook Dell Latitude 5420" />
                       </div>
                       <div className="col-span-4 grid gap-2">
                         <Label>Categoria</Label>
                         <Select defaultValue="hw">
                            <SelectTrigger>
                               <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                               <SelectItem value="hw">Hardware</SelectItem>
                               <SelectItem value="sw">Software</SelectItem>
                               <SelectItem value="sv">Serviços</SelectItem>
                            </SelectContent>
                         </Select>
                       </div>
                     </div>
                     <div className="grid grid-cols-12 gap-4">
                        <div className="col-span-3 grid gap-2">
                           <Label>Quantidade</Label>
                           <Input type="number" defaultValue="2" />
                        </div>
                        <div className="col-span-3 grid gap-2">
                           <Label>Unidade</Label>
                           <Select defaultValue="un">
                              <SelectTrigger><SelectValue /></SelectTrigger>
                              <SelectContent>
                                 <SelectItem value="un">Unidade</SelectItem>
                                 <SelectItem value="cx">Caixa</SelectItem>
                                 <SelectItem value="hr">Horas</SelectItem>
                              </SelectContent>
                           </Select>
                        </div>
                        <div className="col-span-6 grid gap-2">
                           <Label>Valor Estimado (Unit.)</Label>
                           <div className="relative">
                              <DollarSign className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                              <Input className="pl-9" placeholder="0,00" defaultValue="4000.00" />
                           </div>
                        </div>
                     </div>
                   </div>
                   
                   <Button variant="outline" className="w-full border-dashed border-2 hover:border-[#3DDE59] hover:text-[#003467]">
                     <Plus className="mr-2 h-4 w-4" /> Adicionar Outro Item
                   </Button>

                   <div className="pt-4 border-t">
                     <Label>Anexos (Especificações, Cotações prévias)</Label>
                     <div className="mt-2 border-2 border-dashed rounded-lg p-6 flex flex-col items-center justify-center text-muted-foreground hover:bg-muted/30 cursor-pointer transition-colors">
                       <Paperclip className="h-8 w-8 mb-2" />
                       <p className="text-sm">Arraste arquivos ou clique para selecionar</p>
                     </div>
                   </div>
                 </div>
              )}

              {step === 3 && (
                <div className="space-y-6">
                  <Alert className="bg-emerald-50 border-emerald-200">
                     <Sparkles className="h-4 w-4 text-emerald-600" />
                     <AlertTitle className="text-emerald-800">Tudo pronto!</AlertTitle>
                     <AlertDescription className="text-emerald-700">
                        Sua requisição está completa e dentro do orçamento disponível.
                     </AlertDescription>
                  </Alert>

                  <div className="bg-muted/30 p-4 rounded-lg space-y-4 border">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-muted-foreground">Título:</span>
                        <p className="font-medium text-[#003467]">Equipamentos de TI para Novos Funcionários</p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Centro de Custo:</span>
                        <p className="font-medium text-[#003467]">CC-2026-TI</p>
                      </div>
                      <div className="col-span-2">
                        <span className="text-muted-foreground">Justificativa:</span>
                        <p className="mt-1">Equipamentos padrão para onboarding dos novos desenvolvedores iniciando em Fevereiro.</p>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-bold text-[#003467] mb-3">Itens da Requisição</h4>
                    <div className="border rounded-md divide-y">
                      <div className="p-3 flex justify-between items-center text-sm bg-white">
                        <div>
                           <span className="font-medium block">Notebook Dell Latitude 5420</span>
                           <span className="text-muted-foreground text-xs">Hardware • Unidade</span>
                        </div>
                        <div className="text-right">
                           <span className="font-bold text-[#003467] block">R$ 8.000,00</span>
                           <span className="text-muted-foreground text-xs">2 x R$ 4.000,00</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
            <CardFooter className="flex justify-between border-t p-6 bg-gray-50/50">
              <Button variant="ghost" onClick={handleBack} disabled={step === 1}>
                Voltar
              </Button>
              <Button onClick={handleNext} className="gap-2 bg-[#003467] text-white hover:bg-[#002850] font-bold shadow-sm">
                {step === 3 ? 'Enviar para Aprovação' : 'Próximo Passo'} <ArrowRight className="h-4 w-4" />
              </Button>
            </CardFooter>
          </Card>
        </div>

        {/* Sidebar Info (Budget & Helper) */}
        <div className="space-y-6">
           {/* Budget Card */}
           <Card className={`border-none shadow-md ${isOverBudget ? 'bg-red-50' : 'bg-[#003467] text-white'}`}>
              <CardHeader className="pb-2">
                 <CardTitle className="flex items-center gap-2 text-lg">
                    <Building className="h-5 w-5 opacity-80" /> Orçamento
                 </CardTitle>
                 <CardDescription className={isOverBudget ? 'text-red-600' : 'text-white/70'}>
                    CC-2026-TI (Tecnologia)
                 </CardDescription>
              </CardHeader>
              <CardContent>
                 <div className="space-y-4">
                    <div>
                       <div className="flex justify-between text-sm mb-1">
                          <span>Utilização</span>
                          <span className="font-bold">{budgetUtilization.toFixed(1)}%</span>
                       </div>
                       <Progress 
                          value={budgetUtilization} 
                          className="h-2 bg-white/20" 
                          indicatorClassName={isOverBudget ? 'bg-red-500' : isWarningBudget ? 'bg-amber-400' : 'bg-[#3DDE59]'} 
                        />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4 pt-2">
                       <div>
                          <p className={`text-xs ${isOverBudget ? 'text-red-500' : 'text-white/60'}`}>Disponível</p>
                          <p className="font-bold text-lg">R$ 15.000,00</p>
                       </div>
                       <div>
                          <p className={`text-xs ${isOverBudget ? 'text-red-500' : 'text-white/60'}`}>Impacto Atual</p>
                          <p className="font-bold text-lg text-[#3DDE59]">R$ 8.000,00</p>
                       </div>
                    </div>

                    {isOverBudget && (
                       <div className="flex items-center gap-2 text-red-600 text-xs bg-red-100 p-2 rounded">
                          <AlertCircle className="h-4 w-4" />
                          <span>Excede o orçamento disponível. Requer aprovação da diretoria.</span>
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

function StepIndicator({ step, currentStep, label }: { step: number, currentStep: number, label: string }) {
  const isActive = currentStep >= step;
  const isCompleted = currentStep > step;

  return (
    <div className="flex flex-col items-center gap-2">
      <div className={`
        w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all
        ${isCompleted ? 'bg-[#3DDE59] text-[#003467]' : isActive ? 'bg-[#003467] text-white ring-4 ring-[#003467]/10' : 'bg-gray-100 text-gray-400'}
      `}>
        {isCompleted ? <Check className="h-4 w-4" /> : step}
      </div>
      <span className={`text-xs font-medium ${isActive ? 'text-[#003467] font-bold' : 'text-muted-foreground'}`}>{label}</span>
    </div>
  );
}
