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
  Filter, 
  Database, 
  RefreshCw,
  Layers,
  Building2,
  Coins
} from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

export default function AdminMasterDataPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-heading font-bold text-foreground">Dados Mestres</h1>
          <p className="text-muted-foreground">Gerencie categorias, centros de custo e estruturas organizacionais.</p>
        </div>
        <Button variant="outline" className="gap-2">
          <RefreshCw className="h-4 w-4" /> Sincronizar ERP
        </Button>
      </div>

      <Tabs defaultValue="categories" className="w-full">
        <TabsList className="mb-4">
          <TabsTrigger value="categories" className="gap-2"><Layers className="h-4 w-4" /> Categorias (UNSPSC)</TabsTrigger>
          <TabsTrigger value="costcenters" className="gap-2"><Building2 className="h-4 w-4" /> Centros de Custo</TabsTrigger>
          <TabsTrigger value="currencies" className="gap-2"><Coins className="h-4 w-4" /> Moedas & Taxas</TabsTrigger>
        </TabsList>

        <TabsContent value="categories">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
               <div>
                 <CardTitle>Árvore de Categorias</CardTitle>
                 <CardDescription>Estrutura de categorização de materiais e serviços.</CardDescription>
               </div>
               <Button size="sm" className="gap-2 bg-[#003467] text-white">
                 <Plus className="h-4 w-4" /> Nova Categoria
               </Button>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-4 mb-4">
                 <div className="relative flex-1">
                   <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                   <Input placeholder="Buscar categoria ou código..." className="pl-9" />
                 </div>
              </div>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Código</TableHead>
                    <TableHead>Nome da Categoria</TableHead>
                    <TableHead>Tipo</TableHead>
                    <TableHead>Conta Contábil Padrão</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TableRow>
                    <TableCell className="font-mono text-xs">43211500</TableCell>
                    <TableCell className="font-medium">Computadores e Acessórios</TableCell>
                    <TableCell>Material</TableCell>
                    <TableCell className="font-mono text-xs">GL-102030</TableCell>
                    <TableCell><Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100">Ativo</Badge></TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="font-mono text-xs">80101500</TableCell>
                    <TableCell className="font-medium">Consultoria de Gestão</TableCell>
                    <TableCell>Serviço</TableCell>
                    <TableCell className="font-mono text-xs">GL-504010</TableCell>
                    <TableCell><Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100">Ativo</Badge></TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="font-mono text-xs">44103100</TableCell>
                    <TableCell className="font-medium">Cartuchos e Toners</TableCell>
                    <TableCell>Material</TableCell>
                    <TableCell className="font-mono text-xs">GL-102045</TableCell>
                    <TableCell><Badge variant="outline">Inativo</Badge></TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="costcenters">
          <Card>
            <CardHeader>
              <CardTitle>Centros de Custo</CardTitle>
              <CardDescription>Mapeamento de departamentos e orçamentos.</CardDescription>
            </CardHeader>
            <CardContent>
               <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Código CC</TableHead>
                    <TableHead>Descrição</TableHead>
                    <TableHead>Responsável</TableHead>
                    <TableHead>Empresa</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TableRow>
                    <TableCell className="font-mono">CC-1000</TableCell>
                    <TableCell>Tecnologia da Informação</TableCell>
                    <TableCell>Sarah Connor</TableCell>
                    <TableCell>BR01 - Matriz</TableCell>
                    <TableCell><Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100">Ativo</Badge></TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="font-mono">CC-2000</TableCell>
                    <TableCell>Recursos Humanos</TableCell>
                    <TableCell>Jessica Pearson</TableCell>
                    <TableCell>BR01 - Matriz</TableCell>
                    <TableCell><Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100">Ativo</Badge></TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}