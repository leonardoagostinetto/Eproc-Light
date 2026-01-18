import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { 
  Search, 
  Building2, 
  Filter, 
  Star, 
  Plus, 
  MapPin,
  Phone,
  Mail,
  Check
} from "lucide-react";
import { Link } from "wouter";
import { companiesApi } from "@/lib/api";

const DEMO_ORG_ID = "f99cef50-e6e8-477f-8b92-964a9de1d705";

export default function CatalogPage() {
  const [companies, setCompanies] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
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

    fetchCompanies();
  }, []);

  const filteredCompanies = companies.filter((company) => {
    if (searchTerm) {
      const search = searchTerm.toLowerCase();
      return (
        company.name.toLowerCase().includes(search) ||
        (company.category && company.category.toLowerCase().includes(search)) ||
        (company.location && company.location.toLowerCase().includes(search))
      );
    }
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-center gap-4">
        <div>
          <h1 className="text-3xl font-heading font-bold text-foreground" data-testid="text-catalog-title">Diretório de Fornecedores</h1>
          <p className="text-muted-foreground">Fornecedores homologados e cadastrados na plataforma.</p>
        </div>
        
        <Button className="bg-[#003467] text-white hover:bg-[#002850]" data-testid="button-add-supplier">
          <Plus className="mr-2 h-4 w-4" />
          Novo Fornecedor
        </Button>
      </div>

      <Card className="border-none shadow-sm bg-muted/30">
        <CardContent className="p-4 flex gap-4 items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              className="pl-9 bg-background border-none shadow-sm" 
              placeholder="Buscar fornecedor, categoria ou localização..."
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
                  {company.verified && (
                    <Badge className="bg-[#3DDE59] text-[#003467] hover:bg-[#3DDE59] border-none font-bold text-xs">
                      <Check className="h-3 w-3 mr-1" /> Verificado
                    </Badge>
                  )}
                </div>
              </CardHeader>
              
              <CardContent className="flex-1 space-y-3">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <MapPin className="h-4 w-4" />
                  <span>{company.location || "Local não informado"}</span>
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
                  <span className="text-sm font-medium">{company.cnpj || "N/A"}</span>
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
  );
}
