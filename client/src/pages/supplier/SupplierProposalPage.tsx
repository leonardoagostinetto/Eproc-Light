import { useState, useEffect } from "react";
import { useLocation, useRoute } from "wouter";
import { 
  ArrowLeft, 
  Calendar, 
  DollarSign, 
  Truck, 
  FileText, 
  Save, 
  Send, 
  Package,
  Info,
  Paperclip,
  Loader2,
  AlertCircle
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";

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
  buyerName: string;
  items: RequestItem[];
}

interface ItemForm {
  requestItemId: number;
  name: string;
  description: string | null;
  qty: number;
  unit: string;
  unitPrice: string;
  leadTime: string;
  brandModel: string;
  notes: string;
}

interface FormErrors {
  items: Record<number, string>;
  paymentTerms?: string;
  validUntil?: string;
  general?: string;
}

export default function SupplierProposalPage() {
  const [, setLocation] = useLocation();
  const [, params] = useRoute("/supplier/opportunities/:id/proposal");
  const { toast } = useToast();
  
  const [opportunity, setOpportunity] = useState<Opportunity | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [items, setItems] = useState<ItemForm[]>([]);
  const [commercial, setCommercial] = useState({
    paymentTerms: "",
    validUntil: "",
    freightType: "cif",
    freightCost: "",
    remarks: ""
  });
  const [formErrors, setFormErrors] = useState<FormErrors>({ items: {} });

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
        setError("Oportunidade não encontrada ou não disponível.");
        return;
      }
      const data = await response.json();
      setOpportunity(data);
      setItems(data.items.map((item: RequestItem) => ({
        requestItemId: item.id,
        name: item.name,
        description: item.description,
        qty: item.quantity,
        unit: item.unit,
        unitPrice: "",
        leadTime: "",
        brandModel: "",
        notes: "",
      })));
    } catch (err) {
      console.error("Error fetching opportunity:", err);
      setError("Erro ao carregar oportunidade.");
    } finally {
      setLoading(false);
    }
  };

  const subtotal = items.reduce((acc, item) => acc + (Number(item.unitPrice) * item.qty || 0), 0);
  const total = subtotal + (commercial.freightType === 'fob' ? Number(commercial.freightCost || 0) : 0);

  const handleItemChange = (index: number, field: string, value: string) => {
    const newItems = [...items];
    newItems[index] = { ...newItems[index], [field]: value };
    setItems(newItems);
    if (formErrors.items[index]) {
      const newErrors = { ...formErrors };
      delete newErrors.items[index];
      setFormErrors(newErrors);
    }
  };

  const handleCommercialChange = (field: string, value: string) => {
    setCommercial(prev => ({ ...prev, [field]: value }));
    if (field === 'paymentTerms' && formErrors.paymentTerms) {
      setFormErrors(prev => ({ ...prev, paymentTerms: undefined }));
    }
    if (field === 'validUntil' && formErrors.validUntil) {
      setFormErrors(prev => ({ ...prev, validUntil: undefined }));
    }
  };

  const validate = (): boolean => {
    const errors: FormErrors = { items: {} };
    let valid = true;

    items.forEach((item, index) => {
      if (!item.unitPrice || Number(item.unitPrice) <= 0) {
        errors.items[index] = "Preço unitário é obrigatório e deve ser maior que zero";
        valid = false;
      }
    });

    if (!commercial.paymentTerms) {
      errors.paymentTerms = "Condição de pagamento é obrigatória";
      valid = false;
    }

    if (!commercial.validUntil) {
      errors.validUntil = "Validade da proposta é obrigatória";
      valid = false;
    }

    setFormErrors(errors);
    return valid;
  };

  const handleSubmit = async () => {
    if (!validate()) {
      toast({
        title: "Formulário incompleto",
        description: "Preencha todos os campos obrigatórios antes de enviar.",
        variant: "destructive",
      });
      return;
    }

    if (!opportunity) return;
    setSubmitting(true);

    try {
      const payload = {
        requestId: opportunity.id,
        items: items.map(item => ({
          requestItemId: item.requestItemId,
          unitPrice: Number(item.unitPrice),
          quantity: item.qty,
          brandModel: item.brandModel || undefined,
          leadTime: item.leadTime || undefined,
          notes: item.notes || undefined,
        })),
        paymentTerms: commercial.paymentTerms,
        validUntil: commercial.validUntil,
        freightType: commercial.freightType,
        freightCost: commercial.freightCost ? Number(commercial.freightCost) : undefined,
        remarks: commercial.remarks || undefined,
      };

      const response = await fetch("/api/supplier/proposals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const data = await response.json();
        toast({
          title: "Erro ao enviar proposta",
          description: data.error || "Erro inesperado. Tente novamente.",
          variant: "destructive",
        });
        return;
      }

      toast({
        title: "Proposta enviada com sucesso!",
        description: "Sua proposta foi registrada e será analisada pelo comprador.",
      });
      setLocation("/supplier/my-proposals");
    } catch (err) {
      console.error("Error submitting proposal:", err);
      toast({
        title: "Erro de conexão",
        description: "Não foi possível enviar a proposta. Tente novamente.",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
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
            <AlertCircle className="h-12 w-12 text-amber-500 mb-4" />
            <h3 className="text-lg font-semibold text-[#003467]">
              {error || "Oportunidade não encontrada"}
            </h3>
            <Button
              onClick={() => setLocation("/supplier/opportunities")}
              className="bg-[#003467] hover:bg-[#002850] mt-4"
            >
              Voltar para Oportunidades
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-24" data-testid="proposal-form-page">
      <div className="space-y-4">
        <Button 
          variant="ghost" 
          className="pl-0 hover:bg-transparent hover:text-[#003467]"
          onClick={() => setLocation(`/supplier/opportunities/${params?.id}`)}
          data-testid="back-to-details-btn"
        >
          <ArrowLeft className="mr-2 h-4 w-4" /> Voltar aos Detalhes
        </Button>
        
        <div className="flex justify-between items-start border-b pb-6">
          <div>
             <h1 className="text-3xl font-heading font-bold text-[#003467]" data-testid="proposal-form-title">Nova Proposta Comercial</h1>
             <p className="text-muted-foreground mt-1">
               Respondendo à oportunidade <span className="font-semibold text-[#003467]">{opportunity.code} - {opportunity.title}</span>
             </p>
          </div>
          <div className="text-right">
             <Badge variant="outline" className="text-sm py-1 px-3 border-[#003467] text-[#003467] bg-blue-50">
               Cliente: {opportunity.buyerName}
             </Badge>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <section className="space-y-4">
            <div className="flex items-center gap-2 mb-2">
               <Package className="h-5 w-5 text-[#003467]" />
               <h2 className="text-xl font-bold text-[#003467]">Itens e Valores</h2>
            </div>
            
            {items.map((item, index) => (
              <Card key={item.requestItemId} className={`overflow-hidden border-l-4 ${formErrors.items[index] ? 'border-l-red-500' : 'border-l-[#003467]'}`}>
                <CardHeader className="bg-gray-50/50 pb-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-lg font-bold text-[#003467]">{item.name}</CardTitle>
                      {item.description && <CardDescription className="mt-1">{item.description}</CardDescription>}
                    </div>
                    <Badge variant="secondary" className="bg-white border shadow-sm">
                      Qtd: {item.qty} {item.unit}
                    </Badge>
                  </div>
                </CardHeader>
                
                <CardContent className="p-6 grid gap-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="font-semibold text-[#003467]">Preço Unitário ({opportunity.currency}) <span className="text-red-500">*</span></Label>
                      <div className="relative">
                        <DollarSign className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input 
                          type="number" 
                          placeholder="0,00" 
                          className={`pl-9 font-bold text-lg ${formErrors.items[index] ? 'border-red-500' : ''}`}
                          value={item.unitPrice}
                          onChange={(e) => handleItemChange(index, 'unitPrice', e.target.value)}
                          data-testid={`item-unit-price-${index}`}
                        />
                      </div>
                      {formErrors.items[index] && (
                        <p className="text-sm text-red-500" data-testid={`item-error-${index}`}>{formErrors.items[index]}</p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <Label className="font-semibold text-[#003467]">Marca / Modelo Ofertado</Label>
                      <Input 
                        placeholder="Ex: Dell Precision 3581" 
                        value={item.brandModel}
                        onChange={(e) => handleItemChange(index, 'brandModel', e.target.value)}
                        data-testid={`item-brand-${index}`}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                     <div className="space-y-2">
                        <Label>Prazo de Entrega (dias corridos)</Label>
                        <div className="relative">
                           <Truck className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                           <Input 
                              type="number" 
                              className="pl-9" 
                              placeholder="Ex: 15"
                              value={item.leadTime}
                              onChange={(e) => handleItemChange(index, 'leadTime', e.target.value)}
                              data-testid={`item-lead-time-${index}`}
                           />
                        </div>
                     </div>
                     <div className="space-y-2">
                        <Label>Observações do Item</Label>
                        <Input 
                           placeholder="Diferenciais, garantia, etc." 
                           value={item.notes}
                           onChange={(e) => handleItemChange(index, 'notes', e.target.value)}
                           data-testid={`item-notes-${index}`}
                        />
                     </div>
                  </div>
                </CardContent>
                <CardFooter className="bg-blue-50/30 flex justify-between items-center py-3 border-t">
                   <span className="text-sm text-muted-foreground font-medium">Subtotal do Item</span>
                   <span className="text-lg font-bold text-[#003467]" data-testid={`item-subtotal-${index}`}>
                      {Number(Number(item.unitPrice) * item.qty).toLocaleString('pt-BR', { style: 'currency', currency: opportunity.currency })}
                   </span>
                </CardFooter>
              </Card>
            ))}
          </section>

          <section className="space-y-4">
             <div className="flex items-center gap-2 mb-2">
               <FileText className="h-5 w-5 text-[#003467]" />
               <h2 className="text-xl font-bold text-[#003467]">Condições Comerciais</h2>
            </div>
            
            <Card>
               <CardContent className="p-6 grid gap-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                     <div className="space-y-2">
                        <Label>Condição de Pagamento <span className="text-red-500">*</span></Label>
                        <Select value={commercial.paymentTerms} onValueChange={(val) => handleCommercialChange('paymentTerms', val)}>
                           <SelectTrigger className={formErrors.paymentTerms ? 'border-red-500' : ''} data-testid="payment-terms-select">
                              <SelectValue placeholder="Selecione..." />
                           </SelectTrigger>
                           <SelectContent>
                              <SelectItem value="30dd">30 Dias Direto</SelectItem>
                              <SelectItem value="3060dd">30/60 Dias</SelectItem>
                              <SelectItem value="306090dd">30/60/90 Dias</SelectItem>
                              <SelectItem value="avista">À Vista (Antecipado)</SelectItem>
                           </SelectContent>
                        </Select>
                        {formErrors.paymentTerms && (
                          <p className="text-sm text-red-500" data-testid="payment-terms-error">{formErrors.paymentTerms}</p>
                        )}
                     </div>

                     <div className="space-y-2">
                        <Label>Validade da Proposta <span className="text-red-500">*</span></Label>
                        <div className="relative">
                           <Calendar className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                           <Input 
                              type="date" 
                              className={`pl-9 ${formErrors.validUntil ? 'border-red-500' : ''}`}
                              value={commercial.validUntil}
                              onChange={(e) => handleCommercialChange('validUntil', e.target.value)}
                              data-testid="validity-date-input"
                           />
                        </div>
                        {formErrors.validUntil && (
                          <p className="text-sm text-red-500" data-testid="validity-error">{formErrors.validUntil}</p>
                        )}
                     </div>
                  </div>

                  <Separator />

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
                     <div className="space-y-3">
                        <Label>Modalidade de Frete</Label>
                        <div className="flex items-center gap-4 border p-3 rounded-lg bg-gray-50">
                           <div className="flex items-center gap-2">
                              <Switch 
                                 checked={commercial.freightType === 'cif'}
                                 onCheckedChange={(c) => handleCommercialChange('freightType', c ? 'cif' : 'fob')}
                                 data-testid="freight-type-switch"
                              />
                              <Label className="cursor-pointer font-medium">
                                 {commercial.freightType === 'cif' ? 'CIF (Frete Incluso)' : 'FOB (Frete por conta do Cliente)'}
                              </Label>
                           </div>
                        </div>
                     </div>
                     
                     {commercial.freightType === 'fob' && (
                        <div className="space-y-2 animate-in fade-in slide-in-from-top-2">
                           <Label>Custo Estimado do Frete (Opcional)</Label>
                           <div className="relative">
                              <DollarSign className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                              <Input 
                                 type="number" 
                                 placeholder="0,00" 
                                 className="pl-9"
                                 value={commercial.freightCost}
                                 onChange={(e) => handleCommercialChange('freightCost', e.target.value)}
                                 data-testid="freight-cost-input"
                              />
                           </div>
                        </div>
                     )}
                  </div>

                  <div className="space-y-2">
                     <Label>Observações Gerais / Considerações Fiscais</Label>
                     <Textarea 
                        placeholder="Ex: Impostos inclusos (ICMS 18%), Entrega em horário comercial, etc."
                        className="h-24"
                        value={commercial.remarks}
                        onChange={(e) => handleCommercialChange('remarks', e.target.value)}
                        data-testid="remarks-textarea"
                     />
                  </div>
               </CardContent>
            </Card>
          </section>

          <section className="space-y-4">
             <div className="flex items-center gap-2 mb-2">
               <Paperclip className="h-5 w-5 text-[#003467]" />
               <h2 className="text-xl font-bold text-[#003467]">Anexos da Proposta</h2>
            </div>
            
            <Card className="border-dashed border-2">
               <CardContent className="p-8 flex flex-col items-center justify-center text-center">
                  <div className="h-12 w-12 bg-blue-50 rounded-full flex items-center justify-center text-blue-600 mb-3">
                     <FileText className="h-6 w-6" />
                  </div>
                  <h3 className="font-medium text-[#003467]">Upload de Proposta Formal</h3>
                  <p className="text-sm text-muted-foreground mt-1 mb-4">Anexe PDF, Excel ou Imagens (Max 10MB)</p>
                  <Button variant="outline" className="border-blue-200 text-blue-700 hover:bg-blue-50" data-testid="upload-btn">
                     Selecionar Arquivo
                  </Button>
               </CardContent>
            </Card>
          </section>
        </div>

        <div className="lg:col-span-1">
           <div className="sticky top-6 space-y-6">
              <Card className="bg-[#003467] text-white border-none shadow-xl">
                 <CardHeader className="pb-4 border-b border-white/10">
                    <CardTitle className="text-lg">Resumo da Proposta</CardTitle>
                 </CardHeader>
                 <CardContent className="pt-6 space-y-4">
                    <div className="flex justify-between items-center text-white/80">
                       <span>Subtotal Itens</span>
                       <span data-testid="subtotal-value">{subtotal.toLocaleString('pt-BR', { style: 'currency', currency: opportunity.currency })}</span>
                    </div>
                    {commercial.freightType === 'fob' && Number(commercial.freightCost) > 0 && (
                       <div className="flex justify-between items-center text-white/80">
                          <span>Frete (FOB)</span>
                          <span>{Number(commercial.freightCost).toLocaleString('pt-BR', { style: 'currency', currency: opportunity.currency })}</span>
                       </div>
                    )}
                    <div className="pt-4 border-t border-white/10 mt-2">
                       <div className="flex justify-between items-end">
                          <span className="font-bold text-lg">Total Geral</span>
                          <span className="font-bold text-2xl text-[#3DDE59]" data-testid="total-value">
                             {total.toLocaleString('pt-BR', { style: 'currency', currency: opportunity.currency })}
                          </span>
                       </div>
                    </div>
                 </CardContent>
                 <CardFooter className="flex-col gap-3 pt-2">
                    <Button 
                       className="w-full bg-[#3DDE59] text-[#003467] font-bold hover:bg-[#32c94d] h-12 text-base shadow-sm"
                       onClick={handleSubmit}
                       disabled={submitting}
                       data-testid="submit-proposal-btn"
                    >
                       {submitting ? (
                         <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Enviando...</>
                       ) : (
                         <><Send className="mr-2 h-4 w-4" /> Enviar Proposta Oficial</>
                       )}
                    </Button>
                    <Button variant="ghost" className="w-full text-white/70 hover:text-white hover:bg-white/10" data-testid="save-draft-btn">
                       <Save className="mr-2 h-4 w-4" /> Salvar Rascunho
                    </Button>
                 </CardFooter>
              </Card>

              <Alert className="bg-amber-50 border-amber-200">
                 <Info className="h-4 w-4 text-amber-600" />
                 <AlertTitle className="text-amber-800 font-bold">Importante</AlertTitle>
                 <AlertDescription className="text-amber-700 text-xs mt-1">
                    Ao enviar esta proposta, você concorda com os Termos de Uso e Condições Gerais de Fornecimento.
                 </AlertDescription>
              </Alert>
           </div>
        </div>
      </div>
    </div>
  );
}
