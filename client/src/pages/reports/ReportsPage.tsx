import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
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
import { FileText, TrendingUp, DollarSign, ShoppingCart, Building2, Download, Eye, Loader2 } from "lucide-react";

interface ReportConfig {
  type: string;
  title: string;
  description: string;
  icon: React.ElementType;
  endpoint: string;
  statusOptions: { value: string; label: string }[];
  columns: { key: string; label: string }[];
  hasDateFilter: boolean;
}

const reportConfigs: ReportConfig[] = [
  {
    type: "requests",
    title: "Requisições",
    description: "Relatório completo de requisições de compra com filtros por status e período.",
    icon: FileText,
    endpoint: "/api/reports/requests",
    statusOptions: [
      { value: "draft", label: "Rascunho" },
      { value: "pending", label: "Pendente" },
      { value: "approved", label: "Aprovada" },
      { value: "in_progress", label: "Em Andamento" },
      { value: "completed", label: "Concluída" },
      { value: "cancelled", label: "Cancelada" },
    ],
    columns: [
      { key: "code", label: "Código" },
      { key: "title", label: "Título" },
      { key: "type", label: "Tipo" },
      { key: "status", label: "Status" },
      { key: "estimatedValue", label: "Valor Estimado" },
      { key: "currency", label: "Moeda" },
      { key: "createdAt", label: "Data Criação" },
    ],
    hasDateFilter: true,
  },
  {
    type: "proposals",
    title: "Propostas",
    description: "Relatório de propostas recebidas de fornecedores com valores e condições.",
    icon: TrendingUp,
    endpoint: "/api/reports/proposals",
    statusOptions: [
      { value: "draft", label: "Rascunho" },
      { value: "submitted", label: "Enviada" },
      { value: "under_review", label: "Em Análise" },
      { value: "accepted", label: "Aceita" },
      { value: "rejected", label: "Rejeitada" },
    ],
    columns: [
      { key: "code", label: "Código" },
      { key: "totalAmount", label: "Valor Total" },
      { key: "totalIcms", label: "ICMS Total" },
      { key: "totalIpi", label: "IPI Total" },
      { key: "status", label: "Status" },
      { key: "paymentTerms", label: "Cond. Pagamento" },
      { key: "currency", label: "Moeda" },
      { key: "createdAt", label: "Data Criação" },
    ],
    hasDateFilter: true,
  },
  {
    type: "budgets",
    title: "Orçamentos",
    description: "Relatório de alocação orçamentária por departamento e período.",
    icon: DollarSign,
    endpoint: "/api/reports/budgets",
    statusOptions: [],
    columns: [
      { key: "year", label: "Ano" },
      { key: "month", label: "Mês" },
      { key: "department", label: "Departamento" },
      { key: "totalAmount", label: "Total" },
      { key: "committedAmount", label: "Comprometido" },
      { key: "spentAmount", label: "Gasto" },
      { key: "currency", label: "Moeda" },
    ],
    hasDateFilter: false,
  },
  {
    type: "orders",
    title: "Pedidos",
    description: "Relatório de pedidos de compra emitidos e seu acompanhamento.",
    icon: ShoppingCart,
    endpoint: "/api/reports/orders",
    statusOptions: [
      { value: "pending", label: "Pendente" },
      { value: "confirmed", label: "Confirmado" },
      { value: "shipped", label: "Enviado" },
      { value: "delivered", label: "Entregue" },
      { value: "cancelled", label: "Cancelado" },
    ],
    columns: [
      { key: "code", label: "Código" },
      { key: "status", label: "Status" },
      { key: "totalAmount", label: "Valor Total" },
      { key: "paymentStatus", label: "Status Pagamento" },
      { key: "paymentTerms", label: "Cond. Pagamento" },
      { key: "deliveryDate", label: "Data Entrega" },
      { key: "createdAt", label: "Data Criação" },
    ],
    hasDateFilter: true,
  },
  {
    type: "suppliers",
    title: "Fornecedores",
    description: "Relatório cadastral de fornecedores com classificação e status.",
    icon: Building2,
    endpoint: "/api/reports/suppliers",
    statusOptions: [
      { value: "active", label: "Ativo" },
      { value: "inactive", label: "Inativo" },
      { value: "blocked", label: "Bloqueado" },
    ],
    columns: [
      { key: "name", label: "Nome" },
      { key: "cnpj", label: "CNPJ" },
      { key: "category", label: "Categoria" },
      { key: "stateCode", label: "UF" },
      { key: "email", label: "Email" },
      { key: "phone", label: "Telefone" },
      { key: "rating", label: "Rating" },
      { key: "status", label: "Status" },
    ],
    hasDateFilter: false,
  },
];

