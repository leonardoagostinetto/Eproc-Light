import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import { 
  Trash2, 
  ArrowRight, 
  FileText, 
  CreditCard,
  AlertTriangle,
  Info
} from "lucide-react";
import { Link } from "wouter";

import { useAppStore } from "@/lib/store";
import { useLocation } from "wouter";
import { toast } from "sonner"; // Assuming sonner is installed as it was in package.json

export default function CartPage() {
  const { cart, removeFromCart, clearCart, cartTotal } = useAppStore();
  const [, setLocation] = useLocation();

  const subtotal = cartTotal();
  const tax = subtotal * 0.12; // Mock tax calculation
  const total = subtotal + tax;
  
  const handleCheckout = () => {
    toast.success("Pedido realizado com sucesso!");
    clearCart();
    setTimeout(() => setLocation("/requests"), 1500); // Redirect to requests (or orders) page
  };

  const handleCreateRFQ = () => {
    // In a real app, this would convert cart items to RFQ items
    setLocation("/requests/new");
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
         <h1 className="text-3xl font-heading font-bold text-foreground">Carrinho de Compras</h1>
         <div className="text-muted-foreground">{cart.length} itens</div>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-4">
          <Card className="border-none shadow-sm">
            <CardContent className="p-6 divide-y">
               {cart.length === 0 ? (
                 <div className="text-center py-10 text-muted-foreground">
                   Seu carrinho está vazio.
                   <div className="mt-4">
                     <Link href="/catalog">
                       <Button variant="outline">Voltar ao Catálogo</Button>
                     </Link>
                   </div>
                 </div>
               ) : (
                 cart.map((item) => (
                   <div key={item.id} className="flex gap-4 py-4 first:pt-0 last:pb-0">
                      <div className="h-20 w-20 bg-muted rounded-md shrink-0 overflow-hidden">
                         <img src={item.image} className="object-cover h-full w-full" alt={item.name} />
                      </div>
                      <div className="flex-1">
                         <div className="flex justify-between items-start">
                            <div>
                               <h3 className="font-bold text-[#003467]">{item.name}</h3>
                               <p className="text-sm text-muted-foreground">{item.category} • {item.contract ? 'Contrato Vigente' : 'Spot'}</p>
                            </div>
                            <p className="font-bold text-lg">R$ {item.price.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
                         </div>
                         <div className="flex justify-between items-end mt-4">
                            <div className="flex items-center gap-2">
                               <span className="text-sm font-medium">Qty:</span>
                               <Input type="number" value={item.quantity} readOnly className="w-16 h-8" />
                            </div>
                            <Button 
                              variant="ghost" 
                              size="sm" 
                              className="text-destructive hover:bg-destructive/10"
                              onClick={() => removeFromCart(item.id)}
                            >
                               <Trash2 className="h-4 w-4 mr-2" /> Remover
                            </Button>
                         </div>
                      </div>
                   </div>
                 ))
               )}
            </CardContent>
          </Card>

          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 flex gap-3">
             <Info className="h-5 w-5 text-amber-600 shrink-0" />
             <div>
                <h4 className="font-bold text-amber-800 text-sm">Política de Compras</h4>
                <p className="text-sm text-amber-700 mt-1">
                   Itens acima de R$ 5.000 requerem aprovação gerencial. O valor atual está dentro do limite automático.
                </p>
             </div>
          </div>
        </div>

        {/* Summary & Actions */}
        <div className="space-y-6">
          <Card className="border-none shadow-md bg-white">
            <CardHeader className="bg-[#003467] text-white rounded-t-lg pb-4">
               <CardTitle className="text-lg">Resumo do Pedido</CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-4">
               <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span className="font-medium">R$ {subtotal.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
               </div>
               <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Impostos (Estimado)</span>
                  <span className="font-medium">R$ {tax.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
               </div>
               <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Frete</span>
                  <span className="text-[#3DDE59] font-medium">Grátis</span>
               </div>
               <Separator />
               <div className="flex justify-between items-center">
                  <span className="font-bold text-lg">Total</span>
                  <span className="font-bold text-2xl text-[#003467]">R$ {total.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
               </div>
            </CardContent>
            <CardFooter className="p-6 pt-0 flex flex-col gap-3">
               {/* Hybrid Flow Buttons (Gap 6) */}
               
               <Button 
                 onClick={handleCheckout}
                 disabled={cart.length === 0}
                 className="w-full h-12 text-base bg-[#3DDE59] hover:bg-[#32c94d] text-[#003467] font-bold shadow-sm"
               >
                  <CreditCard className="mr-2 h-4 w-4" /> Checkout Direto
               </Button>
               
               <div className="relative py-2">
                  <div className="absolute inset-0 flex items-center"><span className="w-full border-t"></span></div>
                  <div className="relative flex justify-center text-xs uppercase"><span className="bg-white px-2 text-muted-foreground">Ou</span></div>
               </div>

               <Button 
                 variant="outline" 
                 onClick={handleCreateRFQ}
                 className="w-full h-12 border-[#003467] text-[#003467] hover:bg-[#003467]/5"
               >
                  <FileText className="mr-2 h-4 w-4" /> Solicitar Orçamento (RFQ)
               </Button>

               <p className="text-xs text-center text-muted-foreground mt-2">
                  Use "Checkout Direto" para compra imediata ou "RFQ" para negociar melhores condições.
               </p>
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  );
}
