import { useState, useRef } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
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
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  Upload, 
  Download, 
  FileText, 
  FileSpreadsheet,
  CheckCircle2, 
  XCircle, 
  Loader2,
  AlertTriangle,
} from "lucide-react";
import { importApi, ImportResult } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

interface ImportCSVDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  targetType?: "request" | "template" | "favorite_list";
  targetId?: string;
  onSuccess?: () => void;
}

export default function ImportCSVDialog({
  open,
  onOpenChange,
  targetType: initialTargetType,
  targetId,
  onSuccess,
}: ImportCSVDialogProps) {
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [step, setStep] = useState<"upload" | "validate" | "import">("upload");
  const [file, setFile] = useState<File | null>(null);
  const [targetType, setTargetType] = useState<"request" | "template" | "favorite_list">(
    initialTargetType || "request"
  );
  const [validating, setValidating] = useState(false);
  const [importing, setImporting] = useState(false);
  const [validationResult, setValidationResult] = useState<ImportResult | null>(null);

  function resetDialog() {
    setStep("upload");
    setFile(null);
    setValidationResult(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  function handleOpenChange(open: boolean) {
    if (!open) {
      resetDialog();
    }
    onOpenChange(open);
  }

  async function handleDownloadTemplate() {
    try {
      const blob = await importApi.downloadTemplate();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "template_importacao.csv";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (error: any) {
      console.error("Error downloading template:", error);
      toast({
        title: "Erro",
        description: "Não foi possível baixar o template.",
        variant: "destructive",
      });
    }
  }

  async function handleDownloadExcelTemplate() {
    try {
      const blob = await importApi.downloadExcelTemplate();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "template_importacao.xlsx";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (error: any) {
      console.error("Error downloading Excel template:", error);
      toast({
        title: "Erro",
        description: "Não foi possível baixar o template Excel.",
        variant: "destructive",
      });
    }
  }

  function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      const validExtensions = ['.csv', '.xlsx', '.xls'];
      const ext = '.' + selectedFile.name.split('.').pop()?.toLowerCase();
      if (!validExtensions.includes(ext)) {
        toast({
          title: "Arquivo inválido",
          description: "Por favor, selecione um arquivo CSV ou Excel (.xlsx, .xls).",
          variant: "destructive",
        });
        return;
      }
      setFile(selectedFile);
    }
  }

  async function handleValidate() {
    if (!file) return;

    try {
      setValidating(true);
      const result = await importApi.validateItems(file, { type: targetType, id: targetId });
      setValidationResult(result);
      setStep("validate");
    } catch (error: any) {
      console.error("Error validating file:", error);
      toast({
        title: "Erro na validação",
        description: error.message || "Não foi possível validar o arquivo.",
        variant: "destructive",
      });
    } finally {
      setValidating(false);
    }
  }

  async function handleImport() {
    if (!file) return;

    try {
      setImporting(true);
      const result = await importApi.importItems(file, { type: targetType, id: targetId });
      
      toast({
        title: "Importação concluída",
        description: `${result.importedCount} itens importados com sucesso.`,
      });
      
      handleOpenChange(false);
      onSuccess?.();
    } catch (error: any) {
      console.error("Error importing file:", error);
      toast({
        title: "Erro na importação",
        description: error.message || "Não foi possível importar o arquivo.",
        variant: "destructive",
      });
    } finally {
      setImporting(false);
    }
  }

  const targetTypeLabels: Record<string, string> = {
    request: "Nova Requisição",
    template: "Novo Modelo",
    favorite_list: "Lista de Favoritos",
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Importar Itens via CSV/Excel</DialogTitle>
          <DialogDescription>
            Importe múltiplos itens de uma vez usando um arquivo CSV ou Excel (.xlsx).
          </DialogDescription>
        </DialogHeader>

        {step === "upload" && (
          <div className="space-y-6">
            <div className="space-y-3">
              <div className="flex items-center justify-between p-4 border rounded-lg bg-muted/30">
                <div className="flex items-center gap-3">
                  <FileText className="h-8 w-8 text-muted-foreground" />
                  <div>
                    <p className="font-medium">Template CSV</p>
                    <p className="text-sm text-muted-foreground">
                      Formato CSV separado por vírgulas
                    </p>
                  </div>
                </div>
                <Button 
                  variant="outline" 
                  onClick={handleDownloadTemplate}
                  data-testid="button-download-template-csv"
                >
                  <Download className="h-4 w-4 mr-2" />
                  CSV
                </Button>
              </div>
              <div className="flex items-center justify-between p-4 border rounded-lg bg-muted/30">
                <div className="flex items-center gap-3">
                  <FileSpreadsheet className="h-8 w-8 text-muted-foreground" />
                  <div>
                    <p className="font-medium">Template Excel</p>
                    <p className="text-sm text-muted-foreground">
                      Formato Excel (.xlsx) para uso no Microsoft Excel ou Google Sheets
                    </p>
                  </div>
                </div>
                <Button 
                  variant="outline" 
                  onClick={handleDownloadExcelTemplate}
                  data-testid="button-download-template-excel"
                >
                  <Download className="h-4 w-4 mr-2" />
                  Excel
                </Button>
              </div>
            </div>

            {!initialTargetType && (
              <div className="space-y-2">
                <Label>Destino dos Itens</Label>
                <Select
                  value={targetType}
                  onValueChange={(value: "request" | "template" | "favorite_list") => setTargetType(value)}
                >
                  <SelectTrigger data-testid="select-target-type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="request">Nova Requisição</SelectItem>
                    <SelectItem value="template">Novo Modelo</SelectItem>
                    <SelectItem value="favorite_list">Lista de Favoritos</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}

            <div className="space-y-2">
              <Label>Arquivo CSV ou Excel</Label>
              <div 
                className="border-2 border-dashed rounded-lg p-8 text-center hover:border-primary/50 transition-colors cursor-pointer"
                onClick={() => fileInputRef.current?.click()}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".csv,.xlsx,.xls"
                  onChange={handleFileSelect}
                  className="hidden"
                  data-testid="input-file-upload"
                />
                {file ? (
                  <div className="flex items-center justify-center gap-3">
                    <FileText className="h-8 w-8 text-primary" />
                    <div className="text-left">
                      <p className="font-medium">{file.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {(file.size / 1024).toFixed(1)} KB
                      </p>
                    </div>
                  </div>
                ) : (
                  <div>
                    <Upload className="h-10 w-10 mx-auto text-muted-foreground mb-3" />
                    <p className="font-medium">Clique para selecionar</p>
                    <p className="text-sm text-muted-foreground mt-1">
                      Suporta arquivos CSV e Excel (.xlsx)
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {step === "validate" && validationResult && (
          <div className="space-y-4">
            <div className="flex items-center gap-4 p-4 border rounded-lg">
              <div className="flex-1 grid grid-cols-3 gap-4 text-center">
                <div>
                  <p className="text-2xl font-bold">{validationResult.totalLines}</p>
                  <p className="text-sm text-muted-foreground">Total de Linhas</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-green-600">{validationResult.validLines}</p>
                  <p className="text-sm text-muted-foreground">Válidas</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-destructive">{validationResult.invalidLines}</p>
                  <p className="text-sm text-muted-foreground">Inválidas</p>
                </div>
              </div>
            </div>

            {validationResult.invalidLines > 0 && (
              <div className="flex items-center gap-2 p-3 border rounded-lg bg-amber-50 border-amber-200">
                <AlertTriangle className="h-5 w-5 text-amber-600" />
                <p className="text-sm text-amber-800">
                  {validationResult.invalidLines} linhas contêm erros e não serão importadas.
                </p>
              </div>
            )}

            <div className="space-y-2">
              <Label>Resultados da Validação</Label>
              <ScrollArea className="h-[250px] border rounded-lg">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[80px]">Linha</TableHead>
                      <TableHead className="w-[80px]">Status</TableHead>
                      <TableHead>Dados / Erros</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {validationResult.validationResults.map((result) => (
                      <TableRow key={result.line} data-testid={`row-validation-${result.line}`}>
                        <TableCell className="font-mono">{result.line}</TableCell>
                        <TableCell>
                          {result.valid ? (
                            <Badge variant="secondary" className="gap-1 bg-green-100 text-green-800">
                              <CheckCircle2 className="h-3 w-3" />
                              OK
                            </Badge>
                          ) : (
                            <Badge variant="destructive" className="gap-1">
                              <XCircle className="h-3 w-3" />
                              Erro
                            </Badge>
                          )}
                        </TableCell>
                        <TableCell>
                          {result.valid ? (
                            <span className="text-sm text-muted-foreground">
                              {result.data?.name || "Item válido"}
                            </span>
                          ) : (
                            <ul className="text-sm text-destructive list-disc list-inside">
                              {result.errors?.map((error, idx) => (
                                <li key={idx}>{error}</li>
                              ))}
                            </ul>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </ScrollArea>
            </div>
          </div>
        )}

        <DialogFooter>
          {step === "upload" && (
            <>
              <Button 
                variant="outline" 
                onClick={() => handleOpenChange(false)}
                data-testid="button-cancel-import"
              >
                Cancelar
              </Button>
              <Button 
                onClick={handleValidate}
                disabled={!file || validating}
                data-testid="button-validate"
              >
                {validating ? (
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                ) : null}
                Validar Arquivo
              </Button>
            </>
          )}

          {step === "validate" && validationResult && (
            <>
              <Button 
                variant="outline" 
                onClick={() => setStep("upload")}
                data-testid="button-back"
              >
                Voltar
              </Button>
              <Button 
                onClick={handleImport}
                disabled={importing || validationResult.validLines === 0}
                data-testid="button-import"
              >
                {importing ? (
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                ) : null}
                Importar {validationResult.validLines} Itens
              </Button>
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
