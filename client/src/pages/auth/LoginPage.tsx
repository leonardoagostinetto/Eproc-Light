import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Link, useLocation } from "wouter";
import { useState } from "react";
import { Eye, EyeOff, Loader2, ArrowRight } from "lucide-react";

export default function LoginPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [, setLocation] = useLocation();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    // Simulate API call
    setTimeout(() => {
      setIsLoading(false);
      setLocation("/dashboard");
    }, 1500);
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

      {/* Right Side - Login Form */}
      <div className="flex items-center justify-center p-6 sm:p-12 bg-white">
        <div className="w-full max-w-[400px] space-y-8">
          <div className="space-y-2">
            <h2 className="text-3xl font-heading font-bold tracking-tight text-[#003467]">Bem-vindo</h2>
            <p className="text-muted-foreground">Entre para gerenciar seus suprimentos.</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-[#003467] font-semibold">E-mail corporativo</Label>
                <Input 
                  id="email" 
                  type="email" 
                  placeholder="nome@empresa.com.br" 
                  required 
                  className="h-12 bg-gray-50 border-gray-200 focus:border-[#3DDE59] focus:ring-[#3DDE59] transition-all rounded-sm" 
                />
              </div>
              
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password" className="text-[#003467] font-semibold">Senha</Label>
                  <Button variant="link" className="p-0 h-auto font-normal text-xs text-[#003467]/80 hover:text-[#3DDE59]">Esqueceu a senha?</Button>
                </div>
                <div className="relative">
                  <Input 
                    id="password" 
                    type={showPassword ? "text" : "password"} 
                    required 
                    className="h-12 pr-10 bg-gray-50 border-gray-200 focus:border-[#3DDE59] focus:ring-[#3DDE59] transition-all rounded-sm" 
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
              </div>
            </div>

            <Button type="submit" className="w-full h-12 text-base font-bold shadow-none hover:shadow-lg transition-all rounded-sm bg-[#3DDE59] hover:bg-[#32b849] text-[#003467]" disabled={isLoading}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              ACESSAR PLATAFORMA
              {!isLoading && <ArrowRight className="ml-2 h-4 w-4" />}
            </Button>
          </form>

          <p className="text-center text-sm text-muted-foreground mt-8">
            <Link href="/register" className="font-semibold text-[#003467] hover:text-[#3DDE59] transition-colors">Criar uma conta empresarial</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
