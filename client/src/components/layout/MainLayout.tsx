import { useState, useCallback } from "react";
import { Header } from "./Header";
import { AppSidebar } from "./AppSidebar";
import { SessionTimeoutWarning } from "./SessionTimeoutWarning";
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import { AIChatWidget } from "@/components/widgets/AIChatWidget";
import { useSession } from "@/hooks/useSession";

export default function MainLayout({ children }: { children: React.ReactNode }) {
  const [showTimeoutModal, setShowTimeoutModal] = useState(false);

  const handleTimeout = useCallback(() => {
    window.location.href = '/api/logout';
  }, []);

  const handleWarning = useCallback(() => {
    setShowTimeoutModal(true);
  }, []);

  const handleRefresh = useCallback(() => {
    setShowTimeoutModal(false);
  }, []);

  const { sessionInfo } = useSession({
    pollingInterval: 30000,
    onTimeout: handleTimeout,
    onWarning: handleWarning,
  });

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset className="bg-muted/10 min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 overflow-auto p-6 md:p-8 animate-in fade-in duration-500 relative">
          <div className="max-w-7xl mx-auto space-y-8">
            {children}
          </div>
        </main>
        <AIChatWidget />
      </SidebarInset>
      
      <SessionTimeoutWarning
        open={showTimeoutModal}
        onRefresh={handleRefresh}
        onLogout={handleTimeout}
        expiresAt={sessionInfo?.expiresAt || Date.now() + 300000}
      />
    </SidebarProvider>
  );
}
