import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { 
  Search, 
  Download, 
  Upload, 
  Eye, 
  FileText, 
  Truck, 
  CheckCircle,
  Clock,
  MoreHorizontal,
  AlertCircle
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const orders = [
  { id: "PO-2026-1024", date: "15/01/2026", customer: "Ahlex Brasil Ltda.", amount: "R$ 45.200,00", status: "Confirmed", payment: "Pending" },
  { id: "PO-2026-1020", date: "12/01/2026", customer: "Ahlex Global", amount: "R$ 12.500,00", status: "Shipped", payment: "Processing" },
  { id: "PO-2026-0998", date: "05/01/2026", customer: "Ahlex USA Inc.", amount: "USD 8,400.00", status: "Delivered", payment: "Paid" },
  { id: "PO-2025-5432", date: "20/12/2025", customer: "Ahlex Brasil Ltda.", amount: "R$ 156.000,00", status: "Delivered", payment: "Paid" },
  { id: "PO-2025-5400", date: "15/12/2025", customer: "Ahlex Brasil Ltda.", amount: "R$ 3.200,00", status: "Cancelled", payment: "Void" },
];

export default function SupplierOrdersPage() {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-heading font-bold text-[#003467]">Meus Pedidos</h1>
          <p className="text-muted-foreground">Gerencie seus pedidos de compra e faturamento.</p>
        </div>
        <Button variant="outline" className="gap-2">
          <Download className="h-4 w-4" /> Exportar Relatório
        </Button>
      </div>

      <Card className="border-none shadow-sm">
        <CardHeader className="pb-2">
           <div className="flex items-center gap-4">
              <div className="relative flex-1 max-w-sm">
                 <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                 <Input className="pl-9 bg-muted/30 border-transparent" placeholder="Buscar por número do pedido..." />
              </div>
           </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Número PO</TableHead>
                <TableHead>Data</TableHead>
                <TableHead>Cliente</TableHead>
                <TableHead>Status Entrega</TableHead>
                <TableHead>Status Pagamento</TableHead>
                <TableHead className="text-right">Valor Total</TableHead>
                <TableHead className="w-[50px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {orders.map((order) => (
                <TableRow key={order.id} className="group">
                  <TableCell className="font-mono font-medium text-[#003467]">{order.id}</TableCell>
                  <TableCell>{order.date}</TableCell>
                  <TableCell className="font-medium">{order.customer}</TableCell>
                  <TableCell>
                    <StatusBadge status={order.status} />
                  </TableCell>
                  <TableCell>
                     <PaymentBadge status={order.payment} />
                  </TableCell>
                  <TableCell className="text-right font-bold text-[#003467]">{order.amount}</TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem>
                           <Eye className="mr-2 h-4 w-4" /> Ver Pedido
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                           <Upload className="mr-2 h-4 w-4" /> Upload Nota Fiscal
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                           <Truck className="mr-2 h-4 w-4" /> Atualizar Entrega
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
   const styles: Record<string, string> = {
      Confirmed: "bg-blue-100 text-blue-700 border-blue-200",
      Shipped: "bg-amber-100 text-amber-700 border-amber-200",
      Delivered: "bg-[#3DDE59]/20 text-emerald-800 border-[#3DDE59]/30",
      Cancelled: "bg-gray-100 text-gray-500 border-gray-200",
   };

   const icons: Record<string, any> = {
      Confirmed: CheckCircle,
      Shipped: Truck,
      Delivered: CheckCircle,
      Cancelled: AlertCircle
   };

   const Icon = icons[status] || FileText;
   
   return (
      <Badge variant="outline" className={`${styles[status] || styles.Confirmed} border flex w-fit items-center gap-1 font-normal`}>
         <Icon className="h-3 w-3" /> {status}
      </Badge>
   );
}

function PaymentBadge({ status }: { status: string }) {
   if (status === "Paid") return <span className="text-xs font-bold text-emerald-600 flex items-center gap-1"><CheckCircle className="h-3 w-3" /> Pago</span>;
   if (status === "Processing") return <span className="text-xs font-medium text-amber-600 flex items-center gap-1"><Clock className="h-3 w-3" /> Processando</span>;
   if (status === "Pending") return <span className="text-xs text-muted-foreground">Pendente</span>;
   return <span className="text-xs text-gray-400">-</span>;
}
