import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle,
  CardDescription 
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  FileCheck, 
  AlertTriangle, 
  ShieldCheck,
  Briefcase
} from "lucide-react";
import { Switch } from "@/components/ui/switch";

export default function AdminSupplierConfigPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-heading font-bold text-foreground">Configuração de Fornecedores</h1>
          <p className="text-muted-foreground">Regras de homologação, risco e performance.</p>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileCheck className="h-5 w-5 text-[#003467]" />
              Requisitos de Homologação
            </CardTitle>
            <CardDescription>Documentos obrigatórios por tipo de fornecedor.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
             <div className="flex items-center justify-between p-3 border rounded-lg">
                <div>
                  <div className="font-medium">Certidões Negativas (CND)</div>
                  <div className="text-xs text-muted-foreground">Obrigatório para todos os fornecedores nacionais.</div>
                </div>
                <Switch checked={true} />
             </div>
             <div className="flex items-center justify-between p-3 border rounded-lg">
                <div>
                  <div className="font-medium">Contrato Social / Estatuto</div>
                  <div className="text-xs text-muted-foreground">Validação jurídica da empresa.</div>
                </div>
                <Switch checked={true} />
             </div>
             <div className="flex items-center justify-between p-3 border rounded-lg">
                <div>
                  <div className="font-medium">Certificação ISO 9001</div>
                  <div className="text-xs text-muted-foreground">Apenas para fornecedores de Manufatura/Críticos.</div>
                </div>
                <Switch checked={false} />
             </div>
             <div className="flex items-center justify-between p-3 border rounded-lg">
                <div>
                  <div className="font-medium">Compliance Ambiental (ESG)</div>
                  <div className="text-xs text-muted-foreground">Questionário de sustentabilidade.</div>
                </div>
                <Switch checked={true} />
             </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-amber-600" />
              Monitoramento de Risco
            </CardTitle>
            <CardDescription>Parâmetros de bloqueio automático.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-4 bg-amber-50 border border-amber-100 rounded-lg">
              <h4 className="font-bold text-amber-900 text-sm mb-2">Bloqueio Automático</h4>
              <p className="text-sm text-amber-800 mb-4">
                Fornecedores com score financeiro (Serasa/D&B) abaixo do limite serão bloqueados preventivamente.
              </p>
              <div className="flex items-center gap-4">
                <span className="text-sm font-medium">Score Mínimo:</span>
                <div className="flex-1 bg-white h-8 border rounded px-3 flex items-center">450</div>
              </div>
            </div>

            <div className="space-y-2">
               <div className="flex justify-between text-sm">
                 <span>Validade de Documentos</span>
                 <Badge variant="outline">Notificar 30 dias antes</Badge>
               </div>
               <div className="flex justify-between text-sm">
                 <span>Lista Negra (Sanctions)</span>
                 <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">Bloqueio Imediato</Badge>
               </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}