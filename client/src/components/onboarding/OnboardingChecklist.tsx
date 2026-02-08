import { useState, useMemo, useCallback } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { usePermissions } from "@/hooks/usePermissions";
import { apiRequest } from "@/lib/queryClient";
import {
  CheckCircle2,
  Circle,
  ChevronRight,
  X,
  ClipboardCheck,
  PartyPopper,
  ChevronUp,
} from "lucide-react";

interface ChecklistItem {
  id: string;
  label: string;
  link: string;
}

interface OnboardingProgress {
  id: string;
  userId: string;
  organizationId: string;
  role: string;
  tourCompleted: boolean;
  tourDismissed: boolean;
  tourCurrentStep: number;
  checklistItems: Record<string, boolean>;
}

const BUYER_ITEMS: ChecklistItem[] = [
  { id: "complete_profile", label: "Completar seu perfil", link: "/settings/organization" },
  { id: "explore_catalog", label: "Explorar o catálogo", link: "/catalog" },
  { id: "create_request", label: "Criar primeira requisição", link: "/requests/new" },
  { id: "view_budget", label: "Visualizar orçamentos", link: "/budget" },
  { id: "setup_notifications", label: "Configurar notificações", link: "/notifications" },
];

const SUPPLIER_ITEMS: ChecklistItem[] = [
  { id: "complete_supplier_profile", label: "Completar perfil do fornecedor", link: "/supplier/profile" },
  { id: "explore_opportunities", label: "Explorar oportunidades", link: "/supplier/opportunities" },
  { id: "submit_documents", label: "Enviar documentos", link: "/supplier/documents" },
  { id: "answer_questionnaires", label: "Responder questionários", link: "/supplier/questionnaires" },
];

const ADMIN_ITEMS: ChecklistItem[] = [
  { id: "setup_organization", label: "Configurar organização", link: "/settings/organization" },
  { id: "add_users", label: "Adicionar usuários", link: "/admin/users" },
  { id: "setup_workflows", label: "Configurar workflows", link: "/admin/workflows" },
  { id: "review_fiscal", label: "Revisar fiscal", link: "/admin/fiscal" },
];

function getItemsForRole(isAdmin: boolean, isSupplier: boolean): ChecklistItem[] {
  if (isAdmin) return ADMIN_ITEMS;
  if (isSupplier) return SUPPLIER_ITEMS;
  return BUYER_ITEMS;
}

function getRoleString(isAdmin: boolean, isSupplier: boolean): string {
  if (isAdmin) return "admin";
  if (isSupplier) return "fornecedor";
  return "comprador";
}

