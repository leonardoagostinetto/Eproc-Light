import { useState, useEffect } from "react";
import { useRoute, Link } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  ArrowLeft,
  Building2,
  Wallet,
  Shield,
  Users,
  ArrowRightLeft,
  Loader2,
  Plus,
  MoreHorizontal,
  Pencil,
  Trash2,
  Check,
  X,
  UserPlus,
  UserMinus,
  ArrowLeftRight,
} from "lucide-react";
import { businessUnitsApi, requestTransfersApi, requestsApi, type BusinessUnit, type UnitApprovalPolicy, type RequestTransfer, type BusinessUnitBudgetSummary } from "@/lib/api";
import UnitBudgetCard from "@/components/business-units/UnitBudgetCard";
import UnitApprovalPolicyForm from "@/components/business-units/UnitApprovalPolicyForm";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { format } from "date-fns";

const UNIT_TYPES = [
  { value: "matriz", label: "Matriz" },
  { value: "filial", label: "Filial" },
  { value: "departamento", label: "Departamento" },
  { value: "projeto", label: "Projeto" },
];

function getTypeBadgeStyle(type: string) {
  switch (type) {
    case "matriz":
      return "bg-[#003467] text-white";
    case "filial":
      return "bg-blue-100 text-blue-700";
    case "departamento":
      return "bg-purple-100 text-purple-700";
    case "projeto":
      return "bg-amber-100 text-amber-700";
    default:
      return "bg-gray-100 text-gray-700";
  }
}

function getTransferStatusBadge(status: string) {
  switch (status) {
    case "pending":
      return <Badge variant="outline" className="bg-amber-50 text-amber-700">Pendente</Badge>;
    case "approved":
      return <Badge variant="outline" className="bg-green-50 text-green-700">Aprovado</Badge>;
    case "rejected":
      return <Badge variant="outline" className="bg-red-50 text-red-700">Rejeitado</Badge>;
    default:
      return <Badge variant="outline">{status}</Badge>;
  }
}

