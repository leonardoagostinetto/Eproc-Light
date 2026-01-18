import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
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
      {/* Left Side - Brand / Marketing - Updated to match Ahlex Identity */}
      <div className="hidden lg:flex flex-col justify-between bg-primary p-12 text-primary-foreground relative overflow-hidden">
        {/* Abstract shapes matching the brand manual's "Angles" and "Traves horizontais" concepts */}
        <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-white/5 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2 pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-black/10 rounded-full blur-[80px] translate-y-1/3 -translate-x-1/4 pointer-events-none" />
        
        <div className="z-10 relative">
          <div className="flex items-center gap-3 mb-12">
            {/* Ahlex Logo Placeholder - Using the 'A' symbol concept */}
            <div className="w-10 h-10 bg-white text-primary rounded flex items-center justify-center font-heading font-bold text-xl shadow-lg">
              A
            </div>
            <span className="font-heading font-bold text-2xl tracking-tight">Ahlex</span>
          </div>
          
          <div className="max-w-xl space-y-8 mt-20">
            <h1 className="text-5xl font-heading font-bold leading-tight tracking-tight">
              Automação de compras para otimizar o relacionamento.
            </h1>
            <p className="text-xl text-primary-foreground/90 font-light leading-relaxed max-w-md">
              Confiável, transparente e eficiente. A plataforma completa para a gestão de suprimentos da sua empresa.
            </p>
          </div>
        </div>

        <div className="z-10 space-y-6 relative">
          <div className="flex items-center gap-4 bg-white/10 backdrop-blur-sm p-4 rounded-lg border border-white/10 max-w-sm">
             <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center text-2xl">
               🚀
             </div>
             <div>
               <div className="text-sm font-medium opacity-80">Performance</div>
               <div className="font-bold text-lg">+35% Eficiência</div>
             </div>
          </div>
          <div className="text-sm text-primary-foreground/60 flex items-center gap-2">
            © 2026 Ahlex. Todos os direitos reservados.
          </div>
        </div>
      </div>

      {/* Right Side - Login Form - Clean & Minimalist */}
      <div className="flex items-center justify-center p-6 sm:p-12 bg-background">
        <div className="w-full max-w-[400px] space-y-8">
          <div className="text-center space-y-2">
            <h2 className="text-2xl font-heading font-bold tracking-tight text-foreground">Acessar Plataforma</h2>
            <p className="text-muted-foreground text-sm">Entre com suas credenciais para continuar.</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">E-mail corporativo</Label>
                <Input 
                  id="email" 
                  type="email" 
                  placeholder="nome@empresa.com.br" 
                  required 
                  className="h-11 bg-muted/30 border-input focus:border-primary transition-colors" 
                />
              </div>
              
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password">Senha</Label>
                  <Button variant="link" className="p-0 h-auto font-normal text-xs text-primary">Esqueceu a senha?</Button>
                </div>
                <div className="relative">
                  <Input 
                    id="password" 
                    type={showPassword ? "text" : "password"} 
                    required 
                    className="h-11 pr-10 bg-muted/30 border-input focus:border-primary transition-colors" 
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

            <Button type="submit" className="w-full h-11 text-base font-medium shadow-md hover:shadow-lg transition-all" disabled={isLoading}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Entrar
              {!isLoading && <ArrowRight className="ml-2 h-4 w-4" />}
            </Button>
          </form>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-muted" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-background px-2 text-muted-foreground">Ou continue com</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Button variant="outline" type="button" disabled={isLoading} className="h-10">
              <svg className="mr-2 h-4 w-4" viewBox="0 0 24 24">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
              </svg>
              Google
            </Button>
            <Button variant="outline" type="button" disabled={isLoading} className="h-10">
              <svg className="mr-2 h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
                 <path d="M11.4 24H0V12.6h11.4V24zM24 24H12.6V12.6H24V24zM11.4 11.4H0V0h11.4v11.4zM24 11.4H12.6V0H24v11.4z" />
              </svg>
              Microsoft
            </Button>
          </div>

          <p className="text-center text-sm text-muted-foreground mt-8">
            Ainda não tem conta? <Link href="/register" className="font-semibold text-primary hover:underline">Fale com vendas</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
