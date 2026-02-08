import { useState, useEffect, useCallback } from "react";
import { useParams, Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Gavel,
  Timer,
  TrendingDown,
  ArrowLeft,
  DollarSign,
  Send,
  Trophy,
  Clock,
  AlertCircle,
  Loader2,
  RefreshCw,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

type AuctionStatus = "draft" | "scheduled" | "active" | "paused" | "completed" | "cancelled";

interface Auction {
  id: number;
  title: string;
  description?: string;
  status: AuctionStatus;
  startingPrice: number;
  currentLowestBid: number;
  totalBids: number;
  startTime: string;
  endTime: string;
  minimumDecrement?: number;
}

interface Bid {
  id: number;
  auctionId: number;
  amount: number;
  bidderId?: string;
  supplierId?: number;
  companyId?: string;
  companyName?: string;
  notes?: string;
  createdAt: string;
}

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value);

const statusConfig: Record<string, { label: string; className: string }> = {
  draft: { label: "Rascunho", className: "bg-gray-100 text-gray-700 border-gray-200" },
  scheduled: { label: "Agendado", className: "bg-blue-50 text-blue-700 border-blue-200" },
  active: { label: "Ativo", className: "bg-green-50 text-green-700 border-green-200" },
  paused: { label: "Pausado", className: "bg-yellow-50 text-yellow-700 border-yellow-200" },
  completed: { label: "Concluído", className: "bg-[#003467]/10 text-[#003467] border-[#003467]/20" },
  cancelled: { label: "Cancelado", className: "bg-red-50 text-red-700 border-red-200" },
};

function StatusBadge({ status }: { status: string }) {
  const config = statusConfig[status as AuctionStatus] || statusConfig.draft;
  return (
    <Badge
      variant="outline"
      className={`${config.className} border px-3 py-1 font-medium text-sm`}
      data-testid="badge-auction-status"
    >
      {config.label}
    </Badge>
  );
}

