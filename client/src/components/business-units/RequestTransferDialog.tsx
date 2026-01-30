import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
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
import { ArrowRightLeft, Loader2 } from "lucide-react";
import { businessUnitsApi, requestTransfersApi, type BusinessUnit } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

interface RequestTransferDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  requestId: string;
  requestCode?: string;
  currentUnitId?: string;
  onSuccess?: () => void;
}

export default function RequestTransferDialog({
  open,
  onOpenChange,
  requestId,
  requestCode,
  currentUnitId,
  onSuccess,
}: RequestTransferDialogProps) {
  const { toast } = useToast();
  const [units, setUnits] = useState<BusinessUnit[]>([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    toUnitId: "",
    reason: "",
  });

  useEffect(() => {
    if (open) {
      loadUnits();
      setFormData({ toUnitId: "", reason: "" });
    }
  }, [open]);

  async function loadUnits() {
    try {
      setLoading(true);
      const data = await businessUnitsApi.list();
      setUnits(data.filter((u) => u.id !== currentUnitId));
    } catch (err) {
      console.error("Error loading units:", err);
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!formData.toUnitId || !formData.reason.trim()) {
      toast({
        title: "Erro",
        description: "Selecione a unidade de destino e informe o motivo.",
        variant: "destructive",
      });
      return;
    }

    try {
      setSubmitting(true);
      await requestTransfersApi.create({
        requestId,
        toUnitId: formData.toUnitId,
        reason: formData.reason,
      });
      toast({
        title: "Sucesso",
        description: "Solicitação de transferência enviada com sucesso.",
      });
      onOpenChange(false);
      onSuccess?.();
    } catch (err: any) {
      toast({
        title: "Erro",
        description: err.message || "Não foi possível criar a transferência.",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  }

  const selectedUnit = units.find((u) => u.id === formData.toUnitId);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <ArrowRightLeft className="h-5 w-5" />
            Transferir Requisição
          </DialogTitle>
          <DialogDescription>
            {requestCode && (
              <span>
                Transferir a requisição <strong>{requestCode}</strong> para outra unidade de negócio.
              </span>
            )}
            {!requestCode && "Transfira esta requisição para outra unidade de negócio."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label>Unidade de Destino *</Label>
            {loading ? (
              <div className="flex items-center justify-center py-4">
                <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
              </div>
            ) : (
              <Select
                value={formData.toUnitId}
                onValueChange={(v) => setFormData({ ...formData, toUnitId: v })}
              >
                <SelectTrigger data-testid="select-target-unit">
                  <SelectValue placeholder="Selecione a unidade de destino" />
                </SelectTrigger>
                <SelectContent>
                  {units.map((unit) => (
                    <SelectItem key={unit.id} value={unit.id}>
                      <span className="flex items-center gap-2">
                        <span>{unit.name}</span>
                        <span className="text-xs text-muted-foreground">({unit.code})</span>
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>

          {selectedUnit && (
            <div className="p-3 bg-muted rounded-lg text-sm" data-testid="selected-unit-info">
              <p className="font-medium">{selectedUnit.name}</p>
              <p className="text-muted-foreground">
                Tipo: {selectedUnit.type} | Código: {selectedUnit.code}
              </p>
              {selectedUnit.manager && (
                <p className="text-muted-foreground">Gestor: {selectedUnit.manager.name}</p>
              )}
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="reason">Motivo da Transferência *</Label>
            <Textarea
              id="reason"
              value={formData.reason}
              onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
              placeholder="Explique o motivo da transferência..."
              rows={3}
              required
              data-testid="input-transfer-reason"
            />
          </div>

          <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-sm">
            <p className="text-amber-800">
              <strong>Atenção:</strong> A transferência precisará ser aprovada pelo gestor da unidade de destino.
            </p>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button
              type="submit"
              disabled={submitting || !formData.toUnitId || !formData.reason.trim()}
              className="bg-[#003467] hover:bg-[#002850]"
              data-testid="btn-submit-transfer"
            >
              {submitting && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Solicitar Transferência
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
