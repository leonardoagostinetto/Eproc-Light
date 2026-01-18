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
    <Sidebar collapsible="icon" className="border-r-0 shadow-xl bg-[#003467]">
      <SidebarHeader className="h-16 flex items-center px-4 bg-[#003467]">
        <div className="flex items-center gap-3 font-bold text-xl w-full">
          {/* Brand Mark - Green Dot concept */}
          <div className="w-8 h-8 rounded-sm bg-[#3DDE59] flex items-center justify-center shrink-0">
             <span className="font-heading font-extrabold text-[#003467]">a</span>
          </div>
          <span className="group-data-[collapsible=icon]:hidden font-heading font-extrabold tracking-tight text-white">ahlex<span className="text-[#3DDE59]">.</span></span>
        </div>
      </SidebarHeader>
      
      <SidebarContent className="bg-[#003467]">
        <SidebarMenu className="mt-6 px-3 gap-1">
          {mainMenuItems.map((item) => (
            <SidebarMenuItem key={item.title}>
              <SidebarMenuButton 
                asChild 
                isActive={location === item.url || location.startsWith(`${item.url}/`)}
                tooltip={item.title}
                className="
                  h-10 
                  text-white/80
                  data-[active=true]:bg-white/10
                  data-[active=true]:text-[#3DDE59]
                  data-[active=true]:font-bold
                  hover:bg-white/5
                  hover:text-white
                  transition-all duration-200
                  rounded-sm
                  group/button
                "
              >
                <Link href={item.url} className="flex items-center justify-between w-full">
                  <div className="flex items-center gap-3">
                    <item.icon className="h-4.5 w-4.5 group-data-[active=true]/button:text-[#3DDE59]" />
                    <span>{item.title}</span>
                  </div>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>

        <SidebarGroup className="mt-6">
          <SidebarGroupLabel className="px-3 text-[10px] font-bold text-white/40 uppercase tracking-widest group-data-[collapsible=icon]:hidden mb-2">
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
                    text-white/80
                    data-[active=true]:bg-white/10
                    data-[active=true]:text-[#3DDE59]
                    data-[active=true]:font-bold
                    hover:bg-white/5
                    hover:text-white
                    transition-all duration-200
                    rounded-sm
                  "
                >
                  <Link href={item.url}>
                    <item.icon className="h-4.5 w-4.5" />
                    <span>{item.title}</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t border-white/10 p-4 bg-[#003467]">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton tooltip="Configurações" className="text-white/60 hover:text-white hover:bg-white/5 rounded-sm">
              <Settings className="h-4.5 w-4.5" />
              <span>Configurações</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton tooltip="Sair" className="text-white/60 hover:text-[#3DDE59] hover:bg-white/5 rounded-sm">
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
