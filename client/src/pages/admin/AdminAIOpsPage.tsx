import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle,
  CardDescription 
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { 
  BrainCircuit, 
  Sparkles, 
  History, 
  Save,
  MessageSquareWarning,
  RefreshCw
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function AdminAIOpsPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-heading font-bold text-foreground">AI Ops & Prompt Engineering</h1>
          <p className="text-muted-foreground">Gestão da inteligência, prompts do sistema e monitoramento de LLM.</p>
        </div>
        <div className="flex items-center gap-2">
           <Button variant="outline" className="gap-2">
             <History className="h-4 w-4" /> Logs de Versão
           </Button>
           <Button className="bg-purple-600 text-white hover:bg-purple-700 gap-2">
             <RefreshCw className="h-4 w-4" /> Hot-Swap Prompts
           </Button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-purple-500" />
              Editor de System Prompts
            </CardTitle>
            <CardDescription>
              Atualize as instruções da IA em tempo real sem deploy.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="rfp-gen">
              <TabsList className="mb-4">
                <TabsTrigger value="rfp-gen">Geração de RFP</TabsTrigger>
                <TabsTrigger value="supplier-match">Supplier Match</TabsTrigger>
                <TabsTrigger value="negotiation">Negociação Bot</TabsTrigger>
              </TabsList>
              
              <TabsContent value="rfp-gen" className="space-y-4">
                 <div className="space-y-2">
                   <label className="text-sm font-medium">Instrução de Sistema (Contexto)</label>
                   <Textarea 
                     className="min-h-[300px] font-mono text-sm bg-muted/20" 
                     defaultValue={`Você é um especialista em compras corporativas (Procurement) com foco em especificações técnicas detalhadas.
Seu objetivo é ajudar o usuário a criar uma RFP completa, estruturada e profissional.
                     
DIRETRIZES:
1. Sempre use linguagem formal e técnica adequada ao setor (TI, Marketing, Logística).
2. Sugira SLAs agressivos mas realistas.
3. Inclua cláusulas de penalidade padrão para o Brasil (Multas, Rescisão).
4. Se o usuário for vago (ex: "quero comprar computadores"), faça perguntas de qualificação (Specs, Qtd, OS).

SAÍDA ESPERADA:
JSON estruturado contendo: Introdução, Escopo Técnico, Matriz de Responsabilidades, Cronograma.`}
                   />
                 </div>
                 <div className="flex justify-end gap-2">
                   <Button variant="outline">Testar Prompt</Button>
                   <Button className="gap-2"><Save className="h-4 w-4" /> Salvar Versão v3.4</Button>
                 </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
               <CardTitle>Configuração de Modelo (Tierização)</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-3 border rounded-lg bg-purple-50 border-purple-100">
                <div className="font-bold text-sm text-purple-900 mb-1">Enterprise Tier</div>
                <div className="flex items-center justify-between">
                   <Badge className="bg-purple-600">GPT-4 Turbo</Badge>
                   <span className="text-xs text-muted-foreground">Alta Precisão</span>
                </div>
              </div>
              <div className="p-3 border rounded-lg bg-blue-50 border-blue-100">
                <div className="font-bold text-sm text-blue-900 mb-1">Pro Tier</div>
                <div className="flex items-center justify-between">
                   <Badge className="bg-blue-600">Claude 3 Haiku</Badge>
                   <span className="text-xs text-muted-foreground">Balanceado</span>
                </div>
              </div>
              <div className="p-3 border rounded-lg bg-slate-50 border-slate-100">
                <div className="font-bold text-sm text-slate-900 mb-1">Free Tier</div>
                <div className="flex items-center justify-between">
                   <Badge variant="secondary">Llama 3 8B</Badge>
                   <span className="text-xs text-muted-foreground">Velocidade</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
               <CardTitle className="flex items-center gap-2 text-amber-700">
                 <MessageSquareWarning className="h-4 w-4" /> 
                 Log de Alucinações
               </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="text-xs border-b pb-2">
                   <span className="font-bold text-red-600">Erro #992</span> - 10:42 AM
                   <p className="text-muted-foreground mt-1">IA inventou uma norma ISO inexistente (ISO-99999) para RFP de limpeza.</p>
                </div>
                <div className="text-xs border-b pb-2">
                   <span className="font-bold text-red-600">Erro #991</span> - Ontem
                   <p className="text-muted-foreground mt-1">Falha matemática no cálculo de TCO (Total Cost of Ownership).</p>
                </div>
              </div>
              <Button variant="link" className="text-xs px-0 mt-2">Ver Log Completo</Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}