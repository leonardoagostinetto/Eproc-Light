import { useState, useCallback } from "react";
import { Header } from "./Header";
import { AppSidebar } from "./AppSidebar";
import { SessionTimeoutWarning } from "./SessionTimeoutWarning";
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import { AIChatWidget } from "@/components/widgets/AIChatWidget";
import OnboardingTour from "@/components/onboarding/OnboardingTour";
import OnboardingChecklist from "@/components/onboarding/OnboardingChecklist";
import HelpModal from "@/components/onboarding/HelpModal";
import { useSession } from "@/hooks/useSession";
import { useIsMobile } from "@/hooks/use-mobile";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Menu } from "lucide-react";
import * as VisuallyHidden from "@radix-ui/react-visually-hidden";

export default function MainLayout({ children }: { children: React.ReactNode }) {
  const [showTimeoutModal, setShowTimeoutModal] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const isMobile = useIsMobile();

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
      {isMobile ? (
        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetContent side="left" className="p-0 w-[280px] bg-[#003467] border-r-0">
            <VisuallyHidden.Root>
              <SheetTitle>Menu de navegação</SheetTitle>
            </VisuallyHidden.Root>
            <AppSidebar onNavigate={() => setMobileOpen(false)} />
          </SheetContent>
        </Sheet>
      ) : (
        <AppSidebar />
      )}
      <SidebarInset className="bg-muted/10 min-h-screen flex flex-col">
        {isMobile && (
          <div className="flex items-center h-14 px-4 border-b bg-[#003467] sticky top-0 z-40">
            <Button
              variant="ghost"
              size="icon"
              className="text-white hover:bg-white/10 mr-3"
              onClick={() => setMobileOpen(true)}
              data-testid="button-mobile-menu"
              aria-label="Abrir menu de navegação"
            >
              <Menu className="h-5 w-5" />
            </Button>
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-sm bg-[#3DDE59] flex items-center justify-center shrink-0">
                <span className="font-heading font-extrabold text-[#003467] text-sm">a</span>
              </div>
              <span className="font-heading font-extrabold tracking-tight text-white text-lg">ahlex<span className="text-[#3DDE59]">.</span></span>
            </div>
          </div>
        )}
        <Header />
        <main id="main-content" role="main" className="flex-1 overflow-auto p-4 md:p-6 lg:p-8 animate-in fade-in duration-500 relative">
          <div className="max-w-7xl mx-auto space-y-6 md:space-y-8">
            {children}
          </div>
        </main>
        <AIChatWidget />
        <HelpModal />
        <OnboardingChecklist />
      </SidebarInset>
      
      <OnboardingTour />
      <SessionTimeoutWarning
        open={showTimeoutModal}
        onRefresh={handleRefresh}
        onLogout={handleTimeout}
        expiresAt={sessionInfo?.expiresAt || Date.now() + 300000}
      />
    </SidebarProvider>
  );
}
