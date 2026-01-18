import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { 
  Network, 
  Folder, 
  FolderOpen, 
  Building, 
  Users, 
  CreditCard,
  UserPlus,
  Search,
  MoreHorizontal,
  Shield,
  FileText,
  Plus,
  Filter
} from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const usersData = [
  { id: 1, name: "Ana Souza", email: "ana.souza@ahlex.com", role: "Gestor", dept: "Marketing", cc: "MKT-001", status: "Ativo" },
  { id: 2, name: "Carlos Oliveira", email: "carlos.o@ahlex.com", role: "Requisitante", dept: "TI", cc: "TI-INFRA", status: "Ativo" },
  { id: 3, name: "Patricia Lima", email: "patricia.lima@ahlex.com", role: "Aprovador", dept: "Financeiro", cc: "FIN-HQ", status: "Ausente" },
  { id: 4, name: "Roberto Santos", email: "roberto.s@ahlex.com", role: "Admin Local", dept: "Operações", cc: "OPS-SP", status: "Ativo" },
  { id: 5, name: "Juliana Costa", email: "juliana.costa@ahlex.com", role: "Comprador", dept: "Supply Chain", cc: "SC-CORP", status: "Ativo" },
];

const rolesData = [
  { id: 1, name: "Admin Global", description: "Acesso total a todas as unidades e configurações.", users: 3, level: "Crítico" },
  { id: 2, name: "Gestor de Unidade", description: "Gestão completa de uma unidade de negócio específica.", users: 12, level: "Alto" },
  { id: 3, name: "Aprovador Financeiro", description: "Permissão para aprovar requisições acima de alçadas.", users: 8, level: "Médio" },
  { id: 4, name: "Comprador Sênior", description: "Acesso a cotações, pedidos e gestão de fornecedores.", users: 15, level: "Médio" },
  { id: 5, name: "Requisitante Básico", description: "Pode abrir requisições e acompanhar seus pedidos.", users: 150, level: "Baixo" },
];

const costCentersData = [
  { code: "MKT-001", name: "Marketing Digital", manager: "Ana Souza", budget: 1200000, balance: 450000 },
  { code: "TI-INFRA", name: "Infraestrutura de TI", manager: "Carlos Oliveira", budget: 3500000, balance: 890000 },
  { code: "FIN-HQ", name: "Controladoria Geral", manager: "Patricia Lima", budget: 800000, balance: 120000 },
  { code: "OPS-SP", name: "Operações São Paulo", manager: "Roberto Santos", budget: 5000000, balance: 2100000 },
  { code: "RH-CORP", name: "Recursos Humanos", manager: "Fernanda Torres", budget: 900000, balance: 340000 },
];

