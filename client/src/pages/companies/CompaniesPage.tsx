import { useState } from "react";
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle,
  CardDescription,
  CardFooter
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
  Plus, 
  Filter, 
  Search,
  MapPin,
  Star,
  MoreVertical,
  Building,
  Mail,
  Phone,
  CheckCircle2,
  ShieldAlert,
  FileText,
  Info
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Progress } from "@/components/ui/progress";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { CNPJInput } from "@/components/ui/cnpj-input";
import { formatCNPJ, BRAZILIAN_STATES } from "@shared/fiscal";

const FISCAL_REGIME_LABELS: Record<string, string> = {
  simples_nacional: "Simples Nacional",
  lucro_presumido: "Lucro Presumido",
  lucro_real: "Lucro Real",
};

const FISCAL_REGIME_COLORS: Record<string, string> = {
  simples_nacional: "bg-blue-50 text-blue-700 border-blue-200",
  lucro_presumido: "bg-amber-50 text-amber-700 border-amber-200",
  lucro_real: "bg-purple-50 text-purple-700 border-purple-200",
};

const companiesData = [
  { id: 1, name: "TechCorp Inc.", type: "Fornecedor", category: "Hardware TI", rating: 4.8, location: "São Paulo, SP", status: "Ativo", verified: true, cnpj: "12345678000190", stateCode: "SP", inscricaoEstadual: "123456789", fiscalRegime: "lucro_real" },
  { id: 2, name: "Global Logistics Solutions", type: "Fornecedor", category: "Logística", rating: 4.2, location: "Rio de Janeiro, RJ", status: "Ativo", verified: true, cnpj: "98765432000187", stateCode: "RJ", inscricaoEstadual: "987654321", fiscalRegime: "lucro_presumido" },
  { id: 3, name: "OfficeDepot Enterprise", type: "Fornecedor", category: "Suprimentos Escritório", rating: 4.5, location: "Belo Horizonte, MG", status: "Ativo", verified: true, cnpj: "11223344000155", stateCode: "MG", inscricaoEstadual: "112233445", fiscalRegime: "simples_nacional" },
  { id: 4, name: "SecureOne Systems", type: "Fornecedor", category: "Segurança", rating: 4.9, location: "Curitiba, PR", status: "Pendente", verified: false, cnpj: "55667788000122", stateCode: "PR", inscricaoEstadual: "", fiscalRegime: "simples_nacional" },
  { id: 5, name: "Creative Minds Agency", type: "Fornecedor", category: "Marketing", rating: 4.0, location: "Porto Alegre, RS", status: "Ativo", verified: true, cnpj: "99887766000111", stateCode: "RS", inscricaoEstadual: "998877665", fiscalRegime: "lucro_presumido" },
  { id: 6, name: "Green Energy Co", type: "Fornecedor", category: "Utilidades", rating: 3.8, location: "Salvador, BA", status: "Probation", verified: true, cnpj: "33221100000199", stateCode: "BA", inscricaoEstadual: "332211009", fiscalRegime: "lucro_real" },
  { id: 7, name: "Acme Manufacturing", type: "Comprador", category: "Manufatura", rating: 0, location: "Recife, PE", status: "Ativo", verified: true, cnpj: "44556677000188", stateCode: "PE", inscricaoEstadual: "445566778", fiscalRegime: "lucro_real" },
  { id: 8, name: "CloudNine Servers", type: "Fornecedor", category: "Hospedagem", rating: 4.7, location: "Brasília, DF", status: "Ativo", verified: true, cnpj: "77889900000177", stateCode: "DF", inscricaoEstadual: "778899007", fiscalRegime: "simples_nacional" },
];

