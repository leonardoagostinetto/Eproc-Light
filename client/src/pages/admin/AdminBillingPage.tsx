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
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { 
  DollarSign, 
  Download, 
  AlertOctagon, 
  CheckCircle, 
  FileText
} from "lucide-react";

const invoices = [
  { id: "INV-2026-001", tenant: "Global Industries", period: "Jan/2026", savings: 150000, fee: 15000, status: "Paid" },
  { id: "INV-2026-002", tenant: "Logística Express", period: "Jan/2026", savings: 45000, fee: 4500, status: "Pending" },
  { id: "INV-2026-003", tenant: "Tech Solutions", period: "Jan/2026", savings: 0, fee: 990, status: "Paid" }, // SaaS only
  { id: "INV-2026-004", tenant: "AgroBusiness", period: "Jan/2026", savings: 320000, fee: 32000, status: "Overdue" },
];

export default function AdminBillingPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-heading font-bold text-foreground">Financeiro & Monetização</h1>
          <p className="text-muted-foreground">Gestão de Success Fee, Faturamento SaaS e Receita.</p>
        </div>
        <div className="flex items-center gap-2">
           <Button variant="outline" className="gap-2">
             <FileText className="h-4 w-4" /> Relatórios Fiscais
           </Button>
           <Button className="bg-[#003467] text-white hover:bg-[#002850] gap-2">
             <DollarSign className="h-4 w-4" /> Processar Fechamento
           </Button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card className="border-l-4 border-l-blue-500">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Receita Recorrente (MRR)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">R$ 450k</div>
            <p className="text-xs text-muted-foreground">Assinaturas SaaS Fixas</p>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-emerald-500">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Success Fee (Variável)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">R$ 1.2M</div>
            <p className="text-xs text-muted-foreground">Sobre Savings comprovados</p>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-red-500">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Inadimplência</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">3.2%</div>
            <p className="text-xs text-muted-foreground">Faturas vencidas &gt; 30 dias</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Faturas Recentes</CardTitle>
          <CardDescription>Cobrança automática baseada em auditoria de savings.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Fatura</TableHead>
                <TableHead>Cliente</TableHead>
                <TableHead>Período</TableHead>
                <TableHead className="text-right">Savings Auditado</TableHead>
                <TableHead className="text-right">Valor Fatura</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="w-[50px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {invoices.map((inv) => (
                <TableRow key={inv.id}>
                  <TableCell className="font-mono text-xs">{inv.id}</TableCell>
                  <TableCell className="font-medium">{inv.tenant}</TableCell>
                  <TableCell>{inv.period}</TableCell>
                  <TableCell className="text-right text-emerald-600 font-medium">R$ {inv.savings.toLocaleString()}</TableCell>
                  <TableCell className="text-right font-bold">R$ {inv.fee.toLocaleString()}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className={
                      inv.status === 'Paid' ? 'bg-emerald-100 text-emerald-700 border-emerald-200' :
                      inv.status === 'Pending' ? 'bg-amber-100 text-amber-700 border-amber-200' :
                      'bg-red-100 text-red-700 border-red-200'
                    }>
                      {inv.status === 'Paid' ? 'Pago' : inv.status === 'Pending' ? 'Pendente' : 'Vencido'}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Button variant="ghost" size="icon">
                      <Download className="h-4 w-4 text-muted-foreground" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      
      <div className="p-4 border border-amber-200 bg-amber-50 rounded-lg flex items-start gap-3">
        <AlertOctagon className="h-5 w-5 text-amber-600 mt-0.5" />
        <div>
          <h4 className="font-bold text-amber-800">Alertas de Anomalia de Preço</h4>
          <p className="text-sm text-amber-700 mt-1">
            Detectamos 3 RFPs com "Savings Negativo" ou distorção de Baseline acima de 50%. 
            Verifique a auditoria antes do fechamento.
          </p>
          <Button variant="link" className="text-amber-900 p-0 h-auto mt-2 font-bold underline">
            Ver Disputas de Fatura
          </Button>
        </div>
      </div>
    </div>
  );
}