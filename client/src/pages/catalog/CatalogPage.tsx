import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { 
  Search, 
  ShoppingCart, 
  Filter, 
  Star, 
  Plus, 
  Minus,
  Check
} from "lucide-react";
import { Link } from "wouter";

const products = [
  { id: 1, name: "Notebook Dell Latitude 5420", category: "Hardware TI", price: 6250.00, contract: true, image: "https://images.unsplash.com/photo-1588872657578-a3d2e184590c?auto=format&fit=crop&q=80&w=200&h=200" },
  { id: 2, name: "Cadeira de Escritório Ergonômica", category: "Mobiliário", price: 1349.99, contract: true, image: "https://images.unsplash.com/photo-1592078615290-033ee584e267?auto=format&fit=crop&q=80&w=200&h=200" },
  { id: 3, name: "Monitor 27 pol 4K", category: "Hardware TI", price: 2100.00, contract: false, image: "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&q=80&w=200&h=200" },
  { id: 4, name: "Kit Papelaria Corporativa", category: "Suprimentos Escritório", price: 245.00, contract: true, image: "https://images.unsplash.com/photo-1531346878377-a513bc95ba0d?auto=format&fit=crop&q=80&w=200&h=200" },
  { id: 5, name: "Kit Mouse & Teclado Sem Fio", category: "Hardware TI", price: 385.00, contract: true, image: "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&q=80&w=200&h=200" },
  { id: 6, name: "Licença Adobe Creative Cloud", category: "Software", price: 2599.00, contract: false, image: "https://images.unsplash.com/photo-1626785774573-4b799312c95d?auto=format&fit=crop&q=80&w=200&h=200" },
];

export default function CatalogPage() {
  const [cartCount, setCartCount] = useState(0);

  const addToCart = () => {
    setCartCount(prev => prev + 1);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-center gap-4">
        <div>
          <h1 className="text-3xl font-heading font-bold text-foreground">Catálogo Corporativo</h1>
          <p className="text-muted-foreground">Itens homologados e contratos vigentes.</p>
        </div>
        
        <Link href="/cart">
          <Button className="relative bg-[#003467] text-white hover:bg-[#002850]">
            <ShoppingCart className="mr-2 h-4 w-4" />
            Carrinho
            {cartCount > 0 && (
              <span className="absolute -top-2 -right-2 bg-[#3DDE59] text-[#003467] text-xs font-bold w-5 h-5 flex items-center justify-center rounded-full border-2 border-background">
                {cartCount}
              </span>
            )}
          </Button>
        </Link>
      </div>

      <Card className="border-none shadow-sm bg-muted/30">
        <CardContent className="p-4 flex gap-4 items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input className="pl-9 bg-background border-none shadow-sm" placeholder="Buscar produtos, SKU ou categoria..." />
          </div>
          <Button variant="outline" className="gap-2">
            <Filter className="h-4 w-4" /> Filtros
          </Button>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {products.map((product) => (
          <Card key={product.id} className="group hover:shadow-lg transition-all border-none shadow-sm overflow-hidden flex flex-col">
            <div className="relative h-48 bg-gray-100 flex items-center justify-center overflow-hidden">
              <img src={product.image} alt={product.name} className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500" />
              {product.contract && (
                <Badge className="absolute top-3 left-3 bg-[#3DDE59] text-[#003467] hover:bg-[#3DDE59] border-none font-bold">
                  Contrato Vigente
                </Badge>
              )}
            </div>
            
            <CardContent className="p-4 flex-1">
              <div className="text-xs text-muted-foreground mb-1">{product.category}</div>
              <h3 className="font-bold text-lg leading-tight mb-2 group-hover:text-[#003467] transition-colors">{product.name}</h3>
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
                  R$ {product.price.toFixed(2)}
                </span>
              </div>
              <Button size="sm" onClick={addToCart} className="bg-white text-[#003467] border border-gray-200 hover:bg-[#3DDE59] hover:text-white hover:border-[#3DDE59] transition-all">
                <Plus className="h-4 w-4" /> Adicionar
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}
