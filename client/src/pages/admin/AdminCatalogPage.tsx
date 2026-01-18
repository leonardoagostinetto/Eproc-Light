import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle,
  CardDescription 
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
  Search, 
  Plus, 
  MoreHorizontal, 
  Tag, 
  Layers, 
  Upload, 
  CheckCircle2, 
  AlertCircle
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const items = [
  { id: "SKU-9921", name: "Notebook Dell Latitude 5420", category: "Hardware TI", supplier: "TechCorp Inc.", price: "R$ 6.250,00", status: "Active", source: "Contrato Global" },
  { id: "SKU-8812", name: "Cadeira Ergonômica Herman Miller", category: "Mobiliário", supplier: "Office Design", price: "R$ 4.500,00", status: "Active", source: "Marketplace" },
  { id: "SKU-1123", name: "Licença Adobe CC (Anual)", category: "Software", supplier: "SoftStore", price: "R$ 2.599,00", status: "Review", source: "Solicitação Tenant" },
  { id: "SKU-3345", name: "Monitor 27' 4K Samsung", category: "Hardware TI", supplier: "TechCorp Inc.", price: "R$ 2.100,00", status: "Active", source: "Contrato Global" },
  { id: "SKU-5567", name: "Serviço de Limpeza (Hora)", category: "Serviços", supplier: "CleanFast", price: "R$ 85,00", status: "Inactive", source: "Manual" },
];

const categories = [
  { name: "Hardware TI", count: 450, tax_code: "8471.30.12" },
  { name: "Mobiliário", count: 120, tax_code: "9403.30.00" },
  { name: "Software", count: 85, tax_code: "0000.00.00" },
  { name: "Serviços Gerais", count: 32, tax_code: "0000.00.00" },
];

export default function AdminCatalogPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-heading font-bold text-foreground">Gestão de Catálogo Global</h1>
          <p className="text-muted-foreground">Master Data de itens, taxonomia e aprovação de produtos.</p>
        </div>
        <div className="flex items-center gap-2">
           <Button variant="outline" className="gap-2">
             <Upload className="h-4 w-4" /> Importar em Massa
           </Button>
           <Button className="bg-[#003467] text-white hover:bg-[#002850] gap-2">
             <Plus className="h-4 w-4" /> Novo Item Master
           </Button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total de SKUs</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">14.250</div>
            <p className="text-xs text-muted-foreground">Itens ativos na plataforma</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Aguardando Aprovação</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-amber-600">24</div>
            <p className="text-xs text-muted-foreground">Solicitações de cadastro (Tenants)</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Categorias (Taxonomia)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">156</div>
            <p className="text-xs text-muted-foreground">Grupos de mercadoria (UNSPSC)</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="items" className="w-full">
        <TabsList className="mb-4">
          <TabsTrigger value="items">Itens & SKUs</TabsTrigger>
          <TabsTrigger value="categories">Taxonomia & Categorias</TabsTrigger>
          <TabsTrigger value="approval">Fila de Aprovação</TabsTrigger>
        </TabsList>

        <TabsContent value="items">
          <div className="space-y-4">
            <div className="flex items-center gap-4 bg-card p-4 rounded-lg border shadow-sm">
               <div className="relative flex-1">
                 <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                 <Input placeholder="Buscar SKU, Nome, Fabricante ou NCM..." className="pl-9" />
               </div>
               <Button variant="outline">Filtros Avançados</Button>
            </div>

            <div className="rounded-md border bg-card shadow-sm">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>SKU</TableHead>
                    <TableHead>Item</TableHead>
                    <TableHead>Categoria</TableHead>
                    <TableHead>Fornecedor Padrão</TableHead>
                    <TableHead>Preço Ref.</TableHead>
                    <TableHead>Origem</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="w-[50px]"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {items.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell className="font-mono text-xs text-muted-foreground">{item.id}</TableCell>
                      <TableCell>
                        <div className="font-medium">{item.name}</div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary" className="font-normal">{item.category}</Badge>
                      </TableCell>
                      <TableCell>{item.supplier}</TableCell>
                      <TableCell>{item.price}</TableCell>
                      <TableCell className="text-xs text-muted-foreground">{item.source}</TableCell>
                      <TableCell>
                        <Badge className={
                          item.status === 'Active' ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-100' : 
                          item.status === 'Review' ? 'bg-amber-100 text-amber-700 hover:bg-amber-100' : 
                          'bg-gray-100 text-gray-700 hover:bg-gray-100'
                        }>
                          {item.status}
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
                            <DropdownMenuItem>Editar Master Data</DropdownMenuItem>
                            <DropdownMenuItem>Ver Fornecedores</DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem className="text-destructive">Desativar SKU</DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="categories">
          <Card>
            <CardHeader>
              <CardTitle>Árvore de Categorias</CardTitle>
              <CardDescription>Estrutura taxonômica global para relatórios e fiscal.</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nome da Categoria</TableHead>
                    <TableHead>Itens Vinculados</TableHead>
                    <TableHead>Classificação Fiscal Padrão (NCM)</TableHead>
                    <TableHead className="w-[100px]"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {categories.map((cat) => (
                    <TableRow key={cat.name}>
                      <TableCell className="font-medium flex items-center gap-2">
                        <Layers className="h-4 w-4 text-muted-foreground" />
                        {cat.name}
                      </TableCell>
                      <TableCell>{cat.count}</TableCell>
                      <TableCell className="font-mono text-xs">{cat.tax_code}</TableCell>
                      <TableCell>
                        <Button variant="ghost" size="sm">Editar</Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="approval">
           <Card className="border-l-4 border-l-amber-500">
             <CardHeader>
               <CardTitle className="flex items-center gap-2">
                 <AlertCircle className="h-5 w-5 text-amber-600" />
                 Itens Pendentes de Homologação
               </CardTitle>
               <CardDescription>Produtos cadastrados por fornecedores ou tenants aguardando validação do Admin.</CardDescription>
             </CardHeader>
             <CardContent>
               <div className="space-y-4">
                 <div className="flex items-center justify-between p-4 border rounded-lg bg-white">
                    <div>
                      <div className="font-bold">Licença Adobe CC (Anual)</div>
                      <div className="text-sm text-muted-foreground">Solicitado por: Tech Solutions Corp</div>
                      <div className="text-xs text-amber-600 mt-1">NCM não identificado automaticamente.</div>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" className="text-destructive border-destructive/20 hover:bg-destructive/10">Rejeitar</Button>
                      <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700">Homologar</Button>
                    </div>
                 </div>
                 
                 <div className="flex items-center justify-between p-4 border rounded-lg bg-white">
                    <div>
                      <div className="font-bold">Serviço de Manutenção Predial</div>
                      <div className="text-sm text-muted-foreground">Solicitado por: Fornecedor ServicePro</div>
                      <div className="text-xs text-blue-600 mt-1">Novo serviço catalogado.</div>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" className="text-destructive border-destructive/20 hover:bg-destructive/10">Rejeitar</Button>
                      <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700">Homologar</Button>
                    </div>
                 </div>
               </div>
             </CardContent>
           </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}