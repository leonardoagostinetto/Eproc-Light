import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Network, Folder, FolderOpen, Building, Users, CreditCard } from "lucide-react";

export default function OrganizationPage() {
  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-heading font-bold text-foreground">Estrutura Organizacional</h1>
          <p className="text-muted-foreground">Gerencie unidades de negócio, centros de custo e hierarquias.</p>
        </div>
        <Button className="bg-[#003467] text-white">Nova Unidade</Button>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {/* Sidebar Network */}
        <Card className="border-none shadow-sm md:col-span-1 h-fit">
           <CardHeader className="bg-muted/30 pb-3">
              <CardTitle className="text-sm uppercase tracking-wider text-muted-foreground font-bold">Navegação Hierárquica</CardTitle>
           </CardHeader>
           <CardContent className="p-4">
              <div className="space-y-1 text-sm">
                 <div className="flex items-center gap-2 p-2 bg-[#003467]/5 text-[#003467] font-bold rounded-md cursor-pointer">
                    <Building className="h-4 w-4" />
                    Ahlex Global (Holding)
                 </div>
                 <div className="pl-4 space-y-1 border-l-2 border-dashed border-gray-200 ml-2.5">
                    <div className="flex items-center gap-2 p-2 hover:bg-gray-100 rounded-md cursor-pointer">
                       <FolderOpen className="h-4 w-4 text-amber-500" />
                       Ahlex Brasil Ltda.
                    </div>
                    <div className="pl-6 space-y-1">
                       <div className="flex items-center gap-2 p-2 bg-[#3DDE59]/10 text-[#003467] font-medium rounded-md cursor-pointer">
                          <span className="w-2 h-2 rounded-full bg-[#3DDE59]"></span>
                          Matriz São Paulo
                       </div>
                       <div className="flex items-center gap-2 p-2 hover:bg-gray-100 rounded-md cursor-pointer text-muted-foreground">
                          <span className="w-2 h-2 rounded-full bg-gray-300"></span>
                          Filial Rio de Janeiro
                       </div>
                    </div>
                    <div className="flex items-center gap-2 p-2 hover:bg-gray-100 rounded-md cursor-pointer text-muted-foreground">
                       <Folder className="h-4 w-4 text-gray-400" />
                       Ahlex USA Inc.
                    </div>
                 </div>
              </div>
           </CardContent>
        </Card>

        {/* Details Panel */}
        <Card className="border-none shadow-md md:col-span-2">
           <CardHeader>
              <div className="flex justify-between items-start">
                 <div>
                    <Badge variant="outline" className="mb-2 border-[#3DDE59] text-[#003467]">Unidade Operacional</Badge>
                    <CardTitle className="text-2xl">Matriz São Paulo</CardTitle>
                    <CardDescription>CNPJ: 12.345.678/0001-90</CardDescription>
                 </div>
                 <Button variant="outline" size="sm">Editar</Button>
              </div>
           </CardHeader>
           <CardContent className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                 <div className="p-4 bg-muted/20 rounded-lg">
                    <div className="flex items-center gap-2 mb-2 text-muted-foreground">
                       <CreditCard className="h-4 w-4" />
                       <span className="text-sm font-medium">Orçamento Q1</span>
                    </div>
                    <div className="text-2xl font-bold text-[#003467]">R$ 1.5M</div>
                    <div className="text-xs text-emerald-600 mt-1">45% Disponível</div>
                 </div>
                 <div className="p-4 bg-muted/20 rounded-lg">
                    <div className="flex items-center gap-2 mb-2 text-muted-foreground">
                       <Users className="h-4 w-4" />
                       <span className="text-sm font-medium">Colaboradores</span>
                    </div>
                    <div className="text-2xl font-bold text-[#003467]">124</div>
                    <div className="text-xs text-muted-foreground mt-1">12 Gestores, 112 Requisitantes</div>
                 </div>
              </div>

              <div>
                 <h3 className="font-bold mb-3 text-sm uppercase text-muted-foreground">Departamentos Associados</h3>
                 <div className="space-y-2">
                    {['Tecnologia da Informação', 'Recursos Humanos', 'Marketing', 'Operações', 'Financeiro'].map((dept) => (
                       <div key={dept} className="flex justify-between items-center p-3 border rounded-md hover:bg-muted/10">
                          <span className="font-medium text-[#003467]">{dept}</span>
                          <span className="text-xs bg-gray-100 px-2 py-1 rounded">CC-2026-{dept.substring(0,2).toUpperCase()}</span>
                       </div>
                    ))}
                 </div>
              </div>
           </CardContent>
        </Card>
      </div>
    </div>
  );
}
