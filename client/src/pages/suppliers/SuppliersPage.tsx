import { useState, useEffect } from "react";
import { 
  Card, 
  CardContent, 
  CardFooter
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
  Plus, 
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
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
import { companiesApi } from "@/lib/api";

const DEMO_ORG_ID = "f99cef50-e6e8-477f-8b92-964a9de1d705";

const FISCAL_REGIME_LABELS: Record<string, string> = {
  simples_nacional: "Simples Nacional",
  lucro_presumido: "Lucro Presumido",
  lucro_real: "Lucro Real",
};

const FISCAL_REGIME_ABBREV: Record<string, string> = {
  simples_nacional: "SN",
  lucro_presumido: "LP",
  lucro_real: "LR",
};

const FISCAL_REGIME_COLORS: Record<string, string> = {
  simples_nacional: "bg-blue-50 text-blue-700 border-blue-200",
  lucro_presumido: "bg-amber-50 text-amber-700 border-amber-200",
  lucro_real: "bg-purple-50 text-purple-700 border-purple-200",
};

export default function SuppliersPage() {
  const [suppliers, setSuppliers] = useState<any[]>([]);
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
    fetchSuppliers();
  }, []);

  async function fetchSuppliers() {
    try {
      setLoading(true);
      const data = await companiesApi.list(DEMO_ORG_ID, { type: "supplier" });
      setSuppliers(data as any[]);
    } catch (error) {
      console.error("Error fetching suppliers:", error);
    } finally {
      setLoading(false);
    }
  }

  const handleCreateSupplier = async () => {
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
      fetchSuppliers();
    } catch (error) {
      console.error("Error creating supplier:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredSuppliers = suppliers.filter(s => 
    s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (s.category && s.category.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (s.cnpj && s.cnpj.includes(searchTerm))
  );

  return (
    <TooltipProvider>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-heading font-bold text-foreground" data-testid="text-suppliers-title">
              Fornecedores
            </h1>
            <p className="text-muted-foreground">
              Gerencie sua rede de fornecedores homologados.
            </p>
          </div>

          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <Button 
              className="bg-[#003467] hover:bg-[#002850]"
              onClick={() => setIsDialogOpen(true)}
              data-testid="button-add-supplier"
            >
              <Plus className="mr-2 h-4 w-4" />
              Novo Fornecedor
            </Button>
            
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Cadastrar Novo Fornecedor</DialogTitle>
                <DialogDescription>
                  Preencha os dados do fornecedor. Campos com * são obrigatórios.
                </DialogDescription>
              </DialogHeader>

              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Razão Social *</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                      placeholder="Nome da empresa"
                      data-testid="input-supplier-name"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="cnpj">CNPJ *</Label>
                    <CNPJInput
                      value={formData.cnpj}
                      onChange={(value, isValid) => setFormData(prev => ({ ...prev, cnpj: value, cnpjValid: isValid }))}
                      data-testid="input-supplier-cnpj"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="stateCode">UF</Label>
                    <Select 
                      value={formData.stateCode} 
                      onValueChange={(value) => setFormData(prev => ({ ...prev, stateCode: value }))}
                    >
                      <SelectTrigger data-testid="select-supplier-state">
                        <SelectValue placeholder="Selecione" />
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
                      onChange={(e) => setFormData(prev => ({ ...prev, inscricaoEstadual: e.target.value }))}
                      placeholder="IE"
                      data-testid="input-supplier-ie"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="fiscalRegime">Regime Fiscal</Label>
                    <Select 
                      value={formData.fiscalRegime} 
                      onValueChange={(value) => setFormData(prev => ({ ...prev, fiscalRegime: value }))}
                    >
                      <SelectTrigger data-testid="select-supplier-regime">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="simples_nacional">Simples Nacional</SelectItem>
                        <SelectItem value="lucro_presumido">Lucro Presumido</SelectItem>
                        <SelectItem value="lucro_real">Lucro Real</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="category">Categoria</Label>
                    <Input
                      id="category"
                      value={formData.category}
                      onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
                      placeholder="Ex: Hardware TI, Mobiliário"
                      data-testid="input-supplier-category"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="location">Localização</Label>
                    <Input
                      id="location"
                      value={formData.location}
                      onChange={(e) => setFormData(prev => ({ ...prev, location: e.target.value }))}
                      placeholder="Cidade, Estado"
                      data-testid="input-supplier-location"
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
                      onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                      placeholder="contato@empresa.com.br"
                      data-testid="input-supplier-email"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">Telefone</Label>
                    <Input
                      id="phone"
                      value={formData.phone}
                      onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                      placeholder="(11) 99999-9999"
                      data-testid="input-supplier-phone"
                    />
                  </div>
                </div>
              </div>

              <DialogFooter>
                <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancelar
                </Button>
                <Button 
                  onClick={handleCreateSupplier}
                  disabled={!formData.name || !formData.cnpjValid || isSubmitting}
                  className="bg-[#003467] hover:bg-[#002850]"
                  data-testid="button-save-supplier"
                >
                  {isSubmitting ? "Salvando..." : "Salvar Fornecedor"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        <Card className="border-none shadow-sm bg-muted/30">
          <CardContent className="p-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input 
                className="pl-9 bg-background border-none shadow-sm" 
                placeholder="Buscar por nome, categoria ou CNPJ..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                data-testid="input-search-suppliers"
              />
            </div>
          </CardContent>
        </Card>

        {loading ? (
          <div className="text-center py-12 text-muted-foreground">
            Carregando fornecedores...
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredSuppliers.map((supplier) => (
              <Card 
                key={supplier.id} 
                className="border-none shadow-sm hover:shadow-md transition-shadow"
                data-testid={`card-supplier-${supplier.id}`}
              >
                <CardContent className="p-5">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-[#003467] flex items-center justify-center text-white font-bold">
                        {supplier.name.charAt(0)}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-bold text-lg">{supplier.name}</h3>
                          {supplier.verified && (
                            <CheckCircle2 className="h-4 w-4 text-[#3DDE59]" />
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground">{supplier.category || "Sem categoria"}</p>
                      </div>
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem>Ver Detalhes</DropdownMenuItem>
                        <DropdownMenuItem>Editar</DropdownMenuItem>
                        <DropdownMenuItem>Solicitar Cotação</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>

                  <div className="space-y-2 text-sm">
                    {supplier.cnpj && (
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <FileText className="h-4 w-4" />
                        <span className="font-mono">{formatCNPJ(supplier.cnpj)}</span>
                        {supplier.stateCode && (
                          <span className="text-xs">({supplier.stateCode})</span>
                        )}
                      </div>
                    )}

                    {supplier.location && (
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <MapPin className="h-4 w-4" />
                        <span>{supplier.location}</span>
                      </div>
                    )}

                    {supplier.email && (
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Mail className="h-4 w-4" />
                        <span>{supplier.email}</span>
                      </div>
                    )}

                    {supplier.phone && (
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Phone className="h-4 w-4" />
                        <span>{supplier.phone}</span>
                      </div>
                    )}
                  </div>
                </CardContent>

                <CardFooter className="p-4 pt-0 flex items-center justify-between border-t">
                  <div className="flex items-center gap-2">
                    {Number(supplier.rating) > 0 && (
                      <div className="flex items-center gap-1">
                        <Star className="h-4 w-4 text-amber-400 fill-amber-400" />
                        <span className="text-sm font-medium">{Number(supplier.rating).toFixed(1)}</span>
                      </div>
                    )}

                    {supplier.inscricaoEstadual && (
                      <Tooltip>
                        <TooltipTrigger>
                          <Badge variant="outline" className="text-xs">
                            IE: {supplier.inscricaoEstadual}
                          </Badge>
                        </TooltipTrigger>
                        <TooltipContent>Inscrição Estadual</TooltipContent>
                      </Tooltip>
                    )}
                  </div>

                  {supplier.fiscalRegime && (
                    <Tooltip>
                      <TooltipTrigger>
                        <Badge 
                          variant="outline" 
                          className={FISCAL_REGIME_COLORS[supplier.fiscalRegime] || ""}
                        >
                          {FISCAL_REGIME_ABBREV[supplier.fiscalRegime] || supplier.fiscalRegime}
                        </Badge>
                      </TooltipTrigger>
                      <TooltipContent>
                        {FISCAL_REGIME_LABELS[supplier.fiscalRegime] || supplier.fiscalRegime}
                      </TooltipContent>
                    </Tooltip>
                  )}
                </CardFooter>
              </Card>
            ))}

            {filteredSuppliers.length === 0 && !loading && (
              <div className="col-span-full text-center py-12 text-muted-foreground">
                <Building className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>Nenhum fornecedor encontrado.</p>
                <Button 
                  variant="link" 
                  onClick={() => setIsDialogOpen(true)}
                  className="text-[#003467]"
                >
                  Cadastrar novo fornecedor
                </Button>
              </div>
            )}
          </div>
        )}
      </div>
    </TooltipProvider>
  );
}