export default function CompaniesPage() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    cnpj: "",
    cnpjValid: false,
    inscricaoEstadual: "",
    stateCode: "",
    fiscalRegime: "simples_nacional",
    category: "",
    type: "supplier",
    email: "",
    phone: "",
    location: "",
  });

  const handleCreateCompany = () => {
    console.log("Creating company:", formData);
    setIsDialogOpen(false);
    setFormData({
      name: "",
      cnpj: "",
      cnpjValid: false,
      inscricaoEstadual: "",
      stateCode: "",
      fiscalRegime: "simples_nacional",
      category: "",
      type: "supplier",
      email: "",
      phone: "",
      location: "",
    });
  };

  return (
    <TooltipProvider>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-heading font-bold text-foreground" data-testid="text-companies-title">Diretório de Empresas</h1>
            <p className="text-muted-foreground">Gerencie sua rede de fornecedores e parceiros de negócio.</p>
          </div>
          <div className="flex items-center gap-2">
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button className="bg-[#003467] text-white hover:bg-[#002850] gap-2 shadow-md" data-testid="button-add-company">
                  <Plus className="h-4 w-4" /> Adicionar Empresa
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[600px]">
                <DialogHeader>
                  <DialogTitle className="text-[#003467]">Cadastrar Nova Empresa</DialogTitle>
                  <DialogDescription>
                    Preencha os dados fiscais e informações da empresa.
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="name">Nome da Empresa *</Label>
                      <Input
                        id="name"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder="Razão Social"
                        data-testid="input-company-name"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="cnpj">CNPJ *</Label>
                      <CNPJInput
                        value={formData.cnpj}
                        onChange={(value, isValid) => setFormData({ ...formData, cnpj: value, cnpjValid: isValid })}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="type">Tipo</Label>
                      <Select
                        value={formData.type}
                        onValueChange={(value) => setFormData({ ...formData, type: value })}
                      >
                        <SelectTrigger data-testid="select-company-type">
                          <SelectValue placeholder="Selecione o tipo" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="supplier">Fornecedor</SelectItem>
                          <SelectItem value="buyer">Comprador</SelectItem>
                          <SelectItem value="both">Ambos</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="category">Categoria</Label>
                      <Input
                        id="category"
                        value={formData.category}
                        onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                        placeholder="Ex: Hardware TI"
                        data-testid="input-category"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="stateCode">Estado (UF)</Label>
                      <Select
                        value={formData.stateCode}
                        onValueChange={(value) => setFormData({ ...formData, stateCode: value })}
                      >
                        <SelectTrigger data-testid="select-state-code">
                          <SelectValue placeholder="Selecione o estado" />
                        </SelectTrigger>
                        <SelectContent>
                          {Object.entries(BRAZILIAN_STATES).map(([code, state]) => (
                            <SelectItem key={code} value={code}>
                              {code} - {state.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="inscricaoEstadual">Inscrição Estadual</Label>
                      <Input
                        id="inscricaoEstadual"
                        value={formData.inscricaoEstadual}
                        onChange={(e) => setFormData({ ...formData, inscricaoEstadual: e.target.value })}
                        placeholder="Número da IE"
                        data-testid="input-inscricao-estadual"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="fiscalRegime">Regime Tributário</Label>
                    <Select
                      value={formData.fiscalRegime}
                      onValueChange={(value) => setFormData({ ...formData, fiscalRegime: value })}
                    >
                      <SelectTrigger data-testid="select-fiscal-regime">
                        <SelectValue placeholder="Selecione o regime" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="simples_nacional">Simples Nacional</SelectItem>
                        <SelectItem value="lucro_presumido">Lucro Presumido</SelectItem>
                        <SelectItem value="lucro_real">Lucro Real</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="location">Localização</Label>
                    <Input
                      id="location"
                      value={formData.location}
                      onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                      placeholder="Cidade, Estado"
                      data-testid="input-location"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="email">E-mail</Label>
                      <Input
                        id="email"
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        placeholder="contato@empresa.com"
                        data-testid="input-email"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="phone">Telefone</Label>
                      <Input
                        id="phone"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        placeholder="(11) 99999-9999"
                        data-testid="input-phone"
                      />
                    </div>
                  </div>
                </div>
                <DialogFooter>
                  <Button 
                    variant="outline" 
                    onClick={() => setIsDialogOpen(false)}
                    data-testid="button-cancel"
                  >
                    Cancelar
                  </Button>
                  <Button 
                    onClick={handleCreateCompany}
                    disabled={!formData.name || !formData.cnpjValid}
                    className="bg-[#003467] text-white hover:bg-[#002850]"
                    data-testid="button-save-company"
                  >
                    Cadastrar Empresa
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-4 rounded-lg border shadow-sm">
          <div className="relative w-full md:w-96">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Buscar por nome, categoria ou CNPJ..." className="pl-9 bg-slate-50 border-slate-200" data-testid="input-search" />
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" className="gap-2 text-[#003467] border-[#003467]/20 hover:bg-[#003467]/5" data-testid="button-filters">
              <Filter className="h-4 w-4" /> Filtros
            </Button>
            <Button variant="ghost" className="text-muted-foreground">Ver Todas</Button>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {companiesData.map((company) => (
            <Card key={company.id} className="group hover:shadow-lg transition-all duration-300 border-slate-200 overflow-hidden relative" data-testid={`card-company-${company.id}`}>
              <div className="absolute top-3 right-3 z-10 flex flex-col gap-1 items-end">
                {company.status === "Pendente" && (
                  <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200 gap-1">
                    <ShieldAlert className="h-3 w-3" /> Pendente
                  </Badge>
                )}
                {company.verified && (
                  <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200 gap-1">
                    <CheckCircle2 className="h-3 w-3" /> Verificado
                  </Badge>
                )}
                {company.fiscalRegime && (
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Badge 
                        variant="outline" 
                        className={`gap-1 cursor-help ${FISCAL_REGIME_COLORS[company.fiscalRegime]}`}
                        data-testid={`badge-fiscal-regime-${company.id}`}
                      >
                        <FileText className="h-3 w-3" />
                        {company.fiscalRegime === "simples_nacional" ? "SN" : 
                         company.fiscalRegime === "lucro_presumido" ? "LP" : 
                         company.fiscalRegime === "lucro_real" ? "LR" : ""}
                      </Badge>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p className="font-medium">{FISCAL_REGIME_LABELS[company.fiscalRegime]}</p>
                      <p className="text-xs text-muted-foreground">Regime Tributário</p>
                    </TooltipContent>
                  </Tooltip>
                )}
              </div>
              
              <CardHeader className="pb-2 pt-6">
                <div className="flex justify-between items-start mb-4">
                  <div className="h-14 w-14 rounded-xl bg-[#003467] flex items-center justify-center text-white font-bold text-xl shadow-sm">
                    {company.name.substring(0, 2).toUpperCase()}
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8 -mr-2 text-muted-foreground hover:text-[#003467]">
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem>Ver Perfil Completo</DropdownMenuItem>
                      <DropdownMenuItem>Histórico de Pedidos</DropdownMenuItem>
                      <DropdownMenuItem className="text-destructive">Bloquear Fornecedor</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
                
                <CardTitle className="text-lg leading-tight text-[#003467] group-hover:text-[#3DDE59] transition-colors" data-testid={`text-company-name-${company.id}`}>
                  {company.name}
                </CardTitle>
                <CardDescription className="flex items-center gap-1.5 mt-1">
                  <Building className="h-3.5 w-3.5 text-muted-foreground" /> {company.category}
                </CardDescription>
              </CardHeader>
              
              <CardContent className="pb-2 space-y-3">
                <div className="flex items-center justify-between text-sm py-2 border-t border-b border-slate-50">
                  <div className="flex items-center text-muted-foreground">
                    <MapPin className="h-3.5 w-3.5 mr-1.5 text-slate-400" /> 
                    {company.location}
                    {company.stateCode && <span className="ml-1 font-medium text-[#003467]">({company.stateCode})</span>}
                  </div>
                </div>

                <div className="space-y-2 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">CNPJ</span>
                    <span className="font-mono text-xs text-[#003467]" data-testid={`text-cnpj-${company.id}`}>
                      {formatCNPJ(company.cnpj)}
                    </span>
                  </div>
                  
                  {company.inscricaoEstadual && (
                    <div className="flex items-center justify-between">
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide cursor-help flex items-center gap-1">
                            <Info className="h-3 w-3" /> IE
                          </span>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>Inscrição Estadual</p>
                        </TooltipContent>
                      </Tooltip>
                      <span className="font-mono text-xs">{company.inscricaoEstadual}</span>
                    </div>
                  )}
                </div>
                
                <div className="flex items-center justify-between pt-2">
                  <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Reputação</span>
                  {company.rating > 0 ? (
                    <div className="flex items-center font-bold text-sm text-[#003467]">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400 mr-1.5" />
                      {company.rating.toFixed(1)}
                    </div>
                  ) : (
                    <span className="text-xs text-muted-foreground">Sem avaliação</span>
                  )}
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>Score de Qualidade</span>
                    <span className="font-medium text-[#003467]">85/100</span>
                  </div>
                  <Progress value={85} className="h-1.5 bg-slate-100" />
                </div>
              </CardContent>
              
              <CardFooter className="pt-2 pb-4 mt-2 grid grid-cols-2 gap-2">
                <Button variant="outline" size="sm" className="w-full text-xs border-slate-200 hover:bg-slate-50 hover:text-[#003467]" data-testid={`button-email-${company.id}`}>
                  <Mail className="h-3.5 w-3.5 mr-2" /> Email
                </Button>
                <Button variant="outline" size="sm" className="w-full text-xs border-slate-200 hover:bg-slate-50 hover:text-[#003467]" data-testid={`button-phone-${company.id}`}>
                  <Phone className="h-3.5 w-3.5 mr-2" /> Ligar
                </Button>
              </CardFooter>
            </Card>
          ))}

          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" className="h-full min-h-[320px] flex flex-col gap-4 border-dashed border-2 border-slate-300 hover:border-[#003467] hover:bg-slate-50 transition-all rounded-xl" data-testid="button-add-company-card">
                <div className="h-16 w-16 rounded-full bg-slate-100 flex items-center justify-center group-hover:bg-[#003467]/10 transition-colors">
                  <Plus className="h-8 w-8 text-slate-400 group-hover:text-[#003467]" />
                </div>
                <div className="text-center">
                  <h3 className="font-bold text-lg text-[#003467]">Adicionar Empresa</h3>
                  <p className="text-sm text-muted-foreground">Cadastrar novo fornecedor ou parceiro</p>
                </div>
              </Button>
            </DialogTrigger>
          </Dialog>
        </div>
      </div>
    </TooltipProvider>
  );
}
