import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Skeleton } from "@/components/ui/skeleton";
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Plus,
  Edit,
  Trash2,
  FileText,
  Video,
  BookOpen,
  Map,
  ThumbsUp,
  ThumbsDown,
  History,
  Search,
} from "lucide-react";

interface HelpTopic {
  id: string;
  organizationId: string | null;
  slug: string;
  title: string;
  content: string;
  type: string;
  category: string | null;
  roles: string[] | null;
  videoUrl: string | null;
  sortOrder: number;
  isActive: boolean;
  version: number;
  createdBy: string | null;
  updatedBy: string | null;
  createdAt: string;
  updatedAt: string;
}

interface HelpFeedback {
  id: string;
  topicId: string;
  userId: string;
  useful: boolean;
  comment: string | null;
  createdAt: string;
}

const TYPE_OPTIONS = [
  { value: "doc", label: "Documentação", icon: FileText },
  { value: "video", label: "Vídeo", icon: Video },
  { value: "glossary", label: "Glossário", icon: BookOpen },
  { value: "guide", label: "Guia", icon: Map },
];

const CATEGORY_OPTIONS = [
  "Introdução",
  "Requisições",
  "Propostas",
  "Fornecedores",
  "Dashboard",
  "Orçamento",
  "Catálogo",
  "Aprovações",
  "Configurações",
  "Termos",
  "Início Rápido",
];

const ROLE_OPTIONS = [
  { value: "admin", label: "Admin" },
  { value: "comprador", label: "Comprador" },
  { value: "fornecedor", label: "Fornecedor" },
  { value: "gestor", label: "Gestor" },
  { value: "aprovador", label: "Aprovador" },
];

function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .substring(0, 100);
}

