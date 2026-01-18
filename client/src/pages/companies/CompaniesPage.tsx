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
  Phone,
  CheckCircle2,
  ShieldAlert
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
          <h1 className="text-3xl font-heading font-bold text-foreground">Diretório de Empresas</h1>
          <p className="text-muted-foreground">Gerencie sua rede de fornecedores e parceiros de negócio.</p>
        </div>
        <div className="flex items-center gap-2">
           <Button className="bg-[#003467] text-white hover:bg-[#002850] gap-2 shadow-md">
             <Plus className="h-4 w-4" /> Adicionar Empresa
           </Button>
        </div>
      </div>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-4 rounded-lg border shadow-sm">
         <div className="relative w-full md:w-96">
           <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
           <Input placeholder="Buscar por nome, categoria ou local..." className="pl-9 bg-slate-50 border-slate-200" />
         </div>
         <div className="flex items-center gap-2">
            <Button variant="outline" className="gap-2 text-[#003467] border-[#003467]/20 hover:bg-[#003467]/5">
               <Filter className="h-4 w-4" /> Filtros
            </Button>
            <Button variant="ghost" className="text-muted-foreground">Ver Todas</Button>
         </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {companiesData.map((company) => (
          <Card key={company.id} className="group hover:shadow-lg transition-all duration-300 border-slate-200 overflow-hidden relative">
            {company.status === "Pendente" && (
               <div className="absolute top-3 right-3 z-10">
                 <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200 gap-1">
                   <ShieldAlert className="h-3 w-3" /> Pendente
                 </Badge>
               </div>
            )}
            {company.verified && (
               <div className="absolute top-3 right-3 z-10">
                 <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200 gap-1">
                   <CheckCircle2 className="h-3 w-3" /> Verificado
                 </Badge>
               </div>
            )}
            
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
              
              <CardTitle className="text-lg leading-tight text-[#003467] group-hover:text-[#3DDE59] transition-colors">
                {company.name}
              </CardTitle>
              <CardDescription className="flex items-center gap-1.5 mt-1">
                <Building className="h-3.5 w-3.5 text-muted-foreground" /> {company.category}
              </CardDescription>
            </CardHeader>
            
            <CardContent className="pb-2 space-y-4">
                <div className="flex items-center justify-between text-sm py-2 border-t border-b border-slate-50">
                   <div className="flex items-center text-muted-foreground">
                      <MapPin className="h-3.5 w-3.5 mr-1.5 text-slate-400" /> {company.location}
                   </div>
                </div>
                
                <div className="flex items-center justify-between">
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
               <Button variant="outline" size="sm" className="w-full text-xs border-slate-200 hover:bg-slate-50 hover:text-[#003467]">
                 <Mail className="h-3.5 w-3.5 mr-2" /> Email
               </Button>
               <Button variant="outline" size="sm" className="w-full text-xs border-slate-200 hover:bg-slate-50 hover:text-[#003467]">
                 <Phone className="h-3.5 w-3.5 mr-2" /> Ligar
               </Button>
            </CardFooter>
          </Card>
        ))}

        {/* Add New Card Placeholder */}
        <Button variant="outline" className="h-full min-h-[320px] flex flex-col gap-4 border-dashed border-2 border-slate-300 hover:border-[#003467] hover:bg-slate-50 transition-all rounded-xl">
          <div className="h-16 w-16 rounded-full bg-slate-100 flex items-center justify-center group-hover:bg-[#003467]/10 transition-colors">
            <Plus className="h-8 w-8 text-slate-400 group-hover:text-[#003467]" />
          </div>
          <div className="text-center">
            <h3 className="font-bold text-lg text-[#003467]">Adicionar Empresa</h3>
            <p className="text-sm text-muted-foreground">Cadastrar novo fornecedor ou parceiro</p>
          </div>
        </Button>
      </div>
    </div>
  );
}