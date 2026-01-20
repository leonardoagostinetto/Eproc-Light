import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Search, 
  ShoppingCart, 
  Filter, 
  Star,
  Plus
} from "lucide-react";
import { Link } from "wouter";

const products = [
  { 
    id: 1, 
    name: "Notebook Dell Latitude 5420", 
    category: "Hardware TI", 
    price: 6250.00, 
    ncmCode: "8471.30.19",
    contract: true, 
    image: "https://images.unsplash.com/photo-1588872657578-a3d2e184590c?auto=format&fit=crop&q=80&w=200&h=200" 
  },
  { 
    id: 2, 
    name: "Cadeira Ergonômica Executiva", 
    category: "Mobiliário", 
    price: 1749.99, 
    ncmCode: "9401.30.10",
    contract: true, 
    image: "https://images.unsplash.com/photo-1592078615290-033ee584e267?auto=format&fit=crop&q=80&w=200&h=200" 
  },
  { 
    id: 3, 
    name: "Monitor 27\" 4K Ultra HD", 
    category: "Hardware TI", 
    price: 2100.00, 
    ncmCode: "8471.70.12",
    contract: false, 
    image: "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&q=80&w=200&h=200" 
  },
  { 
    id: 4, 
    name: "Kit Material de Escritório", 
    category: "Material de Escritório", 
    price: 225.00, 
    ncmCode: "4820.10.00",
    contract: true, 
    image: "https://images.unsplash.com/photo-1531346878377-a513bc95ba0d?auto=format&fit=crop&q=80&w=200&h=200" 
  },
  { 
    id: 5, 
    name: "Mouse e Teclado Sem Fio", 
    category: "Hardware TI", 
    price: 425.00, 
    ncmCode: "8471.60.52",
    contract: true, 
    image: "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&q=80&w=200&h=200" 
  },
  { 
    id: 6, 
    name: "Licença Adobe Creative Cloud", 
    category: "Software", 
    price: 2995.00, 
    ncmCode: "8523.80.00",
    contract: false, 
    image: "https://images.unsplash.com/photo-1626785774573-4b799312c95d?auto=format&fit=crop&q=80&w=200&h=200" 
  },
  { 
    id: 7, 
    name: "Mesa de Escritório 1.60m", 
    category: "Mobiliário", 
    price: 1850.00, 
    ncmCode: "9403.30.00",
    contract: true, 
    image: "https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?auto=format&fit=crop&q=80&w=200&h=200" 
  },
  { 
    id: 8, 
    name: "Impressora Multifuncional Laser", 
    category: "Hardware TI", 
    price: 3200.00, 
    ncmCode: "8443.32.22",
    contract: true, 
    image: "https://images.unsplash.com/photo-1612815154858-60aa4c59eaa6?auto=format&fit=crop&q=80&w=200&h=200" 
  },
];

export default function CatalogPage() {
  const [cartItems, setCartItems] = useState<number[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const categories = Array.from(new Set(products.map(p => p.category)));

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          product.category.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = !selectedCategory || product.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const addToCart = (productId: number) => {
    setCartItems(prev => [...prev, productId]);
  };

  const isInCart = (productId: number) => cartItems.includes(productId);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('pt-BR', { 
      style: 'currency', 
      currency: 'BRL' 
    }).format(price);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-heading font-bold text-foreground">Catálogo Corporativo</h1>
          <p className="text-muted-foreground">Itens homologados e contratos vigentes.</p>
        </div>
        
        <Link href="/cart">
          <Button className="relative bg-[#003467] text-white hover:bg-[#002850]" data-testid="button-cart">
            <ShoppingCart className="mr-2 h-4 w-4" />
            Carrinho
            {cartItems.length > 0 && (
              <span className="absolute -top-2 -right-2 bg-[#3DDE59] text-[#003467] text-xs font-bold w-5 h-5 flex items-center justify-center rounded-full border-2 border-background">
                {cartItems.length}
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
              {product.contract && (
                <Badge className="absolute top-3 left-3 bg-[#3DDE59] text-[#003467] hover:bg-[#3DDE59] border-none font-bold">
                  Contrato Vigente
                </Badge>
              )}
            </div>
            
            <CardContent className="p-4 flex-1">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs text-muted-foreground">{product.category}</span>
                <span className="text-xs text-muted-foreground font-mono">NCM: {product.ncmCode}</span>
              </div>
              <h3 className="font-bold text-lg leading-tight mb-2 group-hover:text-[#003467] transition-colors">
                {product.name}
              </h3>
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
                <span className="text-lg font-bold text-[#003467]">
                  {formatPrice(product.price)}
                </span>
              </div>
              
              {isInCart(product.id) ? (
                <Button 
                  variant="outline" 
                  className="border-[#3DDE59] text-[#3DDE59]"
                  disabled
                >
                  <Plus className="mr-1 h-4 w-4" />
                  No Carrinho
                </Button>
              ) : (
                <Button 
                  className="bg-[#003467] hover:bg-[#002850] text-white"
                  onClick={() => addToCart(product.id)}
                  data-testid={`button-add-cart-${product.id}`}
                >
                  <Plus className="mr-1 h-4 w-4" />
                  Adicionar
                </Button>
              )}
            </CardFooter>
          </Card>
        ))}
      </div>

      {filteredProducts.length === 0 && (
        <div className="text-center py-12 text-muted-foreground">
          <p>Nenhum produto encontrado com os filtros selecionados.</p>
        </div>
      )}
    </div>
  );
}
