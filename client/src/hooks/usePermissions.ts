import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { 
  hasPermission, 
  hasAnyPermission, 
  hasAllPermissions, 
  getPermissions,
  canManageUsers,
  canAccessAdmin,
  isAdminRole,
  isManagerRole,
  isSupplierRole,
  isBuyerRole,
  type Permission,
  type Role,
  ROLE_LABELS,
  ROLE_DESCRIPTIONS,
  ALL_ROLES,
  BUYER_ROLES,
  SUPPLIER_ROLES
} from '@shared/permissions';

interface AppUser {
  id: string;
  organizationId: string;
  email: string;
  name: string;
  role: string;
  organization?: {
    id: string;
    name: string;
  };
}

async function fetchAppUser(): Promise<AppUser | null> {
  const response = await fetch("/api/me", {
    credentials: "include",
  });

  if (response.status === 401 || response.status === 403) {
    return null;
  }

  if (!response.ok) {
    throw new Error(`${response.status}: ${response.statusText}`);
  }

  return response.json();
}

export function usePermissions() {
  const { data: appUser, isLoading } = useQuery<AppUser | null>({
    queryKey: ["/api/me"],
    queryFn: fetchAppUser,
    retry: false,
    staleTime: 1000 * 60 * 5,
  });

  const role = useMemo(() => {
    return (appUser?.role || 'requisitante') as Role;
  }, [appUser?.role]);

  const permissions = useMemo(() => {
    return getPermissions(role);
  }, [role]);

  const can = useMemo(() => {
    return (permission: Permission) => hasPermission(role, permission);
  }, [role]);

  const canAny = useMemo(() => {
    return (perms: Permission[]) => hasAnyPermission(role, perms);
  }, [role]);

  const canAll = useMemo(() => {
    return (perms: Permission[]) => hasAllPermissions(role, perms);
  }, [role]);

  return {
    appUser,
    role,
    roleLabel: ROLE_LABELS[role] || role,
    roleDescription: ROLE_DESCRIPTIONS[role] || '',
    permissions,
    can,
    canAny,
    canAll,
    canManageUsers: canManageUsers(role),
    canAccessAdmin: canAccessAdmin(role),
    isAdmin: isAdminRole(role),
    isManager: isManagerRole(role),
    isSupplier: isSupplierRole(role),
    isBuyer: isBuyerRole(role),
    isLoading,
    isAuthenticated: !!appUser,
    allRoles: ALL_ROLES,
    buyerRoles: BUYER_ROLES,
    supplierRoles: SUPPLIER_ROLES,
    roleLabels: ROLE_LABELS,
    roleDescriptions: ROLE_DESCRIPTIONS,
  };
}

export type { Permission, Role, AppUser };
export { ROLE_LABELS, ROLE_DESCRIPTIONS, ALL_ROLES };
