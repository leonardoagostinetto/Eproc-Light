import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle,
  CardDescription
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { 
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { 
  MoreHorizontal, 
  Plus, 
  Filter, 
  Download, 
  Search,
  ArrowUpDown
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Link } from "wouter";

const requestsData = [
  { id: "RFQ-2026-001", title: "Migração Nuvem Corporativa", type: "RFQ", supplier: "TechCorp Inc.", status: "Em Negociação", amount: "R$ 120.000", created: "15/01/2026", owner: "Sarah Connor" },
  { id: "RFP-2026-002", title: "Parceiro Logística Global", type: "RFP", supplier: "DHL Express", status: "Em Avaliação", amount: "R$ 850.000", created: "14/01/2026", owner: "John Smith" },
  { id: "REQ-2026-003", title: "Suprimentos Escritório Q1", type: "Requisição", supplier: "OfficeDepot", status: "Aprovado", amount: "R$ 4.500", created: "14/01/2026", owner: "Mike Ross" },
  { id: "RFI-2026-004", title: "Ferramentas Analytics IA", type: "RFI", supplier: "Múltiplos", status: "Aberta", amount: "N/A", created: "12/01/2026", owner: "Sarah Connor" },
  { id: "REQ-2026-005", title: "Contrato Agência Marketing", type: "Requisição", supplier: "Pendente", status: "Em Revisão", amount: "R$ 35.000", created: "12/01/2026", owner: "Jessica Pearson" },
  { id: "REQ-2026-006", title: "Notebooks Funcionários - Lote 2", type: "Requisição", supplier: "Dell Enterprise", status: "Rascunho", amount: "R$ 45.000", created: "10/01/2026", owner: "Mike Ross" },
  { id: "RFQ-2026-007", title: "Serviços Auditoria Segurança", type: "RFQ", supplier: "SecureOne", status: "Fechado", amount: "R$ 25.000", created: "05/01/2026", owner: "Harvey Specter" },
];

export default function RequestsPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-heading font-bold text-foreground">Requisições</h1>
          <p className="text-muted-foreground">Gerencie todas as suas RFPs, RFQs e Requisições de Compra.</p>
        </div>
        <div className="flex items-center gap-2">
           <Button variant="outline" className="gap-2">
             <Download className="h-4 w-4" /> Exportar
           </Button>
           <Link href="/requests/new">
             <Button className="gap-2 shadow-md bg-[#003467] text-white hover:bg-[#002850]">
               <Plus className="h-4 w-4" /> Nova Requisição
             </Button>
           </Link>
        </div>
      </div>

      <Card className="shadow-sm border-none ring-1 ring-border/50">
        <CardHeader className="pb-3">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
             <div className="relative w-full md:w-96">
               <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
               <Input placeholder="Buscar por ID, título ou fornecedor..." className="pl-9" />
             </div>
             
             <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto pb-2 md:pb-0">
               <Select defaultValue="all">
                 <SelectTrigger className="w-[130px]">
                   <SelectValue placeholder="Status" />
                 </SelectTrigger>
                 <SelectContent>
                   <SelectItem value="all">Todos Status</SelectItem>
                   <SelectItem value="open">Aberta</SelectItem>
                   <SelectItem value="approved">Aprovado</SelectItem>
                   <SelectItem value="draft">Rascunho</SelectItem>
                 </SelectContent>
               </Select>
               
               <Select defaultValue="all">
                 <SelectTrigger className="w-[130px]">
                   <SelectValue placeholder="Tipo" />
                 </SelectTrigger>
                 <SelectContent>
                   <SelectItem value="all">Todos Tipos</SelectItem>
                   <SelectItem value="rfq">RFQ</SelectItem>
                   <SelectItem value="rfp">RFP</SelectItem>
                   <SelectItem value="req">Requisição</SelectItem>
                 </SelectContent>
               </Select>

               <Button variant="outline" size="icon">
                 <Filter className="h-4 w-4 text-muted-foreground" />
               </Button>
             </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead className="w-[120px]">ID</TableHead>
                  <TableHead>Título</TableHead>
                  <TableHead>Tipo</TableHead>
                  <TableHead>Fornecedor</TableHead>
                  <TableHead>Responsável</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">
                    <Button variant="ghost" size="sm" className="-ml-3 h-8 data-[state=open]:bg-accent">
                      Valor <ArrowUpDown className="ml-2 h-3 w-3" />
                    </Button>
                  </TableHead>
                  <TableHead className="text-right">Criado em</TableHead>
                  <TableHead className="w-[50px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {requestsData.map((req) => (
                  <TableRow key={req.id} className="hover:bg-muted/30 cursor-pointer group transition-colors">
                    <TableCell className="font-mono text-xs font-medium text-primary">{req.id}</TableCell>
                    <TableCell className="font-medium">
                      {req.title}
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary" className="font-normal text-xs">{req.type}</Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground">{req.supplier}</TableCell>
                    <TableCell className="text-muted-foreground text-sm">{req.owner}</TableCell>
                    <TableCell>
                      <StatusBadge status={req.status} />
                    </TableCell>
                    <TableCell className="text-right font-medium">{req.amount}</TableCell>
                    <TableCell className="text-right text-muted-foreground text-sm">{req.created}</TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem>Ver Detalhes</DropdownMenuItem>
                          <DropdownMenuItem>Ver Propostas</DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem>Editar Requisição</DropdownMenuItem>
                          <DropdownMenuItem className="text-destructive">Excluir</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <div className="flex items-center justify-end space-x-2 py-4">
            <Button variant="outline" size="sm">Anterior</Button>
            <Button variant="outline" size="sm">Próximo</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    "Em Negociação": "bg-blue-50 text-blue-700 border-blue-200",
    "Aprovado": "bg-emerald-50 text-emerald-700 border-emerald-200",
    "Em Revisão": "bg-amber-50 text-amber-700 border-amber-200",
    "Rascunho": "bg-slate-100 text-slate-600 border-slate-200",
    "Em Avaliação": "bg-purple-50 text-purple-700 border-purple-200",
    "Fechado": "bg-gray-100 text-gray-500 border-gray-200",
    "Aberta": "bg-sky-50 text-sky-700 border-sky-200",
  };

  const style = styles[status] || styles["Rascunho"];

  return (
    <Badge variant="outline" className={`${style} border px-2.5 py-0.5 font-medium`}>
      {status}
    </Badge>
  );
}
