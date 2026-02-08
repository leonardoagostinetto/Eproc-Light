import { useState, useEffect } from "react";
import { Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Gavel,
  Timer,
  TrendingDown,
  ArrowRight,
  Clock,
  DollarSign,
  Loader2,
} from "lucide-react";

type AuctionStatus = "active" | "scheduled" | "completed" | "cancelled" | "paused" | "draft";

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

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value);

const statusConfig: Record<string, { label: string; className: string }> = {
  active: { label: "Ativo", className: "bg-green-50 text-green-700 border-green-200" },
  scheduled: { label: "Agendado", className: "bg-blue-50 text-blue-700 border-blue-200" },
  completed: { label: "Concluído", className: "bg-gray-100 text-gray-700 border-gray-200" },
  cancelled: { label: "Cancelado", className: "bg-red-50 text-red-700 border-red-200" },
  paused: { label: "Pausado", className: "bg-yellow-50 text-yellow-700 border-yellow-200" },
  draft: { label: "Rascunho", className: "bg-gray-100 text-gray-700 border-gray-200" },
};

function StatusBadge({ status }: { status: string }) {
  const config = statusConfig[status] || statusConfig.draft;
  return (
    <Badge
      variant="outline"
      className={`${config.className} border px-2 py-0.5 text-xs font-medium`}
      data-testid={`badge-status-${status}`}
    >
      {config.label}
    </Badge>
  );
}

function formatTimeRemaining(endTime: string): string {
  const diff = new Date(endTime).getTime() - Date.now();
  if (diff <= 0) return "Encerrado";
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  if (hours >= 24) {
    const days = Math.floor(hours / 24);
    return `${days}d ${hours % 24}h`;
  }
  return `${hours}h ${minutes}min`;
}

export default function SupplierAuctionsPage() {
  const [auctions, setAuctions] = useState<Auction[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const fetchAuctions = async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/auctions/active", {
        credentials: "include",
      });
      if (response.ok) {
        const data = await response.json();
        setAuctions(Array.isArray(data) ? data : data.auctions || []);
      }
    } catch (error) {
      console.error("Erro ao carregar leilões:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAuctions();
  }, []);

  const filteredAuctions = auctions.filter((auction) => {
    if (statusFilter === "all") return true;
    return auction.status === statusFilter;
  });

  return (
    <div className="space-y-6" data-testid="supplier-auctions-page">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1
            className="text-3xl font-heading font-bold text-[#003467]"
            data-testid="page-title"
          >
            Leilões Reversos
          </h1>
          <p className="text-muted-foreground">
            Participe de leilões ativos e ofereça seus melhores preços.
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2" data-testid="status-filters">
        {[
          { value: "all", label: "Todos" },
          { value: "active", label: "Ativos" },
          { value: "scheduled", label: "Agendados" },
        ].map((filter) => (
          <Button
            key={filter.value}
            variant={statusFilter === filter.value ? "default" : "outline"}
            size="sm"
            onClick={() => setStatusFilter(filter.value)}
            className={
              statusFilter === filter.value
                ? "bg-[#003467] text-white hover:bg-[#002850]"
                : ""
            }
            data-testid={`filter-${filter.value}`}
          >
            {filter.label}
          </Button>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12" data-testid="loading-spinner">
          <Loader2 className="h-8 w-8 animate-spin text-[#003467]" />
        </div>
      ) : filteredAuctions.length === 0 ? (
        <Card className="border-dashed" data-testid="empty-state">
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <Gavel className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold text-[#003467]">
              Nenhum leilão encontrado
            </h3>
            <p className="text-muted-foreground mt-1">
              Não há leilões disponíveis no momento. Volte mais tarde.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" data-testid="auctions-grid">
          {filteredAuctions.map((auction) => {
            const startingPrice = Number(auction.startingPrice) || 0;
            const currentLowest = Number(auction.currentLowestBid) || 0;

            return (
              <Card
                key={auction.id}
                className="border-none shadow-sm hover:shadow-md transition-shadow"
                data-testid={`card-auction-${auction.id}`}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between gap-2">
                    <CardTitle
                      className="text-lg font-bold text-[#003467] leading-tight"
                      data-testid={`text-title-${auction.id}`}
                    >
                      {auction.title}
                    </CardTitle>
                    <StatusBadge status={auction.status} />
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="flex items-center gap-2">
                      <DollarSign className="h-4 w-4 text-[#003467]" />
                      <div>
                        <p className="text-xs text-muted-foreground">Preço Inicial</p>
                        <p
                          className="text-sm font-semibold"
                          data-testid={`text-starting-price-${auction.id}`}
                        >
                          {formatCurrency(startingPrice)}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <TrendingDown className="h-4 w-4 text-[#3DDE59]" />
                      <div>
                        <p className="text-xs text-muted-foreground">Menor Lance</p>
                        <p
                          className="text-sm font-semibold text-[#3DDE59]"
                          data-testid={`text-lowest-bid-${auction.id}`}
                        >
                          {currentLowest > 0 ? formatCurrency(currentLowest) : "—"}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-1.5 text-muted-foreground">
                      <Clock className="h-4 w-4" />
                      <span data-testid={`text-time-remaining-${auction.id}`}>
                        {formatTimeRemaining(auction.endTime)}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 text-muted-foreground">
                      <Gavel className="h-4 w-4" />
                      <span data-testid={`text-bids-count-${auction.id}`}>
                        {auction.totalBids || 0} lances
                      </span>
                    </div>
                  </div>

                  <Link href={`/supplier/auctions/${auction.id}`}>
                    <Button
                      className="w-full bg-[#003467] text-white hover:bg-[#002850] gap-2"
                      data-testid={`button-participate-${auction.id}`}
                    >
                      <Timer className="h-4 w-4" />
                      Participar
                      <ArrowRight className="h-4 w-4 ml-auto" />
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
