import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { 
  ArrowLeft, 
  Clock, 
  MapPin, 
  Building, 
  FileText, 
  Download, 
  Package, 
  DollarSign, 
  CheckCircle2, 
  AlertTriangle,
  Send
} from "lucide-react";
import { useLocation } from "wouter";

export default function SupplierOpportunityDetailsPage() {
  const [, setLocation] = useLocation();

  // Mock data matching the "Renovação de Notebooks Alta Performance" example
  const opportunity = {
    id: "RFP-2026-891",
    title: "Renovação de Notebooks Alta Performance (Q1/2026)",
    buyer: "Ahlex Brasil Ltda.",
    status: "Aberta",
    deadline: "15/02/2026",
    daysLeft: 2,
    location: "São Paulo, SP",
    deliveryAddress: "Matriz - Av. Paulista, 1000 - SP",
    category: "Hardware",
    description: "Aquisição de 50 unidades de notebooks de alta performance para atender a expansão do time de engenharia, com garantia on-site de 36 meses.",
    tags: ["hardware", "urgente", "expansão", "q1"],
    currency: "BRL",
    rules: {
      blindSealed: true,
      partialBidding: true,
      alternativeOffers: true
    },
    items: [
      {
        id: 1,
        name: "Notebook Workstation i9 32GB RAM",
        qty: 50,
        unit: "Unidade",
        category: "Hardware",
        targetPrice: "R$ 12.000,00", // Usually hidden for suppliers in some models, but shown here as target
        hasAttachments: true
      }
    ],
    attachments: [
      { name: "RFP_Specs_v1.pdf", size: "2.4 MB" },
      { name: "Termo_Referencia.pdf", size: "1.1 MB" }
    ]
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-20">
      {/* Header */}
      <div className="flex flex-col gap-4">
        <Button 
          variant="ghost" 
          className="w-fit pl-0 hover:bg-transparent hover:text-[#003467]" 
          onClick={() => setLocation("/supplier/opportunities")}
        >
          <ArrowLeft className="mr-2 h-4 w-4" /> Voltar para Oportunidades
        </Button>
        
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b pb-6">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <Badge variant="outline" className="border-[#003467] text-[#003467] bg-blue-50/50">
                {opportunity.id}
              </Badge>
              <Badge className="bg-[#3DDE59] text-[#003467] hover:bg-[#32c94d]">
                {opportunity.status}
              </Badge>
            </div>
            <h1 className="text-3xl font-heading font-bold text-[#003467]">{opportunity.title}</h1>
            <div className="flex items-center gap-4 mt-2 text-muted-foreground">
              <span className="font-medium text-foreground flex items-center gap-2">
                <Building className="h-4 w-4" /> {opportunity.buyer}
              </span>
              <span className="flex items-center gap-2">
                <MapPin className="h-4 w-4" /> {opportunity.location}
              </span>
            </div>
          </div>

          <div className="flex flex-col items-end gap-2">
             <div className="text-right bg-amber-50 px-4 py-2 rounded-lg border border-amber-100">
                <p className="text-xs text-amber-800 uppercase font-bold mb-1">Prazo de Envio</p>
                <div className="flex items-center gap-2 text-amber-700 font-bold">
                   <Clock className="h-4 w-4" /> {opportunity.deadline}
                </div>
                <p className="text-xs text-amber-600 mt-1">Encerra em {opportunity.daysLeft} dias</p>
             </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Scope & Objective */}
          <Card>
            <CardHeader>
              <CardTitle className="text-[#003467] flex items-center gap-2">
                <FileText className="h-5 w-5" /> Escopo e Objetivo
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-gray-50 p-4 rounded-lg border">
                <p className="text-sm text-gray-700 leading-relaxed">
                  {opportunity.description}
                </p>
              </div>
              
              <div className="flex flex-wrap gap-2">
                {opportunity.tags.map(tag => (
                  <Badge key={tag} variant="secondary" className="bg-gray-100 text-gray-600">
                    #{tag}
                  </Badge>
                ))}
              </div>

              {opportunity.attachments.length > 0 && (
                <div className="pt-2">
                  <Label className="mb-2 block">Documentos da RFP</Label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {opportunity.attachments.map((file, idx) => (
                      <div key={idx} className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50 transition-colors cursor-pointer group">
                        <div className="flex items-center gap-3 overflow-hidden">
                          <div className="bg-red-50 p-2 rounded text-red-600">
                             <FileText className="h-4 w-4" />
                          </div>
                          <div className="truncate">
                             <p className="text-sm font-medium truncate">{file.name}</p>
                             <p className="text-xs text-muted-foreground">{file.size}</p>
                          </div>
                        </div>
                        <Download className="h-4 w-4 text-gray-400 group-hover:text-[#003467]" />
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Items */}
          <Card>
            <CardHeader>
              <CardTitle className="text-[#003467] flex items-center gap-2">
                <Package className="h-5 w-5" /> Itens Solicitados
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {opportunity.items.map((item) => (
                  <div key={item.id} className="border rounded-lg p-4 space-y-4">
                    <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                           <Badge variant="outline" className="text-xs">{item.category}</Badge>
                        </div>
                        <h3 className="font-bold text-lg text-[#003467]">{item.name}</h3>
                      </div>
                      <div className="flex items-center gap-8 bg-gray-50 px-4 py-2 rounded-lg">
                        <div className="text-center">
                          <p className="text-xs text-muted-foreground uppercase font-bold">Qtd</p>
                          <p className="font-bold text-lg">{item.qty}</p>
                        </div>
                        <div className="text-center">
                          <p className="text-xs text-muted-foreground uppercase font-bold">Unid</p>
                          <p className="font-medium">{item.unit}</p>
                        </div>
                      </div>
                    </div>

                    {item.hasAttachments && (
                       <div className="border-t pt-3 flex items-center gap-2">
                          <Button variant="link" className="h-auto p-0 text-blue-600 text-xs font-bold gap-1">
                             <Download className="h-3 w-3" /> Baixar Especificação Técnica do Item
                          </Button>
                       </div>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

        </div>

        {/* Sidebar Info */}
        <div className="space-y-6">
           <Card className="bg-[#003467] text-white border-none shadow-lg">
              <CardHeader>
                 <CardTitle className="text-lg">Sua Proposta</CardTitle>
                 <CardDescription className="text-white/70">
                    Você foi convidado para participar desta concorrência.
                 </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                 <Button 
                    onClick={() => setLocation(`/supplier/opportunities/${opportunity.id}/proposal`)}
                    className="w-full bg-[#3DDE59] text-[#003467] font-bold hover:bg-[#32c94d] h-12 text-base shadow-sm"
                 >
                    <Send className="mr-2 h-4 w-4" /> Iniciar Proposta
                 </Button>
                 <Button variant="outline" className="w-full bg-transparent text-white border-white/20 hover:bg-white/10 hover:text-white">
                    Declinar Convite
                 </Button>
              </CardContent>
           </Card>

           <Card>
              <CardHeader className="pb-3">
                 <CardTitle className="text-base text-[#003467]">Regras de Negócio</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 text-sm">
                 <div className="flex justify-between items-center py-2 border-b">
                    <span className="text-muted-foreground">Moeda</span>
                    <span className="font-bold">{opportunity.currency}</span>
                 </div>
                 
                 <div className="flex justify-between items-center py-2 border-b">
                    <span className="text-muted-foreground">Local de Entrega</span>
                    <span className="font-medium text-right max-w-[150px] truncate" title={opportunity.deliveryAddress}>{opportunity.deliveryAddress}</span>
                 </div>

                 <div className="space-y-3 pt-2">
                    <div className="flex items-center gap-2">
                       {opportunity.rules.blindSealed ? (
                          <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                       ) : (
                          <AlertTriangle className="h-4 w-4 text-amber-500" />
                       )}
                       <span>Blind Sealed Bid</span>
                    </div>
                    <div className="flex items-center gap-2">
                       {opportunity.rules.partialBidding ? (
                          <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                       ) : (
                          <AlertTriangle className="h-4 w-4 text-amber-500" />
                       )}
                       <span>Aceita Cotação Parcial</span>
                    </div>
                    <div className="flex items-center gap-2">
                       {opportunity.rules.alternativeOffers ? (
                          <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                       ) : (
                          <AlertTriangle className="h-4 w-4 text-amber-500" />
                       )}
                       <span>Aceita Ofertas Alternativas</span>
                    </div>
                 </div>
              </CardContent>
           </Card>

           <Card className="bg-amber-50 border-amber-100">
              <CardHeader className="pb-2">
                 <CardTitle className="text-sm font-bold text-amber-900 flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4" /> Considerações Fiscais
                 </CardTitle>
              </CardHeader>
              <CardContent>
                 <p className="text-xs text-amber-800">
                    Atenção para isenção de ICMS aplicável para este centro de custo. Favor destacar na proposta.
                 </p>
              </CardContent>
           </Card>
        </div>

      </div>
    </div>
  );
}
