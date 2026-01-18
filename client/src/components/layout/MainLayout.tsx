import { Header } from "./Header";
import { AppSidebar } from "./AppSidebar";
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import { AIChatWidget } from "@/components/widgets/AIChatWidget";

export default function MainLayout({ children }: { children: React.ReactNode }) {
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
    </SidebarProvider>
  );
}
