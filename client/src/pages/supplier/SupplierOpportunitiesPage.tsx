import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Search, 
  Filter, 
  MapPin, 
  Clock, 
  Tag, 
  ArrowRight,
  Package,
  Loader2,
  Bell,
  RefreshCw,
  Globe,
  Lock
} from "lucide-react";
import { useLocation } from "wouter";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";

interface Opportunity {
  id: string;
  code: string;
  title: string;
  description: string | null;
  type: string;
  visibility: string;
  deadline: string | null;
  deliveryLocation: string | null;
  publishedAt: string | null;
  buyerName: string;
  itemCount: number;
  totalVolume: number;
  categories: string[];
}

interface AlertPreferences {
  id?: string;
  categories: string[];
  regions: string[];
  types: string[];
  minVolume?: number;
  maxVolume?: number;
  active: boolean;
}

const CATEGORIES = [
  "IT Hardware",
  "Software",
  "Serviços",
  "Segurança",
  "Infraestrutura",
  "Consultoria",
  "Suprimentos",
  "Equipamentos",
];

const REGIONS = [
  "São Paulo, SP",
  "Rio de Janeiro, RJ",
  "Minas Gerais, MG",
  "Bahia, BA",
  "Paraná, PR",
  "Rio Grande do Sul, RS",
  "Pernambuco, PE",
  "Ceará, CE",
  "Remoto",
  "Híbrido",
];

const TYPES = [
  { value: "rfp", label: "RFP - Proposta" },
  { value: "rfq", label: "RFQ - Cotação" },
  { value: "rfi", label: "RFI - Informação" },
];

