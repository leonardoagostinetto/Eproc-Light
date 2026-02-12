import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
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
  ArrowUpDown,
  GitCompare,
  Sparkles,
  FileText,
  ChevronDown,
  Send,
  Clock,
  CheckCircle2,
  XCircle,
  RotateCcw,
  BookmarkPlus,
  Loader2,
  Building2
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Link, useLocation } from "wouter";
import { requestsApi, approvalsApi, requestTemplatesApi, reorderApi, businessUnitsApi } from "@/lib/api";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";

export default function RequestsPage() {
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [unitFilter, setUnitFilter] = useState("all");
  const [submittingId, setSubmittingId] = useState<string | null>(null);
  const [reorderingId, setReorderingId] = useState<string | null>(null);
  const { toast } = useToast();
  const { user } = useAuth();
  const [, navigate] = useLocation();

  const { data: businessUnits = [] } = useQuery({
    queryKey: ["/api/business-units"],
    queryFn: () => businessUnitsApi.list(),
  });

  useEffect(() => {
    async function fetchRequests() {
      try {
        setLoading(true);
        const filters: any = {};
        if (statusFilter !== "all") filters.status = statusFilter;
        if (unitFilter !== "all") filters.businessUnitId = unitFilter;
        
        const data = await requestsApi.list(filters);
        setRequests(data as any[]);
      } catch (error) {
        console.error("Error fetching requests:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchRequests();
  }, [statusFilter, unitFilter]);

  const filteredRequests = requests.filter((req) => {
    if (typeFilter !== "all" && req.type !== typeFilter) return false;
    if (searchTerm) {
      const search = searchTerm.toLowerCase();
      return (
        req.code.toLowerCase().includes(search) ||
        req.title.toLowerCase().includes(search)
      );
    }
    return true;
  });

  async function handleSubmitForApproval(requestId: string) {
    try {
      setSubmittingId(requestId);
      await approvalsApi.submit({ requestId });
      toast({
        title: "Enviado para aprovação",
        description: "A requisição foi enviada para aprovação.",
      });
      const data = await requestsApi.list({});
      setRequests(data as any[]);
    } catch (err: any) {
      toast({
        title: "Erro",
        description: err.message || "Falha ao enviar para aprovação",
        variant: "destructive",
      });
    } finally {
      setSubmittingId(null);
    }
  }

  async function handleReorder(req: any) {
    try {
      setReorderingId(req.id);
      const result = await reorderApi.fromRequest(req.id);
      
      let alertMessages: string[] = [];
      if (result.alerts?.priceUpdates && result.alerts.priceUpdates.length > 0) {
        alertMessages.push(`${result.alerts.priceUpdates.length} preço(s) atualizado(s)`);
      }
      if (result.alerts?.supplierAlerts && result.alerts.supplierAlerts.length > 0) {
        alertMessages.push(`${result.alerts.supplierAlerts.length} alerta(s) de fornecedor`);
      }
      
      toast({
        title: "Sucesso",
        description: `Nova requisição ${result.request.code} criada a partir de "${req.title}".${alertMessages.length > 0 ? ' ⚠ ' + alertMessages.join('; ') : ''}`,
      });
      navigate(`/requests/${result.request.id}`);
    } catch (err: any) {
      toast({
        title: "Erro",
        description: err.message || "Não foi possível comprar novamente.",
        variant: "destructive",
      });
    } finally {
      setReorderingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-heading font-bold text-foreground">Requisições</h1>
          <p className="text-muted-foreground">Gerencie todas as suas RFPs, RFQs e Requisições de Compra.</p>
        </div>
        <div className="flex items-center gap-2">
           <Button variant="outline" className="gap-2" data-testid="button-export">
             <Download className="h-4 w-4" /> Exportar
           </Button>
           <DropdownMenu>
             <DropdownMenuTrigger asChild>
               <Button className="gap-2 shadow-md bg-[#003467] text-white hover:bg-[#002850]" data-testid="button-new-request">
                 <Plus className="h-4 w-4" /> Nova Requisição
                 <ChevronDown className="h-4 w-4 ml-1" />
               </Button>
             </DropdownMenuTrigger>
             <DropdownMenuContent align="end" className="w-56">
               <DropdownMenuLabel>Tipo de Criação</DropdownMenuLabel>
               <DropdownMenuSeparator />
               <Link href="/requests/new/ai">
                 <DropdownMenuItem className="cursor-pointer" data-testid="menu-ai-create">
                   <Sparkles className="h-4 w-4 mr-2 text-[#3DDE59]" />
                   <div>
                     <div className="font-medium">Com Assistente IA</div>
                     <div className="text-xs text-gray-500">Descreva sua necessidade</div>
                   </div>
                 </DropdownMenuItem>
               </Link>
               <Link href="/requests/new">
                 <DropdownMenuItem className="cursor-pointer" data-testid="menu-manual-create">
                   <FileText className="h-4 w-4 mr-2" />
                   <div>
                     <div className="font-medium">Formulário Manual</div>
                     <div className="text-xs text-gray-500">Preencha os campos</div>
                   </div>
                 </DropdownMenuItem>
               </Link>
             </DropdownMenuContent>
           </DropdownMenu>
        </div>
      </div>

      <Card className="shadow-sm border-none ring-1 ring-border/50">
        <CardHeader className="pb-3">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
             <div className="relative w-full md:w-96">
               <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
               <Input 
                 placeholder="Buscar por ID ou título..." 
                 className="pl-9"
                 value={searchTerm}
                 onChange={(e) => setSearchTerm(e.target.value)}
                 data-testid="input-search"
               />
             </div>
             
             <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto pb-2 md:pb-0">
               <Select value={statusFilter} onValueChange={setStatusFilter}>
                 <SelectTrigger className="w-[130px]" data-testid="select-status">
                   <SelectValue placeholder="Status" />
                 </SelectTrigger>
                 <SelectContent>
                   <SelectItem value="all">Todos Status</SelectItem>
                   <SelectItem value="published">Publicado</SelectItem>
                   <SelectItem value="draft">Rascunho</SelectItem>
                   <SelectItem value="pending_approval">Aguardando Aprovação</SelectItem>
                   <SelectItem value="approved">Aprovado</SelectItem>
                   <SelectItem value="rejected">Rejeitado</SelectItem>
                   <SelectItem value="closed">Fechado</SelectItem>
                   <SelectItem value="cancelled">Cancelado</SelectItem>
                 </SelectContent>
               </Select>
               
               <Select value={typeFilter} onValueChange={setTypeFilter}>
                 <SelectTrigger className="w-[130px]" data-testid="select-type">
                   <SelectValue placeholder="Tipo" />
                 </SelectTrigger>
                 <SelectContent>
                   <SelectItem value="all">Todos Tipos</SelectItem>
                   <SelectItem value="rfq">RFQ</SelectItem>
                   <SelectItem value="rfp">RFP</SelectItem>
                   <SelectItem value="rfi">RFI</SelectItem>
                 </SelectContent>
               </Select>

               <Select value={unitFilter} onValueChange={setUnitFilter} data-testid="select-unit-filter">
                 <SelectTrigger className="w-[200px]" data-testid="select-unit-filter">
                   <Building2 className="h-4 w-4 mr-2" />
                   <SelectValue placeholder="Unidade" />
                 </SelectTrigger>
                 <SelectContent>
                   <SelectItem value="all">Todas as Unidades</SelectItem>
                   {businessUnits.map((unit: any) => (
                     <SelectItem key={unit.id} value={unit.id}>{unit.name}</SelectItem>
                   ))}
                 </SelectContent>
               </Select>

               <Button variant="outline" size="icon" data-testid="button-filter">
                 <Filter className="h-4 w-4 text-muted-foreground" />
               </Button>
             </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead className="w-[120px]">ID</TableHead>
                  <TableHead>Título</TableHead>
                  <TableHead>Tipo</TableHead>
                  <TableHead>Centro de Custo</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Prazo</TableHead>
                  <TableHead className="text-right">Criado em</TableHead>
                  <TableHead className="w-[50px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                      Carregando requisições...
                    </TableCell>
                  </TableRow>
                ) : filteredRequests.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                      Nenhuma requisição encontrada
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredRequests.map((req) => (
                    <TableRow key={req.id} className="hover:bg-muted/30 cursor-pointer group transition-colors" data-testid={`row-request-${req.id}`}>
                      <TableCell className="font-mono text-xs font-medium text-primary" data-testid={`text-code-${req.id}`}>{req.code}</TableCell>
                      <TableCell className="font-medium" data-testid={`text-title-${req.id}`}>
                        {req.title}
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary" className="font-normal text-xs uppercase">{req.type}</Badge>
                      </TableCell>
                      <TableCell className="text-muted-foreground text-sm">{req.costCenterId || "N/A"}</TableCell>
                      <TableCell>
                        <StatusBadge status={req.status} />
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {req.deadline ? format(new Date(req.deadline), "dd/MM/yyyy") : "N/A"}
                      </TableCell>
                      <TableCell className="text-right text-muted-foreground text-sm">
                        {format(new Date(req.createdAt), "dd/MM/yyyy")}
                      </TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity" data-testid={`button-menu-${req.id}`}>
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <Link href={`/requests/${req.id}`}>
                              <DropdownMenuItem data-testid={`button-view-${req.id}`}>Ver Detalhes</DropdownMenuItem>
                            </Link>
                            <DropdownMenuItem>Ver Propostas</DropdownMenuItem>
                            <Link href={`/requests/${req.id}/compare`}>
                              <DropdownMenuItem data-testid={`button-compare-${req.id}`}>
                                <GitCompare className="h-4 w-4 mr-2" />
                                Comparar Propostas
                              </DropdownMenuItem>
                            </Link>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem>Editar Requisição</DropdownMenuItem>
                            {req.status === "draft" && (
                              <DropdownMenuItem>Publicar</DropdownMenuItem>
                            )}
                            {(req.status === "draft" || req.status === "published") && (
                              <DropdownMenuItem
                                onClick={() => handleSubmitForApproval(req.id)}
                                disabled={submittingId === req.id}
                                data-testid={`btn-submit-approval-${req.id}`}
                              >
                                <Send className="h-4 w-4 mr-2" />
                                {submittingId === req.id ? "Enviando..." : "Enviar para Aprovação"}
                              </DropdownMenuItem>
                            )}
                            {req.status !== "draft" && (
                              <DropdownMenuItem
                                onClick={() => handleReorder(req)}
                                disabled={reorderingId === req.id}
                                data-testid={`btn-reorder-${req.id}`}
                              >
                                <RotateCcw className="h-4 w-4 mr-2" />
                                {reorderingId === req.id ? "Criando..." : "Comprar Novamente"}
                              </DropdownMenuItem>
                            )}
                            <DropdownMenuSeparator />
                            <DropdownMenuItem className="text-destructive">Excluir</DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
          <div className="flex items-center justify-between py-4">
            <p className="text-sm text-muted-foreground">
              {filteredRequests.length} requisições encontradas
            </p>
            <div className="flex items-center space-x-2">
              <Button variant="outline" size="sm" disabled>Anterior</Button>
              <Button variant="outline" size="sm" disabled>Próximo</Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    "published": "bg-sky-50 text-sky-700 border-sky-200",
    "draft": "bg-slate-100 text-slate-600 border-slate-200",
    "closed": "bg-gray-100 text-gray-500 border-gray-200",
    "cancelled": "bg-red-50 text-red-700 border-red-200",
    "pending_approval": "bg-orange-50 text-orange-700 border-orange-200",
    "approved": "bg-green-50 text-green-700 border-green-200",
    "rejected": "bg-red-50 text-red-700 border-red-200",
  };

  const labels: Record<string, string> = {
    "published": "Publicado",
    "draft": "Rascunho",
    "closed": "Fechado",
    "cancelled": "Cancelado",
    "pending_approval": "Aguardando Aprovação",
    "approved": "Aprovado",
    "rejected": "Rejeitado",
  };

  const icons: Record<string, React.ReactNode> = {
    "pending_approval": <Clock className="h-3 w-3 mr-1" />,
    "approved": <CheckCircle2 className="h-3 w-3 mr-1" />,
    "rejected": <XCircle className="h-3 w-3 mr-1" />,
  };

  const style = styles[status] || styles["draft"];
  const label = labels[status] || status;
  const icon = icons[status] || null;

  return (
    <Badge variant="outline" className={`${style} border px-2.5 py-0.5 font-medium flex items-center`}>
      {icon}
      {label}
    </Badge>
  );
}
