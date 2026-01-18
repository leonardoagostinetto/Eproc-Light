import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle,
  CardDescription 
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
  Search, 
  Plus, 
  MoreHorizontal, 
  Building2, 
  Activity, 
  Database,
  Ghost,
  Lock,
  Settings
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const tenants = [
  { id: "TNT-001", name: "Global Industries S.A.", plan: "Enterprise", users: 150, rfps: 45, status: "Active", erp: "Online" },
  { id: "TNT-002", name: "Logística Express Ltda", plan: "Pro", users: 25, rfps: 12, status: "Active", erp: "Warning" },
  { id: "TNT-003", name: "Tech Solutions Corp", plan: "Growth", users: 10, rfps: 5, status: "Trial", erp: "Offline" },
  { id: "TNT-004", name: "AgroBusiness Brasil", plan: "Enterprise", users: 300, rfps: 89, status: "Active", erp: "Online" },
  { id: "TNT-005", name: "Varejo Nacional", plan: "Pro", users: 45, rfps: 22, status: "Blocked", erp: "Offline" },
];

export default function AdminTenantsPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-heading font-bold text-foreground">Gestão de Tenants</h1>
          <p className="text-muted-foreground">Ciclo de vida dos clientes, provisionamento e monitoramento.</p>
        </div>
        <div className="flex items-center gap-2">
           <Button className="bg-[#003467] text-white hover:bg-[#002850] gap-2">
             <Plus className="h-4 w-4" /> Novo Tenant
           </Button>
        </div>
      </div>

      <div className="flex items-center gap-4 bg-card p-4 rounded-lg border shadow-sm">
         <div className="relative flex-1">
           <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
           <Input placeholder="Buscar por Nome, ID ou CNPJ..." className="pl-9" />
         </div>
         <Button variant="outline">Filtros Avançados</Button>
      </div>

      <div className="rounded-md border bg-card shadow-sm">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Tenant</TableHead>
              <TableHead>Plano</TableHead>
              <TableHead className="text-center">Usuários</TableHead>
              <TableHead className="text-center">RFPs (Mês)</TableHead>
              <TableHead>ERP Health</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="w-[50px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {tenants.map((t) => (
              <TableRow key={t.id}>
                <TableCell>
                  <div className="flex flex-col">
                    <span className="font-medium">{t.name}</span>
                    <span className="text-xs text-muted-foreground font-mono">{t.id}</span>
                  </div>
                </TableCell>
                <TableCell>
                  <Badge variant="outline">{t.plan}</Badge>
                </TableCell>
                <TableCell className="text-center">{t.users}</TableCell>
                <TableCell className="text-center">{t.rfps}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${
                      t.erp === 'Online' ? 'bg-emerald-500' : 
                      t.erp === 'Warning' ? 'bg-amber-500' : 'bg-red-500'
                    }`} />
                    <span className="text-sm">{t.erp}</span>
                  </div>
                </TableCell>
                <TableCell>
                  <Badge className={
                    t.status === 'Active' ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-100' : 
                    t.status === 'Trial' ? 'bg-blue-100 text-blue-700 hover:bg-blue-100' : 
                    'bg-red-100 text-red-700 hover:bg-red-100'
                  }>
                    {t.status}
                  </Badge>
                </TableCell>
                <TableCell>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuLabel>Ações Administrativas</DropdownMenuLabel>
                      <DropdownMenuItem className="text-[#003467]">
                        <Ghost className="mr-2 h-4 w-4" /> Ghost Login (Suporte)
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        <Settings className="mr-2 h-4 w-4" /> Feature Flags
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        <Activity className="mr-2 h-4 w-4" /> Limites Operacionais
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem className="text-destructive">
                        <Lock className="mr-2 h-4 w-4" /> Bloquear Acesso
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}