export default function BusinessUnitDetailPage() {
  const [, params] = useRoute("/admin/business-units/:id");
  const unitId = params?.id || "";
  const { toast } = useToast();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const organizationId = (user as any)?.organizationId;

  const [activeTab, setActiveTab] = useState("details");
  const [editMode, setEditMode] = useState(false);
  const [policyFormOpen, setPolicyFormOpen] = useState(false);
  const [selectedPolicy, setSelectedPolicy] = useState<UnitApprovalPolicy | null>(null);
  const [addUserDialogOpen, setAddUserDialogOpen] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState("");
  const [transferDialogOpen, setTransferDialogOpen] = useState(false);
  const [transferForm, setTransferForm] = useState({ requestId: "", toUnitId: "", reason: "" });
  const [savingPolicy, setSavingPolicy] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    code: "",
    type: "departamento" as BusinessUnit["type"],
    address: "",
    managerId: "",
  });

  const { data: unit, isLoading: unitLoading } = useQuery({
    queryKey: ["/api/business-units", unitId],
    queryFn: () => businessUnitsApi.get(unitId),
    enabled: !!unitId,
  });

  const { data: budgetSummary } = useQuery({
    queryKey: ["/api/business-units", unitId, "budget-summary"],
    queryFn: () => businessUnitsApi.getBudgetSummary(unitId),
    enabled: !!unitId,
  });

  const { data: policies = [] } = useQuery({
    queryKey: ["/api/business-units", unitId, "approval-policies"],
    queryFn: () => businessUnitsApi.getApprovalPolicies(unitId),
    enabled: !!unitId,
  });

  const { data: unitUsers = [] } = useQuery({
    queryKey: ["/api/business-units", unitId, "users"],
    queryFn: () => businessUnitsApi.getUsers(unitId),
    enabled: !!unitId,
  });

  const { data: unitRequests = [] } = useQuery({
    queryKey: ["/api/requests", { businessUnitId: unitId }],
    queryFn: () => requestsApi.list({ businessUnitId: unitId }),
    enabled: !!unitId,
  });

  const { data: allBusinessUnits = [] } = useQuery({
    queryKey: ["/api/business-units"],
    queryFn: () => businessUnitsApi.list(),
  });

  const { data: transfers = [] } = useQuery({
    queryKey: ["/api/request-transfers", { unitId }],
    queryFn: () => requestTransfersApi.list({ unitId }),
    enabled: !!unitId,
  });

  const { data: allUsers = [] } = useQuery({
    queryKey: ["/api/users"],
    queryFn: async () => {
      if (!organizationId) return [];
      const res = await fetch(`/api/users?organizationId=${organizationId}`, { credentials: "include" });
      if (!res.ok) return [];
      return res.json();
    },
    enabled: !!organizationId,
  });

  useEffect(() => {
    if (unit) {
      setFormData({
        name: unit.name,
        code: unit.code,
        type: unit.type,
        address: unit.address || "",
        managerId: unit.managerId || "",
      });
    }
  }, [unit]);

  const updateMutation = useMutation({
    mutationFn: (data: Partial<BusinessUnit>) => businessUnitsApi.update(unitId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/business-units", unitId] });
      setEditMode(false);
      toast({ title: "Sucesso", description: "Unidade atualizada com sucesso." });
    },
    onError: (err: Error) => {
      toast({ title: "Erro", description: err.message, variant: "destructive" });
    },
  });

  const addUserMutation = useMutation({
    mutationFn: (userId: string) => businessUnitsApi.addUser(unitId, { userId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/business-units", unitId, "users"] });
      setAddUserDialogOpen(false);
      setSelectedUserId("");
      toast({ title: "Sucesso", description: "Usuário adicionado à unidade." });
    },
    onError: (err: Error) => {
      toast({ title: "Erro", description: err.message, variant: "destructive" });
    },
  });

  const removeUserMutation = useMutation({
    mutationFn: (userId: string) => businessUnitsApi.removeUser(unitId, userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/business-units", unitId, "users"] });
      toast({ title: "Sucesso", description: "Usuário removido da unidade." });
    },
    onError: (err: Error) => {
      toast({ title: "Erro", description: err.message, variant: "destructive" });
    },
  });

  const deletePolicyMutation = useMutation({
    mutationFn: (policyId: string) => businessUnitsApi.deleteApprovalPolicy(unitId, policyId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/business-units", unitId, "approval-policies"] });
      toast({ title: "Sucesso", description: "Política excluída com sucesso." });
    },
    onError: (err: Error) => {
      toast({ title: "Erro", description: err.message, variant: "destructive" });
    },
  });

  const approveTransferMutation = useMutation({
    mutationFn: ({ id, notes }: { id: string; notes?: string }) => requestTransfersApi.approve(id, notes),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/request-transfers"] });
      toast({ title: "Sucesso", description: "Transferência aprovada." });
    },
    onError: (err: Error) => {
      toast({ title: "Erro", description: err.message, variant: "destructive" });
    },
  });

  const rejectTransferMutation = useMutation({
    mutationFn: ({ id, notes }: { id: string; notes?: string }) => requestTransfersApi.reject(id, notes),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/request-transfers"] });
      toast({ title: "Sucesso", description: "Transferência rejeitada." });
    },
    onError: (err: Error) => {
      toast({ title: "Erro", description: err.message, variant: "destructive" });
    },
  });

  const createTransferMutation = useMutation({
    mutationFn: (data: { requestId: string; toUnitId: string; reason: string; fromUnitId: string }) => 
      requestTransfersApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/request-transfers"] });
      setTransferDialogOpen(false);
      setTransferForm({ requestId: "", toUnitId: "", reason: "" });
      toast({ title: "Sucesso", description: "Transferência solicitada com sucesso." });
    },
    onError: (err: Error) => {
      toast({ title: "Erro", description: err.message, variant: "destructive" });
    },
  });

  async function handleSavePolicy(data: Partial<UnitApprovalPolicy>) {
    setSavingPolicy(true);
    try {
      if (selectedPolicy) {
        await businessUnitsApi.updateApprovalPolicy(unitId, selectedPolicy.id, data);
      } else {
        await businessUnitsApi.createApprovalPolicy(unitId, data);
      }
      queryClient.invalidateQueries({ queryKey: ["/api/business-units", unitId, "approval-policies"] });
      setPolicyFormOpen(false);
      setSelectedPolicy(null);
      toast({ title: "Sucesso", description: selectedPolicy ? "Política atualizada." : "Política criada." });
    } catch (err: any) {
      toast({ title: "Erro", description: err.message, variant: "destructive" });
    } finally {
      setSavingPolicy(false);
    }
  }

  function handleSave() {
    updateMutation.mutate({
      name: formData.name,
      code: formData.code,
      type: formData.type,
      address: formData.address || undefined,
      managerId: formData.managerId || undefined,
    });
  }

  if (unitLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!unit) {
    return (
      <div className="space-y-4">
        <Link href="/admin/business-units">
          <Button variant="ghost" className="gap-2">
            <ArrowLeft className="h-4 w-4" />
            Voltar
          </Button>
        </Link>
        <Card className="p-8 text-center">
          <p className="text-muted-foreground">Unidade não encontrada</p>
        </Card>
      </div>
    );
  }

  const availableUsers = allUsers.filter(
    (u: any) => !unitUsers.some((uu: any) => uu.id === u.id)
  );

  return (
    <div className="space-y-6" data-testid="business-unit-detail-page">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/admin/business-units">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-heading font-bold">{unit.name}</h1>
              <Badge className={getTypeBadgeStyle(unit.type)}>
                {UNIT_TYPES.find((t) => t.value === unit.type)?.label || unit.type}
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground">
              Código: <span className="font-mono">{unit.code}</span>
              {unit.manager && <span> • Gestor: {unit.manager.name}</span>}
            </p>
          </div>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList>
          <TabsTrigger value="details" className="gap-2" data-testid="tab-details">
            <Building2 className="h-4 w-4" />
            Detalhes
          </TabsTrigger>
          <TabsTrigger value="budget" className="gap-2" data-testid="tab-budget">
            <Wallet className="h-4 w-4" />
            Orçamento
          </TabsTrigger>
          <TabsTrigger value="policies" className="gap-2" data-testid="tab-policies">
            <Shield className="h-4 w-4" />
            Políticas
          </TabsTrigger>
          <TabsTrigger value="users" className="gap-2" data-testid="tab-users">
            <Users className="h-4 w-4" />
            Usuários
          </TabsTrigger>
          <TabsTrigger value="transfers" className="gap-2" data-testid="tab-transfers">
            <ArrowRightLeft className="h-4 w-4" />
            Transferências
          </TabsTrigger>
        </TabsList>

        <TabsContent value="details" className="space-y-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Informações da Unidade</CardTitle>
                <CardDescription>Dados cadastrais e configurações</CardDescription>
              </div>
              {!editMode && (
                <Button variant="outline" onClick={() => setEditMode(true)} data-testid="btn-edit-unit">
                  <Pencil className="h-4 w-4 mr-2" />
                  Editar
                </Button>
              )}
            </CardHeader>
            <CardContent className="space-y-4">
              {editMode ? (
                <>
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label>Nome</Label>
                      <Input
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        data-testid="input-detail-name"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Código</Label>
                      <Input
                        value={formData.code}
                        onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                        data-testid="input-detail-code"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Tipo</Label>
                      <Select
                        value={formData.type}
                        onValueChange={(v) => setFormData({ ...formData, type: v as BusinessUnit["type"] })}
                      >
                        <SelectTrigger data-testid="select-detail-type">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {UNIT_TYPES.map((t) => (
                            <SelectItem key={t.value} value={t.value}>
                              {t.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Gestor</Label>
                      <Select
                        value={formData.managerId || "__none__"}
                        onValueChange={(v) => setFormData({ ...formData, managerId: v === "__none__" ? "" : v })}
                      >
                        <SelectTrigger data-testid="select-detail-manager">
                          <SelectValue placeholder="Selecione" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="__none__">Nenhum</SelectItem>
                          {allUsers.map((u: any) => (
                            <SelectItem key={u.id} value={u.id}>
                              {u.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2 md:col-span-2">
                      <Label>Endereço</Label>
                      <Textarea
                        value={formData.address}
                        onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                        data-testid="input-detail-address"
                      />
                    </div>
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button variant="outline" onClick={() => setEditMode(false)}>
                      Cancelar
                    </Button>
                    <Button
                      onClick={handleSave}
                      disabled={updateMutation.isPending}
                      className="bg-[#003467] hover:bg-[#002850]"
                      data-testid="btn-save-details"
                    >
                      {updateMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                      Salvar
                    </Button>
                  </div>
                </>
              ) : (
                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <label className="text-xs text-muted-foreground">Nome</label>
                    <p className="font-medium">{unit.name}</p>
                  </div>
                  <div>
                    <label className="text-xs text-muted-foreground">Código</label>
                    <p className="font-mono">{unit.code}</p>
                  </div>
                  <div>
                    <label className="text-xs text-muted-foreground">Tipo</label>
                    <p>{UNIT_TYPES.find((t) => t.value === unit.type)?.label}</p>
                  </div>
                  <div>
                    <label className="text-xs text-muted-foreground">Gestor</label>
                    <p>{unit.manager?.name || "Não definido"}</p>
                  </div>
                  <div className="md:col-span-2">
                    <label className="text-xs text-muted-foreground">Endereço</label>
                    <p>{unit.address || "Não informado"}</p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="budget" className="space-y-4">
          {budgetSummary ? (
            <UnitBudgetCard budget={budgetSummary} showChildren />
          ) : (
            <Card className="p-8 text-center">
              <p className="text-muted-foreground">Dados de orçamento não disponíveis</p>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="policies" className="space-y-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Políticas de Aprovação</CardTitle>
                <CardDescription>Regras de aprovação para requisições desta unidade</CardDescription>
              </div>
              <Button
                onClick={() => {
                  setSelectedPolicy(null);
                  setPolicyFormOpen(true);
                }}
                className="bg-[#003467] hover:bg-[#002850]"
                data-testid="btn-add-policy"
              >
                <Plus className="h-4 w-4 mr-2" />
                Nova Política
              </Button>
            </CardHeader>
            <CardContent>
              {policies.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">
                  Nenhuma política de aprovação configurada
                </p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Nome</TableHead>
                      <TableHead>Faixa de Valor</TableHead>
                      <TableHead>Tipo de Aprovador</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="w-[50px]"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {policies.map((policy) => (
                      <TableRow key={policy.id} data-testid={`policy-row-${policy.id}`}>
                        <TableCell>
                          <div>
                            <span className="font-medium">{policy.name}</span>
                            {policy.description && (
                              <p className="text-xs text-muted-foreground">{policy.description}</p>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          {policy.minAmount || policy.maxAmount ? (
                            <span>
                              {policy.minAmount ? `R$ ${policy.minAmount}` : "R$ 0"} -{" "}
                              {policy.maxAmount ? `R$ ${policy.maxAmount}` : "Sem limite"}
                            </span>
                          ) : (
                            <span className="text-muted-foreground">Qualquer valor</span>
                          )}
                        </TableCell>
                        <TableCell>
                          {policy.approverType === "manager" && "Gestor da Unidade"}
                          {policy.approverType === "role" && `Função: ${policy.approverRole}`}
                          {policy.approverType === "user" && "Usuário Específico"}
                        </TableCell>
                        <TableCell>
                          <Badge variant={policy.isActive ? "default" : "secondary"}>
                            {policy.isActive ? "Ativa" : "Inativa"}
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
                              <DropdownMenuItem
                                onClick={() => {
                                  setSelectedPolicy(policy);
                                  setPolicyFormOpen(true);
                                }}
                              >
                                <Pencil className="h-4 w-4 mr-2" />
                                Editar
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                className="text-destructive"
                                onClick={() => deletePolicyMutation.mutate(policy.id)}
                              >
                                <Trash2 className="h-4 w-4 mr-2" />
                                Excluir
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="users" className="space-y-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Usuários da Unidade</CardTitle>
                <CardDescription>Membros associados a esta unidade</CardDescription>
              </div>
              <Button
                onClick={() => setAddUserDialogOpen(true)}
                className="bg-[#003467] hover:bg-[#002850]"
                data-testid="btn-add-user"
              >
                <UserPlus className="h-4 w-4 mr-2" />
                Adicionar Usuário
              </Button>
            </CardHeader>
            <CardContent>
              {unitUsers.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">
                  Nenhum usuário associado a esta unidade
                </p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Nome</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Função</TableHead>
                      <TableHead className="w-[50px]"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {unitUsers.map((u: any) => (
                      <TableRow key={u.id} data-testid={`user-row-${u.id}`}>
                        <TableCell className="font-medium">{u.name}</TableCell>
                        <TableCell>{u.email}</TableCell>
                        <TableCell>
                          <Badge variant="outline">{u.role}</Badge>
                        </TableCell>
                        <TableCell>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-destructive hover:text-destructive"
                            onClick={() => removeUserMutation.mutate(u.id)}
                            data-testid={`btn-remove-user-${u.id}`}
                          >
                            <UserMinus className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="transfers" className="space-y-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Transferências de Requisições</CardTitle>
                <CardDescription>Solicitações de transferência pendentes e concluídas</CardDescription>
              </div>
              <Button 
                onClick={() => setTransferDialogOpen(true)} 
                className="bg-[#003467] hover:bg-[#002850]"
                data-testid="btn-new-transfer"
              >
                <ArrowLeftRight className="h-4 w-4 mr-2" />
                Nova Transferência
              </Button>
            </CardHeader>
            <CardContent>
              {transfers.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">
                  Nenhuma transferência registrada
                </p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Requisição</TableHead>
                      <TableHead>De</TableHead>
                      <TableHead>Para</TableHead>
                      <TableHead>Solicitado por</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="w-[100px]"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {transfers.map((transfer) => (
                      <TableRow key={transfer.id} data-testid={`transfer-row-${transfer.id}`}>
                        <TableCell>
                          <Link href={`/requests/${transfer.requestId}`}>
                            <span className="font-mono text-blue-600 hover:underline cursor-pointer">
                              {transfer.request?.code || transfer.requestId}
                            </span>
                          </Link>
                        </TableCell>
                        <TableCell>{transfer.fromUnit?.name || "-"}</TableCell>
                        <TableCell>{transfer.toUnit?.name || "-"}</TableCell>
                        <TableCell>{transfer.requestedBy?.name || "-"}</TableCell>
                        <TableCell>{getTransferStatusBadge(transfer.status)}</TableCell>
                        <TableCell>
                          {transfer.status === "pending" && (
                            <div className="flex gap-1">
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 text-green-600 hover:text-green-700 hover:bg-green-50"
                                onClick={() => approveTransferMutation.mutate({ id: transfer.id })}
                                data-testid={`btn-approve-${transfer.id}`}
                              >
                                <Check className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50"
                                onClick={() => rejectTransferMutation.mutate({ id: transfer.id })}
                                data-testid={`btn-reject-${transfer.id}`}
                              >
                                <X className="h-4 w-4" />
                              </Button>
                            </div>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <UnitApprovalPolicyForm
        open={policyFormOpen}
        onOpenChange={setPolicyFormOpen}
        policy={selectedPolicy}
        users={allUsers}
        onSave={handleSavePolicy}
        saving={savingPolicy}
      />

      <Dialog open={transferDialogOpen} onOpenChange={setTransferDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Nova Transferência de Requisição</DialogTitle>
            <DialogDescription>Transfira uma requisição para outra unidade de negócio.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label>Requisição</Label>
              <Select value={transferForm.requestId} onValueChange={(v) => setTransferForm(prev => ({ ...prev, requestId: v }))}>
                <SelectTrigger data-testid="select-transfer-request">
                  <SelectValue placeholder="Selecione uma requisição" />
                </SelectTrigger>
                <SelectContent>
                  {unitRequests.map((r: any) => (
                    <SelectItem key={r.id} value={r.id}>{r.code} - {r.title}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Unidade de Destino</Label>
              <Select value={transferForm.toUnitId} onValueChange={(v) => setTransferForm(prev => ({ ...prev, toUnitId: v }))}>
                <SelectTrigger data-testid="select-transfer-destination">
                  <SelectValue placeholder="Selecione a unidade destino" />
                </SelectTrigger>
                <SelectContent>
                  {allBusinessUnits.filter((u: any) => u.id !== unitId).map((u: any) => (
                    <SelectItem key={u.id} value={u.id}>{u.name} ({u.code})</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Motivo</Label>
              <Textarea 
                value={transferForm.reason} 
                onChange={(e) => setTransferForm(prev => ({ ...prev, reason: e.target.value }))}
                placeholder="Descreva o motivo da transferência"
                data-testid="input-transfer-reason"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setTransferDialogOpen(false)}>Cancelar</Button>
            <Button
              onClick={() => createTransferMutation.mutate({
                requestId: transferForm.requestId,
                toUnitId: transferForm.toUnitId,
                reason: transferForm.reason,
                fromUnitId: unitId,
              })}
              disabled={!transferForm.requestId || !transferForm.toUnitId || createTransferMutation.isPending}
              className="bg-[#003467] hover:bg-[#002850]"
              data-testid="btn-confirm-transfer"
            >
              {createTransferMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Solicitar Transferência
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={addUserDialogOpen} onOpenChange={setAddUserDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Adicionar Usuário</DialogTitle>
            <DialogDescription>Selecione um usuário para adicionar a esta unidade.</DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <Label>Usuário</Label>
            <Select value={selectedUserId} onValueChange={setSelectedUserId}>
              <SelectTrigger data-testid="select-add-user">
                <SelectValue placeholder="Selecione um usuário" />
              </SelectTrigger>
              <SelectContent>
                {availableUsers.map((u: any) => (
                  <SelectItem key={u.id} value={u.id}>
                    {u.name} ({u.email})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAddUserDialogOpen(false)}>
              Cancelar
            </Button>
            <Button
              onClick={() => addUserMutation.mutate(selectedUserId)}
              disabled={!selectedUserId || addUserMutation.isPending}
              className="bg-[#003467] hover:bg-[#002850]"
              data-testid="btn-confirm-add-user"
            >
              {addUserMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Adicionar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
