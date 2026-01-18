import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle,
  CardDescription 
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { 
  RefreshCw, 
  CheckCircle2, 
  XCircle, 
  Database,
  Globe,
  FileSpreadsheet
} from "lucide-react";

export default function AdminFiscalPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-heading font-bold text-foreground">Configurações Fiscais & Integrações</h1>
          <p className="text-muted-foreground">Parametrização de impostos (Brasil) e conexões ERP.</p>
        </div>
        <Button className="gap-2 bg-[#003467] text-white hover:bg-[#002850]">
          <RefreshCw className="h-4 w-4" /> Sincronizar Tudo
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Globe className="h-5 w-5 text-blue-600" />
              Parâmetros Fiscais (Localização Brasil)
            </CardTitle>
            <CardDescription>Regras de cálculo automático de impostos.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <div className="font-medium">Cálculo Automático ICMS/IPI</div>
                <div className="text-xs text-muted-foreground">Baseado na NCM e origem/destino.</div>
              </div>
              <Switch checked={true} />
            </div>
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <div className="font-medium">Validação de CFOP</div>
                <div className="text-xs text-muted-foreground">Bloquear pedidos com CFOP inválido para operação.</div>
              </div>
              <Switch checked={true} />
            </div>
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <div className="font-medium">Retenções na Fonte (ISS/INSS)</div>
                <div className="text-xs text-muted-foreground">Aplicar regras de retenção municipal/federal.</div>
              </div>
              <Switch checked={false} />
            </div>
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <div className="font-medium">Difal (Diferencial de Alíquota)</div>
                <div className="text-xs text-muted-foreground">Calcular para compras interestaduais de uso e consumo.</div>
              </div>
              <Switch checked={true} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Database className="h-5 w-5 text-purple-600" />
              Status de Integração ERP
            </CardTitle>
            <CardDescription>Conectividade com SAP S/4HANA.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-4">
               <div className="p-4 border rounded-lg bg-emerald-50/50 border-emerald-100">
                 <div className="flex justify-between items-start mb-2">
                   <div className="flex items-center gap-2 font-bold text-emerald-800">
                     <CheckCircle2 className="h-4 w-4" />
                     Mestre de Materiais
                   </div>
                   <Badge variant="outline" className="bg-white text-emerald-700 border-emerald-200">Online</Badge>
                 </div>
                 <p className="text-xs text-emerald-700">Última sync: há 5 minutos. 12.450 SKUs ativos.</p>
               </div>

               <div className="p-4 border rounded-lg bg-emerald-50/50 border-emerald-100">
                 <div className="flex justify-between items-start mb-2">
                   <div className="flex items-center gap-2 font-bold text-emerald-800">
                     <CheckCircle2 className="h-4 w-4" />
                     Fornecedores (Vendor Master)
                   </div>
                   <Badge variant="outline" className="bg-white text-emerald-700 border-emerald-200">Online</Badge>
                 </div>
                 <p className="text-xs text-emerald-700">Última sync: há 10 minutos. 450 parceiros.</p>
               </div>

               <div className="p-4 border rounded-lg bg-red-50/50 border-red-100">
                 <div className="flex justify-between items-start mb-2">
                   <div className="flex items-center gap-2 font-bold text-red-800">
                     <XCircle className="h-4 w-4" />
                     Ordens de Compra (PO)
                   </div>
                   <Badge variant="outline" className="bg-white text-red-700 border-red-200">Erro</Badge>
                 </div>
                 <p className="text-xs text-red-700">Falha de conexão RFC. Time de TI notificado (Ticket #992).</p>
               </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
           <CardTitle>Logs de Transmissão Fiscal</CardTitle>
        </CardHeader>
        <CardContent>
           <div className="flex items-center justify-center p-8 text-muted-foreground border-2 border-dashed rounded-lg">
             <FileSpreadsheet className="h-8 w-8 mr-2 opacity-50" />
             Nenhum erro de transmissão fiscal nas últimas 24h.
           </div>
        </CardContent>
      </Card>
    </div>
  );
}