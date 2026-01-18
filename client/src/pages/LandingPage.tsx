import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { FileText, Users, DollarSign, Shield, Zap, BarChart3 } from "lucide-react";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-[#003467] rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-lg">A</span>
            </div>
            <span className="text-xl font-bold text-[#003467]" data-testid="text-app-name">Ahlex E-proc</span>
          </div>
          <a href="/api/login">
            <Button 
              className="bg-[#003467] hover:bg-[#002850] text-white"
              data-testid="button-login"
            >
              Entrar
            </Button>
          </a>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-20 text-center">
        <h1 
          className="text-4xl md:text-5xl lg:text-6xl font-bold text-[#003467] mb-6"
          data-testid="text-hero-title"
        >
          Plataforma Inteligente de
          <br />
          <span className="text-[#3DDE59]">Compras B2B</span>
        </h1>
        <p 
          className="text-lg md:text-xl text-slate-600 max-w-2xl mx-auto mb-10"
          data-testid="text-hero-tagline"
        >
          Simplifique seu processo de procurement com gestão completa de RFP/RFQ, 
          diretório de fornecedores e controle de orçamento em uma única plataforma.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <a href="/api/login">
            <Button 
              size="lg" 
              className="bg-[#3DDE59] hover:bg-[#35c750] text-[#003467] font-semibold px-8"
              data-testid="button-get-started"
            >
              Começar Agora
            </Button>
          </a>
          <Button 
            size="lg" 
            variant="outline" 
            className="border-[#003467] text-[#003467] hover:bg-[#003467] hover:text-white"
            data-testid="button-learn-more"
          >
            Saiba Mais
          </Button>
        </div>
      </section>

      {/* Features Section */}
      <section className="container mx-auto px-4 py-16" data-testid="section-features">
        <h2 className="text-3xl font-bold text-center text-[#003467] mb-4">
          Recursos Principais
        </h2>
        <p className="text-slate-600 text-center mb-12 max-w-xl mx-auto">
          Tudo que você precisa para gerenciar suas compras corporativas de forma eficiente
        </p>
        
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow" data-testid="card-feature-rfp">
            <CardContent className="p-6">
              <div className="w-12 h-12 bg-[#003467]/10 rounded-lg flex items-center justify-center mb-4">
                <FileText className="w-6 h-6 text-[#003467]" />
              </div>
              <h3 className="text-xl font-semibold text-[#003467] mb-2">Gestão de RFP/RFQ</h3>
              <p className="text-slate-600">
                Crie e gerencie requisições de propostas e cotações com fluxos de aprovação personalizados.
              </p>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow" data-testid="card-feature-suppliers">
            <CardContent className="p-6">
              <div className="w-12 h-12 bg-[#3DDE59]/20 rounded-lg flex items-center justify-center mb-4">
                <Users className="w-6 h-6 text-[#3DDE59]" />
              </div>
              <h3 className="text-xl font-semibold text-[#003467] mb-2">Diretório de Fornecedores</h3>
              <p className="text-slate-600">
                Mantenha um catálogo organizado de fornecedores qualificados com avaliações e histórico.
              </p>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow" data-testid="card-feature-budget">
            <CardContent className="p-6">
              <div className="w-12 h-12 bg-[#003467]/10 rounded-lg flex items-center justify-center mb-4">
                <DollarSign className="w-6 h-6 text-[#003467]" />
              </div>
              <h3 className="text-xl font-semibold text-[#003467] mb-2">Controle de Orçamento</h3>
              <p className="text-slate-600">
                Acompanhe gastos em tempo real, defina limites e otimize seu orçamento de compras.
              </p>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow" data-testid="card-feature-security">
            <CardContent className="p-6">
              <div className="w-12 h-12 bg-[#3DDE59]/20 rounded-lg flex items-center justify-center mb-4">
                <Shield className="w-6 h-6 text-[#3DDE59]" />
              </div>
              <h3 className="text-xl font-semibold text-[#003467] mb-2">Segurança & Compliance</h3>
              <p className="text-slate-600">
                Processos auditáveis com trilha completa de aprovações e conformidade regulatória.
              </p>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow" data-testid="card-feature-automation">
            <CardContent className="p-6">
              <div className="w-12 h-12 bg-[#003467]/10 rounded-lg flex items-center justify-center mb-4">
                <Zap className="w-6 h-6 text-[#003467]" />
              </div>
              <h3 className="text-xl font-semibold text-[#003467] mb-2">Automação Inteligente</h3>
              <p className="text-slate-600">
                Automatize tarefas repetitivas e acelere o ciclo de compras com workflows inteligentes.
              </p>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow" data-testid="card-feature-analytics">
            <CardContent className="p-6">
              <div className="w-12 h-12 bg-[#3DDE59]/20 rounded-lg flex items-center justify-center mb-4">
                <BarChart3 className="w-6 h-6 text-[#3DDE59]" />
              </div>
              <h3 className="text-xl font-semibold text-[#003467] mb-2">Analytics & Relatórios</h3>
              <p className="text-slate-600">
                Dashboards personalizados com insights para tomada de decisão estratégica.
              </p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-[#003467] py-16 mt-16">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">
            Pronto para transformar suas compras?
          </h2>
          <p className="text-slate-300 mb-8 max-w-xl mx-auto">
            Junte-se a empresas que já economizam tempo e dinheiro com Ahlex E-proc
          </p>
          <a href="/api/login">
            <Button 
              size="lg" 
              className="bg-[#3DDE59] hover:bg-[#35c750] text-[#003467] font-semibold px-8"
              data-testid="button-cta-login"
            >
              Começar Gratuitamente
            </Button>
          </a>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 py-8">
        <div className="container mx-auto px-4 text-center">
          <div className="flex items-center justify-center gap-2 mb-4">
            <div className="w-8 h-8 bg-[#3DDE59] rounded-lg flex items-center justify-center">
              <span className="text-[#003467] font-bold">A</span>
            </div>
            <span className="text-white font-semibold">Ahlex E-proc</span>
          </div>
          <p className="text-slate-400 text-sm" data-testid="text-footer-copyright">
            © 2026 Ahlex E-proc. Todos os direitos reservados.
          </p>
        </div>
      </footer>
    </div>
  );
}
