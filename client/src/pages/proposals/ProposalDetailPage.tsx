import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
  DollarSign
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

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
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
            <h1 className="text-3xl font-heading font-bold text-foreground">Proposta TechCorp Inc.</h1>
            <Badge className="bg-blue-100 text-blue-700 border-blue-200 hover:bg-blue-200">Recebida</Badge>
          </div>
          <p className="text-muted-foreground">Referência: <span className="font-mono text-foreground">RFP-2026-002</span> • Migração Nuvem Corporativa</p>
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
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Detalhes da Proposta</CardTitle>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="items">
              <TabsList className="grid w-full grid-cols-3 mb-6">
                <TabsTrigger value="items">Itens & Preços</TabsTrigger>
                <TabsTrigger value="docs">Documentos</TabsTrigger>
                <TabsTrigger value="terms">Termos & Condições</TabsTrigger>
              </TabsList>
              
              <TabsContent value="items" className="space-y-6">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Item</TableHead>
                      <TableHead className="text-right">Qtd</TableHead>
                      <TableHead className="text-right">Preço Unit.</TableHead>
                      <TableHead className="text-right">Total</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <TableRow>
                      <TableCell>
                        <div className="font-medium">Instâncias Cloud (c5.xlarge)</div>
                        <div className="text-xs text-muted-foreground">Instâncias reservadas 3 anos, região US-East</div>
                      </TableCell>
                      <TableCell className="text-right">50</TableCell>
                      <TableCell className="text-right">R$ 1.200,00</TableCell>
                      <TableCell className="text-right font-medium">R$ 60.000,00</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>
                        <div className="font-medium">Serviços de Migração</div>
                        <div className="text-xs text-muted-foreground">Serviços profissionais, 400 horas</div>
                      </TableCell>
                      <TableCell className="text-right">1</TableCell>
                      <TableCell className="text-right">R$ 45.000,00</TableCell>
                      <TableCell className="text-right font-medium">R$ 45.000,00</TableCell>
                    </TableRow>
                     <TableRow>
                      <TableCell>
                        <div className="font-medium">Plano de Suporte (Premium)</div>
                        <div className="text-xs text-muted-foreground">Cobertura 24/7, resposta em 15min</div>
                      </TableCell>
                      <TableCell className="text-right">12</TableCell>
                      <TableCell className="text-right">R$ 833,33</TableCell>
                      <TableCell className="text-right font-medium">R$ 10.000,00</TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
                
                <div className="flex flex-col items-end space-y-2 pt-4 border-t">
                  <div className="flex justify-between w-64 text-sm">
                    <span className="text-muted-foreground">Subtotal:</span>
                    <span>R$ 115.000,00</span>
                  </div>
                  <div className="flex justify-between w-64 text-sm">
                    <span className="text-muted-foreground">Impostos (0%):</span>
                    <span>R$ 0,00</span>
                  </div>
                  <div className="flex justify-between w-64 text-lg font-bold">
                    <span>Total:</span>
                    <span className="text-primary">R$ 115.000,00</span>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="docs" className="space-y-4">
                 <div className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-blue-50 text-blue-600 rounded">
                        <FileText className="h-6 w-6" />
                      </div>
                      <div>
                        <div className="font-medium">Proposta_Tecnica_v1.pdf</div>
                        <div className="text-xs text-muted-foreground">2.4 MB • Enviado em 16 Jan, 2026</div>
                      </div>
                    </div>
                    <Button variant="ghost" size="icon">
                      <Download className="h-4 w-4" />
                    </Button>
                 </div>
                 <div className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-green-50 text-green-600 rounded">
                        <FileText className="h-6 w-6" />
                      </div>
                      <div>
                        <div className="font-medium">Acordo_Nivel_Servico_SLA.docx</div>
                        <div className="text-xs text-muted-foreground">1.1 MB • Enviado em 16 Jan, 2026</div>
                      </div>
                    </div>
                    <Button variant="ghost" size="icon">
                      <Download className="h-4 w-4" />
                    </Button>
                 </div>
              </TabsContent>

              <TabsContent value="terms">
                <div className="prose prose-sm max-w-none text-muted-foreground">
                  <h4 className="text-foreground font-medium mb-2">Condições de Pagamento</h4>
                  <p>30 dias líquidos da data da fatura. 50% de sinal para serviços profissionais.</p>
                  
                  <h4 className="text-foreground font-medium mt-4 mb-2">Prazo de Entrega</h4>
                  <p>Início do projeto em até 5 dias úteis após assinatura. Migração estimada em 8 semanas.</p>
                  
                  <h4 className="text-foreground font-medium mt-4 mb-2">Garantia</h4>
                  <p>Garantia padrão de 12 meses em todas as configurações implantadas.</p>
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Perfil do Fornecedor</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-3 mb-4">
                <div className="h-10 w-10 rounded bg-primary/10 flex items-center justify-center font-bold text-primary">T</div>
                <div>
                  <div className="font-medium">TechCorp Inc.</div>
                  <div className="text-xs text-muted-foreground">San Francisco, CA</div>
                </div>
              </div>
              <Separator className="my-3" />
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Avaliação</span>
                  <div className="flex items-center gap-1 font-medium">4.8 <span className="text-amber-500">★</span></div>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Verificado</span>
                  <span className="text-emerald-600 flex items-center gap-1"><CheckCircle className="h-3 w-3" /> Sim</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Projetos</span>
                  <span>12 entregues</span>
                </div>
              </div>
              <Button variant="outline" className="w-full mt-4 text-xs">Ver Perfil Completo</Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Linha do Tempo</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6 relative border-l border-border ml-2 pl-6 pb-2">
                <div className="relative">
                  <div className="absolute -left-[31px] top-0 h-4 w-4 rounded-full border-2 border-primary bg-background" />
                  <div className="text-sm font-medium">Proposta Recebida</div>
                  <div className="text-xs text-muted-foreground">16 Jan, 10:30</div>
                </div>
                <div className="relative">
                  <div className="absolute -left-[31px] top-0 h-4 w-4 rounded-full border-2 border-muted bg-muted" />
                  <div className="text-sm font-medium text-muted-foreground">RFP Enviada</div>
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
