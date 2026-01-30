import { useState, useMemo, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "wouter";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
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
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import {
  catalogApi,
  CatalogProduct,
  PriceTier,
  CatalogFilters,
} from "@/lib/api";
import {
  Search,
  ShoppingCart,
  Grid3X3,
  List,
  Plus,
  Minus,
  Check,
  Loader2,
  Package,
  Tag,
  Percent,
  Star,
  ChevronLeft,
  ChevronRight,
  Filter,
  X,
  AlertCircle,
} from "lucide-react";

interface ProductQuantity {
  [productId: string]: number;
}

interface ProductTiers {
  [productId: string]: PriceTier[];
}

interface CartItem {
  id: string;
  productId: string | null;
  productName: string;
}

interface CartResponse {
  items: CartItem[];
  summary: {
    itemCount: number;
    subtotal: number;
  };
}

const ITEMS_PER_PAGE = 12;

export default function ProductCatalogPage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [supplierFilter, setSupplierFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [quantities, setQuantities] = useState<ProductQuantity>({});
  const [loadedTiers, setLoadedTiers] = useState<ProductTiers>({});
  const [showFilters, setShowFilters] = useState(false);

  const { data: cartData } = useQuery<CartResponse>({
    queryKey: ["/api/cart"],
    queryFn: async () => {
      const res = await fetch("/api/cart", { credentials: "include" });
      if (!res.ok) return { items: [], summary: { itemCount: 0, subtotal: 0 } };
      return res.json();
    },
  });

  const buildFilters = (): CatalogFilters => {
    const filters: CatalogFilters = { isActive: true };
    if (searchQuery) filters.search = searchQuery;
    if (categoryFilter !== "all") filters.category = categoryFilter;
    if (supplierFilter !== "all") filters.supplierId = supplierFilter;
    if (statusFilter === "exclusive") filters.isExclusive = true;
    if (statusFilter === "contract") filters.hasContract = true;
    return filters;
  };

  const { 
    data: products = [], 
    isLoading: isLoadingProducts, 
    isError: isProductsError,
    error: productsError 
  } = useQuery<CatalogProduct[]>({
    queryKey: ["/api/catalog/products", searchQuery, categoryFilter, supplierFilter, statusFilter],
    queryFn: () => catalogApi.listProducts(buildFilters()),
    staleTime: 30000,
  });

  const categories = useMemo(() => {
    const catSet = new Set<string>();
    products.forEach((p) => {
      if (p.category) catSet.add(p.category);
    });
    return Array.from(catSet).sort();
  }, [products]);

  const suppliers = useMemo(() => {
    const supMap = new Map<string, string>();
    products.forEach((p) => {
      if (p.supplierId && p.supplierName) {
        supMap.set(p.supplierId, p.supplierName);
      }
    });
    return Array.from(supMap.entries()).map(([id, name]) => ({ id, name })).sort((a, b) => a.name.localeCompare(b.name));
  }, [products]);

  const filteredProducts = useMemo(() => {
    return products;
  }, [products]);

  const totalPages = Math.ceil(filteredProducts.length / ITEMS_PER_PAGE);
  const paginatedProducts = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredProducts.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredProducts, currentPage]);

  const addToCartMutation = useMutation({
    mutationFn: async ({
      product,
      quantity,
    }: {
      product: CatalogProduct;
      quantity: number;
    }) => {
      const priceInfo = calculateProductPrice(product, quantity);
      const res = await apiRequest("POST", "/api/cart", {
        productId: product.id,
        productName: product.name,
        productCategory: product.category,
        productNcmCode: product.ncmCode,
        quantity: quantity,
        unitPrice: priceInfo.unitPrice.toString(),
        supplierId: product.supplierId,
        supplierName: product.supplierName,
        contractId: product.contractId,
        hasContract: product.hasContract,
        mode: "checkout",
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || "Erro ao adicionar ao carrinho");
      }
      return res.json();
    },
    onSuccess: (_, { product, quantity }) => {
      queryClient.invalidateQueries({ queryKey: ["/api/cart"] });
      toast({
        title: "Adicionado ao carrinho",
        description: `${quantity}x ${product.name} adicionado ao seu carrinho.`,
      });
      setQuantities((prev) => ({ ...prev, [product.id]: 1 }));
    },
    onError: (error: Error) => {
      toast({
        title: "Erro",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const getQuantity = (productId: string, minQuantity: number = 1) => {
    return quantities[productId] ?? minQuantity;
  };

  const updateQuantity = (productId: string, delta: number, minQuantity: number = 1) => {
    setQuantities((prev) => {
      const current = prev[productId] ?? minQuantity;
      const newQty = Math.max(minQuantity, current + delta);
      return { ...prev, [productId]: newQty };
    });
  };

  const setQuantity = (productId: string, value: number, minQuantity: number = 1) => {
    setQuantities((prev) => ({
      ...prev,
      [productId]: Math.max(minQuantity, value),
    }));
  };

  const getTiers = (productId: string): PriceTier[] => {
    return loadedTiers[productId] || [];
  };

  useEffect(() => {
    const loadTiersForProducts = async () => {
      const productsWithoutTiers = products.filter((p) => !loadedTiers[p.id]);
      if (productsWithoutTiers.length === 0) return;

      const tierPromises = productsWithoutTiers.map(async (product) => {
        try {
          const tiers = await catalogApi.getProductTiers(product.id);
          return { productId: product.id, tiers };
        } catch {
          return { productId: product.id, tiers: [] };
        }
      });

      const results = await Promise.all(tierPromises);
      const newTiers: ProductTiers = {};
      results.forEach(({ productId, tiers }) => {
        newTiers[productId] = tiers;
      });

      setLoadedTiers((prev) => ({ ...prev, ...newTiers }));
    };

    if (products.length > 0) {
      loadTiersForProducts();
    }
  }, [products]);

  const parsePrice = (value: string | number | null | undefined): number => {
    if (value === null || value === undefined) return 0;
    if (typeof value === 'number') return value;
    const parsed = parseFloat(value);
    return isNaN(parsed) ? 0 : parsed;
  };

  const getApplicableTier = (productId: string, quantity: number): PriceTier | null => {
    const tiers = getTiers(productId);
    if (tiers.length === 0) return null;

    const sortedTiers = [...tiers].sort((a, b) => b.minQuantity - a.minQuantity);
    for (const tier of sortedTiers) {
      if (quantity >= tier.minQuantity) {
        if (!tier.maxQuantity || quantity <= tier.maxQuantity) {
          return tier;
        }
      }
    }
    return null;
  };

  const calculateProductPrice = (product: CatalogProduct, quantity: number) => {
    const tier = getApplicableTier(product.id, quantity);
    const basePrice = parsePrice(product.basePrice);
    const negotiatedPrice = parsePrice(product.negotiatedPrice);
    let unitPrice = negotiatedPrice > 0 ? negotiatedPrice : basePrice;

    if (tier) {
      unitPrice = parsePrice(tier.tierPrice);
    }

    return {
      unitPrice,
      totalPrice: unitPrice * quantity,
      tier,
    };
  };

  const formatPrice = (price: number | string) => {
    const numPrice = typeof price === 'number' ? price : parsePrice(price);
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(numPrice);
  };

  const formatTiers = (productId: string) => {
    const tiers = getTiers(productId);
    if (tiers.length === 0) return null;

    return tiers.map((tier, index) => {
      const range = tier.maxQuantity
        ? `${tier.minQuantity}-${tier.maxQuantity}`
        : `${tier.minQuantity}+`;
      return (
        <span key={tier.id} className="text-xs">
          {range}: {formatPrice(tier.tierPrice)}
          {index < tiers.length - 1 && " | "}
        </span>
      );
    });
  };

  const calculateSavings = (product: CatalogProduct) => {
    const marketPrice = parsePrice(product.marketPrice);
    if (marketPrice <= 0) return null;
    const basePrice = parsePrice(product.basePrice);
    const negotiatedPrice = parsePrice(product.negotiatedPrice);
    const currentPrice = negotiatedPrice > 0 ? negotiatedPrice : basePrice;
    const savings = marketPrice - currentPrice;
    if (savings <= 0) return null;
    const percentSavings = ((savings / marketPrice) * 100).toFixed(0);
    return { amount: savings, percent: percentSavings };
  };

  const cartProductIds = cartData?.items.map((item) => item.productId) || [];
  const isInCart = (productId: string) => cartProductIds.includes(productId);
  const cartItemCount = cartData?.summary.itemCount || 0;

  const clearFilters = () => {
    setSearchQuery("");
    setCategoryFilter("all");
    setSupplierFilter("all");
    setStatusFilter("all");
    setCurrentPage(1);
  };

  const hasActiveFilters =
    searchQuery ||
    categoryFilter !== "all" ||
    supplierFilter !== "all" ||
    statusFilter !== "all";

  const renderProductCard = (product: CatalogProduct) => {
    const minQty = product.minQuantity ?? 1;
    const quantity = getQuantity(product.id, minQty);
    const priceInfo = calculateProductPrice(product, quantity);
    const savings = calculateSavings(product);
    const tiers = getTiers(product.id);
    const negotiatedPrice = parsePrice(product.negotiatedPrice);
    const basePrice = parsePrice(product.basePrice);
    const hasDiscount = negotiatedPrice > 0 && negotiatedPrice < basePrice;

    return (
      <Card
        key={product.id}
        className={`group hover:shadow-lg transition-all border-none shadow-sm overflow-hidden flex ${
          viewMode === "list" ? "flex-row" : "flex-col"
        }`}
        data-testid={`card-product-${product.id}`}
      >
        <div
          className={`relative bg-gray-100 flex items-center justify-center overflow-hidden ${
            viewMode === "list" ? "w-48 h-40" : "h-48"
          }`}
        >
          <img
            src={product.imageUrl || "https://picsum.photos/seed/default/400/300"}
            alt={product.name}
            className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500"
          />
          <div className="absolute top-2 left-2 flex flex-col gap-1">
            {product.isExclusive && (
              <Badge
                className="bg-[#003467] text-white hover:bg-[#003467] border-none font-bold"
                data-testid={`badge-exclusive-${product.id}`}
              >
                <Star className="h-3 w-3 mr-1 fill-current" />
                Exclusivo
              </Badge>
            )}
            {product.hasContract && (
              <Badge className="bg-[#3DDE59] text-[#003467] hover:bg-[#3DDE59] border-none font-bold">
                Contrato Vigente
              </Badge>
            )}
          </div>
          {savings && (
            <Badge
              className="absolute top-2 right-2 bg-red-500 text-white hover:bg-red-500 border-none"
              data-testid={`badge-savings-${product.id}`}
            >
              <Percent className="h-3 w-3 mr-1" />-{savings.percent}%
            </Badge>
          )}
        </div>

        <div className={`flex-1 flex flex-col ${viewMode === "list" ? "p-4" : ""}`}>
          <CardContent className={`flex-1 ${viewMode === "list" ? "p-0" : "p-4"}`}>
            <div className="flex items-center justify-between mb-1 flex-wrap gap-1">
              <span className="text-xs text-muted-foreground">{product.category}</span>
              <span className="text-xs text-muted-foreground font-mono">SKU: {product.sku}</span>
            </div>
            <h3
              className="font-bold text-lg leading-tight mb-2 group-hover:text-[#003467] transition-colors line-clamp-2"
              data-testid={`product-name-${product.id}`}
            >
              {product.name}
            </h3>
            {product.supplierName && (
              <p className="text-xs text-muted-foreground mb-2">
                Fornecedor: {product.supplierName}
              </p>
            )}

            <div className="space-y-2">
              <div className="flex items-baseline gap-2 flex-wrap">
                {hasDiscount && (
                  <span className="text-sm text-muted-foreground line-through">
                    {formatPrice(product.basePrice)}
                  </span>
                )}
                <span
                  className="text-xl font-bold text-[#003467]"
                  data-testid={`product-price-${product.id}`}
                >
                  {formatPrice(priceInfo.unitPrice)}
                </span>
                <span className="text-xs text-muted-foreground">/{product.unit}</span>
              </div>

              {savings && (
                <div className="flex items-center gap-1 text-green-600" data-testid={`product-savings-${product.id}`}>
                  <Tag className="h-3 w-3" />
                  <span className="text-xs font-medium">
                    Economia de {formatPrice(savings.amount)} vs mercado
                  </span>
                </div>
              )}

              {tiers.length > 0 && (
                <div
                  className="bg-blue-50 rounded-md p-2 border border-blue-100"
                  data-testid={`price-tiers-${product.id}`}
                >
                  <div className="flex items-center gap-1 text-[#003467] mb-1">
                    <Percent className="h-3 w-3" />
                    <span className="text-xs font-semibold">Preços por quantidade:</span>
                  </div>
                  <div className="text-[#003467] flex flex-wrap gap-1">{formatTiers(product.id)}</div>
                </div>
              )}

              {product.hasContract && (
                <div className="flex items-center gap-1">
                  <Badge variant="outline" className="text-xs border-[#3DDE59] text-[#003467]">
                    <Tag className="h-3 w-3 mr-1" />
                    Preço Contratado
                  </Badge>
                </div>
              )}
            </div>
          </CardContent>

          <CardFooter
            className={`border-t bg-muted/10 ${
              viewMode === "list" ? "p-4 pl-0" : "p-4 pt-4"
            }`}
          >
            <div className="flex items-center justify-between w-full gap-3 flex-wrap">
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="icon"
                  className="h-8 w-8"
                  onClick={() => updateQuantity(product.id, -1, minQty)}
                  disabled={quantity <= minQty}
                  data-testid={`button-decrease-qty-${product.id}`}
                >
                  <Minus className="h-4 w-4" />
                </Button>
                <Input
                  type="number"
                  className="w-16 h-8 text-center"
                  value={quantity}
                  onChange={(e) =>
                    setQuantity(product.id, parseInt(e.target.value) || minQty, minQty)
                  }
                  min={minQty}
                  data-testid={`input-quantity-${product.id}`}
                />
                <Button
                  variant="outline"
                  size="icon"
                  className="h-8 w-8"
                  onClick={() => updateQuantity(product.id, 1, minQty)}
                  data-testid={`button-increase-qty-${product.id}`}
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>

              <div className="flex flex-col items-end">
                <span className="text-xs text-muted-foreground">Total:</span>
                <span className="font-bold text-[#003467]" data-testid={`product-total-${product.id}`}>
                  {formatPrice(priceInfo.totalPrice)}
                </span>
              </div>

              {isInCart(product.id) ? (
                <Button
                  variant="outline"
                  className="border-[#3DDE59] text-[#3DDE59]"
                  disabled
                  data-testid={`button-in-cart-${product.id}`}
                >
                  <Check className="mr-1 h-4 w-4" />
                  No Carrinho
                </Button>
              ) : (
                <Button
                  className="bg-[#003467] hover:bg-[#002850] text-white"
                  onClick={() => addToCartMutation.mutate({ product, quantity })}
                  disabled={addToCartMutation.isPending}
                  data-testid={`button-add-cart-${product.id}`}
                >
                  {addToCartMutation.isPending ? (
                    <Loader2 className="mr-1 h-4 w-4 animate-spin" />
                  ) : (
                    <Plus className="mr-1 h-4 w-4" />
                  )}
                  Adicionar
                </Button>
              )}
            </div>
          </CardFooter>
        </div>
      </Card>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1
            className="text-3xl font-heading font-bold text-foreground"
            data-testid="catalog-title"
          >
            Catálogo de Produtos
          </h1>
          <p className="text-muted-foreground">
            Produtos homologados e contratos vigentes para sua organização.
          </p>
        </div>

        <Link href="/cart">
          <Button
            className="relative bg-[#003467] text-white hover:bg-[#002850]"
            data-testid="button-cart"
          >
            <ShoppingCart className="mr-2 h-4 w-4" />
            Carrinho
            {cartItemCount > 0 && (
              <span
                className="absolute -top-2 -right-2 bg-[#3DDE59] text-[#003467] text-xs font-bold w-5 h-5 flex items-center justify-center rounded-full border-2 border-background"
                data-testid="cart-badge"
              >
                {cartItemCount}
              </span>
            )}
          </Button>
        </Link>
      </div>

      <Card className="border-none shadow-sm bg-muted/30">
        <CardContent className="p-4 space-y-4">
          <div className="flex flex-col md:flex-row gap-4 items-start md:items-center">
            <div className="relative flex-1 w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                className="pl-9 bg-background border-none shadow-sm"
                placeholder="Buscar por nome, SKU ou categoria..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                data-testid="input-search-catalog"
              />
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant={viewMode === "grid" ? "default" : "outline"}
                size="icon"
                onClick={() => setViewMode("grid")}
                className={viewMode === "grid" ? "bg-[#003467]" : ""}
                data-testid="button-view-grid"
              >
                <Grid3X3 className="h-4 w-4" />
              </Button>
              <Button
                variant={viewMode === "list" ? "default" : "outline"}
                size="icon"
                onClick={() => setViewMode("list")}
                className={viewMode === "list" ? "bg-[#003467]" : ""}
                data-testid="button-view-list"
              >
                <List className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowFilters(!showFilters)}
                className="md:hidden"
                data-testid="button-toggle-filters"
              >
                <Filter className="h-4 w-4 mr-1" />
                Filtros
              </Button>
            </div>
          </div>

          <div
            className={`flex flex-col md:flex-row gap-4 ${
              showFilters ? "block" : "hidden md:flex"
            }`}
          >
            <Select
              value={categoryFilter}
              onValueChange={(value) => {
                setCategoryFilter(value);
                setCurrentPage(1);
              }}
            >
              <SelectTrigger className="w-full md:w-[200px]" data-testid="select-category-filter">
                <SelectValue placeholder="Categoria" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas as Categorias</SelectItem>
                {categories.map((cat) => (
                  <SelectItem key={cat} value={cat}>
                    {cat}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select
              value={supplierFilter}
              onValueChange={(value) => {
                setSupplierFilter(value);
                setCurrentPage(1);
              }}
            >
              <SelectTrigger className="w-full md:w-[200px]" data-testid="select-supplier-filter">
                <SelectValue placeholder="Fornecedor" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos os Fornecedores</SelectItem>
                {suppliers.map((sup) => (
                  <SelectItem key={sup.id} value={sup.id}>
                    {sup.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select
              value={statusFilter}
              onValueChange={(value) => {
                setStatusFilter(value);
                setCurrentPage(1);
              }}
            >
              <SelectTrigger className="w-full md:w-[200px]" data-testid="select-status-filter">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos</SelectItem>
                <SelectItem value="active">Ativos</SelectItem>
                <SelectItem value="exclusive">Exclusivos</SelectItem>
                <SelectItem value="contract">Com Contrato</SelectItem>
              </SelectContent>
            </Select>

            {hasActiveFilters && (
              <Button
                variant="ghost"
                size="sm"
                onClick={clearFilters}
                className="text-muted-foreground"
                data-testid="button-clear-filters"
              >
                <X className="h-4 w-4 mr-1" />
                Limpar Filtros
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {isLoadingProducts ? (
        <div className="text-center py-12" data-testid="loading-products">
          <Loader2 className="h-12 w-12 mx-auto mb-4 animate-spin text-[#003467]" />
          <p className="text-lg font-medium text-muted-foreground">Carregando produtos...</p>
        </div>
      ) : isProductsError ? (
        <div className="text-center py-12 text-destructive" data-testid="error-products">
          <AlertCircle className="h-12 w-12 mx-auto mb-4" />
          <p className="text-lg font-medium">Erro ao carregar produtos</p>
          <p className="text-sm">{(productsError as Error)?.message || "Ocorreu um erro ao buscar os produtos."}</p>
          <Button
            variant="outline"
            onClick={() => queryClient.invalidateQueries({ queryKey: ["/api/catalog/products"] })}
            className="mt-4"
            data-testid="button-retry"
          >
            Tentar novamente
          </Button>
        </div>
      ) : (
        <>
          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <span data-testid="text-results-count">
              {filteredProducts.length} produto{filteredProducts.length !== 1 ? "s" : ""} encontrado
              {filteredProducts.length !== 1 ? "s" : ""}
            </span>
            {totalPages > 1 && (
              <span>
                Página {currentPage} de {totalPages}
              </span>
            )}
          </div>

          {paginatedProducts.length > 0 ? (
            <div
              className={
                viewMode === "grid"
                  ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
                  : "flex flex-col gap-4"
              }
              data-testid="products-container"
            >
              {paginatedProducts.map((product) => renderProductCard(product))}
            </div>
          ) : (
            <div className="text-center py-12 text-muted-foreground" data-testid="empty-products">
              <Package className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p className="text-lg font-medium">Nenhum produto encontrado</p>
              <p className="text-sm">Tente ajustar os filtros de busca ou adicione produtos ao catálogo.</p>
              {hasActiveFilters && (
                <Button
                  variant="outline"
                  onClick={clearFilters}
                  className="mt-4"
                  data-testid="button-clear-filters-empty"
                >
                  Limpar Filtros
                </Button>
              )}
            </div>
          )}

          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2" data-testid="pagination">
              <Button
                variant="outline"
                size="icon"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                data-testid="button-prev-page"
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>

              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                let pageNum: number;
                if (totalPages <= 5) {
                  pageNum = i + 1;
                } else if (currentPage <= 3) {
                  pageNum = i + 1;
                } else if (currentPage >= totalPages - 2) {
                  pageNum = totalPages - 4 + i;
                } else {
                  pageNum = currentPage - 2 + i;
                }
                return (
                  <Button
                    key={pageNum}
                    variant={currentPage === pageNum ? "default" : "outline"}
                    size="icon"
                    onClick={() => setCurrentPage(pageNum)}
                    className={currentPage === pageNum ? "bg-[#003467]" : ""}
                    data-testid={`button-page-${pageNum}`}
                  >
                    {pageNum}
                  </Button>
                );
              })}

              <Button
                variant="outline"
                size="icon"
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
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
