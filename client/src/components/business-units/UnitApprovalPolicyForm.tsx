import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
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
import { Loader2 } from "lucide-react";
import type { UnitApprovalPolicy } from "@/lib/api";

interface UnitApprovalPolicyFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  policy?: UnitApprovalPolicy | null;
  users?: Array<{ id: string; name: string; email: string }>;
  onSave: (data: Partial<UnitApprovalPolicy>) => Promise<void>;
  saving?: boolean;
}

const ROLES = [
  { value: "admin", label: "Administrador" },
  { value: "gestor", label: "Gestor" },
  { value: "comprador", label: "Comprador" },
  { value: "aprovador", label: "Aprovador" },
];

export default function UnitApprovalPolicyForm({
  open,
  onOpenChange,
  policy,
  users = [],
  onSave,
  saving = false,
}: UnitApprovalPolicyFormProps) {
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    minAmount: "",
    maxAmount: "",
    approverType: "manager" as "user" | "role" | "manager",
    approverUserId: "",
    approverRole: "",
    requireAllApprovers: false,
    isActive: true,
  });

  useEffect(() => {
    if (policy) {
      setFormData({
        name: policy.name || "",
        description: policy.description || "",
        minAmount: policy.minAmount || "",
        maxAmount: policy.maxAmount || "",
        approverType: policy.approverType || "manager",
        approverUserId: policy.approverUserId || "",
        approverRole: policy.approverRole || "",
        requireAllApprovers: policy.requireAllApprovers || false,
        isActive: policy.isActive ?? true,
      });
    } else {
      setFormData({
        name: "",
        description: "",
        minAmount: "",
        maxAmount: "",
        approverType: "manager",
        approverUserId: "",
        approverRole: "",
        requireAllApprovers: false,
        isActive: true,
      });
    }
  }, [policy, open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSave({
      name: formData.name,
      description: formData.description || undefined,
      minAmount: formData.minAmount || undefined,
      maxAmount: formData.maxAmount || undefined,
      approverType: formData.approverType,
      approverUserId: formData.approverType === "user" ? formData.approverUserId : undefined,
      approverRole: formData.approverType === "role" ? formData.approverRole : undefined,
      requireAllApprovers: formData.requireAllApprovers,
      isActive: formData.isActive,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>
            {policy ? "Editar Política de Aprovação" : "Nova Política de Aprovação"}
          </DialogTitle>
          <DialogDescription>
            Configure as regras para aprovação de requisições nesta unidade.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Nome da Política *</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="Ex: Aprovação para compras acima de R$ 10.000"
              required
              data-testid="input-policy-name"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Descrição</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Descreva quando esta política se aplica..."
              data-testid="input-policy-description"
            />
          </div>

          <div className="grid gap-4 grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="minAmount">Valor Mínimo (R$)</Label>
              <Input
                id="minAmount"
                type="number"
                step="0.01"
                value={formData.minAmount}
                onChange={(e) => setFormData({ ...formData, minAmount: e.target.value })}
                placeholder="0.00"
                data-testid="input-min-amount"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="maxAmount">Valor Máximo (R$)</Label>
              <Input
                id="maxAmount"
                type="number"
                step="0.01"
                value={formData.maxAmount}
                onChange={(e) => setFormData({ ...formData, maxAmount: e.target.value })}
                placeholder="Sem limite"
                data-testid="input-max-amount"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Tipo de Aprovador *</Label>
            <Select
              value={formData.approverType}
              onValueChange={(v) => setFormData({ ...formData, approverType: v as any })}
            >
              <SelectTrigger data-testid="select-approver-type">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="manager">Gestor da Unidade</SelectItem>
                <SelectItem value="role">Por Função (Role)</SelectItem>
                <SelectItem value="user">Usuário Específico</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {formData.approverType === "role" && (
            <div className="space-y-2">
              <Label>Função do Aprovador</Label>
              <Select
                value={formData.approverRole}
                onValueChange={(v) => setFormData({ ...formData, approverRole: v })}
              >
                <SelectTrigger data-testid="select-approver-role">
                  <SelectValue placeholder="Selecione a função" />
                </SelectTrigger>
                <SelectContent>
                  {ROLES.map((role) => (
                    <SelectItem key={role.value} value={role.value}>
                      {role.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {formData.approverType === "user" && (
            <div className="space-y-2">
              <Label>Usuário Aprovador</Label>
              <Select
                value={formData.approverUserId}
                onValueChange={(v) => setFormData({ ...formData, approverUserId: v })}
              >
                <SelectTrigger data-testid="select-approver-user">
                  <SelectValue placeholder="Selecione o usuário" />
                </SelectTrigger>
                <SelectContent>
                  {users.map((user) => (
                    <SelectItem key={user.id} value={user.id}>
                      {user.name} ({user.email})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          <div className="flex items-center justify-between py-2">
            <div className="space-y-0.5">
              <Label>Exigir Todos os Aprovadores</Label>
              <p className="text-xs text-muted-foreground">
                Se houver múltiplos aprovadores, exigir a aprovação de todos
              </p>
            </div>
            <Switch
              checked={formData.requireAllApprovers}
              onCheckedChange={(v) => setFormData({ ...formData, requireAllApprovers: v })}
              data-testid="switch-require-all"
            />
          </div>

          <div className="flex items-center justify-between py-2">
            <div className="space-y-0.5">
              <Label>Política Ativa</Label>
              <p className="text-xs text-muted-foreground">
                Políticas inativas não serão aplicadas
              </p>
            </div>
            <Switch
              checked={formData.isActive}
              onCheckedChange={(v) => setFormData({ ...formData, isActive: v })}
              data-testid="switch-is-active"
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button
              type="submit"
              disabled={saving || !formData.name}
              className="bg-[#003467] hover:bg-[#002850]"
              data-testid="btn-save-policy"
            >
              {saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              {policy ? "Salvar Alterações" : "Criar Política"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
