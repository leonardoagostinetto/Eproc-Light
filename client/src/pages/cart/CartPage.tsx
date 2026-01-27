import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { 
  Trash2, 
  FileText, 
  CreditCard,
  Info,
  ShoppingCart,
  AlertCircle,
  Loader2,
  CheckCircle2,
  XCircle,
  Package
} from "lucide-react";
import { Link, useLocation } from "wouter";

interface CartItem {
  id: string;
  userId: string;
  organizationId: string;
  productId: string | null;
  productName: string;
  productCategory: string | null;
  productNcmCode: string | null;
  quantity: number;
  unitPrice: string;
  supplierId: string | null;
  supplierName: string | null;
  contractId: string | null;
  hasContract: boolean;
  mode: string;
  metadata: any;
  createdAt: string;
  updatedAt: string;
}

interface CartSummary {
  itemCount: number;
  subtotal: number;
  hasContractItems: boolean;
  hasNonContractItems: boolean;
  mode: string;
}

interface CartResponse {
  items: CartItem[];
  summary: CartSummary;
}

export default function CartPage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [, navigate] = useLocation();
  const [isRfqMode, setIsRfqMode] = useState(false);

  const { data: cartData, isLoading, error } = useQuery<CartResponse>({
    queryKey: ["/api/cart"],
    queryFn: async () => {
      const res = await fetch("/api/cart", { credentials: "include" });
      if (!res.ok) throw new Error("Erro ao carregar carrinho");
      return res.json();
    },
  });

  const updateModeMutation = useMutation({
    mutationFn: async (mode: string) => {
      const res = await apiRequest("PATCH", "/api/cart/mode", { mode });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cart"] });
    },
    onError: () => {
      toast({
        title: "Erro",
        description: "Não foi possível alterar o modo do carrinho.",
        variant: "destructive",
      });
    },
  });

  const updateItemMutation = useMutation({
    mutationFn: async ({ id, quantity }: { id: string; quantity: number }) => {
      const res = await apiRequest("PUT", `/api/cart/${id}`, { quantity });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cart"] });
    },
    onError: () => {
      toast({
        title: "Erro",
        description: "Não foi possível atualizar o item.",
        variant: "destructive",
      });
    },
  });

  const removeItemMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await apiRequest("DELETE", `/api/cart/${id}`);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cart"] });
      toast({
        title: "Item removido",
        description: "O item foi removido do carrinho.",
      });
    },
    onError: () => {
      toast({
        title: "Erro",
        description: "Não foi possível remover o item.",
        variant: "destructive",
      });
    },
  });

  const clearCartMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("DELETE", "/api/cart");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cart"] });
      toast({
        title: "Carrinho limpo",
        description: "Todos os itens foram removidos.",
      });
    },
  });

  const checkoutMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/cart/checkout", {
        deliveryLocation: "Brasil",
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || "Erro ao finalizar compra");
      }
      return res.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/cart"] });
      toast({
        title: "Pedido criado!",
        description: `Pedido ${data.order.code} criado com sucesso.`,
      });
      navigate("/orders");
    },
    onError: (error: Error) => {
      toast({
        title: "Erro no checkout",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const createRfqMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/cart/rfq", {
        title: "Nova Solicitação de Cotação",
        description: "Solicitação gerada a partir do carrinho",
        deliveryLocation: "Brasil",
        requiredDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || "Erro ao criar cotação");
      }
      return res.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/cart"] });
      toast({
        title: "Cotação criada!",
        description: `Solicitação ${data.request.code} criada com sucesso.`,
      });
      navigate("/requests");
    },
    onError: (error: Error) => {
      toast({
        title: "Erro ao criar cotação",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleModeToggle = (checked: boolean) => {
    const newMode = checked ? "rfq" : "checkout";
    setIsRfqMode(checked);
    updateModeMutation.mutate(newMode);
  };

  const handleQuantityChange = (itemId: string, newQuantity: number) => {
    if (newQuantity < 1) return;
    updateItemMutation.mutate({ id: itemId, quantity: newQuantity });
  };

  const formatCurrency = (value: number) => {
    return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  };

  const items = cartData?.items || [];
  const summary = cartData?.summary || { itemCount: 0, subtotal: 0, hasContractItems: false, hasNonContractItems: false, mode: "checkout" };
  
  const estimatedTax = summary.subtotal * 0.09;
  const total = summary.subtotal + estimatedTax;
  
  const canCheckout = summary.hasContractItems && !summary.hasNonContractItems;
  const budgetLimit = 5000;
  const exceedsBudget = total > budgetLimit;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="max-w-2xl mx-auto text-center py-12">
        <ShoppingCart className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
        <h2 className="text-2xl font-bold text-foreground mb-2">Carrinho vazio</h2>
        <p className="text-muted-foreground mb-6">
          Adicione produtos do catálogo para começar suas compras.
        </p>
        <Link href="/catalog">
          <Button className="bg-[#003467] hover:bg-[#002347]">
            <Package className="mr-2 h-4 w-4" /> Ver Catálogo
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-heading font-bold text-foreground" data-testid="cart-title">
          Carrinho de Compras
        </h1>
        <div className="text-muted-foreground" data-testid="cart-item-count">
          {summary.itemCount} {summary.itemCount === 1 ? "item" : "itens"}
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          <Card className="border-none shadow-sm">
            <CardHeader className="pb-4">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">Itens</CardTitle>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => clearCartMutation.mutate()}
                  className="text-destructive hover:bg-destructive/10"
                  data-testid="clear-cart-button"
                >
                  <Trash2 className="h-4 w-4 mr-2" /> Limpar Tudo
                </Button>
              </div>
            </CardHeader>
            <CardContent className="p-6 pt-0 divide-y">
              {items.map((item) => (
                <div key={item.id} className="flex gap-4 py-4 first:pt-0 last:pb-0" data-testid={`cart-item-${item.id}`}>
                  <div className="h-20 w-20 bg-muted rounded-md shrink-0 flex items-center justify-center">
                    <Package className="h-8 w-8 text-muted-foreground" />
                  </div>
                  <div className="flex-1">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-bold text-[#003467]" data-testid={`item-name-${item.id}`}>
                          {item.productName}
                        </h3>
                        <p className="text-sm text-muted-foreground">
                          {item.productCategory && <span>{item.productCategory} • </span>}
                          {item.hasContract ? (
                            <Badge variant="outline" className="text-xs bg-green-50 text-green-700 border-green-200">
                              <CheckCircle2 className="h-3 w-3 mr-1" /> Contratado
                            </Badge>
                          ) : (
                            <Badge variant="outline" className="text-xs bg-amber-50 text-amber-700 border-amber-200">
                              <AlertCircle className="h-3 w-3 mr-1" /> Sem Contrato
                            </Badge>
                          )}
                        </p>
                        {item.supplierName && (
                          <p className="text-xs text-muted-foreground mt-1">
                            Fornecedor: {item.supplierName}
                          </p>
                        )}
                      </div>
                      <p className="font-bold text-lg" data-testid={`item-price-${item.id}`}>
                        {formatCurrency(parseFloat(item.unitPrice) * item.quantity)}
                      </p>
                    </div>
                    <div className="flex justify-between items-end mt-4">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium">Qtd:</span>
                        <Input
                          type="number"
                          value={item.quantity}
                          min={1}
                          onChange={(e) => handleQuantityChange(item.id, parseInt(e.target.value) || 1)}
                          className="w-20 h-8"
                          data-testid={`item-quantity-${item.id}`}
                        />
                        <span className="text-sm text-muted-foreground">
                          × {formatCurrency(parseFloat(item.unitPrice))}
                        </span>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeItemMutation.mutate(item.id)}
                        className="text-destructive hover:bg-destructive/10"
                        data-testid={`remove-item-${item.id}`}
                      >
                        <Trash2 className="h-4 w-4 mr-2" /> Remover
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {summary.hasNonContractItems && !isRfqMode && (
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 flex gap-3" data-testid="contract-warning">
              <AlertCircle className="h-5 w-5 text-amber-600 shrink-0" />
              <div>
                <h4 className="font-bold text-amber-800 text-sm">Itens sem Contrato</h4>
                <p className="text-sm text-amber-700 mt-1">
                  Alguns itens não possuem contrato ativo. Para compra direta, todos os itens precisam ter contrato.
                  Considere usar o modo RFQ para solicitar cotações.
                </p>
              </div>
            </div>
          )}

          {exceedsBudget && !isRfqMode && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex gap-3" data-testid="budget-warning">
              <XCircle className="h-5 w-5 text-red-600 shrink-0" />
              <div>
                <h4 className="font-bold text-red-800 text-sm">Limite Excedido</h4>
                <p className="text-sm text-red-700 mt-1">
                  O valor total excede o limite de {formatCurrency(budgetLimit)} para compra automática.
                  Este pedido precisará de aprovação gerencial.
                </p>
              </div>
            </div>
          )}

          {!summary.hasNonContractItems && !exceedsBudget && !isRfqMode && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex gap-3" data-testid="checkout-ready">
              <CheckCircle2 className="h-5 w-5 text-green-600 shrink-0" />
              <div>
                <h4 className="font-bold text-green-800 text-sm">Pronto para Checkout</h4>
                <p className="text-sm text-green-700 mt-1">
                  Todos os itens possuem contrato e o valor está dentro do limite. Você pode finalizar a compra diretamente.
                </p>
              </div>
            </div>
          )}
        </div>

        <div className="space-y-6">
          <Card className="border-none shadow-md bg-white">
            <CardHeader className="bg-[#003467] text-white rounded-t-lg pb-4">
              <CardTitle className="text-lg">Modo de Compra</CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg" data-testid="mode-toggle">
                <div className="flex items-center gap-2">
                  <CreditCard className={`h-5 w-5 ${!isRfqMode ? "text-[#003467]" : "text-muted-foreground"}`} />
                  <Label htmlFor="mode-toggle" className={!isRfqMode ? "font-semibold" : ""}>
                    Checkout
                  </Label>
                </div>
                <Switch
                  id="mode-toggle"
                  checked={isRfqMode}
                  onCheckedChange={handleModeToggle}
                  disabled={updateModeMutation.isPending}
                  data-testid="mode-switch"
                />
                <div className="flex items-center gap-2">
                  <Label htmlFor="mode-toggle" className={isRfqMode ? "font-semibold" : ""}>
                    RFQ
                  </Label>
                  <FileText className={`h-5 w-5 ${isRfqMode ? "text-[#003467]" : "text-muted-foreground"}`} />
                </div>
              </div>
              <p className="text-xs text-muted-foreground mt-3 text-center">
                {isRfqMode
                  ? "Modo RFQ: Solicite cotações de múltiplos fornecedores"
                  : "Modo Checkout: Compra direta de itens com contrato"}
              </p>
            </CardContent>
          </Card>

          <Card className="border-none shadow-md bg-white">
            <CardHeader className="bg-[#003467] text-white rounded-t-lg pb-4">
              <CardTitle className="text-lg">Resumo do Pedido</CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-4">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="font-medium" data-testid="cart-subtotal">
                  {formatCurrency(summary.subtotal)}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Impostos (Estimado)</span>
                <span className="font-medium">{formatCurrency(estimatedTax)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Frete</span>
                <span className="text-[#3DDE59] font-medium">Grátis</span>
              </div>
              <Separator />
              <div className="flex justify-between items-center">
                <span className="font-bold text-lg">Total</span>
                <span className="font-bold text-2xl text-[#003467]" data-testid="cart-total">
                  {formatCurrency(total)}
                </span>
              </div>
            </CardContent>
            <CardFooter className="p-6 pt-0 flex flex-col gap-3">
              {isRfqMode ? (
                <Button
                  className="w-full h-12 text-base bg-[#003467] hover:bg-[#002347] text-white font-bold shadow-sm"
                  onClick={() => createRfqMutation.mutate()}
                  disabled={createRfqMutation.isPending}
                  data-testid="create-rfq-button"
                >
                  {createRfqMutation.isPending ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <FileText className="mr-2 h-4 w-4" />
                  )}
                  Criar Solicitação de Cotação
                </Button>
              ) : (
                <Button
                  className="w-full h-12 text-base bg-[#3DDE59] hover:bg-[#32c94d] text-[#003467] font-bold shadow-sm"
                  onClick={() => checkoutMutation.mutate()}
                  disabled={!canCheckout || checkoutMutation.isPending}
                  data-testid="checkout-button"
                >
                  {checkoutMutation.isPending ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <CreditCard className="mr-2 h-4 w-4" />
                  )}
                  Finalizar Compra
                </Button>
              )}

              {!isRfqMode && !canCheckout && (
                <p className="text-xs text-center text-destructive">
                  Checkout indisponível: itens sem contrato no carrinho
                </p>
              )}

              <div className="relative py-2">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t"></span>
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-white px-2 text-muted-foreground">ou</span>
                </div>
              </div>

              <Link href="/catalog" className="w-full">
                <Button variant="outline" className="w-full border-[#003467] text-[#003467]">
                  <Package className="mr-2 h-4 w-4" /> Continuar Comprando
                </Button>
              </Link>
            </CardFooter>
          </Card>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex gap-3">
            <Info className="h-5 w-5 text-blue-600 shrink-0" />
            <div>
              <h4 className="font-bold text-blue-800 text-sm">Dica</h4>
              <p className="text-sm text-blue-700 mt-1">
                {isRfqMode
                  ? "No modo RFQ, você pode negociar melhores condições com múltiplos fornecedores antes de decidir."
                  : "Use o modo RFQ para itens sem contrato ou quando quiser comparar preços de diferentes fornecedores."}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
