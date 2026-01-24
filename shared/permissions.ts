export type Role = 'admin' | 'gestor' | 'comprador' | 'aprovador' | 'requisitante';

export type Permission = 
  | 'requests:create'
  | 'requests:read'
  | 'requests:update'
  | 'requests:delete'
  | 'requests:publish'
  | 'requests:approve'
  | 'proposals:create'
  | 'proposals:read'
  | 'proposals:update'
  | 'proposals:submit'
  | 'proposals:evaluate'
  | 'proposals:accept'
  | 'proposals:reject'
  | 'companies:create'
  | 'companies:read'
  | 'companies:update'
  | 'companies:delete'
  | 'questionnaires:create'
  | 'questionnaires:read'
  | 'questionnaires:update'
  | 'questionnaires:delete'
  | 'questionnaires:assign'
  | 'questionnaires:respond'
  | 'questionnaires:review'
  | 'users:create'
  | 'users:read'
  | 'users:update'
  | 'users:delete'
  | 'users:manage_roles'
  | 'cost_centers:create'
  | 'cost_centers:read'
  | 'cost_centers:update'
  | 'cost_centers:delete'
  | 'organization:read'
  | 'organization:update'
  | 'admin:access'
  | 'admin:tenants'
  | 'admin:billing'
  | 'admin:ai_ops'
  | 'reports:view'
  | 'reports:export';

const PERMISSIONS_MATRIX: Record<Role, Permission[]> = {
  admin: [
    'requests:create', 'requests:read', 'requests:update', 'requests:delete', 'requests:publish', 'requests:approve',
    'proposals:create', 'proposals:read', 'proposals:update', 'proposals:submit', 'proposals:evaluate', 'proposals:accept', 'proposals:reject',
    'companies:create', 'companies:read', 'companies:update', 'companies:delete',
    'questionnaires:create', 'questionnaires:read', 'questionnaires:update', 'questionnaires:delete', 'questionnaires:assign', 'questionnaires:respond', 'questionnaires:review',
    'users:create', 'users:read', 'users:update', 'users:delete', 'users:manage_roles',
    'cost_centers:create', 'cost_centers:read', 'cost_centers:update', 'cost_centers:delete',
    'organization:read', 'organization:update',
    'admin:access', 'admin:tenants', 'admin:billing', 'admin:ai_ops',
    'reports:view', 'reports:export',
  ],
  gestor: [
    'requests:create', 'requests:read', 'requests:update', 'requests:publish', 'requests:approve',
    'proposals:read', 'proposals:evaluate', 'proposals:accept', 'proposals:reject',
    'companies:create', 'companies:read', 'companies:update',
    'questionnaires:create', 'questionnaires:read', 'questionnaires:update', 'questionnaires:assign', 'questionnaires:review',
    'users:create', 'users:read', 'users:update', 'users:manage_roles',
    'cost_centers:read', 'cost_centers:update',
    'organization:read',
    'reports:view', 'reports:export',
  ],
  comprador: [
    'requests:create', 'requests:read', 'requests:update',
    'proposals:read', 'proposals:evaluate',
    'companies:create', 'companies:read', 'companies:update',
    'questionnaires:read', 'questionnaires:assign', 'questionnaires:review',
    'users:read',
    'cost_centers:read',
    'organization:read',
    'reports:view',
  ],
  aprovador: [
    'requests:read', 'requests:approve',
    'proposals:read', 'proposals:evaluate', 'proposals:accept', 'proposals:reject',
    'companies:read',
    'questionnaires:read', 'questionnaires:review',
    'users:read',
    'cost_centers:read',
    'organization:read',
    'reports:view',
  ],
  requisitante: [
    'requests:create', 'requests:read',
    'proposals:read',
    'companies:read',
    'questionnaires:read', 'questionnaires:respond',
    'users:read',
    'cost_centers:read',
    'organization:read',
  ],
};

export function hasPermission(role: Role | string, permission: Permission): boolean {
  const normalizedRole = role as Role;
  if (!PERMISSIONS_MATRIX[normalizedRole]) {
    return false;
  }
  return PERMISSIONS_MATRIX[normalizedRole].includes(permission);
}

export function hasAnyPermission(role: Role | string, permissions: Permission[]): boolean {
  return permissions.some(permission => hasPermission(role, permission));
}

export function hasAllPermissions(role: Role | string, permissions: Permission[]): boolean {
  return permissions.every(permission => hasPermission(role, permission));
}

export function getPermissions(role: Role | string): Permission[] {
  const normalizedRole = role as Role;
  return PERMISSIONS_MATRIX[normalizedRole] || [];
}

export function canManageUsers(role: Role | string): boolean {
  return hasPermission(role, 'users:manage_roles');
}

export function canAccessAdmin(role: Role | string): boolean {
  return hasPermission(role, 'admin:access');
}

export function isAdminRole(role: Role | string): boolean {
  return role === 'admin';
}

export function isManagerRole(role: Role | string): boolean {
  return role === 'admin' || role === 'gestor';
}

export const ROLE_LABELS: Record<Role, string> = {
  admin: 'Administrador',
  gestor: 'Gestor',
  comprador: 'Comprador',
  aprovador: 'Aprovador',
  requisitante: 'Requisitante',
};

export const ROLE_DESCRIPTIONS: Record<Role, string> = {
  admin: 'Acesso total ao sistema, incluindo configurações e gestão de usuários',
  gestor: 'Gerencia requisições, aprova propostas e administra equipe',
  comprador: 'Cria e gerencia requisições de compra, avalia propostas',
  aprovador: 'Aprova requisições e aceita/rejeita propostas',
  requisitante: 'Solicita produtos e serviços, visualiza status',
};

export const ALL_ROLES: Role[] = ['admin', 'gestor', 'comprador', 'aprovador', 'requisitante'];
