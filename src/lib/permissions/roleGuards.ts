/**
 * Role Guards - Sistema de permissões baseado em roles conforme PRD
 * 
 * Roles:
 * - ADMIN: Acesso total
 * - ADMINISTRATIVO: Gestão operacional, pode cancelar vendas
 * - VENDEDOR: Acesso restrito, read-only em operações
 */

export type UserRole = "ADMIN" | "ADMINISTRATIVO" | "VENDEDOR";

export const RolePermissions = {
  // Permissões de vendas
  canCreateSale: (role: UserRole) => ["ADMIN", "ADMINISTRATIVO", "VENDEDOR"].includes(role),
  canEditOwnSale: (role: UserRole) => ["ADMIN", "ADMINISTRATIVO", "VENDEDOR"].includes(role),
  canEditAnySale: (role: UserRole) => ["ADMIN", "ADMINISTRATIVO"].includes(role),
  canCancelSale: (role: UserRole) => ["ADMIN", "ADMINISTRATIVO"].includes(role),
  canDeleteSale: (role: UserRole) => ["ADMIN"].includes(role),
  
  // Permissões operacionais
  canViewOperations: (role: UserRole) => ["ADMIN", "ADMINISTRATIVO", "VENDEDOR"].includes(role),
  canEditOperations: (role: UserRole) => ["ADMIN", "ADMINISTRATIVO"].includes(role),
  canAssignTeams: (role: UserRole) => ["ADMIN", "ADMINISTRATIVO"].includes(role),
  
  // Permissões financeiras
  canViewOwnCommission: (role: UserRole) => ["ADMIN", "VENDEDOR"].includes(role),
  canViewAllCommissions: (role: UserRole) => ["ADMIN"].includes(role),
  canEditCommissions: (role: UserRole) => ["ADMIN"].includes(role),
  
  // Permissões de metas
  canViewOwnGoal: (role: UserRole) => ["ADMIN", "ADMINISTRATIVO", "VENDEDOR"].includes(role),
  canViewAllGoals: (role: UserRole) => ["ADMIN", "ADMINISTRATIVO"].includes(role),
  canEditGoals: (role: UserRole) => ["ADMIN"].includes(role),
  
  // Permissões de gamificação
  canViewLeaderboard: (role: UserRole) => ["ADMIN", "ADMINISTRATIVO", "VENDEDOR"].includes(role),
  
  // Permissões de configurações
  canManageUsers: (role: UserRole) => ["ADMIN"].includes(role),
  canManageCompany: (role: UserRole) => ["ADMIN"].includes(role),
};

/**
 * Helper para verificar se usuário pode editar uma venda específica
 */
export function canEditSale(userRole: UserRole, userId: string, saleOwnerId: string): boolean {
  if (RolePermissions.canEditAnySale(userRole)) {
    return true;
  }
  
  if (RolePermissions.canEditOwnSale(userRole) && userId === saleOwnerId) {
    return true;
  }
  
  return false;
}

/**
 * Helper para verificar se campos operacionais devem ser read-only
 */
export function isOperationalReadOnly(userRole: UserRole): boolean {
  return !RolePermissions.canEditOperations(userRole);
}
