import { useState, useEffect } from "react";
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
import { requestsApi, proposalsApi, companiesApi } from "@/lib/api";
import { format } from "date-fns";

const DEMO_ORG_ID = "f99cef50-e6e8-477f-8b92-964a9de1d705";

export default function ProposalsPage() {
  const [proposals, setProposals] = useState<any[]>([]);
  const [requests, setRequests] = useState<any[]>([]);
  const [companies, setCompanies] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true);
        
        const [requestsData, companiesData] = await Promise.all([
          requestsApi.list(),
          companiesApi.list(DEMO_ORG_ID),
        ]);
        
        setRequests(requestsData as any[]);
        setCompanies(companiesData as any[]);
        
        const reqs = requestsData as any[];
        const allProposals: any[] = [];
        
        for (const req of reqs) {
          try {
            const props = await proposalsApi.list({ requestId: req.id });
            allProposals.push(...(props as any[]));
          } catch (e) {
            // Skip if no proposals
          }
        }
        
        setProposals(allProposals);
      } catch (error) {
        console.error("Error fetching proposals:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, []);

  const getCompanyName = (companyId: string) => {
    const company = companies.find(c => c.id === companyId);
    return company?.name || "Fornecedor";
  };

  const getRequestCode = (requestId: string) => {
    const request = requests.find(r => r.id === requestId);
    return request?.code || requestId;
  };

  const filteredProposals = proposals.filter((prop) => {
    if (statusFilter !== "all" && prop.status !== statusFilter) return false;
    if (searchTerm) {
      const search = searchTerm.toLowerCase();
      const companyName = getCompanyName(prop.companyId).toLowerCase();
      return (
        prop.code.toLowerCase().includes(search) ||
        companyName.includes(search)
      );
    }
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-heading font-bold text-foreground" data-testid="text-proposals-title">Propostas</h1>
          <p className="text-muted-foreground">Gerencie e avalie propostas de fornecedores.</p>
        </div>
        <div className="flex items-center gap-2">
           <Button variant="outline" className="gap-2" data-testid="button-compare">
             Comparar Selecionadas
           </Button>
        </div>
      </div>

      <Card className="shadow-sm border-none ring-1 ring-border/50">
        <CardHeader className="pb-3">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
             <div className="relative w-full md:w-96">
               <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
               <Input 
                 placeholder="Buscar propostas..." 
                 className="pl-9"
                 value={searchTerm}
                 onChange={(e) => setSearchTerm(e.target.value)}
                 data-testid="input-search"
               />
             </div>
             
             <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto pb-2 md:pb-0">
               <Select value={statusFilter} onValueChange={setStatusFilter}>
                 <SelectTrigger className="w-[150px]" data-testid="select-status">
                   <SelectValue placeholder="Status" />
                 </SelectTrigger>
                 <SelectContent>
                   <SelectItem value="all">Todos Status</SelectItem>
                   <SelectItem value="submitted">Enviada</SelectItem>
                   <SelectItem value="under_review">Em Análise</SelectItem>
                   <SelectItem value="accepted">Aceita</SelectItem>
                   <SelectItem value="rejected">Rejeitada</SelectItem>
                 </SelectContent>
               </Select>
               
               <Button variant="outline" size="icon" data-testid="button-filter">
                 <Filter className="h-4 w-4 text-muted-foreground" />
               </Button>
             </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID Proposta</TableHead>
                <TableHead>Ref. RFP</TableHead>
                <TableHead>Fornecedor</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Valor</TableHead>
                <TableHead className="text-right">Enviada em</TableHead>
                <TableHead className="w-[50px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                    Carregando propostas...
                  </TableCell>
                </TableRow>
              ) : filteredProposals.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                    Nenhuma proposta encontrada
                  </TableCell>
                </TableRow>
              ) : (
                filteredProposals.map((prop) => (
                  <TableRow key={prop.id} className="hover:bg-muted/30 group" data-testid={`row-proposal-${prop.id}`}>
                    <TableCell className="font-mono text-xs font-medium text-primary">
                      <Link href={`/proposals/${prop.id}`} className="hover:underline">{prop.code}</Link>
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">{getRequestCode(prop.requestId)}</TableCell>
                    <TableCell className="font-medium">{getCompanyName(prop.companyId)}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className={getStatusColor(prop.status)}>
                        {getStatusLabel(prop.status)}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right font-medium">
                      R$ {Number(prop.totalAmount).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                    </TableCell>
                    <TableCell className="text-right text-muted-foreground text-sm">
                      {prop.submittedAt ? format(new Date(prop.submittedAt), "dd/MM/yyyy") : "Pendente"}
                    </TableCell>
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
                ))
              )}
            </TableBody>
          </Table>
          </div>

          <div className="flex items-center justify-between pt-4">
            <p className="text-sm text-muted-foreground">
              {filteredProposals.length} propostas encontradas
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function getStatusColor(status: string) {
  switch (status) {
    case "submitted": return "bg-blue-50 text-blue-700 border-blue-200";
    case "under_review": return "bg-purple-50 text-purple-700 border-purple-200";
    case "accepted": return "bg-emerald-50 text-emerald-700 border-emerald-200";
    case "rejected": return "bg-red-50 text-red-700 border-red-200";
    default: return "bg-gray-100 text-gray-700 border-gray-200";
  }
}

function getStatusLabel(status: string) {
  switch (status) {
    case "submitted": return "Enviada";
    case "under_review": return "Em Análise";
    case "accepted": return "Aceita";
    case "rejected": return "Rejeitada";
    default: return status;
  }
}
