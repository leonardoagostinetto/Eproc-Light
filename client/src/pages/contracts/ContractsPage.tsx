import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { contractsApi, companiesApi, catalogApi, type Contract, type ContractAlert, type ContractProduct, type CatalogProduct } from "@/lib/api";
import {
  Plus,
  Search,
  Filter,
  Loader2,
  FileText,
  Edit,
  Trash2,
  Eye,
  Calendar as CalendarIcon,
  AlertTriangle,
  Bell,
  BellOff,
  Package,
  Building2,
  Clock,
  ChevronLeft,
  ChevronRight,
  ArrowUpDown,
  Check,
  X,
} from "lucide-react";
import { format, differenceInDays, addDays, isBefore, isAfter } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";

const CONTRACT_STATUSES = [
  { value: "all", label: "Todos os Status" },
  { value: "active", label: "Ativo" },
  { value: "expiring", label: "Vencendo" },
  { value: "expired", label: "Vencido" },
  { value: "draft", label: "Rascunho" },
  { value: "cancelled", label: "Cancelado" },
];

const SORT_OPTIONS = [
  { value: "endDate_asc", label: "Data Fim (Crescente)" },
  { value: "endDate_desc", label: "Data Fim (Decrescente)" },
  { value: "startDate_asc", label: "Data Início (Crescente)" },
  { value: "startDate_desc", label: "Data Início (Decrescente)" },
  { value: "title_asc", label: "Título (A-Z)" },
  { value: "title_desc", label: "Título (Z-A)" },
];

interface Supplier {
  id: string;
  name: string;
}

function getContractStatus(contract: Contract): { status: string; label: string; variant: "default" | "secondary" | "destructive" | "outline"; blocked?: boolean } {
  if (contract.status === "draft") {
    return { status: "draft", label: "Rascunho", variant: "secondary" };
  }
  if (contract.status === "cancelled") {
    return { status: "cancelled", label: "Cancelado", variant: "destructive" };
  }

  const now = new Date();
  const endDate = new Date(contract.endDate);
  const daysUntilExpiry = differenceInDays(endDate, now);

  if (isBefore(endDate, now)) {
    return { status: "expired", label: "Vencido", variant: "destructive", blocked: contract.blockOnExpiry };
  }

  const alertDays = contract.alertDays || [30, 15, 7];
  const maxAlertDay = Math.max(...alertDays);

  if (daysUntilExpiry <= maxAlertDay) {
    return { status: "expiring", label: `Vencendo em ${daysUntilExpiry}d`, variant: "outline" };
  }

  return { status: "active", label: "Ativo", variant: "default" };
}

function getAlertUrgencyColor(daysAhead: number): string {
  if (daysAhead <= 7) return "bg-red-100 border-red-500 text-red-800";
  if (daysAhead <= 15) return "bg-orange-100 border-orange-500 text-orange-800";
  return "bg-yellow-100 border-yellow-500 text-yellow-800";
}

function getAlertBadgeVariant(daysAhead: number): "default" | "secondary" | "destructive" | "outline" {
  if (daysAhead <= 7) return "destructive";
  if (daysAhead <= 15) return "outline";
  return "secondary";
}

