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
  ShieldAlert, 
  CheckCircle2, 
  Globe, 
  Merge, 
  MoreHorizontal,
  Ban,
  FileSearch
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const suppliers = [
  { id: "SUP-992", name: "Mega Distribuidora S.A.", country: "BR", risk: "Low", reputation: 98, status: "Active" },
  { id: "SUP-881", name: "Tech Global Services", country: "US", risk: "Low", reputation: 95, status: "Active" },
  { id: "SUP-112", name: "Fraude Comércio Ltda", country: "BR", risk: "Critical", reputation: 12, status: "Blacklisted" },
  { id: "SUP-334", name: "Logística Rápida", country: "BR", risk: "Medium", reputation: 78, status: "Review" },
  { id: "SUP-556", name: "China Import Export", country: "CN", risk: "Medium", reputation: 82, status: "Active" },
];

export default function AdminNetworkPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-heading font-bold text-foreground">Rede de Fornecedores</h1>
          <p className="text-muted-foreground">Gestão global da Network (25M+), Compliance e Riscos.</p>
        </div>
        <div className="flex items-center gap-2">
           <Button variant="outline" className="gap-2">
             <Merge className="h-4 w-4" /> Desduplicação (IA)
           </Button>
           <Button className="bg-red-600 text-white hover:bg-red-700 gap-2">
             <Ban className="h-4 w-4" /> Blacklist Global
           </Button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Fornecedores na Rede</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">25.4 M</div>
            <p className="text-xs text-muted-foreground">Global Database</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Compliance Check (Hoje)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">1,240</div>
            <p className="text-xs text-muted-foreground">Verificações automáticas</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Lista Negra (Blacklist)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">854</div>
            <p className="text-xs text-muted-foreground">CNPJs/TaxIDs bloqueados</p>
          </CardContent>
        </Card>
      </div>

      <div className="flex items-center gap-4 bg-card p-4 rounded-lg border shadow-sm">
         <div className="relative flex-1">
           <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
           <Input placeholder="Buscar Fornecedor Global (Nome, TaxID, DUNS)..." className="pl-9" />
         </div>
      </div>

      <div className="rounded-md border bg-card shadow-sm">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Fornecedor</TableHead>
              <TableHead>País</TableHead>
              <TableHead>Risco</TableHead>
              <TableHead>Reputação Global</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="w-[50px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {suppliers.map((s) => (
              <TableRow key={s.id}>
                <TableCell>
                  <div className="flex flex-col">
                    <span className="font-medium">{s.name}</span>
                    <span className="text-xs text-muted-foreground font-mono">{s.id}</span>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <Globe className="h-3 w-3 text-muted-foreground" />
                    {s.country}
                  </div>
                </TableCell>
                <TableCell>
                  <Badge variant="outline" className={
                    s.risk === 'Low' ? 'border-emerald-200 text-emerald-700 bg-emerald-50' :
                    s.risk === 'Medium' ? 'border-amber-200 text-amber-700 bg-amber-50' :
                    'border-red-200 text-red-700 bg-red-50'
                  }>
                    {s.risk}
                  </Badge>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <div className="w-16 h-2 bg-muted rounded-full overflow-hidden">
                      <div className="h-full bg-blue-600 rounded-full" style={{ width: `${s.reputation}%` }} />
                    </div>
                    <span className="text-xs font-bold">{s.reputation}/100</span>
                  </div>
                </TableCell>
                <TableCell>
                  <span className={`text-sm font-medium ${s.status === 'Blacklisted' ? 'text-red-600' : 'text-foreground'}`}>
                    {s.status}
                  </span>
                </TableCell>
                <TableCell>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuLabel>Ações de Rede</DropdownMenuLabel>
                      <DropdownMenuItem>
                        <FileSearch className="mr-2 h-4 w-4" /> Auditoria Completa
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        <CheckCircle2 className="mr-2 h-4 w-4" /> Validar Compliance
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem className="text-destructive">
                        <ShieldAlert className="mr-2 h-4 w-4" /> Adicionar à Blacklist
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