function formatCellValue(value: any, key: string): string {
  if (value === null || value === undefined) return "-";
  if (key === "createdAt" || key === "deliveryDate" || key === "validUntil") {
    const date = new Date(value);
    return isNaN(date.getTime()) ? String(value) : date.toLocaleDateString("pt-BR");
  }
  if (key === "month") return value ? String(value) : "Anual";
  return String(value);
}

function ReportCard({ config }: { config: ReportConfig }) {
  const [status, setStatus] = useState<string>("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [viewData, setViewData] = useState<any[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [total, setTotal] = useState(0);

  const buildQueryParams = (format?: string) => {
    const params = new URLSearchParams();
    if (format) params.set("format", format);
    if (status && status !== "all") params.set("status", status);
    if (dateFrom) params.set("dateFrom", dateFrom);
    if (dateTo) params.set("dateTo", dateTo);
    return params.toString();
  };

  const handleExport = () => {
    const query = buildQueryParams("csv");
    window.open(`${config.endpoint}?${query}`, "_blank");
  };

  const handleView = async () => {
    setLoading(true);
    try {
      const query = buildQueryParams();
      const res = await fetch(`${config.endpoint}?${query}`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch");
      const json = await res.json();
      setViewData(json.data);
      setTotal(json.total);
    } catch {
      setViewData([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  };

  const Icon = config.icon;

  return (
    <Card data-testid={`report-card-${config.type}`} className="border shadow-sm">
      <CardHeader className="pb-3">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-[#003467]/10">
            <Icon className="h-5 w-5 text-[#003467]" />
          </div>
          <div>
            <CardTitle className="text-lg">{config.title}</CardTitle>
            <CardDescription className="text-sm mt-1">{config.description}</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap gap-3 items-end">
          {config.statusOptions.length > 0 && (
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">Status</label>
              <Select value={status} onValueChange={setStatus}>
                <SelectTrigger data-testid={`select-status-${config.type}`} className="w-[180px]">
                  <SelectValue placeholder="Todos" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos</SelectItem>
                  {config.statusOptions.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
          {config.hasDateFilter && (
            <>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">Data Início</label>
                <Input
                  data-testid={`input-date-from-${config.type}`}
                  type="date"
                  value={dateFrom}
                  onChange={(e) => setDateFrom(e.target.value)}
                  className="w-[160px]"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">Data Fim</label>
                <Input
                  data-testid={`input-date-to-${config.type}`}
                  type="date"
                  value={dateTo}
                  onChange={(e) => setDateTo(e.target.value)}
                  className="w-[160px]"
                />
              </div>
            </>
          )}
        </div>

        <div className="flex gap-2">
          <Button
            data-testid={`button-export-${config.type}`}
            onClick={handleExport}
            className="bg-[#003467] hover:bg-[#002a52]"
          >
            <Download className="h-4 w-4 mr-2" />
            Exportar CSV
          </Button>
          <Button
            data-testid={`button-view-${config.type}`}
            variant="outline"
            onClick={handleView}
            disabled={loading}
          >
            {loading ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Eye className="h-4 w-4 mr-2" />}
            Visualizar
          </Button>
        </div>

        {viewData !== null && (
          <div className="mt-4 border rounded-lg overflow-auto max-h-[400px]">
            <div className="flex items-center justify-between px-4 py-2 bg-muted/50 border-b">
              <span className="text-sm font-medium">{total} registro(s) encontrado(s)</span>
              {total > 0 && <Badge variant="secondary">{total}</Badge>}
            </div>
            {viewData.length === 0 ? (
              <div className="p-8 text-center text-muted-foreground">
                Nenhum registro encontrado com os filtros selecionados.
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    {config.columns.map((col) => (
                      <TableHead key={col.key}>{col.label}</TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {viewData.map((row, idx) => (
                    <TableRow key={row.id || idx}>
                      {config.columns.map((col) => (
                        <TableCell key={col.key}>{formatCellValue(row[col.key], col.key)}</TableCell>
                      ))}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default function ReportsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-heading font-bold text-foreground">Relatórios</h1>
        <p className="text-muted-foreground">Exporte dados do sistema em formato CSV para análise externa.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-1 lg:grid-cols-2">
        {reportConfigs.map((config) => (
          <ReportCard key={config.type} config={config} />
        ))}
      </div>
    </div>
  );
}
