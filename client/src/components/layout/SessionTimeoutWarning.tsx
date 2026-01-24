import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Clock, LogOut, RefreshCw } from 'lucide-react';
import { sessionApi } from '@/lib/api';

interface SessionTimeoutWarningProps {
  open: boolean;
  onRefresh: () => void;
  onLogout: () => void;
  expiresAt: number;
}

export function SessionTimeoutWarning({
  open,
  onRefresh,
  onLogout,
  expiresAt,
}: SessionTimeoutWarningProps) {
  const [remainingTime, setRemainingTime] = useState('');
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    if (!open) return;

    const updateTimer = () => {
      const now = Date.now();
      const remaining = Math.max(0, expiresAt - now);
      const minutes = Math.floor(remaining / 60000);
      const seconds = Math.floor((remaining % 60000) / 1000);
      setRemainingTime(`${minutes}:${seconds.toString().padStart(2, '0')}`);

      if (remaining <= 0) {
        onLogout();
      }
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);

    return () => clearInterval(interval);
  }, [open, expiresAt, onLogout]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await sessionApi.refresh();
      onRefresh();
    } catch (error) {
      console.error('Failed to refresh session:', error);
      onLogout();
    } finally {
      setIsRefreshing(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={() => {}}>
      <DialogContent 
        className="sm:max-w-md" 
        onPointerDownOutside={(e) => e.preventDefault()}
        onEscapeKeyDown={(e) => e.preventDefault()}
      >
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div className="p-2 bg-amber-100 rounded-full">
              <Clock className="h-6 w-6 text-amber-600" />
            </div>
            <div>
              <DialogTitle>Sessão Expirando</DialogTitle>
              <DialogDescription className="mt-1">
                Sua sessão irá expirar por inatividade
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="py-6">
          <div className="text-center">
            <div className="text-5xl font-mono font-bold text-[#003467] mb-2" data-testid="session-countdown">
              {remainingTime}
            </div>
            <p className="text-sm text-muted-foreground">
              Tempo restante antes do logout automático
            </p>
          </div>
        </div>

        <DialogFooter className="flex gap-2 sm:gap-2">
          <Button
            variant="outline"
            onClick={onLogout}
            className="flex-1"
            data-testid="btn-logout"
          >
            <LogOut className="mr-2 h-4 w-4" />
            Sair
          </Button>
          <Button
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="flex-1 bg-[#003467] hover:bg-[#002244]"
            data-testid="btn-extend-session"
          >
            {isRefreshing ? (
              <>
                <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                Renovando...
              </>
            ) : (
              <>
                <RefreshCw className="mr-2 h-4 w-4" />
                Continuar Trabalhando
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
