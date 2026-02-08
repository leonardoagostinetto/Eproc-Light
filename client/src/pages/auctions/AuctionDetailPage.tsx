import { useState, useEffect } from "react";
import { useParams } from "wouter";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Separator } from "@/components/ui/separator";
import {
  Timer,
  Gavel,
  TrendingDown,
  Users,
  ArrowLeft,
  Play,
  Pause,
  X,
  Trophy,
  Clock,
} from "lucide-react";
import { Link } from "wouter";

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value);

type AuctionStatus = "draft" | "scheduled" | "active" | "paused" | "completed" | "cancelled";

const statusConfig: Record<AuctionStatus, { label: string; className: string }> = {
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
    <Badge variant="outline" className={`${config.className} border px-3 py-1 font-medium text-sm`}>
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

export default function AuctionDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [auction, setAuction] = useState<any>(null);
  const [bids, setBids] = useState<any[]>([]);
  const [participants, setParticipants] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [timeRemaining, setTimeRemaining] = useState<string>("--:--:--");
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    async function fetchAuction() {
      try {
        setLoading(true);
        const res = await fetch(`/api/auctions/${id}`, { credentials: "include" });
        if (res.ok) {
          const data = await res.json();
          setAuction(data.auction || data);
          setBids(data.bids || []);
          setParticipants(data.participants || []);
        }
      } catch (error) {
        console.error("Erro ao carregar leilão:", error);
      } finally {
        setLoading(false);
      }
    }
    if (id) fetchAuction();
  }, [id]);

  useEffect(() => {
    if (!auction?.endTime) return;
    const interval = setInterval(() => {
      const diff = new Date(auction.endTime).getTime() - Date.now();
      setTimeRemaining(formatCountdown(diff));
    }, 1000);
    return () => clearInterval(interval);
  }, [auction?.endTime]);

  async function updateStatus(newStatus: string) {
    try {
      setUpdating(true);
      const res = await fetch(`/api/auctions/${id}`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) {
        const data = await res.json();
        setAuction(data.auction || data);
      }
    } catch (error) {
      console.error("Erro ao atualizar status:", error);
    } finally {
      setUpdating(false);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-muted-foreground">Carregando leilão...</div>
      </div>
    );
  }

  if (!auction) {
    return (
      <div className="space-y-4">
        <Link href="/auctions">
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

  const startingPrice = Number(auction.startingPrice) || 0;
  const currentLowest = Number(auction.currentLowestBid) || 0;
  const totalBids = auction.totalBids || bids.length;
  const savingsPercent =
    startingPrice > 0 && currentLowest > 0
      ? (((startingPrice - currentLowest) / startingPrice) * 100).toFixed(1)
      : "0.0";

  const bidderLabels = new Map<string, string>();
  let labelIndex = 0;
  function getBidderLabel(bidderId: string): string {
    if (!bidderLabels.has(bidderId)) {
      const letter = String.fromCharCode(65 + labelIndex);
      bidderLabels.set(bidderId, `Fornecedor ${letter}`);
      labelIndex++;
    }
    return bidderLabels.get(bidderId)!;
  }

  const participantStatusLabels: Record<string, { label: string; className: string }> = {
    invited: { label: "Convidado", className: "bg-blue-50 text-blue-700 border-blue-200" },
    accepted: { label: "Aceito", className: "bg-green-50 text-green-700 border-green-200" },
    declined: { label: "Recusado", className: "bg-red-50 text-red-700 border-red-200" },
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Link href="/auctions">
          <Button variant="ghost" size="icon" className="h-8 w-8" data-testid="button-back">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div className="flex-1">
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-2xl font-heading font-bold text-foreground" data-testid="text-auction-title">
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
        <div className="flex items-center gap-2">
          {(auction.status === "draft" || auction.status === "scheduled") && (
            <Button
              onClick={() => updateStatus("active")}
              disabled={updating}
              className="gap-2 bg-[#3DDE59] text-white hover:bg-[#35c94f]"
              data-testid="button-start-auction"
            >
              <Play className="h-4 w-4" />
              Iniciar Leilão
            </Button>
          )}
          {auction.status === "active" && (
            <Button
              onClick={() => updateStatus("paused")}
              disabled={updating}
              variant="outline"
              className="gap-2 border-yellow-400 text-yellow-700 hover:bg-yellow-50"
              data-testid="button-pause-auction"
            >
              <Pause className="h-4 w-4" />
              Pausar
            </Button>
          )}
          {auction.status === "paused" && (
            <Button
              onClick={() => updateStatus("active")}
              disabled={updating}
              className="gap-2 bg-[#3DDE59] text-white hover:bg-[#35c94f]"
              data-testid="button-resume-auction"
            >
              <Play className="h-4 w-4" />
              Retomar
            </Button>
          )}
          {auction.status !== "completed" && auction.status !== "cancelled" && (
            <Button
              onClick={() => updateStatus("cancelled")}
              disabled={updating}
              variant="outline"
              className="gap-2 border-red-300 text-red-600 hover:bg-red-50"
              data-testid="button-cancel-auction"
            >
              <X className="h-4 w-4" />
              Cancelar
            </Button>
          )}
        </div>
      </div>

      {auction.status === "active" && (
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
              <Gavel className="h-5 w-5 text-[#003467]" />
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
              <Users className="h-5 w-5 text-blue-500" />
              <span className="text-xl font-bold" data-testid="text-total-bids">
                {totalBids}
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

      <Separator />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Gavel className="h-5 w-5 text-[#003467]" />
                Histórico de Lances
              </CardTitle>
              <CardDescription>Lances recebidos em ordem cronológica</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/50">
                      <TableHead className="w-[50px]">#</TableHead>
                      <TableHead>Fornecedor</TableHead>
                      <TableHead className="text-right">Valor do Lance</TableHead>
                      <TableHead>Data/Hora</TableHead>
                      <TableHead className="text-center">Ranking</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {bids.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                          Nenhum lance registrado ainda
                        </TableCell>
                      </TableRow>
                    ) : (
                      bids.map((bid: any, index: number) => {
                        const sortedBids = [...bids].sort(
                          (a, b) => Number(a.amount) - Number(b.amount)
                        );
                        const ranking = sortedBids.findIndex((b) => b.id === bid.id) + 1;
                        return (
                          <TableRow
                            key={bid.id || index}
                            className="hover:bg-muted/30 transition-colors"
                            data-testid={`row-bid-${bid.id || index}`}
                          >
                            <TableCell className="text-muted-foreground text-sm">
                              {index + 1}
                            </TableCell>
                            <TableCell className="font-medium" data-testid={`text-bidder-${bid.id || index}`}>
                              {getBidderLabel(bid.bidderId || bid.companyId || `bidder-${index}`)}
                            </TableCell>
                            <TableCell className="text-right font-mono font-medium" data-testid={`text-bid-amount-${bid.id || index}`}>
                              {formatCurrency(Number(bid.amount))}
                            </TableCell>
                            <TableCell className="text-sm text-muted-foreground" data-testid={`text-bid-time-${bid.id || index}`}>
                              {bid.createdAt
                                ? new Date(bid.createdAt).toLocaleString("pt-BR")
                                : "—"}
                            </TableCell>
                            <TableCell className="text-center">
                              {ranking === 1 ? (
                                <Badge className="bg-[#3DDE59] text-white border-0">
                                  <Trophy className="h-3 w-3 mr-1" />
                                  1º
                                </Badge>
                              ) : (
                                <Badge variant="outline" className="font-mono">
                                  {ranking}º
                                </Badge>
                              )}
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

        <div>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5 text-[#003467]" />
                Participantes
              </CardTitle>
              <CardDescription>Fornecedores convidados para o leilão</CardDescription>
            </CardHeader>
            <CardContent>
              {participants.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">
                  Nenhum participante registrado
                </p>
              ) : (
                <div className="space-y-3">
                  {participants.map((p: any, index: number) => {
                    const pStatus =
                      participantStatusLabels[p.status] || participantStatusLabels.invited;
                    return (
                      <div
                        key={p.id || index}
                        className="flex items-center justify-between p-3 rounded-lg border bg-muted/20"
                        data-testid={`participant-${p.id || index}`}
                      >
                        <div>
                          <p className="font-medium text-sm">
                            {p.companyName || `Fornecedor ${String.fromCharCode(65 + index)}`}
                          </p>
                          {p.email && (
                            <p className="text-xs text-muted-foreground">{p.email}</p>
                          )}
                        </div>
                        <Badge
                          variant="outline"
                          className={`${pStatus.className} border text-xs`}
                        >
                          {pStatus.label}
                        </Badge>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>

          {auction.startTime && (
            <Card className="mt-4">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <Clock className="h-4 w-4 text-[#003467]" />
                  Informações do Leilão
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Início</span>
                  <span className="font-medium">
                    {new Date(auction.startTime).toLocaleString("pt-BR")}
                  </span>
                </div>
                {auction.endTime && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Término</span>
                    <span className="font-medium">
                      {new Date(auction.endTime).toLocaleString("pt-BR")}
                    </span>
                  </div>
                )}
                {auction.auctionType && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Tipo</span>
                    <span className="font-medium">
                      {auction.auctionType === "english_reverse"
                        ? "Inglês Reverso"
                        : auction.auctionType === "sealed_bid"
                        ? "Lance Selado"
                        : auction.auctionType === "dutch_reverse"
                        ? "Holandês Reverso"
                        : auction.auctionType}
                    </span>
                  </div>
                )}
                {auction.minimumDecrement && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Decremento Mínimo</span>
                    <span className="font-medium">
                      {auction.decrementType === "percentage"
                        ? `${auction.minimumDecrement}%`
                        : formatCurrency(Number(auction.minimumDecrement))}
                    </span>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
