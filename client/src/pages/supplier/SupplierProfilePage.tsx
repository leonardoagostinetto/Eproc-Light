import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { Progress } from "@/components/ui/progress";
import { 
  Building2, 
  MapPin, 
  Globe, 
  Mail, 
  Phone,
  FileCheck,
  Upload,
  AlertTriangle,
  CheckCircle2,
  Download,
  ClipboardList,
  Calendar,
  ExternalLink,
  XCircle,
  Loader2,
  Save,
  FileText
} from "lucide-react";
import { Link } from "wouter";
import { questionnairesApi, type SupplierQuestionnaireAssignment } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

const STATUS_CONFIG: Record<string, { label: string; className: string }> = {
  pending: { label: "Pendente", className: "bg-gray-100 text-gray-700 border-gray-200" },
  assigned: { label: "Atribuído", className: "bg-gray-100 text-gray-700 border-gray-200" },
  in_progress: { label: "Em Andamento", className: "bg-amber-50 text-amber-700 border-amber-200" },
  submitted: { label: "Enviado", className: "bg-blue-50 text-blue-700 border-blue-200" },
  under_review: { label: "Em Revisão", className: "bg-blue-50 text-blue-700 border-blue-200" },
  reviewed: { label: "Avaliado", className: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  approved: { label: "Aprovado", className: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  rejected: { label: "Reprovado", className: "bg-red-50 text-red-700 border-red-200" },
};

function formatDate(date: string | undefined): string {
  if (!date) return "-";
  return new Date(date).toLocaleDateString("pt-BR", { day: "2-digit", month: "short", year: "numeric" });
}

function formatCNPJ(cnpj: string | undefined | null): string {
  if (!cnpj) return "-";
  const digits = cnpj.replace(/\D/g, "");
  if (digits.length !== 14) return cnpj;
  return `${digits.slice(0,2)}.${digits.slice(2,5)}.${digits.slice(5,8)}/${digits.slice(8,12)}-${digits.slice(12)}`;
}

export default function SupplierProfilePage() {
  const { toast } = useToast();
  const [assignments, setAssignments] = useState<SupplierQuestionnaireAssignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [company, setCompany] = useState<any>(null);
  const [loadingCompany, setLoadingCompany] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editForm, setEditForm] = useState({
    name: "",
    email: "",
    phone: "",
    location: "",
    category: "",
    stateCode: "",
    inscricaoEstadual: "",
  });

  useEffect(() => {
    fetchCompany();
    fetchAssignments();
  }, []);

  async function fetchCompany() {
    try {
      setLoadingCompany(true);
      const response = await fetch("/api/supplier/my-company", { credentials: "include" });
      if (response.ok) {
        const data = await response.json();
        setCompany(data);
        setEditForm({
          name: data.name || "",
          email: data.email || "",
          phone: data.phone || "",
          location: data.location || "",
          category: data.category || "",
          stateCode: data.stateCode || "",
          inscricaoEstadual: data.inscricaoEstadual || "",
        });
      }
    } catch (error) {
      console.error("Error fetching company:", error);
    } finally {
      setLoadingCompany(false);
    }
  }

  async function handleSave() {
    try {
      setSaving(true);
      const response = await fetch("/api/supplier/my-company", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(editForm),
      });
      if (response.ok) {
        const updated = await response.json();
        setCompany(updated);
        toast({ title: "Sucesso", description: "Perfil atualizado com sucesso" });
      } else {
        throw new Error("Failed to save");
      }
    } catch (error) {
      toast({ title: "Erro", description: "Falha ao salvar alterações", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  }

  async function fetchAssignments() {
    try {
      setLoading(true);
      const data = await questionnairesApi.listAssignments().catch(() => []);
      setAssignments(data);
    } catch (error) {
      console.error("Error fetching assignments:", error);
    } finally {
      setLoading(false);
    }
  }

  function getOverallQualificationStatus() {
    if (assignments.length === 0) {
      return { label: "Não Qualificado", progress: 0, className: "bg-gray-100" };
    }

    const approved = assignments.filter(a => a.status === "approved");
    const rejected = assignments.filter(a => a.status === "rejected");
    
    if (approved.length > 0) {
      const latestApproved = approved.sort((a, b) => 
        new Date(b.reviewedAt || 0).getTime() - new Date(a.reviewedAt || 0).getTime()
      )[0];
      const totalScore = parseFloat(latestApproved.totalScore || "0");
      const maxScore = latestApproved.maxPossibleScore || 100;
      const percentage = maxScore > 0 ? (totalScore / maxScore) * 100 : 0;
      return { label: "Qualificado", progress: percentage, className: "bg-emerald-500" };
    }
    
    if (rejected.length > 0) {
      const latestRejected = rejected.sort((a, b) => 
        new Date(b.reviewedAt || 0).getTime() - new Date(a.reviewedAt || 0).getTime()
      )[0];
      const totalScore = parseFloat(latestRejected.totalScore || "0");
      const maxScore = latestRejected.maxPossibleScore || 100;
      const percentage = maxScore > 0 ? (totalScore / maxScore) * 100 : 0;
      return { label: "Reprovado", progress: percentage, className: "bg-red-500" };
    }

    const reviewed = assignments.filter(a => a.status === "reviewed" || a.status === "under_review");
    if (reviewed.length > 0) {
      const latestReviewed = reviewed.sort((a, b) => 
        new Date(b.reviewedAt || 0).getTime() - new Date(a.reviewedAt || 0).getTime()
      )[0];
      
      const totalScore = parseFloat(latestReviewed.totalScore || "0");
      const maxScore = latestReviewed.maxPossibleScore || 100;
      const percentage = maxScore > 0 ? (totalScore / maxScore) * 100 : 0;
      
      if (percentage >= 70) {
        return { label: "Qualificado", progress: percentage, className: "bg-emerald-500" };
      } else {
        return { label: "Reprovado", progress: percentage, className: "bg-red-500" };
      }
    }

    const submitted = assignments.filter(a => a.status === "submitted");
    if (submitted.length > 0) {
      return { label: "Em Avaliação", progress: 50, className: "bg-blue-500" };
    }

    const inProgress = assignments.filter(a => a.status === "in_progress");
    if (inProgress.length > 0) {
      return { label: "Em Andamento", progress: 25, className: "bg-amber-500" };
    }

    return { label: "Pendente", progress: 10, className: "bg-gray-400" };
  }

  const overallStatus = getOverallQualificationStatus();

  if (loadingCompany) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-[#003467]" />
      </div>
    );
  }

  if (!company) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] text-muted-foreground">
        <Building2 className="h-12 w-12 mb-3 opacity-50" />
        <p>Nenhuma empresa fornecedora encontrada</p>
      </div>
    );
  }

  const initials = (company.name || "").slice(0, 2).toUpperCase();

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-heading font-bold text-[#003467]">Perfil da Empresa</h1>
          <p className="text-muted-foreground">Gerencie seus dados cadastrais, documentos e certificações.</p>
        </div>
        <div className="flex gap-3">
           <Button variant="outline">Pré-visualizar Perfil</Button>
           <Button 
             className="bg-[#3DDE59] text-[#003467] font-bold hover:bg-[#32c94d]"
             onClick={handleSave}
             disabled={saving}
             data-testid="button-save-profile"
           >
             {saving ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Save className="h-4 w-4 mr-2" />}
             Salvar Alterações
           </Button>
        </div>
      </div>

      <div className="flex items-center gap-6 p-6 bg-white rounded-lg shadow-sm border border-gray-100">
         <div className="h-24 w-24 rounded-lg bg-gray-100 flex items-center justify-center text-3xl font-bold text-[#003467] border-2 border-dashed border-gray-300">
            {initials}
         </div>
         <div className="flex-1">
            <h2 className="text-2xl font-bold text-[#003467]" data-testid="text-company-name">{company.name}</h2>
            <div className="flex items-center gap-2 mt-1">
               {company.verified ? (
                 <Badge className="bg-[#3DDE59] text-[#003467] hover:bg-[#3DDE59]">Verificado</Badge>
               ) : (
                 <Badge className="bg-amber-100 text-amber-700 hover:bg-amber-100">Pendente Verificação</Badge>
               )}
               <span className="text-sm text-muted-foreground">CNPJ: {formatCNPJ(company.cnpj)}</span>
            </div>
         </div>
         <div className="text-right text-sm">
            <div className="font-medium text-[#003467]">Data de Cadastro</div>
            <div className="text-muted-foreground">{formatDate(company.createdAt)}</div>
         </div>
      </div>

      <Tabs defaultValue="general" className="w-full">
        <TabsList className="w-full justify-start h-12 bg-white border-b rounded-none p-0 space-x-6">
          <TabsTrigger value="general" className="data-[state=active]:border-b-2 data-[state=active]:border-[#3DDE59] data-[state=active]:text-[#003467] rounded-none h-full bg-transparent px-2 font-medium">Dados Gerais</TabsTrigger>
          <TabsTrigger value="docs" className="data-[state=active]:border-b-2 data-[state=active]:border-[#3DDE59] data-[state=active]:text-[#003467] rounded-none h-full bg-transparent px-2 font-medium">Documentos & Certidões</TabsTrigger>
          <TabsTrigger value="finance" className="data-[state=active]:border-b-2 data-[state=active]:border-[#3DDE59] data-[state=active]:text-[#003467] rounded-none h-full bg-transparent px-2 font-medium">Dados Financeiros</TabsTrigger>
          <TabsTrigger value="qualification" className="data-[state=active]:border-b-2 data-[state=active]:border-[#3DDE59] data-[state=active]:text-[#003467] rounded-none h-full bg-transparent px-2 font-medium" data-testid="tab-qualification">Qualificação</TabsTrigger>
        </TabsList>
        
        <TabsContent value="general" className="pt-6 space-y-6">
           <Card className="border-none shadow-sm">
              <CardHeader>
                 <CardTitle>Informações de Contato</CardTitle>
              </CardHeader>
              <CardContent className="grid md:grid-cols-2 gap-6">
                 <div className="space-y-2">
                    <Label>Nome Fantasia</Label>
                    <div className="relative">
                       <Building2 className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                       <Input 
                         value={editForm.name} 
                         onChange={(e) => setEditForm(f => ({ ...f, name: e.target.value }))}
                         className="pl-9" 
                         data-testid="input-company-name"
                       />
                    </div>
                 </div>
                 <div className="space-y-2">
                    <Label>Categoria</Label>
                    <div className="relative">
                       <Globe className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                       <Input 
                         value={editForm.category} 
                         onChange={(e) => setEditForm(f => ({ ...f, category: e.target.value }))}
                         className="pl-9" 
                         data-testid="input-company-category"
                       />
                    </div>
                 </div>
                 <div className="space-y-2">
                    <Label>Email Comercial</Label>
                    <div className="relative">
                       <Mail className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                       <Input 
                         value={editForm.email} 
                         onChange={(e) => setEditForm(f => ({ ...f, email: e.target.value }))}
                         className="pl-9" 
                         data-testid="input-company-email"
                       />
                    </div>
                 </div>
                 <div className="space-y-2">
                    <Label>Telefone</Label>
                    <div className="relative">
                       <Phone className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                       <Input 
                         value={editForm.phone} 
                         onChange={(e) => setEditForm(f => ({ ...f, phone: e.target.value }))}
                         className="pl-9" 
                         data-testid="input-company-phone"
                       />
                    </div>
                 </div>
              </CardContent>
           </Card>

           <Card className="border-none shadow-sm">
              <CardHeader>
                 <CardTitle>Endereço Principal</CardTitle>
              </CardHeader>
              <CardContent className="grid md:grid-cols-2 gap-6">
                 <div className="space-y-2 md:col-span-2">
                    <Label>Localização</Label>
                    <div className="relative">
                       <MapPin className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                       <Input 
                         value={editForm.location} 
                         onChange={(e) => setEditForm(f => ({ ...f, location: e.target.value }))}
                         className="pl-9" 
                         data-testid="input-company-location"
                       />
                    </div>
                 </div>
                 <div className="space-y-2">
                    <Label>Estado (UF)</Label>
                    <Input 
                      value={editForm.stateCode} 
                      onChange={(e) => setEditForm(f => ({ ...f, stateCode: e.target.value }))}
                      data-testid="input-company-state"
                    />
                 </div>
                 <div className="space-y-2">
                    <Label>Inscrição Estadual</Label>
                    <Input 
                      value={editForm.inscricaoEstadual} 
                      onChange={(e) => setEditForm(f => ({ ...f, inscricaoEstadual: e.target.value }))}
                      data-testid="input-company-ie"
                    />
                 </div>
              </CardContent>
           </Card>
        </TabsContent>

        <TabsContent value="docs" className="pt-6">
           <Card className="border-none shadow-sm">
              <CardHeader>
                 <CardTitle>Documentos Regulatórios</CardTitle>
                 <CardDescription>Gerencie certidões, licenças e documentos de conformidade.</CardDescription>
              </CardHeader>
              <CardContent className="text-center py-8">
                 <FileCheck className="h-12 w-12 mx-auto mb-3 text-muted-foreground/50" />
                 <p className="text-muted-foreground mb-4">Acesse a página de documentos para gerenciar seus certificados e licenças.</p>
                 <Link href="/supplier/documents">
                   <Button className="bg-[#003467] hover:bg-[#002850]" data-testid="link-manage-docs">
                     <FileText className="h-4 w-4 mr-2" /> Gerenciar Documentos
                   </Button>
                 </Link>
              </CardContent>
           </Card>
        </TabsContent>

        <TabsContent value="finance" className="pt-6 space-y-6">
           <Card className="border-none shadow-sm">
              <CardHeader>
                 <CardTitle>Dados Financeiros</CardTitle>
                 <CardDescription>Informações fiscais e financeiras da empresa.</CardDescription>
              </CardHeader>
              <CardContent className="grid md:grid-cols-2 gap-6">
                 <div className="space-y-2">
                    <Label>CNPJ</Label>
                    <Input value={formatCNPJ(company.cnpj)} readOnly className="bg-muted" data-testid="text-company-cnpj" />
                 </div>
                 <div className="space-y-2">
                    <Label>Regime Fiscal</Label>
                    <Input value={company.fiscalRegime || "-"} readOnly className="bg-muted" data-testid="text-fiscal-regime" />
                 </div>
                 <div className="space-y-2">
                    <Label>Rating</Label>
                    <Input value={company.rating || "0"} readOnly className="bg-muted" data-testid="text-company-rating" />
                 </div>
                 <div className="space-y-2">
                    <Label>Status</Label>
                    <Input value={company.status || "-"} readOnly className="bg-muted" data-testid="text-company-status" />
                 </div>
              </CardContent>
           </Card>
        </TabsContent>

        <TabsContent value="qualification" className="pt-6 space-y-6" data-testid="tab-content-qualification">
          <Card className="border-none shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ClipboardList className="h-5 w-5" />
                Status de Qualificação
              </CardTitle>
              <CardDescription>Acompanhe seu progresso nos questionários de qualificação.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between p-4 border rounded-lg bg-muted/30">
                <div>
                  <div className="text-sm text-muted-foreground">Status Geral</div>
                  <div className="text-xl font-bold text-[#003467]">{overallStatus.label}</div>
                </div>
                <div className="w-48">
                  <div className="text-xs text-muted-foreground mb-1 text-right">{Math.round(overallStatus.progress)}%</div>
                  <Progress value={overallStatus.progress} className={overallStatus.className} />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-sm">
            <CardHeader>
              <CardTitle>Questionários Atribuídos</CardTitle>
              <CardDescription>Lista de questionários de qualificação pendentes e concluídos.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {loading ? (
                <div className="text-center py-8 text-muted-foreground">
                  Carregando questionários...
                </div>
              ) : assignments.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <ClipboardList className="h-12 w-12 mx-auto mb-3 opacity-50" />
                  <p>Nenhum questionário atribuído ainda.</p>
                  <p className="text-sm">Aguarde a atribuição de questionários pela organização compradora.</p>
                </div>
              ) : (
                assignments.map((assignment) => {
                  const statusConfig = STATUS_CONFIG[assignment.status] || STATUS_CONFIG.assigned;
                  const totalScore = parseFloat(assignment.totalScore || "0");
                  const maxScore = assignment.maxPossibleScore || 100;
                  const percentage = maxScore > 0 ? Math.round((totalScore / maxScore) * 100) : 0;
                  const isApproved = assignment.status === "reviewed" && percentage >= 70;
                  const isRejected = assignment.status === "reviewed" && percentage < 70;
                  
                  return (
                    <div 
                      key={assignment.id} 
                      className={`flex items-center justify-between p-4 border rounded-lg ${
                        isApproved ? "bg-emerald-50/50 border-emerald-100" :
                        isRejected ? "bg-red-50/50 border-red-100" :
                        "bg-white"
                      }`}
                      data-testid={`assignment-${assignment.id}`}
                    >
                      <div className="flex items-center gap-4 flex-1">
                        <div className={`p-2 rounded-full ${
                          isApproved ? "bg-emerald-100 text-emerald-600" :
                          isRejected ? "bg-red-100 text-red-600" :
                          assignment.status === "submitted" ? "bg-blue-100 text-blue-600" :
                          "bg-gray-100 text-gray-600"
                        }`}>
                          {isApproved ? <CheckCircle2 className="h-5 w-5" /> :
                           isRejected ? <XCircle className="h-5 w-5" /> :
                           <ClipboardList className="h-5 w-5" />}
                        </div>
                        <div className="flex-1">
                          <div className="font-bold text-[#003467]">
                            {assignment.template?.name || "Questionário"}
                          </div>
                          <div className="flex items-center gap-3 text-xs text-muted-foreground">
                            {assignment.template?.category && (
                              <span className="capitalize">{assignment.template.category}</span>
                            )}
                            {assignment.dueDate && (
                              <span className="flex items-center gap-1">
                                <Calendar className="h-3 w-3" />
                                Prazo: {formatDate(assignment.dueDate)}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-4">
                        <Badge 
                          variant="outline" 
                          className={statusConfig.className}
                          data-testid={`status-badge-${assignment.id}`}
                        >
                          {statusConfig.label}
                        </Badge>

                        {assignment.status === "reviewed" && (
                          <div className={`text-sm font-bold ${isApproved ? "text-emerald-600" : "text-red-600"}`}>
                            {percentage}%
                          </div>
                        )}

                        {assignment.status === "assigned" || assignment.status === "in_progress" ? (
                          <Link href={`/supplier/questionnaires/${assignment.id}`}>
                            <Button 
                              size="sm" 
                              className="bg-[#003467] hover:bg-[#002850]"
                              data-testid={`button-respond-${assignment.id}`}
                            >
                              Responder
                              <ExternalLink className="h-3 w-3 ml-2" />
                            </Button>
                          </Link>
                        ) : (
                          <Link href={`/supplier/questionnaires/${assignment.id}`}>
                            <Button 
                              size="sm" 
                              variant="outline"
                              data-testid={`button-view-${assignment.id}`}
                            >
                              Ver Respostas
                              <ExternalLink className="h-3 w-3 ml-2" />
                            </Button>
                          </Link>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
