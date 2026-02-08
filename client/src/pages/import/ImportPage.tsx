import { useState, useRef, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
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
  ArrowLeft,
  Package,
  Plus,
} from "lucide-react";
import { importApi, requestsApi, requestTemplatesApi, favoriteListsApi, ImportResult } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

export default function ImportPage() {
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [step, setStep] = useState<"upload" | "validate" | "done">("upload");
  const [file, setFile] = useState<File | null>(null);
  const [targetType, setTargetType] = useState<"request" | "template" | "favorite_list">("request");
  const [targetId, setTargetId] = useState<string>("");
  const [createNew, setCreateNew] = useState(true);
  const [targets, setTargets] = useState<Array<{ id: string; label: string }>>([]);
  const [loadingTargets, setLoadingTargets] = useState(false);
  const [validating, setValidating] = useState(false);
  const [importing, setImporting] = useState(false);
  const [validationResult, setValidationResult] = useState<ImportResult | null>(null);
  const [importedTotal, setImportedTotal] = useState(0);

  useEffect(() => {
    loadTargets(targetType);
  }, [targetType]);

  async function loadTargets(type: string) {
    setLoadingTargets(true);
    setTargetId("");
    try {
      if (type === "request") {
        const requests = (await requestsApi.list({ status: "draft" })) as any[];
        setTargets(requests.map((r: any) => ({ id: r.id, label: `${r.code} - ${r.title}` })));
      } else if (type === "template") {
        const templates = await requestTemplatesApi.list();
        setTargets(templates.map((t: any) => ({ id: String(t.id), label: t.name })));
      } else if (type === "favorite_list") {
        const lists = await favoriteListsApi.list();
        setTargets(lists.map((l: any) => ({ id: String(l.id), label: l.name })));
      }
    } catch (error) {
      setTargets([]);
    } finally {
      setLoadingTargets(false);
    }
  }

  function resetForm() {
    setStep("upload");
    setFile(null);
    setValidationResult(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  async function handleDownloadTemplate(format: "csv" | "excel") {
    try {
      const blob = format === "csv" 
        ? await importApi.downloadTemplate()
        : await importApi.downloadExcelTemplate();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = format === "csv" ? "template_importacao.csv" : "template_importacao.xlsx";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (error: any) {
      toast({
        title: "Erro",
        description: "Não foi possível baixar o template.",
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
      const result = await importApi.validateItems(file, { type: targetType, id: createNew ? undefined : targetId || undefined });
      setValidationResult(result);
      setStep("validate");
    } catch (error: any) {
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
      const result = await importApi.importItems(file, { type: targetType, id: createNew ? undefined : targetId || undefined });
      setImportedTotal(prev => prev + (result.importedCount || 0));
      toast({
        title: "Importação concluída",
        description: `${result.importedCount || 0} itens importados com sucesso.`,
      });
      setStep("done");
    } catch (error: any) {
      toast({
        title: "Erro na importação",
        description: error.message || "Não foi possível importar o arquivo.",
        variant: "destructive",
      });
    } finally {
      setImporting(false);
    }
  }

  const canImport = !createNew && !targetId ? false : true;

  return (
    <div className="max-w-4xl mx-auto space-y-6" data-testid="import-page">
      <div>
        <h1 className="text-2xl font-bold" data-testid="text-import-title">Importação em Massa</h1>
        <p className="text-muted-foreground mt-1">
          Importe múltiplos itens de uma vez usando arquivos CSV ou Excel (.xlsx)
        </p>
      </div>

      {importedTotal > 0 && (
        <Card className="border-green-200 bg-green-50">
          <CardContent className="flex items-center gap-3 py-4">
            <CheckCircle2 className="h-5 w-5 text-green-600" />
            <p className="text-sm text-green-800">
              <strong>{importedTotal}</strong> itens importados nesta sessão
            </p>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="cursor-pointer hover:border-primary/50 transition-colors" onClick={() => handleDownloadTemplate("csv")} data-testid="card-download-csv">
          <CardContent className="flex items-center gap-4 py-4">
            <FileText className="h-10 w-10 text-blue-600" />
            <div className="flex-1">
              <p className="font-medium">Template CSV</p>
              <p className="text-sm text-muted-foreground">Formato CSV separado por vírgulas</p>
            </div>
            <Download className="h-5 w-5 text-muted-foreground" />
          </CardContent>
        </Card>
        <Card className="cursor-pointer hover:border-primary/50 transition-colors" onClick={() => handleDownloadTemplate("excel")} data-testid="card-download-excel">
          <CardContent className="flex items-center gap-4 py-4">
            <FileSpreadsheet className="h-10 w-10 text-green-600" />
            <div className="flex-1">
              <p className="font-medium">Template Excel</p>
              <p className="text-sm text-muted-foreground">Formato .xlsx para Excel ou Google Sheets</p>
            </div>
            <Download className="h-5 w-5 text-muted-foreground" />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">
            {step === "upload" && "1. Selecione o destino e arquivo"}
            {step === "validate" && "2. Revise os dados"}
            {step === "done" && "Importação Concluída"}
          </CardTitle>
          <CardDescription>
            {step === "upload" && "Escolha onde os itens serão importados e o arquivo de origem"}
            {step === "validate" && "Verifique os dados antes de confirmar a importação"}
            {step === "done" && "Os itens foram importados com sucesso"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {step === "upload" && (
            <div className="space-y-6">
              <div className="space-y-2">
                <Label>Tipo de Destino</Label>
                <Select
                  value={targetType}
                  onValueChange={(value: "request" | "template" | "favorite_list") => {
                    setTargetType(value);
                    setCreateNew(true);
                  }}
                >
                  <SelectTrigger data-testid="select-import-target-type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="request">Requisição</SelectItem>
                    <SelectItem value="template">Modelo / Template</SelectItem>
                    <SelectItem value="favorite_list">Lista de Favoritos</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Destino</Label>
                <div className="flex gap-2">
                  <Button 
                    variant={createNew ? "default" : "outline"} 
                    size="sm"
                    onClick={() => setCreateNew(true)}
                    data-testid="button-create-new-target"
                  >
                    <Plus className="h-4 w-4 mr-1" />
                    Criar Novo
                  </Button>
                  <Button 
                    variant={!createNew ? "default" : "outline"} 
                    size="sm"
                    onClick={() => setCreateNew(false)}
                    disabled={targets.length === 0}
                    data-testid="button-existing-target"
                  >
                    Existente ({targets.length})
                  </Button>
                </div>
                {!createNew && (
                  <Select value={targetId} onValueChange={setTargetId}>
                    <SelectTrigger data-testid="select-import-target-id">
                      <SelectValue placeholder="Selecione o destino..." />
                    </SelectTrigger>
                    <SelectContent>
                      {loadingTargets ? (
                        <SelectItem value="loading" disabled>Carregando...</SelectItem>
                      ) : (
                        targets.map((t) => (
                          <SelectItem key={t.id} value={t.id}>{t.label}</SelectItem>
                        ))
                      )}
                    </SelectContent>
                  </Select>
                )}
                {createNew && (
                  <p className="text-sm text-muted-foreground">
                    {targetType === "request" && "Uma nova requisição em rascunho será criada com os itens importados."}
                    {targetType === "template" && "Um novo modelo será criado com os itens importados."}
                    {targetType === "favorite_list" && "Uma nova lista de favoritos será criada com os itens importados."}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label>Arquivo CSV ou Excel</Label>
                <div 
                  className="border-2 border-dashed rounded-lg p-8 text-center hover:border-primary/50 transition-colors cursor-pointer"
                  onClick={() => fileInputRef.current?.click()}
                  data-testid="dropzone-file-upload"
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".csv,.xlsx,.xls"
                    onChange={handleFileSelect}
                    className="hidden"
                    data-testid="input-import-file"
                  />
                  {file ? (
                    <div className="flex items-center justify-center gap-3">
                      {file.name.endsWith('.xlsx') || file.name.endsWith('.xls') ? (
                        <FileSpreadsheet className="h-8 w-8 text-green-600" />
                      ) : (
                        <FileText className="h-8 w-8 text-blue-600" />
                      )}
                      <div className="text-left">
                        <p className="font-medium" data-testid="text-selected-filename">{file.name}</p>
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

              <div className="flex justify-end">
                <Button 
                  onClick={handleValidate}
                  disabled={!file || validating || (!createNew && !targetId)}
                  data-testid="button-validate-import"
                >
                  {validating && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
                  Validar Arquivo
                </Button>
              </div>
            </div>
          )}

          {step === "validate" && validationResult && (
            <div className="space-y-4">
              <div className="flex items-center gap-4 p-4 border rounded-lg">
                <div className="flex-1 grid grid-cols-3 gap-4 text-center">
                  <div>
                    <p className="text-2xl font-bold" data-testid="text-total-lines">{validationResult.totalLines}</p>
                    <p className="text-sm text-muted-foreground">Total de Linhas</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-green-600" data-testid="text-valid-lines">{validationResult.validLines}</p>
                    <p className="text-sm text-muted-foreground">Válidas</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-destructive" data-testid="text-invalid-lines">{validationResult.invalidLines}</p>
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

              <ScrollArea className="h-[300px] border rounded-lg">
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
                      <TableRow key={result.line} data-testid={`row-import-validation-${result.line}`}>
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

              <div className="flex justify-between">
                <Button 
                  variant="outline" 
                  onClick={resetForm}
                  data-testid="button-back-to-upload"
                >
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Voltar
                </Button>
                <Button 
                  onClick={handleImport}
                  disabled={importing || validationResult.validLines === 0}
                  data-testid="button-confirm-import"
                >
                  {importing && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
                  Importar {validationResult.validLines} Itens
                </Button>
              </div>
            </div>
          )}

          {step === "done" && (
            <div className="text-center py-8 space-y-4">
              <CheckCircle2 className="h-16 w-16 text-green-600 mx-auto" />
              <div>
                <p className="text-lg font-medium">Importação Realizada!</p>
                <p className="text-muted-foreground mt-1">
                  Os itens foram adicionados com sucesso ao destino selecionado.
                </p>
              </div>
              <Button onClick={resetForm} data-testid="button-new-import">
                <Package className="h-4 w-4 mr-2" />
                Nova Importação
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Formato do Arquivo</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">
              O arquivo deve conter as seguintes colunas (a primeira linha deve ser o cabeçalho):
            </p>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Coluna</TableHead>
                  <TableHead>Obrigatório</TableHead>
                  <TableHead>Descrição</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow>
                  <TableCell className="font-mono text-sm">nome</TableCell>
                  <TableCell><Badge variant="destructive">Sim</Badge></TableCell>
                  <TableCell className="text-sm">Nome do item</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="font-mono text-sm">descricao</TableCell>
                  <TableCell><Badge variant="secondary">Não</Badge></TableCell>
                  <TableCell className="text-sm">Descrição detalhada</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="font-mono text-sm">categoria</TableCell>
                  <TableCell><Badge variant="secondary">Não</Badge></TableCell>
                  <TableCell className="text-sm">Categoria do item</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="font-mono text-sm">ncm_code</TableCell>
                  <TableCell><Badge variant="secondary">Não</Badge></TableCell>
                  <TableCell className="text-sm">Código NCM (formato: 9999.99.99)</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="font-mono text-sm">quantidade</TableCell>
                  <TableCell><Badge variant="secondary">Não</Badge></TableCell>
                  <TableCell className="text-sm">Quantidade (padrão: 1)</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="font-mono text-sm">unidade</TableCell>
                  <TableCell><Badge variant="secondary">Não</Badge></TableCell>
                  <TableCell className="text-sm">Unidade de medida (padrão: unidade)</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="font-mono text-sm">especificacoes</TableCell>
                  <TableCell><Badge variant="secondary">Não</Badge></TableCell>
                  <TableCell className="text-sm">Especificações técnicas</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
