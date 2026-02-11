import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Link } from "wouter";
import { useState } from "react";
import { Loader2, ArrowRight, Eye, EyeOff, CheckCircle, Lock } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

export default function ResetPasswordPage() {
  const token = new URLSearchParams(window.location.search).get("token");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (newPassword.length < 6) {
      setError("A senha deve ter pelo menos 6 caracteres.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("As senhas não coincidem.");
      return;
    }

    if (!token) {
      setError("Token de redefinição inválido ou ausente.");
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch("/api/auth/password/reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, newPassword }),
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.error);
      setSuccess(true);
    } catch (err: any) {
      setError(err.message || "Erro ao redefinir senha. Tente novamente.");
    } finally {
      setIsLoading(false);
    }
  };

  if (!token) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-6">
        <div className="w-full max-w-md">
          <div className="bg-white rounded-lg shadow-sm border p-8 space-y-6 text-center">
            <h2 className="text-xl font-heading font-bold text-[#003467]">Link inválido</h2>
            <p className="text-sm text-muted-foreground">
              O link de redefinição de senha é inválido ou expirou.
            </p>
            <Link href="/forgot-password" className="inline-flex items-center gap-2 text-sm text-[#003467] font-semibold hover:text-[#3DDE59] transition-colors">
              Solicitar novo link
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-6">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-lg shadow-sm border p-8 space-y-6">
          <div className="text-center space-y-2">
            <div className="w-14 h-14 rounded-full bg-[#003467]/10 flex items-center justify-center mx-auto mb-4">
              <Lock className="w-7 h-7 text-[#003467]" />
            </div>
            <div className="font-heading font-extrabold text-2xl tracking-tighter text-[#003467]">
              ahlex
              <span className="text-[#3DDE59] text-3xl leading-none">.</span>
            </div>
            <h2 className="text-xl font-heading font-bold text-[#003467]">Redefinir senha</h2>
            <p className="text-sm text-muted-foreground">
              Escolha uma nova senha para sua conta.
            </p>
          </div>

          {success ? (
            <div className="space-y-4 text-center">
              <div className="w-16 h-16 rounded-full bg-[#3DDE59]/20 flex items-center justify-center mx-auto">
                <CheckCircle className="w-8 h-8 text-[#3DDE59]" />
              </div>
              <h3 className="text-lg font-semibold text-[#003467]">Senha redefinida com sucesso!</h3>
              <p className="text-sm text-muted-foreground">
                Sua senha foi alterada. Agora você pode fazer login com a nova senha.
              </p>
              <Link href="/login" className="inline-flex items-center gap-2 text-[#003467] font-semibold hover:text-[#3DDE59] transition-colors">
                Ir para o login <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="newPassword" className="text-[#003467] font-semibold">Nova senha</Label>
                <div className="relative">
                  <Input
                    id="newPassword"
                    type={showPassword ? "text" : "password"}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                    minLength={6}
                    data-testid="input-new-password"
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
              </div>

              <div className="space-y-2">
                <Label htmlFor="confirmPassword" className="text-[#003467] font-semibold">Confirmar nova senha</Label>
                <div className="relative">
                  <Input
                    id="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    minLength={6}
                    data-testid="input-confirm-new-password"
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
                data-testid="btn-reset-password"
              >
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                REDEFINIR SENHA
              </Button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