export default function ContractsPage() {
  const { toast } = useToast();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const organizationId = (user as any)?.organizationId;

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [supplierFilter, setSupplierFilter] = useState("all");
  const [sortBy, setSortBy] = useState("endDate_asc");
  const [currentPage, setCurrentPage] = useState(1);
  const [alertsFilter, setAlertsFilter] = useState<"all" | "unacknowledged">("all");
  const itemsPerPage = 10;

  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [detailDialogOpen, setDetailDialogOpen] = useState(false);
  const [selectedContract, setSelectedContract] = useState<Contract | null>(null);
  const [addProductDialogOpen, setAddProductDialogOpen] = useState(false);

  const [formData, setFormData] = useState({
    contractNumber: "",
    title: "",
    supplierId: "",
    startDate: undefined as Date | undefined,
    endDate: undefined as Date | undefined,
    paymentTerms: "",
    deliveryTerms: "",
    status: "draft" as Contract["status"],
    blockOnExpiry: true,
    alertDays: [30, 15, 7] as number[],
  });

  const [newProductData, setNewProductData] = useState({
    productId: "",
    contractPrice: "",
    maxQuantity: "",
  });

  const { data: contracts = [], isLoading: loadingContracts } = useQuery({
    queryKey: ["/api/contracts", { status: statusFilter, supplierId: supplierFilter }],
    queryFn: () => contractsApi.list({
      status: statusFilter !== "all" ? statusFilter : undefined,
      supplierId: supplierFilter !== "all" ? supplierFilter : undefined,
    }),
  });

  const { data: alerts = [], isLoading: loadingAlerts } = useQuery({
    queryKey: ["/api/contracts/alerts"],
    queryFn: () => contractsApi.listAlerts(),
  });

  const { data: expiringIn30 = [] } = useQuery({
    queryKey: ["/api/contracts/expiring", 30],
    queryFn: () => contractsApi.getExpiring(30),
  });

  const { data: expiringIn15 = [] } = useQuery({
    queryKey: ["/api/contracts/expiring", 15],
    queryFn: () => contractsApi.getExpiring(15),
  });

  const { data: expiringIn7 = [] } = useQuery({
    queryKey: ["/api/contracts/expiring", 7],
    queryFn: () => contractsApi.getExpiring(7),
  });

  const { data: suppliers = [] } = useQuery({
    queryKey: ["/api/companies/suppliers", organizationId],
    queryFn: async () => {
      if (!organizationId) return [];
      const data = await companiesApi.list(organizationId, { type: "supplier" });
      return data as Supplier[];
    },
    enabled: !!organizationId,
  });

  const { data: contractProducts = [] } = useQuery({
    queryKey: ["/api/contracts", selectedContract?.id, "products"],
    queryFn: () => selectedContract ? contractsApi.getProducts(selectedContract.id) : [],
    enabled: !!selectedContract && detailDialogOpen,
  });

  const { data: catalogProducts = [] } = useQuery<CatalogProduct[]>({
    queryKey: ["/api/catalog/products"],
    queryFn: () => catalogApi.listProducts(),
    enabled: detailDialogOpen,
  });

  const createMutation = useMutation({
    mutationFn: (data: Partial<Contract>) => contractsApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/contracts"] });
      setCreateDialogOpen(false);
      resetForm();
      toast({ title: "Sucesso", description: "Contrato criado com sucesso." });
    },
    onError: (err: Error) => {
      toast({ title: "Erro", description: err.message, variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Contract> }) => contractsApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/contracts"] });
      setEditDialogOpen(false);
      setSelectedContract(null);
      resetForm();
      toast({ title: "Sucesso", description: "Contrato atualizado com sucesso." });
    },
    onError: (err: Error) => {
      toast({ title: "Erro", description: err.message, variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => contractsApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/contracts"] });
      setDeleteDialogOpen(false);
      setSelectedContract(null);
      toast({ title: "Sucesso", description: "Contrato excluído com sucesso." });
    },
    onError: (err: Error) => {
      toast({ title: "Erro", description: err.message, variant: "destructive" });
    },
  });

  const acknowledgeAlertMutation = useMutation({
    mutationFn: ({ contractId, alertId }: { contractId: string; alertId: string }) =>
      contractsApi.acknowledgeAlert(contractId, alertId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/contracts/alerts"] });
      toast({ title: "Sucesso", description: "Alerta reconhecido." });
    },
    onError: (err: Error) => {
      toast({ title: "Erro", description: err.message, variant: "destructive" });
    },
  });

  const generateAlertsMutation = useMutation({
    mutationFn: () => contractsApi.generateAlerts(),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/contracts/alerts"] });
      toast({
        title: "Sucesso",
        description: data.generatedCount > 0
          ? `${data.generatedCount} alerta(s) gerado(s) com sucesso.`
          : "Nenhum novo alerta a ser gerado.",
      });
    },
    onError: (err: Error) => {
      toast({ title: "Erro", description: err.message, variant: "destructive" });
    },
  });

  const addProductMutation = useMutation({
    mutationFn: ({ contractId, data }: { contractId: string; data: any }) =>
      contractsApi.addProduct(contractId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/contracts", selectedContract?.id, "products"] });
      setAddProductDialogOpen(false);
      setNewProductData({ productId: "", contractPrice: "", maxQuantity: "" });
      toast({ title: "Sucesso", description: "Produto adicionado ao contrato." });
    },
    onError: (err: Error) => {
      toast({ title: "Erro", description: err.message, variant: "destructive" });
    },
  });

  const removeProductMutation = useMutation({
    mutationFn: ({ contractId, productId }: { contractId: string; productId: string }) =>
      contractsApi.removeProduct(contractId, productId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/contracts", selectedContract?.id, "products"] });
      toast({ title: "Sucesso", description: "Produto removido do contrato." });
    },
    onError: (err: Error) => {
      toast({ title: "Erro", description: err.message, variant: "destructive" });
    },
  });

  function resetForm() {
    setFormData({
      contractNumber: "",
      title: "",
      supplierId: "",
      startDate: undefined,
      endDate: undefined,
      paymentTerms: "",
      deliveryTerms: "",
      status: "draft",
      blockOnExpiry: true,
      alertDays: [30, 15, 7],
    });
  }

  function handleEdit(contract: Contract) {
    setSelectedContract(contract);
    setFormData({
      contractNumber: contract.contractNumber,
      title: contract.title,
      supplierId: contract.supplierId,
      startDate: new Date(contract.startDate),
      endDate: new Date(contract.endDate),
      paymentTerms: contract.paymentTerms || "",
      deliveryTerms: contract.deliveryTerms || "",
      status: contract.status,
      blockOnExpiry: contract.blockOnExpiry ?? true,
      alertDays: contract.alertDays || [30, 15, 7],
    });
    setEditDialogOpen(true);
  }

  function handleView(contract: Contract) {
    setSelectedContract(contract);
    setDetailDialogOpen(true);
  }

  function handleDelete(contract: Contract) {
    setSelectedContract(contract);
    setDeleteDialogOpen(true);
  }

  function handleCreate() {
    if (!formData.startDate || !formData.endDate) {
      toast({ title: "Erro", description: "Selecione as datas de início e fim.", variant: "destructive" });
      return;
    }
    createMutation.mutate({
      contractNumber: formData.contractNumber,
      title: formData.title,
      supplierId: formData.supplierId,
      startDate: formData.startDate.toISOString(),
      endDate: formData.endDate.toISOString(),
      paymentTerms: formData.paymentTerms,
      deliveryTerms: formData.deliveryTerms,
      status: formData.status,
      blockOnExpiry: formData.blockOnExpiry,
      alertDays: formData.alertDays,
    });
  }

  function handleUpdate() {
    if (!selectedContract || !formData.startDate || !formData.endDate) return;
    updateMutation.mutate({
      id: selectedContract.id,
      data: {
        contractNumber: formData.contractNumber,
        title: formData.title,
        supplierId: formData.supplierId,
        startDate: formData.startDate.toISOString(),
        endDate: formData.endDate.toISOString(),
        paymentTerms: formData.paymentTerms,
        deliveryTerms: formData.deliveryTerms,
        status: formData.status,
        blockOnExpiry: formData.blockOnExpiry,
        alertDays: formData.alertDays,
      },
    });
  }

  const filteredContracts = contracts
    .filter((contract: Contract) => {
      const matchesSearch =
        !searchQuery ||
        contract.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        contract.contractNumber.toLowerCase().includes(searchQuery.toLowerCase());

      let matchesStatus = true;
      if (statusFilter !== "all") {
        const contractStatus = getContractStatus(contract).status;
        matchesStatus = contractStatus === statusFilter;
      }

      const matchesSupplier = supplierFilter === "all" || contract.supplierId === supplierFilter;

      return matchesSearch && matchesStatus && matchesSupplier;
    })
    .sort((a: Contract, b: Contract) => {
      const [field, direction] = sortBy.split("_");
      let comparison = 0;

      if (field === "endDate") {
        comparison = new Date(a.endDate).getTime() - new Date(b.endDate).getTime();
      } else if (field === "startDate") {
        comparison = new Date(a.startDate).getTime() - new Date(b.startDate).getTime();
      } else if (field === "title") {
        comparison = a.title.localeCompare(b.title);
      }

      return direction === "desc" ? -comparison : comparison;
    });

  const totalPages = Math.ceil(filteredContracts.length / itemsPerPage);
  const paginatedContracts = filteredContracts.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const filteredAlerts = alerts.filter((alert: ContractAlert) => {
    if (alertsFilter === "unacknowledged") {
      return !alert.acknowledgedAt;
    }
    return true;
  });

  const unacknowledgedCount = alerts.filter((a: ContractAlert) => !a.acknowledgedAt).length;

  return (
    <div className="space-y-6 p-6" data-testid="contracts-page">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-heading font-bold text-foreground">Contratos de Fornecedores</h1>
          <p className="text-muted-foreground">
            Gerencie contratos, acompanhe vencimentos e receba alertas.
          </p>
        </div>
        <Button
          className="gap-2 bg-[#003467] text-white hover:bg-[#002850]"
          onClick={() => {
            resetForm();
            setCreateDialogOpen(true);
          }}
          data-testid="btn-create-contract"
        >
          <Plus className="h-4 w-4" />
          Novo Contrato
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="border-l-4 border-l-yellow-500" data-testid="card-expiring-30">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Vencendo em 30 dias
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <span className="text-3xl font-bold">{expiringIn30.length}</span>
              <Clock className="h-8 w-8 text-yellow-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-orange-500" data-testid="card-expiring-15">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Vencendo em 15 dias
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <span className="text-3xl font-bold">{expiringIn15.length}</span>
              <AlertTriangle className="h-8 w-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-red-500" data-testid="card-expiring-7">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Vencendo em 7 dias
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <span className="text-3xl font-bold">{expiringIn7.length}</span>
              <AlertTriangle className="h-8 w-8 text-red-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="contracts" className="space-y-4">
        <TabsList>
          <TabsTrigger value="contracts" data-testid="tab-contracts">
            <FileText className="h-4 w-4 mr-2" />
            Contratos
          </TabsTrigger>
          <TabsTrigger value="alerts" data-testid="tab-alerts" className="relative">
            <Bell className="h-4 w-4 mr-2" />
            Alertas
            {unacknowledgedCount > 0 && (
              <Badge variant="destructive" className="ml-2 h-5 w-5 p-0 flex items-center justify-center text-xs">
                {unacknowledgedCount}
              </Badge>
            )}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="contracts" className="space-y-4">
          <Card className="shadow-sm">
            <CardContent className="p-4">
              <div className="flex flex-col lg:flex-row items-start lg:items-center gap-4">
                <div className="relative flex-1 w-full">
                  <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Buscar por título ou código..."
                    className="pl-9"
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setCurrentPage(1);
                    }}
                    data-testid="input-search-contracts"
                  />
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Select value={statusFilter} onValueChange={(v) => { setStatusFilter(v); setCurrentPage(1); }}>
                    <SelectTrigger className="w-[160px]" data-testid="select-status-filter">
                      <SelectValue placeholder="Status" />
                    </SelectTrigger>
                    <SelectContent>
                      {CONTRACT_STATUSES.map((s) => (
                        <SelectItem key={s.value} value={s.value}>
                          {s.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <Select value={supplierFilter} onValueChange={(v) => { setSupplierFilter(v); setCurrentPage(1); }}>
                    <SelectTrigger className="w-[180px]" data-testid="select-supplier-filter">
                      <SelectValue placeholder="Fornecedor" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Todos Fornecedores</SelectItem>
                      {suppliers.map((s: Supplier) => (
                        <SelectItem key={s.id} value={s.id}>
                          {s.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <Select value={sortBy} onValueChange={setSortBy}>
                    <SelectTrigger className="w-[200px]" data-testid="select-sort">
                      <ArrowUpDown className="h-4 w-4 mr-2" />
                      <SelectValue placeholder="Ordenar" />
                    </SelectTrigger>
                    <SelectContent>
                      {SORT_OPTIONS.map((o) => (
                        <SelectItem key={o.value} value={o.value}>
                          {o.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-sm">
            <CardContent className="p-0">
              {loadingContracts ? (
                <div className="flex items-center justify-center p-8">
                  <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                </div>
              ) : paginatedContracts.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>Nenhum contrato encontrado.</p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Código</TableHead>
                      <TableHead>Título</TableHead>
                      <TableHead>Fornecedor</TableHead>
                      <TableHead>Período</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Produtos</TableHead>
                      <TableHead className="text-right">Ações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {paginatedContracts.map((contract: Contract) => {
                      const status = getContractStatus(contract);
                      const supplier = suppliers.find((s: Supplier) => s.id === contract.supplierId);
                      const daysUntilExpiry = differenceInDays(new Date(contract.endDate), new Date());

                      return (
                        <TableRow key={contract.id} data-testid={`contract-row-${contract.id}`}>
                          <TableCell className="font-mono text-sm">{contract.contractNumber}</TableCell>
                          <TableCell className="font-medium">{contract.title}</TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <Building2 className="h-4 w-4 text-muted-foreground" />
                              {supplier?.name || contract.supplierId}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="text-sm">
                              <div>{format(new Date(contract.startDate), "dd/MM/yyyy", { locale: ptBR })}</div>
                              <div className="text-muted-foreground">
                                até {format(new Date(contract.endDate), "dd/MM/yyyy", { locale: ptBR })}
                              </div>
                              {status.status !== "expired" && status.status !== "draft" && (
                                <div className={cn(
                                  "text-xs mt-1",
                                  daysUntilExpiry <= 7 ? "text-red-600" :
                                  daysUntilExpiry <= 15 ? "text-orange-600" :
                                  daysUntilExpiry <= 30 ? "text-yellow-600" : "text-green-600"
                                )}>
                                  {daysUntilExpiry} dias restantes
                                </div>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex flex-col gap-1">
                              <Badge variant={status.variant} data-testid={`badge-status-${contract.id}`}>{status.label}</Badge>
                              {status.blocked && (
                                <Badge variant="destructive" className="text-xs gap-1" data-testid={`badge-blocked-${contract.id}`}>
                                  <X className="h-3 w-3" />
                                  Bloqueado
                                </Badge>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-1">
                              <Package className="h-4 w-4 text-muted-foreground" />
                              {contract.productCount || 0}
                            </div>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-1">
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleView(contract)}
                                data-testid={`btn-view-${contract.id}`}
                              >
                                <Eye className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleEdit(contract)}
                                data-testid={`btn-edit-${contract.id}`}
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleDelete(contract)}
                                data-testid={`btn-delete-${contract.id}`}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              )}
            </CardContent>
            {totalPages > 1 && (
              <div className="flex items-center justify-between p-4 border-t">
                <p className="text-sm text-muted-foreground">
                  Mostrando {(currentPage - 1) * itemsPerPage + 1} a{" "}
                  {Math.min(currentPage * itemsPerPage, filteredContracts.length)} de{" "}
                  {filteredContracts.length} contratos
                </p>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(currentPage - 1)}
                    disabled={currentPage === 1}
                    data-testid="btn-prev-page"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <span className="text-sm">
                    Página {currentPage} de {totalPages}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    data-testid="btn-next-page"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}
          </Card>
        </TabsContent>

        <TabsContent value="alerts" className="space-y-4">
          <Card className="shadow-sm">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Alertas de Contratos</CardTitle>
                  <CardDescription>
                    Alertas para contratos próximos do vencimento
                  </CardDescription>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    className="gap-2 bg-[#003467] text-white hover:bg-[#002850]"
                    onClick={() => generateAlertsMutation.mutate()}
                    disabled={generateAlertsMutation.isPending}
                    data-testid="btn-generate-alerts"
                  >
                    {generateAlertsMutation.isPending ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Bell className="h-4 w-4" />
                    )}
                    Gerar Alertas
                  </Button>
                  <Select value={alertsFilter} onValueChange={(v) => setAlertsFilter(v as any)}>
                    <SelectTrigger className="w-[180px]" data-testid="select-alerts-filter">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Todos os Alertas</SelectItem>
                      <SelectItem value="unacknowledged">Não Reconhecidos</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {loadingAlerts ? (
                <div className="flex items-center justify-center p-8">
                  <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                </div>
              ) : filteredAlerts.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <Bell className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>Nenhum alerta encontrado.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredAlerts.map((alert: ContractAlert) => {
                    const daysRemaining = alert.daysUntilExpiry ?? 0;
                    const contractTitle = alert.contract?.title || `Contrato ${alert.contractId.slice(0, 8)}`;
                    const contractNumber = alert.contract?.contractNumber || "";
                    const expiryDate = alert.contract?.endDate;
                    const isAcknowledged = !!alert.acknowledgedAt;

                    return (
                      <Alert
                        key={alert.id}
                        className={cn(
                          "border-l-4",
                          getAlertUrgencyColor(daysRemaining),
                          isAcknowledged && "opacity-60"
                        )}
                        data-testid={`alert-${alert.id}`}
                      >
                        <AlertTriangle className="h-4 w-4" />
                        <AlertTitle className="flex items-center justify-between">
                          <span>{contractTitle}</span>
                          <Badge variant={getAlertBadgeVariant(daysRemaining)}>
                            {daysRemaining > 0 ? `${daysRemaining} dias` : "Vencido"}
                          </Badge>
                        </AlertTitle>
                        <AlertDescription className="mt-2">
                          <div className="flex items-center justify-between">
                            <div>
                              <p>
                                {alert.alertType === "expired" 
                                  ? `Contrato ${contractNumber} expirou` 
                                  : `Contrato ${contractNumber} vence em ${daysRemaining} dias`}
                              </p>
                              {expiryDate && (
                                <p className="text-sm mt-1">
                                  Data de vencimento: {format(new Date(expiryDate), "dd/MM/yyyy", { locale: ptBR })}
                                </p>
                              )}
                            </div>
                            {!isAcknowledged && (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => acknowledgeAlertMutation.mutate({
                                  contractId: alert.contractId,
                                  alertId: alert.id,
                                })}
                                data-testid={`btn-acknowledge-${alert.id}`}
                              >
                                <Check className="h-4 w-4 mr-1" />
                                Reconhecer
                              </Button>
                            )}
                            {isAcknowledged && (
                              <Badge variant="secondary">
                                <BellOff className="h-3 w-3 mr-1" />
                                Reconhecido
                              </Badge>
                            )}
                          </div>
                        </AlertDescription>
                      </Alert>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Novo Contrato</DialogTitle>
            <DialogDescription>
              Crie um novo contrato de fornecedor.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Número do Contrato *</Label>
                <Input
                  value={formData.contractNumber}
                  onChange={(e) => setFormData({ ...formData, contractNumber: e.target.value })}
                  placeholder="CTR-2026-001"
                  data-testid="input-contract-number"
                />
              </div>
              <div>
                <Label>Status</Label>
                <Select value={formData.status} onValueChange={(v) => setFormData({ ...formData, status: v as any })}>
                  <SelectTrigger data-testid="select-status">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="draft">Rascunho</SelectItem>
                    <SelectItem value="active">Ativo</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <Label>Título *</Label>
              <Input
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="Título do contrato"
                data-testid="input-title"
              />
            </div>
            <div>
              <Label>Fornecedor *</Label>
              <Select value={formData.supplierId} onValueChange={(v) => setFormData({ ...formData, supplierId: v })}>
                <SelectTrigger data-testid="select-supplier">
                  <SelectValue placeholder="Selecione um fornecedor" />
                </SelectTrigger>
                <SelectContent>
                  {suppliers.map((s: Supplier) => (
                    <SelectItem key={s.id} value={s.id}>
                      {s.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Data Início *</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full justify-start text-left font-normal",
                        !formData.startDate && "text-muted-foreground"
                      )}
                      data-testid="input-start-date"
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {formData.startDate
                        ? format(formData.startDate, "dd/MM/yyyy", { locale: ptBR })
                        : "Selecionar"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={formData.startDate}
                      onSelect={(date) => setFormData({ ...formData, startDate: date })}
                      locale={ptBR}
                    />
                  </PopoverContent>
                </Popover>
              </div>
              <div>
                <Label>Data Fim *</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full justify-start text-left font-normal",
                        !formData.endDate && "text-muted-foreground"
                      )}
                      data-testid="input-end-date"
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {formData.endDate
                        ? format(formData.endDate, "dd/MM/yyyy", { locale: ptBR })
                        : "Selecionar"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={formData.endDate}
                      onSelect={(date) => setFormData({ ...formData, endDate: date })}
                      locale={ptBR}
                    />
                  </PopoverContent>
                </Popover>
              </div>
            </div>
            <div>
              <Label>Condições de Pagamento</Label>
              <Textarea
                value={formData.paymentTerms}
                onChange={(e) => setFormData({ ...formData, paymentTerms: e.target.value })}
                placeholder="Ex: 30/60/90 dias"
                rows={3}
                data-testid="input-payment-terms"
              />
            </div>
            <div>
              <Label>Condições de Entrega</Label>
              <Textarea
                value={formData.deliveryTerms}
                onChange={(e) => setFormData({ ...formData, deliveryTerms: e.target.value })}
                placeholder="Ex: CIF, FOB, prazos de entrega"
                rows={3}
                data-testid="input-delivery-terms"
              />
            </div>
            <div className="border rounded-lg p-4 space-y-4 bg-muted/30">
              <h4 className="text-sm font-semibold text-foreground">Configurações de Alerta (RF-95)</h4>
              <div className="flex items-center justify-between">
                <div>
                  <Label>Bloquear ao Vencer</Label>
                  <p className="text-xs text-muted-foreground">Impede compras quando o contrato estiver vencido</p>
                </div>
                <Switch
                  checked={formData.blockOnExpiry}
                  onCheckedChange={(checked) => setFormData({ ...formData, blockOnExpiry: checked })}
                  data-testid="switch-block-on-expiry"
                />
              </div>
              <div>
                <Label>Dias de Alerta</Label>
                <p className="text-xs text-muted-foreground mb-2">Notificações enviadas antes do vencimento</p>
                <div className="flex items-center gap-2">
                  {[30, 15, 7].map((day) => (
                    <Button
                      key={day}
                      type="button"
                      size="sm"
                      variant={formData.alertDays.includes(day) ? "default" : "outline"}
                      className={formData.alertDays.includes(day) ? "bg-[#003467] hover:bg-[#002850]" : ""}
                      onClick={() => {
                        const newDays = formData.alertDays.includes(day)
                          ? formData.alertDays.filter(d => d !== day)
                          : [...formData.alertDays, day].sort((a, b) => b - a);
                        setFormData({ ...formData, alertDays: newDays });
                      }}
                      data-testid={`btn-alert-day-${day}`}
                    >
                      {day} dias
                    </Button>
                  ))}
                </div>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateDialogOpen(false)}>
              Cancelar
            </Button>
            <Button
              onClick={handleCreate}
              disabled={!formData.contractNumber || !formData.title || !formData.supplierId || createMutation.isPending}
              className="bg-[#003467] text-white hover:bg-[#002850]"
              data-testid="btn-save-contract"
            >
              {createMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Criar Contrato
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Editar Contrato</DialogTitle>
            <DialogDescription>
              Atualize os dados do contrato.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Número do Contrato *</Label>
                <Input
                  value={formData.contractNumber}
                  onChange={(e) => setFormData({ ...formData, contractNumber: e.target.value })}
                  data-testid="input-edit-contract-number"
                />
              </div>
              <div>
                <Label>Status</Label>
                <Select value={formData.status} onValueChange={(v) => setFormData({ ...formData, status: v as any })}>
                  <SelectTrigger data-testid="select-edit-status">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="draft">Rascunho</SelectItem>
                    <SelectItem value="active">Ativo</SelectItem>
                    <SelectItem value="expiring">Vencendo</SelectItem>
                    <SelectItem value="expired">Vencido</SelectItem>
                    <SelectItem value="cancelled">Cancelado</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <Label>Título *</Label>
              <Input
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                data-testid="input-edit-title"
              />
            </div>
            <div>
              <Label>Fornecedor *</Label>
              <Select value={formData.supplierId} onValueChange={(v) => setFormData({ ...formData, supplierId: v })}>
                <SelectTrigger data-testid="select-edit-supplier">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {suppliers.map((s: Supplier) => (
                    <SelectItem key={s.id} value={s.id}>
                      {s.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Data Início *</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full justify-start text-left font-normal",
                        !formData.startDate && "text-muted-foreground"
                      )}
                      data-testid="input-edit-start-date"
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {formData.startDate
                        ? format(formData.startDate, "dd/MM/yyyy", { locale: ptBR })
                        : "Selecionar"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={formData.startDate}
                      onSelect={(date) => setFormData({ ...formData, startDate: date })}
                      locale={ptBR}
                    />
                  </PopoverContent>
                </Popover>
              </div>
              <div>
                <Label>Data Fim *</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full justify-start text-left font-normal",
                        !formData.endDate && "text-muted-foreground"
                      )}
                      data-testid="input-edit-end-date"
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {formData.endDate
                        ? format(formData.endDate, "dd/MM/yyyy", { locale: ptBR })
                        : "Selecionar"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={formData.endDate}
                      onSelect={(date) => setFormData({ ...formData, endDate: date })}
                      locale={ptBR}
                    />
                  </PopoverContent>
                </Popover>
              </div>
            </div>
            <div>
              <Label>Condições de Pagamento</Label>
              <Textarea
                value={formData.paymentTerms}
                onChange={(e) => setFormData({ ...formData, paymentTerms: e.target.value })}
                rows={3}
                data-testid="input-edit-payment-terms"
              />
            </div>
            <div>
              <Label>Condições de Entrega</Label>
              <Textarea
                value={formData.deliveryTerms}
                onChange={(e) => setFormData({ ...formData, deliveryTerms: e.target.value })}
                rows={3}
                data-testid="input-edit-delivery-terms"
              />
            </div>
            <div className="border rounded-lg p-4 space-y-4 bg-muted/30">
              <h4 className="text-sm font-semibold text-foreground">Configurações de Alerta (RF-95)</h4>
              <div className="flex items-center justify-between">
                <div>
                  <Label>Bloquear ao Vencer</Label>
                  <p className="text-xs text-muted-foreground">Impede compras quando o contrato estiver vencido</p>
                </div>
                <Switch
                  checked={formData.blockOnExpiry}
                  onCheckedChange={(checked) => setFormData({ ...formData, blockOnExpiry: checked })}
                  data-testid="switch-edit-block-on-expiry"
                />
              </div>
              <div>
                <Label>Dias de Alerta</Label>
                <p className="text-xs text-muted-foreground mb-2">Notificações enviadas antes do vencimento</p>
                <div className="flex items-center gap-2">
                  {[30, 15, 7].map((day) => (
                    <Button
                      key={day}
                      type="button"
                      size="sm"
                      variant={formData.alertDays.includes(day) ? "default" : "outline"}
                      className={formData.alertDays.includes(day) ? "bg-[#003467] hover:bg-[#002850]" : ""}
                      onClick={() => {
                        const newDays = formData.alertDays.includes(day)
                          ? formData.alertDays.filter(d => d !== day)
                          : [...formData.alertDays, day].sort((a, b) => b - a);
                        setFormData({ ...formData, alertDays: newDays });
                      }}
                      data-testid={`btn-edit-alert-day-${day}`}
                    >
                      {day} dias
                    </Button>
                  ))}
                </div>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditDialogOpen(false)}>
              Cancelar
            </Button>
            <Button
              onClick={handleUpdate}
              disabled={updateMutation.isPending}
              className="bg-[#003467] text-white hover:bg-[#002850]"
              data-testid="btn-update-contract"
            >
              {updateMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Atualizar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={detailDialogOpen} onOpenChange={setDetailDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              {selectedContract?.title}
            </DialogTitle>
            <DialogDescription>
              Contrato: {selectedContract?.contractNumber}
            </DialogDescription>
          </DialogHeader>
          {selectedContract && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-muted-foreground">Fornecedor</Label>
                  <p className="font-medium">
                    {suppliers.find((s: Supplier) => s.id === selectedContract.supplierId)?.name || selectedContract.supplierId}
                  </p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Status</Label>
                  <div className="mt-1">
                    <Badge variant={getContractStatus(selectedContract).variant}>
                      {getContractStatus(selectedContract).label}
                    </Badge>
                  </div>
                </div>
                <div>
                  <Label className="text-muted-foreground">Data Início</Label>
                  <p className="font-medium">
                    {format(new Date(selectedContract.startDate), "dd/MM/yyyy", { locale: ptBR })}
                  </p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Data Fim</Label>
                  <p className="font-medium">
                    {format(new Date(selectedContract.endDate), "dd/MM/yyyy", { locale: ptBR })}
                  </p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Bloquear ao Vencer</Label>
                  <p className="font-medium">
                    {selectedContract.blockOnExpiry ? "Sim" : "Não"}
                  </p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Dias de Alerta</Label>
                  <p className="font-medium">
                    {(selectedContract.alertDays || [30, 15, 7]).join(", ")} dias
                  </p>
                </div>
              </div>

              {getContractStatus(selectedContract).blocked && (
                <Alert variant="destructive" data-testid="alert-contract-blocked">
                  <AlertTriangle className="h-4 w-4" />
                  <AlertTitle>Contrato Bloqueado</AlertTitle>
                  <AlertDescription>
                    Este contrato está vencido e configurado para bloquear novas compras. Renove o contrato para liberar.
                  </AlertDescription>
                </Alert>
              )}

              {selectedContract.paymentTerms && (
                <div>
                  <Label className="text-muted-foreground">Condições de Pagamento</Label>
                  <p className="mt-1 text-sm whitespace-pre-wrap bg-muted/50 p-3 rounded-md">
                    {selectedContract.paymentTerms}
                  </p>
                </div>
              )}

              {selectedContract.deliveryTerms && (
                <div>
                  <Label className="text-muted-foreground">Condições de Entrega</Label>
                  <p className="mt-1 text-sm whitespace-pre-wrap bg-muted/50 p-3 rounded-md">
                    {selectedContract.deliveryTerms}
                  </p>
                </div>
              )}

              <div>
                <div className="flex items-center justify-between mb-3">
                  <Label className="text-muted-foreground">Produtos do Contrato</Label>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setAddProductDialogOpen(true)}
                    data-testid="btn-add-product"
                  >
                    <Plus className="h-4 w-4 mr-1" />
                    Adicionar Produto
                  </Button>
                </div>
                {contractProducts.length === 0 ? (
                  <div className="text-center py-6 text-muted-foreground bg-muted/30 rounded-md">
                    <Package className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    <p>Nenhum produto vinculado a este contrato.</p>
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>SKU</TableHead>
                        <TableHead>Produto</TableHead>
                        <TableHead>Preço Contrato</TableHead>
                        <TableHead>Qtd Máxima</TableHead>
                        <TableHead></TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {contractProducts.map((product: ContractProduct) => (
                        <TableRow key={product.id} data-testid={`product-row-${product.id}`}>
                          <TableCell className="font-mono text-sm">{product.product?.sku || product.productId.slice(0, 8)}</TableCell>
                          <TableCell>{product.product?.name || "Produto"}</TableCell>
                          <TableCell>
                            {new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(parseFloat(product.contractPrice))}
                          </TableCell>
                          <TableCell>{product.maxQuantity ?? "-"}</TableCell>
                          <TableCell>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => {
                                if (confirm("Remover este produto do contrato?")) {
                                  removeProductMutation.mutate({
                                    contractId: selectedContract.id,
                                    productId: product.id,
                                  });
                                }
                              }}
                              data-testid={`btn-remove-product-${product.id}`}
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setDetailDialogOpen(false)}>
              Fechar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={addProductDialogOpen} onOpenChange={setAddProductDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Adicionar Produto ao Contrato</DialogTitle>
            <DialogDescription>
              Vincule um produto a este contrato com preço especial.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Produto *</Label>
              <Select
                value={newProductData.productId}
                onValueChange={(value) => setNewProductData({ ...newProductData, productId: value })}
              >
                <SelectTrigger data-testid="select-product-id">
                  <SelectValue placeholder="Selecione um produto do catálogo" />
                </SelectTrigger>
                <SelectContent>
                  {catalogProducts.map((p: CatalogProduct) => (
                    <SelectItem key={p.id} value={p.id}>
                      {p.sku ? `[${p.sku}] ` : ""}{p.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Preço Contrato (R$) *</Label>
                <Input
                  type="number"
                  step="0.01"
                  value={newProductData.contractPrice}
                  onChange={(e) => setNewProductData({ ...newProductData, contractPrice: e.target.value })}
                  placeholder="0.00"
                  data-testid="input-product-price"
                />
              </div>
              <div>
                <Label>Quantidade Máxima</Label>
                <Input
                  type="number"
                  value={newProductData.maxQuantity}
                  onChange={(e) => setNewProductData({ ...newProductData, maxQuantity: e.target.value })}
                  placeholder="Sem limite"
                  data-testid="input-product-max-qty"
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAddProductDialogOpen(false)}>
              Cancelar
            </Button>
            <Button
              onClick={() => {
                if (selectedContract) {
                  addProductMutation.mutate({
                    contractId: selectedContract.id,
                    data: {
                      productId: newProductData.productId,
                      contractPrice: newProductData.contractPrice,
                      maxQuantity: newProductData.maxQuantity ? parseInt(newProductData.maxQuantity) : undefined,
                    },
                  });
                }
              }}
              disabled={!newProductData.productId || !newProductData.contractPrice || addProductMutation.isPending}
              className="bg-[#003467] text-white hover:bg-[#002850]"
              data-testid="btn-save-product"
            >
              {addProductMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Adicionar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir Contrato</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir o contrato "{selectedContract?.title}"? Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => selectedContract && deleteMutation.mutate(selectedContract.id)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              data-testid="btn-confirm-delete"
            >
              {deleteMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
