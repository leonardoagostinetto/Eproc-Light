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
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  Plus, 
  Filter, 
  Search,
  MapPin,
  Star,
  MoreVertical,
  Building,
  Mail,
  Phone
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Progress } from "@/components/ui/progress";

const companiesData = [
  { id: 1, name: "TechCorp Inc.", type: "Fornecedor", category: "Hardware TI", rating: 4.8, location: "San Francisco, CA", status: "Ativo", verified: true },
  { id: 2, name: "Global Logistics Solutions", type: "Fornecedor", category: "Logística", rating: 4.2, location: "Miami, FL", status: "Ativo", verified: true },
  { id: 3, name: "OfficeDepot Enterprise", type: "Fornecedor", category: "Suprimentos Escritório", rating: 4.5, location: "Austin, TX", status: "Ativo", verified: true },
  { id: 4, name: "SecureOne Systems", type: "Fornecedor", category: "Segurança", rating: 4.9, location: "New York, NY", status: "Pendente", verified: false },
  { id: 5, name: "Creative Minds Agency", type: "Fornecedor", category: "Marketing", rating: 4.0, location: "Chicago, IL", status: "Ativo", verified: true },
  { id: 6, name: "Green Energy Co", type: "Fornecedor", category: "Utilidades", rating: 3.8, location: "Denver, CO", status: "Probation", verified: true },
  { id: 7, name: "Acme Manufacturing", type: "Comprador", category: "Manufatura", rating: 0, location: "Seattle, WA", status: "Ativo", verified: true },
  { id: 8, name: "CloudNine Servers", type: "Fornecedor", category: "Hospedagem", rating: 4.7, location: "Remoto", status: "Ativo", verified: true },
];

export default function CompaniesPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-heading font-bold text-foreground">Empresas</h1>
          <p className="text-muted-foreground">Gerencie seu diretório de fornecedores e parceiros.</p>
        </div>
        <div className="flex items-center gap-2">
           <Button className="gap-2 shadow-md">
             <Plus className="h-4 w-4" /> Adicionar Empresa
           </Button>
        </div>
      </div>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-card p-4 rounded-lg border shadow-sm">
         <div className="relative w-full md:w-96">
           <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
           <Input placeholder="Buscar empresas..." className="pl-9 bg-muted/30" />
         </div>
         <div className="flex items-center gap-2">
            <Button variant="outline" className="gap-2">
               <Filter className="h-4 w-4" /> Filtros
            </Button>
            <Button variant="outline">Ver Todas</Button>
         </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {companiesData.map((company) => (
          <Card key={company.id} className="group hover:shadow-lg transition-all duration-300 border-muted-foreground/10 overflow-hidden relative">
            {company.status === "Pendente" && (
               <div className="absolute top-0 right-0 h-2 w-2 bg-amber-500 rounded-full m-3 animate-pulse" />
            )}
            <CardHeader className="pb-2 pt-6">
              <div className="flex justify-between items-start">
                <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center text-primary font-bold text-lg mb-2">
                  {company.name.substring(0, 2).toUpperCase()}
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-8 w-8 -mr-2">
                      <MoreVertical className="h-4 w-4 text-muted-foreground" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem>Ver Perfil</DropdownMenuItem>
                    <DropdownMenuItem>Editar Detalhes</DropdownMenuItem>
                    <DropdownMenuTrigger className="text-destructive">Desativar</DropdownMenuTrigger>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
              <CardTitle className="text-lg leading-tight group-hover:text-primary transition-colors">
                {company.name}
              </CardTitle>
              <CardDescription className="flex items-center gap-1">
                <Building className="h-3 w-3" /> {company.category}
              </CardDescription>
            </CardHeader>
            <CardContent className="pb-2">
              <div className="space-y-3">
                <div className="flex items-center justify-between text-sm">
                   <div className="flex items-center text-muted-foreground">
                      <MapPin className="h-3 w-3 mr-1" /> {company.location}
                   </div>
                </div>
                
                <div className="flex items-center justify-between">
                   <Badge variant={company.type === 'Fornecedor' ? 'default' : 'secondary'} className="font-normal">
                      {company.type}
                   </Badge>
                   {company.rating > 0 && (
                     <div className="flex items-center font-medium text-sm">
                       <Star className="h-3 w-3 fill-amber-400 text-amber-400 mr-1" />
                       {company.rating}
                     </div>
                   )}
                </div>

                <div className="pt-2">
                  <div className="flex justify-between text-xs text-muted-foreground mb-1">
                    <span>Conclusão do Perfil</span>
                    <span>85%</span>
                  </div>
                  <Progress value={85} className="h-1.5" />
                </div>
              </div>
            </CardContent>
            <CardFooter className="pt-2 pb-4 border-t bg-muted/10 mt-2">
               <div className="flex justify-between w-full">
                  <Button variant="ghost" size="sm" className="h-8 w-full text-xs text-muted-foreground hover:text-foreground">
                    <Mail className="h-3 w-3 mr-1.5" /> Contato
                  </Button>
                  <div className="w-px h-4 bg-border my-auto mx-1" />
                  <Button variant="ghost" size="sm" className="h-8 w-full text-xs text-muted-foreground hover:text-foreground">
                    <Phone className="h-3 w-3 mr-1.5" /> Ligar
                  </Button>
               </div>
            </CardFooter>
          </Card>
        ))}

        {/* Add New Card Placeholder */}
        <Button variant="outline" className="h-full min-h-[250px] flex flex-col gap-4 border-dashed border-2 hover:border-primary hover:bg-primary/5 transition-all">
          <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center">
            <Plus className="h-6 w-6 text-muted-foreground" />
          </div>
          <div className="text-center">
            <h3 className="font-semibold text-lg">Adicionar Empresa</h3>
            <p className="text-sm text-muted-foreground">Cadastrar novo fornecedor</p>
          </div>
        </Button>
      </div>
    </div>
  );
}
