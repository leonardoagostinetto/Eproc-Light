import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { 
  Search, 
  ShoppingCart, 
  Star,
  Plus,
  Check,
  Loader2,
  Package
} from "lucide-react";
import { Link } from "wouter";

const products = [
  { 
    id: "prod-1", 
    name: "Notebook Dell Latitude 5420", 
    category: "Hardware TI", 
    price: 6250.00, 
    ncmCode: "8471.30.19",
    contract: true,
    supplierId: "supplier-1",
    supplierName: "Dell Brasil",
    contractId: "CT-2025-001",
    image: "https://picsum.photos/seed/notebook/400/300" 
  },
  { 
    id: "prod-2", 
    name: "Cadeira Ergonômica Executiva", 
    category: "Mobiliário", 
    price: 1749.99, 
    ncmCode: "9401.30.10",
    contract: true,
    supplierId: "supplier-2",
    supplierName: "Flexform",
    contractId: "CT-2025-002",
    image: "https://picsum.photos/seed/chair/400/300" 
  },
  { 
    id: "prod-3", 
    name: "Monitor 27\" 4K Ultra HD", 
    category: "Hardware TI", 
    price: 2100.00, 
    ncmCode: "8471.70.12",
    contract: false,
    supplierId: null,
    supplierName: null,
    contractId: null,
    image: "https://picsum.photos/seed/monitor/400/300" 
  },
  { 
    id: "prod-4", 
    name: "Kit Material de Escritório", 
    category: "Material de Escritório", 
    price: 225.00, 
    ncmCode: "4820.10.00",
    contract: true,
    supplierId: "supplier-3",
    supplierName: "Staples",
    contractId: "CT-2025-003",
    image: "https://picsum.photos/seed/office/400/300" 
  },
  { 
    id: "prod-5", 
    name: "Mouse e Teclado Sem Fio", 
    category: "Hardware TI", 
    price: 425.00, 
    ncmCode: "8471.60.52",
    contract: true,
    supplierId: "supplier-1",
    supplierName: "Dell Brasil",
    contractId: "CT-2025-001",
    image: "https://picsum.photos/seed/keyboard/400/300" 
  },
  { 
    id: "prod-6", 
    name: "Licença Adobe Creative Cloud", 
    category: "Software", 
    price: 2995.00, 
    ncmCode: "8523.80.00",
    contract: false,
    supplierId: null,
    supplierName: null,
    contractId: null,
    image: "https://picsum.photos/seed/software/400/300" 
  },
  { 
    id: "prod-7", 
    name: "Mesa de Escritório 1.60m", 
    category: "Mobiliário", 
    price: 1850.00, 
    ncmCode: "9403.30.00",
    contract: true,
    supplierId: "supplier-2",
    supplierName: "Flexform",
    contractId: "CT-2025-002",
    image: "https://picsum.photos/seed/desk/400/300" 
  },
  { 
    id: "prod-8", 
    name: "Impressora Multifuncional Laser", 
    category: "Hardware TI", 
    price: 3200.00, 
    ncmCode: "8443.32.22",
    contract: true,
    supplierId: "supplier-4",
    supplierName: "HP Brasil",
    contractId: "CT-2025-004",
    image: "https://picsum.photos/seed/printer/400/300" 
  },
];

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

