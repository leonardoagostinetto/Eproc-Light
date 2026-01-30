import { useState, useEffect } from "react";
import { useRoute, Link } from "wouter";
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle, 
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { 
  ArrowLeft, 
  Plus, 
  Loader2, 
  ShoppingCart, 
  Users, 
  Trash2, 
  Edit2,
  Share2,
  Globe,
  Lock,
  Mail,
} from "lucide-react";
import { favoriteListsApi, FavoriteList, FavoriteListItem, FavoriteListShare } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import ImportCSVDialog from "@/components/ImportCSVDialog";

const units = ["Unidade", "Caixa", "Pacote", "Kg", "Litro", "Metro", "Par"];

export default function FavoriteListDetailPage() {
  const [, params] = useRoute("/favorites/:id");
  const listId = params?.id || "";
  const { toast } = useToast();
  
  const [list, setList] = useState<FavoriteList | null>(null);
  const [loading, setLoading] = useState(true);
  const [addingToCart, setAddingToCart] = useState(false);
  
  const [itemDialogOpen, setItemDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<FavoriteListItem | null>(null);
  const [savingItem, setSavingItem] = useState(false);
  const [newItem, setNewItem] = useState({
    name: "",
    description: "",
    category: "",
    ncmCode: "",
    quantity: 1,
    unit: "Unidade",
    targetPrice: "",
  });

  const [shareDialogOpen, setShareDialogOpen] = useState(false);
  const [shareEmail, setShareEmail] = useState("");
  const [sharePermission, setSharePermission] = useState<"view" | "edit">("view");
  const [sharing, setSharing] = useState(false);

  const [deleteItemDialog, setDeleteItemDialog] = useState<{ open: boolean; item: FavoriteListItem | null }>({
    open: false,
    item: null,
  });
  const [deleteShareDialog, setDeleteShareDialog] = useState<{ open: boolean; share: FavoriteListShare | null }>({
    open: false,
    share: null,
  });

  const [importDialogOpen, setImportDialogOpen] = useState(false);

  useEffect(() => {
    fetchList();
  }, [listId]);

  async function fetchList() {
    if (!listId) return;
    
    try {
      setLoading(true);
      const data = await favoriteListsApi.get(listId);
      setList(data);
    } catch (error: any) {
      console.error("Error fetching list:", error);
      toast({
        title: "Erro",
        description: "Não foi possível carregar a lista.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }

  function openAddItemDialog() {
    setEditingItem(null);
    setNewItem({
      name: "",
      description: "",
      category: "",
      ncmCode: "",
      quantity: 1,
      unit: "Unidade",
      targetPrice: "",
    });
    setItemDialogOpen(true);
  }

  function openEditItemDialog(item: FavoriteListItem) {
    setEditingItem(item);
    setNewItem({
      name: item.name,
      description: item.description || "",
      category: item.category || "",
      ncmCode: item.ncmCode || "",
      quantity: item.quantity,
      unit: item.unit,
      targetPrice: item.targetPrice || "",
    });
    setItemDialogOpen(true);
  }

  async function handleSaveItem() {
    if (!newItem.name.trim() || newItem.quantity < 1) {
      toast({
        title: "Erro",
        description: "Nome e quantidade são obrigatórios.",
        variant: "destructive",
      });
      return;
    }

    try {
      setSavingItem(true);
      
      if (editingItem) {
        const updated = await favoriteListsApi.updateItem(listId, editingItem.id, newItem);
        setList(prev => prev ? {
          ...prev,
          items: prev.items?.map(i => i.id === editingItem.id ? updated : i),
        } : null);
        toast({
          title: "Sucesso",
          description: "Item atualizado com sucesso.",
        });
      } else {
        const created = await favoriteListsApi.addItem(listId, newItem);
        setList(prev => prev ? {
          ...prev,
          items: [...(prev.items || []), created],
          itemCount: prev.itemCount + 1,
        } : null);
        toast({
          title: "Sucesso",
          description: "Item adicionado com sucesso.",
        });
      }
      
      setItemDialogOpen(false);
    } catch (error: any) {
      console.error("Error saving item:", error);
      toast({
        title: "Erro",
        description: error.message || "Não foi possível salvar o item.",
        variant: "destructive",
      });
    } finally {
      setSavingItem(false);
    }
  }

  async function handleDeleteItem() {
    if (!deleteItemDialog.item) return;
    
    try {
      await favoriteListsApi.deleteItem(listId, deleteItemDialog.item.id);
      setList(prev => prev ? {
        ...prev,
        items: prev.items?.filter(i => i.id !== deleteItemDialog.item!.id),
        itemCount: prev.itemCount - 1,
      } : null);
      toast({
        title: "Sucesso",
        description: "Item removido com sucesso.",
      });
    } catch (error: any) {
      console.error("Error deleting item:", error);
      toast({
        title: "Erro",
        description: error.message || "Não foi possível remover o item.",
        variant: "destructive",
      });
    } finally {
      setDeleteItemDialog({ open: false, item: null });
    }
  }

  async function handleShare() {
    if (!shareEmail.trim()) {
      toast({
        title: "Erro",
        description: "Digite o e-mail do usuário.",
        variant: "destructive",
      });
      return;
    }

    try {
      setSharing(true);
      const share = await favoriteListsApi.share(listId, {
        email: shareEmail,
        permission: sharePermission,
      });
      setList(prev => prev ? {
        ...prev,
        shares: [...(prev.shares || []), share],
      } : null);
      setShareDialogOpen(false);
      setShareEmail("");
      toast({
        title: "Sucesso",
        description: "Lista compartilhada com sucesso.",
      });
    } catch (error: any) {
      console.error("Error sharing list:", error);
      toast({
        title: "Erro",
        description: error.message || "Não foi possível compartilhar a lista.",
        variant: "destructive",
      });
    } finally {
      setSharing(false);
    }
  }

  async function handleRemoveShare() {
    if (!deleteShareDialog.share) return;
    
    try {
      await favoriteListsApi.removeShare(listId, deleteShareDialog.share.id);
      setList(prev => prev ? {
        ...prev,
        shares: prev.shares?.filter(s => s.id !== deleteShareDialog.share!.id),
      } : null);
      toast({
        title: "Sucesso",
        description: "Compartilhamento removido.",
      });
    } catch (error: any) {
      console.error("Error removing share:", error);
      toast({
        title: "Erro",
        description: error.message || "Não foi possível remover o compartilhamento.",
        variant: "destructive",
      });
    } finally {
      setDeleteShareDialog({ open: false, share: null });
    }
  }

  async function handleAddAllToCart() {
    try {
      setAddingToCart(true);
      const result = await favoriteListsApi.addToCart(listId);
      toast({
        title: "Sucesso",
        description: `${result.itemsAdded} itens adicionados ao carrinho.`,
      });
    } catch (error: any) {
      console.error("Error adding to cart:", error);
      toast({
        title: "Erro",
        description: error.message || "Não foi possível adicionar ao carrinho.",
        variant: "destructive",
      });
    } finally {
      setAddingToCart(false);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!list) {
    return (
      <div className="space-y-4">
        <Link href="/favorites">
          <Button variant="ghost" className="gap-2">
            <ArrowLeft className="h-4 w-4" />
            Voltar
          </Button>
        </Link>
        <Card className="p-8 text-center">
          <p className="text-muted-foreground">Lista não encontrada</p>
        </Card>
      </div>
    );
  }

  const canEdit = list.isOwner || list.permission === "edit";

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/favorites">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-heading font-bold">{list.name}</h1>
              {list.isPublic ? (
                <Badge variant="secondary" className="gap-1">
                  <Globe className="h-3 w-3" />
                  Pública
                </Badge>
              ) : (
                <Badge variant="outline" className="gap-1">
                  <Lock className="h-3 w-3" />
                  Privada
                </Badge>
              )}
            </div>
            {list.description && (
              <p className="text-sm text-muted-foreground mt-1">{list.description}</p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2">
          {list.isOwner && (
            <Button 
              variant="outline"
              onClick={() => setShareDialogOpen(true)}
              data-testid="button-share-list"
            >
              <Share2 className="h-4 w-4 mr-2" />
              Compartilhar
            </Button>
          )}
          <Button 
            onClick={handleAddAllToCart}
            disabled={addingToCart || (list.items?.length || 0) === 0}
            data-testid="button-add-all-to-cart"
          >
            {addingToCart ? (
              <Loader2 className="h-4 w-4 animate-spin mr-2" />
            ) : (
              <ShoppingCart className="h-4 w-4 mr-2" />
            )}
            Adicionar Tudo ao Carrinho
          </Button>
        </div>
      </div>

      {list.shares && list.shares.length > 0 && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Users className="h-4 w-4" />
              Compartilhamentos
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {list.shares.map(share => (
                <Badge 
                  key={share.id} 
                  variant="secondary" 
                  className="gap-2 py-1.5 pr-1"
                >
                  <Mail className="h-3 w-3" />
                  {share.userEmail || share.userName}
                  <span className="text-xs text-muted-foreground">
                    ({share.permission === "edit" ? "Editar" : "Visualizar"})
                  </span>
                  {list.isOwner && (
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-5 w-5 hover:bg-destructive/20 hover:text-destructive"
                      onClick={() => setDeleteShareDialog({ open: true, share })}
                      data-testid={`button-remove-share-${share.id}`}
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  )}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Itens da Lista</CardTitle>
              <CardDescription>
                {list.items?.length || 0} itens nesta lista
              </CardDescription>
            </div>
            {canEdit && (
              <div className="flex gap-2">
                <Button 
                  variant="outline"
                  onClick={() => setImportDialogOpen(true)}
                  data-testid="button-import-items"
                >
                  Importar CSV
                </Button>
                <Button 
                  onClick={openAddItemDialog}
                  data-testid="button-add-item"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Adicionar Item
                </Button>
              </div>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {!list.items || list.items.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground">
                Nenhum item na lista ainda.
                {canEdit && " Clique em 'Adicionar Item' para começar."}
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nome</TableHead>
                  <TableHead>Categoria</TableHead>
                  <TableHead className="text-center">Qtd</TableHead>
                  <TableHead>Unidade</TableHead>
                  <TableHead className="text-right">Preço Alvo</TableHead>
                  {canEdit && <TableHead className="w-[100px]">Ações</TableHead>}
                </TableRow>
              </TableHeader>
              <TableBody>
                {list.items.map(item => (
                  <TableRow key={item.id} data-testid={`row-item-${item.id}`}>
                    <TableCell>
                      <div>
                        <p className="font-medium">{item.name}</p>
                        {item.description && (
                          <p className="text-sm text-muted-foreground line-clamp-1">
                            {item.description}
                          </p>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>{item.category || "-"}</TableCell>
                    <TableCell className="text-center">{item.quantity}</TableCell>
                    <TableCell>{item.unit}</TableCell>
                    <TableCell className="text-right">
                      {item.targetPrice 
                        ? `R$ ${parseFloat(item.targetPrice).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}`
                        : "-"}
                    </TableCell>
                    {canEdit && (
                      <TableCell>
                        <div className="flex gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => openEditItemDialog(item)}
                            data-testid={`button-edit-item-${item.id}`}
                          >
                            <Edit2 className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 hover:text-destructive"
                            onClick={() => setDeleteItemDialog({ open: true, item })}
                            data-testid={`button-delete-item-${item.id}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    )}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog open={itemDialogOpen} onOpenChange={setItemDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {editingItem ? "Editar Item" : "Adicionar Item"}
            </DialogTitle>
            <DialogDescription>
              {editingItem 
                ? "Atualize as informações do item."
                : "Adicione um novo item à lista de favoritos."}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="item-name">Nome *</Label>
              <Input
                id="item-name"
                placeholder="Nome do produto/serviço"
                value={newItem.name}
                onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
                data-testid="input-item-name"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="item-description">Descrição</Label>
              <Textarea
                id="item-description"
                placeholder="Descrição detalhada..."
                value={newItem.description}
                onChange={(e) => setNewItem({ ...newItem, description: e.target.value })}
                data-testid="input-item-description"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="item-category">Categoria</Label>
                <Input
                  id="item-category"
                  placeholder="Ex: Hardware TI"
                  value={newItem.category}
                  onChange={(e) => setNewItem({ ...newItem, category: e.target.value })}
                  data-testid="input-item-category"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="item-ncm">Código NCM</Label>
                <Input
                  id="item-ncm"
                  placeholder="Ex: 8471.30.19"
                  value={newItem.ncmCode}
                  onChange={(e) => setNewItem({ ...newItem, ncmCode: e.target.value })}
                  data-testid="input-item-ncm"
                />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="item-quantity">Quantidade *</Label>
                <Input
                  id="item-quantity"
                  type="number"
                  min="1"
                  value={newItem.quantity}
                  onChange={(e) => setNewItem({ ...newItem, quantity: parseInt(e.target.value) || 1 })}
                  data-testid="input-item-quantity"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="item-unit">Unidade</Label>
                <Select
                  value={newItem.unit}
                  onValueChange={(value) => setNewItem({ ...newItem, unit: value })}
                >
                  <SelectTrigger id="item-unit" data-testid="select-item-unit">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {units.map(unit => (
                      <SelectItem key={unit} value={unit}>{unit}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="item-price">Preço Alvo (R$)</Label>
                <Input
                  id="item-price"
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="0,00"
                  value={newItem.targetPrice}
                  onChange={(e) => setNewItem({ ...newItem, targetPrice: e.target.value })}
                  data-testid="input-item-price"
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => setItemDialogOpen(false)}
              data-testid="button-cancel-item"
            >
              Cancelar
            </Button>
            <Button 
              onClick={handleSaveItem} 
              disabled={savingItem || !newItem.name.trim()}
              data-testid="button-save-item"
            >
              {savingItem ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
              {editingItem ? "Salvar Alterações" : "Adicionar Item"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={shareDialogOpen} onOpenChange={setShareDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Compartilhar Lista</DialogTitle>
            <DialogDescription>
              Compartilhe esta lista com outros usuários da organização.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="share-email">E-mail do Usuário</Label>
              <Input
                id="share-email"
                type="email"
                placeholder="usuario@empresa.com"
                value={shareEmail}
                onChange={(e) => setShareEmail(e.target.value)}
                data-testid="input-share-email"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="share-permission">Permissão</Label>
              <Select
                value={sharePermission}
                onValueChange={(value: "view" | "edit") => setSharePermission(value)}
              >
                <SelectTrigger id="share-permission" data-testid="select-share-permission">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="view">Visualizar</SelectItem>
                  <SelectItem value="edit">Editar</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                {sharePermission === "edit" 
                  ? "Usuário poderá adicionar, editar e remover itens da lista."
                  : "Usuário poderá apenas visualizar e adicionar itens ao carrinho."}
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => setShareDialogOpen(false)}
              data-testid="button-cancel-share"
            >
              Cancelar
            </Button>
            <Button 
              onClick={handleShare} 
              disabled={sharing || !shareEmail.trim()}
              data-testid="button-confirm-share"
            >
              {sharing ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
              Compartilhar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog 
        open={deleteItemDialog.open} 
        onOpenChange={(open) => setDeleteItemDialog({ open, item: open ? deleteItemDialog.item : null })}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remover Item</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja remover "{deleteItemDialog.item?.name}" da lista?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="button-cancel-delete-item">Cancelar</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleDeleteItem}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              data-testid="button-confirm-delete-item"
            >
              Remover
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog 
        open={deleteShareDialog.open} 
        onOpenChange={(open) => setDeleteShareDialog({ open, share: open ? deleteShareDialog.share : null })}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remover Compartilhamento</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja remover o acesso de {deleteShareDialog.share?.userEmail || deleteShareDialog.share?.userName}?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="button-cancel-delete-share">Cancelar</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleRemoveShare}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              data-testid="button-confirm-delete-share"
            >
              Remover
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <ImportCSVDialog
        open={importDialogOpen}
        onOpenChange={setImportDialogOpen}
        targetType="favorite_list"
        targetId={listId}
        onSuccess={() => {
          fetchList();
          setImportDialogOpen(false);
        }}
      />
    </div>
  );
}