export default function AdminHelpPage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [feedbackDialogOpen, setFeedbackDialogOpen] = useState(false);
  const [editingTopic, setEditingTopic] = useState<HelpTopic | null>(null);
  const [deletingTopic, setDeletingTopic] = useState<HelpTopic | null>(null);
  const [viewingFeedbackTopic, setViewingFeedbackTopic] = useState<HelpTopic | null>(null);

  const [form, setForm] = useState({
    title: "",
    slug: "",
    content: "",
    type: "doc",
    category: "",
    videoUrl: "",
    sortOrder: 0,
    isActive: true,
    roles: [] as string[],
  });

  const { data: topics, isLoading } = useQuery<HelpTopic[]>({
    queryKey: ["/api/help/topics"],
    staleTime: 1000 * 60 * 2,
  });

  const { data: feedbackData } = useQuery<HelpFeedback[]>({
    queryKey: ["/api/help/topics", viewingFeedbackTopic?.id, "feedback"],
    queryFn: async () => {
      if (!viewingFeedbackTopic) return [];
      const res = await apiRequest("GET", `/api/help/topics/${viewingFeedbackTopic.id}/feedback`);
      return res.json();
    },
    enabled: !!viewingFeedbackTopic,
  });

  const createMutation = useMutation({
    mutationFn: async (data: typeof form) => {
      const res = await apiRequest("POST", "/api/help/topics", {
        ...data,
        slug: data.slug || generateSlug(data.title),
        roles: data.roles.length > 0 ? data.roles : null,
        videoUrl: data.videoUrl || null,
        category: data.category || null,
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/help/topics"] });
      setDialogOpen(false);
      resetForm();
      toast({ title: "Tópico criado", description: "O tópico de ajuda foi criado com sucesso." });
    },
    onError: () => {
      toast({ title: "Erro", description: "Falha ao criar tópico.", variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: typeof form }) => {
      const res = await apiRequest("PUT", `/api/help/topics/${id}`, {
        ...data,
        slug: data.slug || generateSlug(data.title),
        roles: data.roles.length > 0 ? data.roles : null,
        videoUrl: data.videoUrl || null,
        category: data.category || null,
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/help/topics"] });
      setDialogOpen(false);
      setEditingTopic(null);
      resetForm();
      toast({ title: "Tópico atualizado", description: "Versão incrementada automaticamente." });
    },
    onError: () => {
      toast({ title: "Erro", description: "Falha ao atualizar tópico.", variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/help/topics/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/help/topics"] });
      setDeleteDialogOpen(false);
      setDeletingTopic(null);
      toast({ title: "Tópico excluído", description: "O tópico foi removido." });
    },
    onError: () => {
      toast({ title: "Erro", description: "Falha ao excluir tópico.", variant: "destructive" });
    },
  });

  const toggleActiveMutation = useMutation({
    mutationFn: async ({ id, isActive }: { id: string; isActive: boolean }) => {
      const res = await apiRequest("PUT", `/api/help/topics/${id}`, { isActive });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/help/topics"] });
    },
  });

  const resetForm = () => {
    setForm({
      title: "",
      slug: "",
      content: "",
      type: "doc",
      category: "",
      videoUrl: "",
      sortOrder: 0,
      isActive: true,
      roles: [],
    });
  };

  const handleCreate = () => {
    setEditingTopic(null);
    resetForm();
    setDialogOpen(true);
  };

  const handleEdit = (topic: HelpTopic) => {
    setEditingTopic(topic);
    setForm({
      title: topic.title,
      slug: topic.slug,
      content: topic.content,
      type: topic.type,
      category: topic.category || "",
      videoUrl: topic.videoUrl || "",
      sortOrder: topic.sortOrder,
      isActive: topic.isActive,
      roles: topic.roles || [],
    });
    setDialogOpen(true);
  };

  const handleDelete = (topic: HelpTopic) => {
    setDeletingTopic(topic);
    setDeleteDialogOpen(true);
  };

  const handleViewFeedback = (topic: HelpTopic) => {
    setViewingFeedbackTopic(topic);
    setFeedbackDialogOpen(true);
  };

  const handleSubmit = () => {
    if (!form.title.trim() || !form.content.trim()) {
      toast({ title: "Campos obrigatórios", description: "Título e conteúdo são obrigatórios.", variant: "destructive" });
      return;
    }
    if (editingTopic) {
      updateMutation.mutate({ id: editingTopic.id, data: form });
    } else {
      createMutation.mutate(form);
    }
  };

  const handleRoleToggle = (role: string) => {
    setForm((prev) => ({
      ...prev,
      roles: prev.roles.includes(role)
        ? prev.roles.filter((r) => r !== role)
        : [...prev.roles, role],
    }));
  };

  const filteredTopics = (topics || []).filter((t) => {
    const matchesSearch =
      !searchTerm ||
      t.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (t.category || "").toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = typeFilter === "all" || t.type === typeFilter;
    return matchesSearch && matchesType;
  });

  const getTypeIcon = (type: string) => {
    const found = TYPE_OPTIONS.find((t) => t.value === type);
    return found ? found.icon : FileText;
  };

  const getTypeLabel = (type: string) => {
    const found = TYPE_OPTIONS.find((t) => t.value === type);
    return found ? found.label : type;
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-heading font-bold text-[#003467]" data-testid="text-page-title">
            Gestão de Conteúdo de Ajuda
          </h1>
          <p className="text-muted-foreground mt-1">
            Crie e gerencie tópicos de ajuda, documentação, vídeos, glossário e guias (RF-117)
          </p>
        </div>
        <Button
          onClick={handleCreate}
          className="bg-[#003467] hover:bg-[#002850]"
          data-testid="button-create-topic"
        >
          <Plus className="h-4 w-4 mr-2" />
          Novo Tópico
        </Button>
      </div>

      <Card className="border-none shadow-sm">
        <CardContent className="p-4">
          <div className="flex gap-3 items-center">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar tópicos..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
                data-testid="input-search-topics"
              />
            </div>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-48" data-testid="select-type-filter">
                <SelectValue placeholder="Tipo" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos os tipos</SelectItem>
                {TYPE_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-4 gap-4">
        {TYPE_OPTIONS.map((type) => {
          const count = (topics || []).filter((t) => t.type === type.value).length;
          const TypeIcon = type.icon;
          return (
            <Card key={type.value} className="border-none shadow-sm" data-testid={`stat-card-${type.value}`}>
              <CardContent className="p-4 flex items-center gap-3">
                <div className="p-2 rounded-lg bg-[#003467]/10">
                  <TypeIcon className="h-5 w-5 text-[#003467]" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-[#003467]">{count}</p>
                  <p className="text-xs text-muted-foreground">{type.label}</p>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Card className="border-none shadow-sm">
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-6 space-y-3">
              {[...Array(5)].map((_, i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : filteredTopics.length === 0 ? (
            <div className="text-center py-16 text-muted-foreground" data-testid="empty-state">
              <FileText className="h-12 w-12 mx-auto mb-3 opacity-30" />
              <p className="font-medium">Nenhum tópico encontrado</p>
              <p className="text-sm mt-1">Crie seu primeiro tópico de ajuda</p>
            </div>
          ) : (
            <Table data-testid="topics-table">
              <TableHeader>
                <TableRow>
                  <TableHead>Tópico</TableHead>
                  <TableHead>Tipo</TableHead>
                  <TableHead>Categoria</TableHead>
                  <TableHead className="text-center">Versão</TableHead>
                  <TableHead className="text-center">Status</TableHead>
                  <TableHead>Atualizado</TableHead>
                  <TableHead className="text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredTopics.map((topic) => {
                  const TypeIcon = getTypeIcon(topic.type);
                  return (
                    <TableRow key={topic.id} data-testid={`topic-row-${topic.id}`}>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <TypeIcon className="h-4 w-4 text-muted-foreground shrink-0" />
                          <div>
                            <p className="font-medium text-sm truncate max-w-[300px]" data-testid={`text-topic-title-${topic.id}`}>{topic.title}</p>
                            <p className="text-xs text-muted-foreground">{topic.slug}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="text-xs" data-testid={`badge-type-${topic.id}`}>
                          {getTypeLabel(topic.type)}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <span className="text-sm" data-testid={`text-category-${topic.id}`}>{topic.category || "—"}</span>
                      </TableCell>
                      <TableCell className="text-center">
                        <Badge variant="secondary" className="text-xs" data-testid={`badge-version-${topic.id}`}>
                          <History className="h-3 w-3 mr-1" />
                          v{topic.version}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-center">
                        <Switch
                          checked={topic.isActive}
                          onCheckedChange={(checked) =>
                            toggleActiveMutation.mutate({ id: topic.id, isActive: checked })
                          }
                          data-testid={`switch-active-${topic.id}`}
                        />
                      </TableCell>
                      <TableCell>
                        <span className="text-xs text-muted-foreground">
                          {new Date(topic.updatedAt).toLocaleDateString("pt-BR")}
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleViewFeedback(topic)}
                            title="Ver feedback"
                            data-testid={`button-feedback-${topic.id}`}
                          >
                            <ThumbsUp className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleEdit(topic)}
                            title="Editar"
                            data-testid={`button-edit-${topic.id}`}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDelete(topic)}
                            className="text-destructive hover:text-destructive"
                            title="Excluir"
                            data-testid={`button-delete-${topic.id}`}
                          >
                            <Trash2 className="h-4 w-4" />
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

      <Dialog open={dialogOpen} onOpenChange={(open) => { setDialogOpen(open); if (!open) { setEditingTopic(null); resetForm(); } }}>
        <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto" data-testid="dialog-topic-form">
          <DialogHeader>
            <DialogTitle className="text-[#003467]" data-testid="text-dialog-title">
              {editingTopic ? `Editar Tópico (v${editingTopic.version})` : "Novo Tópico de Ajuda"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Título *</Label>
                <Input
                  value={form.title}
                  onChange={(e) => setForm((f) => ({ ...f, title: e.target.value, slug: generateSlug(e.target.value) }))}
                  placeholder="Título do tópico"
                  data-testid="input-title"
                />
              </div>
              <div className="space-y-2">
                <Label>Slug</Label>
                <Input
                  value={form.slug}
                  onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))}
                  placeholder="slug-automatico"
                  data-testid="input-slug"
                />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>Tipo *</Label>
                <Select value={form.type} onValueChange={(v) => setForm((f) => ({ ...f, type: v }))}>
                  <SelectTrigger data-testid="select-type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {TYPE_OPTIONS.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Categoria</Label>
                <Select value={form.category || "none"} onValueChange={(v) => setForm((f) => ({ ...f, category: v === "none" ? "" : v }))}>
                  <SelectTrigger data-testid="select-category">
                    <SelectValue placeholder="Selecione" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Nenhuma</SelectItem>
                    {CATEGORY_OPTIONS.map((cat) => (
                      <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Ordem</Label>
                <Input
                  type="number"
                  value={form.sortOrder}
                  onChange={(e) => setForm((f) => ({ ...f, sortOrder: parseInt(e.target.value) || 0 }))}
                  data-testid="input-sort-order"
                />
              </div>
            </div>
            {form.type === "video" && (
              <div className="space-y-2">
                <Label>URL do Vídeo</Label>
                <Input
                  value={form.videoUrl}
                  onChange={(e) => setForm((f) => ({ ...f, videoUrl: e.target.value }))}
                  placeholder="https://youtube.com/..."
                  data-testid="input-video-url"
                />
              </div>
            )}
            <div className="space-y-2">
              <Label>Conteúdo * (suporta Markdown)</Label>
              <Textarea
                value={form.content}
                onChange={(e) => setForm((f) => ({ ...f, content: e.target.value }))}
                placeholder="Escreva o conteúdo do tópico..."
                rows={10}
                className="font-mono text-sm"
                data-testid="textarea-content"
              />
            </div>
            <div className="space-y-2">
              <Label>Visível para perfis</Label>
              <div className="flex flex-wrap gap-2">
                {ROLE_OPTIONS.map((role) => (
                  <Badge
                    key={role.value}
                    variant={form.roles.includes(role.value) ? "default" : "outline"}
                    className={`cursor-pointer transition-colors ${form.roles.includes(role.value) ? "bg-[#003467]" : ""}`}
                    onClick={() => handleRoleToggle(role.value)}
                    data-testid={`badge-role-${role.value}`}
                  >
                    {role.label}
                  </Badge>
                ))}
                <span className="text-xs text-muted-foreground self-center ml-2">
                  {form.roles.length === 0 ? "Visível para todos" : `${form.roles.length} selecionado(s)`}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Switch
                checked={form.isActive}
                onCheckedChange={(checked) => setForm((f) => ({ ...f, isActive: checked }))}
                data-testid="switch-form-active"
              />
              <Label>Tópico ativo (visível no Centro de Ajuda)</Label>
            </div>
            {editingTopic && (
              <div className="bg-muted/50 rounded-lg p-3 text-sm text-muted-foreground" data-testid="version-info">
                <div className="flex items-center gap-2 mb-1">
                  <History className="h-4 w-4" />
                  <span className="font-medium">Informações de Versão</span>
                </div>
                <p>Versão atual: <strong>v{editingTopic.version}</strong></p>
                <p>Criado em: {new Date(editingTopic.createdAt).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" })}</p>
                <p>Última atualização: {new Date(editingTopic.updatedAt).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" })}</p>
                <p className="mt-1 text-xs italic">Ao salvar, a versão será incrementada automaticamente para v{editingTopic.version + 1}.</p>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)} data-testid="button-cancel">
              Cancelar
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={createMutation.isPending || updateMutation.isPending}
              className="bg-[#003467] hover:bg-[#002850]"
              data-testid="button-save"
            >
              {editingTopic ? "Salvar Alterações" : "Criar Tópico"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className="sm:max-w-md" data-testid="dialog-delete-confirm">
          <DialogHeader>
            <DialogTitle className="text-destructive">Excluir Tópico</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            Tem certeza que deseja excluir o tópico <strong>"{deletingTopic?.title}"</strong>? Esta ação não pode ser desfeita.
          </p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)} data-testid="button-cancel-delete">
              Cancelar
            </Button>
            <Button
              variant="destructive"
              onClick={() => deletingTopic && deleteMutation.mutate(deletingTopic.id)}
              disabled={deleteMutation.isPending}
              data-testid="button-confirm-delete"
            >
              Excluir
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={feedbackDialogOpen} onOpenChange={(open) => { setFeedbackDialogOpen(open); if (!open) setViewingFeedbackTopic(null); }}>
        <DialogContent className="sm:max-w-lg" data-testid="dialog-feedback">
          <DialogHeader>
            <DialogTitle className="text-[#003467]">
              Feedback: {viewingFeedbackTopic?.title}
            </DialogTitle>
          </DialogHeader>
          {feedbackData && feedbackData.length > 0 ? (
            <div className="space-y-3 max-h-[400px] overflow-y-auto">
              <div className="flex gap-4 mb-4">
                <div className="flex items-center gap-2 text-green-600">
                  <ThumbsUp className="h-4 w-4" />
                  <span className="font-bold" data-testid="text-useful-count">{feedbackData.filter((f) => f.useful).length}</span>
                  <span className="text-sm">útil</span>
                </div>
                <div className="flex items-center gap-2 text-red-500">
                  <ThumbsDown className="h-4 w-4" />
                  <span className="font-bold" data-testid="text-not-useful-count">{feedbackData.filter((f) => !f.useful).length}</span>
                  <span className="text-sm">não útil</span>
                </div>
              </div>
              {feedbackData.map((fb) => (
                <div key={fb.id} className="flex items-center gap-3 p-2 rounded border" data-testid={`feedback-item-${fb.id}`}>
                  {fb.useful ? (
                    <ThumbsUp className="h-4 w-4 text-green-600 shrink-0" />
                  ) : (
                    <ThumbsDown className="h-4 w-4 text-red-500 shrink-0" />
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-muted-foreground">
                      {new Date(fb.createdAt).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" })}
                    </p>
                    {fb.comment && <p className="text-sm mt-1">{fb.comment}</p>}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground" data-testid="no-feedback">
              <ThumbsUp className="h-8 w-8 mx-auto mb-2 opacity-30" />
              <p className="text-sm">Nenhum feedback recebido ainda</p>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
