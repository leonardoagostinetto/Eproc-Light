import { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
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
import {
  Gavel,
  Plus,
  Clock,
  Eye,
  TrendingDown,
  Users,
  Timer,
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

function getTimeRemaining(endTime: string): string {
  const now = new Date().getTime();
  const end = new Date(endTime).getTime();
  const diff = end - now;
  if (diff <= 0) return "Encerrado";
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  if (days > 0) return `${days}d ${hours}h`;
  if (hours > 0) return `${hours}h ${minutes}m`;
  return `${minutes}m`;
}

function StatusBadge({ status }: { status: string }) {
  const config = statusConfig[status as AuctionStatus] || statusConfig.draft;
  return (
    <Badge variant="outline" className={`${config.className} border px-2.5 py-0.5 font-medium`}>
      {config.label}
    </Badge>
  );
}

export default function AuctionsPage() {
  const [auctions, setAuctions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("all");

  useEffect(() => {
    async function fetchAuctions() {
      try {
        setLoading(true);
        const res = await fetch("/api/auctions", { credentials: "include" });
        if (res.ok) {
          const data = await res.json();
          setAuctions(Array.isArray(data) ? data : []);
        }
      } catch (error) {
        console.error("Erro ao carregar leilões:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchAuctions();
  }, []);

  const tabs = [
    { key: "all", label: "Todos" },
    { key: "active", label: "Ativos" },
    { key: "scheduled", label: "Agendados" },
    { key: "completed", label: "Concluídos" },
  ];

  const filteredAuctions = auctions.filter((a) => {
    if (activeTab === "all") return true;
    return a.status === activeTab;
  });

  const stats = {
    total: auctions.length,
    active: auctions.filter((a) => a.status === "active").length,
    scheduled: auctions.filter((a) => a.status === "scheduled").length,
    completed: auctions.filter((a) => a.status === "completed").length,
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-heading font-bold text-foreground" data-testid="text-page-title">
            Leilões Reversos
          </h1>
          <p className="text-muted-foreground">
            Gerencie leilões reversos para obter os melhores preços dos fornecedores.
          </p>
        </div>
        <Link href="/auctions/new">
          <Button
            className="gap-2 shadow-md bg-[#003467] text-white hover:bg-[#002850]"
            data-testid="button-create-auction"
          >
            <Plus className="h-4 w-4" />
            Criar Leilão Reverso
          </Button>
        </Link>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card className="border-l-4 border-l-[#003467]">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total de Leilões</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <Gavel className="h-5 w-5 text-[#003467]" />
              <span className="text-2xl font-bold" data-testid="text-total-auctions">{stats.total}</span>
            </div>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-[#3DDE59]">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Ativos</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <Timer className="h-5 w-5 text-[#3DDE59]" />
              <span className="text-2xl font-bold" data-testid="text-active-auctions">{stats.active}</span>
            </div>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-blue-500">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Agendados</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-blue-500" />
              <span className="text-2xl font-bold" data-testid="text-scheduled-auctions">{stats.scheduled}</span>
            </div>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-gray-500">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Concluídos</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <TrendingDown className="h-5 w-5 text-gray-500" />
              <span className="text-2xl font-bold" data-testid="text-completed-auctions">{stats.completed}</span>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="shadow-sm border-none ring-1 ring-border/50">
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2 overflow-x-auto">
            {tabs.map((tab) => (
              <Button
                key={tab.key}
                variant={activeTab === tab.key ? "default" : "outline"}
                size="sm"
                onClick={() => setActiveTab(tab.key)}
                className={activeTab === tab.key ? "bg-[#003467] text-white hover:bg-[#002850]" : ""}
                data-testid={`tab-${tab.key}`}
              >
                {tab.label}
              </Button>
            ))}
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead>Título</TableHead>
                  <TableHead>Requisição</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Preço Inicial</TableHead>
                  <TableHead className="text-right">Menor Lance</TableHead>
                  <TableHead className="text-center">Lances</TableHead>
                  <TableHead>Tempo Restante</TableHead>
                  <TableHead className="w-[80px]">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                      Carregando leilões...
                    </TableCell>
                  </TableRow>
                ) : filteredAuctions.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                      <div className="flex flex-col items-center gap-2">
                        <Gavel className="h-8 w-8 text-muted-foreground/50" />
                        <span>Nenhum leilão encontrado</span>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredAuctions.map((auction) => (
                    <TableRow
                      key={auction.id}
                      className="hover:bg-muted/30 cursor-pointer group transition-colors"
                      data-testid={`row-auction-${auction.id}`}
                    >
                      <TableCell className="font-medium" data-testid={`text-title-${auction.id}`}>
                        {auction.title}
                      </TableCell>
                      <TableCell className="text-muted-foreground text-sm" data-testid={`text-request-${auction.id}`}>
                        {auction.requestCode || auction.requestId || "—"}
                      </TableCell>
                      <TableCell data-testid={`text-status-${auction.id}`}>
                        <StatusBadge status={auction.status} />
                      </TableCell>
                      <TableCell className="text-right font-mono text-sm" data-testid={`text-starting-price-${auction.id}`}>
                        {auction.startingPrice ? formatCurrency(Number(auction.startingPrice)) : "—"}
                      </TableCell>
                      <TableCell className="text-right font-mono text-sm" data-testid={`text-current-lowest-${auction.id}`}>
                        {auction.currentLowestBid
                          ? formatCurrency(Number(auction.currentLowestBid))
                          : "—"}
                      </TableCell>
                      <TableCell className="text-center" data-testid={`text-bids-${auction.id}`}>
                        <div className="flex items-center justify-center gap-1">
                          <Users className="h-3.5 w-3.5 text-muted-foreground" />
                          <span>{auction.totalBids || 0}</span>
                        </div>
                      </TableCell>
                      <TableCell data-testid={`text-time-remaining-${auction.id}`}>
                        {auction.endTime && auction.status === "active" ? (
                          <div className="flex items-center gap-1 text-sm">
                            <Clock className="h-3.5 w-3.5 text-[#3DDE59]" />
                            <span className="text-[#3DDE59] font-medium">
                              {getTimeRemaining(auction.endTime)}
                            </span>
                          </div>
                        ) : auction.status === "completed" ? (
                          <span className="text-muted-foreground text-sm">Encerrado</span>
                        ) : auction.status === "scheduled" && auction.startTime ? (
                          <div className="flex items-center gap-1 text-sm">
                            <Clock className="h-3.5 w-3.5 text-blue-500" />
                            <span className="text-blue-600">
                              Inicia {new Date(auction.startTime).toLocaleDateString("pt-BR")}
                            </span>
                          </div>
                        ) : (
                          <span className="text-muted-foreground text-sm">—</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <Link href={`/auctions/${auction.id}`}>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            data-testid={`button-view-${auction.id}`}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                        </Link>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
          <div className="flex items-center justify-between py-4">
            <p className="text-sm text-muted-foreground" data-testid="text-auction-count">
              {filteredAuctions.length} leilão(ões) encontrado(s)
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