function formatCountdown(diff: number): string {
  if (diff <= 0) return "00:00:00";
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((diff % (1000 * 60)) / 1000);
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

export default function SupplierAuctionBidPage() {
  const { id } = useParams<{ id: string }>();
  const { toast } = useToast();

  const [auction, setAuction] = useState<Auction | null>(null);
  const [bids, setBids] = useState<Bid[]>([]);
  const [loading, setLoading] = useState(true);
  const [timeRemaining, setTimeRemaining] = useState("--:--:--");
  const [bidAmount, setBidAmount] = useState("");
  const [bidNotes, setBidNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [currentUser, setCurrentUser] = useState<any>(null);

  useEffect(() => {
    fetch('/api/auth/me', { credentials: 'include' })
      .then(res => res.json())
      .then(data => setCurrentUser(data))
      .catch(err => console.error("Erro ao carregar usuário:", err));
  }, []);

  const fetchAuction = useCallback(async () => {
    try {
      const res = await fetch(`/api/auctions/${id}`, { credentials: "include" });
      if (res.ok) {
        const data = await res.json();
        setAuction(data.auction || data);
        setBids(data.bids || []);
      }
    } catch (error) {
      console.error("Erro ao carregar leilão:", error);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    if (id) fetchAuction();
  }, [id, fetchAuction]);

  useEffect(() => {
    if (!id) return;
    const interval = setInterval(() => {
      fetchAuction();
    }, 10000);
    return () => clearInterval(interval);
  }, [id, fetchAuction]);

  useEffect(() => {
    if (!auction?.endTime) return;
    const interval = setInterval(() => {
      const diff = new Date(auction.endTime).getTime() - Date.now();
      setTimeRemaining(formatCountdown(diff));
    }, 1000);
    return () => clearInterval(interval);
  }, [auction?.endTime]);

  const startingPrice = Number(auction?.startingPrice) || 0;
  const currentLowest = Number(auction?.currentLowestBid) || 0;
  const minimumDecrement = Number(auction?.minimumDecrement) || 0;
  const savingsPercent =
    startingPrice > 0 && currentLowest > 0
      ? (((startingPrice - currentLowest) / startingPrice) * 100).toFixed(1)
      : "0.0";

  const maxAllowedBid = currentLowest > 0
    ? currentLowest - minimumDecrement
    : startingPrice - minimumDecrement;

  const handleSubmitBid = async (e: React.FormEvent) => {
    e.preventDefault();

    const amount = parseFloat(bidAmount.replace(/[^\d.,]/g, "").replace(",", "."));

    if (isNaN(amount) || amount <= 0) {
      toast({
        title: "Valor inválido",
        description: "Por favor, insira um valor válido para o lance.",
        variant: "destructive",
      });
      return;
    }

    const referencePrice = currentLowest > 0 ? currentLowest : startingPrice;
    if (amount >= referencePrice) {
      toast({
        title: "Lance muito alto",
        description: `Seu lance deve ser menor que ${formatCurrency(referencePrice)}.`,
        variant: "destructive",
      });
      return;
    }

    if (minimumDecrement > 0 && amount > referencePrice - minimumDecrement) {
      toast({
        title: "Decremento mínimo não respeitado",
        description: `O lance deve ser pelo menos ${formatCurrency(minimumDecrement)} menor que o lance atual.`,
        variant: "destructive",
      });
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`/api/auctions/${id}/bids`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bidAmount: amount.toString(),
          notes: bidNotes || undefined,
        }),
      });

      if (res.ok) {
        toast({
          title: "Lance enviado com sucesso!",
          description: `Seu lance de ${formatCurrency(amount)} foi registrado.`,
        });
        setBidAmount("");
        setBidNotes("");
        await fetchAuction();
      } else {
        const errorData = await res.json().catch(() => ({}));
        toast({
          title: "Erro ao enviar lance",
          description: errorData.message || "Não foi possível registrar seu lance. Tente novamente.",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Erro ao enviar lance:", error);
      toast({
        title: "Erro de conexão",
        description: "Não foi possível conectar ao servidor. Verifique sua conexão.",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20" data-testid="loading-spinner">
        <Loader2 className="h-8 w-8 animate-spin text-[#003467]" />
      </div>
    );
  }

  if (!auction) {
    return (
      <div className="space-y-4" data-testid="auction-not-found">
        <Link href="/supplier/auctions">
          <Button variant="ghost" className="gap-2" data-testid="button-back">
            <ArrowLeft className="h-4 w-4" /> Voltar
          </Button>
        </Link>
        <div className="flex items-center justify-center py-20">
          <div className="text-muted-foreground">Leilão não encontrado</div>
        </div>
      </div>
    );
  }

  const isActive = auction.status === "active";
  const sortedBids = [...bids].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return (
    <div className="space-y-6" data-testid="supplier-auction-bid-page">
      <div className="flex items-center gap-2">
        <Link href="/supplier/auctions">
          <Button variant="ghost" size="icon" className="h-8 w-8" data-testid="button-back">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div className="flex-1">
          <div className="flex items-center gap-3 flex-wrap">
            <h1
              className="text-2xl font-heading font-bold text-[#003467]"
              data-testid="text-auction-title"
            >
              {auction.title}
            </h1>
            <StatusBadge status={auction.status} />
          </div>
          {auction.description && (
            <p className="text-muted-foreground mt-1" data-testid="text-auction-description">
              {auction.description}
            </p>
          )}
        </div>
      </div>

      {isActive && (
        <Card className="border-2 border-[#3DDE59]/30 bg-[#3DDE59]/5">
          <CardContent className="py-4">
            <div className="flex items-center justify-center gap-3">
              <Timer className="h-6 w-6 text-[#3DDE59]" />
              <span className="text-sm font-medium text-muted-foreground">Tempo Restante:</span>
              <span
                className="text-3xl font-mono font-bold text-[#003467]"
                data-testid="text-countdown"
              >
                {timeRemaining}
              </span>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4 md:grid-cols-4">
        <Card className="border-l-4 border-l-[#003467]">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Preço Inicial</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <DollarSign className="h-5 w-5 text-[#003467]" />
              <span className="text-xl font-bold" data-testid="text-starting-price">
                {formatCurrency(startingPrice)}
              </span>
            </div>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-[#3DDE59]">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Menor Lance Atual</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <TrendingDown className="h-5 w-5 text-[#3DDE59]" />
              <span className="text-xl font-bold" data-testid="text-current-lowest">
                {currentLowest > 0 ? formatCurrency(currentLowest) : "—"}
              </span>
            </div>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-blue-500">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total de Lances</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <Gavel className="h-5 w-5 text-blue-500" />
              <span className="text-xl font-bold" data-testid="text-total-bids">
                {auction.totalBids || bids.length}
              </span>
            </div>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-emerald-500">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Economia</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <Trophy className="h-5 w-5 text-emerald-500" />
              <span className="text-xl font-bold text-emerald-600" data-testid="text-savings">
                {savingsPercent}%
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      {minimumDecrement > 0 && (
        <div className="flex items-center gap-2 text-sm text-muted-foreground bg-muted/50 rounded-lg px-4 py-2" data-testid="text-minimum-decrement">
          <AlertCircle className="h-4 w-4" />
          <span>Decremento mínimo: {formatCurrency(minimumDecrement)}</span>
        </div>
      )}

      <Separator />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-1">
          <Card className="border-t-4 border-t-[#003467]">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Send className="h-5 w-5 text-[#003467]" />
                Enviar Lance
              </CardTitle>
              <CardDescription>
                {isActive
                  ? "Insira o valor do seu lance abaixo."
                  : "Este leilão não está aceitando lances no momento."}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmitBid} className="space-y-4" data-testid="bid-form">
                <div className="space-y-2">
                  <label className="text-sm font-medium" htmlFor="bid-amount">
                    Valor do Lance (R$)
                  </label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="bid-amount"
                      type="text"
                      inputMode="decimal"
                      placeholder="0,00"
                      value={bidAmount}
                      onChange={(e) => setBidAmount(e.target.value)}
                      className="pl-9"
                      disabled={!isActive || submitting}
                      data-testid="input-bid-amount"
                    />
                  </div>
                  {maxAllowedBid > 0 && (
                    <p className="text-xs text-muted-foreground">
                      Lance máximo permitido: {formatCurrency(maxAllowedBid)}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium" htmlFor="bid-notes">
                    Observações (opcional)
                  </label>
                  <Input
                    id="bid-notes"
                    type="text"
                    placeholder="Condições, prazos, etc."
                    value={bidNotes}
                    onChange={(e) => setBidNotes(e.target.value)}
                    disabled={!isActive || submitting}
                    data-testid="input-bid-notes"
                  />
                </div>

                <Button
                  type="submit"
                  className="w-full bg-[#3DDE59] text-[#003467] font-bold hover:bg-[#32c94d] gap-2"
                  disabled={!isActive || submitting || !bidAmount}
                  data-testid="button-submit-bid"
                >
                  {submitting ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Gavel className="h-4 w-4" />
                  )}
                  Enviar Lance
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Clock className="h-5 w-5 text-[#003467]" />
                    Histórico de Lances
                  </CardTitle>
                  <CardDescription>Lances registrados neste leilão</CardDescription>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={fetchAuction}
                  className="h-8 w-8"
                  data-testid="button-refresh-bids"
                >
                  <RefreshCw className="h-4 w-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/50">
                      <TableHead className="w-[50px]">#</TableHead>
                      <TableHead>Fornecedor</TableHead>
                      <TableHead className="text-right">Valor</TableHead>
                      <TableHead>Data/Hora</TableHead>
                      <TableHead>Observações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {sortedBids.length === 0 ? (
                      <TableRow>
                        <TableCell
                          colSpan={5}
                          className="text-center py-8 text-muted-foreground"
                          data-testid="text-no-bids"
                        >
                          Nenhum lance registrado ainda
                        </TableCell>
                      </TableRow>
                    ) : (
                      sortedBids.map((bid, index) => {
                        const bidderKey = bid.bidderId || bid.supplierId?.toString() || bid.companyId || "";
                        const isOwnBid = currentUser?.id ? bidderKey === currentUser.id : false;
                        const bidRanking = [...bids]
                          .sort((a, b) => Number(a.amount) - Number(b.amount))
                          .findIndex((b) => b.id === bid.id) + 1;

                        return (
                          <TableRow
                            key={bid.id || index}
                            className={`transition-colors ${isOwnBid ? "bg-[#3DDE59]/10 hover:bg-[#3DDE59]/20" : "hover:bg-muted/30"}`}
                            data-testid={`row-bid-${bid.id || index}`}
                          >
                            <TableCell className="text-muted-foreground text-sm">
                              {index + 1}
                            </TableCell>
                            <TableCell className="font-medium" data-testid={`text-bidder-${bid.id || index}`}>
                              <div className="flex items-center gap-2">
                                <span>{bid.companyName || `Fornecedor ${bidRanking}`}</span>
                                {isOwnBid && (
                                  <Badge variant="outline" className="text-xs bg-[#3DDE59]/20 text-[#003467] border-[#3DDE59]">
                                    Você
                                  </Badge>
                                )}
                              </div>
                            </TableCell>
                            <TableCell
                              className="text-right font-mono font-medium"
                              data-testid={`text-bid-amount-${bid.id || index}`}
                            >
                              {formatCurrency(Number(bid.amount))}
                            </TableCell>
                            <TableCell className="text-sm text-muted-foreground">
                              {new Date(bid.createdAt).toLocaleString("pt-BR", {
                                day: "2-digit",
                                month: "2-digit",
                                hour: "2-digit",
                                minute: "2-digit",
                                second: "2-digit",
                              })}
                            </TableCell>
                            <TableCell className="text-sm text-muted-foreground max-w-[150px] truncate">
                              {bid.notes || "—"}
                            </TableCell>
                          </TableRow>
                        );
                      })
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
