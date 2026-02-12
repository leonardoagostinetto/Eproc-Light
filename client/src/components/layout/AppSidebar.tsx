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
  ScrollText,
  PieChart,
  Copy,
  ShoppingBag,
  Briefcase,
  Users,
  UserCircle,
  Globe,
  DollarSign,
  BrainCircuit,
  ClipboardList,
  Megaphone,
  Briefcase as BriefcaseIcon,
  Package,
  CheckSquare,
  Scale,
  Gavel,
  ShoppingCart,
  Heart,
  Search,
  FileBarChart,
  Network,
  Upload,
  HelpCircle,
  SquareCode
} from "lucide-react";
import { Link, useLocation } from "wouter";
import { usePermissions } from "@/hooks/usePermissions";
import type { Permission } from "@shared/permissions";

interface AppSidebarProps {
  onNavigate?: () => void;
}

export function AppSidebar({ onNavigate }: AppSidebarProps) {
  const [location] = useLocation();
  const { can, canAccessAdmin, isAdmin, isManager, isSupplier, isBuyer, role } = usePermissions();

  const isSupplierMode = isSupplier || (location.startsWith("/supplier/") || location === "/supplier");
  const isAdminMode = location.startsWith("/admin") && canAccessAdmin;

  const supplierMenu = [
    { title: "Portal do Fornecedor", icon: Briefcase, url: "/supplier/dashboard" },
    { title: "Oportunidades", icon: FileText, url: "/supplier/opportunities" },
    { title: "Minhas Propostas", icon: FileCheck, url: "/supplier/my-proposals" },
    { title: "Questionários", icon: ClipboardList, url: "/supplier/questionnaires" },
    { title: "Documentos", icon: ScrollText, url: "/supplier/documents" },
    { title: "Leilões", icon: Gavel, url: "/supplier/auctions" },
    { title: "Meus Pedidos", icon: ShoppingBag, url: "/supplier/orders" },
    { title: "Perfil", icon: UserCircle, url: "/supplier/profile" },
  ];

  const adminMenu = [
    { title: "Cockpit (Dashboard)", icon: LayoutDashboard, url: "/admin/dashboard" },
    { title: "Tenants (Clientes)", icon: Building2, url: "/admin/tenants" },
    { title: "Gestão de Catálogo", icon: Package, url: "/admin/catalog" },
    { title: "Contratos", icon: FileText, url: "/admin/contracts" },
    { title: "Unidades de Negócio", icon: Network, url: "/admin/business-units" },
    { title: "Dashboard Orçamentário", icon: FileBarChart, url: "/admin/budget-dashboard" },
    { title: "Rede Fornecedores", icon: Globe, url: "/admin/network" },
    { title: "Financeiro & Billing", icon: DollarSign, url: "/admin/billing" },
    { title: "AI Ops & Prompts", icon: BrainCircuit, url: "/admin/ai-ops" },
    { title: "CRM & Leads", icon: Megaphone, url: "/admin/crm" },
    { title: "Governança & Users", icon: Users, url: "/admin/users" },
    { title: "Fluxos de Aprovação", icon: CheckSquare, url: "/admin/workflows" },
    { title: "Critérios de Avaliação", icon: Scale, url: "/admin/evaluation-criteria" },
    { title: "Questionários", icon: ClipboardList, url: "/admin/questionnaires" },
    { title: "Auditoria", icon: ScrollText, url: "/admin/audit" },
    { title: "Widget Embarcável", icon: SquareCode, url: "/admin/widget" },
    { title: "Conteúdo de Ajuda", icon: HelpCircle, url: "/admin/help" },
    { title: "Config. Fiscais", icon: Settings, url: "/admin/fiscal" },
    { title: "Configurações", icon: Settings, url: "/admin/settings" },
  ];

  const buyerMenu = [
    { title: "Dashboard", icon: LayoutDashboard, url: "/dashboard" },
    { title: "Catálogo", icon: ShoppingBag, url: "/catalog" },
    { title: "Carrinho", icon: ShoppingCart, url: "/cart" },
    { title: "Requisições", icon: FileText, url: "/requests" },
    { title: "Aprovações", icon: CheckSquare, url: "/approvals" },
    { title: "Propostas", icon: FileCheck, url: "/proposals" },
    { title: "Fornecedores", icon: Building2, url: "/suppliers" },
    { title: "Leilões Reversos", icon: Gavel, url: "/auctions" },
  ];

  const toolsMenuItems = [
    { title: "Orçamento", icon: PieChart, url: "/budget" },
    { title: "Templates", icon: Copy, url: "/templates" },
    { title: "Favoritos", icon: Heart, url: "/favorites" },
    { title: "Importação", icon: Upload, url: "/import" },
    { title: "Relatórios", icon: FileBarChart, url: "/reports" },
    { title: "Busca Avançada", icon: Search, url: "/search" },
    { title: "Notificações", icon: Bell, url: "/notifications" },
    { title: "Organização", icon: Users, url: "/settings/organization" },
    { title: "Centro de Ajuda", icon: HelpCircle, url: "/help" },
  ];

  let menuItems = buyerMenu;
  if (isSupplierMode) menuItems = supplierMenu;
  if (isAdminMode) menuItems = adminMenu;

  const handleLinkClick = () => {
    onNavigate?.();
  };

  return (
    <Sidebar collapsible="icon" className="border-r-0 shadow-xl bg-[#003467]" aria-label="Navegação principal">
      <SidebarHeader className="h-16 flex items-center px-4 bg-[#003467]">
        <div className="flex items-center gap-3 font-bold text-xl w-full">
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
                  min-h-[44px] h-11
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
                <Link href={item.url} onClick={handleLinkClick} className="flex items-center justify-between w-full">
                  <div className="flex items-center gap-3">
                    <item.icon className="h-4.5 w-4.5 group-data-[active=true]/button:text-[#3DDE59]" />
                    <span className="text-sm">{item.title}</span>
                  </div>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>

        {!isSupplierMode && !isAdminMode && (
          <SidebarGroup className="mt-6">
            <SidebarGroupLabel className="px-3 text-[10px] font-bold text-white/70 uppercase tracking-widest group-data-[collapsible=icon]:hidden mb-2">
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
                      min-h-[44px] h-11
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
                    <Link href={item.url} onClick={handleLinkClick}>
                      <item.icon className="h-4.5 w-4.5" />
                      <span className="text-sm">{item.title}</span>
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
          <SidebarMenuItem>
            <SidebarMenuButton 
              asChild 
              tooltip="Sair" 
              className="min-h-[44px] h-11 text-white/70 hover:text-[#3DDE59] hover:bg-white/5 rounded-sm"
              data-testid="button-logout"
            >
              <a href="/api/logout" onClick={handleLinkClick}>
                <LogOut className="h-4.5 w-4.5" />
                <span>Sair</span>
              </a>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
