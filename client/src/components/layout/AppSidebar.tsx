import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarRail,
  SidebarGroup,
  SidebarGroupLabel,
} from "@/components/ui/sidebar";
import { 
  LayoutDashboard, 
  FileText, 
  Building2, 
  FileCheck, 
  Bell, 
  Settings, 
  LogOut,
  PieChart,
  Copy,
  ChevronRight
} from "lucide-react";
import { Link, useLocation } from "wouter";

export function AppSidebar() {
  const [location] = useLocation();

  const mainMenuItems = [
    { title: "Dashboard", icon: LayoutDashboard, url: "/dashboard" },
    { title: "Requisições", icon: FileText, url: "/requests" },
    { title: "Propostas", icon: FileCheck, url: "/proposals" },
    { title: "Empresas", icon: Building2, url: "/companies" },
  ];

  const toolsMenuItems = [
    { title: "Orçamento", icon: PieChart, url: "/budget" },
    { title: "Templates", icon: Copy, url: "/templates" },
    { title: "Notificações", icon: Bell, url: "/notifications" },
  ];

  return (
    <Sidebar collapsible="icon" className="border-r border-sidebar-border/50">
      <SidebarHeader className="h-16 flex items-center px-4 bg-sidebar">
        <div className="flex items-center gap-3 font-bold text-xl text-sidebar-primary-foreground w-full">
          <div className="w-8 h-8 bg-sidebar-primary rounded flex items-center justify-center shadow-lg shrink-0">
            <span className="text-white text-lg font-bold font-heading">A</span>
          </div>
          <span className="group-data-[collapsible=icon]:hidden font-heading tracking-tight text-sidebar-foreground truncate">Ahlex</span>
        </div>
      </SidebarHeader>
      
      <SidebarContent className="bg-sidebar">
        <SidebarMenu className="mt-6 px-3 gap-1">
          {mainMenuItems.map((item) => (
            <SidebarMenuItem key={item.title}>
              <SidebarMenuButton 
                asChild 
                isActive={location === item.url || location.startsWith(`${item.url}/`)}
                tooltip={item.title}
                className="
                  h-10 
                  data-[active=true]:bg-sidebar-primary/10 
                  data-[active=true]:text-sidebar-primary 
                  data-[active=true]:font-medium
                  hover:bg-sidebar-accent 
                  hover:text-sidebar-foreground
                  transition-all duration-200
                  group/button
                "
              >
                <Link href={item.url} className="flex items-center justify-between w-full">
                  <div className="flex items-center gap-3">
                    <item.icon className="h-4.5 w-4.5 opacity-80 group-data-[active=true]/button:opacity-100" />
                    <span>{item.title}</span>
                  </div>
                  {location === item.url && (
                    <ChevronRight className="h-3 w-3 opacity-50 group-data-[collapsible=icon]:hidden" />
                  )}
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>

        <SidebarGroup className="mt-6">
          <SidebarGroupLabel className="px-3 text-[10px] font-bold text-sidebar-foreground/40 uppercase tracking-widest group-data-[collapsible=icon]:hidden mb-2">
            Ferramentas
          </SidebarGroupLabel>
          <SidebarMenu className="px-3 gap-1">
            {toolsMenuItems.map((item) => (
              <SidebarMenuItem key={item.title}>
                <SidebarMenuButton 
                  asChild 
                  isActive={location === item.url}
                  tooltip={item.title}
                  className="
                    h-10 
                    data-[active=true]:bg-sidebar-primary/10 
                    data-[active=true]:text-sidebar-primary 
                    data-[active=true]:font-medium
                    hover:bg-sidebar-accent 
                    hover:text-sidebar-foreground
                    transition-all duration-200
                  "
                >
                  <Link href={item.url}>
                    <item.icon className="h-4.5 w-4.5 opacity-80" />
                    <span>{item.title}</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border/30 p-4 bg-sidebar">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton tooltip="Configurações" className="text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent">
              <Settings className="h-4.5 w-4.5" />
              <span>Configurações</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton tooltip="Sair" className="text-destructive/80 hover:text-destructive hover:bg-destructive/10">
              <LogOut className="h-4.5 w-4.5" />
              <span>Sair</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
