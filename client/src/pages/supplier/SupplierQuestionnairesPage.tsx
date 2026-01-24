import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { questionnairesApi, type SupplierQuestionnaireAssignment } from "@/lib/api";
import { ClipboardList, Clock, CheckCircle, AlertCircle, FileText, ChevronRight } from "lucide-react";
import { Link } from "wouter";
import { format, differenceInDays, isPast } from "date-fns";
import { ptBR } from "date-fns/locale";

const STATUS_CONFIG: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "outline"; icon: typeof CheckCircle }> = {
  pending: { label: "Pendente", variant: "secondary", icon: Clock },
  assigned: { label: "Atribuído", variant: "secondary", icon: Clock },
  in_progress: { label: "Em Andamento", variant: "outline", icon: FileText },
  submitted: { label: "Enviado", variant: "default", icon: CheckCircle },
  under_review: { label: "Em Revisão", variant: "default", icon: FileText },
  reviewed: { label: "Avaliado", variant: "default", icon: CheckCircle },
  approved: { label: "Aprovado", variant: "default", icon: CheckCircle },
  rejected: { label: "Reprovado", variant: "destructive", icon: AlertCircle },
};

const CATEGORY_LABELS: Record<string, string> = {
  technical: "Técnica",
  financial: "Financeira",
  compliance: "Conformidade",
  general: "Geral",
};

