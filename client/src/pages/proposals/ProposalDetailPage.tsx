import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { 
  ArrowLeft, 
  Download, 
  MessageSquare, 
  CheckCircle, 
  XCircle, 
  FileText,
  Clock,
  DollarSign,
  Truck,
  Calendar,
  AlertCircle,
  Package
} from "lucide-react";
import { Link, useRoute } from "wouter";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";

export default function ProposalDetailPage() {
  const [, params] = useRoute("/proposals/:id");
  const id = params?.id || "PROP-001";

  // Mock data reflecting the sophisticated fields from SupplierProposalPage
  const proposalData = {
    supplier: "TechCorp Inc.",
    reference: "RFP-2026-002",
    title: "Migração Nuvem Corporativa",
    status: "Recebida",
    currency: "BRL",
    validity: "2026-02-15",
    paymentTerms: "30/60 Dias",
    freightType: "CIF (Incluso)",
    freightCost: 0,
    remarks: "Valores já incluem impostos (ICMS 18%). Instalação remota inclusa.",
    items: [
      { 
        name: "Instâncias Cloud (c5.xlarge)", 
        desc: "Instâncias reservadas 3 anos, região US-East", 
        qty: 50, 
        unit: "Unidade",
        price: 1200.00,
        brandModel: "AWS EC2 Reserved",
        leadTime: "Imediato",
        total: 60000.00 
      },
      { 
        name: "Serviços de Migração", 
        desc: "Serviços profissionais, 400 horas", 
        qty: 1, 
        unit: "Serviço",
        price: 45000.00,
        brandModel: "TechCorp Services",
        leadTime: "5 dias úteis",
        total: 45000.00 
      },
      { 
        name: "Plano de Suporte (Premium)", 
        desc: "Cobertura 24/7, resposta em 15min", 
        qty: 12, 
        unit: "Mês",
        price: 833.33,
        brandModel: "SLA Gold",
        leadTime: "N/A",
        total: 10000.00 
      }
    ]
  };

  const subtotal = proposalData.items.reduce((acc, item) => acc + item.total, 0);
  const total = subtotal + proposalData.freightCost;

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-20">
      <div className="flex items-center gap-2 text-muted-foreground text-sm">
        <Link href="/proposals" className="hover:text-foreground transition-colors flex items-center gap-1">
          <ArrowLeft className="h-4 w-4" /> Voltar para Propostas
        </Link>
        <span>/</span>
        <span className="text-foreground font-medium">{id}</span>
      </div>

      <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-3xl font-heading font-bold text-foreground">Proposta {proposalData.supplier}</h1>
            <Badge className="bg-blue-100 text-blue-700 border-blue-200 hover:bg-blue-200">{proposalData.status}</Badge>
          </div>
          <p className="text-muted-foreground">Referência: <span className="font-mono text-foreground">{proposalData.reference}</span> • {proposalData.title}</p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" className="gap-2">
            <MessageSquare className="h-4 w-4" /> Negociar
          </Button>
          <Button className="gap-2 bg-emerald-600 hover:bg-emerald-700 text-white">
            <CheckCircle className="h-4 w-4" /> Adjudicar Proposta
          </Button>
          <Button variant="ghost" size="icon" className="text-destructive hover:bg-destructive/10">
            <XCircle className="h-5 w-5" />
          </Button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card className="md:col-span-2 shadow-md border-none">
          <CardHeader>
            <CardTitle>Detalhes da Oferta</CardTitle>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="items">
              <TabsList className="grid w-full grid-cols-3 mb-6 bg-muted/50">
                <TabsTrigger value="items">Itens & Valores</TabsTrigger>
                <TabsTrigger value="commercial">Condições Comerciais</TabsTrigger>
                <TabsTrigger value="docs">Anexos</TabsTrigger>
              </TabsList>
              
              <TabsContent value="items" className="space-y-6">
                <div className="rounded-md border">
                  <Table>
                    <TableHeader className="bg-muted/30">
                      <TableRow>
                        <TableHead>Item / Descrição</TableHead>
                        <TableHead>Marca / Modelo</TableHead>
                        <TableHead className="text-center">Prazo</TableHead>
                        <TableHead className="text-right">Qtd</TableHead>
                        <TableHead className="text-right">Unitário</TableHead>
                        <TableHead className="text-right">Total</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {proposalData.items.map((item, i) => (
                        <TableRow key={i}>
                          <TableCell>
                            <div className="font-bold text-[#003467]">{item.name}</div>
                            <div className="text-xs text-muted-foreground">{item.desc}</div>
                          </TableCell>
                          <TableCell className="text-sm">{item.brandModel}</TableCell>
                          <TableCell className="text-center text-sm">
                             {item.leadTime !== 'N/A' && <Badge variant="outline" className="font-normal">{item.leadTime}</Badge>}
                          </TableCell>
                          <TableCell className="text-right text-sm">{item.qty} {item.unit}</TableCell>
                          <TableCell className="text-right text-sm">
                            {item.price.toLocaleString('pt-BR', { style: 'currency', currency: proposalData.currency })}
                          </TableCell>
                          <TableCell className="text-right font-bold text-[#003467]">
                            {item.total.toLocaleString('pt-BR', { style: 'currency', currency: proposalData.currency })}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
                
                <div className="bg-muted/20 p-6 rounded-lg border border-dashed border-gray-300">
                  <div className="flex flex-col items-end space-y-3">
                    <div className="flex justify-between w-full md:w-80 text-sm">
                      <span className="text-muted-foreground">Subtotal Itens:</span>
                      <span className="font-medium">{subtotal.toLocaleString('pt-BR', { style: 'currency', currency: proposalData.currency })}</span>
                    </div>
                    
                    {proposalData.freightCost > 0 && (
                      <div className="flex justify-between w-full md:w-80 text-sm">
                        <span className="text-muted-foreground">Frete ({proposalData.freightType}):</span>
                        <span className="font-medium">{proposalData.freightCost.toLocaleString('pt-BR', { style: 'currency', currency: proposalData.currency })}</span>
                      </div>
                    )}

                    <div className="w-full md:w-80 border-t border-gray-300 my-2"></div>
                    
                    <div className="flex justify-between w-full md:w-80 text-xl font-bold">
                      <span className="text-[#003467]">Valor Total:</span>
                      <span className="text-[#3DDE59] bg-[#003467] px-3 py-1 rounded">
                        {total.toLocaleString('pt-BR', { style: 'currency', currency: proposalData.currency })}
                      </span>
                    </div>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="commercial" className="space-y-6 animate-in fade-in-50">
                <div className="grid grid-cols-2 gap-6">
                   <div className="p-4 bg-blue-50/50 rounded-lg border border-blue-100">
                      <div className="flex items-center gap-2 mb-2 text-blue-800 font-bold">
                         <DollarSign className="h-4 w-4" /> Condição de Pagamento
                      </div>
                      <div className="text-lg font-medium text-foreground">{proposalData.paymentTerms}</div>
                   </div>

                   <div className="p-4 bg-amber-50/50 rounded-lg border border-amber-100">
                      <div className="flex items-center gap-2 mb-2 text-amber-800 font-bold">
                         <Calendar className="h-4 w-4" /> Validade da Proposta
                      </div>
                      <div className="text-lg font-medium text-foreground">Até {new Date(proposalData.validity).toLocaleDateString()}</div>
                   </div>

                   <div className="p-4 bg-slate-50/50 rounded-lg border border-slate-100">
                      <div className="flex items-center gap-2 mb-2 text-slate-800 font-bold">
                         <Truck className="h-4 w-4" /> Modalidade de Frete
                      </div>
                      <div className="text-lg font-medium text-foreground">{proposalData.freightType}</div>
                   </div>

                   <div className="p-4 bg-slate-50/50 rounded-lg border border-slate-100">
                      <div className="flex items-center gap-2 mb-2 text-slate-800 font-bold">
                         <Clock className="h-4 w-4" /> Prazo de Entrega (Geral)
                      </div>
                      <div className="text-lg font-medium text-foreground">Conforme itens</div>
                   </div>
                </div>

                <div className="space-y-2">
                   <h4 className="font-bold text-sm text-muted-foreground uppercase flex items-center gap-2">
                     <AlertCircle className="h-4 w-4" /> Observações e Notas Fiscais
                   </h4>
                   <div className="p-4 bg-muted/30 rounded-lg border text-sm italic text-muted-foreground">
                      "{proposalData.remarks}"
                   </div>
                </div>
              </TabsContent>

              <TabsContent value="docs" className="space-y-4">
                 <div className="grid gap-4">
                   <div className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors bg-white shadow-sm">
                      <div className="flex items-center gap-4">
                        <div className="p-3 bg-red-50 text-red-600 rounded-lg">
                          <FileText className="h-6 w-6" />
                        </div>
                        <div>
                          <div className="font-bold text-foreground">Proposta_Tecnica_v1.pdf</div>
                          <div className="text-xs text-muted-foreground">2.4 MB • Enviado em 16 Jan, 2026</div>
                        </div>
                      </div>
                      <Button variant="outline" size="sm" className="gap-2">
                        <Download className="h-4 w-4" /> Baixar
                      </Button>
                   </div>
                   
                   <div className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors bg-white shadow-sm">
                      <div className="flex items-center gap-4">
                        <div className="p-3 bg-blue-50 text-blue-600 rounded-lg">
                          <FileText className="h-6 w-6" />
                        </div>
                        <div>
                          <div className="font-bold text-foreground">Datasheet_Dell_Precision.pdf</div>
                          <div className="text-xs text-muted-foreground">1.1 MB • Enviado em 16 Jan, 2026</div>
                        </div>
                      </div>
                      <Button variant="outline" size="sm" className="gap-2">
                        <Download className="h-4 w-4" /> Baixar
                      </Button>
                   </div>
                 </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card className="shadow-md border-none">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Package className="h-4 w-4 text-[#003467]" /> Perfil do Fornecedor
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-3 mb-4">
                <div className="h-12 w-12 rounded-lg bg-[#003467] flex items-center justify-center font-bold text-white text-xl">T</div>
                <div>
                  <div className="font-bold text-lg leading-tight">TechCorp Inc.</div>
                  <div className="text-xs text-muted-foreground">San Francisco, CA</div>
                </div>
              </div>
              <Separator className="my-3" />
              <div className="space-y-3 text-sm">
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Avaliação Global</span>
                  <div className="flex items-center gap-1 font-bold bg-amber-50 px-2 py-0.5 rounded text-amber-700 border border-amber-200">
                    4.8 <span className="text-amber-500">★</span>
                  </div>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Compliance</span>
                  <span className="text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 flex items-center gap-1 text-xs font-bold">
                    <CheckCircle className="h-3 w-3" /> Verificado
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Projetos Entregues</span>
                  <span className="font-medium">12 (Últimos 12 meses)</span>
                </div>
              </div>
              <Button variant="outline" className="w-full mt-6 text-xs border-[#003467] text-[#003467] hover:bg-[#003467]/5">
                Ver Perfil Completo
              </Button>
            </CardContent>
          </Card>

          <Card className="shadow-sm">
            <CardHeader>
              <CardTitle className="text-base">Linha do Tempo</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6 relative border-l-2 border-muted ml-2 pl-6 pb-2">
                <div className="relative">
                  <div className="absolute -left-[31px] top-0 h-4 w-4 rounded-full border-4 border-white ring-2 ring-emerald-500 bg-emerald-500" />
                  <div className="text-sm font-bold text-foreground">Proposta Recebida</div>
                  <div className="text-xs text-muted-foreground">16 Jan, 10:30</div>
                </div>
                <div className="relative">
                  <div className="absolute -left-[31px] top-0 h-4 w-4 rounded-full border-4 border-white ring-2 ring-blue-500 bg-blue-500" />
                  <div className="text-sm font-medium text-foreground">RFP Enviada</div>
                  <div className="text-xs text-muted-foreground">10 Jan, 09:00</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}