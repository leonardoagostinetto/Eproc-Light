import { Button } from "@/components/ui/button";
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle,
  CardDescription 
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  FileBox, 
  UploadCloud, 
  AlertCircle, 
  CheckCircle2, 
  FileText,
  Megaphone
} from "lucide-react";
import { Progress } from "@/components/ui/progress";

export default function AdminContentPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-heading font-bold text-foreground">Gestão de Conteúdo</h1>
          <p className="text-muted-foreground">Catálogos, políticas e comunicação interna.</p>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Catalog Management */}
        <Card className="col-span-2 md:col-span-1 border-l-4 border-l-blue-500">
          <CardHeader>
             <CardTitle className="flex items-center gap-2">
               <FileBox className="h-5 w-5 text-blue-600" /> Carga de Catálogos
             </CardTitle>
             <CardDescription>Importação e validação de itens de fornecedores.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
             <div className="p-4 border border-dashed rounded-lg bg-muted/10 text-center space-y-2 hover:bg-muted/20 transition-colors cursor-pointer">
               <div className="flex justify-center">
                 <UploadCloud className="h-10 w-10 text-muted-foreground" />
               </div>
               <div className="font-medium">Arraste arquivos CSV ou Excel aqui</div>
               <p className="text-xs text-muted-foreground">Suporta CIF 3.0 e Excel padrão.</p>
               <Button size="sm" variant="outline">Selecionar Arquivo</Button>
             </div>

             <div className="space-y-3 pt-4">
               <h4 className="text-sm font-medium">Processamentos Recentes</h4>
               
               <div className="flex items-center justify-between p-3 border rounded-lg bg-card">
                 <div className="flex items-center gap-3">
                    <FileText className="h-8 w-8 text-blue-100 bg-blue-600 p-1.5 rounded" />
                    <div>
                      <div className="text-sm font-medium">Dell_Q1_Catalog.xlsx</div>
                      <div className="text-xs text-muted-foreground">152 Itens • Há 2 horas</div>
                    </div>
                 </div>
                 <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200">Processado</Badge>
               </div>

               <div className="flex items-center justify-between p-3 border rounded-lg bg-card">
                 <div className="flex items-center gap-3">
                    <FileText className="h-8 w-8 text-amber-100 bg-amber-600 p-1.5 rounded" />
                    <div>
                      <div className="text-sm font-medium">OfficeDepot_Update.csv</div>
                      <div className="text-xs text-muted-foreground">4.500 Itens • Há 5 horas</div>
                    </div>
                 </div>
                 <div className="flex flex-col items-end gap-1">
                   <Badge variant="outline" className="text-amber-600 border-amber-200">Validando</Badge>
                   <span className="text-[10px] text-muted-foreground">85% concluído</span>
                 </div>
               </div>
               <Progress value={85} className="h-1" />
             </div>
          </CardContent>
        </Card>

        {/* Announcements / CMS */}
        <Card className="col-span-2 md:col-span-1">
          <CardHeader>
             <CardTitle className="flex items-center gap-2">
               <Megaphone className="h-5 w-5 text-purple-600" /> Comunicações & Dashboard
             </CardTitle>
             <CardDescription>Gerencie banners e avisos para os usuários.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-start gap-4 p-3 border rounded-lg bg-muted/20">
              <div className="h-20 w-32 bg-gradient-to-r from-blue-600 to-indigo-600 rounded flex items-center justify-center text-white font-bold text-xs">
                Banner Preview
              </div>
              <div className="flex-1">
                <div className="flex justify-between">
                   <h4 className="font-medium text-sm">Política de Viagens 2026</h4>
                   <Badge>Ativo</Badge>
                </div>
                <p className="text-xs text-muted-foreground mt-1">Exibido na home para todos os usuários.</p>
                <div className="flex gap-2 mt-2">
                   <Button size="sm" variant="ghost" className="h-6 text-xs px-2">Editar</Button>
                   <Button size="sm" variant="ghost" className="h-6 text-xs px-2 text-destructive">Desativar</Button>
                </div>
              </div>
            </div>

            <Button variant="outline" className="w-full border-dashed">
              <Plus className="h-4 w-4 mr-2" /> Novo Anúncio
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

import { Plus } from "lucide-react";