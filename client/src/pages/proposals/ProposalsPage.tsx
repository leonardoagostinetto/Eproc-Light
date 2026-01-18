import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { FileText, Filter, Search, MoreHorizontal, ArrowUpRight, Check, X, Eye } from "lucide-react";
import { Link } from "wouter";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const proposals = [
  { id: "PROP-001", rfp: "RFP-2026-002", supplier: "TechCorp Inc.", amount: "R$ 115.000", submitted: "16/01/2026", status: "Recebida", score: 85 },
  { id: "PROP-002", rfp: "RFP-2026-002", supplier: "CloudNine Servers", amount: "R$ 122.500", submitted: "16/01/2026", status: "Recebida", score: 82 },
  { id: "PROP-003", rfp: "REQ-2026-005", supplier: "Creative Minds", amount: "R$ 32.000", submitted: "14/01/2026", status: "Em Análise", score: 90 },
  { id: "PROP-004", rfp: "REQ-2026-001", supplier: "Global Logistics", amount: "R$ 840.000", submitted: "15/01/2026", status: "Em Negociação", score: 78 },
  { id: "PROP-005", rfp: "REQ-2026-003", supplier: "OfficeDepot", amount: "R$ 4.200", submitted: "14/01/2026", status: "Aprovada", score: 95 },
];

export default function ProposalsPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-heading font-bold text-foreground">Propostas</h1>
          <p className="text-muted-foreground">Gerencie e avalie propostas de fornecedores.</p>
        </div>
        <div className="flex items-center gap-2">
           <Button variant="outline" className="gap-2">
             Comparar Selecionadas
           </Button>
        </div>
      </div>

      <Card className="shadow-sm border-none ring-1 ring-border/50">
        <CardHeader className="pb-3">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
             <div className="relative w-full md:w-96">
               <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
               <Input placeholder="Buscar propostas..." className="pl-9" />
             </div>
             
             <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto pb-2 md:pb-0">
               <Select defaultValue="all">
                 <SelectTrigger className="w-[150px]">
                   <SelectValue placeholder="Status" />
                 </SelectTrigger>
                 <SelectContent>
                   <SelectItem value="all">Todos Status</SelectItem>
                   <SelectItem value="received">Recebida</SelectItem>
                   <SelectItem value="review">Em Análise</SelectItem>
                   <SelectItem value="negotiating">Em Negociação</SelectItem>
                   <SelectItem value="approved">Aprovada</SelectItem>
                   <SelectItem value="rejected">Rejeitada</SelectItem>
                 </SelectContent>
               </Select>
               
               <Button variant="outline" size="icon">
                 <Filter className="h-4 w-4 text-muted-foreground" />
               </Button>
             </div>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID Proposta</TableHead>
                <TableHead>Ref. RFP</TableHead>
                <TableHead>Fornecedor</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Pontuação</TableHead>
                <TableHead className="text-right">Valor</TableHead>
                <TableHead className="text-right">Enviada em</TableHead>
                <TableHead className="w-[50px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {proposals.map((prop) => (
                <TableRow key={prop.id} className="hover:bg-muted/30 group">
                  <TableCell className="font-mono text-xs font-medium text-primary">
                    <Link href={`/proposals/${prop.id}`} className="hover:underline">{prop.id}</Link>
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">{prop.rfp}</TableCell>
                  <TableCell className="font-medium">{prop.supplier}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className={getStatusColor(prop.status)}>
                      {prop.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <div className="w-16 h-2 bg-muted rounded-full overflow-hidden">
                        <div 
                          className={`h-full ${prop.score >= 90 ? 'bg-emerald-500' : prop.score >= 80 ? 'bg-blue-500' : 'bg-amber-500'}`} 
                          style={{ width: `${prop.score}%` }}
                        />
                      </div>
                      <span className="text-xs font-medium">{prop.score}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-right font-medium">{prop.amount}</TableCell>
                  <TableCell className="text-right text-muted-foreground text-sm">{prop.submitted}</TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8 opacity-0 group-hover:opacity-100">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem asChild>
                          <Link href={`/proposals/${prop.id}`}>
                            <Eye className="mr-2 h-4 w-4" /> Ver Detalhes
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                           <ArrowUpRight className="mr-2 h-4 w-4" /> Comparar
                        </DropdownMenuItem>
                        <DropdownMenuItem className="text-emerald-600">
                           <Check className="mr-2 h-4 w-4" /> Aceitar
                        </DropdownMenuItem>
                        <DropdownMenuItem className="text-destructive">
                           <X className="mr-2 h-4 w-4" /> Rejeitar
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

function getStatusColor(status: string) {
  switch (status.toLowerCase()) {
    case "recebida": return "bg-blue-50 text-blue-700 border-blue-200";
    case "em análise": return "bg-purple-50 text-purple-700 border-purple-200";
    case "em negociação": return "bg-amber-50 text-amber-700 border-amber-200";
    case "aprovada": return "bg-emerald-50 text-emerald-700 border-emerald-200";
    case "rejeitada": return "bg-red-50 text-red-700 border-red-200";
    default: return "bg-gray-100 text-gray-700 border-gray-200";
  }
}
