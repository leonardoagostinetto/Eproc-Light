import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { 
  Search, 
  Plus, 
  Shield, 
  MoreHorizontal, 
  Filter,
  UserCog
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const users = [
  { id: 1, name: "Sarah Connor", email: "sarah.connor@company.com", role: "Admin", dept: "TI / Infra", status: "Active" },
  { id: 2, name: "John Smith", email: "john.smith@company.com", role: "Comprador", dept: "Logística", status: "Active" },
  { id: 3, name: "Mike Ross", email: "mike.ross@company.com", role: "Requisitante", dept: "Jurídico", status: "Active" },
  { id: 4, name: "Jessica Pearson", email: "jessica.pearson@company.com", role: "Aprovador (Nível 2)", dept: "Diretoria", status: "Active" },
  { id: 5, name: "Harvey Specter", email: "harvey.specter@company.com", role: "Comprador Sênior", dept: "Serviços", status: "Away" },
];

export default function AdminUsersPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-heading font-bold text-foreground">Gestão de Usuários</h1>
          <p className="text-muted-foreground">Controle de acesso, funções (RBAC) e estrutura organizacional.</p>
        </div>
        <div className="flex items-center gap-2">
           <Button variant="outline" className="gap-2">
             <UserCog className="h-4 w-4" /> Grupos & Permissões
           </Button>
           <Button className="gap-2 bg-[#003467] text-white hover:bg-[#002850]">
             <Plus className="h-4 w-4" /> Novo Usuário
           </Button>
        </div>
      </div>

      <div className="flex items-center gap-4 bg-card p-4 rounded-lg border shadow-sm">
         <div className="relative flex-1">
           <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
           <Input placeholder="Buscar por nome, email ou departamento..." className="pl-9" />
         </div>
         <Button variant="outline" className="gap-2">
            <Filter className="h-4 w-4" /> Filtros
         </Button>
      </div>

      <div className="rounded-md border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nome</TableHead>
              <TableHead>Função (Role)</TableHead>
              <TableHead>Departamento</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="w-[50px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.map((user) => (
              <TableRow key={user.id}>
                <TableCell>
                  <div className="flex flex-col">
                    <span className="font-medium">{user.name}</span>
                    <span className="text-xs text-muted-foreground">{user.email}</span>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <Shield className="h-3 w-3 text-muted-foreground" />
                    {user.role}
                  </div>
                </TableCell>
                <TableCell>{user.dept}</TableCell>
                <TableCell>
                  <Badge variant={user.status === 'Active' ? 'default' : 'secondary'} className="font-normal">
                    {user.status === 'Active' ? 'Ativo' : 'Ausente'}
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
                      <DropdownMenuLabel>Ações</DropdownMenuLabel>
                      <DropdownMenuItem>Editar Perfil</DropdownMenuItem>
                      <DropdownMenuItem>Redefinir Senha</DropdownMenuItem>
                      <DropdownMenuItem>Ver Logs de Auditoria</DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem className="text-destructive">Desativar Acesso</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}