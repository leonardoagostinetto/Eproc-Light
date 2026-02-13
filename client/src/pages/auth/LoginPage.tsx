import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Link, useLocation } from "wouter";
import { useState } from "react";
import { Eye, EyeOff, Loader2, ArrowRight, Shield, UserCog, ShoppingCart, CheckCircle, FileText, Briefcase, Building, Users } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { demoApi } from "@/lib/api";
import { useQueryClient } from "@tanstack/react-query";
import { BUYER_PROFILES, SUPPLIER_PROFILES, type DemoProfile } from "@shared/demoProfiles";

const iconMap: Record<string, React.ElementType> = {
  Shield,
  UserCog,
  ShoppingCart,
  CheckCircle,
  FileText,
  Briefcase,
  Building,
};

function DemoProfileCard({ profile, onLogin, isLoading }: { profile: DemoProfile; onLogin: (id: string) => void; isLoading: boolean }) {
  const Icon = iconMap[profile.icon] || Users;
  
  return (
    <Card 
      className="cursor-pointer hover:border-[#3DDE59] hover:shadow-md transition-all group"
      onClick={() => !isLoading && onLogin(profile.id)}
      data-testid={`demo-card-${profile.id}`}
    >
      <CardContent className="p-4 flex items-start gap-3">
        <div className="w-10 h-10 rounded-lg bg-[#003467]/10 group-hover:bg-[#3DDE59]/20 flex items-center justify-center flex-shrink-0 transition-colors">
          <Icon className="w-5 h-5 text-[#003467] group-hover:text-[#3DDE59]" />
        </div>
        <div className="flex-1 min-w-0">
          <h4 className="font-semibold text-[#003467] text-sm group-hover:text-[#3DDE59] transition-colors">
            {profile.name}
          </h4>
          <p className="text-xs text-muted-foreground truncate">
            {profile.description}
          </p>
          <p className="text-xs text-muted-foreground/60 mt-1 truncate">
            {profile.email}
          </p>
        </div>
        {isLoading ? (
          <Loader2 className="w-4 h-4 animate-spin text-[#3DDE59]" />
        ) : (
          <ArrowRight className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
        )}
      </CardContent>
    </Card>
  );
}