export default function CatalogPage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const { data: cartData } = useQuery<CartResponse>({
    queryKey: ["/api/cart"],
    queryFn: async () => {
      const res = await fetch("/api/cart", { credentials: "include" });
      if (!res.ok) return { items: [], summary: { itemCount: 0, subtotal: 0 } };
      return res.json();
    },
  });

  const addToCartMutation = useMutation({
    mutationFn: async (product: typeof products[0]) => {
      const res = await apiRequest("POST", "/api/cart", {
        productId: product.id,
        productName: product.name,
        productCategory: product.category,
        productNcmCode: product.ncmCode,
        quantity: 1,
        unitPrice: product.price.toString(),
        supplierId: product.supplierId,
        supplierName: product.supplierName,
        contractId: product.contractId,
        hasContract: product.contract,
        mode: "checkout",
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || "Erro ao adicionar ao carrinho");
      }
      return res.json();
    },
    onSuccess: (_, product) => {
      queryClient.invalidateQueries({ queryKey: ["/api/cart"] });
      toast({
        title: "Adicionado ao carrinho",
        description: `${product.name} foi adicionado ao seu carrinho.`,
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Erro",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const categories = Array.from(new Set(products.map(p => p.category)));

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          product.category.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = !selectedCategory || product.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const cartProductIds = cartData?.items.map(item => item.productId) || [];
  const isInCart = (productId: string) => cartProductIds.includes(productId);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('pt-BR', { 
      style: 'currency', 
      currency: 'BRL' 
    }).format(price);
  };

  const cartItemCount = cartData?.summary.itemCount || 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-heading font-bold text-foreground" data-testid="catalog-title">
            Catálogo Corporativo
          </h1>
          <p className="text-muted-foreground">Itens homologados e contratos vigentes.</p>
        </div>
        
        <Link href="/cart">
          <Button className="relative bg-[#003467] text-white hover:bg-[#002850]" data-testid="button-cart">
            <ShoppingCart className="mr-2 h-4 w-4" />
            Carrinho
            {cartItemCount > 0 && (
              <span className="absolute -top-2 -right-2 bg-[#3DDE59] text-[#003467] text-xs font-bold w-5 h-5 flex items-center justify-center rounded-full border-2 border-background" data-testid="cart-badge">
                {cartItemCount}
              </span>
            )}
          </Button>
        </Link>
      </div>

      <Card className="border-none shadow-sm bg-muted/30">
        <CardContent className="p-4 flex flex-col md:flex-row gap-4 items-center">
          <div className="relative flex-1 w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              className="pl-9 bg-background border-none shadow-sm" 
              placeholder="Buscar produtos, categoria ou NCM..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              data-testid="input-search"
            />
          </div>
          <div className="flex gap-2 flex-wrap">
            <Button 
              variant={selectedCategory === null ? "default" : "outline"} 
              size="sm"
              onClick={() => setSelectedCategory(null)}
              className={selectedCategory === null ? "bg-[#003467]" : ""}
              data-testid="filter-all"
            >
              Todos
            </Button>
            {categories.map(cat => (
              <Button 
                key={cat}
                variant={selectedCategory === cat ? "default" : "outline"} 
                size="sm"
                onClick={() => setSelectedCategory(cat)}
                className={selectedCategory === cat ? "bg-[#003467]" : ""}
                data-testid={`filter-${cat.toLowerCase().replace(/\s+/g, '-')}`}
              >
                {cat}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredProducts.map((product) => (
          <Card 
            key={product.id} 
            className="group hover:shadow-lg transition-all border-none shadow-sm overflow-hidden flex flex-col"
            data-testid={`card-product-${product.id}`}
          >
            <div className="relative h-48 bg-gray-100 flex items-center justify-center overflow-hidden">
              <img 
                src={product.image} 
                alt={product.name} 
                className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500" 
              />
              {product.contract ? (
                <Badge className="absolute top-3 left-3 bg-[#3DDE59] text-[#003467] hover:bg-[#3DDE59] border-none font-bold">
                  Contrato Vigente
                </Badge>
              ) : (
                <Badge className="absolute top-3 left-3 bg-amber-500 text-white hover:bg-amber-500 border-none font-bold">
                  Sem Contrato
                </Badge>
              )}
            </div>
            
            <CardContent className="p-4 flex-1">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs text-muted-foreground">{product.category}</span>
                <span className="text-xs text-muted-foreground font-mono">NCM: {product.ncmCode}</span>
              </div>
              <h3 className="font-bold text-lg leading-tight mb-2 group-hover:text-[#003467] transition-colors" data-testid={`product-name-${product.id}`}>
                {product.name}
              </h3>
              {product.supplierName && (
                <p className="text-xs text-muted-foreground mb-2">
                  Fornecedor: {product.supplierName}
                </p>
              )}
              <div className="flex items-center gap-2">
                <div className="flex text-amber-400">
                  <Star className="h-3 w-3 fill-current" />
                  <Star className="h-3 w-3 fill-current" />
                  <Star className="h-3 w-3 fill-current" />
                  <Star className="h-3 w-3 fill-current" />
                  <Star className="h-3 w-3 fill-current" />
                </div>
                <span className="text-xs text-muted-foreground">(24)</span>
              </div>
            </CardContent>
            
            <CardFooter className="p-4 pt-0 flex items-center justify-between border-t bg-muted/10">
              <div className="flex flex-col">
                <span className="text-xs text-muted-foreground">Preço Unit.</span>
                <span className="text-lg font-bold text-[#003467]" data-testid={`product-price-${product.id}`}>
                  {formatPrice(product.price)}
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
                  onClick={() => addToCartMutation.mutate(product)}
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
            </CardFooter>
          </Card>
        ))}
      </div>

      {filteredProducts.length === 0 && (
        <div className="text-center py-12 text-muted-foreground">
          <Package className="h-12 w-12 mx-auto mb-4 opacity-50" />
          <p>Nenhum produto encontrado com os filtros selecionados.</p>
        </div>
      )}
    </div>
  );
}
