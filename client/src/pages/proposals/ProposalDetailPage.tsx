import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { 
  ArrowLeft, 
  CheckCircle, 
  XCircle, 
  Clock,
  DollarSign,
  Truck,
  Calendar,
  AlertCircle,
  Package,
  FileText,
  Building2,
  Paperclip,
  Download,
  Sparkles,
  Eye
} from "lucide-react";
import { Link, useRoute, useLocation } from "wouter";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { proposalsApi, requestsApi, companiesApi, requestItemsApi } from "@/lib/api";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import { formatCNPJ, BRAZILIAN_STATES, CFOP_CODES } from "@shared/fiscal";
import { usePermissions } from "@/hooks/usePermissions";
import AINegotiationPanel from "@/components/negotiation/AINegotiationPanel";
import { ApprovalTimeline } from "@/components/audit/ApprovalTimeline";

type ProposalStatus = "submitted" | "under_review" | "accepted" | "rejected";

interface Proposal {
  id: string;
  code: string;
  requestId: string;
  companyId: string;
  currency: string;
  paymentTerms: string | null;
  validUntil: string | null;
  freightType: string | null;
  freightCost: string | null;
  remarks: string | null;
  totalAmount: string;
  totalIcms: string | null;
  totalIpi: string | null;
  totalPis: string | null;
  totalCofins: string | null;
  totalWithTaxes: string | null;
  status: ProposalStatus;
  createdAt: string;
  submittedAt: string | null;
}

interface Request {
  id: string;
  code: string;
  title: string;
}

interface Company {
  id: string;
  name: string;
  location: string | null;
  rating: string | null;
  verified: boolean;
  cnpj: string | null;
  stateCode: string | null;
  fiscalRegime: string | null;
  inscricaoEstadual: string | null;
}

interface ProposalItem {
  id: number;
  proposalId: string;
  requestItemId: number;
  unitPrice: string;
  quantity: number;
  brandModel: string | null;
  leadTime: string | null;
  notes: string | null;
  totalPrice: string;
  ncmCode: string | null;
  cfopCode: string | null;
  icmsRate: string | null;
  icmsAmount: string | null;
  ipiRate: string | null;
  ipiAmount: string | null;
  pisRate: string | null;
  cofinsRate: string | null;
}

interface RequestItem {
  id: number;
  name: string;
  description: string | null;
  unit: string;
  ncmCode: string | null;
}

const statusConfig: Record<ProposalStatus, { label: string; className: string }> = {
  submitted: { label: "Enviada", className: "bg-blue-100 text-blue-700 border-blue-200" },
  under_review: { label: "Em Análise", className: "bg-amber-100 text-amber-700 border-amber-200" },
  accepted: { label: "Aceita", className: "bg-emerald-100 text-emerald-700 border-emerald-200" },
  rejected: { label: "Rejeitada", className: "bg-red-100 text-red-700 border-red-200" },
};

