import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle,
  CardDescription 
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { GitMerge, Plus, Edit2, Trash2 } from "lucide-react";

export default function AdminWorkflowPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-heading font-bold text-foreground">Governança & Workflow</h1>
          <p className="text-muted-foreground">Definição de cadeias de aprovação e limites de alçada.</p>
        </div>
        <Button className="gap-2 bg-[#003467] text-white hover:bg-[#002850]">
          <Plus className="h-4 w-4" /> Nova Regra de Aprovação
        </Button>
      </div>

      <div className="grid gap-6">
        {/* Workflow Visualizer Mockup */}
        <Card className="border-l-4 border-l-[#003467]">
          <CardHeader>
            <div className="flex justify-between">
               <div>
                 <CardTitle>Fluxo Padrão: Requisições acima de R$ 50k</CardTitle>
                 <CardDescription>Aplicável para todas as categorias exceto Marketing.</CardDescription>
               </div>
               <Badge>Ativo</Badge>
            </div>
          </CardHeader>
          <CardContent>
             <div className="relative flex items-center justify-between px-10 py-6 bg-muted/20 rounded-lg border border-dashed">
                {/* Step 1 */}
                <div className="flex flex-col items-center gap-2 z-10">
                   <div className="w-12 h-12 rounded-full bg-white border-2 border-[#003467] flex items-center justify-center font-bold text-[#003467]">1</div>
                   <div className="text-center">
                     <div className="font-bold text-sm">Gerente da Área</div>
                     <div className="text-xs text-muted-foreground">Aprovação Técnica</div>
                   </div>
                </div>

                {/* Connector */}
                <div className="absolute top-12 left-0 w-full h-0.5 bg-gray-300 -z-0" />

                {/* Step 2 */}
                <div className="flex flex-col items-center gap-2 z-10">
                   <div className="w-12 h-12 rounded-full bg-white border-2 border-[#003467] flex items-center justify-center font-bold text-[#003467]">2</div>
                   <div className="text-center">
                     <div className="font-bold text-sm">Controller</div>
                     <div className="text-xs text-muted-foreground">Validação Orçamentária</div>
                   </div>
                </div>

                {/* Step 3 */}
                <div className="flex flex-col items-center gap-2 z-10">
                   <div className="w-12 h-12 rounded-full bg-white border-2 border-[#003467] flex items-center justify-center font-bold text-[#003467]">3</div>
                   <div className="text-center">
                     <div className="font-bold text-sm">Diretor de Compras</div>
                     <div className="text-xs text-muted-foreground">Compliance Final</div>
                   </div>
                </div>
             </div>
             
             <div className="flex justify-end gap-2 mt-4">
               <Button variant="ghost" size="sm" className="text-muted-foreground"><Edit2 className="h-3 w-3 mr-1" /> Editar</Button>
             </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Limites de Alçada (Matrix)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
               <div className="flex items-center justify-between p-3 bg-muted/20 rounded border">
                 <div className="flex items-center gap-4">
                   <GitMerge className="h-5 w-5 text-muted-foreground" />
                   <div>
                     <div className="font-medium">Nível 1: Supervisão</div>
                     <div className="text-xs text-muted-foreground">Até R$ 10.000,00</div>
                   </div>
                 </div>
                 <Button variant="ghost" size="icon"><Edit2 className="h-4 w-4" /></Button>
               </div>

               <div className="flex items-center justify-between p-3 bg-muted/20 rounded border">
                 <div className="flex items-center gap-4">
                   <GitMerge className="h-5 w-5 text-muted-foreground" />
                   <div>
                     <div className="font-medium">Nível 2: Gerência</div>
                     <div className="text-xs text-muted-foreground">Até R$ 100.000,00</div>
                   </div>
                 </div>
                 <Button variant="ghost" size="icon"><Edit2 className="h-4 w-4" /></Button>
               </div>

               <div className="flex items-center justify-between p-3 bg-muted/20 rounded border">
                 <div className="flex items-center gap-4">
                   <GitMerge className="h-5 w-5 text-muted-foreground" />
                   <div>
                     <div className="font-medium">Nível 3: Diretoria</div>
                     <div className="text-xs text-muted-foreground">Acima de R$ 100.000,00</div>
                   </div>
                 </div>
                 <Button variant="ghost" size="icon"><Edit2 className="h-4 w-4" /></Button>
               </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}