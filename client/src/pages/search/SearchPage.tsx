import { useState, useCallback, useEffect, useRef, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useLocation } from "wouter";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Search, SlidersHorizontal, FileText, Building2, Package, FileCheck,
  ShoppingBag, ArrowRight, ChevronRight, X, Sparkles, Tag, ChevronLeft,
  Loader2, Home,
} from "lucide-react";
import { Link } from "wouter";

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
  typeCounts?: Record<string, number>;
}

interface AutocompleteSuggestion {
  text: string;
  type: string;
  id: string;
  url: string;
  meta?: Record<string, string>;
}

interface FacetsResponse {
  categories: { name: string; count: number }[];
  subcategories: { category: string; subcategory: string; count: number }[];
  suppliers: { id: string; name: string; count: number }[];
  priceRange: { min: number; max: number };
}

const ENTITY_TYPES = [
  { id: "request", label: "Requisições", icon: FileText, color: "bg-blue-500" },
  { id: "proposal", label: "Propostas", icon: FileCheck, color: "bg-emerald-500" },
  { id: "company", label: "Empresas", icon: Building2, color: "bg-purple-500" },
  { id: "product", label: "Produtos", icon: Package, color: "bg-orange-500" },
  { id: "item", label: "Itens", icon: ShoppingBag, color: "bg-rose-500" },
];

const ALL_TYPES = ENTITY_TYPES.map((t) => t.id);
const PAGE_SIZE = 20;

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value);

function useDebounce(value: string, delay: number) {
  const [debouncedValue, setDebouncedValue] = useState(value);
  useEffect(() => {
    const handler = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(handler);
  }, [value, delay]);
  return debouncedValue;
}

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
  return ENTITY_TYPES.find((e) => e.id === type);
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

function getAutocompleteTypeLabel(type: string) {
  const map: Record<string, string> = {
    product: "Produtos",
    company: "Empresas",
    request: "Requisições",
    proposal: "Propostas",
    item: "Itens",
  };
  return map[type] || type;
}

