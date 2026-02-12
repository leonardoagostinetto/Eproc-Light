import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { 
  Upload, 
  FileText, 
  Download, 
  Trash2, 
  FileCheck, 
  AlertTriangle, 
  Clock, 
  Calendar,
  Eye,
  Loader2,
  RefreshCw,
  ShieldAlert
} from "lucide-react";

interface SupplierDocument {
  id: string;
  organizationId: string;
  companyId: string;
  type: string;
  name: string;
  fileName: string;
  objectPath: string;
  fileSize: number | null;
  mimeType: string | null;
  expiresAt: string | null;
  status: string;
  uploadedById: string;
  createdAt: string;
}

const DOCUMENT_TYPES = [
  { value: "certification", label: "Certificação", icon: FileCheck },
  { value: "license", label: "Licença", icon: FileText },
  { value: "financial", label: "Documento Financeiro", icon: FileText },
  { value: "technical", label: "Documento Técnico", icon: FileText },
  { value: "other", label: "Outro", icon: FileText },
];

const STATUS_CONFIG: Record<string, { label: string; className: string; icon: any }> = {
  active: { label: "Ativo", className: "bg-emerald-50 text-emerald-700 border-emerald-200", icon: FileCheck },
  expired: { label: "Expirado", className: "bg-red-50 text-red-700 border-red-200", icon: AlertTriangle },
  archived: { label: "Arquivado", className: "bg-gray-100 text-gray-700 border-gray-200", icon: Clock },
};

function formatDate(date: string | undefined | null): string {
  if (!date) return "-";
  return new Date(date).toLocaleDateString("pt-BR", { day: "2-digit", month: "short", year: "numeric" });
}

