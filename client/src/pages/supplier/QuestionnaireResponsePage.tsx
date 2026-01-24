import { useState, useEffect } from "react";
import { useRoute, useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useToast } from "@/hooks/use-toast";
import { questionnairesApi, type SupplierQuestionnaireAssignment, type QuestionnaireQuestion } from "@/lib/api";
import { ArrowLeft, Save, Send, FileText, AlertCircle, CheckCircle, Clock, Upload, Loader2, X, FileCheck } from "lucide-react";
import { Link } from "wouter";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

const QUESTION_TYPES: Record<string, string> = {
  text: "Texto Livre",
  multiple_choice: "Múltipla Escolha",
  yes_no: "Sim/Não",
  numeric: "Numérico",
  file: "Arquivo",
};

interface ResponseData {
  questionId: string;
  answerText?: string;
  answerNumber?: string;
  answerBoolean?: boolean;
  answerOptionIds?: string[];
  fileReference?: string;
}

export default function QuestionnaireResponsePage() {
  const [, params] = useRoute("/supplier/questionnaires/:assignmentId");
  const [, navigate] = useLocation();
  const assignmentId = params?.assignmentId;

  const [assignment, setAssignment] = useState<SupplierQuestionnaireAssignment | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [responses, setResponses] = useState<Record<string, ResponseData>>({});
  const [uploadingFiles, setUploadingFiles] = useState<Record<string, boolean>>({});
  const [uploadedFileNames, setUploadedFileNames] = useState<Record<string, string>>({});
  
  const { toast } = useToast();

  async function handleFileUpload(questionId: string, file: File, questionText: string) {
    if (!file || !assignment?.companyId) return;
    
    setUploadingFiles(prev => ({ ...prev, [questionId]: true }));
    
    try {
      const docName = `${questionText.substring(0, 50)} - ${file.name}`;
      
      const uploadUrlResponse = await fetch("/api/supplier-documents/request-upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          name: file.name,
          size: file.size,
          contentType: file.type,
          companyId: assignment.companyId,
          type: "other",
          displayName: docName,
        }),
      });
      
      if (!uploadUrlResponse.ok) throw new Error("Failed to get upload URL");
      const { uploadURL, objectPath } = await uploadUrlResponse.json();
      
      const uploadResponse = await fetch(uploadURL, {
        method: "PUT",
        headers: { "Content-Type": file.type },
        body: file,
      });
      
      if (!uploadResponse.ok) throw new Error("Failed to upload file");
      
      const metadataResponse = await fetch("/api/supplier-documents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          companyId: assignment.companyId,
          name: docName,
          type: "other",
          fileName: file.name,
          objectPath: objectPath,
          fileSize: file.size,
          mimeType: file.type,
        }),
      });
      
      if (!metadataResponse.ok) throw new Error("Failed to save document metadata");
      const savedDoc = await metadataResponse.json();
      
      updateResponse(questionId, { fileReference: `doc:${savedDoc.id}:${file.name}` });
      setUploadedFileNames(prev => ({ ...prev, [questionId]: file.name }));
      
      toast({
        title: "Arquivo enviado",
        description: `${file.name} foi salvo com sucesso`,
      });
    } catch (error) {
      console.error("File upload error:", error);
      toast({
        title: "Erro ao enviar arquivo",
        description: "Tente novamente mais tarde",
        variant: "destructive",
      });
    } finally {
      setUploadingFiles(prev => ({ ...prev, [questionId]: false }));
    }
  }

  function clearFileUpload(questionId: string) {
    updateResponse(questionId, { fileReference: undefined });
    setUploadedFileNames(prev => {
      const newState = { ...prev };
      delete newState[questionId];
      return newState;
    });
  }

  useEffect(() => {
    if (assignmentId) {
      loadAssignment(assignmentId);
    }
  }, [assignmentId]);

  async function loadAssignment(id: string) {
    try {
      setLoading(true);
      const data = await questionnairesApi.getAssignment(id);
      setAssignment(data);
      
      const initialResponses: Record<string, ResponseData> = {};
      if (data.responses) {
        data.responses.forEach((r) => {
          initialResponses[r.questionId] = {
            questionId: r.questionId,
            answerText: r.answerText || undefined,
            answerNumber: r.answerNumber || undefined,
            answerBoolean: r.answerBoolean ?? undefined,
            answerOptionIds: r.answerOptionIds as string[] || undefined,
            fileReference: r.fileReference || undefined,
          };
        });
      }
      setResponses(initialResponses);
    } catch (error) {
      toast({
        title: "Erro",
        description: "Falha ao carregar questionário",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }

  function updateResponse(questionId: string, data: Partial<ResponseData>) {
    setResponses(prev => ({
      ...prev,
      [questionId]: {
        ...prev[questionId],
        questionId,
        ...data,
      },
    }));
  }

  async function handleSaveDraft() {
    if (!assignment) return;
    
    try {
      setSaving(true);
      const responsesList = Object.values(responses).filter(r => 
        r.answerText || r.answerNumber || r.answerBoolean !== undefined || 
        (r.answerOptionIds && r.answerOptionIds.length > 0) || r.fileReference
      );
      
      await questionnairesApi.submitResponses(assignment.id, responsesList);
      
      toast({
        title: "Sucesso",
        description: "Rascunho salvo com sucesso",
      });
    } catch (error) {
      toast({
        title: "Erro",
        description: "Falha ao salvar rascunho",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleSubmit() {
    if (!assignment) return;
    
    const requiredQuestions = assignment.template?.questions?.filter(q => q.required) || [];
    const missingResponses = requiredQuestions.filter(q => {
      const resp = responses[q.id];
      if (!resp) return true;
      
      switch (q.type) {
        case "text":
          return !resp.answerText?.trim();
        case "numeric":
          return resp.answerNumber === undefined || resp.answerNumber === "";
        case "yes_no":
          return resp.answerBoolean === undefined;
        case "multiple_choice":
          return !resp.answerOptionIds || resp.answerOptionIds.length === 0;
        case "file":
          return !resp.fileReference?.trim();
        default:
          return true;
      }
    });

    if (missingResponses.length > 0) {
      toast({
        title: "Campos obrigatórios",
        description: `Por favor, responda todas as perguntas obrigatórias. Faltam ${missingResponses.length} resposta(s).`,
        variant: "destructive",
      });
      return;
    }

    try {
      setSubmitting(true);
      
      const responsesList = Object.values(responses).filter(r => 
        r.answerText || r.answerNumber || r.answerBoolean !== undefined || 
        (r.answerOptionIds && r.answerOptionIds.length > 0) || r.fileReference
      );
      
      await questionnairesApi.submitResponses(assignment.id, responsesList);
      await questionnairesApi.submitAssignment(assignment.id);
      
      toast({
        title: "Sucesso",
        description: "Questionário enviado com sucesso",
      });
      
      navigate("/supplier/questionnaires");
    } catch (error) {
      toast({
        title: "Erro",
        description: "Falha ao enviar questionário",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  }

  function renderQuestionInput(question: QuestionnaireQuestion) {
    const response = responses[question.id] || {};
    const isReadOnly = assignment?.status === "submitted" || assignment?.status === "reviewed";

    switch (question.type) {
      case "text":
        return (
          <Textarea
            value={response.answerText || ""}
            onChange={(e) => updateResponse(question.id, { answerText: e.target.value })}
            placeholder="Digite sua resposta..."
            className="min-h-[100px]"
            disabled={isReadOnly}
            data-testid={`response-text-${question.id}`}
          />
        );

      case "yes_no":
        return (
          <RadioGroup
            value={response.answerBoolean === true ? "yes" : response.answerBoolean === false ? "no" : ""}
            onValueChange={(v) => updateResponse(question.id, { answerBoolean: v === "yes" })}
            disabled={isReadOnly}
            className="flex gap-4"
            data-testid={`response-yesno-${question.id}`}
          >
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="yes" id={`${question.id}-yes`} />
              <Label htmlFor={`${question.id}-yes`}>Sim</Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="no" id={`${question.id}-no`} />
              <Label htmlFor={`${question.id}-no`}>Não</Label>
            </div>
          </RadioGroup>
        );

      case "multiple_choice":
        const options = (question.options as { value: string; label: string }[]) || [];
        return (
          <RadioGroup
            value={response.answerOptionIds?.[0] || ""}
            onValueChange={(v) => updateResponse(question.id, { answerOptionIds: [v] })}
            disabled={isReadOnly}
            className="space-y-2"
            data-testid={`response-choice-${question.id}`}
          >
            {options.map((opt) => (
              <div key={opt.value} className="flex items-center space-x-2">
                <RadioGroupItem value={opt.value} id={`${question.id}-${opt.value}`} />
                <Label htmlFor={`${question.id}-${opt.value}`}>{opt.label}</Label>
              </div>
            ))}
          </RadioGroup>
        );

      case "numeric":
        return (
          <Input
            type="number"
            value={response.answerNumber || ""}
            onChange={(e) => updateResponse(question.id, { answerNumber: e.target.value })}
            placeholder="Digite um número..."
            min={question.minValue}
            max={question.maxValue}
            disabled={isReadOnly}
            data-testid={`response-numeric-${question.id}`}
          />
        );

      case "file":
        const isUploading = uploadingFiles[question.id];
        const uploadedFileName = uploadedFileNames[question.id];
        const hasFileRef = response.fileReference?.startsWith("doc:");
        const existingFileName = hasFileRef && response.fileReference ? 
          response.fileReference.split(":")[2] || "Documento anexado" : null;
        
        return (
          <div className="space-y-3">
            {hasFileRef || uploadedFileName ? (
              <div className="flex items-center gap-3 p-3 bg-emerald-50 border border-emerald-200 rounded-lg">
                <FileCheck className="h-5 w-5 text-emerald-600" />
                <div className="flex-1">
                  <p className="font-medium text-emerald-800">
                    {uploadedFileName || existingFileName || "Documento anexado"}
                  </p>
                  <p className="text-xs text-emerald-600">Arquivo salvo com sucesso</p>
                </div>
                {!isReadOnly && (
                  <Button 
                    variant="ghost" 
                    size="icon"
                    onClick={() => clearFileUpload(question.id)}
                    className="h-8 w-8 text-emerald-700 hover:bg-emerald-100"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                )}
              </div>
            ) : (
              <div className="relative">
                <input
                  type="file"
                  id={`file-${question.id}`}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  disabled={isReadOnly || isUploading}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleFileUpload(question.id, file, question.text);
                  }}
                  data-testid={`response-file-${question.id}`}
                />
                <div className={`flex items-center justify-center gap-2 p-4 border-2 border-dashed rounded-lg transition-colors ${
                  isReadOnly ? "border-gray-200 bg-gray-50" : "border-[#003467]/30 hover:border-[#003467] hover:bg-[#003467]/5"
                }`}>
                  {isUploading ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin text-[#003467]" />
                      <span className="text-[#003467]">Enviando arquivo...</span>
                    </>
                  ) : (
                    <>
                      <Upload className="h-5 w-5 text-[#003467]" />
                      <span className="text-[#003467]">Clique para enviar arquivo</span>
                    </>
                  )}
                </div>
              </div>
            )}
            <p className="text-xs text-muted-foreground">
              Envie um arquivo para responder esta pergunta. Formatos aceitos: PDF, DOC, XLS, imagens.
            </p>
          </div>
        );

      default:
        return <p className="text-muted-foreground">Tipo de pergunta não suportado</p>;
    }
  }

  if (loading) {
    return (
      <div className="p-6 text-center">
        <p className="text-muted-foreground">Carregando...</p>
      </div>
    );
  }

  if (!assignment) {
    return (
      <div className="p-6">
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <AlertCircle className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">Questionário não encontrado</h3>
            <p className="text-muted-foreground mb-4">
              O questionário solicitado não foi encontrado ou você não tem permissão para acessá-lo.
            </p>
            <Link href="/supplier/questionnaires">
              <Button variant="outline">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Voltar para Questionários
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const isReadOnly = assignment.status === "submitted" || assignment.status === "reviewed";
  const questions = assignment.template?.questions || [];
  const sortedQuestions = [...questions].sort((a, b) => a.orderIndex - b.orderIndex);

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/supplier/questionnaires">
            <Button variant="ghost" data-testid="back-button">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Voltar
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-[#003467]" data-testid="questionnaire-title">
              {assignment.template?.name || "Questionário"}
            </h1>
            {assignment.template?.description && (
              <p className="text-muted-foreground">{assignment.template.description}</p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2">
          {assignment.status === "assigned" && (
            <Badge variant="secondary">
              <Clock className="h-3 w-3 mr-1" />
              Pendente
            </Badge>
          )}
          {assignment.status === "in_progress" && (
            <Badge variant="outline">
              <FileText className="h-3 w-3 mr-1" />
              Em Andamento
            </Badge>
          )}
          {assignment.status === "submitted" && (
            <Badge variant="default">
              <CheckCircle className="h-3 w-3 mr-1" />
              Enviado
            </Badge>
          )}
          {assignment.status === "reviewed" && (
            <Badge variant="default" className="bg-green-600">
              <CheckCircle className="h-3 w-3 mr-1" />
              Avaliado
            </Badge>
          )}
        </div>
      </div>

      {assignment.dueDate && (
        <Card className="bg-muted/50">
          <CardContent className="py-3">
            <div className="flex items-center gap-2 text-sm">
              <Clock className="h-4 w-4 text-muted-foreground" />
              <span className="text-muted-foreground">Prazo de entrega:</span>
              <span className="font-medium">
                {format(new Date(assignment.dueDate), "dd 'de' MMMM 'de' yyyy", { locale: ptBR })}
              </span>
            </div>
          </CardContent>
        </Card>
      )}

      {isReadOnly && (
        <Card className="border-amber-200 bg-amber-50">
          <CardContent className="py-3">
            <div className="flex items-center gap-2 text-sm text-amber-800">
              <AlertCircle className="h-4 w-4" />
              Este questionário já foi enviado e não pode ser editado.
            </div>
          </CardContent>
        </Card>
      )}

      <div className="space-y-6">
        {sortedQuestions.map((question, index) => (
          <Card key={question.id} data-testid={`question-card-${question.id}`}>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="space-y-1 flex-1">
                  <CardTitle className="text-base flex items-start gap-2">
                    <span className="text-muted-foreground font-mono text-sm">{index + 1}.</span>
                    <span>{question.text}</span>
                    {question.required && <span className="text-red-500">*</span>}
                  </CardTitle>
                  {question.description && (
                    <CardDescription>{question.description}</CardDescription>
                  )}
                </div>
                <div className="flex items-center gap-2 ml-4">
                  <Badge variant="outline" className="text-xs">
                    {QUESTION_TYPES[question.type]}
                  </Badge>
                  {question.weight > 1 && (
                    <Badge variant="secondary" className="text-xs">
                      Peso: {question.weight}
                    </Badge>
                  )}
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {renderQuestionInput(question)}
              {question.type === "numeric" && (question.minValue !== undefined || question.maxValue !== undefined) && (
                <p className="text-xs text-muted-foreground mt-2">
                  {question.minValue !== undefined && `Mínimo: ${question.minValue}`}
                  {question.minValue !== undefined && question.maxValue !== undefined && " | "}
                  {question.maxValue !== undefined && `Máximo: ${question.maxValue}`}
                </p>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {!isReadOnly && sortedQuestions.length > 0 && (
        <Card className="sticky bottom-4 bg-white/95 backdrop-blur shadow-lg">
          <CardContent className="py-4">
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">
                {Object.keys(responses).length} de {sortedQuestions.length} perguntas respondidas
              </p>
              <div className="flex gap-2">
                <Button 
                  variant="outline" 
                  onClick={handleSaveDraft} 
                  disabled={saving || submitting}
                  data-testid="save-draft-button"
                >
                  <Save className="h-4 w-4 mr-2" />
                  {saving ? "Salvando..." : "Salvar Rascunho"}
                </Button>
                <Button 
                  onClick={handleSubmit} 
                  disabled={saving || submitting}
                  className="bg-[#003467] hover:bg-[#002850]"
                  data-testid="submit-button"
                >
                  <Send className="h-4 w-4 mr-2" />
                  {submitting ? "Enviando..." : "Enviar Respostas"}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