export default function LoginPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loadingProfileId, setLoadingProfileId] = useState<string | null>(null);
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setLoginError("");
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.error);
      await queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      setLocation(result.redirectTo || "/dashboard");
    } catch (err: any) {
      setLoginError(err.message || "Erro ao fazer login. Tente novamente.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDemoLogin = async (profileId: string) => {
    setLoadingProfileId(profileId);
    try {
      const response: any = await demoApi.login(profileId);
      if (response.success && response.redirectTo) {
        await queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
        setLocation(response.redirectTo);
      }
    } catch (error) {
      console.error("Demo login error:", error);
    } finally {
      setLoadingProfileId(null);
    }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      {/* Left Side - Brand / Marketing - AHLEX BRAND IDENTITY */}
      <div className="hidden lg:flex flex-col justify-between bg-sidebar p-16 text-white relative overflow-hidden">
        
        {/* Abstract Geometric Elements (Slides 11-13 - Traves e Ângulos) */}
        {/* Large Circle/Angle Accent */}
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-[#3DDE59] rounded-full blur-[150px] opacity-10 translate-x-1/3 -translate-y-1/3 pointer-events-none" />
        
        {/* Horizontal Bar Motif */}
        <div className="absolute top-20 left-0 w-32 h-2 bg-[#3DDE59] rounded-r-full" />
        
        <div className="z-10 relative h-full flex flex-col justify-between">
          <div className="flex items-center gap-3">
            {/* Logo Construction */}
            <div className="font-heading font-extrabold text-3xl tracking-tighter text-white">
              ahlex
              <span className="text-[#3DDE59] text-4xl leading-none">.</span>
            </div>
          </div>
          
          <div className="max-w-xl space-y-6">
            <h1 className="text-5xl font-heading font-bold leading-[1.1] tracking-tight">
              Automação de compras para otimizar o relacionamento.
            </h1>
            <p className="text-xl text-white/80 font-light leading-relaxed max-w-md">
              A plataforma definitiva para conectar compradores e fornecedores com inteligência, transparência e agilidade.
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

      {/* Right Side - Login Form + Demo Access */}
      <div className="flex items-center justify-center p-6 sm:p-12 bg-white overflow-y-auto">
        <div className="w-full max-w-[480px] space-y-8">
          <div className="space-y-2">
            <h2 className="text-3xl font-heading font-bold tracking-tight text-[#003467]">Bem-vindo</h2>
            <p className="text-muted-foreground">Entre para gerenciar seus suprimentos.</p>
          </div>

          {/* Tabs: Login tradicional vs Acesso Demo */}
          <Tabs defaultValue="demo" className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-6">
              <TabsTrigger value="login" data-testid="tab-login">Login Corporativo</TabsTrigger>
              <TabsTrigger value="demo" data-testid="tab-demo">Acesso Rápido</TabsTrigger>
            </TabsList>

            {/* Tab: Login Corporativo */}
            <TabsContent value="login" className="space-y-6">
              <form onSubmit={handleLogin} className="space-y-6">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="email" className="text-[#003467] font-semibold">E-mail corporativo</Label>
                    <Input 
                      id="email" 
                      type="email" 
                      placeholder="nome@empresa.com.br" 
                      required 
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      data-testid="input-email"
                      className="h-12 bg-gray-50 border-gray-200 focus:border-[#3DDE59] focus:ring-[#3DDE59] transition-all rounded-sm" 
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="password" className="text-[#003467] font-semibold">Senha</Label>
                      <Link href="/forgot-password" className="p-0 h-auto font-normal text-xs text-[#003467]/80 hover:text-[#3DDE59]" data-testid="link-forgot-password">Esqueceu a senha?</Link>
                    </div>
                    <div className="relative">
                      <Input 
                        id="password" 
                        type={showPassword ? "text" : "password"} 
                        required 
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        data-testid="input-password"
                        className="h-12 pr-10 bg-gray-50 border-gray-200 focus:border-[#3DDE59] focus:ring-[#3DDE59] transition-all rounded-sm" 
                      />
                      <Button 
                        type="button" 
                        variant="ghost" 
                        size="icon" 
                        className="absolute right-0 top-0 h-full w-10 text-muted-foreground hover:bg-transparent"
                        onClick={() => setShowPassword(!showPassword)}
                        data-testid="btn-toggle-password"
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </Button>
                    </div>
                  </div>
                </div>

                {loginError && (
                  <Alert variant="destructive">
                    <AlertDescription>{loginError}</AlertDescription>
                  </Alert>
                )}

                <Button 
                  type="submit" 
                  className="w-full h-12 text-base font-bold shadow-none hover:shadow-lg transition-all rounded-sm bg-[#3DDE59] hover:bg-[#32b849] text-[#003467]" 
                  disabled={isLoading}
                  data-testid="btn-login"
                >
                  {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  ACESSAR PLATAFORMA
                  {!isLoading && <ArrowRight className="ml-2 h-4 w-4" />}
                </Button>
              </form>

              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-white px-2 text-muted-foreground">ou</span>
                </div>
              </div>

              <Button 
                variant="outline" 
                className="w-full h-12" 
                onClick={() => window.location.href = "/api/login"}
                data-testid="btn-replit-login"
              >
                <svg className="w-5 h-5 mr-2" viewBox="0 0 32 32" fill="none">
                  <path d="M7 5.5C7 4.67157 7.67157 4 8.5 4H15.5C16.3284 4 17 4.67157 17 5.5V12.5C17 13.3284 16.3284 14 15.5 14H8.5C7.67157 14 7 13.3284 7 12.5V5.5Z" fill="#F26207"/>
                  <path d="M17 19.5C17 18.6716 17.6716 18 18.5 18H25.5C26.3284 18 27 18.6716 27 19.5V26.5C27 27.3284 26.3284 28 25.5 28H18.5C17.6716 28 17 27.3284 17 26.5V19.5Z" fill="#F26207"/>
                  <path d="M17 5.5C17 4.67157 17.6716 4 18.5 4H25.5C26.3284 4 27 4.67157 27 5.5V12.5C27 13.3284 26.3284 14 25.5 14H18.5C17.6716 14 17 13.3284 17 12.5V5.5Z" fill="#0D0D0D"/>
                  <path d="M7 19.5C7 18.6716 7.67157 18 8.5 18H15.5C16.3284 18 17 18.6716 17 19.5V26.5C17 27.3284 16.3284 28 15.5 28H8.5C7.67157 28 7 27.3284 7 26.5V19.5Z" fill="#0D0D0D"/>
                </svg>
                Login com Replit
              </Button>
            </TabsContent>

            {/* Tab: Acesso Rápido Demo */}
            <TabsContent value="demo" className="space-y-6">
              <div className="text-center space-y-1 mb-4">
                <p className="text-sm text-muted-foreground">
                  Explore a plataforma com um perfil de demonstração.
                </p>
                <p className="text-xs text-muted-foreground/60">
                  Clique em um perfil para acessar instantaneamente.
                </p>
              </div>

              {/* Lado Comprador */}
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-[#003467]" />
                  <h3 className="text-sm font-semibold text-[#003467]">Lado Comprador</h3>
                </div>
                <div className="grid gap-2">
                  {BUYER_PROFILES.map((profile) => (
                    <DemoProfileCard
                      key={profile.id}
                      profile={profile}
                      onLogin={handleDemoLogin}
                      isLoading={loadingProfileId === profile.id}
                    />
                  ))}
                </div>
              </div>

              {/* Lado Fornecedor */}
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-[#3DDE59]" />
                  <h3 className="text-sm font-semibold text-[#003467]">Lado Fornecedor</h3>
                </div>
                <div className="grid gap-2">
                  {SUPPLIER_PROFILES.map((profile) => (
                    <DemoProfileCard
                      key={profile.id}
                      profile={profile}
                      onLogin={handleDemoLogin}
                      isLoading={loadingProfileId === profile.id}
                    />
                  ))}
                </div>
              </div>
            </TabsContent>
          </Tabs>

          <p className="text-center text-sm text-muted-foreground mt-8">
            Entre com sua conta corporativa usando um dos métodos acima.
          </p>

          <div className="text-center space-y-2">
            <p className="text-sm text-muted-foreground">
              Não tem uma conta?{" "}
              <Link href="/signup" className="text-[#003467] font-semibold hover:text-[#3DDE59] transition-colors" data-testid="link-signup">
                Cadastrar-se
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
