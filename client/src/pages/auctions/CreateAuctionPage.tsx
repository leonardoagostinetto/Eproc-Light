import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Link } from "wouter";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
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
import { ArrowLeft, Gavel, Save } from "lucide-react";

export default function CreateAuctionPage() {
  const [, navigate] = useLocation();
  const [requests, setRequests] = useState<any[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [form, setForm] = useState({
    title: "",
    description: "",
    requestId: "",
    auctionType: "english_reverse",
    startingPrice: "",
    minimumDecrement: "",
    decrementType: "value",
    startTime: "",
    endTime: "",
    autoExtend: false,
    extensionMinutes: "5",
    reservePrice: "",
  });

  useEffect(() => {
    async function fetchRequests() {
      try {
        const res = await fetch("/api/requests", { credentials: "include" });
        if (res.ok) {
          const data = await res.json();
          setRequests(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        console.error("Erro ao carregar requisições:", err);
      }
    }
    fetchRequests();
  }, []);

  function updateField(field: string, value: any) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!form.title.trim()) {
      setError("O título é obrigatório.");
      return;
    }
    if (!form.startingPrice || Number(form.startingPrice) <= 0) {
      setError("O preço inicial deve ser maior que zero.");
      return;
    }

    try {
      setSubmitting(true);
      const payload: any = {
        title: form.title,
        description: form.description,
        auctionType: form.auctionType,
        startingPrice: Number(form.startingPrice),
        minimumDecrement: form.minimumDecrement ? Number(form.minimumDecrement) : undefined,
        decrementType: form.decrementType,
        autoExtend: form.autoExtend,
        extensionMinutes: form.autoExtend ? Number(form.extensionMinutes) : undefined,
        reservePrice: form.reservePrice ? Number(form.reservePrice) : undefined,
      };

      if (form.requestId) payload.requestId = form.requestId;
      if (form.startTime) payload.startTime = new Date(form.startTime).toISOString();
      if (form.endTime) payload.endTime = new Date(form.endTime).toISOString();

      const res = await fetch("/api/auctions", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({ error: "Erro ao criar leilão" }));
        throw new Error(errData.error || `HTTP ${res.status}`);
      }

      const data = await res.json();
      const auctionId = data.id || data.auction?.id;
      navigate(auctionId ? `/auctions/${auctionId}` : "/auctions");
    } catch (err: any) {
      setError(err.message || "Erro ao criar leilão");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <div className="flex items-center gap-2">
        <Link href="/auctions">
          <Button variant="ghost" size="icon" className="h-8 w-8" data-testid="button-back">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-heading font-bold text-foreground" data-testid="text-page-title">
            Criar Leilão Reverso
          </h1>
          <p className="text-muted-foreground text-sm">
            Configure os parâmetros do novo leilão reverso
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {error && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700" data-testid="text-error">
            {error}
          </div>
        )}

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Gavel className="h-5 w-5 text-[#003467]" />
              Informações Básicas
            </CardTitle>
            <CardDescription>Dados gerais do leilão reverso</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title">Título *</Label>
              <Input
                id="title"
                placeholder="Ex: Leilão de Notebooks Corporativos"
                value={form.title}
                onChange={(e) => updateField("title", e.target.value)}
                data-testid="input-title"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Descrição</Label>
              <Textarea
                id="description"
                placeholder="Descreva o objetivo e escopo do leilão..."
                rows={3}
                value={form.description}
                onChange={(e) => updateField("description", e.target.value)}
                data-testid="input-description"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="requestId">Requisição Vinculada</Label>
              <Select value={form.requestId} onValueChange={(v) => updateField("requestId", v)}>
                <SelectTrigger data-testid="select-request">
                  <SelectValue placeholder="Selecione uma requisição (opcional)" />
                </SelectTrigger>
                <SelectContent>
                  {requests.map((req) => (
                    <SelectItem key={req.id} value={req.id}>
                      {req.code ? `${req.code} - ${req.title}` : req.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="auctionType">Tipo de Leilão</Label>
              <Select value={form.auctionType} onValueChange={(v) => updateField("auctionType", v)}>
                <SelectTrigger data-testid="select-auction-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="english_reverse">Inglês Reverso</SelectItem>
                  <SelectItem value="sealed_bid">Lance Selado</SelectItem>
                  <SelectItem value="dutch_reverse">Holandês Reverso</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Valores e Decrementos</CardTitle>
            <CardDescription>Configure os valores do leilão</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="startingPrice">Preço Inicial (R$) *</Label>
                <Input
                  id="startingPrice"
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="0,00"
                  value={form.startingPrice}
                  onChange={(e) => updateField("startingPrice", e.target.value)}
                  data-testid="input-starting-price"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="reservePrice">Preço de Reserva (R$)</Label>
                <Input
                  id="reservePrice"
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="Opcional"
                  value={form.reservePrice}
                  onChange={(e) => updateField("reservePrice", e.target.value)}
                  data-testid="input-reserve-price"
                />
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="minimumDecrement">Decremento Mínimo</Label>
                <Input
                  id="minimumDecrement"
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="0,00"
                  value={form.minimumDecrement}
                  onChange={(e) => updateField("minimumDecrement", e.target.value)}
                  data-testid="input-minimum-decrement"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="decrementType">Tipo de Decremento</Label>
                <Select value={form.decrementType} onValueChange={(v) => updateField("decrementType", v)}>
                  <SelectTrigger data-testid="select-decrement-type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="value">Valor (R$)</SelectItem>
                    <SelectItem value="percentage">Percentual (%)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Agenda</CardTitle>
            <CardDescription>Defina os horários de início e término</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="startTime">Data/Hora de Início</Label>
                <Input
                  id="startTime"
                  type="datetime-local"
                  value={form.startTime}
                  onChange={(e) => updateField("startTime", e.target.value)}
                  data-testid="input-start-time"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="endTime">Data/Hora de Término</Label>
                <Input
                  id="endTime"
                  type="datetime-local"
                  value={form.endTime}
                  onChange={(e) => updateField("endTime", e.target.value)}
                  data-testid="input-end-time"
                />
              </div>
            </div>

            <div className="flex items-center justify-between p-4 rounded-lg border bg-muted/20">
              <div>
                <Label htmlFor="autoExtend" className="font-medium">
                  Extensão Automática
                </Label>
                <p className="text-sm text-muted-foreground mt-0.5">
                  Estende o leilão automaticamente quando um lance é feito nos minutos finais
                </p>
              </div>
              <Switch
                id="autoExtend"
                checked={form.autoExtend}
                onCheckedChange={(v) => updateField("autoExtend", v)}
                data-testid="switch-auto-extend"
              />
            </div>

            {form.autoExtend && (
              <div className="space-y-2">
                <Label htmlFor="extensionMinutes">Minutos de Extensão</Label>
                <Input
                  id="extensionMinutes"
                  type="number"
                  min="1"
                  max="60"
                  value={form.extensionMinutes}
                  onChange={(e) => updateField("extensionMinutes", e.target.value)}
                  data-testid="input-extension-minutes"
                />
              </div>
            )}
          </CardContent>
        </Card>

        <div className="flex items-center justify-end gap-3">
          <Link href="/auctions">
            <Button variant="outline" type="button" data-testid="button-cancel">
              Cancelar
            </Button>
          </Link>
          <Button
            type="submit"
            disabled={submitting}
            className="gap-2 bg-[#003467] text-white hover:bg-[#002850]"
            data-testid="button-submit"
          >
            <Save className="h-4 w-4" />
            {submitting ? "Criando..." : "Criar Leilão"}
          </Button>
        </div>
      </form>
    </div>
  );
}
