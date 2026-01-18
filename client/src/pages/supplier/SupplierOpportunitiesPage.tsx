import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Search, 
  Filter, 
  MapPin, 
  Clock, 
  Tag, 
  ChevronRight,
  ArrowRight
} from "lucide-react";

const opportunities = [
  { 
    id: "RFP-2026-891", 
    title: "Aquisição de Servidores Rack Alta Performance", 
    buyer: "Ahlex Brasil Ltda.",
    category: "IT Hardware", 
    location: "São Paulo, SP",
    deadline: "2 dias restantes", 
    status: "Open",
    description: "Solicitação de propostas para fornecimento de 50 servidores rack para expansão de data center local." 
  },
  { 
    id: "RFQ-2026-894", 
    title: "Licenciamento Microsoft 365 Enterprise", 
    buyer: "Ahlex Global",
    category: "Software", 
    location: "Remoto",
    deadline: "5 dias restantes", 
    status: "Open",
    description: "Renovação de 1.500 licenças E3 e E5 com suporte premium incluso." 
  },
  { 
    id: "RFP-2026-902", 
    title: "Consultoria de Migração Cloud AWS", 
    buyer: "Ahlex USA Inc.",
    category: "Serviços", 
    location: "Híbrido",
    deadline: "1 semana restante", 
    status: "Open",
    description: "Serviços profissionais para migração de workload legado para AWS." 
  },
  { 
    id: "RFI-2026-915", 
    title: "Soluções de Cibersegurança AI-Driven", 
    buyer: "Ahlex Brasil Ltda.",
    category: "Segurança", 
    location: "Remoto",
    deadline: "3 dias restantes", 
    status: "Information Only",
    description: "Busca de mercado por soluções inovadoras de detecção de ameaças." 
  }
];

import { useLocation } from "wouter";

export default function SupplierOpportunitiesPage() {
  const [, setLocation] = useLocation();

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-heading font-bold text-[#003467]">Oportunidades</h1>
          <p className="text-muted-foreground">Encontre e participe de novas concorrências compatíveis com seu perfil.</p>
        </div>
        <Button className="bg-[#3DDE59] text-[#003467] font-bold hover:bg-[#32c94d]">
          Configurar Alertas
        </Button>
      </div>

      <Card className="border-none shadow-sm bg-muted/30">
        <CardContent className="p-4 flex flex-col md:flex-row gap-4 items-center">
          <div className="relative flex-1 w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input className="pl-9 bg-background border-none shadow-sm" placeholder="Buscar por palavra-chave, categoria ou ID..." />
          </div>
          <div className="flex gap-2 w-full md:w-auto">
             <Button variant="outline" className="flex-1 md:flex-none gap-2 bg-background border-transparent shadow-sm">
               <Tag className="h-4 w-4" /> Categoria
             </Button>
             <Button variant="outline" className="flex-1 md:flex-none gap-2 bg-background border-transparent shadow-sm">
               <MapPin className="h-4 w-4" /> Região
             </Button>
             <Button variant="outline" className="flex-1 md:flex-none gap-2 bg-background border-transparent shadow-sm">
               <Filter className="h-4 w-4" /> Filtros
             </Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4">
        {opportunities.map((item) => (
          <Card key={item.id} className="group hover:shadow-md transition-all border-l-4 border-l-transparent hover:border-l-[#3DDE59]">
            <CardContent className="p-6">
              <div className="flex flex-col md:flex-row gap-6 justify-between">
                <div className="flex-1 space-y-3">
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="border-[#003467] text-[#003467] bg-blue-50/50">
                      {item.id}
                    </Badge>
                    <Badge variant="secondary" className="bg-gray-100 text-gray-600">
                      {item.category}
                    </Badge>
                    {item.status === "Information Only" && (
                      <Badge variant="outline" className="border-amber-500 text-amber-600 bg-amber-50">
                        RFI
                      </Badge>
                    )}
                  </div>
                  
                  <div>
                    <h3 className="text-xl font-bold text-[#003467] group-hover:text-[#3DDE59] transition-colors">
                      {item.title}
                    </h3>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
                      <span className="font-medium text-foreground">{item.buyer}</span>
                      <span>•</span>
                      <span className="flex items-center gap-1"><MapPin className="h-3 w-3" /> {item.location}</span>
                    </div>
                  </div>

                  <p className="text-muted-foreground text-sm line-clamp-2">
                    {item.description}
                  </p>
                </div>

                <div className="flex flex-col items-end justify-between gap-4 min-w-[200px]">
                   <div className="text-right">
                      <div className="text-sm text-muted-foreground mb-1">Prazo para envio</div>
                      <div className="flex items-center justify-end gap-1.5 font-medium text-amber-600 bg-amber-50 px-2 py-1 rounded">
                         <Clock className="h-4 w-4" /> {item.deadline}
                      </div>
                   </div>
                   
                   <Button 
                     onClick={() => setLocation(`/supplier/opportunities/${item.id}`)}
                     className="w-full md:w-auto gap-2 bg-[#003467] hover:bg-[#002850] text-white font-semibold shadow-sm group-hover:bg-[#3DDE59] group-hover:text-[#003467] transition-all"
                   >
                     Ver Detalhes <ArrowRight className="h-4 w-4" />
                   </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
