import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Link } from "wouter";
import { useState } from "react";
import { Loader2, ArrowLeft, Mail, CheckCircle } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [demoResetLink, setDemoResetLink] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const res = await fetch("/api/auth/password/forgot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.error);
      setSuccess(true);
      if (result._demo_resetLink) {
        setDemoResetLink(result._demo_resetLink);
      }
    } catch (err: any) {
      setError(err.message || "Erro ao enviar instruções. Tente novamente.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-6">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-lg shadow-sm border p-8 space-y-6">
          <div className="text-center space-y-2">
            <div className="w-14 h-14 rounded-full bg-[#003467]/10 flex items-center justify-center mx-auto mb-4">
              <Mail className="w-7 h-7 text-[#003467]" />
            </div>
            <div className="font-heading font-extrabold text-2xl tracking-tighter text-[#003467]">
              ahlex
              <span className="text-[#3DDE59] text-3xl leading-none">.</span>
            </div>
            <h2 className="text-xl font-heading font-bold text-[#003467]">Recuperar senha</h2>
            <p className="text-sm text-muted-foreground">
              Informe seu e-mail e enviaremos instruções para redefinir sua senha.
            </p>
          </div>

          {success ? (
            <div className="space-y-4">
              <div className="flex items-start gap-3 p-4 bg-green-50 border border-green-200 rounded-md">
                <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                <p className="text-sm text-green-800">
                  Se o e-mail estiver cadastrado, você receberá instruções para redefinir sua senha.
                </p>
              </div>
              {demoResetLink && (
                <div className="p-4 bg-blue-50 border border-blue-200 rounded-md">
                  <p className="text-sm text-blue-800">
                    Link de redefinição (demo):{" "}
                    <a href={demoResetLink} className="font-semibold underline break-all">
                      {demoResetLink}
                    </a>
                  </p>
                </div>
              )}
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-[#003467] font-semibold">E-mail</Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nome@empresa.com.br"
                  required
                  data-testid="input-forgot-email"
                  className="h-12 bg-gray-50 border-gray-200 focus:border-[#3DDE59] focus:ring-[#3DDE59] rounded-sm"
                />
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
                data-testid="btn-forgot-submit"
              >
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                ENVIAR INSTRUÇÕES
              </Button>
            </form>
          )}

          <div className="text-center">
            <Link href="/login" className="inline-flex items-center gap-2 text-sm text-[#003467] font-semibold hover:text-[#3DDE59] transition-colors" data-testid="link-back-login">
              <ArrowLeft className="w-4 h-4" />
              Voltar para o login
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
