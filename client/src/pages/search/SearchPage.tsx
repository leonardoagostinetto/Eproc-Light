import { useState, useCallback, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Search,
  SlidersHorizontal,
  FileText,
  Building2,
  Package,
  FileCheck,
  ShoppingBag,
  ArrowRight,
  Calendar,
  ChevronLeft,
  ChevronRight,
  X,
  Sparkles,
} from "lucide-react";
import { Link, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

interface SearchResult {
  type: "request" | "proposal" | "company" | "product" | "item";
  id: string;
  title: string;
  subtitle: string;
  score: number;
  url: string;
  data: Record<string, any>;
}

interface SearchResponse {
  results: SearchResult[];
  total: number;
  query: string;
}

const CATEGORIES = [
  { id: "requests", label: "Requisições", icon: FileText, color: "bg-blue-500" },
  { id: "proposals", label: "Propostas", icon: FileCheck, color: "bg-emerald-500" },
  { id: "companies", label: "Empresas", icon: Building2, color: "bg-purple-500" },
  { id: "products", label: "Produtos", icon: Package, color: "bg-orange-500" },
  { id: "items", label: "Itens", icon: ShoppingBag, color: "bg-rose-500" },
];

const STATUS_OPTIONS: Record<string, { value: string; label: string }[]> = {
  requests: [
    { value: "draft", label: "Rascunho" },
    { value: "published", label: "Publicada" },
    { value: "closed", label: "Fechada" },
    { value: "cancelled", label: "Cancelada" },
  ],
  proposals: [
    { value: "submitted", label: "Enviada" },
    { value: "under_review", label: "Em análise" },
    { value: "accepted", label: "Aceita" },
    { value: "rejected", label: "Rejeitada" },
  ],
  companies: [
    { value: "active", label: "Ativa" },
    { value: "pending", label: "Pendente" },
    { value: "blocked", label: "Bloqueada" },
  ],
};

const PAGE_SIZE = 20;

function highlightMatch(text: string, query: string): React.ReactNode {
  if (!text || !query || query.length < 2) return text;
  const regex = new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "gi");
  const parts = text.split(regex);
  return parts.map((part, i) =>
    regex.test(part) ? (
      <mark key={i} className="bg-yellow-200 dark:bg-yellow-700 rounded px-0.5">
        {part}
      </mark>
    ) : (
      part
    )
  );
}

function getTypeIcon(type: string) {
  const cat = CATEGORIES.find((c) => c.id === type + "s" || c.id === type + "ies" || (type === "company" && c.id === "companies") || (type === "item" && c.id === "items") || (type === "request" && c.id === "requests") || (type === "proposal" && c.id === "proposals") || (type === "product" && c.id === "products"));
  return cat;
}

function getTypeLabel(type: string) {
  const map: Record<string, string> = {
    request: "Requisição",
    proposal: "Proposta",
    company: "Empresa",
    product: "Produto",
    item: "Item",
  };
  return map[type] || type;
}