export default function SupplierOpportunitiesPage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [regionFilter, setRegionFilter] = useState("");
  
  const [alertDialogOpen, setAlertDialogOpen] = useState(false);
  const [alertPrefs, setAlertPrefs] = useState<AlertPreferences>({
    categories: [],
    regions: [],
    types: [],
    active: true,
  });
  const [savingAlerts, setSavingAlerts] = useState(false);

  const fetchOpportunities = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.append("search", search);
      if (typeFilter) params.append("type", typeFilter);
      if (regionFilter) params.append("region", regionFilter);
      
      const response = await fetch(`/api/supplier/opportunities?${params}`, {
        credentials: "include",
      });
      
      if (response.ok) {
        const data = await response.json();
        setOpportunities(data.opportunities);
        setTotal(data.total);
      }
    } catch (error) {
      console.error("Error fetching opportunities:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchAlertPreferences = async () => {
    try {
      const response = await fetch("/api/supplier/alert-preferences", {
        credentials: "include",
      });
      if (response.ok) {
        const data = await response.json();
        if (data) {
          setAlertPrefs({
            categories: data.categories || [],
            regions: data.regions || [],
            types: data.types || [],
            minVolume: data.minVolume,
            maxVolume: data.maxVolume,
            active: data.active ?? true,
          });
        }
      }
    } catch (error) {
      console.error("Error fetching alert preferences:", error);
    }
  };

  const saveAlertPreferences = async () => {
    setSavingAlerts(true);
    try {
      const response = await fetch("/api/supplier/alert-preferences", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(alertPrefs),
      });
      
      if (response.ok) {
        toast({
          title: "Preferências salvas",
          description: "Você receberá alertas sobre novas oportunidades compatíveis.",
        });
        setAlertDialogOpen(false);
      }
    } catch (error) {
      console.error("Error saving alert preferences:", error);
      toast({
        title: "Erro ao salvar",
        description: "Não foi possível salvar suas preferências.",
        variant: "destructive",
      });
    } finally {
      setSavingAlerts(false);
    }
  };

  useEffect(() => {
    fetchOpportunities();
    fetchAlertPreferences();
  }, []);

  useEffect(() => {
    const debounce = setTimeout(() => {
      fetchOpportunities();
    }, 300);
    return () => clearTimeout(debounce);
  }, [search, typeFilter, regionFilter]);

  const formatDeadline = (deadline: string | null) => {
    if (!deadline) return "Sem prazo definido";
    const date = new Date(deadline);
    const now = new Date();
    const diff = date.getTime() - now.getTime();
    const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
    
    if (days < 0) return "Encerrado";
    if (days === 0) return "Último dia";
    if (days === 1) return "1 dia restante";
    if (days <= 7) return `${days} dias restantes`;
    return `${Math.ceil(days / 7)} semanas restantes`;
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case "rfp": return "RFP";
      case "rfq": return "RFQ";
      case "rfi": return "RFI";
      default: return type.toUpperCase();
    }
  };

  const toggleArrayItem = (array: string[], item: string, setArray: (arr: string[]) => void) => {
    if (array.includes(item)) {
      setArray(array.filter(i => i !== item));
    } else {
      setArray([...array, item]);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-heading font-bold text-[#003467]" data-testid="page-title">Oportunidades</h1>
          <p className="text-muted-foreground">Encontre e participe de novas concorrências compatíveis com seu perfil.</p>
        </div>
        <Dialog open={alertDialogOpen} onOpenChange={setAlertDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-[#3DDE59] text-[#003467] font-bold hover:bg-[#32c94d]" data-testid="configure-alerts-btn">
              <Bell className="h-4 w-4 mr-2" />
              Configurar Alertas
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Configurar Alertas de Oportunidades</DialogTitle>
              <DialogDescription>
                Receba notificações quando novas oportunidades compatíveis forem publicadas.
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-6 py-4">
              <div className="space-y-2">
                <Label>Tipos de Processo</Label>
                <div className="flex flex-wrap gap-2">
                  {TYPES.map((type) => (
                    <div key={type.value} className="flex items-center space-x-2">
                      <Checkbox
                        id={`type-${type.value}`}
                        checked={alertPrefs.types.includes(type.value)}
                        onCheckedChange={() => {
                          toggleArrayItem(alertPrefs.types, type.value, (arr) => 
                            setAlertPrefs({ ...alertPrefs, types: arr })
                          );
                        }}
                        data-testid={`alert-type-${type.value}`}
                      />
                      <label htmlFor={`type-${type.value}`} className="text-sm">{type.label}</label>
                    </div>
                  ))}
                </div>
              </div>
              
              <div className="space-y-2">
                <Label>Categorias de Interesse</Label>
                <div className="flex flex-wrap gap-2">
                  {CATEGORIES.map((cat) => (
                    <Badge
                      key={cat}
                      variant={alertPrefs.categories.includes(cat) ? "default" : "outline"}
                      className="cursor-pointer"
                      onClick={() => {
                        toggleArrayItem(alertPrefs.categories, cat, (arr) => 
                          setAlertPrefs({ ...alertPrefs, categories: arr })
                        );
                      }}
                      data-testid={`alert-category-${cat}`}
                    >
                      {cat}
                    </Badge>
                  ))}
                </div>
              </div>
              
              <div className="space-y-2">
                <Label>Regiões de Interesse</Label>
                <div className="flex flex-wrap gap-2">
                  {REGIONS.map((region) => (
                    <Badge
                      key={region}
                      variant={alertPrefs.regions.includes(region) ? "default" : "outline"}
                      className="cursor-pointer"
                      onClick={() => {
                        toggleArrayItem(alertPrefs.regions, region, (arr) => 
                          setAlertPrefs({ ...alertPrefs, regions: arr })
                        );
                      }}
                      data-testid={`alert-region-${region}`}
                    >
                      {region}
                    </Badge>
                  ))}
                </div>
              </div>
              
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="alert-active"
                  checked={alertPrefs.active}
                  onCheckedChange={(checked) => 
                    setAlertPrefs({ ...alertPrefs, active: !!checked })
                  }
                  data-testid="alert-active-checkbox"
                />
                <label htmlFor="alert-active" className="text-sm font-medium">
                  Alertas ativos
                </label>
              </div>
            </div>
            
            <DialogFooter>
              <Button variant="outline" onClick={() => setAlertDialogOpen(false)}>
                Cancelar
              </Button>
              <Button 
                onClick={saveAlertPreferences} 
                disabled={savingAlerts}
                className="bg-[#003467] hover:bg-[#002850]"
                data-testid="save-alerts-btn"
              >
                {savingAlerts && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                Salvar Preferências
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="border-none shadow-sm bg-muted/30">
        <CardContent className="p-4 flex flex-col md:flex-row gap-4 items-center">
          <div className="relative flex-1 w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              className="pl-9 bg-background border-none shadow-sm" 
              placeholder="Buscar por palavra-chave, categoria ou ID..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              data-testid="search-input"
            />
          </div>
          <div className="flex gap-2 w-full md:w-auto">
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-[140px] bg-background border-transparent shadow-sm" data-testid="type-filter">
                <Tag className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Tipo" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos os tipos</SelectItem>
                {TYPES.map((type) => (
                  <SelectItem key={type.value} value={type.value}>{type.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            
            <Select value={regionFilter} onValueChange={setRegionFilter}>
              <SelectTrigger className="w-[160px] bg-background border-transparent shadow-sm" data-testid="region-filter">
                <MapPin className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Região" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas regiões</SelectItem>
                {REGIONS.map((region) => (
                  <SelectItem key={region} value={region}>{region}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            
            <Button 
              variant="outline" 
              size="icon" 
              onClick={fetchOpportunities}
              className="bg-background border-transparent shadow-sm"
              data-testid="refresh-btn"
            >
              <RefreshCw className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-[#003467]" />
        </div>
      ) : opportunities.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <Package className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold text-[#003467]">Nenhuma oportunidade encontrada</h3>
            <p className="text-muted-foreground max-w-md">
              {search || typeFilter || regionFilter
                ? "Tente ajustar seus filtros para encontrar mais oportunidades."
                : "Não há oportunidades publicadas no momento. Configure seus alertas para ser notificado."}
            </p>
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              Mostrando {opportunities.length} de {total} oportunidades
            </p>
          </div>
          
          <div className="grid gap-4" data-testid="opportunities-list">
            {opportunities.map((item) => (
              <Card 
                key={item.id} 
                className="group hover:shadow-md transition-all border-l-4 border-l-transparent hover:border-l-[#3DDE59]"
                data-testid={`opportunity-card-${item.code}`}
              >
                <CardContent className="p-6">
                  <div className="flex flex-col md:flex-row gap-6 justify-between">
                    <div className="flex-1 space-y-3">
                      <div className="flex items-center gap-2 flex-wrap">
                        <Badge variant="outline" className="border-[#003467] text-[#003467] bg-blue-50/50">
                          {item.code}
                        </Badge>
                        <Badge variant="secondary" className={`
                          ${item.type === "rfp" ? "bg-blue-100 text-blue-700" : ""}
                          ${item.type === "rfq" ? "bg-green-100 text-green-700" : ""}
                          ${item.type === "rfi" ? "bg-amber-100 text-amber-700" : ""}
                        `}>
                          {getTypeLabel(item.type)}
                        </Badge>
                        <Badge 
                          variant="secondary" 
                          className={item.visibility === "public" 
                            ? "bg-emerald-100 text-emerald-700" 
                            : "bg-orange-100 text-orange-700"
                          }
                          data-testid={`badge-visibility-${item.id}`}
                        >
                          {item.visibility === "public" 
                            ? <><Globe className="h-3 w-3 mr-1 inline" />Aberta</> 
                            : <><Lock className="h-3 w-3 mr-1 inline" />Privada</>
                          }
                        </Badge>
                        {item.categories.slice(0, 2).map((cat) => (
                          <Badge key={cat} variant="secondary" className="bg-gray-100 text-gray-600">
                            {cat}
                          </Badge>
                        ))}
                        {item.categories.length > 2 && (
                          <Badge variant="secondary" className="bg-gray-100 text-gray-600">
                            +{item.categories.length - 2}
                          </Badge>
                        )}
                      </div>
                      
                      <div>
                        <h3 className="text-xl font-bold text-[#003467] group-hover:text-[#3DDE59] transition-colors">
                          {item.title}
                        </h3>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
                          <span className="font-medium text-foreground">{item.buyerName}</span>
                          {item.deliveryLocation && (
                            <>
                              <span>•</span>
                              <span className="flex items-center gap-1">
                                <MapPin className="h-3 w-3" /> {item.deliveryLocation}
                              </span>
                            </>
                          )}
                          {item.itemCount > 0 && (
                            <>
                              <span>•</span>
                              <span className="flex items-center gap-1">
                                <Package className="h-3 w-3" /> {item.itemCount} {item.itemCount === 1 ? "item" : "itens"}
                              </span>
                            </>
                          )}
                        </div>
                      </div>

                      {item.description && (
                        <p className="text-muted-foreground text-sm line-clamp-2">
                          {item.description}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-col items-end justify-between gap-4 min-w-[200px]">
                      <div className="text-right">
                        <div className="text-sm text-muted-foreground mb-1">Prazo para envio</div>
                        <div className={`flex items-center justify-end gap-1.5 font-medium px-2 py-1 rounded ${
                          formatDeadline(item.deadline).includes("Encerrado") 
                            ? "text-red-600 bg-red-50" 
                            : formatDeadline(item.deadline).includes("dia")
                              ? "text-amber-600 bg-amber-50"
                              : "text-green-600 bg-green-50"
                        }`}>
                          <Clock className="h-4 w-4" /> {formatDeadline(item.deadline)}
                        </div>
                      </div>
                       
                      <Button 
                        onClick={() => setLocation(`/supplier/opportunities/${item.id}`)}
                        className="w-full md:w-auto gap-2 bg-[#003467] hover:bg-[#002850] text-white font-semibold shadow-sm group-hover:bg-[#3DDE59] group-hover:text-[#003467] transition-all"
                        data-testid={`view-opportunity-${item.code}`}
                      >
                        Ver Detalhes <ArrowRight className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
