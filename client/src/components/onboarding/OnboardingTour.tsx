import { useState, useEffect, useCallback, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { X, ChevronLeft, ChevronRight, SkipForward } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { usePermissions } from "@/hooks/usePermissions";

interface TourStep {
  target: string;
  title: string;
  content: string;
  position: "top" | "bottom" | "left" | "right";
}

interface OnboardingProgress {
  id: string;
  userId: string;
  organizationId: string;
  role: string;
  tourCompleted: boolean;
  tourDismissed: boolean;
  tourCurrentStep: number;
  checklistItems: Record<string, unknown>;
}

interface SpotlightRect {
  top: number;
  left: number;
  width: number;
  height: number;
}

const BUYER_STEPS: TourStep[] = [
  { target: 'a[href="/dashboard"]', title: "Painel Principal", content: "Aqui você acompanha todas as métricas e atividades da sua organização em tempo real.", position: "right" },
  { target: 'a[href="/catalog"]', title: "Catálogo de Produtos", content: "Explore o catálogo de produtos com preços negociados e preços por volume.", position: "right" },
  { target: 'a[href="/requests"]', title: "Requisições", content: "Crie e gerencie requisições de compra. Você pode usar IA para gerar RFPs automaticamente.", position: "right" },
  { target: 'a[href="/approvals"]', title: "Aprovações", content: "Gerencie aprovações pendentes de requisições e pedidos.", position: "right" },
  { target: 'a[href="/proposals"]', title: "Propostas", content: "Visualize e compare propostas recebidas dos fornecedores.", position: "right" },
  { target: 'a[href="/suppliers"]', title: "Fornecedores", content: "Gerencie seu diretório de fornecedores qualificados.", position: "right" },
  { target: 'a[href="/budget"]', title: "Orçamento", content: "Controle orçamentário com visibilidade em tempo real dos gastos.", position: "right" },
  { target: 'a[href="/notifications"]', title: "Notificações", content: "Fique por dentro de tudo: propostas, aprovações e deadlines.", position: "right" },
];

const SUPPLIER_STEPS: TourStep[] = [
  { target: 'a[href="/supplier/dashboard"]', title: "Portal do Fornecedor", content: "Seu painel com todas as oportunidades e status das propostas.", position: "right" },
  { target: 'a[href="/supplier/opportunities"]', title: "Oportunidades", content: "Descubra novas oportunidades de negócio e responda a RFPs.", position: "right" },
  { target: 'a[href="/supplier/my-proposals"]', title: "Minhas Propostas", content: "Acompanhe o status de todas as suas propostas enviadas.", position: "right" },
  { target: 'a[href="/supplier/orders"]', title: "Pedidos", content: "Gerencie seus pedidos aceitos e entregas.", position: "right" },
  { target: 'a[href="/supplier/profile"]', title: "Perfil", content: "Mantenha seu perfil atualizado para aumentar sua visibilidade.", position: "right" },
];

const ADMIN_STEPS: TourStep[] = [
  { target: 'a[href="/admin/dashboard"]', title: "Painel Administrativo", content: "Visão completa da plataforma com métricas de uso e performance.", position: "right" },
  { target: 'a[href="/admin/users"]', title: "Gestão de Usuários", content: "Gerencie usuários, papéis e permissões da organização.", position: "right" },
  { target: 'a[href="/admin/workflows"]', title: "Workflows", content: "Configure fluxos de aprovação personalizados.", position: "right" },
  { target: 'a[href="/admin/audit"]', title: "Auditoria", content: "Visualize o log completo de ações do sistema para compliance.", position: "right" },
  { target: 'a[href="/admin/settings"]', title: "Configurações", content: "Personalize as configurações da organização.", position: "right" },
];

const SPOTLIGHT_PADDING = 8;
const TOOLTIP_GAP = 12;
const TOOLTIP_WIDTH = 340;

function getStepsForRole(isAdmin: boolean, isSupplier: boolean): TourStep[] {
  if (isAdmin) return ADMIN_STEPS;
  if (isSupplier) return SUPPLIER_STEPS;
  return BUYER_STEPS;
}

function getRoleString(isAdmin: boolean, isSupplier: boolean): string {
  if (isAdmin) return "admin";
  if (isSupplier) return "fornecedor";
  return "comprador";
}

export default function OnboardingTour() {
  const queryClient = useQueryClient();
  const { isAdmin, isSupplier, isAuthenticated, isLoading: permissionsLoading } = usePermissions();
  const [currentStep, setCurrentStep] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  const [spotlightRect, setSpotlightRect] = useState<SpotlightRect | null>(null);
  const [tooltipStyle, setTooltipStyle] = useState<React.CSSProperties>({});
  const tooltipRef = useRef<HTMLDivElement>(null);
  const observerRef = useRef<ResizeObserver | null>(null);

  const steps = getStepsForRole(isAdmin, isSupplier);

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

  useEffect(() => {
    if (progressLoading || permissionsLoading || !isAuthenticated) return;

    if (!progress) {
      setIsVisible(true);
      setCurrentStep(0);
      return;
    }

    if (!progress.tourCompleted && !progress.tourDismissed) {
      setIsVisible(true);
      setCurrentStep(progress.tourCurrentStep || 0);
    } else {
      setIsVisible(false);
    }
  }, [progress, progressLoading, permissionsLoading, isAuthenticated]);

  const findValidStep = useCallback((startIndex: number, direction: 1 | -1): number => {
    let index = startIndex;
    while (index >= 0 && index < steps.length) {
      const el = document.querySelector(steps[index].target);
      if (el) return index;
      index += direction;
    }
    return -1;
  }, [steps]);

  const positionElements = useCallback(() => {
    if (!isVisible || currentStep < 0 || currentStep >= steps.length) return;

    const step = steps[currentStep];
    const targetEl = document.querySelector(step.target);

    if (!targetEl) {
      const nextValid = findValidStep(currentStep + 1, 1);
      if (nextValid >= 0) {
        setCurrentStep(nextValid);
      } else {
        setIsVisible(false);
      }
      return;
    }

    targetEl.scrollIntoView({ behavior: "smooth", block: "nearest" });

    requestAnimationFrame(() => {
      const rect = targetEl.getBoundingClientRect();

      const spotlight: SpotlightRect = {
        top: rect.top - SPOTLIGHT_PADDING,
        left: rect.left - SPOTLIGHT_PADDING,
        width: rect.width + SPOTLIGHT_PADDING * 2,
        height: rect.height + SPOTLIGHT_PADDING * 2,
      };
      setSpotlightRect(spotlight);

      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;

      let top = 0;
      let left = 0;

      switch (step.position) {
        case "right":
          left = spotlight.left + spotlight.width + TOOLTIP_GAP;
          top = spotlight.top + spotlight.height / 2;
          if (left + TOOLTIP_WIDTH > viewportWidth) {
            left = spotlight.left - TOOLTIP_WIDTH - TOOLTIP_GAP;
          }
          break;
        case "left":
          left = spotlight.left - TOOLTIP_WIDTH - TOOLTIP_GAP;
          top = spotlight.top + spotlight.height / 2;
          if (left < 0) {
            left = spotlight.left + spotlight.width + TOOLTIP_GAP;
          }
          break;
        case "bottom":
          top = spotlight.top + spotlight.height + TOOLTIP_GAP;
          left = spotlight.left + spotlight.width / 2 - TOOLTIP_WIDTH / 2;
          break;
        case "top":
          top = spotlight.top - TOOLTIP_GAP;
          left = spotlight.left + spotlight.width / 2 - TOOLTIP_WIDTH / 2;
          break;
      }

      left = Math.max(12, Math.min(left, viewportWidth - TOOLTIP_WIDTH - 12));
      top = Math.max(12, Math.min(top, viewportHeight - 220));

      setTooltipStyle({
        position: "fixed",
        top: `${top}px`,
        left: `${left}px`,
        width: `${TOOLTIP_WIDTH}px`,
        zIndex: 60,
        transform: step.position === "top" ? "translateY(-100%)" : "translateY(-50%)",
      });
    });
  }, [isVisible, currentStep, steps, findValidStep]);

  useEffect(() => {
    if (!isVisible) return;

    positionElements();

    const handleResize = () => positionElements();
    window.addEventListener("resize", handleResize);
    window.addEventListener("scroll", handleResize, true);

    observerRef.current = new ResizeObserver(() => positionElements());
    observerRef.current.observe(document.body);

    return () => {
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("scroll", handleResize, true);
      observerRef.current?.disconnect();
    };
  }, [isVisible, positionElements]);

  const handleNext = useCallback(() => {
    const nextValid = findValidStep(currentStep + 1, 1);
    if (nextValid >= 0) {
      setCurrentStep(nextValid);
      updateProgress.mutate({ tourCurrentStep: nextValid });
    }
  }, [currentStep, findValidStep, updateProgress]);

  const handlePrev = useCallback(() => {
    const prevValid = findValidStep(currentStep - 1, -1);
    if (prevValid >= 0) {
      setCurrentStep(prevValid);
      updateProgress.mutate({ tourCurrentStep: prevValid });
    }
  }, [currentStep, findValidStep, updateProgress]);

  const handleSkip = useCallback(() => {
    setIsVisible(false);
    updateProgress.mutate({ tourDismissed: true, tourCurrentStep: currentStep });
  }, [currentStep, updateProgress]);

  const handleFinish = useCallback(() => {
    setIsVisible(false);
    updateProgress.mutate({ tourCompleted: true, tourCurrentStep: currentStep });
  }, [currentStep, updateProgress]);

  if (!isVisible || !isAuthenticated || progressLoading || permissionsLoading) {
    return null;
  }

  if (!spotlightRect) {
    return null;
  }

  const step = steps[currentStep];
  const isFirstStep = findValidStep(currentStep - 1, -1) < 0;
  const isLastStep = findValidStep(currentStep + 1, 1) < 0;

  return (
    <div data-testid="onboarding-tour-overlay">
      <div
        style={{
          position: "fixed",
          inset: 0,
          zIndex: 50,
          pointerEvents: "auto",
        }}
        onClick={handleSkip}
        data-testid="tour-backdrop"
      />

      <div
        style={{
          position: "fixed",
          top: spotlightRect.top,
          left: spotlightRect.left,
          width: spotlightRect.width,
          height: spotlightRect.height,
          borderRadius: "8px",
          boxShadow: "0 0 0 9999px rgba(0, 0, 0, 0.6)",
          zIndex: 51,
          pointerEvents: "none",
          transition: "all 0.3s ease-in-out",
        }}
        data-testid="tour-spotlight"
      />

      <div
        style={{
          position: "fixed",
          top: spotlightRect.top,
          left: spotlightRect.left,
          width: spotlightRect.width,
          height: spotlightRect.height,
          borderRadius: "8px",
          border: "2px solid #3DDE59",
          zIndex: 52,
          pointerEvents: "none",
          transition: "all 0.3s ease-in-out",
          animation: "onboarding-pulse 2s ease-in-out infinite",
        }}
        data-testid="tour-highlight-border"
      />

      <div
        ref={tooltipRef}
        style={tooltipStyle}
        data-testid="tour-tooltip"
      >
        <Card
          className="border-0 shadow-2xl overflow-hidden"
          style={{
            background: "linear-gradient(135deg, #003467 0%, #002851 100%)",
          }}
        >
          <div
            className="h-1 w-full"
            style={{
              background: `linear-gradient(90deg, #3DDE59 ${((currentStep + 1) / steps.length) * 100}%, rgba(255,255,255,0.15) 0%)`,
              transition: "background 0.3s ease",
            }}
          />
          <CardContent className="p-5">
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-2">
                <div
                  className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0"
                  style={{
                    backgroundColor: "#3DDE59",
                    color: "#003467",
                  }}
                >
                  {currentStep + 1}
                </div>
                <h3 className="text-white font-bold text-base leading-tight">
                  {step?.title}
                </h3>
              </div>
              <button
                onClick={handleSkip}
                className="text-white/50 hover:text-white transition-colors p-1 -mt-1 -mr-1"
                data-testid="tour-close-button"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="text-white/80 text-sm leading-relaxed mb-4">
              {step?.content}
            </p>

            <div className="flex items-center justify-between">
              <span className="text-white/40 text-xs font-medium">
                Passo {currentStep + 1} de {steps.length}
              </span>

              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleSkip}
                  className="text-white/50 hover:text-white hover:bg-white/10 text-xs h-8 px-3"
                  data-testid="tour-skip-button"
                >
                  <SkipForward className="h-3 w-3 mr-1" />
                  Pular tour
                </Button>

                {!isFirstStep && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handlePrev}
                    className="border-white/20 text-white hover:bg-white/10 hover:text-white text-xs h-8 px-3 bg-transparent"
                    data-testid="tour-prev-button"
                  >
                    <ChevronLeft className="h-3 w-3 mr-1" />
                    Anterior
                  </Button>
                )}

                {isLastStep ? (
                  <Button
                    size="sm"
                    onClick={handleFinish}
                    className="text-xs h-8 px-4 font-bold"
                    style={{
                      backgroundColor: "#3DDE59",
                      color: "#003467",
                    }}
                    data-testid="tour-finish-button"
                  >
                    Concluir
                  </Button>
                ) : (
                  <Button
                    size="sm"
                    onClick={handleNext}
                    className="text-xs h-8 px-4 font-bold"
                    style={{
                      backgroundColor: "#3DDE59",
                      color: "#003467",
                    }}
                    data-testid="tour-next-button"
                  >
                    Próximo
                    <ChevronRight className="h-3 w-3 ml-1" />
                  </Button>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <style>{`
        @keyframes onboarding-pulse {
          0%, 100% { opacity: 1; box-shadow: 0 0 0 0 rgba(61, 222, 89, 0.4); }
          50% { opacity: 0.7; box-shadow: 0 0 12px 4px rgba(61, 222, 89, 0.2); }
        }
      `}</style>
    </div>
  );
}
