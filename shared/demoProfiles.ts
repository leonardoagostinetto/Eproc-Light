import { Role } from './permissions';

export interface DemoProfile {
  id: string;
  role: Role;
  email: string;
  name: string;
  description: string;
  icon: string;
  side: 'buyer' | 'supplier';
  dashboard: string;
}

export const DEMO_PROFILES: DemoProfile[] = [
  // Lado Comprador
  {
    id: 'demo-admin',
    role: 'admin',
    email: 'admin@demo.ahlex.com.br',
    name: 'Administrador',
    description: 'Acesso total ao sistema e configurações',
    icon: 'Shield',
    side: 'buyer',
    dashboard: '/admin/dashboard',
  },
  {
    id: 'demo-gestor',
    role: 'gestor',
    email: 'gestor@demo.ahlex.com.br',
    name: 'Gestor de Compras',
    description: 'Gerencia equipe e aprova requisições',
    icon: 'UserCog',
    side: 'buyer',
    dashboard: '/dashboard',
  },
  {
    id: 'demo-comprador',
    role: 'comprador',
    email: 'comprador@demo.ahlex.com.br',
    name: 'Comprador',
    description: 'Cria e gerencia processos de compra',
    icon: 'ShoppingCart',
    side: 'buyer',
    dashboard: '/dashboard',
  },
  {
    id: 'demo-aprovador',
    role: 'aprovador',
    email: 'aprovador@demo.ahlex.com.br',
    name: 'Aprovador',
    description: 'Aprova requisições e propostas',
    icon: 'CheckCircle',
    side: 'buyer',
    dashboard: '/approvals',
  },
  {
    id: 'demo-requisitante',
    role: 'requisitante',
    email: 'requisitante@demo.ahlex.com.br',
    name: 'Requisitante',
    description: 'Solicita produtos e serviços',
    icon: 'FileText',
    side: 'buyer',
    dashboard: '/dashboard',
  },
  // Lado Fornecedor
  {
    id: 'demo-representante',
    role: 'representante_comercial',
    email: 'comercial@fornecedor.demo.ahlex.com.br',
    name: 'Representante Comercial',
    description: 'Envia propostas e acompanha licitações',
    icon: 'Briefcase',
    side: 'supplier',
    dashboard: '/supplier/dashboard',
  },
  {
    id: 'demo-admin-fornecedor',
    role: 'admin_fornecedor',
    email: 'admin@fornecedor.demo.ahlex.com.br',
    name: 'Admin Fornecedor',
    description: 'Gerencia equipe e documentos',
    icon: 'Building',
    side: 'supplier',
    dashboard: '/supplier/dashboard',
  },
];

export const BUYER_PROFILES = DEMO_PROFILES.filter(p => p.side === 'buyer');
export const SUPPLIER_PROFILES = DEMO_PROFILES.filter(p => p.side === 'supplier');