export default function OnboardingChecklist() {
  const queryClient = useQueryClient();
  const [, navigate] = useLocation();
  const { isAdmin, isSupplier, isAuthenticated, isLoading: permissionsLoading } = usePermissions();
  const [collapsed, setCollapsed] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  const items = useMemo(() => getItemsForRole(isAdmin, isSupplier), [isAdmin, isSupplier]);

  const { data: progress, isLoading: progressLoading } = useQuery<OnboardingProgress | null>({
    queryKey: ["/api/onboarding/progress"],
    enabled: isAuthenticated && !permissionsLoading,
    retry: false,
    staleTime: 1000 * 60 * 5,
  });

  const updateProgress = useMutation({
    mutationFn: async (data: Partial<OnboardingProgress>) => {
      const res = await apiRequest("PUT", "/api/onboarding/progress", {
        ...data,
        role: getRoleString(isAdmin, isSupplier),
      });
      return res.json();
    },
    onSuccess: (updatedProgress) => {
      queryClient.setQueryData(["/api/onboarding/progress"], updatedProgress);
    },
  });

  const checklistState = useMemo<Record<string, boolean>>(() => {
    const state: Record<string, boolean> = {};
    for (const item of items) {
      state[item.id] = !!(progress?.checklistItems as Record<string, boolean>)?.[item.id];
    }
    return state;
  }, [progress, items]);

  const completedCount = useMemo(() => {
    return Object.values(checklistState).filter(Boolean).length;
  }, [checklistState]);

  const totalCount = items.length;
  const allCompleted = completedCount === totalCount;
  const progressPercent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const handleToggleItem = useCallback(
    (itemId: string) => {
      if (checklistState[itemId]) return;
      const updatedChecklist = {
        ...((progress?.checklistItems as Record<string, boolean>) || {}),
        [itemId]: true,
      };
      updateProgress.mutate({ checklistItems: updatedChecklist });
    },
    [checklistState, progress, updateProgress]
  );

  const handleNavigate = useCallback(
    (link: string) => {
      navigate(link);
    },
    [navigate]
  );

  const handleDismiss = useCallback(() => {
    setDismissed(true);
  }, []);

  const handleExpand = useCallback(() => {
    setCollapsed(false);
    setDismissed(false);
  }, []);

  if (!isAuthenticated || permissionsLoading || progressLoading) {
    return null;
  }

  if (dismissed || (collapsed && !dismissed)) {
    return (
      <div className="fixed bottom-6 right-6 z-40" data-testid="checklist-floating-button">
        <Button
          onClick={handleExpand}
          className="rounded-full h-14 w-14 shadow-lg hover:shadow-xl transition-all"
          style={{
            backgroundColor: "#003467",
            color: "white",
          }}
          data-testid="button-expand-checklist"
        >
          <ClipboardCheck className="h-6 w-6" />
        </Button>
        {completedCount < totalCount && (
          <span
            className="absolute -top-1 -right-1 h-5 w-5 rounded-full text-xs font-bold flex items-center justify-center"
            style={{ backgroundColor: "#3DDE59", color: "#003467" }}
            data-testid="text-checklist-pending-count"
          >
            {totalCount - completedCount}
          </span>
        )}
      </div>
    );
  }

  return (
    <div className="fixed bottom-6 right-6 z-40 w-80" data-testid="onboarding-checklist">
      <Card
        className="border-0 shadow-2xl overflow-hidden"
        style={{
          background: "linear-gradient(135deg, #003467 0%, #002851 100%)",
        }}
      >
        <Progress
          value={progressPercent}
          className="h-1.5 rounded-none bg-white/10"
          indicatorClassName="transition-all duration-500"
          style={{ backgroundColor: "transparent" }}
          data-testid="progress-checklist"
        />
        <style>{`.fixed [data-testid="progress-checklist"] > div { background-color: #3DDE59; }`}</style>

        <CardHeader className="p-4 pb-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center shrink-0"
                style={{ backgroundColor: "#3DDE59", color: "#003467" }}
              >
                <ClipboardCheck className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-white font-bold text-sm leading-tight" data-testid="text-checklist-title">
                  Primeiros Passos
                </h3>
                <p className="text-white/50 text-xs" data-testid="text-checklist-progress">
                  {completedCount}/{totalCount} concluídos
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setCollapsed(true)}
                className="text-white/50 hover:text-white transition-colors p-1"
                data-testid="button-collapse-checklist"
              >
                <ChevronUp className="h-4 w-4" />
              </button>
              <button
                onClick={handleDismiss}
                className="text-white/50 hover:text-white transition-colors p-1"
                data-testid="button-dismiss-checklist"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-4 pt-2">
          {allCompleted ? (
            <div className="text-center py-4" data-testid="checklist-congratulations">
              <PartyPopper
                className="h-10 w-10 mx-auto mb-2"
                style={{ color: "#3DDE59" }}
              />
              <h4 className="text-white font-bold text-sm mb-1">
                Parabéns!
              </h4>
              <p className="text-white/70 text-xs">
                Você completou todos os passos iniciais. Bom trabalho!
              </p>
              <Button
                onClick={handleDismiss}
                size="sm"
                className="mt-3 text-xs font-bold"
                style={{ backgroundColor: "#3DDE59", color: "#003467" }}
                data-testid="button-close-checklist"
              >
                Fechar
              </Button>
            </div>
          ) : (
            <div className="space-y-1" data-testid="checklist-items">
              {items.map((item) => {
                const checked = checklistState[item.id];
                return (
                  <div
                    key={item.id}
                    className={`flex items-center gap-2 rounded-lg px-2 py-2 transition-all cursor-pointer group ${
                      checked
                        ? "opacity-60"
                        : "hover:bg-white/10"
                    }`}
                    onClick={() => {
                      if (!checked) {
                        handleToggleItem(item.id);
                      }
                      handleNavigate(item.link);
                    }}
                    data-testid={`checklist-item-${item.id}`}
                  >
                    <div className="shrink-0" data-testid={`checkbox-${item.id}`}>
                      {checked ? (
                        <CheckCircle2
                          className="h-5 w-5"
                          style={{ color: "#3DDE59" }}
                        />
                      ) : (
                        <Circle className="h-5 w-5 text-white/40 group-hover:text-white/70 transition-colors" />
                      )}
                    </div>
                    <span
                      className={`flex-1 text-sm ${
                        checked
                          ? "text-white/50 line-through"
                          : "text-white/90 group-hover:text-white"
                      } transition-colors`}
                      data-testid={`text-item-${item.id}`}
                    >
                      {item.label}
                    </span>
                    <ChevronRight
                      className={`h-4 w-4 shrink-0 ${
                        checked
                          ? "text-white/20"
                          : "text-white/30 group-hover:text-white/70"
                      } transition-colors`}
                    />
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
