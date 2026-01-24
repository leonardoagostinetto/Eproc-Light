import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Settings, Clock, Save, CheckCircle, ShieldAlert } from "lucide-react";
import { sessionApi } from "@/lib/api";
import { usePermissions } from "@/hooks/usePermissions";

export default function AdminSettingsPage() {
  const { canAccessAdmin, isLoading: permissionsLoading } = usePermissions();
  const [organizationId, setOrganizationId] = useState<string | null>(null);
  const [sessionTimeout, setSessionTimeout] = useState<number>(30);
  const [originalTimeout, setOriginalTimeout] = useState<number>(30);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const meResponse = await fetch("/api/me", { credentials: "include" });
        if (!meResponse.ok) {
          setError("Não foi possível carregar as informações do usuário");
          setIsLoading(false);
          return;
        }
        const meData = await meResponse.json();
        if (meData.organizationId) {
          setOrganizationId(meData.organizationId);
        }
        
        const sessionInfo = await sessionApi.getInfo();
        setSessionTimeout(sessionInfo.timeoutMinutes);
        setOriginalTimeout(sessionInfo.timeoutMinutes);
      } catch (err) {
        console.error("Error fetching settings:", err);
        setError("Erro ao carregar configurações");
      } finally {
        setIsLoading(false);
      }
    };
    fetchSettings();
  }, []);

  if (permissionsLoading || isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#003467]" />
      </div>
    );
  }

  if (!canAccessAdmin) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-center">
        <ShieldAlert className="h-16 w-16 text-red-500 mb-4" />
        <h2 className="text-xl font-semibold text-gray-900 mb-2">Acesso Negado</h2>
        <p className="text-muted-foreground">
          Você não tem permissão para acessar as configurações administrativas.
        </p>
      </div>
    );
  }

  const handleSave = async () => {
    if (!organizationId) return;
    
    setIsSaving(true);
    setError(null);
    setSaveSuccess(false);
    
    try {
      await sessionApi.updateSettings(organizationId, sessionTimeout);
      setOriginalTimeout(sessionTimeout);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err: any) {
      setError(err.message || "Erro ao salvar configurações");
    } finally {
      setIsSaving(false);
    }
  };

  const hasChanges = sessionTimeout !== originalTimeout;

  const presetTimeouts = [
    { label: "15 min", value: 15 },
    { label: "30 min", value: 30 },
    { label: "1 hora", value: 60 },
    { label: "2 horas", value: 120 },
    { label: "4 horas", value: 240 },
    { label: "8 horas", value: 480 },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-[#003467]">Configurações</h1>
        <p className="text-muted-foreground mt-1">
          Gerencie as configurações da organização
        </p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="p-2 bg-[#003467]/10 rounded-lg">
              <Clock className="h-5 w-5 text-[#003467]" />
            </div>
            <div>
              <CardTitle>Timeout de Sessão</CardTitle>
              <CardDescription>
                Configure o tempo de inatividade antes da sessão expirar automaticamente
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-3">
            <Label htmlFor="timeout">Tempo de timeout (minutos)</Label>
            <div className="flex gap-3">
              <Input
                id="timeout"
                type="number"
                min={5}
                max={480}
                value={sessionTimeout}
                onChange={(e) => setSessionTimeout(parseInt(e.target.value) || 30)}
                className="w-32"
                data-testid="input-session-timeout"
              />
              <span className="text-sm text-muted-foreground self-center">
                (mínimo 5, máximo 480 minutos)
              </span>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Presets rápidos</Label>
            <div className="flex flex-wrap gap-2">
              {presetTimeouts.map((preset) => (
                <Button
                  key={preset.value}
                  variant={sessionTimeout === preset.value ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSessionTimeout(preset.value)}
                  className={sessionTimeout === preset.value ? "bg-[#003467]" : ""}
                  data-testid={`btn-preset-${preset.value}`}
                >
                  {preset.label}
                </Button>
              ))}
            </div>
          </div>

          <div className="bg-muted/50 p-4 rounded-lg">
            <h4 className="font-medium mb-2">Como funciona</h4>
            <ul className="text-sm text-muted-foreground space-y-1">
              <li>• O sistema monitora a atividade do usuário</li>
              <li>• Após o tempo configurado sem atividade, a sessão expira</li>
              <li>• Um aviso é exibido 5 minutos antes do timeout</li>
              <li>• O usuário pode estender a sessão clicando em "Continuar Trabalhando"</li>
            </ul>
          </div>

          {error && (
            <div className="text-red-600 text-sm bg-red-50 p-3 rounded-md">
              {error}
            </div>
          )}

          <div className="flex items-center gap-3">
            <Button
              onClick={handleSave}
              disabled={isSaving || !hasChanges}
              className="bg-[#003467] hover:bg-[#002244]"
              data-testid="btn-save-settings"
            >
              {isSaving ? (
                <>
                  <Settings className="mr-2 h-4 w-4 animate-spin" />
                  Salvando...
                </>
              ) : (
                <>
                  <Save className="mr-2 h-4 w-4" />
                  Salvar Configurações
                </>
              )}
            </Button>
            
            {saveSuccess && (
              <div className="flex items-center text-green-600 text-sm">
                <CheckCircle className="mr-1 h-4 w-4" />
                Configurações salvas com sucesso!
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
