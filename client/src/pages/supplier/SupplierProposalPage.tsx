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
  AlertCircle,
  Package,
  Info,
  Paperclip,
  Trash2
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

// Mock data (would come from API based on ID)
const opportunityData = {
  id: "RFP-2026-891",
  title: "Renovação de Notebooks Alta Performance (Q1/2026)",
  buyer: "Ahlex Brasil Ltda.",
  currency: "BRL",
  items: [
    {
      id: 1,
      name: "Notebook Workstation i9 32GB RAM",
      qty: 50,
      unit: "Unidade",
      description: "Processador Intel Core i9, 32GB RAM, 1TB SSD NVMe, Placa de Vídeo Dedicada 8GB.",
    }
  ]
};

export default function SupplierProposalPage() {
  const [, setLocation] = useLocation();
  const [match, params] = useRoute("/supplier/opportunities/:id/proposal");
  
  // Form State
  const [items, setItems] = useState(opportunityData.items.map(item => ({
    ...item,
    unitPrice: "",
    leadTime: "",
    brandModel: "",
    obs: "",
    total: 0
  })));

  const [commercial, setCommercial] = useState({
    paymentTerms: "",
    validityDate: "",
    freightType: "cif", // cif = supplier pays (incluso), fob = buyer pays
    freightCost: "",
    remarks: ""
  });

  const [files, setFiles] = useState<File[]>([]);

  // Calculations
  const subtotal = items.reduce((acc, item) => acc + (Number(item.unitPrice) * item.qty || 0), 0);
  const total = subtotal + (commercial.freightType === 'fob' ? Number(commercial.freightCost || 0) : 0);

  const handleItemChange = (index: number, field: string, value: string) => {
    const newItems = [...items];
    newItems[index] = { ...newItems[index], [field]: value };
    setItems(newItems);
  };

  const handleCommercialChange = (field: string, value: string) => {
    setCommercial(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = () => {
    // Logic to submit
    console.log({ items, commercial, total });
    setLocation("/supplier/opportunities"); // Return to list after submit
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-24">
      
      {/* Header with Context */}
      <div className="space-y-4">
        <Button 
          variant="ghost" 
          className="pl-0 hover:bg-transparent hover:text-[#003467]"
          onClick={() => setLocation(`/supplier/opportunities/${params?.id}`)}
        >
          <ArrowLeft className="mr-2 h-4 w-4" /> Voltar aos Detalhes
        </Button>
        
        <div className="flex justify-between items-start border-b pb-6">
          <div>
             <h1 className="text-3xl font-heading font-bold text-[#003467]">Nova Proposta Comercial</h1>
             <p className="text-muted-foreground mt-1">
               Respondendo à oportunidade <span className="font-semibold text-[#003467]">{opportunityData.id} - {opportunityData.title}</span>
             </p>
          </div>
          <div className="text-right">
             <Badge variant="outline" className="text-sm py-1 px-3 border-[#003467] text-[#003467] bg-blue-50">
               Cliente: {opportunityData.buyer}
             </Badge>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Main Form Area */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* 1. Items Section (The Core) */}
          <section className="space-y-4">
            <div className="flex items-center gap-2 mb-2">
               <Package className="h-5 w-5 text-[#003467]" />
               <h2 className="text-xl font-bold text-[#003467]">Itens e Valores</h2>
            </div>
            
            {items.map((item, index) => (
              <Card key={item.id} className="overflow-hidden border-l-4 border-l-[#003467]">
                <CardHeader className="bg-gray-50/50 pb-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-lg font-bold text-[#003467]">{item.name}</CardTitle>
                      <CardDescription className="mt-1">{item.description}</CardDescription>
                    </div>
                    <Badge variant="secondary" className="bg-white border shadow-sm">
                      Qtd: {item.qty} {item.unit}
                    </Badge>
                  </div>
                </CardHeader>
                
                <CardContent className="p-6 grid gap-6">
                  {/* Primary Inputs */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="font-semibold text-[#003467]">Preço Unitário ({opportunityData.currency}) <span className="text-red-500">*</span></Label>
                      <div className="relative">
                        <DollarSign className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input 
                          type="number" 
                          placeholder="0,00" 
                          className="pl-9 font-bold text-lg"
                          value={item.unitPrice}
                          onChange={(e) => handleItemChange(index, 'unitPrice', e.target.value)}
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label className="font-semibold text-[#003467]">Marca / Modelo Ofertado</Label>
                      <Input 
                        placeholder="Ex: Dell Precision 3581" 
                        value={item.brandModel}
                        onChange={(e) => handleItemChange(index, 'brandModel', e.target.value)}
                      />
                    </div>
                  </div>

                  {/* Secondary Inputs */}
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
                           />
                        </div>
                     </div>
                     <div className="space-y-2">
                        <Label>Observações do Item</Label>
                        <Input 
                           placeholder="Diferenciais, garantia, etc." 
                           value={item.obs}
                           onChange={(e) => handleItemChange(index, 'obs', e.target.value)}
                        />
                     </div>
                  </div>
                </CardContent>
                <CardFooter className="bg-blue-50/30 flex justify-between items-center py-3 border-t">
                   <span className="text-sm text-muted-foreground font-medium">Subtotal do Item</span>
                   <span className="text-lg font-bold text-[#003467]">
                      {Number(Number(item.unitPrice) * item.qty).toLocaleString('pt-BR', { style: 'currency', currency: opportunityData.currency })}
                   </span>
                </CardFooter>
              </Card>
            ))}
          </section>

          {/* 2. Commercial Conditions */}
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
                        <Select onValueChange={(val) => handleCommercialChange('paymentTerms', val)}>
                           <SelectTrigger>
                              <SelectValue placeholder="Selecione..." />
                           </SelectTrigger>
                           <SelectContent>
                              <SelectItem value="30dd">30 Dias Direto</SelectItem>
                              <SelectItem value="3060dd">30/60 Dias</SelectItem>
                              <SelectItem value="306090dd">30/60/90 Dias</SelectItem>
                              <SelectItem value="avista">À Vista (Antecipado)</SelectItem>
                           </SelectContent>
                        </Select>
                     </div>

                     <div className="space-y-2">
                        <Label>Validade da Proposta <span className="text-red-500">*</span></Label>
                        <div className="relative">
                           <Calendar className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                           <Input 
                              type="date" 
                              className="pl-9"
                              value={commercial.validityDate}
                              onChange={(e) => handleCommercialChange('validityDate', e.target.value)}
                           />
                        </div>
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
                     />
                  </div>
               </CardContent>
            </Card>
          </section>

          {/* 3. Attachments */}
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
                  <Button variant="outline" className="border-blue-200 text-blue-700 hover:bg-blue-50">
                     Selecionar Arquivo
                  </Button>
               </CardContent>
            </Card>
          </section>

        </div>

        {/* Sidebar Summary (Sticky) */}
        <div className="lg:col-span-1">
           <div className="sticky top-6 space-y-6">
              
              <Card className="bg-[#003467] text-white border-none shadow-xl">
                 <CardHeader className="pb-4 border-b border-white/10">
                    <CardTitle className="text-lg">Resumo da Proposta</CardTitle>
                 </CardHeader>
                 <CardContent className="pt-6 space-y-4">
                    <div className="flex justify-between items-center text-white/80">
                       <span>Subtotal Itens</span>
                       <span>{subtotal.toLocaleString('pt-BR', { style: 'currency', currency: opportunityData.currency })}</span>
                    </div>
                    {commercial.freightType === 'fob' && Number(commercial.freightCost) > 0 && (
                       <div className="flex justify-between items-center text-white/80">
                          <span>Frete (FOB)</span>
                          <span>{Number(commercial.freightCost).toLocaleString('pt-BR', { style: 'currency', currency: opportunityData.currency })}</span>
                       </div>
                    )}
                    <div className="pt-4 border-t border-white/10 mt-2">
                       <div className="flex justify-between items-end">
                          <span className="font-bold text-lg">Total Geral</span>
                          <span className="font-bold text-2xl text-[#3DDE59]">
                             {total.toLocaleString('pt-BR', { style: 'currency', currency: opportunityData.currency })}
                          </span>
                       </div>
                    </div>
                 </CardContent>
                 <CardFooter className="flex-col gap-3 pt-2">
                    <Button 
                       className="w-full bg-[#3DDE59] text-[#003467] font-bold hover:bg-[#32c94d] h-12 text-base shadow-sm"
                       onClick={handleSubmit}
                    >
                       <Send className="mr-2 h-4 w-4" /> Enviar Proposta Oficial
                    </Button>
                    <Button variant="ghost" className="w-full text-white/70 hover:text-white hover:bg-white/10">
                       <Save className="mr-2 h-4 w-4" /> Salvar Rascunho
                    </Button>
                 </CardFooter>
              </Card>

              <Alert className="bg-amber-50 border-amber-200">
                 <Info className="h-4 w-4 text-amber-600" />
                 <AlertTitle className="text-amber-800 font-bold">Importante</AlertTitle>
                 <AlertDescription className="text-amber-700 text-xs mt-1">
                    Ao enviar esta proposta, você concorda com os Termos de Uso e Condições Gerais de Fornecimento da {opportunityData.buyer}.
                 </AlertDescription>
              </Alert>

           </div>
        </div>

      </div>
    </div>
  );
}