export default function OrganizationPage() {
  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-heading font-bold text-foreground">Gestão Organizacional</h1>
          <p className="text-muted-foreground">Administração centralizada de pessoas, acessos e estruturas financeiras.</p>
        </div>
        <div className="flex gap-2">
           <Button variant="outline" className="gap-2">
             <FileText className="h-4 w-4" /> Relatórios
           </Button>
           <Button className="bg-[#003467] text-white hover:bg-[#002850] gap-2">
             <Plus className="h-4 w-4" /> Nova Entidade
           </Button>
        </div>
      </div>

      <Tabs defaultValue="structure" className="space-y-6">
        <TabsList className="bg-muted/30 p-1">
          <TabsTrigger value="structure" className="data-[state=active]:bg-white data-[state=active]:shadow-sm">Estrutura & Unidades</TabsTrigger>
          <TabsTrigger value="users" className="data-[state=active]:bg-white data-[state=active]:shadow-sm">Usuários</TabsTrigger>
          <TabsTrigger value="roles" className="data-[state=active]:bg-white data-[state=active]:shadow-sm">Perfis & Acesso</TabsTrigger>
          <TabsTrigger value="cost-centers" className="data-[state=active]:bg-white data-[state=active]:shadow-sm">Centros de Custo</TabsTrigger>
        </TabsList>

        {/* ESTRUTURA (Mantendo o que já existia com melhorias) */}
        <TabsContent value="structure" className="space-y-6">
          <div className="grid md:grid-cols-3 gap-6">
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

            <Card className="border-none shadow-md md:col-span-2">
               <CardHeader>
                  <div className="flex justify-between items-start">
                     <div>
                        <Badge variant="outline" className="mb-2 border-[#3DDE59] text-[#003467]">Unidade Operacional</Badge>
                        <CardTitle className="text-2xl">Matriz São Paulo</CardTitle>
                        <CardDescription>CNPJ: 12.345.678/0001-90</CardDescription>
                     </div>
                     <Button variant="outline" size="sm">Editar Unidade</Button>
                  </div>
               </CardHeader>
               <CardContent className="space-y-6">
                  <div className="grid grid-cols-2 gap-4">
                     <div className="p-4 bg-muted/20 rounded-lg border border-dashed">
                        <div className="flex items-center gap-2 mb-2 text-muted-foreground">
                           <CreditCard className="h-4 w-4" />
                           <span className="text-sm font-medium">Orçamento Q1</span>
                        </div>
                        <div className="text-2xl font-bold text-[#003467]">R$ 1.5M</div>
                        <div className="text-xs text-emerald-600 mt-1 font-medium">45% Disponível</div>
                     </div>
                     <div className="p-4 bg-muted/20 rounded-lg border border-dashed">
                        <div className="flex items-center gap-2 mb-2 text-muted-foreground">
                           <Users className="h-4 w-4" />
                           <span className="text-sm font-medium">Headcount</span>
                        </div>
                        <div className="text-2xl font-bold text-[#003467]">124</div>
                        <div className="text-xs text-muted-foreground mt-1">12 Gestores, 112 Operacionais</div>
                     </div>
                  </div>

                  <div>
                     <h3 className="font-bold mb-3 text-sm uppercase text-muted-foreground flex items-center gap-2">
                       <Network className="h-4 w-4" /> Departamentos Vinculados
                     </h3>
                     <div className="grid md:grid-cols-2 gap-3">
                        {['Tecnologia da Informação', 'Recursos Humanos', 'Marketing', 'Operações', 'Financeiro'].map((dept) => (
                           <div key={dept} className="flex justify-between items-center p-3 border rounded-lg hover:bg-muted/10 bg-white shadow-sm transition-colors">
                              <span className="font-medium text-[#003467] text-sm">{dept}</span>
                              <Badge variant="secondary" className="text-[10px] font-mono">
                                {dept.substring(0,3).toUpperCase()}-26
                              </Badge>
                           </div>
                        ))}
                     </div>
                  </div>
               </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* USUÁRIOS */}
        <TabsContent value="users">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Colaboradores</CardTitle>
                <CardDescription>Gerencie os usuários e suas alocações.</CardDescription>
              </div>
              <div className="flex items-center gap-2">
                <div className="relative w-64">
                   <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                   <Input placeholder="Buscar usuário..." className="pl-9 h-9" />
                </div>
                <Button size="sm" className="bg-[#003467] text-white hover:bg-[#002850] gap-2">
                   <UserPlus className="h-4 w-4" /> Convidar
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nome</TableHead>
                    <TableHead>Departamento</TableHead>
                    <TableHead>Perfil</TableHead>
                    <TableHead>Centro de Custo</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="w-[50px]"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {usersData.map((user) => (
                    <TableRow key={user.id}>
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="font-medium text-[#003467]">{user.name}</span>
                          <span className="text-xs text-muted-foreground">{user.email}</span>
                        </div>
                      </TableCell>
                      <TableCell>{user.dept}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Shield className="h-3 w-3 text-muted-foreground" />
                          <span className="text-sm">{user.role}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="font-mono text-xs">{user.cc}</Badge>
                      </TableCell>
                      <TableCell>
                         <Badge className={user.status === 'Ativo' ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-100' : 'bg-amber-100 text-amber-700 hover:bg-amber-100'}>
                           {user.status}
                         </Badge>
                      </TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem>Editar Perfil</DropdownMenuItem>
                            <DropdownMenuItem>Redefinir Senha</DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem className="text-destructive">Desativar</DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* PERFIS & ACESSO */}
        <TabsContent value="roles">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Perfis de Acesso (RBAC)</CardTitle>
                <CardDescription>Defina o que cada grupo pode ver ou fazer na plataforma.</CardDescription>
              </div>
              <Button size="sm" variant="outline" className="gap-2">
                 <Shield className="h-4 w-4" /> Novo Perfil
              </Button>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Perfil</TableHead>
                    <TableHead>Descrição</TableHead>
                    <TableHead className="text-center">Usuários</TableHead>
                    <TableHead>Nível de Acesso</TableHead>
                    <TableHead className="w-[50px]"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rolesData.map((role) => (
                    <TableRow key={role.id}>
                      <TableCell className="font-medium text-[#003467]">{role.name}</TableCell>
                      <TableCell className="text-muted-foreground">{role.description}</TableCell>
                      <TableCell className="text-center font-bold">{role.users}</TableCell>
                      <TableCell>
                        <Badge variant="secondary" className={
                          role.level === 'Crítico' ? 'border-red-200 bg-red-50 text-red-700' : 
                          role.level === 'Alto' ? 'border-amber-200 bg-amber-50 text-amber-700' : 
                          'border-blue-200 bg-blue-50 text-blue-700'
                        }>
                          {role.level}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Button variant="ghost" size="sm">Configurar</Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* CENTROS DE CUSTO */}
        <TabsContent value="cost-centers">
          <Card>
             <CardHeader className="flex flex-row items-center justify-between">
               <div>
                 <CardTitle>Centros de Custo</CardTitle>
                 <CardDescription>Estrutura financeira e controle de budget.</CardDescription>
               </div>
               <div className="flex items-center gap-2">
                 <Button variant="outline" size="sm" className="gap-2">
                    <Filter className="h-4 w-4" /> Filtros
                 </Button>
                 <Button size="sm" className="bg-[#003467] text-white hover:bg-[#002850] gap-2">
                    <Plus className="h-4 w-4" /> Novo CC
                 </Button>
               </div>
             </CardHeader>
             <CardContent>
               <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 mb-6">
                  {costCentersData.slice(0,3).map((cc, i) => (
                    <div key={i} className="p-4 border rounded-lg bg-card shadow-sm">
                       <div className="flex justify-between items-start mb-2">
                          <Badge variant="outline" className="font-mono bg-muted/50">{cc.code}</Badge>
                          <MoreHorizontal className="h-4 w-4 text-muted-foreground cursor-pointer" />
                       </div>
                       <div className="font-bold text-lg text-[#003467] mb-1">{cc.name}</div>
                       <div className="text-sm text-muted-foreground mb-4">Gestor: {cc.manager}</div>
                       
                       <div className="space-y-1">
                          <div className="flex justify-between text-xs font-medium">
                             <span>Utilizado</span>
                             <span>{Math.round(((cc.budget - cc.balance) / cc.budget) * 100)}%</span>
                          </div>
                          <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
                             <div 
                               className="h-full bg-[#003467] rounded-full" 
                               style={{ width: `${((cc.budget - cc.balance) / cc.budget) * 100}%` }} 
                             />
                          </div>
                          <div className="flex justify-between text-xs text-muted-foreground pt-1">
                             <span>R$ {(cc.budget - cc.balance).toLocaleString()}</span>
                             <span>Total: R$ {cc.budget.toLocaleString()}</span>
                          </div>
                       </div>
                    </div>
                  ))}
               </div>

               <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Código</TableHead>
                    <TableHead>Nome</TableHead>
                    <TableHead>Gestor Responsável</TableHead>
                    <TableHead className="text-right">Orçamento Anual</TableHead>
                    <TableHead className="text-right">Saldo Disponível</TableHead>
                    <TableHead className="w-[50px]"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {costCentersData.map((cc) => (
                    <TableRow key={cc.code}>
                      <TableCell className="font-mono font-medium">{cc.code}</TableCell>
                      <TableCell>{cc.name}</TableCell>
                      <TableCell>{cc.manager}</TableCell>
                      <TableCell className="text-right">R$ {cc.budget.toLocaleString()}</TableCell>
                      <TableCell className="text-right font-bold text-emerald-600">R$ {cc.balance.toLocaleString()}</TableCell>
                      <TableCell>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                           <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
               </Table>
             </CardContent>
          </Card>
        </TabsContent>

      </Tabs>
    </div>
  );
}