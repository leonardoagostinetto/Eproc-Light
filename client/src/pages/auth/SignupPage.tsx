import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Link, useLocation } from "wouter";
import { useState } from "react";
import { Loader2, ArrowRight, Eye, EyeOff, CheckCircle, Building, Briefcase } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

export default function SignupPage() {
  const [activeTab, setActiveTab] = useState<"buyer" | "supplier">("buyer");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [org, setOrg] = useState("");
  const [cnpj, setCnpj] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [, setLocation] = useLocation();
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  const validateField = (field: string, value: string): string => {
    switch (field) {
      case "name":
        if (!value.trim() || value.trim().length < 2) return "Nome é obrigatório (mínimo 2 caracteres)";
        return "";
      case "email":
        if (!value.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return "E-mail inválido";
        return "";
      case "password":
        if (value.length < 6) return "A senha deve ter pelo menos 6 caracteres";
        return "";
      case "confirmPassword":
        if (value !== password) return "As senhas não coincidem";
        return "";
      default:
        return "";
    }
  };

  const handleFieldBlur = (field: string, value: string) => {
    setTouched(prev => ({ ...prev, [field]: true }));
    const error = validateField(field, value);
    setFieldErrors(prev => ({ ...prev, [field]: error }));
  };

  const handleFieldChange = (field: string, value: string, setter: (v: string) => void) => {
    setter(value);
    if (touched[field]) {
      const error = validateField(field, value);
      setFieldErrors(prev => ({ ...prev, [field]: error }));
    }
    if (field === "password" && touched.confirmPassword) {
      const cpError = confirmPassword !== value ? "As senhas não coincidem" : "";
      setFieldErrors(prev => ({ ...prev, confirmPassword: cpError }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const allErrors: Record<string, string> = {};
    const fields = { name, email, password, confirmPassword };
    for (const [field, value] of Object.entries(fields)) {
      const err = validateField(field, value);
      if (err) allErrors[field] = err;
    }
    if (Object.keys(allErrors).length > 0) {
      setFieldErrors(allErrors);
      setTouched({ name: true, email: true, password: true, confirmPassword: true });
      return;
    }

    setIsLoading(true);
    try {
      const url = activeTab === "buyer" ? "/api/auth/register/buyer" : "/api/auth/register/supplier";
      const data = activeTab === "buyer" 
        ? { name, email, organizationName: org, cnpj: cnpj || undefined, password }
        : { name, email, companyName: org, cnpj: cnpj || undefined, password };
      const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
      const result = await res.json();
      if (!res.ok) throw new Error(result.error);
      setSuccess(true);
    } catch (err: any) {
      setError(err.message || "Erro ao criar conta. Tente novamente.");
    } finally {
      setIsLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white p-6">
        <div className="w-full max-w-md text-center space-y-6">
          <div className="w-16 h-16 rounded-full bg-[#3DDE59]/20 flex items-center justify-center mx-auto">
            <CheckCircle className="w-8 h-8 text-[#3DDE59]" />
          </div>
          <h2 className="text-2xl font-heading font-bold text-[#003467]">Conta criada com sucesso!</h2>
          <p className="text-muted-foreground">
            Sua conta foi criada. Agora você pode fazer login na plataforma.
          </p>
          <Link href="/login" className="inline-flex items-center gap-2 text-[#003467] font-semibold hover:text-[#3DDE59] transition-colors" data-testid="link-login-success">
            Ir para o login <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    );
  }

  const renderForm = () => (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="register-name" className="text-[#003467] font-semibold">Nome completo</Label>
        <Input
          id="register-name"
          value={name}
          onChange={(e) => handleFieldChange("name", e.target.value, setName)}
          onBlur={() => handleFieldBlur("name", name)}
          placeholder="Seu nome completo"
          required
          data-testid="input-register-name"
          aria-describedby={touched.name && fieldErrors.name ? "error-name-msg" : undefined}
          aria-invalid={!!(touched.name && fieldErrors.name)}
          className="h-12 bg-gray-50 border-gray-200 focus:border-[#3DDE59] focus:ring-[#3DDE59] rounded-sm"
        />
        {touched.name && fieldErrors.name && (
          <p className="text-xs text-destructive mt-1" data-testid="error-name" id="error-name-msg" role="alert">{fieldErrors.name}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="register-email" className="text-[#003467] font-semibold">E-mail</Label>
        <Input
          id="register-email"
          type="email"
          value={email}
          onChange={(e) => handleFieldChange("email", e.target.value, setEmail)}
          onBlur={() => handleFieldBlur("email", email)}
          placeholder="nome@empresa.com.br"
          required
          data-testid="input-register-email"
          aria-describedby={touched.email && fieldErrors.email ? "error-email-msg" : undefined}
          aria-invalid={!!(touched.email && fieldErrors.email)}
          className="h-12 bg-gray-50 border-gray-200 focus:border-[#3DDE59] focus:ring-[#3DDE59] rounded-sm"
        />
        {touched.email && fieldErrors.email && (
          <p className="text-xs text-destructive mt-1" data-testid="error-email" id="error-email-msg" role="alert">{fieldErrors.email}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="register-org" className="text-[#003467] font-semibold">
          {activeTab === "buyer" ? "Organização" : "Nome da Empresa"}
        </Label>
        <Input
          id="register-org"
          value={org}
          onChange={(e) => setOrg(e.target.value)}
          placeholder={activeTab === "buyer" ? "Nome da organização" : "Nome da empresa"}
          required
          data-testid="input-register-org"
          className="h-12 bg-gray-50 border-gray-200 focus:border-[#3DDE59] focus:ring-[#3DDE59] rounded-sm"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="register-cnpj" className="text-[#003467] font-semibold">
          CNPJ {activeTab === "buyer" && <span className="text-muted-foreground font-normal">(opcional)</span>}
          {activeTab === "supplier" && <span className="text-muted-foreground font-normal">(opcional)</span>}
        </Label>
        <Input
          id="register-cnpj"
          value={cnpj}
          onChange={(e) => setCnpj(e.target.value)}
          placeholder="00.000.000/0000-00"
          data-testid="input-register-cnpj"
          className="h-12 bg-gray-50 border-gray-200 focus:border-[#3DDE59] focus:ring-[#3DDE59] rounded-sm"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="register-password" className="text-[#003467] font-semibold">Senha</Label>
        <div className="relative">
          <Input
            id="register-password"
            type={showPassword ? "text" : "password"}
            value={password}
            onChange={(e) => handleFieldChange("password", e.target.value, setPassword)}
            onBlur={() => handleFieldBlur("password", password)}
            required
            minLength={6}
            data-testid="input-register-password"
            aria-describedby={touched.password && fieldErrors.password ? "error-password-msg" : undefined}
            aria-invalid={!!(touched.password && fieldErrors.password)}
            className="h-12 pr-10 bg-gray-50 border-gray-200 focus:border-[#3DDE59] focus:ring-[#3DDE59] rounded-sm"
          />
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="absolute right-0 top-0 h-full w-10 text-muted-foreground hover:bg-transparent"
            onClick={() => setShowPassword(!showPassword)}
          >
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </Button>
        </div>
        {touched.password && fieldErrors.password && (
          <p className="text-xs text-destructive mt-1" data-testid="error-password" id="error-password-msg" role="alert">{fieldErrors.password}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="register-confirm-password" className="text-[#003467] font-semibold">Confirmar senha</Label>
        <div className="relative">
          <Input
            id="register-confirm-password"
            type={showConfirmPassword ? "text" : "password"}
            value={confirmPassword}
            onChange={(e) => handleFieldChange("confirmPassword", e.target.value, setConfirmPassword)}
            onBlur={() => handleFieldBlur("confirmPassword", confirmPassword)}
            required
            minLength={6}
            data-testid="input-register-confirm-password"
            aria-describedby={touched.confirmPassword && fieldErrors.confirmPassword ? "error-confirm-password-msg" : undefined}
            aria-invalid={!!(touched.confirmPassword && fieldErrors.confirmPassword)}
            className="h-12 pr-10 bg-gray-50 border-gray-200 focus:border-[#3DDE59] focus:ring-[#3DDE59] rounded-sm"
          />
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="absolute right-0 top-0 h-full w-10 text-muted-foreground hover:bg-transparent"
            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
          >
            {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </Button>
        </div>
        {touched.confirmPassword && fieldErrors.confirmPassword && (
          <p className="text-xs text-destructive mt-1" data-testid="error-confirm-password" id="error-confirm-password-msg" role="alert">{fieldErrors.confirmPassword}</p>
        )}
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <Button
        type="submit"
        className="w-full h-12 text-base font-bold shadow-none hover:shadow-lg transition-all rounded-sm bg-[#3DDE59] hover:bg-[#32b849] text-[#003467]"
        disabled={isLoading}
        data-testid="btn-register"
      >
        {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        CRIAR CONTA
        {!isLoading && <ArrowRight className="ml-2 h-4 w-4" />}
      </Button>
    </form>
  );

  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      <div className="hidden lg:flex flex-col justify-between bg-sidebar p-16 text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-[#3DDE59] rounded-full blur-[150px] opacity-10 translate-x-1/3 -translate-y-1/3 pointer-events-none" />
        <div className="absolute top-20 left-0 w-32 h-2 bg-[#3DDE59] rounded-r-full" />

        <div className="z-10 relative h-full flex flex-col justify-between">
          <div className="flex items-center gap-3">
            <Link href="/login">
              <div className="font-heading font-extrabold text-3xl tracking-tighter text-white cursor-pointer">
                ahlex
                <span className="text-[#3DDE59] text-4xl leading-none">.</span>
              </div>
            </Link>
          </div>

          <div className="max-w-xl space-y-6">
            <h1 className="text-5xl font-heading font-bold leading-[1.1] tracking-tight">
              Crie sua conta e comece a comprar melhor.
            </h1>
            <p className="text-xl text-white/80 font-light leading-relaxed max-w-md">
              Junte-se a milhares de empresas que já utilizam a plataforma Ahlex para otimizar seus processos de compras.
            </p>
          </div>

          <div className="flex items-center gap-8">
            <div className="flex flex-col">
              <span className="text-4xl font-bold text-[#3DDE59]">+10</span>
              <span className="text-sm text-white/60 uppercase tracking-widest font-semibold mt-1">Anos de Mercado</span>
            </div>
            <div className="w-px h-12 bg-white/20" />
            <div className="flex flex-col">
              <span className="text-4xl font-bold text-[#3DDE59]">20k+</span>
              <span className="text-sm text-white/60 uppercase tracking-widest font-semibold mt-1">Fornecedores</span>
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-center p-6 sm:p-12 bg-white overflow-y-auto">
        <div className="w-full max-w-[480px] space-y-6">
          <div className="space-y-2">
            <h2 className="text-3xl font-heading font-bold tracking-tight text-[#003467]">Criar conta</h2>
            <p className="text-muted-foreground">Preencha os dados para se registrar na plataforma.</p>
          </div>

          <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as "buyer" | "supplier")} className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-6">
              <TabsTrigger value="buyer" data-testid="tab-register-buyer" className="gap-2">
                <Briefcase className="w-4 h-4" />
                Comprador
              </TabsTrigger>
              <TabsTrigger value="supplier" data-testid="tab-register-supplier" className="gap-2">
                <Building className="w-4 h-4" />
                Fornecedor
              </TabsTrigger>
            </TabsList>

            <TabsContent value="buyer">
              {renderForm()}
            </TabsContent>

            <TabsContent value="supplier">
              {renderForm()}
            </TabsContent>
          </Tabs>

          <div className="text-center space-y-2">
            <p className="text-sm text-muted-foreground">
              Já tem uma conta?{" "}
              <Link href="/login" className="text-[#003467] font-semibold hover:text-[#3DDE59] transition-colors" data-testid="link-login">
                Faça login
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
