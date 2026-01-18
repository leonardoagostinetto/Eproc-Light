import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle, 
  CardDescription, 
  CardFooter 
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Copy, FileText, Star, Clock } from "lucide-react";

const templates = [
  { id: 1, title: "Notebook Padrão Funcionário", type: "Hardware TI", items: 3, uses: 124, lastUsed: "2 dias atrás" },
  { id: 2, title: "RFP Agência de Marketing", type: "Serviços", items: 1, uses: 12, lastUsed: "1 mês atrás" },
  { id: 3, title: "Suprimentos de Escritório Mensal", type: "Consumíveis", items: 15, uses: 45, lastUsed: "1 semana atrás" },
  { id: 4, title: "Setup Infraestrutura Cloud", type: "Software", items: 5, uses: 8, lastUsed: "3 dias atrás" },
];

export default function TemplatesPage() {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-heading font-bold text-foreground">Modelos (Templates)</h1>
          <p className="text-muted-foreground">Requisições pré-configuradas para reordenação rápida.</p>
        </div>
        <Button>Criar Novo Modelo</Button>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {templates.map((template) => (
          <Card key={template.id} className="hover:shadow-md transition-shadow cursor-pointer group">
            <CardHeader className="pb-3">
              <div className="flex justify-between items-start">
                <Badge variant="secondary">{template.type}</Badge>
                <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-amber-400">
                  <Star className="h-4 w-4" />
                </Button>
              </div>
              <CardTitle className="mt-2 text-lg group-hover:text-primary transition-colors">{template.title}</CardTitle>
            </CardHeader>
            <CardContent className="pb-3">
              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <div className="flex items-center gap-1">
                  <FileText className="h-3 w-3" /> {template.items} itens
                </div>
                <div className="flex items-center gap-1">
                  <Copy className="h-3 w-3" /> {template.uses} usos
                </div>
              </div>
            </CardContent>
            <CardFooter className="pt-3 border-t bg-muted/20">
              <div className="flex justify-between items-center w-full">
                <span className="text-xs text-muted-foreground flex items-center gap-1">
                  <Clock className="h-3 w-3" /> {template.lastUsed}
                </span>
                <Button size="sm" variant="outline" className="bg-background">Usar Modelo</Button>
              </div>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}
