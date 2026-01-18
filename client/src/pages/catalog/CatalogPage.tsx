import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Search, 
  Building2, 
  Filter, 
  Star, 
  Plus, 
  MapPin,
  Phone,
  Mail,
  Check,
  FileText,
  Info
} from "lucide-react";
import { companiesApi } from "@/lib/api";
import { formatCNPJ, BRAZILIAN_STATES } from "@shared/fiscal";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { CNPJInput } from "@/components/ui/cnpj-input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const DEMO_ORG_ID = "f99cef50-e6e8-477f-8b92-964a9de1d705";

const FISCAL_REGIME_LABELS: Record<string, string> = {
  simples_nacional: "Simples Nacional",
  lucro_presumido: "Lucro Presumido",
  lucro_real: "Lucro Real",
};

const FISCAL_REGIME_COLORS: Record<string, string> = {
  simples_nacional: "bg-blue-100 text-blue-700 border-blue-200",
  lucro_presumido: "bg-amber-100 text-amber-700 border-amber-200",
  lucro_real: "bg-purple-100 text-purple-700 border-purple-200",
};

export default function CatalogPage() {
  const [companies, setCompanies] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    cnpj: "",
    cnpjValid: false,
    inscricaoEstadual: "",
    stateCode: "",
    fiscalRegime: "simples_nacional",
    category: "",
    email: "",
    phone: "",
    location: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchCompanies();
  }, []);

  async function fetchCompanies() {
    try {
      setLoading(true);
      const data = await companiesApi.list(DEMO_ORG_ID, { type: "supplier" });
      setCompanies(data as any[]);
    } catch (error) {
      console.error("Error fetching companies:", error);
    } finally {
      setLoading(false);
    }
  }

  const handleCreateCompany = async () => {
    if (!formData.name || !formData.cnpj || !formData.cnpjValid) return;
    
    setIsSubmitting(true);
    try {
      await companiesApi.create({
        organizationId: DEMO_ORG_ID,
        name: formData.name,
        type: "supplier",
        cnpj: formData.cnpj,
        inscricaoEstadual: formData.inscricaoEstadual || null,
        stateCode: formData.stateCode || null,
        fiscalRegime: formData.fiscalRegime,
        category: formData.category || null,
        email: formData.email || null,
        phone: formData.phone || null,
        location: formData.location || null,
      });
      setIsDialogOpen(false);
      setFormData({
        name: "",
        cnpj: "",
        cnpjValid: false,
        inscricaoEstadual: "",
        stateCode: "",
        fiscalRegime: "simples_nacional",
        category: "",
        email: "",
        phone: "",
        location: "",
      });
      fetchCompanies();
    } catch (error) {
      console.error("Error creating company:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredCompanies = companies.filter((company) => {
    if (searchTerm) {
      const search = searchTerm.toLowerCase();
      return (
        company.name.toLowerCase().includes(search) ||
        (company.category && company.category.toLowerCase().includes(search)) ||
        (company.location && company.location.toLowerCase().includes(search)) ||
        (company.cnpj && company.cnpj.includes(search))
      );
    }
    return true;
  });

  return (
    <TooltipProvider>
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          <div>
            <h1 className="text-3xl font-heading font-bold text-foreground" data-testid="text-catalog-title">Diretório de Fornecedores</h1>
            <p className="text-muted-foreground">Fornecedores homologados e cadastrados na plataforma.</p>
          </div>
          
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-[#003467] text-white hover:bg-[#002850]" data-testid="button-add-supplier">
                <Plus className="mr-2 h-4 w-4" />
                Novo Fornecedor
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[600px]">
              <DialogHeader>
                <DialogTitle className="text-[#003467]">Cadastrar Novo Fornecedor</DialogTitle>
                <DialogDescription>
                  Preencha os dados fiscais e informações do fornecedor.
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

                <div className="grid grid-cols-2 gap-4">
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
                  disabled={!formData.name || !formData.cnpjValid || isSubmitting}
                  className="bg-[#003467] text-white hover:bg-[#002850]"
                  data-testid="button-save-company"
                >
                  {isSubmitting ? "Salvando..." : "Cadastrar Fornecedor"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        <Card className="border-none shadow-sm bg-muted/30">
          <CardContent className="p-4 flex gap-4 items-center">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input 
                className="pl-9 bg-background border-none shadow-sm" 
                placeholder="Buscar fornecedor, categoria, localização ou CNPJ..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                data-testid="input-search"
              />
            </div>
            <Button variant="outline" className="gap-2" data-testid="button-filters">
              <Filter className="h-4 w-4" /> Filtros
            </Button>
          </CardContent>
        </Card>

        {loading ? (
          <div className="text-center py-12 text-muted-foreground">
            Carregando fornecedores...
          </div>
        ) : filteredCompanies.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            Nenhum fornecedor encontrado
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCompanies.map((company) => (
              <Card key={company.id} className="group hover:shadow-lg transition-all border-none shadow-sm overflow-hidden flex flex-col" data-testid={`card-company-${company.id}`}>
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-lg bg-[#003467]/10 flex items-center justify-center">
                        <Building2 className="h-6 w-6 text-[#003467]" />
                      </div>
                      <div>
                        <CardTitle className="text-lg group-hover:text-[#003467] transition-colors" data-testid={`text-company-name-${company.id}`}>
                          {company.name}
                        </CardTitle>
                        <p className="text-xs text-muted-foreground">{company.category || "Não categorizado"}</p>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      {company.verified && (
                        <Badge className="bg-[#3DDE59] text-[#003467] hover:bg-[#3DDE59] border-none font-bold text-xs">
                          <Check className="h-3 w-3 mr-1" /> Verificado
                        </Badge>
                      )}
                      {company.fiscalRegime && (
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Badge 
                              variant="outline" 
                              className={`text-xs cursor-help ${FISCAL_REGIME_COLORS[company.fiscalRegime] || "bg-gray-100 text-gray-700"}`}
                              data-testid={`badge-fiscal-regime-${company.id}`}
                            >
                              <FileText className="h-3 w-3 mr-1" />
                              {company.fiscalRegime === "simples_nacional" ? "SN" : 
                               company.fiscalRegime === "lucro_presumido" ? "LP" : 
                               company.fiscalRegime === "lucro_real" ? "LR" : ""}
                            </Badge>
                          </TooltipTrigger>
                          <TooltipContent>
                            <p className="font-medium">{FISCAL_REGIME_LABELS[company.fiscalRegime] || company.fiscalRegime}</p>
                            <p className="text-xs text-muted-foreground">Regime Tributário</p>
                          </TooltipContent>
                        </Tooltip>
                      )}
                    </div>
                  </div>
                </CardHeader>
                
                <CardContent className="flex-1 space-y-3">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <MapPin className="h-4 w-4" />
                    <span>
                      {company.location || "Local não informado"}
                      {company.stateCode && ` - ${company.stateCode}`}
                    </span>
                  </div>
                  
                  {company.email && (
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Mail className="h-4 w-4" />
                      <span className="truncate">{company.email}</span>
                    </div>
                  )}
                  
                  {company.phone && (
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Phone className="h-4 w-4" />
                      <span>{company.phone}</span>
                    </div>
                  )}

                  {company.inscricaoEstadual && (
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <div className="flex items-center gap-1 cursor-help">
                            <Info className="h-4 w-4" />
                            <span>IE: {company.inscricaoEstadual}</span>
                          </div>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>Inscrição Estadual</p>
                        </TooltipContent>
                      </Tooltip>
                    </div>
                  )}

                  <div className="flex items-center gap-2 pt-2">
                    <div className="flex text-amber-400">
                      {[...Array(5)].map((_, i) => (
                        <Star 
                          key={i} 
                          className={`h-4 w-4 ${i < Math.floor(Number(company.rating || 0)) ? 'fill-current' : ''}`} 
                        />
                      ))}
                    </div>
                    <span className="text-sm font-medium">{Number(company.rating || 0).toFixed(1)}</span>
                  </div>
                </CardContent>
                
                <CardFooter className="p-4 pt-0 flex items-center justify-between border-t bg-muted/10">
                  <div className="flex flex-col">
                    <span className="text-xs text-muted-foreground">CNPJ</span>
                    <span className="text-sm font-medium font-mono" data-testid={`text-cnpj-${company.id}`}>
                      {company.cnpj ? formatCNPJ(company.cnpj) : "N/A"}
                    </span>
                  </div>
                  <Button size="sm" variant="outline" className="hover:bg-[#003467] hover:text-white transition-all" data-testid={`button-view-${company.id}`}>
                    Ver Detalhes
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        )}

        <div className="flex items-center justify-between pt-4">
          <p className="text-sm text-muted-foreground">
            {filteredCompanies.length} fornecedores encontrados
          </p>
        </div>
      </div>
    </TooltipProvider>
  );
}
