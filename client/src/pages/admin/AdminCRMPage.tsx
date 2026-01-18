import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle, 
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { 
  Megaphone, 
  Filter, 
  UserPlus, 
  CalendarClock,
  ArrowRight
} from "lucide-react";

const leads = [
  { id: "LD-552", name: "Roberto Silva", company: "Construtora Horizonte", status: "Novo", source: "Site (Widget)", date: "Hoje, 09:30" },
  { id: "LD-551", name: "Amanda Jones", company: "Retail Group", status: "Qualificado", source: "LinkedIn", date: "Ontem" },
  { id: "LD-540", name: "Carlos Mendez", company: "Tech Start", status: "Trial Ativo", source: "Indicação", date: "2 dias atrás" },
  { id: "LD-535", name: "Fernanda Lima", company: "Hospital Central", status: "Em Negociação", source: "Evento", date: "1 semana atrás" },
  { id: "LD-510", name: "Pedro Almodovar", company: "Cinema Prod", status: "Lost", source: "Site", date: "2 semanas atrás" },
];

export default function AdminCRMPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-heading font-bold text-foreground">CRM & Gestão de Leads</h1>
          <p className="text-muted-foreground">Pipeline comercial, gestão de trials e conversão.</p>
        </div>
        <div className="flex items-center gap-2">
           <Button className="bg-[#003467] text-white hover:bg-[#002850] gap-2">
             <UserPlus className="h-4 w-4" /> Adicionar Lead
           </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-5">
        <Card className="bg-blue-50 border-blue-100">
          <CardHeader className="p-4 pb-2"><CardTitle className="text-sm text-blue-900">Novos</CardTitle></CardHeader>
          <CardContent className="p-4 pt-0 font-bold text-2xl text-blue-700">24</CardContent>
        </Card>
        <Card className="bg-purple-50 border-purple-100">
          <CardHeader className="p-4 pb-2"><CardTitle className="text-sm text-purple-900">Qualificados</CardTitle></CardHeader>
          <CardContent className="p-4 pt-0 font-bold text-2xl text-purple-700">12</CardContent>
        </Card>
        <Card className="bg-amber-50 border-amber-100">
          <CardHeader className="p-4 pb-2"><CardTitle className="text-sm text-amber-900">Em Trial</CardTitle></CardHeader>
          <CardContent className="p-4 pt-0 font-bold text-2xl text-amber-700">8</CardContent>
        </Card>
        <Card className="bg-emerald-50 border-emerald-100">
          <CardHeader className="p-4 pb-2"><CardTitle className="text-sm text-emerald-900">Won (Clientes)</CardTitle></CardHeader>
          <CardContent className="p-4 pt-0 font-bold text-2xl text-emerald-700">45</CardContent>
        </Card>
        <Card className="bg-red-50 border-red-100">
          <CardHeader className="p-4 pb-2"><CardTitle className="text-sm text-red-900">Lost</CardTitle></CardHeader>
          <CardContent className="p-4 pt-0 font-bold text-2xl text-red-700">156</CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Pipeline Recente</CardTitle>
          <Button variant="ghost" size="sm"><Filter className="h-4 w-4 mr-2" /> Filtrar</Button>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Lead</TableHead>
                <TableHead>Empresa</TableHead>
                <TableHead>Origem</TableHead>
                <TableHead>Data Entrada</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="w-[50px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {leads.map((lead) => (
                <TableRow key={lead.id}>
                  <TableCell>
                    <div className="font-medium">{lead.name}</div>
                    <div className="text-xs text-muted-foreground">{lead.id}</div>
                  </TableCell>
                  <TableCell>{lead.company}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className="font-normal">{lead.source}</Badge>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">{lead.date}</TableCell>
                  <TableCell>
                    <Badge className={
                      lead.status === 'Novo' ? 'bg-blue-100 text-blue-700' :
                      lead.status === 'Qualificado' ? 'bg-purple-100 text-purple-700' :
                      lead.status === 'Trial Ativo' ? 'bg-amber-100 text-amber-700' :
                      lead.status === 'Em Negociação' ? 'bg-orange-100 text-orange-700' :
                      'bg-gray-100 text-gray-700'
                    }>
                      {lead.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Button variant="ghost" size="icon">
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <div className="grid gap-6 md:grid-cols-2">
         <Card className="border-dashed">
           <CardHeader>
             <CardTitle className="flex items-center gap-2">
               <CalendarClock className="h-5 w-5 text-amber-600" />
               Trials Expirando (Próximos 3 dias)
             </CardTitle>
           </CardHeader>
           <CardContent>
             <div className="space-y-4">
               <div className="flex justify-between items-center border-b pb-2">
                 <span>Tech Start Ltda</span>
                 <span className="text-red-600 font-bold text-sm">Expira Hoje</span>
               </div>
               <div className="flex justify-between items-center border-b pb-2">
                 <span>Logística Express</span>
                 <span className="text-amber-600 font-bold text-sm">2 dias restantes</span>
               </div>
             </div>
           </CardContent>
         </Card>

         <Card className="bg-[#003467] text-white">
           <CardHeader>
             <CardTitle className="text-white flex items-center gap-2">
               <Megaphone className="h-5 w-5" />
               Campanhas Ativas
             </CardTitle>
           </CardHeader>
           <CardContent className="space-y-2">
             <div className="flex justify-between text-sm">
               <span>Webinar E-procurement 2026</span>
               <span className="text-[#3DDE59] font-bold">156 Leads</span>
             </div>
             <div className="flex justify-between text-sm">
               <span>Ebook "IA em Compras"</span>
               <span className="text-[#3DDE59] font-bold">89 Downloads</span>
             </div>
           </CardContent>
         </Card>
      </div>
    </div>
  );
}