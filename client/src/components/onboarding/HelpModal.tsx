import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { HelpCircle, ExternalLink } from "lucide-react";

interface PageHelp {
  title: string;
  description: string;
  tips: string[];
}

const PAGE_HELP_CONTENT: Record<string, PageHelp> = {
  dashboard: {
    title: "Painel Principal",
    description: "Seu painel principal mostra métricas, atividades recentes e atalhos rápidos.",
    tips: [
      "Use os cards de métricas para acompanhar requisições e propostas",
      "Acesse atalhos rápidos para criar novas requisições",
      "Verifique notificações pendentes na barra superior",
    ],
  },
  requests: {
    title: "Requisições",
    description: "Gerencie suas requisições de compra. Crie novas requisições ou use IA para gerar RFPs automaticamente.",
    tips: [
      "Clique em 'Nova Requisição' para iniciar um processo de compra",
      "Use a criação com IA para gerar RFPs a partir de descrições simples",
      "Filtre requisições por status, data ou categoria",
    ],
  },
  catalog: {
    title: "Catálogo de Produtos",
    description: "Explore produtos disponíveis com preços negociados e descontos por volume.",
    tips: [
      "Use filtros para encontrar produtos específicos",
      "Verifique descontos por volume disponíveis",
      "Adicione itens ao carrinho para criar requisições",
    ],
  },
  proposals: {
    title: "Propostas",
    description: "Visualize e compare propostas recebidas. Use critérios ponderados para avaliação.",
    tips: [
      "Compare propostas lado a lado usando a ferramenta de comparação",
      "Configure critérios de avaliação com pesos personalizados",
      "Analise o histórico de propostas do fornecedor",
    ],
  },
  suppliers: {
    title: "Fornecedores",
    description: "Diretório de fornecedores qualificados da sua rede.",
    tips: [
      "Pesquise fornecedores por categoria ou localização",
      "Verifique a qualificação e documentação de cada fornecedor",
      "Envie questionários de avaliação para novos fornecedores",
    ],
  },
  budget: {
    title: "Orçamento",
    description: "Controle orçamentário com visibilidade de gastos por centro de custo.",
    tips: [
      "Acompanhe gastos realizados vs. orçamento planejado",
      "Visualize a distribuição por centro de custo",
      "Configure alertas para limites orçamentários",
    ],
  },
};

function getPageKeyFromPath(pathname: string): string {
  const segments = pathname.split("/").filter(Boolean);
  if (segments.length === 0 || pathname === "/") return "dashboard";
  return segments[0];
}

interface HelpModalProps {
  pageKey?: string;
}

export default function HelpModal({ pageKey }: HelpModalProps) {
  const [open, setOpen] = useState(false);
  const [, setLocation] = useLocation();
  const [location] = useLocation();

  const resolvedKey = pageKey || getPageKeyFromPath(location);
  const helpContent = PAGE_HELP_CONTENT[resolvedKey];

  const title = helpContent?.title || "Ajuda";
  const description = helpContent?.description || "Navegue pelo Centro de Ajuda para encontrar informações detalhadas sobre esta funcionalidade.";
  const tips = helpContent?.tips || [];

  return (
    <>
      <Button
        onClick={() => setOpen(true)}
        className="fixed bottom-24 right-6 z-40 h-12 w-12 rounded-full shadow-lg p-0"
        style={{ backgroundColor: "#003467" }}
        data-testid="button-help-floating"
        aria-label="Ajuda"
      >
        <HelpCircle className="h-6 w-6 text-white" />
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md" data-testid="dialog-help-modal">
          <DialogHeader>
            <DialogTitle className="text-[#003467] flex items-center gap-2" data-testid="text-help-title">
              <HelpCircle className="h-5 w-5" />
              {title}
            </DialogTitle>
            <DialogDescription data-testid="text-help-description">
              {description}
            </DialogDescription>
          </DialogHeader>

          {tips.length > 0 && (
            <div className="space-y-2 mt-2" data-testid="list-help-tips">
              <p className="text-sm font-medium text-gray-700">Dicas úteis:</p>
              <ul className="space-y-1.5">
                {tips.map((tip, index) => (
                  <li
                    key={index}
                    className="flex items-start gap-2 text-sm text-gray-600"
                    data-testid={`text-help-tip-${index}`}
                  >
                    <span
                      className="mt-0.5 h-5 w-5 rounded-full flex items-center justify-center text-xs font-bold shrink-0"
                      style={{ backgroundColor: "#3DDE59", color: "#003467" }}
                    >
                      {index + 1}
                    </span>
                    {tip}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="mt-4 pt-3 border-t">
            <Button
              variant="outline"
              className="w-full border-[#003467] text-[#003467] hover:bg-[#003467] hover:text-white"
              onClick={() => {
                setOpen(false);
                setLocation("/help");
              }}
              data-testid="link-help-center"
            >
              <ExternalLink className="h-4 w-4 mr-2" />
              Ver mais no Centro de Ajuda
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
