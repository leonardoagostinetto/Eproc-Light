import { useState, useEffect, useCallback, useRef } from 'react';
import { sessionApi, SessionInfo } from '@/lib/api';

interface UseSessionOptions {
  pollingInterval?: number;
  onTimeout?: () => void;
  onWarning?: () => void;
}

interface UseSessionReturn {
  sessionInfo: SessionInfo | null;
  isLoading: boolean;
  error: string | null;
  showWarning: boolean;
  refreshSession: () => Promise<void>;
  remainingTime: string;
}

export function useSession(options: UseSessionOptions = {}): UseSessionReturn {
  const {
    pollingInterval = 30000,
    onTimeout,
    onWarning,
  } = options;

  const [sessionInfo, setSessionInfo] = useState<SessionInfo | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showWarning, setShowWarning] = useState(false);
  const [remainingTime, setRemainingTime] = useState('');
  
  const warningShownRef = useRef(false);
  const timeoutTriggeredRef = useRef(false);

  const fetchSessionInfo = useCallback(async () => {
    try {
      const info = await sessionApi.getInfo();
      setSessionInfo(info);
      setError(null);
      
      if (info.showWarning && !warningShownRef.current) {
        warningShownRef.current = true;
        setShowWarning(true);
        onWarning?.();
      } else if (!info.showWarning) {
        warningShownRef.current = false;
        setShowWarning(false);
      }
      
      if (info.remainingMs <= 0 && !timeoutTriggeredRef.current) {
        timeoutTriggeredRef.current = true;
        onTimeout?.();
      }
      
      return info;
    } catch (err: any) {
      if (err.message?.includes('Session expired') || err.message?.includes('440')) {
        if (!timeoutTriggeredRef.current) {
          timeoutTriggeredRef.current = true;
          onTimeout?.();
        }
      }
      setError(err.message || 'Failed to fetch session info');
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [onTimeout, onWarning]);

  const refreshSession = useCallback(async () => {
    try {
      await sessionApi.refresh();
      warningShownRef.current = false;
      setShowWarning(false);
      await fetchSessionInfo();
    } catch (err: any) {
      setError(err.message || 'Failed to refresh session');
    }
  }, [fetchSessionInfo]);

  useEffect(() => {
    fetchSessionInfo();
    
    const interval = setInterval(fetchSessionInfo, pollingInterval);
    
    return () => clearInterval(interval);
  }, [fetchSessionInfo, pollingInterval]);

  useEffect(() => {
    if (!sessionInfo) return;
    
    const updateRemainingTime = () => {
      const now = Date.now();
      const remaining = Math.max(0, sessionInfo.expiresAt - now);
      const minutes = Math.floor(remaining / 60000);
      const seconds = Math.floor((remaining % 60000) / 1000);
      setRemainingTime(`${minutes}:${seconds.toString().padStart(2, '0')}`);
    };
    
    updateRemainingTime();
    const timer = setInterval(updateRemainingTime, 1000);
    
    return () => clearInterval(timer);
  }, [sessionInfo]);

  return {
    sessionInfo,
    isLoading,
    error,
    showWarning,
    refreshSession,
    remainingTime,
  };
}