function getStatusBadge(status: string | undefined) {
  if (!status) return null;
  const colors: Record<string, string> = {
    draft: "bg-gray-100 text-gray-700",
    published: "bg-blue-100 text-blue-700",
    closed: "bg-gray-200 text-gray-800",
    cancelled: "bg-red-100 text-red-700",
    submitted: "bg-yellow-100 text-yellow-700",
    under_review: "bg-orange-100 text-orange-700",
    accepted: "bg-green-100 text-green-700",
    rejected: "bg-red-100 text-red-700",
    active: "bg-green-100 text-green-700",
    pending: "bg-yellow-100 text-yellow-700",
    blocked: "bg-red-100 text-red-700",
  };
  const labels: Record<string, string> = {
    draft: "Rascunho",
    published: "Publicada",
    closed: "Fechada",
    cancelled: "Cancelada",
    submitted: "Enviada",
    under_review: "Em análise",
    accepted: "Aceita",
    rejected: "Rejeitada",
    active: "Ativa",
    pending: "Pendente",
    blocked: "Bloqueada",
  };
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${colors[status] || "bg-gray-100 text-gray-700"}`}>
      {labels[status] || status}
    </span>
  );
}

function ScoreIndicator({ score }: { score: number }) {
  const pct = Math.min(Math.round(score * 100), 100);
  const color = pct >= 70 ? "text-green-600" : pct >= 40 ? "text-yellow-600" : "text-gray-400";
  return (
    <span className={`text-xs font-mono ${color}`} title={`Relevância: ${pct}%`}>
      {pct}%
    </span>
  );
}

export default function SearchPage() {
  const [, setLoc] = useLocation();
  const urlParams = new URLSearchParams(window.location.search);
  const initialQ = urlParams.get("q") || "";
  const [searchInput, setSearchInput] = useState(initialQ);
  const [query, setQuery] = useState(initialQ);
  const [selectedCategories, setSelectedCategories] = useState<string[]>(["requests", "proposals", "companies", "products", "items"]);
  const [showFilters, setShowFilters] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [page, setPage] = useState(0);

  const buildQueryString = useCallback(() => {
    const params = new URLSearchParams();
    params.set("q", query);
    params.set("categories", selectedCategories.join(","));
    params.set("limit", String(PAGE_SIZE));
    params.set("offset", String(page * PAGE_SIZE));
    if (statusFilter) params.set("status", statusFilter);
    if (dateFrom) params.set("dateFrom", dateFrom);
    if (dateTo) params.set("dateTo", dateTo);
    return params.toString();
  }, [query, selectedCategories, statusFilter, dateFrom, dateTo, page]);

  const { data, isLoading, isFetching } = useQuery<SearchResponse>({
    queryKey: ["/api/search", query, selectedCategories, statusFilter, dateFrom, dateTo, page],
    queryFn: async () => {
      const res = await apiRequest("GET", `/api/search?${buildQueryString()}`);
      return res.json();
    },
    enabled: query.length >= 2,
    placeholderData: (prev) => prev,
  });

  const handleSearch = useCallback(() => {
    if (searchInput.trim().length >= 2) {
      setQuery(searchInput.trim());
      setPage(0);
    }
  }, [searchInput]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "Enter") handleSearch();
    },
    [handleSearch]
  );

  const toggleCategory = (catId: string) => {
    setSelectedCategories((prev) =>
      prev.includes(catId) ? prev.filter((c) => c !== catId) : [...prev, catId]
    );
    setPage(0);
  };

  const clearFilters = () => {
    setStatusFilter("");
    setDateFrom("");
    setDateTo("");
    setPage(0);
  };

  const totalPages = data ? Math.ceil(data.total / PAGE_SIZE) : 0;

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "/" && !["INPUT", "TEXTAREA"].includes((e.target as HTMLElement).tagName)) {
        e.preventDefault();
        document.getElementById("search-main-input")?.focus();
      }
    };
    window.addEventListener("keydown", down);
    return () => window.removeEventListener("keydown", down);
  }, []);

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div>
        <h1 className="text-3xl font-heading font-bold text-foreground" data-testid="text-search-title">
          Busca Avançada
        </h1>
        <p className="text-muted-foreground">
          Encontre requisições, propostas, empresas, produtos e itens com busca inteligente.
        </p>
      </div>

      <Card className="border-none shadow-md bg-muted/30">
        <CardContent className="p-6">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 h-5 w-5 text-muted-foreground" />
              <Input
                id="search-main-input"
                data-testid="input-search"
                className="pl-10 h-11 text-lg bg-background"
                placeholder="Buscar por nome, código, CNPJ, NCM..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                onKeyDown={handleKeyDown}
              />
              {searchInput && (
                <button
                  className="absolute right-3 top-3 text-muted-foreground hover:text-foreground"
                  onClick={() => { setSearchInput(""); setQuery(""); }}
                  data-testid="button-clear-search"
                >
                  <X className="h-5 w-5" />
                </button>
              )}
            </div>
            <Button
              size="lg"
              className="h-11 px-8 bg-[#003467] hover:bg-[#002850]"
              onClick={handleSearch}
              disabled={searchInput.trim().length < 2}
              data-testid="button-search"
            >
              <Search className="h-4 w-4 mr-2" />
              Buscar
            </Button>
          </div>
          <p className="text-xs text-muted-foreground mt-1.5 ml-1">
            Pressione <kbd className="px-1.5 py-0.5 bg-muted rounded text-[10px] font-mono border">/</kbd> para focar na busca.
            Mínimo 2 caracteres. Resultados fuzzy incluem termos similares.
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            {CATEGORIES.map((cat) => (
              <div key={cat.id} className="flex items-center space-x-2">
                <Checkbox
                  id={`cat-${cat.id}`}
                  checked={selectedCategories.includes(cat.id)}
                  onCheckedChange={() => toggleCategory(cat.id)}
                  data-testid={`checkbox-category-${cat.id}`}
                />
                <Label htmlFor={`cat-${cat.id}`} className="text-sm font-medium cursor-pointer flex items-center gap-1.5">
                  <cat.icon className="h-3.5 w-3.5 text-muted-foreground" />
                  {cat.label}
                </Label>
              </div>
            ))}
            <div className="ml-auto">
              <Button
                variant={showFilters ? "secondary" : "ghost"}
                size="sm"
                onClick={() => setShowFilters(!showFilters)}
                data-testid="button-toggle-filters"
              >
                <SlidersHorizontal className="h-4 w-4 mr-2" />
                Filtros
              </Button>
            </div>
          </div>

          {showFilters && (
            <div className="mt-4 pt-4 border-t flex flex-wrap gap-4 items-end animate-in slide-in-from-top-2 duration-200">
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Status</Label>
                <Select value={statusFilter} onValueChange={(v) => { setStatusFilter(v === "all" ? "" : v); setPage(0); }}>
                  <SelectTrigger className="w-40 h-9" data-testid="select-status-filter">
                    <SelectValue placeholder="Todos" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todos</SelectItem>
                    {Object.entries(STATUS_OPTIONS).flatMap(([, opts]) => opts).filter((v, i, a) => a.findIndex(x => x.value === v.value) === i).map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Data de</Label>
                <Input
                  type="date"
                  className="w-40 h-9"
                  value={dateFrom}
                  onChange={(e) => { setDateFrom(e.target.value); setPage(0); }}
                  data-testid="input-date-from"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Data até</Label>
                <Input
                  type="date"
                  className="w-40 h-9"
                  value={dateTo}
                  onChange={(e) => { setDateTo(e.target.value); setPage(0); }}
                  data-testid="input-date-to"
                />
              </div>
              {(statusFilter || dateFrom || dateTo) && (
                <Button variant="ghost" size="sm" onClick={clearFilters} className="text-destructive" data-testid="button-clear-filters">
                  <X className="h-3.5 w-3.5 mr-1" />
                  Limpar
                </Button>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {!query && (
        <div className="text-center py-20 text-muted-foreground" data-testid="search-empty-state">
          <Sparkles className="h-12 w-12 mx-auto mb-4 opacity-20" />
          <h3 className="text-lg font-medium">Digite um termo para buscar</h3>
          <p className="mt-1">
            A busca inteligente encontra resultados mesmo com erros de digitação.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            {["Notebook", "Escritório", "Manutenção", "RFP-2026"].map((suggestion) => (
              <Button
                key={suggestion}
                variant="outline"
                size="sm"
                className="rounded-full"
                onClick={() => { setSearchInput(suggestion); setQuery(suggestion); }}
                data-testid={`button-suggestion-${suggestion}`}
              >
                <Search className="h-3 w-3 mr-1.5" />
                {suggestion}
              </Button>
            ))}
          </div>
        </div>
      )}

      {query && isLoading && (
        <div className="space-y-3" data-testid="search-loading">
          {[...Array(5)].map((_, i) => (
            <Card key={i} className="border shadow-sm">
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <Skeleton className="h-9 w-9 rounded-lg" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-5 w-2/3" />
                    <Skeleton className="h-4 w-1/2" />
                  </div>
                  <Skeleton className="h-4 w-10" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {query && data && !isLoading && (
        <>
          <div className="flex items-center justify-between" data-testid="search-results-header">
            <p className="text-sm text-muted-foreground">
              {data.total > 0 ? (
                <>
                  <span className="font-semibold text-foreground">{data.total}</span>{" "}
                  resultado{data.total !== 1 ? "s" : ""} para{" "}
                  <span className="font-semibold text-foreground">"{data.query}"</span>
                  {isFetching && <span className="ml-2 text-xs animate-pulse">Atualizando...</span>}
                </>
              ) : (
                <>
                  Nenhum resultado para <span className="font-semibold">"{data.query}"</span>
                </>
              )}
            </p>
            {data.total > 0 && (
              <div className="flex gap-1">
                {CATEGORIES.map((cat) => {
                  const count = data.results.filter((r) => {
                    const map: Record<string, string> = { requests: "request", proposals: "proposal", companies: "company", products: "product", items: "item" };
                    return r.type === map[cat.id];
                  }).length;
                  if (count === 0) return null;
                  return (
                    <Badge key={cat.id} variant="secondary" className="text-xs gap-1">
                      <cat.icon className="h-3 w-3" />
                      {count}
                    </Badge>
                  );
                })}
              </div>
            )}
          </div>

          {data.total === 0 && (
            <div className="text-center py-16 text-muted-foreground" data-testid="search-no-results">
              <Search className="h-12 w-12 mx-auto mb-4 opacity-20" />
              <h3 className="text-lg font-medium">Nenhum resultado encontrado</h3>
              <p className="mt-1">Tente termos diferentes ou verifique os filtros.</p>
            </div>
          )}

          <div className="space-y-2" data-testid="search-results-list">
            {data.results.map((result) => {
              const catInfo = getTypeIcon(result.type);
              return (
                <Link key={`${result.type}-${result.id}`} href={result.url}>
                  <Card
                    className="border shadow-sm hover:shadow-md hover:border-primary/20 transition-all cursor-pointer group"
                    data-testid={`search-result-${result.type}-${result.id}`}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-start gap-3">
                        <div className={`p-2 rounded-lg ${catInfo?.color || "bg-gray-500"} text-white shrink-0`}>
                          {catInfo?.icon && <catInfo.icon className="h-5 w-5" />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h3 className="font-medium text-foreground truncate group-hover:text-primary transition-colors">
                              {highlightMatch(result.title, query)}
                            </h3>
                            <Badge variant="outline" className="text-[10px] px-1.5 py-0 shrink-0">
                              {getTypeLabel(result.type)}
                            </Badge>
                            {result.data?.status && getStatusBadge(result.data.status)}
                          </div>
                          <p className="text-sm text-muted-foreground mt-0.5 truncate">
                            {highlightMatch(result.subtitle, query)}
                          </p>
                          {result.data?.description && (
                            <p className="text-xs text-muted-foreground mt-1 line-clamp-1">
                              {highlightMatch(String(result.data.description).substring(0, 150), query)}
                            </p>
                          )}
                        </div>
                        <div className="flex flex-col items-end gap-1 shrink-0">
                          <ScoreIndicator score={result.score} />
                          <ArrowRight className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-4" data-testid="search-pagination">
              <Button
                variant="outline"
                size="sm"
                disabled={page === 0}
                onClick={() => setPage((p) => Math.max(0, p - 1))}
                data-testid="button-prev-page"
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <span className="text-sm text-muted-foreground px-3">
                Página {page + 1} de {totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                disabled={page >= totalPages - 1}
                onClick={() => setPage((p) => p + 1)}
                data-testid="button-next-page"
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
