import { useState, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import {
  Search,
  Download,
  Upload,
  Eye,
  FileText,
  Truck,
  CheckCircle,
  Clock,
  XCircle,
  Settings,
  Loader2,
  Package,
} from "lucide-react";

const formatCurrency = (value: string | number) =>
  new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(
    Number(value)
  );

const formatDate = (date: string) =>
  new Date(date).toLocaleDateString("pt-BR");

const STATUS_CONFIG: Record<
  string,
  { label: string; className: string; icon: any }
> = {
  pending: {
    label: "Pendente",
    className: "bg-gray-100 text-gray-700 border-gray-200",
    icon: Clock,
  },
  confirmed: {
    label: "Confirmado",
    className: "bg-blue-100 text-blue-700 border-blue-200",
    icon: CheckCircle,
  },
  in_production: {
    label: "Em Produção",
    className: "bg-purple-100 text-purple-700 border-purple-200",
    icon: Settings,
  },
  shipped: {
    label: "Enviado",
    className: "bg-amber-100 text-amber-700 border-amber-200",
    icon: Truck,
  },
  delivered: {
    label: "Entregue",
    className: "bg-[#3DDE59]/20 text-emerald-800 border-[#3DDE59]/30",
    icon: CheckCircle,
  },
  cancelled: {
    label: "Cancelado",
    className: "bg-red-100 text-red-700 border-red-200",
    icon: XCircle,
  },
};

const PAYMENT_CONFIG: Record<
  string,
  { label: string; className: string; icon?: any }
> = {
  pending: {
    label: "Pendente",
    className: "text-gray-500",
  },
  processing: {
    label: "Processando",
    className: "text-amber-600",
    icon: Clock,
  },
  paid: {
    label: "Pago",
    className: "text-emerald-600",
    icon: CheckCircle,
  },
  void: {
    label: "Cancelado",
    className: "text-gray-400",
  },
};

const TIMELINE_STEPS = [
  { key: "pending", label: "Pendente" },
  { key: "confirmed", label: "Confirmado" },
  { key: "in_production", label: "Em Produção" },
  { key: "shipped", label: "Enviado" },
  { key: "delivered", label: "Entregue" },
];

function getStepIndex(status: string) {
  const idx = TIMELINE_STEPS.findIndex((s) => s.key === status);
  return idx === -1 ? 0 : idx;
}

export default function SupplierOrdersPage() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedOrder, setSelectedOrder] = useState<any | null>(null);
  const [showDetailDialog, setShowDetailDialog] = useState(false);
  const [showNfDialog, setShowNfDialog] = useState(false);
  const [nfOrder, setNfOrder] = useState<any | null>(null);
  const [nfForm, setNfForm] = useState({ number: "", date: "", value: "" });
  const [nfFile, setNfFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery<{ orders: any[]; total: number }>({
    queryKey: ["/api/orders"],
  });

  const orders = data?.orders || [];

  const filteredOrders = orders.filter((order) => {
    const matchesSearch =
      !search ||
      order.code?.toLowerCase().includes(search.toLowerCase());
    const matchesStatus =
      statusFilter === "all" || order.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  function openDetail(order: any) {
    setSelectedOrder(order);
    setShowDetailDialog(true);
  }

  function openNfUpload(order: any) {
    setNfOrder(order);
    setNfForm({ number: "", date: "", value: "" });
    setNfFile(null);
    setShowNfDialog(true);
  }

  async function handleNfUpload() {
    if (!nfFile || !nfForm.number || !nfOrder) {
      toast({
        title: "Erro",
        description: "Preencha todos os campos e selecione um arquivo",
        variant: "destructive",
      });
      return;
    }

    try {
      setUploading(true);

      const urlResponse = await fetch("/api/supplier-documents/request-upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          name: nfFile.name,
          size: nfFile.size,
          contentType: nfFile.type,
          companyId: "",
          type: "invoice",
          displayName: `NF ${nfForm.number} - ${nfOrder.code}`,
          expiresAt: null,
        }),
      });

      if (!urlResponse.ok) {
        const err = await urlResponse.json();
        throw new Error(err.error || "Falha ao obter URL de upload");
      }

      const { uploadURL, objectPath, metadata } = await urlResponse.json();

      const uploadResponse = await fetch(uploadURL, {
        method: "PUT",
        body: nfFile,
        headers: {
          "Content-Type": nfFile.type || "application/octet-stream",
        },
      });

      if (!uploadResponse.ok) {
        throw new Error("Falha ao fazer upload do arquivo");
      }

      const confirmResponse = await fetch("/api/supplier-documents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          companyId: metadata?.companyId || "",
          type: "invoice",
          name: `NF ${nfForm.number} - ${nfOrder.code}`,
          fileName: nfFile.name,
          objectPath: objectPath,
          fileSize: nfFile.size,
          mimeType: nfFile.type,
          expiresAt: null,
          status: "active",
        }),
      });

      if (!confirmResponse.ok) {
        const err = await confirmResponse.json();
        throw new Error(err.error || "Falha ao salvar documento");
      }

      toast({ title: "Sucesso", description: "Nota fiscal enviada com sucesso" });
      setShowNfDialog(false);
      setNfFile(null);
      setNfForm({ number: "", date: "", value: "" });
    } catch (error: any) {
      console.error("NF Upload error:", error);
      toast({
        title: "Erro",
        description: error.message || "Falha ao enviar nota fiscal",
        variant: "destructive",
      });
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1
            data-testid="text-page-title"
            className="text-3xl font-heading font-bold text-[#003467]"
          >
            Meus Pedidos
          </h1>
          <p className="text-muted-foreground">
            Gerencie seus pedidos de compra e faturamento.
          </p>
        </div>
        <Button variant="outline" className="gap-2">
          <Download className="h-4 w-4" /> Exportar Relatório
        </Button>
      </div>

      <Tabs defaultValue="orders">
        <TabsList>
          <TabsTrigger value="orders" data-testid="tab-orders">
            Pedidos
          </TabsTrigger>
          <TabsTrigger value="payments" data-testid="tab-payments">
            Histórico de Pagamentos
          </TabsTrigger>
        </TabsList>

        <TabsContent value="orders" className="mt-4">
          <Card className="border-none shadow-sm bg-white">
            <CardHeader className="pb-2">
              <div className="flex items-center gap-4">
                <div className="relative flex-1 max-w-sm">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    data-testid="input-search-orders"
                    className="pl-9 bg-muted/30 border-transparent"
                    placeholder="Buscar por número do pedido..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>
                <Select
                  value={statusFilter}
                  onValueChange={setStatusFilter}
                >
                  <SelectTrigger
                    data-testid="select-status-filter"
                    className="w-[180px]"
                  >
                    <SelectValue placeholder="Filtrar status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todos os Status</SelectItem>
                    <SelectItem value="pending">Pendente</SelectItem>
                    <SelectItem value="confirmed">Confirmado</SelectItem>
                    <SelectItem value="shipped">Enviado</SelectItem>
                    <SelectItem value="delivered">Entregue</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="space-y-3">
                  {[1, 2, 3, 4].map((i) => (
                    <Skeleton key={i} className="h-12 w-full" />
                  ))}
                </div>
              ) : filteredOrders.length === 0 ? (
                <div className="text-center py-12">
                  <FileText className="h-12 w-12 mx-auto text-gray-300 mb-4" />
                  <h3 className="text-lg font-medium text-gray-700">
                    Nenhum pedido encontrado
                  </h3>
                  <p className="text-gray-500">
                    Seus pedidos aparecerão aqui quando forem criados.
                  </p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Número PO</TableHead>
                      <TableHead>Data</TableHead>
                      <TableHead>Fornecedor</TableHead>
                      <TableHead>Status Entrega</TableHead>
                      <TableHead>Status Pagamento</TableHead>
                      <TableHead className="text-right">Valor Total</TableHead>
                      <TableHead className="w-[100px]">Ações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredOrders.map((order) => {
                      const statusCfg =
                        STATUS_CONFIG[order.status] || STATUS_CONFIG.pending;
                      const StatusIcon = statusCfg.icon;
                      const paymentCfg =
                        PAYMENT_CONFIG[order.paymentStatus] ||
                        PAYMENT_CONFIG.pending;
                      const PaymentIcon = paymentCfg.icon;

                      return (
                        <TableRow
                          key={order.id}
                          data-testid={`order-row-${order.id}`}
                          className="group"
                        >
                          <TableCell className="font-mono font-medium text-[#003467]">
                            {order.code}
                          </TableCell>
                          <TableCell>
                            {formatDate(order.createdAt)}
                          </TableCell>
                          <TableCell className="font-medium">
                            {order.supplierName || "—"}
                          </TableCell>
                          <TableCell>
                            <Badge
                              variant="outline"
                              className={`${statusCfg.className} border flex w-fit items-center gap-1 font-normal`}
                            >
                              <StatusIcon className="h-3 w-3" />{" "}
                              {statusCfg.label}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <span
                              className={`text-xs font-medium flex items-center gap-1 ${paymentCfg.className}`}
                            >
                              {PaymentIcon && (
                                <PaymentIcon className="h-3 w-3" />
                              )}
                              {paymentCfg.label}
                            </span>
                          </TableCell>
                          <TableCell className="text-right font-bold text-[#003467]">
                            {formatCurrency(order.totalAmount)}
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-1">
                              <Button
                                data-testid={`btn-view-order-${order.id}`}
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8"
                                onClick={() => openDetail(order)}
                              >
                                <Eye className="h-4 w-4" />
                              </Button>
                              <Button
                                data-testid={`btn-upload-nf-${order.id}`}
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8"
                                onClick={() => openNfUpload(order)}
                              >
                                <Upload className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="payments" className="mt-4">
          <Card className="border-none shadow-sm bg-white">
            <CardHeader>
              <CardTitle className="text-[#003467] font-heading">
                Histórico de Pagamentos
              </CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-12 w-full" />
                  ))}
                </div>
              ) : orders.length === 0 ? (
                <div className="text-center py-12">
                  <FileText className="h-12 w-12 mx-auto text-gray-300 mb-4" />
                  <h3 className="text-lg font-medium text-gray-700">
                    Nenhum pagamento encontrado
                  </h3>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Número PO</TableHead>
                      <TableHead>Data</TableHead>
                      <TableHead>Condição de Pagamento</TableHead>
                      <TableHead>Status Pagamento</TableHead>
                      <TableHead className="text-right">Valor</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {orders.map((order) => {
                      const paymentCfg =
                        PAYMENT_CONFIG[order.paymentStatus] ||
                        PAYMENT_CONFIG.pending;
                      const PaymentIcon = paymentCfg.icon;

                      return (
                        <TableRow
                          key={order.id}
                          data-testid={`payment-row-${order.id}`}
                        >
                          <TableCell className="font-mono font-medium text-[#003467]">
                            {order.code}
                          </TableCell>
                          <TableCell>
                            {formatDate(order.createdAt)}
                          </TableCell>
                          <TableCell>
                            {order.paymentTerms || "—"}
                          </TableCell>
                          <TableCell>
                            <Badge
                              variant="outline"
                              className={`border flex w-fit items-center gap-1 font-normal ${
                                order.paymentStatus === "paid"
                                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                  : order.paymentStatus === "processing"
                                  ? "bg-amber-50 text-amber-700 border-amber-200"
                                  : "bg-gray-100 text-gray-600 border-gray-200"
                              }`}
                            >
                              {PaymentIcon && (
                                <PaymentIcon className="h-3 w-3" />
                              )}
                              {paymentCfg.label}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right font-bold text-[#003467]">
                            {formatCurrency(order.totalAmount)}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Dialog open={showDetailDialog} onOpenChange={setShowDetailDialog}>
        <DialogContent
          data-testid="dialog-order-detail"
          className="max-w-2xl max-h-[85vh] overflow-y-auto"
        >
          <DialogHeader>
            <DialogTitle className="text-[#003467] font-heading flex items-center gap-2">
              <Package className="h-5 w-5" />
              Pedido {selectedOrder?.code}
            </DialogTitle>
          </DialogHeader>
          {selectedOrder && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">Data:</span>{" "}
                  <span className="font-medium">
                    {formatDate(selectedOrder.createdAt)}
                  </span>
                </div>
                <div>
                  <span className="text-muted-foreground">Fornecedor:</span>{" "}
                  <span className="font-medium">
                    {selectedOrder.supplierName || "—"}
                  </span>
                </div>
                <div>
                  <span className="text-muted-foreground">Valor Total:</span>{" "}
                  <span className="font-bold text-[#003467]">
                    {formatCurrency(selectedOrder.totalAmount)}
                  </span>
                </div>
                <div>
                  <span className="text-muted-foreground">
                    Condição de Pagamento:
                  </span>{" "}
                  <span className="font-medium">
                    {selectedOrder.paymentTerms || "—"}
                  </span>
                </div>
              </div>

              <div>
                <h4 className="font-medium text-sm mb-3 text-[#003467]">
                  Status do Pedido
                </h4>
                <div
                  data-testid="order-timeline"
                  className="flex items-center justify-between"
                >
                  {TIMELINE_STEPS.map((step, idx) => {
                    const currentIdx = getStepIndex(
                      selectedOrder.status === "cancelled"
                        ? "pending"
                        : selectedOrder.status
                    );
                    const isCompleted = idx <= currentIdx;
                    const isCurrent = idx === currentIdx;
                    const isCancelled = selectedOrder.status === "cancelled";

                    return (
                      <div key={step.key} className="flex items-center flex-1">
                        <div className="flex flex-col items-center">
                          <div
                            className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium ${
                              isCancelled
                                ? "bg-red-100 text-red-600 border-2 border-red-300"
                                : isCompleted
                                ? "bg-[#3DDE59] text-white"
                                : "bg-gray-100 text-gray-400 border-2 border-gray-200"
                            } ${isCurrent && !isCancelled ? "ring-2 ring-[#3DDE59]/50" : ""}`}
                          >
                            {isCompleted && !isCancelled ? (
                              <CheckCircle className="h-4 w-4" />
                            ) : (
                              idx + 1
                            )}
                          </div>
                          <span
                            className={`text-[10px] mt-1 text-center leading-tight ${
                              isCompleted && !isCancelled
                                ? "text-[#003467] font-medium"
                                : "text-gray-400"
                            }`}
                          >
                            {step.label}
                          </span>
                        </div>
                        {idx < TIMELINE_STEPS.length - 1 && (
                          <div
                            className={`flex-1 h-0.5 mx-1 ${
                              idx < currentIdx && !isCancelled
                                ? "bg-[#3DDE59]"
                                : "bg-gray-200"
                            }`}
                          />
                        )}
                      </div>
                    );
                  })}
                </div>
                {selectedOrder.status === "cancelled" && (
                  <div className="mt-2 text-center">
                    <Badge className="bg-red-100 text-red-700 border-red-200">
                      <XCircle className="h-3 w-3 mr-1" /> Pedido Cancelado
                    </Badge>
                  </div>
                )}
              </div>

              <div>
                <h4 className="font-medium text-sm mb-2 text-[#003467]">
                  Itens do Pedido
                </h4>
                {selectedOrder.items && selectedOrder.items.length > 0 ? (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Produto</TableHead>
                        <TableHead className="text-center">Qtd</TableHead>
                        <TableHead className="text-right">
                          Preço Unit.
                        </TableHead>
                        <TableHead className="text-right">Total</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {selectedOrder.items.map((item: any) => (
                        <TableRow key={item.id}>
                          <TableCell className="font-medium">
                            {item.productName}
                          </TableCell>
                          <TableCell className="text-center">
                            {item.quantity}
                          </TableCell>
                          <TableCell className="text-right">
                            {formatCurrency(item.unitPrice)}
                          </TableCell>
                          <TableCell className="text-right font-medium">
                            {formatCurrency(item.totalPrice)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    Nenhum item encontrado.
                  </p>
                )}
              </div>

              {(selectedOrder.deliveryAddress || selectedOrder.deliveryDate) && (
                <div>
                  <h4 className="font-medium text-sm mb-2 text-[#003467]">
                    Informações de Entrega
                  </h4>
                  <div className="text-sm space-y-1">
                    {selectedOrder.deliveryAddress && (
                      <p>
                        <span className="text-muted-foreground">Endereço:</span>{" "}
                        {selectedOrder.deliveryAddress}
                      </p>
                    )}
                    {selectedOrder.deliveryDate && (
                      <p>
                        <span className="text-muted-foreground">
                          Data de Entrega:
                        </span>{" "}
                        {formatDate(selectedOrder.deliveryDate)}
                      </p>
                    )}
                  </div>
                </div>
              )}

              {selectedOrder.notes && (
                <div>
                  <h4 className="font-medium text-sm mb-2 text-[#003467]">
                    Observações
                  </h4>
                  <p className="text-sm text-muted-foreground">
                    {selectedOrder.notes}
                  </p>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={showNfDialog} onOpenChange={setShowNfDialog}>
        <DialogContent data-testid="dialog-upload-nf" className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-[#003467]">
              Enviar Nota Fiscal
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <p className="text-sm text-muted-foreground">
              Pedido: <strong>{nfOrder?.code}</strong>
            </p>
            <div className="space-y-2">
              <Label>Número da NF</Label>
              <Input
                placeholder="Ex: 001234"
                value={nfForm.number}
                onChange={(e) =>
                  setNfForm({ ...nfForm, number: e.target.value })
                }
              />
            </div>
            <div className="space-y-2">
              <Label>Data da NF</Label>
              <Input
                type="date"
                value={nfForm.date}
                onChange={(e) =>
                  setNfForm({ ...nfForm, date: e.target.value })
                }
              />
            </div>
            <div className="space-y-2">
              <Label>Valor da NF</Label>
              <Input
                placeholder="Ex: 1500.00"
                value={nfForm.value}
                onChange={(e) =>
                  setNfForm({ ...nfForm, value: e.target.value })
                }
              />
            </div>
            <div className="space-y-2">
              <Label>Arquivo (PDF)</Label>
              <div
                className="border-2 border-dashed rounded-lg p-6 text-center cursor-pointer hover:bg-gray-50 transition-colors"
                onClick={() => fileInputRef.current?.click()}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  className="hidden"
                  accept=".pdf"
                  onChange={(e) => setNfFile(e.target.files?.[0] || null)}
                />
                {nfFile ? (
                  <div className="flex items-center justify-center gap-2">
                    <FileText className="h-5 w-5 text-[#003467]" />
                    <span className="text-sm font-medium">{nfFile.name}</span>
                  </div>
                ) : (
                  <div>
                    <Upload className="h-8 w-8 mx-auto text-gray-400 mb-2" />
                    <p className="text-sm text-gray-600">
                      Clique para selecionar o PDF da NF
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowNfDialog(false)}>
              Cancelar
            </Button>
            <Button
              onClick={handleNfUpload}
              disabled={uploading || !nfFile || !nfForm.number}
              className="bg-[#003467] hover:bg-[#002347]"
            >
              {uploading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Enviando...
                </>
              ) : (
                <>
                  <Upload className="h-4 w-4 mr-2" />
                  Enviar NF
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
