import { useState, useEffect, useRef } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { Copy, Code, Eye, Palette } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function AdminWidgetPage() {
  const { toast } = useToast();
  const [orgId, setOrgId] = useState("");
  const [primaryColor, setPrimaryColor] = useState("#003467");
  const [accentColor, setAccentColor] = useState("#3DDE59");
  const [maxItems, setMaxItems] = useState(10);
  const [showDeadline, setShowDeadline] = useState(true);
  const [showValue, setShowValue] = useState(false);
  const [refreshInterval, setRefreshInterval] = useState(60);
  const previewRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch("/api/me", { credentials: "include" })
      .then(r => r.json())
      .then(data => { if (data.organizationId) setOrgId(data.organizationId); })
      .catch(() => {});
  }, []);

  const baseUrl = window.location.origin;

  const embedCode = `<div id="ahlex-widget"></div>
<script
  src="${baseUrl}/embed.js"
  data-org-id="${orgId}"
  data-primary-color="${primaryColor}"
  data-accent-color="${accentColor}"
  data-max-items="${maxItems}"
  data-show-deadline="${showDeadline}"
  data-show-value="${showValue}"
  data-refresh="${refreshInterval}"
></script>`;

  const handleCopy = () => {
    navigator.clipboard.writeText(embedCode).then(() => {
      toast({ title: "Copiado!", description: "Código de embed copiado para a área de transferência." });
    });
  };

  const [activeTab, setActiveTab] = useState("config");

  const [previewData, setPreviewData] = useState<any>(null);
  const [previewLoading, setPreviewLoading] = useState(false);

  useEffect(() => {
    if (activeTab !== "preview" || !orgId) return;
    setPreviewLoading(true);
    fetch(`/api/widget/tenders/${orgId}`)
      .then(r => r.json())
      .then(data => { setPreviewData(data); setPreviewLoading(false); })
      .catch(() => setPreviewLoading(false));
  }, [activeTab, orgId, primaryColor, accentColor, maxItems, showDeadline, showValue]);

  return (
    <div className="container mx-auto py-8 px-4 max-w-5xl">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900" data-testid="widget-page-title">Widget Embarcável</h1>
        <p className="text-gray-500 mt-1">Configure e incorpore o widget de concorrências em seu site externo (RF-52 a RF-54)</p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList>
          <TabsTrigger value="config" data-testid="tab-config"><Palette className="w-4 h-4 mr-2" />Configuração</TabsTrigger>
          <TabsTrigger value="code" data-testid="tab-code"><Code className="w-4 h-4 mr-2" />Código</TabsTrigger>
          <TabsTrigger value="preview" data-testid="tab-preview"><Eye className="w-4 h-4 mr-2" />Preview</TabsTrigger>
        </TabsList>

        <TabsContent value="config">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Cores e Branding</CardTitle>
                <CardDescription>Personalize o visual do widget para combinar com seu site</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="primaryColor">Cor Principal</Label>
                  <div className="flex gap-2 items-center">
                    <input type="color" id="primaryColor" value={primaryColor} onChange={(e) => setPrimaryColor(e.target.value)} className="w-10 h-10 rounded cursor-pointer border" data-testid="input-primary-color" />
                    <Input value={primaryColor} onChange={(e) => setPrimaryColor(e.target.value)} className="flex-1" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="accentColor">Cor de Destaque</Label>
                  <div className="flex gap-2 items-center">
                    <input type="color" id="accentColor" value={accentColor} onChange={(e) => setAccentColor(e.target.value)} className="w-10 h-10 rounded cursor-pointer border" data-testid="input-accent-color" />
                    <Input value={accentColor} onChange={(e) => setAccentColor(e.target.value)} className="flex-1" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Opções de Exibição</CardTitle>
                <CardDescription>Configure o que será mostrado no widget</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="maxItems">Máximo de Itens</Label>
                  <Input type="number" id="maxItems" value={maxItems} onChange={(e) => setMaxItems(Number(e.target.value))} min={1} max={20} data-testid="input-max-items" />
                </div>
                <div className="flex items-center justify-between">
                  <Label htmlFor="showDeadline">Mostrar Prazo</Label>
                  <Switch id="showDeadline" checked={showDeadline} onCheckedChange={setShowDeadline} data-testid="switch-show-deadline" />
                </div>
                <div className="flex items-center justify-between">
                  <Label htmlFor="showValue">Mostrar Valor Estimado</Label>
                  <Switch id="showValue" checked={showValue} onCheckedChange={setShowValue} data-testid="switch-show-value" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="refresh">Atualização Automática (segundos)</Label>
                  <Input type="number" id="refresh" value={refreshInterval} onChange={(e) => setRefreshInterval(Number(e.target.value))} min={0} max={600} data-testid="input-refresh" />
                  <p className="text-xs text-gray-400">0 = desativado</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="code">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2"><Code className="w-5 h-5" />Código de Incorporação</CardTitle>
              <CardDescription>Copie e cole este código no HTML do seu site externo</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="relative">
                <pre className="bg-gray-900 text-gray-100 p-4 rounded-lg text-sm overflow-x-auto whitespace-pre-wrap" data-testid="embed-code-block">
                  {embedCode}
                </pre>
                <Button size="sm" className="absolute top-2 right-2" onClick={handleCopy} data-testid="button-copy-embed">
                  <Copy className="w-4 h-4 mr-1" /> Copiar
                </Button>
              </div>
              <div className="mt-4 p-4 bg-blue-50 rounded-lg text-sm text-blue-800">
                <p className="font-medium mb-2">Instruções:</p>
                <ol className="list-decimal ml-4 space-y-1">
                  <li>Copie o código acima</li>
                  <li>Cole no HTML do seu site, onde deseja exibir o widget</li>
                  <li>O widget carregará automaticamente as concorrências públicas</li>
                  <li>Atualização automática a cada {refreshInterval} segundos</li>
                </ol>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="preview">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2"><Eye className="w-5 h-5" />Preview do Widget</CardTitle>
              <CardDescription>Visualize como o widget aparecerá no seu site</CardDescription>
            </CardHeader>
            <CardContent>
              <div ref={previewRef} data-testid="widget-preview" className="bg-gray-50 rounded-lg p-4 min-h-[300px]">
                {previewLoading && <p className="text-center text-gray-400 py-8">Carregando preview...</p>}
                {!previewLoading && previewData && (
                  <div style={{ maxWidth: 480, fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }} data-testid="widget-preview-rendered">
                    <div style={{ background: primaryColor, color: 'white', padding: '16px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderRadius: '12px 12px 0 0' }}>
                      <h3 style={{ margin: 0, fontSize: 16, fontWeight: 600 }}>Concorrências Abertas</h3>
                      <span style={{ background: accentColor, color: primaryColor, fontSize: 12, fontWeight: 700, padding: '3px 10px', borderRadius: 12 }}>{previewData.total}</span>
                    </div>
                    <div style={{ background: '#fff', borderRadius: '0 0 12px 12px', border: '1px solid #e2e8f0', borderTop: 'none' }}>
                      {previewData.tenders?.slice(0, maxItems).map((t: any) => (
                        <div key={t.id} style={{ padding: '14px 20px', borderBottom: '1px solid #f1f5f9' }} data-testid={`preview-tender-${t.id}`}>
                          <p style={{ fontSize: 14, fontWeight: 500, color: '#1e293b', margin: '0 0 4px' }}>{t.title}</p>
                          <p style={{ fontSize: 11, color: '#94a3b8', margin: '0 0 6px' }}>{t.code}</p>
                          <div style={{ display: 'flex', gap: 12 }}>
                            {showDeadline && t.deadline && (
                              <span style={{ fontSize: 11, color: '#64748b' }}>
                                {new Date(t.deadline).toLocaleDateString('pt-BR')}
                              </span>
                            )}
                            <span style={{ background: '#eff6ff', color: '#2563eb', fontSize: 10, fontWeight: 600, padding: '2px 8px', borderRadius: 4, textTransform: 'uppercase' as const }}>
                              {t.type?.toUpperCase()}
                            </span>
                            {showValue && t.estimatedValue && t.estimatedValue !== '0' && (
                              <span style={{ fontSize: 11, color: '#64748b' }}>
                                {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: t.currency || 'BRL' }).format(Number(t.estimatedValue))}
                              </span>
                            )}
                          </div>
                        </div>
                      ))}
                      {(!previewData.tenders || previewData.tenders.length === 0) && (
                        <p style={{ padding: '32px 20px', textAlign: 'center', color: '#94a3b8', fontSize: 13 }}>Nenhuma concorrência aberta no momento.</p>
                      )}
                    </div>
                    <p style={{ textAlign: 'center', fontSize: 11, color: '#94a3b8', marginTop: 8 }}>Powered by Ahlex E-proc</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
