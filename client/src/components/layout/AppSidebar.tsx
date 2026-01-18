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
  Copy
} from "lucide-react";
import { Link, useLocation } from "wouter";

export function AppSidebar() {
  const [location] = useLocation();

  const mainMenuItems = [
    { title: "Dashboard", icon: LayoutDashboard, url: "/dashboard" },
    { title: "Requests", icon: FileText, url: "/requests" },
    { title: "Proposals", icon: FileCheck, url: "/proposals" },
    { title: "Companies", icon: Building2, url: "/companies" },
  ];

  const toolsMenuItems = [
    { title: "Budget Control", icon: PieChart, url: "/budget" },
    { title: "Templates", icon: Copy, url: "/templates" },
    { title: "Notifications", icon: Bell, url: "/notifications" },
  ];

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="border-b border-sidebar-border h-16 flex items-center px-4">
        <div className="flex items-center gap-2 font-bold text-xl text-sidebar-primary-foreground">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center shadow-md">
            <span className="text-white text-lg font-bold">A</span>
          </div>
          <span className="group-data-[collapsible=icon]:hidden font-heading tracking-tight">Ahlex E-proc</span>
        </div>
      </SidebarHeader>
      
      <SidebarContent>
        <SidebarMenu className="mt-4 px-2">
          {mainMenuItems.map((item) => (
            <SidebarMenuItem key={item.title}>
              <SidebarMenuButton 
                asChild 
                isActive={location === item.url || location.startsWith(`${item.url}/`)}
                tooltip={item.title}
                className="hover:bg-sidebar-accent hover:text-sidebar-accent-foreground transition-all duration-200"
              >
                <Link href={item.url}>
                  <item.icon className="h-5 w-5" />
                  <span>{item.title}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>

        <SidebarGroup className="mt-4">
          <SidebarGroupLabel className="px-2 text-xs font-semibold text-sidebar-foreground/60 uppercase tracking-wider group-data-[collapsible=icon]:hidden">
            Tools & Insights
          </SidebarGroupLabel>
          <SidebarMenu className="px-2 mt-2">
            {toolsMenuItems.map((item) => (
              <SidebarMenuItem key={item.title}>
                <SidebarMenuButton 
                  asChild 
                  isActive={location === item.url}
                  tooltip={item.title}
                  className="hover:bg-sidebar-accent hover:text-sidebar-accent-foreground transition-all duration-200"
                >
                  <Link href={item.url}>
                    <item.icon className="h-5 w-5" />
                    <span>{item.title}</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border p-4">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton tooltip="Settings">
              <Settings className="h-5 w-5" />
              <span>Settings</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton tooltip="Logout" className="text-destructive hover:text-destructive">
              <LogOut className="h-5 w-5" />
              <span>Logout</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
