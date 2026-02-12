import { useState } from "react";
import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { aiApi, AIGeneratedRFP, AIGeneratedItem } from "@/lib/api";
import { 
  Sparkles, 
  Package, 
  Edit, 
  Trash2, 
  Plus,
  Save,
  ArrowLeft,
  Loader2,
  FileText,
  Calendar,
  MapPin
} from "lucide-react";

export default function AICreateRequestPage() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  
  const [description, setDescription] = useState("");
  const [type, setType] = useState<"rfp" | "rfq" | "rfi">("rfp");
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [generatedRfp, setGeneratedRfp] = useState<AIGeneratedRFP | null>(null);
  
  const [deadline, setDeadline] = useState("");
  const [desiredDeliveryDate, setDesiredDeliveryDate] = useState("");
  const [deliveryLocation, setDeliveryLocation] = useState("");
  
  const [editingItemIndex, setEditingItemIndex] = useState<number | null>(null);
  const [editedItem, setEditedItem] = useState<AIGeneratedItem | null>(null);

  const handleGenerate = async () => {
    if (!description.trim() || description.length < 10) {
      toast({
        title: "Descrição muito curta",
        description: "Descreva sua necessidade de compra em pelo menos 10 caracteres.",
        variant: "destructive",
      });
      return;
    }

    setIsGenerating(true);
    try {
      const result = await aiApi.generateRfp(description, type);
      setGeneratedRfp(result.rfp);
      
      if (result.rfp.suggestedDeadlineDays) {
        const deadlineDate = new Date();
        deadlineDate.setDate(deadlineDate.getDate() + result.rfp.suggestedDeadlineDays);
        setDeadline(deadlineDate.toISOString().split("T")[0]);
      }
      
      if (result.rfp.suggestedDeliveryDays) {
        const deliveryDate = new Date();
        deliveryDate.setDate(deliveryDate.getDate() + result.rfp.suggestedDeliveryDays);
        setDesiredDeliveryDate(deliveryDate.toISOString().split("T")[0]);
      }

      toast({
        title: "Requisição gerada!",
        description: `${result.rfp.items.length} item(ns) identificado(s).`,
      });
    } catch (error: any) {
      toast({
        title: "Erro ao gerar requisição",
        description: error.message || "Tente novamente em alguns instantes.",
        variant: "destructive",
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSave = async () => {
    if (!generatedRfp) return;

    setIsSaving(true);
    try {
      const result = await aiApi.saveRfp({
        rfp: generatedRfp,
        type,
        deadline: deadline || undefined,
        desiredDeliveryDate: desiredDeliveryDate || undefined,
        deliveryLocation: deliveryLocation || undefined,
      });

      toast({
        title: "Requisição salva!",
        description: `Código: ${result.request.code}`,
      });

      navigate("/requests");
    } catch (error: any) {
      toast({
        title: "Erro ao salvar",
        description: error.message || "Não foi possível salvar a requisição.",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleRemoveItem = (index: number) => {
    if (!generatedRfp) return;
    const newItems = [...generatedRfp.items];
    newItems.splice(index, 1);
    setGeneratedRfp({ ...generatedRfp, items: newItems });
  };

  const handleEditItem = (index: number) => {
    if (!generatedRfp) return;
    setEditingItemIndex(index);
    setEditedItem({ ...generatedRfp.items[index] });
  };

  const handleSaveEditedItem = () => {
    if (!generatedRfp || editingItemIndex === null || !editedItem) return;
    const newItems = [...generatedRfp.items];
    newItems[editingItemIndex] = editedItem;
    setGeneratedRfp({ ...generatedRfp, items: newItems });
    setEditingItemIndex(null);
    setEditedItem(null);
  };

  const handleAddNewItem = () => {
    if (!generatedRfp) return;
    const newItem: AIGeneratedItem = {
      name: "Novo Item",
      description: "Descrição do item",
      category: "Geral",
      quantity: 1,
      unit: "Unidade",
    };
    setGeneratedRfp({ ...generatedRfp, items: [...generatedRfp.items, newItem] });
    setEditingItemIndex(generatedRfp.items.length);
    setEditedItem(newItem);
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value);
  };

  const totalEstimated = generatedRfp?.items.reduce((sum, item) => {
    return sum + (item.targetPrice || 0) * item.quantity;
  }, 0) || 0;

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate("/requests")} data-testid="button-back">
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-[#003467] flex items-center gap-2">
            <Sparkles className="h-6 w-6 text-[#3DDE59]" />
            Nova Requisição com IA
          </h1>
          <p className="text-gray-600">
            Descreva sua necessidade e a IA irá gerar uma requisição estruturada
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Descreva sua Necessidade</CardTitle>
            <CardDescription>
              Quanto mais detalhes você fornecer, melhor será o resultado
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Tipo de Requisição</Label>
              <Select value={type} onValueChange={(v) => setType(v as "rfp" | "rfq" | "rfi")} data-testid="select-type">
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="rfp">RFP - Solicitação de Proposta</SelectItem>
                  <SelectItem value="rfq">RFQ - Solicitação de Cotação</SelectItem>
                  <SelectItem value="rfi">RFI - Solicitação de Informação</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Descrição da Necessidade *</Label>
              <Textarea
                id="description"
                placeholder="Ex: Preciso de 10 notebooks para o departamento de TI, com processador i7, 16GB RAM e SSD 512GB. Também preciso de 10 mouses e 10 teclados sem fio."
                className="min-h-[200px]"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                data-testid="input-description"
              />
              <p className="text-xs text-gray-500">
                {description.length} caracteres (mínimo 10)
              </p>
            </div>

            <Button 
              onClick={handleGenerate} 
              disabled={isGenerating || description.length < 10}
              className="w-full bg-[#003467] hover:bg-[#002347]"
              data-testid="button-generate"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Gerando com IA...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4 mr-2" />
                  Gerar Requisição
                </>
              )}
            </Button>

            <div className="text-xs text-gray-500 bg-gray-50 p-3 rounded-lg">
              <p className="font-medium mb-1">Dicas para melhores resultados:</p>
              <ul className="list-disc list-inside space-y-1">
                <li>Especifique quantidades desejadas</li>
                <li>Mencione características técnicas importantes</li>
                <li>Indique se há preferência por marcas ou modelos</li>
                <li>Informe prazos se forem críticos</li>
              </ul>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-6">
          {generatedRfp ? (
            <>
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg flex items-center gap-2">
                      <FileText className="h-5 w-5" />
                      {generatedRfp.title}
                    </CardTitle>
                    <Badge variant="outline" className="uppercase">{type}</Badge>
                  </div>
                  <CardDescription>{generatedRfp.description}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="flex items-center gap-1">
                        <Calendar className="h-4 w-4" />
                        Prazo para Propostas
                      </Label>
                      <Input
                        type="date"
                        value={deadline}
                        onChange={(e) => setDeadline(e.target.value)}
                        data-testid="input-deadline"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="flex items-center gap-1">
                        <Calendar className="h-4 w-4" />
                        Data de Entrega Desejada
                      </Label>
                      <Input
                        type="date"
                        value={desiredDeliveryDate}
                        onChange={(e) => setDesiredDeliveryDate(e.target.value)}
                        data-testid="input-delivery-date"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label className="flex items-center gap-1">
                      <MapPin className="h-4 w-4" />
                      Local de Entrega
                    </Label>
                    <Input
                      placeholder="Ex: Av. Paulista, 1000 - São Paulo/SP"
                      value={deliveryLocation}
                      onChange={(e) => setDeliveryLocation(e.target.value)}
                      data-testid="input-delivery-location"
                    />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">
                      Itens da Requisição ({generatedRfp.items.length})
                    </CardTitle>
                    <Button size="sm" variant="outline" onClick={handleAddNewItem} data-testid="button-add-item">
                      <Plus className="h-4 w-4 mr-1" />
                      Adicionar Item
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {generatedRfp.items.map((item, index) => (
                    <div key={index} className="border rounded-lg p-4 space-y-3" data-testid={`item-card-${index}`}>
                      {editingItemIndex === index && editedItem ? (
                        <div className="space-y-3">
                          <div className="grid grid-cols-2 gap-3">
                            <div>
                              <Label>Nome</Label>
                              <Input
                                value={editedItem.name}
                                onChange={(e) => setEditedItem({ ...editedItem, name: e.target.value })}
                                data-testid={`input-item-name-${index}`}
                              />
                            </div>
                            <div>
                              <Label>Categoria</Label>
                              <Input
                                value={editedItem.category}
                                onChange={(e) => setEditedItem({ ...editedItem, category: e.target.value })}
                                data-testid={`input-item-category-${index}`}
                              />
                            </div>
                          </div>
                          <div>
                            <Label>Descrição</Label>
                            <Textarea
                              value={editedItem.description}
                              onChange={(e) => setEditedItem({ ...editedItem, description: e.target.value })}
                              data-testid={`input-item-description-${index}`}
                            />
                          </div>
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                            <div>
                              <Label>Quantidade</Label>
                              <Input
                                type="number"
                                min="1"
                                value={editedItem.quantity}
                                onChange={(e) => setEditedItem({ ...editedItem, quantity: parseInt(e.target.value) || 1 })}
                                data-testid={`input-item-quantity-${index}`}
                              />
                            </div>
                            <div>
                              <Label>Unidade</Label>
                              <Input
                                value={editedItem.unit}
                                onChange={(e) => setEditedItem({ ...editedItem, unit: e.target.value })}
                                data-testid={`input-item-unit-${index}`}
                              />
                            </div>
                            <div>
                              <Label>NCM</Label>
                              <Input
                                value={editedItem.ncmCode || ""}
                                onChange={(e) => setEditedItem({ ...editedItem, ncmCode: e.target.value })}
                                placeholder="0000.00.00"
                                data-testid={`input-item-ncm-${index}`}
                              />
                            </div>
                            <div>
                              <Label>Preço Ref. (R$)</Label>
                              <Input
                                type="number"
                                min="0"
                                step="0.01"
                                value={editedItem.targetPrice || ""}
                                onChange={(e) => setEditedItem({ ...editedItem, targetPrice: parseFloat(e.target.value) || undefined })}
                                data-testid={`input-item-price-${index}`}
                              />
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <Button size="sm" onClick={handleSaveEditedItem} data-testid={`button-save-item-${index}`}>
                              <Save className="h-4 w-4 mr-1" />
                              Salvar
                            </Button>
                            <Button size="sm" variant="ghost" onClick={() => { setEditingItemIndex(null); setEditedItem(null); }}>
                              Cancelar
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <>
                          <div className="flex items-start justify-between">
                            <div>
                              <div className="flex items-center gap-2">
                                <Package className="h-4 w-4 text-gray-400" />
                                <span className="font-medium">{item.name}</span>
                                <Badge variant="secondary" className="text-xs">{item.category}</Badge>
                              </div>
                              <p className="text-sm text-gray-600 mt-1">{item.description}</p>
                            </div>
                            <div className="flex gap-1">
                              <Button size="icon" variant="ghost" onClick={() => handleEditItem(index)} data-testid={`button-edit-item-${index}`}>
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button 
                                size="icon" 
                                variant="ghost" 
                                className="text-red-600 hover:text-red-700"
                                onClick={() => handleRemoveItem(index)}
                                data-testid={`button-remove-item-${index}`}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                          <div className="flex items-center gap-4 text-sm text-gray-600">
                            <span>Qtd: <strong>{item.quantity} {item.unit}</strong></span>
                            {item.ncmCode && <span>NCM: <strong>{item.ncmCode}</strong></span>}
                            {item.targetPrice && (
                              <span>
                                Ref: <strong>{formatCurrency(item.targetPrice)}</strong>
                                {item.quantity > 1 && (
                                  <span className="text-gray-400 ml-1">
                                    (Total: {formatCurrency(item.targetPrice * item.quantity)})
                                  </span>
                                )}
                              </span>
                            )}
                          </div>
                        </>
                      )}
                    </div>
                  ))}

                  <Separator />

                  <div className="flex items-center justify-between text-lg font-medium">
                    <span>Valor Total Estimado:</span>
                    <span className="text-[#003467]">{formatCurrency(totalEstimated)}</span>
                  </div>

                  <Button 
                    onClick={handleSave}
                    disabled={isSaving || generatedRfp.items.length === 0}
                    className="w-full bg-[#3DDE59] hover:bg-[#32c94d] text-white"
                    size="lg"
                    data-testid="button-save-rfp"
                  >
                    {isSaving ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Salvando...
                      </>
                    ) : (
                      <>
                        <Save className="h-4 w-4 mr-2" />
                        Salvar Requisição
                      </>
                    )}
                  </Button>
                </CardContent>
              </Card>
            </>
          ) : (
            <Card className="h-full flex items-center justify-center min-h-[400px]">
              <CardContent className="text-center">
                <Sparkles className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500 text-lg mb-2">
                  Sua requisição aparecerá aqui
                </p>
                <p className="text-gray-400 text-sm">
                  Descreva sua necessidade e clique em "Gerar Requisição"
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
