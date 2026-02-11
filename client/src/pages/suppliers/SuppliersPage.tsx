import { useState, useEffect } from "react";
import { 
  Card, 
  CardContent, 
  CardFooter
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
  Plus, 
  Search,
  MapPin,
  Star,
  MoreVertical,
  Building,
  Mail,
  Phone,
  CheckCircle2,
  ShieldAlert,
  ShieldCheck,
  FileText,
  Info,
  ClipboardList,
  FileCheck,
  Download,
  Calendar,
  AlertTriangle,
  Loader2
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { CNPJInput } from "@/components/ui/cnpj-input";
import { formatCNPJ, BRAZILIAN_STATES } from "@shared/fiscal";
import { companiesApi, questionnairesApi, type SupplierQuestionnaireAssignment } from "@/lib/api";
import { Link } from "wouter";

const FISCAL_REGIME_LABELS: Record<string, string> = {
  simples_nacional: "Simples Nacional",
  lucro_presumido: "Lucro Presumido",
  lucro_real: "Lucro Real",
};

const FISCAL_REGIME_ABBREV: Record<string, string> = {
  simples_nacional: "SN",
  lucro_presumido: "LP",
  lucro_real: "LR",
};

const FISCAL_REGIME_COLORS: Record<string, string> = {
  simples_nacional: "bg-blue-50 text-blue-700 border-blue-200",
  lucro_presumido: "bg-amber-50 text-amber-700 border-amber-200",
  lucro_real: "bg-purple-50 text-purple-700 border-purple-200",
};

type QualificationStatus = "nao_qualificado" | "pendente" | "em_avaliacao" | "qualificado" | "reprovado";

interface QualificationInfo {
  status: QualificationStatus;
  label: string;
  score?: number;
  badgeClass: string;
  assignmentId?: string;
}

function getQualificationInfo(assignments: SupplierQuestionnaireAssignment[]): QualificationInfo {
  if (!assignments || assignments.length === 0) {
    return { status: "nao_qualificado", label: "Não Qualificado", badgeClass: "bg-gray-100 text-gray-600 border-gray-200" };
  }

  // Check for final states first (approved/rejected)
  const approved = assignments.filter(a => a.status === "approved");
  const rejected = assignments.filter(a => a.status === "rejected");
  
  if (approved.length > 0) {
    const latestApproved = approved.sort((a, b) => 
      new Date(b.reviewedAt || 0).getTime() - new Date(a.reviewedAt || 0).getTime()
    )[0];
    const totalScore = parseFloat(latestApproved.totalScore || "0");
    const maxScore = latestApproved.maxPossibleScore || 100;
    const percentage = maxScore > 0 ? (totalScore / maxScore) * 100 : 0;
    return { 
      status: "qualificado", 
      label: "Qualificado", 
      score: Math.round(percentage),
      badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
      assignmentId: latestApproved.id
    };
  }
  
  if (rejected.length > 0) {
    const latestRejected = rejected.sort((a, b) => 
      new Date(b.reviewedAt || 0).getTime() - new Date(a.reviewedAt || 0).getTime()
    )[0];
    const totalScore = parseFloat(latestRejected.totalScore || "0");
    const maxScore = latestRejected.maxPossibleScore || 100;
    const percentage = maxScore > 0 ? (totalScore / maxScore) * 100 : 0;
    return { 
      status: "reprovado", 
      label: "Reprovado", 
      score: Math.round(percentage),
      badgeClass: "bg-red-50 text-red-700 border-red-200",
      assignmentId: latestRejected.id
    };
  }

  // Check for reviewed/under_review (scored but not finalized)
  const reviewed = assignments.filter(a => a.status === "reviewed" || a.status === "under_review");
  const submitted = assignments.filter(a => a.status === "submitted");
  const inProgress = assignments.filter(a => a.status === "in_progress" || a.status === "assigned" || a.status === "pending");

  if (reviewed.length > 0) {
    const latestReviewed = reviewed.sort((a, b) => 
      new Date(b.reviewedAt || 0).getTime() - new Date(a.reviewedAt || 0).getTime()
    )[0];
    
    const totalScore = parseFloat(latestReviewed.totalScore || "0");
    const maxScore = latestReviewed.maxPossibleScore || 100;
    const percentage = maxScore > 0 ? (totalScore / maxScore) * 100 : 0;
    
    if (percentage >= 70) {
      return { 
        status: "qualificado", 
        label: "Qualificado", 
        score: Math.round(percentage),
        badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
        assignmentId: latestReviewed.id
      };
    } else {
      return { 
        status: "reprovado", 
        label: "Reprovado", 
        score: Math.round(percentage),
        badgeClass: "bg-red-50 text-red-700 border-red-200",
        assignmentId: latestReviewed.id
      };
    }
  }

  if (submitted.length > 0) {
    return { 
      status: "em_avaliacao", 
      label: "Em Avaliação", 
      badgeClass: "bg-blue-50 text-blue-700 border-blue-200",
      assignmentId: submitted[0].id
    };
  }

  if (inProgress.length > 0) {
    return { 
      status: "pendente", 
      label: "Pendente", 
      badgeClass: "bg-amber-50 text-amber-700 border-amber-200",
      assignmentId: inProgress[0].id
    };
  }

  return { status: "nao_qualificado", label: "Não Qualificado", badgeClass: "bg-gray-100 text-gray-600 border-gray-200" };
}

export default function SuppliersPage() {
  const [suppliers, setSuppliers] = useState<any[]>([]);
  const [assignments, setAssignments] = useState<SupplierQuestionnaireAssignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [documentsDialogOpen, setDocumentsDialogOpen] = useState(false);
  const [selectedSupplierForDocs, setSelectedSupplierForDocs] = useState<any>(null);
  const [supplierDocuments, setSupplierDocuments] = useState<any[]>([]);
  const [loadingDocs, setLoadingDocs] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    cnpj: "",
    cnpjValid: false,
    inscricaoEstadual: "",
    stateCode: "",
    fiscalRegime: "simples_nacional",
    category: "",
    email: "",
    phone: "",
    location: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchSuppliersAndAssignments();
  }, []);

  async function fetchSuppliersAndAssignments() {
    try {
      setLoading(true);
      const [suppliersData, assignmentsData] = await Promise.all([
        companiesApi.list("", { type: "supplier" }),
        questionnairesApi.listAssignments().catch(() => [])
      ]);
      setSuppliers(suppliersData as any[]);
      setAssignments(assignmentsData);
    } catch (error) {
      console.error("Error fetching suppliers:", error);
    } finally {
      setLoading(false);
    }
  }

  function getSupplierAssignments(supplierId: string): SupplierQuestionnaireAssignment[] {
    return assignments.filter(a => a.companyId === supplierId);
  }

  const handleCreateSupplier = async () => {
    if (!formData.name || !formData.cnpj || !formData.cnpjValid) return;
    
    setIsSubmitting(true);
    try {
      await companiesApi.create({
        name: formData.name,
        type: "supplier",
        cnpj: formData.cnpj,
        inscricaoEstadual: formData.inscricaoEstadual || null,
        stateCode: formData.stateCode || null,
        fiscalRegime: formData.fiscalRegime,
        category: formData.category || null,
        email: formData.email || null,
        phone: formData.phone || null,
        location: formData.location || null,
      });
      setIsDialogOpen(false);
      setFormData({
        name: "",
        cnpj: "",
        cnpjValid: false,
        inscricaoEstadual: "",
        stateCode: "",
        fiscalRegime: "simples_nacional",
        category: "",
        email: "",
        phone: "",
        location: "",
      });
      fetchSuppliersAndAssignments();
    } catch (error) {
      console.error("Error creating supplier:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredSuppliers = suppliers.filter(s => 
    s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (s.category && s.category.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (s.cnpj && s.cnpj.includes(searchTerm))
  );

  async function openDocumentsDialog(supplier: any) {
    setSelectedSupplierForDocs(supplier);
    setDocumentsDialogOpen(true);
    setLoadingDocs(true);
    try {
      const response = await fetch(`/api/supplier-documents?companyId=${supplier.id}`, { credentials: "include" });
      if (response.ok) {
        const docs = await response.json();
        setSupplierDocuments(docs);
      }
    } catch (error) {
      console.error("Error fetching documents:", error);
    } finally {
      setLoadingDocs(false);
    }
  }

  async function handleDownloadDocument(doc: any) {
    try {
      const response = await fetch(`/api/supplier-documents/${doc.id}/download`, { credentials: "include" });
      if (!response.ok) throw new Error("Download failed");
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = doc.fileName;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error("Error downloading document:", error);
    }
  }

  function formatDate(date: string | null): string {
    if (!date) return "-";
    return new Date(date).toLocaleDateString("pt-BR", { day: "2-digit", month: "short", year: "numeric" });
  }

  function formatFileSize(bytes: number | null): string {
    if (!bytes) return "-";
    const kb = bytes / 1024;
    if (kb < 1024) return `${kb.toFixed(1)} KB`;
    return `${(kb / 1024).toFixed(2)} MB`;
  }

  function getDocTypeLabel(type: string): string {
    const labels: Record<string, string> = {
      certification: "Certificação",
      license: "Licença",
      financial: "Financeiro",
      technical: "Técnico",
      other: "Outro",
    };
    return labels[type] || type;
  }

  async function handleToggleVerified(supplierId: string, currentlyVerified: boolean) {
    try {
      const response = await fetch(`/api/companies/${supplierId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ verified: !currentlyVerified }),
      });
      if (!response.ok) throw new Error("Failed to update");
      fetchSuppliersAndAssignments();
    } catch (error) {
      console.error("Error toggling verified:", error);
    }
  }

  function isExpiringSoon(expiresAt: string | null): boolean {
    if (!expiresAt) return false;
    const daysLeft = Math.ceil((new Date(expiresAt).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
    return daysLeft > 0 && daysLeft <= 30;
  }

  return (
    <TooltipProvider>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-heading font-bold text-foreground" data-testid="text-suppliers-title">
              Fornecedores
            </h1>
            <p className="text-muted-foreground">
              Gerencie sua rede de fornecedores homologados.
            </p>
          </div>

          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <Button 
              className="bg-[#003467] hover:bg-[#002850]"
              onClick={() => setIsDialogOpen(true)}
              data-testid="button-add-supplier"
            >
              <Plus className="mr-2 h-4 w-4" />
              Novo Fornecedor
            </Button>
            
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Cadastrar Novo Fornecedor</DialogTitle>
                <DialogDescription>
                  Preencha os dados do fornecedor. Campos com * são obrigatórios.
                </DialogDescription>
              </DialogHeader>

              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Razão Social *</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                      placeholder="Nome da empresa"
                      data-testid="input-supplier-name"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="cnpj">CNPJ *</Label>
                    <CNPJInput
                      value={formData.cnpj}
                      onChange={(value, isValid) => setFormData(prev => ({ ...prev, cnpj: value, cnpjValid: isValid }))}
                      data-testid="input-supplier-cnpj"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="stateCode">UF</Label>
                    <Select 
                      value={formData.stateCode} 
                      onValueChange={(value) => setFormData(prev => ({ ...prev, stateCode: value }))}
                    >
                      <SelectTrigger data-testid="select-supplier-state">
                        <SelectValue placeholder="Selecione" />
                      </SelectTrigger>
                      <SelectContent>
                        {Object.entries(BRAZILIAN_STATES).map(([code, state]) => (
                          <SelectItem key={code} value={code}>
                            {code} - {state.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="inscricaoEstadual">Inscrição Estadual</Label>
                    <Input
                      id="inscricaoEstadual"
                      value={formData.inscricaoEstadual}
                      onChange={(e) => setFormData(prev => ({ ...prev, inscricaoEstadual: e.target.value }))}
                      placeholder="IE"
                      data-testid="input-supplier-ie"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="fiscalRegime">Regime Fiscal</Label>
                    <Select 
                      value={formData.fiscalRegime} 
                      onValueChange={(value) => setFormData(prev => ({ ...prev, fiscalRegime: value }))}
                    >
                      <SelectTrigger data-testid="select-supplier-regime">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="simples_nacional">Simples Nacional</SelectItem>
                        <SelectItem value="lucro_presumido">Lucro Presumido</SelectItem>
                        <SelectItem value="lucro_real">Lucro Real</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="category">Categoria</Label>
                    <Input
                      id="category"
                      value={formData.category}
                      onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
                      placeholder="Ex: Hardware TI, Mobiliário"
                      data-testid="input-supplier-category"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="location">Localização</Label>
                    <Input
                      id="location"
                      value={formData.location}
                      onChange={(e) => setFormData(prev => ({ ...prev, location: e.target.value }))}
                      placeholder="Cidade, Estado"
                      data-testid="input-supplier-location"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="email">E-mail</Label>
                    <Input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                      placeholder="contato@empresa.com.br"
                      data-testid="input-supplier-email"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">Telefone</Label>
                    <Input
                      id="phone"
                      value={formData.phone}
                      onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                      placeholder="(11) 99999-9999"
                      data-testid="input-supplier-phone"
                    />
                  </div>
                </div>
              </div>

              <DialogFooter>
                <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancelar
                </Button>
                <Button 
                  onClick={handleCreateSupplier}
                  disabled={!formData.name || !formData.cnpjValid || isSubmitting}
                  className="bg-[#003467] hover:bg-[#002850]"
                  data-testid="button-save-supplier"
                >
                  {isSubmitting ? "Salvando..." : "Salvar Fornecedor"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        <Card className="border-none shadow-sm bg-muted/30">
          <CardContent className="p-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input 
                className="pl-9 bg-background border-none shadow-sm" 
                placeholder="Buscar por nome, categoria ou CNPJ..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                data-testid="input-search-suppliers"
              />
            </div>
          </CardContent>
        </Card>

        {loading ? (
          <div className="text-center py-12 text-muted-foreground">
            Carregando fornecedores...
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredSuppliers.map((supplier) => (
              <Card 
                key={supplier.id} 
                className="border-none shadow-sm hover:shadow-md transition-shadow"
                data-testid={`card-supplier-${supplier.id}`}
              >
                <CardContent className="p-5">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-[#003467] flex items-center justify-center text-white font-bold">
                        {supplier.name.charAt(0)}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-bold text-lg">{supplier.name}</h3>
                          {supplier.verified && (
                            <CheckCircle2 className="h-4 w-4 text-[#3DDE59]" />
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground">{supplier.category || "Sem categoria"}</p>
                        {supplier.verified && (
                          <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200 gap-1" data-testid={`badge-verified-${supplier.id}`}>
                            <CheckCircle2 className="h-3 w-3" /> Verificado
                          </Badge>
                        )}
                      </div>
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8" data-testid={`dropdown-supplier-${supplier.id}`}>
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem>Ver Detalhes</DropdownMenuItem>
                        <DropdownMenuItem>Editar</DropdownMenuItem>
                        <DropdownMenuItem>Solicitar Cotação</DropdownMenuItem>
                        <Link href={`/admin/questionnaires?companyId=${supplier.id}`}>
                          <DropdownMenuItem data-testid={`menu-qualification-${supplier.id}`}>
                            <ClipboardList className="h-4 w-4 mr-2" />
                            Qualificação
                          </DropdownMenuItem>
                        </Link>
                        <DropdownMenuItem 
                          onClick={() => openDocumentsDialog(supplier)}
                          data-testid={`menu-documents-${supplier.id}`}
                        >
                          <FileCheck className="h-4 w-4 mr-2" />
                          Documentos
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          onClick={() => handleToggleVerified(supplier.id, supplier.verified)}
                          data-testid={`button-toggle-verified-${supplier.id}`}
                        >
                          {supplier.verified ? (
                            <>
                              <ShieldAlert className="h-4 w-4 mr-2" /> Remover Verificação
                            </>
                          ) : (
                            <>
                              <ShieldCheck className="h-4 w-4 mr-2" /> Verificar Fornecedor
                            </>
                          )}
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>

                  <div className="space-y-2 text-sm">
                    {supplier.cnpj && (
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <FileText className="h-4 w-4" />
                        <span className="font-mono">{formatCNPJ(supplier.cnpj)}</span>
                        {supplier.stateCode && (
                          <span className="text-xs">({supplier.stateCode})</span>
                        )}
                      </div>
                    )}

                    {supplier.location && (
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <MapPin className="h-4 w-4" />
                        <span>{supplier.location}</span>
                      </div>
                    )}

                    {supplier.email && (
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Mail className="h-4 w-4" />
                        <span>{supplier.email}</span>
                      </div>
                    )}

                    {supplier.phone && (
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Phone className="h-4 w-4" />
                        <span>{supplier.phone}</span>
                      </div>
                    )}
                  </div>
                </CardContent>

                <CardFooter className="p-4 pt-0 flex flex-col gap-3 border-t">
                  <div className="w-full flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {Number(supplier.rating) > 0 && (
                        <div className="flex items-center gap-1">
                          <Star className="h-4 w-4 text-amber-400 fill-amber-400" />
                          <span className="text-sm font-medium">{Number(supplier.rating).toFixed(1)}</span>
                        </div>
                      )}

                      {supplier.inscricaoEstadual && (
                        <Tooltip>
                          <TooltipTrigger>
                            <Badge variant="outline" className="text-xs">
                              IE: {supplier.inscricaoEstadual}
                            </Badge>
                          </TooltipTrigger>
                          <TooltipContent>Inscrição Estadual</TooltipContent>
                        </Tooltip>
                      )}
                    </div>

                    {supplier.fiscalRegime && (
                      <Tooltip>
                        <TooltipTrigger>
                          <Badge 
                            variant="outline" 
                            className={FISCAL_REGIME_COLORS[supplier.fiscalRegime] || ""}
                          >
                            {FISCAL_REGIME_ABBREV[supplier.fiscalRegime] || supplier.fiscalRegime}
                          </Badge>
                        </TooltipTrigger>
                        <TooltipContent>
                          {FISCAL_REGIME_LABELS[supplier.fiscalRegime] || supplier.fiscalRegime}
                        </TooltipContent>
                      </Tooltip>
                    )}
                  </div>
                  
                  {(() => {
                    const qualInfo = getQualificationInfo(getSupplierAssignments(supplier.id));
                    return (
                      <div className="w-full flex items-center justify-between">
                        <Tooltip>
                          <TooltipTrigger>
                            <Badge 
                              variant="outline" 
                              className={`${qualInfo.badgeClass} cursor-help`}
                              data-testid={`badge-qualification-${supplier.id}`}
                            >
                              <ClipboardList className="h-3 w-3 mr-1" />
                              {qualInfo.label}
                              {qualInfo.score !== undefined && ` (${qualInfo.score}%)`}
                            </Badge>
                          </TooltipTrigger>
                          <TooltipContent>
                            Status de qualificação do fornecedor
                          </TooltipContent>
                        </Tooltip>
                      </div>
                    );
                  })()}
                </CardFooter>
              </Card>
            ))}

            {filteredSuppliers.length === 0 && !loading && (
              <div className="col-span-full text-center py-12 text-muted-foreground">
                <Building className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>Nenhum fornecedor encontrado.</p>
                <Button 
                  variant="link" 
                  onClick={() => setIsDialogOpen(true)}
                  className="text-[#003467]"
                >
                  Cadastrar novo fornecedor
                </Button>
              </div>
            )}
          </div>
        )}

        {/* Documents Dialog */}
        <Dialog open={documentsDialogOpen} onOpenChange={setDocumentsDialogOpen}>
          <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <FileCheck className="h-5 w-5 text-[#003467]" />
                Documentos - {selectedSupplierForDocs?.name}
              </DialogTitle>
              <DialogDescription>
                Documentos de conformidade e certificações do fornecedor
              </DialogDescription>
            </DialogHeader>
            
            {loadingDocs ? (
              <div className="flex justify-center items-center py-8">
                <Loader2 className="h-8 w-8 animate-spin text-[#003467]" />
              </div>
            ) : supplierDocuments.length === 0 ? (
              <div className="text-center py-8">
                <FileText className="h-12 w-12 mx-auto text-gray-300 mb-4" />
                <p className="text-muted-foreground">Nenhum documento enviado</p>
                <p className="text-sm text-gray-400">O fornecedor ainda não enviou documentos</p>
              </div>
            ) : (
              <div className="space-y-3">
                {supplierDocuments.map((doc) => (
                  <div 
                    key={doc.id} 
                    className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50"
                    data-testid={`doc-item-${doc.id}`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-[#003467]/10 rounded-lg flex items-center justify-center">
                        <FileCheck className="h-5 w-5 text-[#003467]" />
                      </div>
                      <div>
                        <div className="font-medium">{doc.name}</div>
                        <div className="text-sm text-muted-foreground flex items-center gap-2">
                          <span>{getDocTypeLabel(doc.type)}</span>
                          <span className="text-gray-300">•</span>
                          <span>{formatFileSize(doc.fileSize)}</span>
                          {doc.expiresAt && (
                            <>
                              <span className="text-gray-300">•</span>
                              <span className={`flex items-center gap-1 ${isExpiringSoon(doc.expiresAt) ? "text-amber-600" : ""}`}>
                                <Calendar className="h-3 w-3" />
                                {formatDate(doc.expiresAt)}
                                {isExpiringSoon(doc.expiresAt) && (
                                  <AlertTriangle className="h-3 w-3" />
                                )}
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge className={
                        doc.status === "active" ? "bg-emerald-50 text-emerald-700 border-emerald-200" :
                        doc.status === "expired" ? "bg-red-50 text-red-700 border-red-200" :
                        "bg-gray-100 text-gray-700 border-gray-200"
                      }>
                        {doc.status === "active" ? "Ativo" : doc.status === "expired" ? "Expirado" : "Arquivado"}
                      </Badge>
                      <Button 
                        variant="ghost" 
                        size="icon"
                        onClick={() => handleDownloadDocument(doc)}
                        title="Baixar"
                        data-testid={`btn-download-doc-${doc.id}`}
                      >
                        <Download className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
            
            <DialogFooter>
              <Button variant="outline" onClick={() => setDocumentsDialogOpen(false)}>
                Fechar
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </TooltipProvider>
  );
}