function formatFileSize(bytes: number | null | undefined): string {
  if (!bytes) return "-";
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

export default function SupplierDocumentsPage() {
  const [documents, setDocuments] = useState<SupplierDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [showUploadDialog, setShowUploadDialog] = useState(false);
  const [uploadForm, setUploadForm] = useState({
    type: "certification",
    name: "",
    expiresAt: "",
  });
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [renewingDocId, setRenewingDocId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  function getEffectiveStatus(doc: SupplierDocument): string {
    if (doc.status === "archived") return "archived";
    if (doc.expiresAt && new Date(doc.expiresAt) < new Date()) return "expired";
    return doc.status;
  }

  function handleRenew(doc: SupplierDocument) {
    setUploadForm({ type: doc.type, name: doc.name + " (Renovação)", expiresAt: "" });
    setRenewingDocId(doc.id);
    setSelectedFile(null);
    setShowUploadDialog(true);
  }

  useEffect(() => {
    fetchDocuments();
  }, []);

  async function fetchDocuments() {
    try {
      setLoading(true);
      const response = await fetch("/api/supplier-documents", { credentials: "include" });
      if (response.ok) {
        const data = await response.json();
        setDocuments(data);
      }
    } catch (error) {
      console.error("Error fetching documents:", error);
      toast({ title: "Erro", description: "Falha ao carregar documentos", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }

  async function handleUpload() {
    if (!selectedFile || !uploadForm.name) {
      toast({ title: "Erro", description: "Selecione um arquivo e preencha o nome", variant: "destructive" });
      return;
    }

    try {
      setUploading(true);

      // Step 1: Request upload URL
      const urlResponse = await fetch("/api/supplier-documents/request-upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          name: selectedFile.name,
          size: selectedFile.size,
          contentType: selectedFile.type,
          companyId: "", // Will be filled by the server for suppliers
          type: uploadForm.type,
          displayName: uploadForm.name,
          expiresAt: uploadForm.expiresAt || null,
        }),
      });

      if (!urlResponse.ok) {
        const err = await urlResponse.json();
        throw new Error(err.error || "Falha ao obter URL de upload");
      }

      const { uploadURL, objectPath, metadata } = await urlResponse.json();

      // Step 2: Upload file directly to storage
      const uploadResponse = await fetch(uploadURL, {
        method: "PUT",
        body: selectedFile,
        headers: {
          "Content-Type": selectedFile.type || "application/octet-stream",
        },
      });

      if (!uploadResponse.ok) {
        throw new Error("Falha ao fazer upload do arquivo");
      }

      // Step 3: Confirm upload and save metadata
      const confirmResponse = await fetch("/api/supplier-documents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          companyId: metadata.companyId || "", // Server fills this
          type: uploadForm.type,
          name: uploadForm.name,
          fileName: selectedFile.name,
          objectPath: objectPath,
          fileSize: selectedFile.size,
          mimeType: selectedFile.type,
          expiresAt: uploadForm.expiresAt ? new Date(uploadForm.expiresAt) : null,
          status: "active",
        }),
      });

      if (!confirmResponse.ok) {
        const err = await confirmResponse.json();
        throw new Error(err.error || "Falha ao salvar documento");
      }

      if (renewingDocId) {
        await fetch(`/api/supplier-documents/${renewingDocId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ status: "archived" }),
        });
        toast({ title: "Sucesso", description: "Documento renovado com sucesso" });
        setRenewingDocId(null);
      } else {
        toast({ title: "Sucesso", description: "Documento enviado com sucesso" });
      }
      setShowUploadDialog(false);
      setSelectedFile(null);
      setUploadForm({ type: "certification", name: "", expiresAt: "" });
      fetchDocuments();
    } catch (error: any) {
      console.error("Upload error:", error);
      toast({ title: "Erro", description: error.message || "Falha ao enviar documento", variant: "destructive" });
    } finally {
      setUploading(false);
    }
  }

  async function handleDownload(doc: SupplierDocument) {
    try {
      const response = await fetch(`/api/supplier-documents/${doc.id}/download`, { credentials: "include" });
      if (!response.ok) throw new Error("Falha ao baixar documento");
      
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
      console.error("Download error:", error);
      toast({ title: "Erro", description: "Falha ao baixar documento", variant: "destructive" });
    }
  }

  async function handleDelete(doc: SupplierDocument) {
    if (!confirm("Tem certeza que deseja excluir este documento?")) return;

    try {
      const response = await fetch(`/api/supplier-documents/${doc.id}`, {
        method: "DELETE",
        credentials: "include",
      });

      if (!response.ok) throw new Error("Falha ao excluir documento");

      toast({ title: "Sucesso", description: "Documento excluído" });
      fetchDocuments();
    } catch (error) {
      console.error("Delete error:", error);
      toast({ title: "Erro", description: "Falha ao excluir documento", variant: "destructive" });
    }
  }

  function getTypeLabel(type: string): string {
    return DOCUMENT_TYPES.find(t => t.value === type)?.label || type;
  }

  const isExpiringSoon = (expiresAt: string | null) => {
    if (!expiresAt) return false;
    const daysLeft = Math.ceil((new Date(expiresAt).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
    return daysLeft > 0 && daysLeft <= 30;
  };

  return (
    <div className="container mx-auto px-4 py-6 max-w-6xl">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-[#003467]">Meus Documentos</h1>
          <p className="text-gray-600">Gerencie certidões, licenças e documentos de conformidade</p>
        </div>
        <Dialog open={showUploadDialog} onOpenChange={(open) => { setShowUploadDialog(open); if (!open) setRenewingDocId(null); }}>
          <DialogTrigger asChild>
            <Button data-testid="btn-upload-document" className="bg-[#003467] hover:bg-[#002347]">
              <Upload className="h-4 w-4 mr-2" />
              Enviar Documento
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Enviar Novo Documento</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Tipo de Documento</Label>
                <Select 
                  value={uploadForm.type} 
                  onValueChange={(value) => setUploadForm({ ...uploadForm, type: value })}
                >
                  <SelectTrigger data-testid="select-document-type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {DOCUMENT_TYPES.map(type => (
                      <SelectItem key={type.value} value={type.value}>{type.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Nome do Documento</Label>
                <Input
                  data-testid="input-document-name"
                  placeholder="Ex: Certidão Negativa de Débitos"
                  value={uploadForm.name}
                  onChange={(e) => setUploadForm({ ...uploadForm, name: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Data de Validade (opcional)</Label>
                <Input
                  data-testid="input-document-expiry"
                  type="date"
                  value={uploadForm.expiresAt}
                  onChange={(e) => setUploadForm({ ...uploadForm, expiresAt: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Arquivo</Label>
                <div 
                  className="border-2 border-dashed rounded-lg p-6 text-center cursor-pointer hover:bg-gray-50 transition-colors"
                  onClick={() => fileInputRef.current?.click()}
                  data-testid="dropzone-upload"
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    className="hidden"
                    onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                    accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                  />
                  {selectedFile ? (
                    <div className="flex items-center justify-center gap-2">
                      <FileText className="h-5 w-5 text-[#003467]" />
                      <span className="text-sm font-medium">{selectedFile.name}</span>
                      <span className="text-xs text-gray-500">({formatFileSize(selectedFile.size)})</span>
                    </div>
                  ) : (
                    <div>
                      <Upload className="h-8 w-8 mx-auto text-gray-400 mb-2" />
                      <p className="text-sm text-gray-600">Clique ou arraste um arquivo</p>
                      <p className="text-xs text-gray-400">PDF, DOC, DOCX, JPG, PNG</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowUploadDialog(false)}>Cancelar</Button>
              <Button 
                data-testid="btn-confirm-upload"
                onClick={handleUpload} 
                disabled={uploading || !selectedFile || !uploadForm.name}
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
                    Enviar
                  </>
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {!loading && documents.length > 0 && (() => {
        const expiredCount = documents.filter(d => getEffectiveStatus(d) === "expired").length;
        const expiringSoonCount = documents.filter(d => getEffectiveStatus(d) !== "expired" && getEffectiveStatus(d) !== "archived" && isExpiringSoon(d.expiresAt)).length;
        if (expiredCount === 0 && expiringSoonCount === 0) return null;
        return (
          <div className="space-y-2 mb-6" data-testid="alerts-banner">
            {expiredCount > 0 && (
              <div className="flex items-center gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3">
                <ShieldAlert className="h-5 w-5 text-[#ef4444] flex-shrink-0" />
                <span className="text-sm font-medium text-red-800">
                  {expiredCount} documento(s) expirado(s) — ação necessária para evitar bloqueio
                </span>
              </div>
            )}
            {expiringSoonCount > 0 && (
              <div className="flex items-center gap-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3">
                <AlertTriangle className="h-5 w-5 text-[#f59e0b] flex-shrink-0" />
                <span className="text-sm font-medium text-amber-800">
                  {expiringSoonCount} documento(s) vencendo nos próximos 30 dias
                </span>
              </div>
            )}
          </div>
        );
      })()}

      {loading ? (
        <div className="flex justify-center items-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-[#003467]" />
        </div>
      ) : documents.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <FileText className="h-12 w-12 mx-auto text-gray-300 mb-4" />
            <h3 className="text-lg font-medium text-gray-700">Nenhum documento enviado</h3>
            <p className="text-gray-500 mb-4">Envie seus documentos de conformidade e certificações</p>
            <Button 
              onClick={() => setShowUploadDialog(true)}
              className="bg-[#003467] hover:bg-[#002347]"
            >
              <Upload className="h-4 w-4 mr-2" />
              Enviar Primeiro Documento
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Documentos Enviados</CardTitle>
            <CardDescription>{documents.length} documento(s) no total</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Documento</TableHead>
                  <TableHead>Tipo</TableHead>
                  <TableHead>Validade</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Enviado em</TableHead>
                  <TableHead className="text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {documents.map((doc) => {
                  const effectiveStatus = getEffectiveStatus(doc);
                  const statusConfig = STATUS_CONFIG[effectiveStatus] || STATUS_CONFIG.active;
                  const expiringSoon = isExpiringSoon(doc.expiresAt);
                  const isExpired = effectiveStatus === "expired";
                  return (
                    <TableRow key={doc.id} data-testid={`doc-row-${doc.id}`}>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <FileText className="h-4 w-4 text-[#003467]" />
                          <div>
                            <div className="font-medium">{doc.name}</div>
                            <div className="text-xs text-gray-500">{doc.fileName}</div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>{getTypeLabel(doc.type)}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          {doc.expiresAt ? (
                            <>
                              <Calendar className="h-3 w-3 text-gray-400" />
                              <span className={expiringSoon ? "text-amber-600 font-medium" : isExpired ? "text-red-600 font-medium" : ""}>
                                {formatDate(doc.expiresAt)}
                              </span>
                              {expiringSoon && (
                                <AlertTriangle className="h-3 w-3 text-amber-500" />
                              )}
                            </>
                          ) : (
                            <span className="text-gray-400">-</span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col gap-1">
                          <Badge className={statusConfig.className}>{statusConfig.label}</Badge>
                          {isExpired && (
                            <div>
                              <Badge data-testid={`badge-blocked-${doc.id}`} className="bg-red-100 text-[#ef4444] border-red-300 text-xs">
                                <ShieldAlert className="h-3 w-3 mr-1" />
                                Bloqueado
                              </Badge>
                              <p className="text-xs text-red-600 mt-1">Documento expirado. Renove para manter conformidade.</p>
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>{formatDate(doc.createdAt)}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-1">
                          <Button 
                            variant="ghost" 
                            size="icon"
                            onClick={() => handleRenew(doc)}
                            title="Renovar"
                            className="text-[#003467] hover:text-[#002347]"
                            data-testid={`btn-renew-${doc.id}`}
                          >
                            <RefreshCw className="h-4 w-4" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="icon"
                            onClick={() => handleDownload(doc)}
                            title="Baixar"
                            data-testid={`btn-download-${doc.id}`}
                          >
                            <Download className="h-4 w-4" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="icon"
                            onClick={() => handleDelete(doc)}
                            title="Excluir"
                            className="text-red-600 hover:text-red-700"
                            data-testid={`btn-delete-${doc.id}`}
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
          </CardContent>
        </Card>
      )}
    </div>
  );
}