export default function ProposalDetailPage() {
  const [, params] = useRoute("/proposals/:id");
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const { appUser } = usePermissions();
  const proposalId = params?.id || "";
  const canNegotiate = appUser && ['admin', 'gestor', 'comprador'].includes(appUser.role);

  const [proposal, setProposal] = useState<Proposal | null>(null);
  const [request, setRequest] = useState<Request | null>(null);
  const [company, setCompany] = useState<Company | null>(null);
  const [proposalItems, setProposalItems] = useState<ProposalItem[]>([]);
  const [requestItems, setRequestItems] = useState<Record<number, RequestItem>>({});
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    async function fetchData() {
      if (!proposalId) return;
      
      try {
        setLoading(true);
        
        const proposalData = await proposalsApi.get(proposalId) as Proposal;
        setProposal(proposalData);

        const [requestData, companyData, itemsData] = await Promise.all([
          requestsApi.get(proposalData.requestId) as Promise<Request>,
          companiesApi.get(proposalData.companyId) as Promise<Company>,
          proposalsApi.getItems(proposalId) as Promise<ProposalItem[]>,
        ]);

        setRequest(requestData);
        setCompany(companyData);
        setProposalItems(itemsData);

        const requestItemPromises = itemsData.map((item) =>
          requestItemsApi.get(item.requestItemId) as Promise<RequestItem>
        );
        const fetchedRequestItems = await Promise.all(requestItemPromises);
        
        const requestItemsMap: Record<number, RequestItem> = {};
        fetchedRequestItems.forEach((item) => {
          requestItemsMap[item.id] = item;
        });
        setRequestItems(requestItemsMap);
      } catch (error) {
        console.error("Error fetching proposal details:", error);
        toast({
          title: "Erro",
          description: "Não foi possível carregar os dados da proposta.",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, [proposalId, toast]);

  const handleStatusUpdate = async (newStatus: ProposalStatus) => {
    if (!proposal) return;

    try {
      setUpdating(true);
      await proposalsApi.evaluate(proposal.id, newStatus);
      setProposal({ ...proposal, status: newStatus });
      const messages: Record<string, string> = {
        under_review: "Proposta em análise.",
        accepted: "Proposta aceita com sucesso! Pedido criado automaticamente.",
        rejected: "Proposta rejeitada.",
      };
      toast({
        title: "Sucesso",
        description: messages[newStatus] || "Status atualizado.",
      });
    } catch (error) {
      console.error("Error updating proposal status:", error);
      toast({
        title: "Erro",
        description: "Não foi possível atualizar o status da proposta.",
        variant: "destructive",
      });
    } finally {
      setUpdating(false);
    }
  };

  const formatCurrency = (value: string | number, currency: string = "BRL") => {
    const numValue = typeof value === "string" ? parseFloat(value) : value;
    return numValue.toLocaleString("pt-BR", { style: "currency", currency });
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return "—";
    return format(new Date(dateString), "dd/MM/yyyy");
  };

  const canUpdateStatus = proposal?.status === "submitted" || proposal?.status === "under_review";

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]" data-testid="loading-spinner">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#003467]"></div>
      </div>
    );
  }

  if (!proposal) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4" data-testid="proposal-not-found">
        <AlertCircle className="h-12 w-12 text-muted-foreground" />
        <p className="text-muted-foreground">Proposta não encontrada.</p>
        <Link href="/proposals">
          <Button variant="outline" data-testid="button-back-proposals">
            <ArrowLeft className="h-4 w-4 mr-2" /> Voltar para Propostas
          </Button>
        </Link>
      </div>
    );
  }

  const subtotal = proposalItems.reduce((acc, item) => acc + parseFloat(item.totalPrice), 0);
  const freightCost = parseFloat(proposal.freightCost || "0");
  const total = parseFloat(proposal.totalAmount);

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-20" data-testid="proposal-detail-page">
      <div className="flex items-center gap-2 text-muted-foreground text-sm">
        <Link href="/proposals" className="hover:text-foreground transition-colors flex items-center gap-1" data-testid="link-back-proposals">
          <ArrowLeft className="h-4 w-4" /> Voltar para Propostas
        </Link>
        <span>/</span>
        <span className="text-foreground font-medium" data-testid="text-proposal-code">{proposal.code}</span>
      </div>

      <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-3xl font-heading font-bold text-foreground" data-testid="text-proposal-title">
              {proposal.code}
            </h1>
            <Badge 
              className={statusConfig[proposal.status].className}
              data-testid="badge-proposal-status"
            >
              {statusConfig[proposal.status].label}
            </Badge>
          </div>
          <p className="text-muted-foreground" data-testid="text-proposal-supplier">
            <span className="font-semibold text-foreground">{company?.name || "Fornecedor"}</span>
            {proposal.submittedAt && (
              <> • Enviada em {formatDate(proposal.submittedAt)}</>
            )}
          </p>
        </div>
        
        <div className="flex items-center gap-3" data-testid="proposal-actions">
          <Link href="/proposals">
            <Button variant="outline" className="gap-2" data-testid="button-back-list">
              <ArrowLeft className="h-4 w-4" /> Voltar
            </Button>
          </Link>
          {proposal.status === "submitted" && (
            <Button 
              className="gap-2 bg-[#003467] hover:bg-[#002347] text-white"
              onClick={() => handleStatusUpdate("under_review")}
              disabled={updating}
              data-testid="button-start-review"
            >
              <Eye className="h-4 w-4" /> Iniciar Análise
            </Button>
          )}
          {proposal.status === "under_review" && (
            <>
              <Button 
                className="gap-2 bg-emerald-600 hover:bg-emerald-700 text-white"
                onClick={() => handleStatusUpdate("accepted")}
                disabled={updating}
                data-testid="button-accept-proposal"
              >
                <CheckCircle className="h-4 w-4" /> Aceitar Proposta
              </Button>
              <Button 
                variant="outline"
                className="gap-2 text-red-600 border-red-200 hover:bg-red-50"
                onClick={() => handleStatusUpdate("rejected")}
                disabled={updating}
                data-testid="button-reject-proposal"
              >
                <XCircle className="h-4 w-4" /> Rejeitar
              </Button>
            </>
          )}
        </div>
      </div>

      <Card className="shadow-md border-none" data-testid="card-request-info">
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <FileText className="h-4 w-4 text-[#003467]" /> Requisição Relacionada
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div>
              <p className="font-mono text-sm text-[#003467] font-medium" data-testid="text-request-code">
                {request?.code || "—"}
              </p>
              <p className="text-foreground" data-testid="text-request-title">
                {request?.title || "—"}
              </p>
            </div>
            {request && (
              <Link href={`/requests`}>
                <Button variant="outline" size="sm" data-testid="link-view-request">
                  Ver Requisição
                </Button>
              </Link>
            )}
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 md:grid-cols-3">
        <Card className="md:col-span-2 shadow-md border-none" data-testid="card-proposal-details">
          <CardHeader>
            <CardTitle>Detalhes da Proposta</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="p-4 bg-emerald-50/50 rounded-lg border border-emerald-100" data-testid="detail-total-amount">
                <div className="flex items-center gap-2 mb-2 text-emerald-800 font-bold text-sm">
                  <DollarSign className="h-4 w-4" /> Valor Total
                </div>
                <div className="text-xl font-bold text-[#003467]">
                  {formatCurrency(proposal.totalAmount, proposal.currency)}
                </div>
              </div>

              <div className="p-4 bg-blue-50/50 rounded-lg border border-blue-100" data-testid="detail-payment-terms">
                <div className="flex items-center gap-2 mb-2 text-blue-800 font-bold text-sm">
                  <DollarSign className="h-4 w-4" /> Pagamento
                </div>
                <div className="text-lg font-medium text-foreground">
                  {proposal.paymentTerms || "—"}
                </div>
              </div>

              <div className="p-4 bg-amber-50/50 rounded-lg border border-amber-100" data-testid="detail-valid-until">
                <div className="flex items-center gap-2 mb-2 text-amber-800 font-bold text-sm">
                  <Calendar className="h-4 w-4" /> Válida Até
                </div>
                <div className="text-lg font-medium text-foreground">
                  {formatDate(proposal.validUntil)}
                </div>
              </div>

              <div className="p-4 bg-slate-50/50 rounded-lg border border-slate-100" data-testid="detail-freight">
                <div className="flex items-center gap-2 mb-2 text-slate-800 font-bold text-sm">
                  <Truck className="h-4 w-4" /> Frete
                </div>
                <div className="text-lg font-medium text-foreground">
                  {proposal.freightType?.toUpperCase() || "—"}
                  {freightCost > 0 && (
                    <span className="text-sm text-muted-foreground ml-1">
                      ({formatCurrency(freightCost, proposal.currency)})
                    </span>
                  )}
                </div>
              </div>
            </div>

            {proposal.remarks && (
              <div className="space-y-2" data-testid="detail-remarks">
                <h4 className="font-bold text-sm text-muted-foreground uppercase flex items-center gap-2">
                  <AlertCircle className="h-4 w-4" /> Observações
                </h4>
                <div className="p-4 bg-muted/30 rounded-lg border text-sm text-muted-foreground">
                  {proposal.remarks}
                </div>
              </div>
            )}

            <div className="space-y-4" data-testid="proposal-items-section">
              <h4 className="font-bold text-foreground">Itens da Proposta</h4>
              <div className="rounded-md border">
                <Table>
                  <TableHeader className="bg-muted/30">
                    <TableRow>
                      <TableHead>Item</TableHead>
                      <TableHead>Marca / Modelo</TableHead>
                      <TableHead className="text-center">NCM</TableHead>
                      <TableHead className="text-center">CFOP</TableHead>
                      <TableHead className="text-center">Prazo</TableHead>
                      <TableHead className="text-right">Qtd</TableHead>
                      <TableHead className="text-right">Unitário</TableHead>
                      <TableHead className="text-right">Total</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {proposalItems.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                          Nenhum item encontrado
                        </TableCell>
                      </TableRow>
                    ) : (
                      proposalItems.map((item) => {
                        const reqItem = requestItems[item.requestItemId];
                        return (
                          <TableRow key={item.id} data-testid={`row-item-${item.id}`}>
                            <TableCell>
                              <div className="font-bold text-[#003467]">
                                {reqItem?.name || `Item #${item.requestItemId}`}
                              </div>
                              {item.notes && (
                                <div className="text-xs text-muted-foreground">{item.notes}</div>
                              )}
                            </TableCell>
                            <TableCell className="text-sm">{item.brandModel || "—"}</TableCell>
                            <TableCell className="text-center text-xs font-mono text-muted-foreground">
                              {item.ncmCode || reqItem?.ncmCode || "—"}
                            </TableCell>
                            <TableCell className="text-center text-xs">
                              {item.cfopCode ? (
                                <span className="font-mono" title={CFOP_CODES[item.cfopCode as keyof typeof CFOP_CODES] || ""}>
                                  {item.cfopCode}
                                </span>
                              ) : "—"}
                            </TableCell>
                            <TableCell className="text-center text-sm">
                              {item.leadTime ? (
                                <Badge variant="outline" className="font-normal">{item.leadTime}</Badge>
                              ) : "—"}
                            </TableCell>
                            <TableCell className="text-right text-sm">
                              {item.quantity} {reqItem?.unit || "un"}
                            </TableCell>
                            <TableCell className="text-right text-sm">
                              {formatCurrency(item.unitPrice, proposal.currency)}
                            </TableCell>
                            <TableCell className="text-right font-bold text-[#003467]">
                              {formatCurrency(item.totalPrice, proposal.currency)}
                            </TableCell>
                          </TableRow>
                        );
                      })
                    )}
                  </TableBody>
                </Table>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="bg-slate-50/50 p-5 rounded-lg border border-slate-200" data-testid="section-taxes">
                  <h5 className="font-bold text-sm text-[#003467] mb-3 flex items-center gap-2">
                    <FileText className="h-4 w-4" /> Impostos
                  </h5>
                  <div className="space-y-2 text-sm">
                    {proposalItems.some(item => item.icmsRate && parseFloat(item.icmsRate) > 0) && (
                      <div className="flex justify-between items-center">
                        <span className="text-muted-foreground">ICMS</span>
                        <div className="text-right">
                          <span className="font-medium" data-testid="text-icms-total">
                            {formatCurrency(proposal.totalIcms || proposalItems.reduce((acc, item) => acc + parseFloat(item.icmsAmount || "0"), 0), proposal.currency)}
                          </span>
                          {proposalItems.length > 0 && proposalItems[0].icmsRate && (
                            <span className="text-xs text-muted-foreground ml-1">
                              ({proposalItems[0].icmsRate}%)
                            </span>
                          )}
                        </div>
                      </div>
                    )}
                    {proposalItems.some(item => item.ipiRate && parseFloat(item.ipiRate) > 0) && (
                      <div className="flex justify-between items-center">
                        <span className="text-muted-foreground">IPI</span>
                        <div className="text-right">
                          <span className="font-medium" data-testid="text-ipi-total">
                            {formatCurrency(proposal.totalIpi || proposalItems.reduce((acc, item) => acc + parseFloat(item.ipiAmount || "0"), 0), proposal.currency)}
                          </span>
                          {proposalItems.length > 0 && proposalItems[0].ipiRate && (
                            <span className="text-xs text-muted-foreground ml-1">
                              ({proposalItems[0].ipiRate}%)
                            </span>
                          )}
                        </div>
                      </div>
                    )}
                    {(proposal.totalPis && parseFloat(proposal.totalPis) > 0 || proposalItems.some(item => item.pisRate && parseFloat(item.pisRate) > 0)) && (
                      <div className="flex justify-between items-center">
                        <span className="text-muted-foreground">PIS</span>
                        <div className="text-right">
                          <span className="font-medium" data-testid="text-pis-total">
                            {formatCurrency(proposal.totalPis || "0", proposal.currency)}
                          </span>
                          {proposalItems.length > 0 && proposalItems[0].pisRate && (
                            <span className="text-xs text-muted-foreground ml-1">
                              ({proposalItems[0].pisRate}%)
                            </span>
                          )}
                        </div>
                      </div>
                    )}
                    {(proposal.totalCofins && parseFloat(proposal.totalCofins) > 0 || proposalItems.some(item => item.cofinsRate && parseFloat(item.cofinsRate) > 0)) && (
                      <div className="flex justify-between items-center">
                        <span className="text-muted-foreground">COFINS</span>
                        <div className="text-right">
                          <span className="font-medium" data-testid="text-cofins-total">
                            {formatCurrency(proposal.totalCofins || "0", proposal.currency)}
                          </span>
                          {proposalItems.length > 0 && proposalItems[0].cofinsRate && (
                            <span className="text-xs text-muted-foreground ml-1">
                              ({proposalItems[0].cofinsRate}%)
                            </span>
                          )}
                        </div>
                      </div>
                    )}
                    {(!proposalItems.some(item => item.icmsRate && parseFloat(item.icmsRate) > 0) && 
                      !proposalItems.some(item => item.ipiRate && parseFloat(item.ipiRate) > 0) &&
                      !proposalItems.some(item => item.pisRate && parseFloat(item.pisRate) > 0) &&
                      !proposalItems.some(item => item.cofinsRate && parseFloat(item.cofinsRate) > 0)) && (
                      <p className="text-xs text-muted-foreground italic">
                        Informações fiscais não disponíveis
                      </p>
                    )}
                    {proposal.totalWithTaxes && parseFloat(proposal.totalWithTaxes) > 0 && (
                      <>
                        <div className="border-t border-slate-200 my-2"></div>
                        <div className="flex justify-between items-center font-medium">
                          <span className="text-[#003467]">Total c/ Impostos</span>
                          <span className="text-[#003467]" data-testid="text-total-with-taxes">
                            {formatCurrency(proposal.totalWithTaxes, proposal.currency)}
                          </span>
                        </div>
                      </>
                    )}
                  </div>
                </div>

                <div className="bg-muted/20 p-5 rounded-lg border border-dashed border-gray-300">
                  <div className="flex flex-col space-y-3">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Subtotal Itens:</span>
                      <span className="font-medium" data-testid="text-subtotal">
                        {formatCurrency(subtotal, proposal.currency)}
                      </span>
                    </div>
                    
                    {freightCost > 0 && (
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">
                          Frete ({proposal.freightType?.toUpperCase()}):
                        </span>
                        <span className="font-medium" data-testid="text-freight-cost">
                          {formatCurrency(freightCost, proposal.currency)}
                        </span>
                      </div>
                    )}

                    <div className="border-t border-gray-300 my-2"></div>
                    
                    <div className="flex justify-between text-lg font-bold">
                      <span className="text-[#003467]">Valor Total:</span>
                      <span className="text-[#3DDE59] bg-[#003467] px-3 py-1 rounded" data-testid="text-total">
                        {formatCurrency(total, proposal.currency)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card className="shadow-md border-none" data-testid="card-supplier-profile">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Building2 className="h-4 w-4 text-[#003467]" /> Fornecedor
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-3 mb-4">
                <div className="h-12 w-12 rounded-lg bg-[#003467] flex items-center justify-center font-bold text-white text-xl">
                  {company?.name?.charAt(0) || "F"}
                </div>
                <div>
                  <div className="font-bold text-lg leading-tight" data-testid="text-company-name">
                    {company?.name || "—"}
                  </div>
                  <div className="text-xs text-muted-foreground" data-testid="text-company-location">
                    {company?.location || "—"}
                  </div>
                </div>
              </div>
              <Separator className="my-3" />
              <div className="space-y-3 text-sm">
                {company?.cnpj && (
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">CNPJ</span>
                    <span className="font-mono text-xs" data-testid="text-company-cnpj">
                      {formatCNPJ(company.cnpj)}
                    </span>
                  </div>
                )}
                {company?.inscricaoEstadual && (
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Inscrição Estadual</span>
                    <span className="font-mono text-xs" data-testid="text-company-ie">
                      {company.inscricaoEstadual}
                    </span>
                  </div>
                )}
                {company?.stateCode && (
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">UF</span>
                    <span className="font-medium" data-testid="text-company-state">
                      {company.stateCode} - {BRAZILIAN_STATES[company.stateCode]?.name || company.stateCode}
                    </span>
                  </div>
                )}
                {company?.fiscalRegime && (
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Regime Fiscal</span>
                    <span className="text-xs bg-slate-100 px-2 py-0.5 rounded" data-testid="text-company-fiscal-regime">
                      {company.fiscalRegime === "simples_nacional" ? "Simples Nacional" :
                       company.fiscalRegime === "lucro_presumido" ? "Lucro Presumido" :
                       company.fiscalRegime === "lucro_real" ? "Lucro Real" : company.fiscalRegime}
                    </span>
                  </div>
                )}
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Avaliação</span>
                  <div className="flex items-center gap-1 font-bold bg-amber-50 px-2 py-0.5 rounded text-amber-700 border border-amber-200" data-testid="text-company-rating">
                    {company?.rating || "—"} <span className="text-amber-500">★</span>
                  </div>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Status</span>
                  {company?.verified ? (
                    <span className="text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 flex items-center gap-1 text-xs font-bold" data-testid="badge-company-verified">
                      <CheckCircle className="h-3 w-3" /> Verificado
                    </span>
                  ) : (
                    <span className="text-muted-foreground text-xs" data-testid="badge-company-unverified">
                      Não verificado
                    </span>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-sm" data-testid="card-timeline">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Clock className="h-4 w-4 text-[#003467]" /> Linha do Tempo
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6 relative border-l-2 border-muted ml-2 pl-6 pb-2">
                {proposal.status === "accepted" && (
                  <div className="relative">
                    <div className="absolute -left-[31px] top-0 h-4 w-4 rounded-full border-4 border-white ring-2 ring-emerald-500 bg-emerald-500" />
                    <div className="text-sm font-bold text-foreground">Proposta Aceita</div>
                    <div className="text-xs text-muted-foreground">Status atualizado</div>
                  </div>
                )}
                {proposal.status === "rejected" && (
                  <div className="relative">
                    <div className="absolute -left-[31px] top-0 h-4 w-4 rounded-full border-4 border-white ring-2 ring-red-500 bg-red-500" />
                    <div className="text-sm font-bold text-foreground">Proposta Rejeitada</div>
                    <div className="text-xs text-muted-foreground">Status atualizado</div>
                  </div>
                )}
                {proposal.submittedAt && (
                  <div className="relative">
                    <div className="absolute -left-[31px] top-0 h-4 w-4 rounded-full border-4 border-white ring-2 ring-blue-500 bg-blue-500" />
                    <div className="text-sm font-bold text-foreground">Proposta Recebida</div>
                    <div className="text-xs text-muted-foreground">{formatDate(proposal.submittedAt)}</div>
                  </div>
                )}
                <div className="relative">
                  <div className="absolute -left-[31px] top-0 h-4 w-4 rounded-full border-4 border-white ring-2 ring-gray-400 bg-gray-400" />
                  <div className="text-sm font-medium text-foreground">Proposta Criada</div>
                  <div className="text-xs text-muted-foreground">{formatDate(proposal.createdAt)}</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-sm" data-testid="card-attachments">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Paperclip className="h-4 w-4 text-[#003467]" /> Anexos
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex items-center justify-between p-3 bg-muted/30 rounded-lg border border-dashed">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded bg-blue-50 flex items-center justify-center">
                      <FileText className="h-5 w-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">Proposta_Comercial.pdf</p>
                      <p className="text-xs text-muted-foreground">245 KB • Enviado em {formatDate(proposal.submittedAt || proposal.createdAt)}</p>
                    </div>
                  </div>
                  <Button variant="ghost" size="icon" className="h-8 w-8">
                    <Download className="h-4 w-4" />
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground text-center pt-2 italic">
                  Upload de arquivos em desenvolvimento
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {canNegotiate && (
        <div data-testid="section-ai-negotiation">
          <h2 className="text-lg font-heading font-semibold text-foreground flex items-center gap-2 mb-4">
            <Sparkles className="h-5 w-5 text-[#003467]" /> Negociação Assistida por IA
          </h2>
          <AINegotiationPanel proposalId={proposalId} />
        </div>
      )}

      <div data-testid="section-proposal-timeline">
        <ApprovalTimeline entityType="proposal" entityId={proposalId} />
      </div>
    </div>
  );
}
