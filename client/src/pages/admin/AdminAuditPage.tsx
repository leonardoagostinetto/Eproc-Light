import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { 
  Search, 
  Download, 
  Filter, 
  ShieldAlert,
  History,
  User
} from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

const auditLogs = [
  { id: "LOG-9921", event: "Alteração de Workflow", user: "Admin User", ip: "192.168.1.15", date: "18/01/2026 14:30", details: "Alterou limite de aprovação Gerência para R$ 15k" },
  { id: "LOG-9920", event: "Login Falho", user: "john.smith@company.com", ip: "201.14.22.10", date: "18/01/2026 11:15", details: "3 tentativas incorretas de senha" },
  { id: "LOG-9919", event: "Criação de Usuário", user: "Sarah Connor", ip: "192.168.1.10", date: "18/01/2026 09:45", details: "Criou usuário 'Mike Ross' (Requisitante)" },
  { id: "LOG-9918", event: "Exportação de Dados", user: "Harvey Specter", ip: "VPN-US-02", date: "17/01/2026 18:20", details: "Exportou relatório 'Spend Completo 2025'" },
  { id: "LOG-9917", event: "Desativação Fornecedor", user: "Admin User", ip: "192.168.1.15", date: "17/01/2026 15:10", details: "Bloqueou 'Old Logistics Co' por compliance" },
];

export default function AdminAuditPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-heading font-bold text-foreground">Auditoria & Logs</h1>
          <p className="text-muted-foreground">Rastreabilidade completa de ações críticas no sistema.</p>
        </div>
        <Button variant="outline" className="gap-2">
          <Download className="h-4 w-4" /> Exportar Logs (CSV)
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-3 mb-4">
        <Card>
          <CardHeader className="py-4">
             <CardTitle className="text-sm font-medium text-muted-foreground">Eventos de Segurança (24h)</CardTitle>
          </CardHeader>
          <CardContent className="py-2">
             <div className="text-2xl font-bold">12</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="py-4">
             <CardTitle className="text-sm font-medium text-muted-foreground">Alterações de Configuração</CardTitle>
          </CardHeader>
          <CardContent className="py-2">
             <div className="text-2xl font-bold">5</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="py-4">
             <CardTitle className="text-sm font-medium text-muted-foreground">Usuários Ativos (Hoje)</CardTitle>
          </CardHeader>
          <CardContent className="py-2">
             <div className="text-2xl font-bold">48</div>
          </CardContent>
        </Card>
      </div>

      <div className="flex items-center gap-4 bg-card p-4 rounded-lg border shadow-sm">
         <div className="relative flex-1">
           <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
           <Input placeholder="Buscar em logs (Evento, Usuário, IP)..." className="pl-9" />
         </div>
         <Button variant="outline" className="gap-2">
            <Filter className="h-4 w-4" /> Filtros Avançados
         </Button>
      </div>

      <div className="rounded-md border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Evento</TableHead>
              <TableHead>Usuário</TableHead>
              <TableHead>Detalhes</TableHead>
              <TableHead>IP Origem</TableHead>
              <TableHead>Data/Hora</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {auditLogs.map((log) => (
              <TableRow key={log.id}>
                <TableCell>
                  <div className="flex items-center gap-2">
                    {log.event.includes("Falho") || log.event.includes("Desativação") ? (
                      <ShieldAlert className="h-4 w-4 text-red-500" />
                    ) : (
                      <History className="h-4 w-4 text-blue-500" />
                    )}
                    <span className="font-medium">{log.event}</span>
                  </div>
                </TableCell>
                <TableCell>
                   <div className="flex items-center gap-2 text-sm text-muted-foreground">
                     <User className="h-3 w-3" /> {log.user}
                   </div>
                </TableCell>
                <TableCell className="text-sm">{log.details}</TableCell>
                <TableCell className="font-mono text-xs">{log.ip}</TableCell>
                <TableCell className="text-xs text-muted-foreground">{log.date}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}