import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  ArrowLeft,
  FileText,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  Loader2,
  Eye,
  TrendingUp,
  DollarSign,
} from "lucide-react";

interface ProposalWithRequest {
  id: string;
  code: string;
  status: string;
  totalAmount: string | null;
  submittedAt: string | null;
  createdAt: string;
  requestTitle: string;
  requestCode: string;
  requestStatus: string;
  requestDeadline: string | null;
  companyName: string;
}

export default function SupplierMyProposalsPage() {
  const [, setLocation] = useLocation();
  const [proposals, setProposals] = useState<ProposalWithRequest[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProposals();
  }, []);

  const fetchProposals = async () => {
    try {
      const response = await fetch("/api/supplier/my-proposals", {
        credentials: "include",
      });
      if (response.ok) {
        const data = await response.json();
        setProposals(data);
      }
    } catch (error) {
      console.error("Error fetching proposals:", error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "draft":
        return (
          <Badge variant="outline" className="border-gray-400 text-gray-600">
            <FileText className="h-3 w-3 mr-1" /> Rascunho
          </Badge>
        );
      case "submitted":
        return (
          <Badge variant="outline" className="border-blue-500 text-blue-600 bg-blue-50">
            <Clock className="h-3 w-3 mr-1" /> Enviada
          </Badge>
        );
      case "under_review":
        return (
          <Badge variant="outline" className="border-amber-500 text-amber-600 bg-amber-50">
            <AlertCircle className="h-3 w-3 mr-1" /> Em Análise
          </Badge>
        );
      case "accepted":
        return (
          <Badge variant="outline" className="border-green-500 text-green-600 bg-green-50">
            <CheckCircle className="h-3 w-3 mr-1" /> Aceita
          </Badge>
        );
      case "rejected":
        return (
          <Badge variant="outline" className="border-red-500 text-red-600 bg-red-50">
            <XCircle className="h-3 w-3 mr-1" /> Rejeitada
          </Badge>
        );
      default:
        return (
          <Badge variant="outline">
            {status}
          </Badge>
        );
    }
  };

  const getRequestStatusBadge = (status: string) => {
    switch (status) {
      case "published":
        return (
          <Badge variant="secondary" className="bg-green-100 text-green-700">
            Aberta
          </Badge>
        );
      case "closed":
        return (
          <Badge variant="secondary" className="bg-gray-100 text-gray-700">
            Encerrada
          </Badge>
        );
      case "cancelled":
        return (
          <Badge variant="secondary" className="bg-red-100 text-red-700">
            Cancelada
          </Badge>
        );
      default:
        return (
          <Badge variant="secondary">
            {status}
          </Badge>
        );
    }
  };

  const formatCurrency = (value: string | null) => {
    if (!value) return "-";
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(parseFloat(value));
  };

  const formatDate = (date: string | null) => {
    if (!date) return "-";
    return new Date(date).toLocaleDateString("pt-BR");
  };

  const stats = {
    total: proposals.length,
    submitted: proposals.filter((p) => p.status === "submitted").length,
    accepted: proposals.filter((p) => p.status === "accepted").length,
    totalValue: proposals
      .filter((p) => p.totalAmount)
      .reduce((sum, p) => sum + parseFloat(p.totalAmount || "0"), 0),
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-heading font-bold text-[#003467]" data-testid="page-title">
            Minhas Propostas
          </h1>
          <p className="text-muted-foreground">
            Acompanhe o status de todas as suas propostas enviadas
          </p>
        </div>
        <Button
          variant="outline"
          onClick={() => setLocation("/supplier/opportunities")}
          data-testid="back-to-opportunities"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Ver Oportunidades
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card data-testid="stat-total">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total de Propostas</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
          </CardContent>
        </Card>

        <Card data-testid="stat-submitted">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Aguardando Análise</CardTitle>
            <Clock className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{stats.submitted}</div>
          </CardContent>
        </Card>

        <Card data-testid="stat-accepted">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Propostas Aceitas</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{stats.accepted}</div>
          </CardContent>
        </Card>

        <Card data-testid="stat-value">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Valor Total</CardTitle>
            <DollarSign className="h-4 w-4 text-[#3DDE59]" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-[#003467]">
              {formatCurrency(stats.totalValue.toString())}
            </div>
          </CardContent>
        </Card>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-[#003467]" />
        </div>
      ) : proposals.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <FileText className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold text-[#003467]">
              Nenhuma proposta encontrada
            </h3>
            <p className="text-muted-foreground max-w-md mb-4">
              Você ainda não enviou nenhuma proposta. Explore as oportunidades disponíveis.
            </p>
            <Button
              onClick={() => setLocation("/supplier/opportunities")}
              className="bg-[#003467] hover:bg-[#002850]"
            >
              Ver Oportunidades
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="p-0">
            <Table data-testid="proposals-table">
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead>Proposta</TableHead>
                  <TableHead>Requisição</TableHead>
                  <TableHead>Valor</TableHead>
                  <TableHead>Data de Envio</TableHead>
                  <TableHead>Status da Proposta</TableHead>
                  <TableHead>Status da Concorrência</TableHead>
                  <TableHead className="text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {proposals.map((proposal) => (
                  <TableRow key={proposal.id} data-testid={`proposal-row-${proposal.code}`}>
                    <TableCell className="font-medium">
                      <div className="flex flex-col">
                        <span className="font-mono text-sm">{proposal.code}</span>
                        <span className="text-xs text-muted-foreground">
                          {proposal.companyName}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="font-medium text-[#003467]">
                          {proposal.requestCode}
                        </span>
                        <span className="text-xs text-muted-foreground line-clamp-1">
                          {proposal.requestTitle}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="font-medium">
                      {formatCurrency(proposal.totalAmount)}
                    </TableCell>
                    <TableCell>{formatDate(proposal.submittedAt)}</TableCell>
                    <TableCell>{getStatusBadge(proposal.status)}</TableCell>
                    <TableCell>{getRequestStatusBadge(proposal.requestStatus)}</TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() =>
                          setLocation(`/supplier/opportunities/${proposal.id}/proposal`)
                        }
                        data-testid={`view-proposal-${proposal.code}`}
                      >
                        <Eye className="h-4 w-4 mr-1" />
                        Ver
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
