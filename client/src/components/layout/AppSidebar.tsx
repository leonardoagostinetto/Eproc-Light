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
  Globe,
  DollarSign,
  BrainCircuit,
  ClipboardList,
  Megaphone,
  Briefcase as BriefcaseIcon,
  Package,
  CheckSquare,
  Scale
} from "lucide-react";
import { Link, useLocation } from "wouter";
import { usePermissions } from "@/hooks/usePermissions";
import type { Permission } from "@shared/permissions";

export function AppSidebar() {
  const [location] = useLocation();
  const { can, canAccessAdmin, isAdmin, isManager, isSupplier, isBuyer, role } = usePermissions();

  // Show Supplier Menu if user is a supplier role OR on supplier routes
  const isSupplierMode = isSupplier || location.startsWith("/supplier");
  const isAdminMode = location.startsWith("/admin") && canAccessAdmin;

  const supplierMenu = [
    { title: "Portal do Fornecedor", icon: Briefcase, url: "/supplier/dashboard" },
    { title: "Oportunidades", icon: FileText, url: "/supplier/opportunities" },
    { title: "Questionários", icon: ClipboardList, url: "/supplier/questionnaires" },
    { title: "Documentos", icon: FileCheck, url: "/supplier/documents" },
    { title: "Meus Pedidos", icon: ShoppingBag, url: "/supplier/orders" },
    { title: "Perfil", icon: UserCircle, url: "/supplier/profile" },
  ];

  const adminMenu = [
    { title: "Cockpit (Dashboard)", icon: LayoutDashboard, url: "/admin/dashboard" },
    { title: "Tenants (Clientes)", icon: Building2, url: "/admin/tenants" },
    { title: "Gestão de Catálogo", icon: Package, url: "/admin/catalog" },
    { title: "Rede Fornecedores", icon: Globe, url: "/admin/network" },
    { title: "Financeiro & Billing", icon: DollarSign, url: "/admin/billing" },
    { title: "AI Ops & Prompts", icon: BrainCircuit, url: "/admin/ai-ops" },
    { title: "CRM & Leads", icon: Megaphone, url: "/admin/crm" },
    { title: "Governança & Users", icon: Users, url: "/admin/users" },
    { title: "Fluxos de Aprovação", icon: CheckSquare, url: "/admin/workflows" },
    { title: "Critérios de Avaliação", icon: Scale, url: "/admin/evaluation-criteria" },
    { title: "Questionários", icon: ClipboardList, url: "/admin/questionnaires" },
    { title: "Config. Fiscais", icon: Settings, url: "/admin/fiscal" },
    { title: "Configurações", icon: Settings, url: "/admin/settings" },
  ];

  const buyerMenu = [
    { title: "Dashboard", icon: LayoutDashboard, url: "/dashboard" },
    { title: "Catálogo", icon: ShoppingBag, url: "/catalog" },
    { title: "Requisições", icon: FileText, url: "/requests" },
    { title: "Aprovações", icon: CheckSquare, url: "/approvals" },
    { title: "Propostas", icon: FileCheck, url: "/proposals" },
    { title: "Fornecedores", icon: Building2, url: "/suppliers" },
  ];

  const toolsMenuItems = [
    { title: "Orçamento", icon: PieChart, url: "/budget" },
    { title: "Templates", icon: Copy, url: "/templates" },
    { title: "Notificações", icon: Bell, url: "/notifications" },
    { title: "Organização", icon: Users, url: "/settings/organization" },
  ];

  let menuItems = buyerMenu;
  if (isSupplierMode) menuItems = supplierMenu;
  if (isAdminMode) menuItems = adminMenu;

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
          {isAdminMode ? (
             <SidebarMenuItem>
               <SidebarMenuButton asChild tooltip="Sair Admin" className="text-white/60 hover:text-white hover:bg-white/5 rounded-sm">
                 <Link href="/dashboard">
                   <LogOut className="h-4.5 w-4.5" />
                   <span>Sair do Admin</span>
                 </Link>
               </SidebarMenuButton>
             </SidebarMenuItem>
          ) : isSupplierMode ? (
             <>
               {/* Supplier mode - show option to switch to buyer if not a supplier role */}
               {!isSupplier && (
                 <SidebarMenuItem>
                   <SidebarMenuButton asChild tooltip="Modo Comprador" className="text-white/60 hover:text-white hover:bg-white/5 rounded-sm">
                     <Link href="/dashboard">
                       <LayoutDashboard className="h-4.5 w-4.5" />
                       <span>Ver como Comprador</span>
                     </Link>
                   </SidebarMenuButton>
                 </SidebarMenuItem>
               )}
             </>
          ) : (
             <>
               {/* Buyer mode - show admin and supplier switch options */}
               {canAccessAdmin && (
                 <SidebarMenuItem>
                   <SidebarMenuButton asChild tooltip="Modo Admin" className="text-white/60 hover:text-white hover:bg-white/5 rounded-sm" data-testid="link-admin-portal">
                     <Link href="/admin/dashboard">
                       <ShieldAlert className="h-4.5 w-4.5" />
                       <span>Admin Portal</span>
                     </Link>
                   </SidebarMenuButton>
                 </SidebarMenuItem>
               )}
               {/* Only show "Ver como Fornecedor" if user is NOT a supplier */}
               {!isSupplier && (
                 <SidebarMenuItem>
                   <SidebarMenuButton asChild tooltip="Modo Fornecedor" className="text-white/60 hover:text-white hover:bg-white/5 rounded-sm">
                     <Link href="/supplier/dashboard">
                       <Briefcase className="h-4.5 w-4.5" />
                       <span>Ver como Fornecedor</span>
                     </Link>
                   </SidebarMenuButton>
                 </SidebarMenuItem>
               )}
             </>
          )}
          
          {!isAdminMode && (
            <SidebarMenuItem>
              <SidebarMenuButton tooltip="Sair" className="text-white/60 hover:text-[#3DDE59] hover:bg-white/5 rounded-sm">
                <LogOut className="h-4.5 w-4.5" />
                <span>Sair</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          )}
        </SidebarMenu>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
