import { useState, useEffect } from "react";
import { useLocation, Link } from "wouter";
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle, 
  CardDescription,
  CardFooter,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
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
  Heart, 
  Plus, 
  Search, 
  Loader2, 
  ShoppingCart, 
  Users, 
  Eye, 
  Trash2, 
  Globe,
  Lock,
  User,
} from "lucide-react";
import { favoriteListsApi, FavoriteList } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

export default function FavoriteListsPage() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const [lists, setLists] = useState<FavoriteList[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [addingToCart, setAddingToCart] = useState<string | null>(null);
  const [deleteDialog, setDeleteDialog] = useState<{ open: boolean; list: FavoriteList | null }>({
    open: false,
    list: null,
  });
  const [newList, setNewList] = useState({
    name: "",
    description: "",
    isPublic: false,
  });

  useEffect(() => {
    fetchLists();
  }, []);

  async function fetchLists() {
    try {
      setLoading(true);
      const data = await favoriteListsApi.list();
      setLists(data);
    } catch (error: any) {
      console.error("Error fetching favorite lists:", error);
      toast({
        title: "Erro",
        description: "Não foi possível carregar as listas de favoritos.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }

  async function handleCreateList() {
    if (!newList.name.trim()) {
      toast({
        title: "Erro",
        description: "O nome da lista é obrigatório.",
        variant: "destructive",
      });
      return;
    }

    try {
      setCreating(true);
      const created = await favoriteListsApi.create(newList);
      setLists([created, ...lists]);
      setCreateDialogOpen(false);
      setNewList({ name: "", description: "", isPublic: false });
      toast({
        title: "Sucesso",
        description: "Lista de favoritos criada com sucesso.",
      });
      navigate(`/favorites/${created.id}`);
    } catch (error: any) {
      console.error("Error creating list:", error);
      toast({
        title: "Erro",
        description: error.message || "Não foi possível criar a lista.",
        variant: "destructive",
      });
    } finally {
      setCreating(false);
    }
  }

  async function handleAddAllToCart(list: FavoriteList) {
    try {
      setAddingToCart(list.id);
      const result = await favoriteListsApi.addToCart(list.id);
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
      setAddingToCart(null);
    }
  }

  async function handleDeleteList() {
    if (!deleteDialog.list) return;
    
    try {
      await favoriteListsApi.delete(deleteDialog.list.id);
      toast({
        title: "Sucesso",
        description: "Lista excluída com sucesso.",
      });
      setLists(lists.filter(l => l.id !== deleteDialog.list!.id));
    } catch (error: any) {
      console.error("Error deleting list:", error);
      toast({
        title: "Erro",
        description: error.message || "Não foi possível excluir a lista.",
        variant: "destructive",
      });
    } finally {
      setDeleteDialog({ open: false, list: null });
    }
  }

  const filteredLists = lists.filter(list =>
    list.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    list.description?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const ownedLists = filteredLists.filter(l => l.isOwner);
  const sharedLists = filteredLists.filter(l => !l.isOwner && !l.isPublic);
  const publicLists = filteredLists.filter(l => !l.isOwner && l.isPublic);

  function renderListCard(list: FavoriteList) {
    return (
      <Card 
        key={list.id} 
        className="hover:shadow-md transition-shadow group"
        data-testid={`card-favorite-list-${list.id}`}
      >
        <CardHeader className="pb-3">
          <div className="flex justify-between items-start">
            <div className="flex items-center gap-2">
              {list.isPublic ? (
                <Badge variant="secondary" className="gap-1">
                  <Globe className="h-3 w-3" />
                  Pública
                </Badge>
              ) : list.shares && list.shares.length > 0 ? (
                <Badge variant="outline" className="gap-1">
                  <Users className="h-3 w-3" />
                  Compartilhada
                </Badge>
              ) : (
                <Badge variant="outline" className="gap-1">
                  <Lock className="h-3 w-3" />
                  Privada
                </Badge>
              )}
              {!list.isOwner && (
                <Badge variant="secondary" className="gap-1">
                  <User className="h-3 w-3" />
                  {list.ownerName || "Outro usuário"}
                </Badge>
              )}
            </div>
            {list.isOwner && (
              <Button 
                variant="ghost" 
                size="icon" 
                className="h-8 w-8 text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity"
                onClick={() => setDeleteDialog({ open: true, list })}
                data-testid={`button-delete-list-${list.id}`}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            )}
          </div>
          <CardTitle className="mt-2 text-lg group-hover:text-primary transition-colors">
            {list.name}
          </CardTitle>
          {list.description && (
            <CardDescription className="line-clamp-2">
              {list.description}
            </CardDescription>
          )}
        </CardHeader>
        <CardContent className="pb-3">
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-1">
              <Heart className="h-3 w-3" /> 
              {list.itemCount} itens
            </div>
            {list.shares && list.shares.length > 0 && (
              <div className="flex items-center gap-1">
                <Users className="h-3 w-3" /> 
                {list.shares.length} compartilhamento(s)
              </div>
            )}
          </div>
        </CardContent>
        <CardFooter className="pt-3 border-t bg-muted/20 gap-2">
          <Link href={`/favorites/${list.id}`} className="flex-1">
            <Button 
              size="sm" 
              variant="outline" 
              className="w-full bg-background"
              data-testid={`button-view-list-${list.id}`}
            >
              <Eye className="h-4 w-4 mr-1" />
              Ver Detalhes
            </Button>
          </Link>
          <Button 
            size="sm"
            onClick={() => handleAddAllToCart(list)}
            disabled={addingToCart === list.id || list.itemCount === 0}
            data-testid={`button-add-to-cart-${list.id}`}
          >
            {addingToCart === list.id ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <>
                <ShoppingCart className="h-4 w-4 mr-1" />
                Ao Carrinho
              </>
            )}
          </Button>
        </CardFooter>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-heading font-bold text-foreground">Listas de Favoritos</h1>
          <p className="text-muted-foreground">Organize seus itens favoritos em listas para rápida reordenação.</p>
        </div>
        <Button onClick={() => setCreateDialogOpen(true)} data-testid="button-create-list">
          <Plus className="h-4 w-4 mr-2" />
          Nova Lista
        </Button>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Buscar listas..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10"
          data-testid="input-search-lists"
        />
      </div>

      {loading ? (
        <div className="flex items-center justify-center min-h-[300px]">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      ) : filteredLists.length === 0 ? (
        <Card className="p-12">
          <div className="text-center space-y-4">
            <Heart className="h-16 w-16 mx-auto text-muted-foreground/50" />
            <div>
              <h3 className="text-lg font-semibold">Nenhuma lista encontrada</h3>
              <p className="text-muted-foreground mt-1">
                {searchQuery
                  ? "Tente ajustar sua busca."
                  : "Crie sua primeira lista de favoritos para organizar seus itens."}
              </p>
            </div>
            {!searchQuery && (
              <Button 
                className="mt-4" 
                onClick={() => setCreateDialogOpen(true)}
                data-testid="button-create-first-list"
              >
                <Plus className="h-4 w-4 mr-2" />
                Criar Primeira Lista
              </Button>
            )}
          </div>
        </Card>
      ) : (
        <div className="space-y-8">
          {ownedLists.length > 0 && (
            <div>
              <h2 className="text-lg font-semibold mb-4">Minhas Listas</h2>
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {ownedLists.map(renderListCard)}
              </div>
            </div>
          )}

          {sharedLists.length > 0 && (
            <div>
              <h2 className="text-lg font-semibold mb-4">Compartilhadas Comigo</h2>
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {sharedLists.map(renderListCard)}
              </div>
            </div>
          )}

          {publicLists.length > 0 && (
            <div>
              <h2 className="text-lg font-semibold mb-4">Listas Públicas</h2>
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {publicLists.map(renderListCard)}
              </div>
            </div>
          )}
        </div>
      )}

      <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Nova Lista de Favoritos</DialogTitle>
            <DialogDescription>
              Crie uma nova lista para organizar seus itens favoritos.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="list-name">Nome da Lista *</Label>
              <Input
                id="list-name"
                placeholder="Ex: Material de Escritório Mensal"
                value={newList.name}
                onChange={(e) => setNewList({ ...newList, name: e.target.value })}
                data-testid="input-list-name"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="list-description">Descrição</Label>
              <Textarea
                id="list-description"
                placeholder="Descreva o propósito desta lista..."
                value={newList.description}
                onChange={(e) => setNewList({ ...newList, description: e.target.value })}
                data-testid="input-list-description"
              />
            </div>
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="list-public">Lista Pública</Label>
                <p className="text-xs text-muted-foreground">
                  Listas públicas podem ser vistas por todos na organização
                </p>
              </div>
              <Switch
                id="list-public"
                checked={newList.isPublic}
                onCheckedChange={(checked) => setNewList({ ...newList, isPublic: checked })}
                data-testid="switch-list-public"
              />
            </div>
          </div>
          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => setCreateDialogOpen(false)}
              data-testid="button-cancel-create"
            >
              Cancelar
            </Button>
            <Button 
              onClick={handleCreateList} 
              disabled={creating || !newList.name.trim()}
              data-testid="button-confirm-create"
            >
              {creating ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
              Criar Lista
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog 
        open={deleteDialog.open} 
        onOpenChange={(open) => setDeleteDialog({ open, list: open ? deleteDialog.list : null })}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir Lista</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir a lista "{deleteDialog.list?.name}"? 
              Todos os itens serão removidos. Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="button-cancel-delete">Cancelar</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleDeleteList}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              data-testid="button-confirm-delete"
            >
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
