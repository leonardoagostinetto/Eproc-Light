import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { 
  Building2, 
  MapPin, 
  Globe, 
  Mail, 
  Phone,
  FileCheck,
  Upload,
  AlertTriangle,
  CheckCircle2,
  Download
} from "lucide-react";

export default function SupplierProfilePage() {
  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-heading font-bold text-[#003467]">Perfil da Empresa</h1>
          <p className="text-muted-foreground">Gerencie seus dados cadastrais, documentos e certificações.</p>
        </div>
        <div className="flex gap-3">
           <Button variant="outline">Pré-visualizar Perfil</Button>
           <Button className="bg-[#3DDE59] text-[#003467] font-bold hover:bg-[#32c94d]">Salvar Alterações</Button>
        </div>
      </div>

      <div className="flex items-center gap-6 p-6 bg-white rounded-lg shadow-sm border border-gray-100">
         <div className="h-24 w-24 rounded-lg bg-gray-100 flex items-center justify-center text-3xl font-bold text-[#003467] border-2 border-dashed border-gray-300">
            TC
         </div>
         <div className="flex-1">
            <h2 className="text-2xl font-bold text-[#003467]">TechCorp Inc.</h2>
            <div className="flex items-center gap-2 mt-1">
               <Badge className="bg-[#3DDE59] text-[#003467] hover:bg-[#3DDE59]">Homologado</Badge>
               <span className="text-sm text-muted-foreground">CNPJ: 12.345.678/0001-90</span>
            </div>
         </div>
         <div className="text-right text-sm">
            <div className="font-medium text-[#003467]">Data de Cadastro</div>
            <div className="text-muted-foreground">15 Jan 2024</div>
         </div>
      </div>

      <Tabs defaultValue="general" className="w-full">
        <TabsList className="w-full justify-start h-12 bg-white border-b rounded-none p-0 space-x-6">
          <TabsTrigger value="general" className="data-[state=active]:border-b-2 data-[state=active]:border-[#3DDE59] data-[state=active]:text-[#003467] rounded-none h-full bg-transparent px-2 font-medium">Dados Gerais</TabsTrigger>
          <TabsTrigger value="docs" className="data-[state=active]:border-b-2 data-[state=active]:border-[#3DDE59] data-[state=active]:text-[#003467] rounded-none h-full bg-transparent px-2 font-medium">Documentos & Certidões</TabsTrigger>
          <TabsTrigger value="finance" className="data-[state=active]:border-b-2 data-[state=active]:border-[#3DDE59] data-[state=active]:text-[#003467] rounded-none h-full bg-transparent px-2 font-medium">Dados Financeiros</TabsTrigger>
        </TabsList>
        
        <TabsContent value="general" className="pt-6 space-y-6">
           <Card className="border-none shadow-sm">
              <CardHeader>
                 <CardTitle>Informações de Contato</CardTitle>
              </CardHeader>
              <CardContent className="grid md:grid-cols-2 gap-6">
                 <div className="space-y-2">
                    <Label>Nome Fantasia</Label>
                    <div className="relative">
                       <Building2 className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                       <Input defaultValue="TechCorp Inc." className="pl-9" />
                    </div>
                 </div>
                 <div className="space-y-2">
                    <Label>Website</Label>
                    <div className="relative">
                       <Globe className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                       <Input defaultValue="https://techcorp.com" className="pl-9" />
                    </div>
                 </div>
                 <div className="space-y-2">
                    <Label>Email Comercial</Label>
                    <div className="relative">
                       <Mail className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                       <Input defaultValue="sales@techcorp.com" className="pl-9" />
                    </div>
                 </div>
                 <div className="space-y-2">
                    <Label>Telefone</Label>
                    <div className="relative">
                       <Phone className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                       <Input defaultValue="+55 11 3000-0000" className="pl-9" />
                    </div>
                 </div>
              </CardContent>
           </Card>

           <Card className="border-none shadow-sm">
              <CardHeader>
                 <CardTitle>Endereço Principal</CardTitle>
              </CardHeader>
              <CardContent className="grid md:grid-cols-2 gap-6">
                 <div className="space-y-2 md:col-span-2">
                    <Label>Logradouro</Label>
                    <div className="relative">
                       <MapPin className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                       <Input defaultValue="Av. Paulista, 1000 - Conj 12" className="pl-9" />
                    </div>
                 </div>
                 <div className="space-y-2">
                    <Label>Cidade</Label>
                    <Input defaultValue="São Paulo" />
                 </div>
                 <div className="space-y-2">
                    <Label>Estado</Label>
                    <Input defaultValue="SP" />
                 </div>
              </CardContent>
           </Card>
        </TabsContent>

        <TabsContent value="docs" className="pt-6">
           <Card className="border-none shadow-sm">
              <CardHeader>
                 <CardTitle>Documentos Regulatórios</CardTitle>
                 <CardDescription>Mantenha suas certidões atualizadas para participar de concorrências.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                 
                 {/* Valid Doc */}
                 <div className="flex items-center justify-between p-4 border rounded-lg bg-emerald-50/50 border-emerald-100">
                    <div className="flex items-center gap-4">
                       <div className="p-2 bg-emerald-100 rounded-full text-emerald-600">
                          <CheckCircle2 className="h-5 w-5" />
                       </div>
                       <div>
                          <div className="font-bold text-[#003467]">Contrato Social Atualizado</div>
                          <div className="text-xs text-muted-foreground">Vencimento: Indeterminado • Validado em 15/01/2026</div>
                       </div>
                    </div>
                    <div className="flex gap-2">
                       <Button variant="ghost" size="icon"><Download className="h-4 w-4" /></Button>
                    </div>
                 </div>

                 {/* Warning Doc */}
                 <div className="flex items-center justify-between p-4 border rounded-lg bg-amber-50/50 border-amber-100">
                    <div className="flex items-center gap-4">
                       <div className="p-2 bg-amber-100 rounded-full text-amber-600">
                          <AlertTriangle className="h-5 w-5" />
                       </div>
                       <div>
                          <div className="font-bold text-[#003467]">Certidão Negativa de Débitos (CND)</div>
                          <div className="text-xs text-amber-700 font-medium">Vence em 5 dias • Atualize agora</div>
                       </div>
                    </div>
                    <div className="flex gap-2">
                       <Button size="sm" variant="outline" className="border-amber-200 hover:bg-amber-100 text-amber-800">
                          <Upload className="h-3 w-3 mr-2" /> Atualizar
                       </Button>
                    </div>
                 </div>

                 {/* Upload New */}
                 <div className="border-2 border-dashed rounded-lg p-8 flex flex-col items-center justify-center text-muted-foreground hover:bg-muted/30 cursor-pointer transition-colors">
                    <Upload className="h-8 w-8 mb-3 text-[#3DDE59]" />
                    <div className="font-medium text-[#003467]">Upload de Novo Documento</div>
                    <div className="text-xs">Arraste arquivos ou clique para selecionar (PDF, Max 5MB)</div>
                 </div>

              </CardContent>
           </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
