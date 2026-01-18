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
  ShoppingBag,
  Briefcase,
  Users,
  UserCircle,
  ShieldAlert,
  Database,
  Layers,
  FileBox,
  ShieldCheck,
  History
} from "lucide-react";
import { Link, useLocation } from "wouter";

export function AppSidebar() {
  const [location] = useLocation();

  // Show Supplier Menu if on supplier routes (Demo logic)
  const isSupplierMode = location.startsWith("/supplier");

  const supplierMenu = [
    { title: "Portal do Fornecedor", icon: Briefcase, url: "/supplier/dashboard" },
    { title: "Oportunidades", icon: FileText, url: "/supplier/opportunities" },
    { title: "Meus Pedidos", icon: ShoppingBag, url: "/supplier/orders" },
    { title: "Perfil e Documentos", icon: UserCircle, url: "/supplier/profile" },
  ];

  const buyerMenu = [
    { title: "Dashboard", icon: LayoutDashboard, url: "/dashboard" },
    { title: "Catálogo", icon: ShoppingBag, url: "/catalog" },
    { title: "Requisições", icon: FileText, url: "/requests" },
    { title: "Propostas", icon: FileCheck, url: "/proposals" },
    { title: "Empresas", icon: Building2, url: "/companies" },
  ];

  const toolsMenuItems = [
    { title: "Orçamento", icon: PieChart, url: "/budget" },
    { title: "Templates", icon: Copy, url: "/templates" },
    { title: "Notificações", icon: Bell, url: "/notifications" },
    { title: "Organização", icon: Users, url: "/settings/organization" },
  ];

  const adminMenu = [
    { title: "Dashboard", icon: LayoutDashboard, url: "/admin/dashboard" },
    { title: "Gestão de Usuários", icon: Users, url: "/admin/users" },
    { title: "Dados Mestres", icon: Database, url: "/admin/master-data" },
    { title: "Conteúdo & Catálogo", icon: FileBox, url: "/admin/content" },
    { title: "Workflow & Aprovações", icon: Layers, url: "/admin/workflows" },
    { title: "Configurações Fiscais", icon: Settings, url: "/admin/fiscal" },
    { title: "Config. Fornecedores", icon: ShieldCheck, url: "/admin/supplier-config" },
    { title: "Auditoria & Logs", icon: History, url: "/admin/audit" },
  ];

  const isAdminMode = location.startsWith("/admin");

  const menuItems = isSupplierMode ? supplierMenu : (isAdminMode ? adminMenu : buyerMenu);

  return (
    <Sidebar collapsible="icon" className="border-r-0 shadow-xl bg-[#003467]">
      <SidebarHeader className="h-16 flex items-center px-4 bg-[#003467]">
        <div className="flex items-center gap-3 font-bold text-xl w-full">
          {/* Brand Mark - Green Dot concept */}
          <div className="w-8 h-8 rounded-sm bg-[#3DDE59] flex items-center justify-center shrink-0">
             <span className="font-heading font-extrabold text-[#003467]">a</span>
          </div>
          <span className="group-data-[collapsible=icon]:hidden font-heading font-extrabold tracking-tight text-white">ahlex<span className="text-[#3DDE59]">.</span>
             {isAdminMode && <span className="ml-2 text-[10px] font-normal opacity-50 uppercase tracking-widest border border-white/20 px-1 rounded">Admin</span>}
          </span>
        </div>
      </SidebarHeader>
      
      <SidebarContent className="bg-[#003467]">
        <SidebarMenu className="mt-6 px-3 gap-1">
          {menuItems.map((item) => (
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

        {!isSupplierMode && !isAdminMode && (
          <SidebarGroup className="mt-6">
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
        )}
      </SidebarContent>

      <SidebarFooter className="border-t border-white/10 p-4 bg-[#003467]">
        <SidebarMenu>
          {!isSupplierMode && !isAdminMode ? (
             <>
               <SidebarMenuItem>
                 <SidebarMenuButton asChild tooltip="Modo Admin" className="text-white/60 hover:text-white hover:bg-white/5 rounded-sm">
                   <Link href="/admin/dashboard">
                     <ShieldAlert className="h-4.5 w-4.5" />
                     <span>Admin Portal</span>
                   </Link>
                 </SidebarMenuButton>
               </SidebarMenuItem>
               <SidebarMenuItem>
                 <SidebarMenuButton asChild tooltip="Modo Fornecedor" className="text-white/60 hover:text-white hover:bg-white/5 rounded-sm">
                   <Link href="/supplier/dashboard">
                     <Briefcase className="h-4.5 w-4.5" />
                     <span>Ver como Fornecedor</span>
                   </Link>
                 </SidebarMenuButton>
               </SidebarMenuItem>
             </>
          ) : isAdminMode ? (
             <SidebarMenuItem>
               <SidebarMenuButton asChild tooltip="Sair do Admin" className="text-white/60 hover:text-white hover:bg-white/5 rounded-sm">
                 <Link href="/dashboard">
                   <LayoutDashboard className="h-4.5 w-4.5" />
                   <span>Voltar para Loja</span>
                 </Link>
               </SidebarMenuButton>
             </SidebarMenuItem>
          ) : (
             <SidebarMenuItem>
               <SidebarMenuButton asChild tooltip="Modo Comprador" className="text-white/60 hover:text-white hover:bg-white/5 rounded-sm">
                 <Link href="/dashboard">
                   <LayoutDashboard className="h-4.5 w-4.5" />
                   <span>Ver como Comprador</span>
                 </Link>
               </SidebarMenuButton>
             </SidebarMenuItem>
          )}
          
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