export default function SupplierQuestionnairesPage() {
  const [assignments, setAssignments] = useState<SupplierQuestionnaireAssignment[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    loadAssignments();
  }, []);

  async function loadAssignments() {
    try {
      setLoading(true);
      const data = await questionnairesApi.listAssignments();
      setAssignments(data);
    } catch (error) {
      toast({
        title: "Erro",
        description: "Falha ao carregar questionários atribuídos",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }

  function getDeadlineInfo(dueDate: string | undefined) {
    if (!dueDate) return { text: "Sem prazo", urgent: false, overdue: false };
    
    const due = new Date(dueDate);
    const daysLeft = differenceInDays(due, new Date());
    const overdue = isPast(due);
    
    if (overdue) {
      return { text: "Vencido", urgent: true, overdue: true };
    }
    if (daysLeft === 0) {
      return { text: "Vence hoje", urgent: true, overdue: false };
    }
    if (daysLeft <= 3) {
      return { text: `${daysLeft} dias restantes`, urgent: true, overdue: false };
    }
    return { text: format(due, "dd/MM/yyyy", { locale: ptBR }), urgent: false, overdue: false };
  }

  const pendingAssignments = assignments.filter(a => 
    a.status === "pending" || a.status === "assigned" || a.status === "in_progress"
  );
  const completedAssignments = assignments.filter(a => 
    a.status === "submitted" || a.status === "under_review" || 
    a.status === "reviewed" || a.status === "approved" || a.status === "rejected"
  );

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#003467]">Questionários de Qualificação</h1>
          <p className="text-muted-foreground">
            Responda aos questionários para manter sua qualificação atualizada
          </p>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12">
          <p className="text-muted-foreground">Carregando...</p>
        </div>
      ) : assignments.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <ClipboardList className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">Nenhum questionário atribuído</h3>
            <p className="text-muted-foreground text-center max-w-md">
              Você ainda não recebeu nenhum questionário de qualificação. 
              Quando um comprador atribuir um questionário, ele aparecerá aqui.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-8">
          {pendingAssignments.length > 0 && (
            <div>
              <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <Clock className="h-5 w-5 text-amber-500" />
                Pendentes ({pendingAssignments.length})
              </h2>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {pendingAssignments.map((assignment) => {
                  const deadlineInfo = getDeadlineInfo(assignment.dueDate);
                  const statusConfig = STATUS_CONFIG[assignment.status] || STATUS_CONFIG.assigned;
                  
                  return (
                    <Card 
                      key={assignment.id} 
                      className="hover:shadow-md transition-shadow cursor-pointer group"
                      data-testid={`assignment-card-${assignment.id}`}
                    >
                      <Link href={`/supplier/questionnaires/${assignment.id}`}>
                        <CardHeader className="pb-3">
                          <div className="flex items-start justify-between">
                            <div className="space-y-1">
                              <CardTitle className="text-base group-hover:text-[#003467] transition-colors">
                                {assignment.template?.name || "Questionário"}
                              </CardTitle>
                              {assignment.template?.category && (
                                <Badge variant="outline" className="text-xs">
                                  {CATEGORY_LABELS[assignment.template.category] || assignment.template.category}
                                </Badge>
                              )}
                            </div>
                            <ChevronRight className="h-5 w-5 text-muted-foreground group-hover:text-[#003467] transition-colors" />
                          </div>
                        </CardHeader>
                        <CardContent>
                          {assignment.template?.description && (
                            <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                              {assignment.template.description}
                            </p>
                          )}
                          <div className="flex items-center justify-between">
                            <Badge variant={statusConfig.variant}>
                              <statusConfig.icon className="h-3 w-3 mr-1" />
                              {statusConfig.label}
                            </Badge>
                            <span className={`text-sm flex items-center gap-1 ${
                              deadlineInfo.overdue ? "text-red-600 font-medium" : 
                              deadlineInfo.urgent ? "text-amber-600 font-medium" : 
                              "text-muted-foreground"
                            }`}>
                              {deadlineInfo.overdue && <AlertCircle className="h-4 w-4" />}
                              {deadlineInfo.text}
                            </span>
                          </div>
                        </CardContent>
                      </Link>
                    </Card>
                  );
                })}
              </div>
            </div>
          )}

          {completedAssignments.length > 0 && (
            <div>
              <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <CheckCircle className="h-5 w-5 text-green-500" />
                Concluídos ({completedAssignments.length})
              </h2>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {completedAssignments.map((assignment) => {
                  const statusConfig = STATUS_CONFIG[assignment.status] || STATUS_CONFIG.submitted;
                  
                  return (
                    <Card 
                      key={assignment.id} 
                      className="opacity-80 hover:opacity-100 transition-opacity cursor-pointer group"
                      data-testid={`assignment-card-${assignment.id}`}
                    >
                      <Link href={`/supplier/questionnaires/${assignment.id}`}>
                        <CardHeader className="pb-3">
                          <div className="flex items-start justify-between">
                            <div className="space-y-1">
                              <CardTitle className="text-base group-hover:text-[#003467] transition-colors">
                                {assignment.template?.name || "Questionário"}
                              </CardTitle>
                              {assignment.template?.category && (
                                <Badge variant="outline" className="text-xs">
                                  {CATEGORY_LABELS[assignment.template.category] || assignment.template.category}
                                </Badge>
                              )}
                            </div>
                            <ChevronRight className="h-5 w-5 text-muted-foreground group-hover:text-[#003467] transition-colors" />
                          </div>
                        </CardHeader>
                        <CardContent>
                          <div className="flex items-center justify-between">
                            <Badge variant={statusConfig.variant}>
                              <statusConfig.icon className="h-3 w-3 mr-1" />
                              {statusConfig.label}
                            </Badge>
                            {assignment.submittedAt && (
                              <span className="text-sm text-muted-foreground">
                                Enviado em {format(new Date(assignment.submittedAt), "dd/MM/yyyy", { locale: ptBR })}
                              </span>
                            )}
                          </div>
                          {assignment.totalScore && (
                            <div className="mt-3 pt-3 border-t">
                              <span className="text-sm text-muted-foreground">
                                Pontuação: <span className="font-medium text-foreground">{assignment.totalScore}</span>
                                {assignment.maxPossibleScore && ` / ${assignment.maxPossibleScore}`}
                              </span>
                            </div>
                          )}
                        </CardContent>
                      </Link>
                    </Card>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
