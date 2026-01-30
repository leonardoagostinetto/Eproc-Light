import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle, 
  CardDescription, 
  CardFooter 
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
import { Copy, FileText, Clock, Trash2, Plus, Search, Loader2, FileBox, Filter } from "lucide-react";
import { requestTemplatesApi, RequestTemplate } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";
import ImportCSVDialog from "@/components/ImportCSVDialog";

const categories = [
  { value: "all", label: "Todas as Categorias" },
  { value: "hardware", label: "Hardware TI" },
  { value: "software", label: "Software" },
  { value: "services", label: "Serviços" },
  { value: "consumables", label: "Consumíveis" },
  { value: "office", label: "Material de Escritório" },
  { value: "infrastructure", label: "Infraestrutura" },
];

export default function TemplatesPage() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const [templates, setTemplates] = useState<RequestTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [usingTemplate, setUsingTemplate] = useState<string | null>(null);
  const [deleteDialog, setDeleteDialog] = useState<{ open: boolean; template: RequestTemplate | null }>({
    open: false,
    template: null,
  });
  const [importDialogOpen, setImportDialogOpen] = useState(false);

  useEffect(() => {
    fetchTemplates();
  }, [categoryFilter]);

  async function fetchTemplates() {
    try {
      setLoading(true);
      const filters = categoryFilter !== "all" ? { category: categoryFilter } : undefined;
      const data = await requestTemplatesApi.list(filters);
      setTemplates(data);
    } catch (error: any) {
      console.error("Error fetching templates:", error);
      toast({
        title: "Erro",
        description: "Não foi possível carregar os modelos.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }

  async function handleUseTemplate(template: RequestTemplate) {
    try {
      setUsingTemplate(template.id);
      const result = await requestTemplatesApi.use(template.id);
      toast({
        title: "Sucesso",
        description: `Requisição ${result.request.code} criada a partir do modelo.`,
      });
      navigate(`/requests/${result.request.id}`);
    } catch (error: any) {
      console.error("Error using template:", error);
      toast({
        title: "Erro",
        description: error.message || "Não foi possível usar o modelo.",
        variant: "destructive",
      });
    } finally {
      setUsingTemplate(null);
    }
  }

  async function handleDeleteTemplate() {
    if (!deleteDialog.template) return;
    
    try {
      await requestTemplatesApi.delete(deleteDialog.template.id);
      toast({
        title: "Sucesso",
        description: "Modelo excluído com sucesso.",
      });
      setTemplates(templates.filter(t => t.id !== deleteDialog.template!.id));
    } catch (error: any) {
      console.error("Error deleting template:", error);
      toast({
        title: "Erro",
        description: error.message || "Não foi possível excluir o modelo.",
        variant: "destructive",
      });
    } finally {
      setDeleteDialog({ open: false, template: null });
    }
  }

  const filteredTemplates = templates.filter(template =>
    template.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    template.description?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getCategoryLabel = (category?: string) => {
    const cat = categories.find(c => c.value === category);
    return cat?.label || category || "Geral";
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-heading font-bold text-foreground">Modelos (Templates)</h1>
          <p className="text-muted-foreground">Requisições pré-configuradas para reordenação rápida.</p>
        </div>
        <div className="flex gap-2">
          <Button 
            variant="outline" 
            onClick={() => setImportDialogOpen(true)}
            data-testid="button-import-csv"
          >
            <FileBox className="h-4 w-4 mr-2" />
            Importar CSV
          </Button>
          <Button data-testid="button-create-template">
            <Plus className="h-4 w-4 mr-2" />
            Criar Novo Modelo
          </Button>
        </div>
      </div>

      <div className="flex gap-4 items-center">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar modelos..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
            data-testid="input-search-templates"
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-muted-foreground" />
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="w-[200px]" data-testid="select-category-filter">
              <SelectValue placeholder="Categoria" />
            </SelectTrigger>
            <SelectContent>
              {categories.map((cat) => (
                <SelectItem key={cat.value} value={cat.value}>
                  {cat.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center min-h-[300px]">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      ) : filteredTemplates.length === 0 ? (
        <Card className="p-12">
          <div className="text-center space-y-4">
            <FileText className="h-16 w-16 mx-auto text-muted-foreground/50" />
            <div>
              <h3 className="text-lg font-semibold">Nenhum modelo encontrado</h3>
              <p className="text-muted-foreground mt-1">
                {searchQuery || categoryFilter !== "all"
                  ? "Tente ajustar os filtros de busca."
                  : "Crie seu primeiro modelo a partir de uma requisição existente ou clique em 'Criar Novo Modelo'."}
              </p>
            </div>
            {!searchQuery && categoryFilter === "all" && (
              <Button className="mt-4" data-testid="button-create-first-template">
                <Plus className="h-4 w-4 mr-2" />
                Criar Primeiro Modelo
              </Button>
            )}
          </div>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredTemplates.map((template) => (
            <Card 
              key={template.id} 
              className="hover:shadow-md transition-shadow group"
              data-testid={`card-template-${template.id}`}
            >
              <CardHeader className="pb-3">
                <div className="flex justify-between items-start">
                  <Badge variant="secondary">{getCategoryLabel(template.category)}</Badge>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="h-8 w-8 text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity"
                    onClick={() => setDeleteDialog({ open: true, template })}
                    data-testid={`button-delete-template-${template.id}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
                <CardTitle className="mt-2 text-lg group-hover:text-primary transition-colors">
                  {template.name}
                </CardTitle>
                {template.description && (
                  <CardDescription className="line-clamp-2">
                    {template.description}
                  </CardDescription>
                )}
              </CardHeader>
              <CardContent className="pb-3">
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <FileText className="h-3 w-3" /> 
                    {template.items?.length || 0} itens
                  </div>
                  <div className="flex items-center gap-1">
                    <Copy className="h-3 w-3" /> 
                    {template.usageCount} usos
                  </div>
                </div>
              </CardContent>
              <CardFooter className="pt-3 border-t bg-muted/20">
                <div className="flex justify-between items-center w-full">
                  <span className="text-xs text-muted-foreground flex items-center gap-1">
                    <Clock className="h-3 w-3" /> 
                    {template.lastUsedAt 
                      ? formatDistanceToNow(new Date(template.lastUsedAt), { addSuffix: true, locale: ptBR })
                      : "Nunca usado"}
                  </span>
                  <Button 
                    size="sm" 
                    variant="outline" 
                    className="bg-background"
                    onClick={() => handleUseTemplate(template)}
                    disabled={usingTemplate === template.id}
                    data-testid={`button-use-template-${template.id}`}
                  >
                    {usingTemplate === template.id ? (
                      <Loader2 className="h-4 w-4 animate-spin mr-1" />
                    ) : null}
                    Usar Modelo
                  </Button>
                </div>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}

      <AlertDialog 
        open={deleteDialog.open} 
        onOpenChange={(open) => setDeleteDialog({ open, template: open ? deleteDialog.template : null })}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir Modelo</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir o modelo "{deleteDialog.template?.name}"? 
              Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="button-cancel-delete">Cancelar</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleDeleteTemplate}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              data-testid="button-confirm-delete"
            >
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <ImportCSVDialog
        open={importDialogOpen}
        onOpenChange={setImportDialogOpen}
        targetType="template"
        onSuccess={() => {
          fetchTemplates();
          setImportDialogOpen(false);
        }}
      />
    </div>
  );
}
