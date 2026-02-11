import { useQuery } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, Package, ShoppingBag } from "lucide-react";

interface OrderItem {
  id: string;
  orderId: string;
  productName: string;
  quantity: number;
  unitPrice: string;
  totalPrice: string;
}

interface Order {
  id: string;
  code: string;
  status: string;
  supplierName: string | null;
  totalAmount: string;
  createdAt: string;
  items: OrderItem[];
}

interface OrdersResponse {
  orders: Order[];
  total: number;
}

const statusConfig: Record<string, { label: string; className: string }> = {
  pending: { label: "Pendente", className: "bg-yellow-100 text-yellow-800 border-yellow-300" },
  confirmed: { label: "Confirmado", className: "bg-blue-100 text-blue-800 border-blue-300" },
  shipped: { label: "Enviado", className: "bg-purple-100 text-purple-800 border-purple-300" },
  delivered: { label: "Entregue", className: "bg-green-100 text-green-800 border-green-300" },
  cancelled: { label: "Cancelado", className: "bg-red-100 text-red-800 border-red-300" },
};

function formatCurrency(value: number) {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("pt-BR");
}

export default function OrdersPage() {
  const { data, isLoading } = useQuery<OrdersResponse>({
    queryKey: ["/api/orders"],
    queryFn: async () => {
      const res = await fetch("/api/orders", { credentials: "include" });
      if (!res.ok) throw new Error("Erro ao carregar pedidos");
      return res.json();
    },
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  const orders = data?.orders || [];

  return (
    <div className="max-w-6xl mx-auto space-y-6" data-testid="orders-page">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-heading font-bold text-foreground">
          <ShoppingBag className="inline-block mr-2 h-8 w-8 text-[#003467]" />
          Meus Pedidos
        </h1>
        <span className="text-muted-foreground">{orders.length} pedido{orders.length !== 1 ? "s" : ""}</span>
      </div>

      {orders.length === 0 ? (
        <div className="text-center py-12">
          <Package className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
          <h2 className="text-2xl font-bold text-foreground mb-2">Nenhum pedido encontrado</h2>
          <p className="text-muted-foreground">
            Seus pedidos aparecerão aqui após finalizar uma compra.
          </p>
        </div>
      ) : (
        <Card className="border-none shadow-sm">
          <CardHeader className="bg-[#003467] text-white rounded-t-lg pb-4">
            <CardTitle className="text-lg">Pedidos</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b text-left text-sm text-muted-foreground">
                    <th className="px-6 py-3 font-medium">Código</th>
                    <th className="px-6 py-3 font-medium">Status</th>
                    <th className="px-6 py-3 font-medium">Fornecedor</th>
                    <th className="px-6 py-3 font-medium text-right">Total</th>
                    <th className="px-6 py-3 font-medium">Data</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((order) => {
                    const status = statusConfig[order.status] || statusConfig.pending;
                    return (
                      <tr
                        key={order.id}
                        className="border-b hover:bg-muted/50 cursor-pointer transition-colors"
                        data-testid={`order-row-${order.id}`}
                      >
                        <td className="px-6 py-4">
                          <span className="font-bold text-[#003467]" data-testid={`order-code-${order.id}`}>
                            {order.code}
                          </span>
                        </td>
                        <td className="px-6 py-4" data-testid={`order-status-${order.id}`}>
                          <Badge variant="outline" className={status.className}>
                            {status.label}
                          </Badge>
                        </td>
                        <td className="px-6 py-4 text-sm">
                          {order.supplierName || "—"}
                        </td>
                        <td className="px-6 py-4 text-right font-medium" data-testid={`order-total-${order.id}`}>
                          {formatCurrency(parseFloat(order.totalAmount || "0"))}
                        </td>
                        <td className="px-6 py-4 text-sm text-muted-foreground">
                          {formatDate(order.createdAt)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