export default function SearchPage() {
  const [, setLoc] = useLocation();

  const urlParams = new URLSearchParams(window.location.search);
  const initialQ = urlParams.get("q") || "";
  const initialCategories = urlParams.get("category")?.split(",").filter(Boolean) || [];
  const initialSuppliers = urlParams.get("supplier")?.split(",").filter(Boolean) || [];
  const initialPriceMin = urlParams.get("priceMin") || "";
  const initialPriceMax = urlParams.get("priceMax") || "";
  const initialTypes = urlParams.get("type")?.split(",").filter(Boolean) || [];

  const [searchInput, setSearchInput] = useState(initialQ);
  const [query, setQuery] = useState(initialQ);
  const [selectedCategories, setSelectedCategories] = useState<string[]>(initialCategories);
  const [selectedSuppliers, setSelectedSuppliers] = useState<string[]>(initialSuppliers);
  const [priceMin, setPriceMin] = useState(initialPriceMin);
  const [priceMax, setPriceMax] = useState(initialPriceMax);
  const [selectedTypes, setSelectedTypes] = useState<string[]>(
    initialTypes.length > 0 ? initialTypes : ALL_TYPES
  );
  const [page, setPage] = useState(0);
  const [showAutocomplete, setShowAutocomplete] = useState(false);
  const [showFilters, setShowFilters] = useState(true);

  const autocompleteRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const debouncedInput = useDebounce(searchInput, 300);

  useEffect(() => {
    const params = new URLSearchParams();
    if (query) params.set("q", query);
    if (selectedCategories.length) params.set("category", selectedCategories.join(","));
    if (selectedSuppliers.length) params.set("supplier", selectedSuppliers.join(","));
    if (priceMin) params.set("priceMin", priceMin);
    if (priceMax) params.set("priceMax", priceMax);
    if (selectedTypes.length && selectedTypes.length < 5) params.set("type", selectedTypes.join(","));
    const newUrl = params.toString() ? `?${params.toString()}` : window.location.pathname;
    window.history.replaceState({}, "", newUrl);
  }, [query, selectedCategories, selectedSuppliers, priceMin, priceMax, selectedTypes]);

  const { data: autocompleteData } = useQuery<{ suggestions: AutocompleteSuggestion[] }>({
    queryKey: ["/api/search/autocomplete", debouncedInput],
    queryFn: async () => {
      const res = await apiRequest("GET", `/api/search/autocomplete?q=${encodeURIComponent(debouncedInput)}`);
      return res.json();
    },
    enabled: debouncedInput.length >= 2 && showAutocomplete,
  });

  const { data: searchData, isLoading, isFetching } = useQuery<SearchResponse>({
    queryKey: ["/api/search", query, selectedTypes, page],
    queryFn: async () => {
      const params = new URLSearchParams();
      params.set("q", query);
      params.set("categories", selectedTypes.map((t) => {
        if (t === "company") return "companies";
        if (t === "item") return "items";
        return t + "s";
      }).join(","));
      params.set("limit", String(PAGE_SIZE));
      params.set("offset", String(page * PAGE_SIZE));
      const res = await apiRequest("GET", `/api/search?${params.toString()}`);
      return res.json();
    },
    enabled: query.length >= 2,
    placeholderData: (prev) => prev,
  });

  const { data: facetsData } = useQuery<FacetsResponse>({
    queryKey: ["/api/search/facets", query],
    queryFn: async () => {
      const res = await apiRequest("GET", `/api/search/facets?q=${encodeURIComponent(query)}`);
      return res.json();
    },
    enabled: query.length >= 2,
  });

  const filteredResults = useMemo(() => {
    if (!searchData?.results) return [];
    return searchData.results.filter((result) => {
      if (selectedCategories.length > 0) {
        const resultCategory = result.data?.category;
        if (resultCategory && !selectedCategories.includes(resultCategory)) return false;
      }
      if (selectedSuppliers.length > 0 && result.type === "product") {
        const suppId = result.data?.supplierId;
        if (suppId && !selectedSuppliers.includes(suppId)) return false;
      }
      if (priceMin || priceMax) {
        const price = parseFloat(result.data?.basePrice || result.data?.targetPrice || "0");
        if (price > 0) {
          if (priceMin && price < parseFloat(priceMin)) return false;
          if (priceMax && price > parseFloat(priceMax)) return false;
        }
      }
      return true;
    });
  }, [searchData?.results, selectedCategories, selectedSuppliers, priceMin, priceMax]);

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (selectedCategories.length > 0) count += selectedCategories.length;
    if (selectedSuppliers.length > 0) count += selectedSuppliers.length;
    if (priceMin) count++;
    if (priceMax) count++;
    if (selectedTypes.length > 0 && selectedTypes.length < 5) count += 1;
    return count;
  }, [selectedCategories, selectedSuppliers, priceMin, priceMax, selectedTypes]);

  const handleSearch = useCallback(() => {
    if (searchInput.trim().length >= 2) {
      setQuery(searchInput.trim());
      setPage(0);
      setShowAutocomplete(false);
    }
  }, [searchInput]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "Enter") handleSearch();
      if (e.key === "Escape") setShowAutocomplete(false);
    },
    [handleSearch]
  );

  const handleAutocompleteClick = useCallback((suggestion: AutocompleteSuggestion) => {
    setShowAutocomplete(false);
    if (suggestion.type === 'request' && suggestion.url) {
      setLoc(suggestion.url);
    } else {
      setSearchInput(suggestion.text);
      setQuery(suggestion.text);
      setPage(0);
    }
  }, [setLoc]);

  const clearAllFilters = useCallback(() => {
    setSelectedCategories([]);
    setSelectedSuppliers([]);
    setPriceMin("");
    setPriceMax("");
    setSelectedTypes(ALL_TYPES);
    setPage(0);
  }, []);

  const toggleCategory = (name: string) => {
    setSelectedCategories((prev) =>
      prev.includes(name) ? prev.filter((c) => c !== name) : [...prev, name]
    );
    setPage(0);
  };

  const toggleSupplier = (id: string) => {
    setSelectedSuppliers((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    );
    setPage(0);
  };

  const toggleType = (typeId: string) => {
    setSelectedTypes((prev) =>
      prev.includes(typeId) ? prev.filter((t) => t !== typeId) : [...prev, typeId]
    );
    setPage(0);
  };

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (autocompleteRef.current && !autocompleteRef.current.contains(e.target as Node)) {
        setShowAutocomplete(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "/" && !["INPUT", "TEXTAREA"].includes((e.target as HTMLElement).tagName)) {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", down);
    return () => window.removeEventListener("keydown", down);
  }, []);

  useEffect(() => {
    const handlePopState = () => {
      const params = new URLSearchParams(window.location.search);
      const newQ = params.get("q") || "";
      setSearchInput(newQ);
      setQuery(newQ);
      setSelectedCategories(params.get("category")?.split(",").filter(Boolean) || []);
      setSelectedSuppliers(params.get("supplier")?.split(",").filter(Boolean) || []);
      setPriceMin(params.get("priceMin") || "");
      setPriceMax(params.get("priceMax") || "");
      const types = params.get("type")?.split(",").filter(Boolean);
      if (types && types.length > 0) {
        setSelectedTypes(types);
      } else {
        setSelectedTypes(ALL_TYPES);
      }
      setPage(0);
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const totalPages = searchData ? Math.ceil(searchData.total / PAGE_SIZE) : 0;

  const groupedSuggestions = useMemo(() => {
    if (!autocompleteData?.suggestions) return {};
    const groups: Record<string, AutocompleteSuggestion[]> = {};
    for (const s of autocompleteData.suggestions) {
      const key = s.type || "other";
      if (!groups[key]) groups[key] = [];
      groups[key].push(s);
    }
    return groups;
  }, [autocompleteData]);

  const hasSuggestions = Object.keys(groupedSuggestions).length > 0;

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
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
            <div className="relative flex-1" ref={autocompleteRef}>
              <Search className="absolute left-3 top-3 h-5 w-5 text-muted-foreground z-10" />
              <Input
                ref={inputRef}
                id="search-main-input"
                data-testid="input-search"
                className="pl-10 h-11 text-lg bg-background"
                placeholder="Buscar por nome, código, CNPJ, NCM..."
                value={searchInput}
                onChange={(e) => {
                  setSearchInput(e.target.value);
                  setShowAutocomplete(true);
                }}
                onKeyDown={handleKeyDown}
                onFocus={() => { if (searchInput.length >= 2) setShowAutocomplete(true); }}
              />
              {searchInput && (
                <button
                  className="absolute right-3 top-3 text-muted-foreground hover:text-foreground z-10"
                  onClick={() => { setSearchInput(""); setQuery(""); setShowAutocomplete(false); }}
                  data-testid="button-clear-search"
                >
                  <X className="h-5 w-5" />
                </button>
              )}

              {showAutocomplete && debouncedInput.length >= 2 && hasSuggestions && (
                <div
                  data-testid="autocomplete-dropdown"
                  className="absolute top-full left-0 right-0 mt-1 bg-background border rounded-lg shadow-lg z-50 max-h-80 overflow-y-auto"
                >
                  {Object.entries(groupedSuggestions).map(([type, suggestions]) => (
                    <div key={type}>
                      <div className="px-3 py-1.5 text-xs font-semibold text-muted-foreground uppercase bg-muted/50 sticky top-0">
                        {getAutocompleteTypeLabel(type)}
                      </div>
                      {suggestions.map((suggestion, idx) => (
                        <button
                          key={`${suggestion.id}-${idx}`}
                          data-testid={`autocomplete-item-${idx}`}
                          className="w-full text-left px-3 py-2 hover:bg-muted/50 flex items-center gap-2 transition-colors"
                          onClick={() => handleAutocompleteClick(suggestion)}
                        >
                          <span className="flex-1 text-sm truncate">
                            {highlightMatch(suggestion.text, debouncedInput)}
                          </span>
                          <Badge variant="outline" className="text-[10px] px-1.5 py-0 shrink-0">
                            {getTypeLabel(suggestion.type)}
                          </Badge>
                          {suggestion.meta && Object.entries(suggestion.meta).slice(0, 2).map(([key, val]) => (
                            <span key={key} className="text-[10px] text-muted-foreground shrink-0">
                              {val}
                            </span>
                          ))}
                        </button>
                      ))}
                    </div>
                  ))}
                </div>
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
            Mínimo 2 caracteres.
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            {ENTITY_TYPES.map((et) => (
              <div key={et.id} className="flex items-center space-x-2">
                <Checkbox
                  id={`type-${et.id}`}
                  checked={selectedTypes.includes(et.id)}
                  onCheckedChange={() => toggleType(et.id)}
                  data-testid={`checkbox-category-${et.id}`}
                />
                <Label htmlFor={`type-${et.id}`} className="text-sm font-medium cursor-pointer flex items-center gap-1.5">
                  <et.icon className="h-3.5 w-3.5 text-muted-foreground" />
                  {et.label}
                  {searchData?.typeCounts && searchData.typeCounts[et.id] !== undefined && (
                    <span className="text-[10px] text-muted-foreground">({searchData.typeCounts[et.id]})</span>
                  )}
                </Label>
              </div>
            ))}
            <div className="ml-auto flex items-center gap-2">
              <Button
                variant={showFilters ? "secondary" : "ghost"}
                size="sm"
                onClick={() => setShowFilters(!showFilters)}
                data-testid="button-toggle-filters"
              >
                <SlidersHorizontal className="h-4 w-4 mr-2" />
                Filtros
                {activeFilterCount > 0 && (
                  <Badge
                    data-testid="active-filters-count"
                    className="ml-1.5 h-5 w-5 p-0 flex items-center justify-center text-[10px] bg-[#003467]"
                  >
                    {activeFilterCount}
                  </Badge>
                )}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {query && selectedCategories.length > 0 && (
        <nav data-testid="breadcrumb-nav" className="flex items-center gap-1 text-sm text-muted-foreground">
          <button
            data-testid="breadcrumb-item-0"
            className="hover:text-foreground transition-colors flex items-center gap-1"
            onClick={() => { setSelectedCategories([]); setPage(0); }}
          >
            <Home className="h-3.5 w-3.5" />
            Busca
          </button>
          {selectedCategories.map((cat, idx) => (
            <span key={cat} className="flex items-center gap-1">
              <ChevronRight className="h-3.5 w-3.5" />
              <button
                data-testid={`breadcrumb-item-${idx + 1}`}
                className="hover:text-foreground transition-colors font-medium text-foreground"
                onClick={() => {
                  setSelectedCategories(selectedCategories.slice(0, idx + 1));
                  setPage(0);
                }}
              >
                {cat}
                {facetsData?.categories && (() => {
                  const fc = facetsData.categories.find((c) => c.name === cat);
                  return fc ? ` (${fc.count})` : "";
                })()}
              </button>
            </span>
          ))}
        </nav>
      )}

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

      {query && searchData && !isLoading && (
        <div className="flex gap-6">
          {showFilters && (
            <div className="w-64 shrink-0" data-testid="facet-panel">
              <Card className="border-none shadow-sm sticky top-4">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                      Filtros
                    </CardTitle>
                    {activeFilterCount > 0 && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-xs text-destructive h-6 px-2"
                        onClick={clearAllFilters}
                        data-testid="button-clear-filters"
                      >
                        <X className="h-3 w-3 mr-1" />
                        Limpar
                      </Button>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="space-y-5 pt-0">
                  {facetsData?.categories && facetsData.categories.length > 0 && (
                    <div>
                      <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Categoria</h4>
                      <div className="space-y-1.5 max-h-40 overflow-y-auto">
                        {facetsData.categories.map((cat) => (
                          <div key={cat.name} className="flex items-center space-x-2">
                            <Checkbox
                              id={`facet-cat-${cat.name}`}
                              checked={selectedCategories.includes(cat.name)}
                              onCheckedChange={() => toggleCategory(cat.name)}
                              data-testid={`facet-category-${cat.name}`}
                            />
                            <Label htmlFor={`facet-cat-${cat.name}`} className="text-sm cursor-pointer flex-1 flex items-center justify-between">
                              <span className="truncate">{cat.name}</span>
                              <Badge variant="secondary" className="text-[10px] px-1.5 py-0 ml-1 shrink-0" data-testid={`facet-count-${cat.name}`}>
                                {cat.count}
                              </Badge>
                            </Label>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {facetsData?.suppliers && facetsData.suppliers.length > 0 && (
                    <div>
                      <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Fornecedor</h4>
                      <div className="space-y-1.5 max-h-40 overflow-y-auto">
                        {facetsData.suppliers.map((sup) => (
                          <div key={sup.id} className="flex items-center space-x-2">
                            <Checkbox
                              id={`facet-sup-${sup.id}`}
                              checked={selectedSuppliers.includes(sup.id)}
                              onCheckedChange={() => toggleSupplier(sup.id)}
                              data-testid={`facet-supplier-${sup.id}`}
                            />
                            <Label htmlFor={`facet-sup-${sup.id}`} className="text-sm cursor-pointer flex-1 flex items-center justify-between">
                              <span className="truncate">{sup.name}</span>
                              <Badge variant="secondary" className="text-[10px] px-1.5 py-0 ml-1 shrink-0" data-testid={`facet-count-${sup.name}`}>
                                {sup.count}
                              </Badge>
                            </Label>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div>
                    <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Faixa de Preço</h4>
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-muted-foreground shrink-0">R$</span>
                        <Input
                          type="number"
                          placeholder={facetsData?.priceRange ? String(Math.floor(facetsData.priceRange.min)) : "Min"}
                          value={priceMin}
                          onChange={(e) => { setPriceMin(e.target.value); setPage(0); }}
                          className="h-8 text-sm"
                          data-testid="facet-price-min"
                        />
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-muted-foreground shrink-0">R$</span>
                        <Input
                          type="number"
                          placeholder={facetsData?.priceRange ? String(Math.ceil(facetsData.priceRange.max)) : "Max"}
                          value={priceMax}
                          onChange={(e) => { setPriceMax(e.target.value); setPage(0); }}
                          className="h-8 text-sm"
                          data-testid="facet-price-max"
                        />
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between mb-4" data-testid="search-results-header">
              <div>
                <p className="text-sm text-muted-foreground">
                  {filteredResults.length > 0 ? (
                    <>
                      <span className="font-semibold text-foreground">{filteredResults.length}</span>{" "}
                      resultado{filteredResults.length !== 1 ? "s" : ""} para{" "}
                      <span className="font-semibold text-foreground">"{searchData.query}"</span>
                      {isFetching && <span className="ml-2 text-xs animate-pulse">Atualizando...</span>}
                    </>
                  ) : searchData.total > 0 ? (
                    <>
                      Nenhum resultado com os filtros atuais para <span className="font-semibold">"{searchData.query}"</span>
                    </>
                  ) : (
                    <>
                      Nenhum resultado para <span className="font-semibold">"{searchData.query}"</span>
                    </>
                  )}
                </p>
                {searchData.total > 0 && (
                  <p className="text-xs text-muted-foreground mt-0.5 flex items-center gap-1">
                    <Sparkles className="h-3 w-3" />
                    Busca inteligente: resultados incluem termos similares
                  </p>
                )}
              </div>
              {searchData.typeCounts && (
                <div className="flex gap-1">
                  {ENTITY_TYPES.map((et) => {
                    const count = searchData.typeCounts?.[et.id] ?? 0;
                    if (count === 0) return null;
                    return (
                      <Badge key={et.id} variant="secondary" className="text-xs gap-1">
                        <et.icon className="h-3 w-3" />
                        {count}
                      </Badge>
                    );
                  })}
                </div>
              )}
            </div>

            {searchData.total === 0 && (
              <div className="text-center py-16 text-muted-foreground" data-testid="search-no-results">
                <Search className="h-12 w-12 mx-auto mb-4 opacity-20" />
                <h3 className="text-lg font-medium">Nenhum resultado encontrado</h3>
                <p className="mt-1">Tente termos diferentes ou verifique os filtros.</p>
              </div>
            )}

            {searchData.total > 0 && filteredResults.length === 0 && (
              <div className="text-center py-16 text-muted-foreground" data-testid="search-no-results">
                <SlidersHorizontal className="h-12 w-12 mx-auto mb-4 opacity-20" />
                <h3 className="text-lg font-medium">Nenhum resultado com esses filtros</h3>
                <p className="mt-1">Tente ajustar ou limpar os filtros.</p>
                <Button variant="outline" size="sm" className="mt-4" onClick={clearAllFilters}>
                  Limpar filtros
                </Button>
              </div>
            )}

            <div className="space-y-2" data-testid="search-results-list">
              {filteredResults.map((result) => {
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

                            {result.type === "product" && (
                              <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                                {result.data?.category && (
                                  <span className="text-xs text-muted-foreground">
                                    {result.data.category}
                                    {result.data?.subcategory && (
                                      <>
                                        <ChevronRight className="h-3 w-3 inline mx-0.5" />
                                        {result.data.subcategory}
                                      </>
                                    )}
                                  </span>
                                )}
                                {result.data?.ncmCode && (
                                  <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
                                    NCM: {result.data.ncmCode}
                                  </Badge>
                                )}
                                {result.data?.sku && (
                                  <Badge variant="outline" className="text-[10px] px-1.5 py-0">
                                    SKU: {result.data.sku}
                                  </Badge>
                                )}
                                {result.data?.price && (
                                  <span className="text-xs font-semibold text-green-700">
                                    {formatCurrency(result.data.price)}
                                  </span>
                                )}
                              </div>
                            )}

                            {result.type === "product" && result.data?.specifications && (
                              <div className="mt-1 flex flex-wrap gap-1">
                                {(Array.isArray(result.data.specifications)
                                  ? result.data.specifications
                                  : typeof result.data.specifications === "object"
                                  ? Object.entries(result.data.specifications).map(([k, v]) => `${k}: ${v}`)
                                  : []
                                ).slice(0, 4).map((spec: string, idx: number) => (
                                  <span key={idx} className="inline-flex items-center gap-0.5 text-[10px] px-1.5 py-0.5 rounded bg-muted text-muted-foreground">
                                    <Tag className="h-2.5 w-2.5" />
                                    {typeof spec === "string" ? spec : String(spec)}
                                  </span>
                                ))}
                              </div>
                            )}

                            {result.data?.description && result.type !== "product" && (
                              <p className="text-xs text-muted-foreground mt-1 line-clamp-1">
                                {highlightMatch(String(result.data.description).substring(0, 150), query)}
                              </p>
                            )}
                          </div>
                          <div className="flex flex-col items-end gap-1 shrink-0">
                            <ScoreIndicator score={result.score} />
                            {result.type === "product" && result.data?.price && (
                              <span className="text-sm font-bold text-foreground">
                                {formatCurrency(result.data.price)}
                              </span>
                            )}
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
          </div>
        </div>
      )}
    </div>
  );
}
