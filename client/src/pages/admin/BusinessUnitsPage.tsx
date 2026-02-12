import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Plus, Search, Filter, Loader2, Building2, DollarSign, TrendingUp, BarChart3, ArrowLeftRight } from "lucide-react";
import { businessUnitsApi, usersApi, type BusinessUnit } from "@/lib/api";
import BusinessUnitTree from "@/components/business-units/BusinessUnitTree";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";

const UNIT_TYPES = [
  { value: "matriz", label: "Matriz" },
  { value: "filial", label: "Filial" },
  { value: "departamento", label: "Departamento" },
  { value: "projeto", label: "Projeto" },
];

export default function BusinessUnitsPage() {
  const { toast } = useToast();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const organizationId = (user as any)?.organizationId;

  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState<string>("all");
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedUnit, setSelectedUnit] = useState<BusinessUnit | null>(null);

  const [formData, setFormData] = useState({
    name: "",
    code: "",
    type: "departamento" as BusinessUnit["type"],
    parentId: "",
    address: "",
    managerId: "",
  });

  const { data: consolidatedDashboard } = useQuery({
    queryKey: ["/api/business-units/consolidated-dashboard"],
    queryFn: async () => {
      const res = await fetch("/api/business-units/consolidated-dashboard", { credentials: "include" });
      if (!res.ok) return null;
      return res.json();
    },
  });

  const { data: hierarchy = [], isLoading } = useQuery({
    queryKey: ["/api/business-units/hierarchy"],
    queryFn: () => businessUnitsApi.getHierarchy(),
  });

  const { data: allUnits = [] } = useQuery({
    queryKey: ["/api/business-units"],
    queryFn: () => businessUnitsApi.list(),
  });

  const { data: users = [] } = useQuery({
    queryKey: ["/api/users"],
    queryFn: async () => {
      if (!organizationId) return [];
      const res = await fetch(`/api/users?organizationId=${organizationId}`, { credentials: "include" });
      if (!res.ok) return [];
      return res.json();
    },
    enabled: !!organizationId,
  });

  const createMutation = useMutation({
    mutationFn: (data: Partial<BusinessUnit>) => businessUnitsApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/business-units"] });
      queryClient.invalidateQueries({ queryKey: ["/api/business-units/hierarchy"] });
      setCreateDialogOpen(false);
      resetForm();
      toast({ title: "Sucesso", description: "Unidade criada com sucesso." });
    },
    onError: (err: Error) => {
      toast({ title: "Erro", description: err.message, variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<BusinessUnit> }) => businessUnitsApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/business-units"] });
      queryClient.invalidateQueries({ queryKey: ["/api/business-units/hierarchy"] });
      setEditDialogOpen(false);
      setSelectedUnit(null);
      resetForm();
      toast({ title: "Sucesso", description: "Unidade atualizada com sucesso." });
    },
    onError: (err: Error) => {
      toast({ title: "Erro", description: err.message, variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => businessUnitsApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/business-units"] });
      queryClient.invalidateQueries({ queryKey: ["/api/business-units/hierarchy"] });
      setDeleteDialogOpen(false);
      setSelectedUnit(null);
      toast({ title: "Sucesso", description: "Unidade excluída com sucesso." });
    },
    onError: (err: Error) => {
      toast({ title: "Erro", description: err.message, variant: "destructive" });
    },
  });

  function resetForm() {
    setFormData({
      name: "",
      code: "",
      type: "departamento",
      parentId: "",
      address: "",
      managerId: "",
    });
  }

  function handleEdit(unit: BusinessUnit) {
    setSelectedUnit(unit);
    setFormData({
      name: unit.name,
      code: unit.code,
      type: unit.type,
      parentId: unit.parentId || "",
      address: unit.address || "",
      managerId: unit.managerId || "",
    });
    setEditDialogOpen(true);
  }

  function handleDelete(unit: BusinessUnit) {
    setSelectedUnit(unit);
    setDeleteDialogOpen(true);
  }

  function handleCreate() {
    createMutation.mutate({
      name: formData.name,
      code: formData.code,
      type: formData.type,
      parentId: formData.parentId || null,
      address: formData.address || undefined,
      managerId: formData.managerId || undefined,
    });
  }

  function handleUpdate() {
    if (!selectedUnit) return;
    updateMutation.mutate({
      id: selectedUnit.id,
      data: {
        name: formData.name,
        code: formData.code,
        type: formData.type,
        parentId: formData.parentId || null,
        address: formData.address || undefined,
        managerId: formData.managerId || undefined,
      },
    });
  }

  function filterHierarchy(units: BusinessUnit[], query: string, type: string): BusinessUnit[] {
    return units
      .map((unit) => {
        const matchesQuery =
          !query ||
          unit.name.toLowerCase().includes(query.toLowerCase()) ||
          unit.code.toLowerCase().includes(query.toLowerCase());
        const matchesType = type === "all" || unit.type === type;

        const filteredChildren = unit.children ? filterHierarchy(unit.children, query, type) : [];

        if ((matchesQuery && matchesType) || filteredChildren.length > 0) {
          return { ...unit, children: filteredChildren };
        }
        return null;
      })
      .filter(Boolean) as BusinessUnit[];
  }

  const filteredHierarchy = filterHierarchy(hierarchy, searchQuery, filterType);

  return (
    <div className="space-y-6" data-testid="business-units-page">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-heading font-bold text-foreground">Unidades de Negócio</h1>
          <p className="text-muted-foreground">
            Gerencie a estrutura organizacional, hierarquia e orçamentos por unidade.
          </p>
        </div>
        <Button
          className="gap-2 bg-[#003467] text-white hover:bg-[#002850]"
          onClick={() => {
            resetForm();
            setCreateDialogOpen(true);
          }}
          data-testid="btn-create-unit"
        >
          <Plus className="h-4 w-4" />
          Nova Unidade
        </Button>
      </div>

      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 bg-card p-4 rounded-lg border shadow-sm">
        <div className="relative flex-1 w-full sm:w-auto">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar por nome ou código..."
            className="pl-9"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            data-testid="input-search-units"
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-muted-foreground" />
          <Select value={filterType} onValueChange={setFilterType}>
            <SelectTrigger className="w-[180px]" data-testid="select-filter-type">
              <SelectValue placeholder="Filtrar por tipo" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos os Tipos</SelectItem>
              {UNIT_TYPES.map((type) => (
                <SelectItem key={type.value} value={type.value}>
                  {type.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {consolidatedDashboard && (
        <div data-testid="consolidated-dashboard" className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
            <Card data-testid="kpi-total-units">
              <CardContent className="pt-6">
                <div className="flex items-center gap-2 mb-2">
                  <Building2 className="h-4 w-4 text-blue-600" />
                  <span className="text-sm text-muted-foreground">Total de Unidades</span>
                </div>
                <p className="text-2xl font-bold">{consolidatedDashboard.totalUnits}</p>
              </CardContent>
            </Card>
            <Card data-testid="kpi-total-budget">
              <CardContent className="pt-6">
                <div className="flex items-center gap-2 mb-2">
                  <DollarSign className="h-4 w-4 text-green-600" />
                  <span className="text-sm text-muted-foreground">Orçamento Total</span>
                </div>
                <p className="text-2xl font-bold">{new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(consolidatedDashboard.budget?.total || 0)}</p>
              </CardContent>
            </Card>
            <Card data-testid="kpi-total-spent">
              <CardContent className="pt-6">
                <div className="flex items-center gap-2 mb-2">
                  <TrendingUp className="h-4 w-4 text-red-600" />
                  <span className="text-sm text-muted-foreground">Gasto Total</span>
                </div>
                <p className="text-2xl font-bold">{new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(consolidatedDashboard.budget?.spent || 0)}</p>
              </CardContent>
            </Card>
            <Card data-testid="kpi-utilization">
              <CardContent className="pt-6">
                <div className="flex items-center gap-2 mb-2">
                  <BarChart3 className="h-4 w-4 text-purple-600" />
                  <span className="text-sm text-muted-foreground">Utilização</span>
                </div>
                <p className="text-2xl font-bold">{consolidatedDashboard.budget?.utilizationPercent || 0}%</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-2 mb-2">
                  <BarChart3 className="h-4 w-4 text-amber-600" />
                  <span className="text-sm text-muted-foreground">Requisições</span>
                </div>
                <p className="text-2xl font-bold">{consolidatedDashboard.requests?.total || 0}</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-2 mb-2">
                  <ArrowLeftRight className="h-4 w-4 text-indigo-600" />
                  <span className="text-sm text-muted-foreground">Transferências Pendentes</span>
                </div>
                <p className="text-2xl font-bold">{consolidatedDashboard.transfers?.pending || 0}</p>
              </CardContent>
            </Card>
          </div>

          {consolidatedDashboard.byLevel && consolidatedDashboard.byLevel.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Detalhamento por Nível</CardTitle>
              </CardHeader>
              <CardContent>
                <Table data-testid="level-breakdown-table">
                  <TableHeader>
                    <TableRow>
                      <TableHead>Tipo</TableHead>
                      <TableHead>Unidades</TableHead>
                      <TableHead>Orçamento</TableHead>
                      <TableHead>Gasto</TableHead>
                      <TableHead>Utilização</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {consolidatedDashboard.byLevel.map((level: any) => (
                      <TableRow key={level.type}>
                        <TableCell className="font-medium">{level.name || level.type}</TableCell>
                        <TableCell>{level.count}</TableCell>
                        <TableCell>{new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(level.budget || 0)}</TableCell>
                        <TableCell>{new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(level.spent || 0)}</TableCell>
                        <TableCell>{level.utilizationPercent || 0}%</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      <Card className="shadow-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building2 className="h-5 w-5" />
            Hierarquia Organizacional
          </CardTitle>
          <CardDescription>
            Visualize e gerencie a estrutura de unidades de negócio
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-8" data-testid="loading-hierarchy">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <BusinessUnitTree
              units={filteredHierarchy}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          )}
        </CardContent>
      </Card>

      <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Nova Unidade de Negócio</DialogTitle>
            <DialogDescription>
              Crie uma nova unidade na estrutura organizacional.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="name">Nome *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Ex: Filial São Paulo"
                data-testid="input-unit-name"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="code">Código *</Label>
              <Input
                id="code"
                value={formData.code}
                onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                placeholder="Ex: FIL-SP"
                data-testid="input-unit-code"
              />
            </div>
            <div className="grid gap-2">
              <Label>Tipo *</Label>
              <Select
                value={formData.type}
                onValueChange={(v) => setFormData({ ...formData, type: v as BusinessUnit["type"] })}
              >
                <SelectTrigger data-testid="select-unit-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {UNIT_TYPES.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label>Unidade Pai</Label>
              <Select
                value={formData.parentId || "__none__"}
                onValueChange={(v) => setFormData({ ...formData, parentId: v === "__none__" ? "" : v })}
              >
                <SelectTrigger data-testid="select-parent-unit">
                  <SelectValue placeholder="Nenhuma (raiz)" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="__none__">Nenhuma (raiz)</SelectItem>
                  {allUnits.map((unit) => (
                    <SelectItem key={unit.id} value={unit.id}>
                      {unit.name} ({unit.code})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="address">Endereço</Label>
              <Textarea
                id="address"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                placeholder="Endereço completo da unidade"
                data-testid="input-unit-address"
              />
            </div>
            <div className="grid gap-2">
              <Label>Gestor Responsável</Label>
              <Select
                value={formData.managerId || "__none__"}
                onValueChange={(v) => setFormData({ ...formData, managerId: v === "__none__" ? "" : v })}
              >
                <SelectTrigger data-testid="select-manager">
                  <SelectValue placeholder="Selecione o gestor" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="__none__">Nenhum</SelectItem>
                  {users.map((u: any) => (
                    <SelectItem key={u.id} value={u.id}>
                      {u.name} ({u.email})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateDialogOpen(false)}>
              Cancelar
            </Button>
            <Button
              onClick={handleCreate}
              disabled={createMutation.isPending || !formData.name || !formData.code}
              className="bg-[#003467] hover:bg-[#002850]"
              data-testid="btn-confirm-create"
            >
              {createMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Criar Unidade
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Editar Unidade</DialogTitle>
            <DialogDescription>
              Atualize os dados da unidade de negócio.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="edit-name">Nome *</Label>
              <Input
                id="edit-name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                data-testid="input-edit-name"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="edit-code">Código *</Label>
              <Input
                id="edit-code"
                value={formData.code}
                onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                data-testid="input-edit-code"
              />
            </div>
            <div className="grid gap-2">
              <Label>Tipo *</Label>
              <Select
                value={formData.type}
                onValueChange={(v) => setFormData({ ...formData, type: v as BusinessUnit["type"] })}
              >
                <SelectTrigger data-testid="select-edit-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {UNIT_TYPES.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label>Unidade Pai</Label>
              <Select
                value={formData.parentId || "__none__"}
                onValueChange={(v) => setFormData({ ...formData, parentId: v === "__none__" ? "" : v })}
              >
                <SelectTrigger data-testid="select-edit-parent">
                  <SelectValue placeholder="Nenhuma (raiz)" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="__none__">Nenhuma (raiz)</SelectItem>
                  {allUnits
                    .filter((u) => u.id !== selectedUnit?.id)
                    .map((unit) => (
                      <SelectItem key={unit.id} value={unit.id}>
                        {unit.name} ({unit.code})
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="edit-address">Endereço</Label>
              <Textarea
                id="edit-address"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                data-testid="input-edit-address"
              />
            </div>
            <div className="grid gap-2">
              <Label>Gestor Responsável</Label>
              <Select
                value={formData.managerId || "__none__"}
                onValueChange={(v) => setFormData({ ...formData, managerId: v === "__none__" ? "" : v })}
              >
                <SelectTrigger data-testid="select-edit-manager">
                  <SelectValue placeholder="Selecione o gestor" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="__none__">Nenhum</SelectItem>
                  {users.map((u: any) => (
                    <SelectItem key={u.id} value={u.id}>
                      {u.name} ({u.email})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditDialogOpen(false)}>
              Cancelar
            </Button>
            <Button
              onClick={handleUpdate}
              disabled={updateMutation.isPending || !formData.name || !formData.code}
              className="bg-[#003467] hover:bg-[#002850]"
              data-testid="btn-confirm-edit"
            >
              {updateMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Salvar Alterações
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir Unidade</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir a unidade <strong>{selectedUnit?.name}</strong>?
              Esta ação não pode ser desfeita.
              {selectedUnit?.children && selectedUnit.children.length > 0 && (
                <span className="block mt-2 text-amber-600">
                  Atenção: Esta unidade possui subunidades que também serão afetadas.
                </span>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => selectedUnit && deleteMutation.mutate(selectedUnit.id)}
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
