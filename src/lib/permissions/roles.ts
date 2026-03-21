/**
 * Sistema de Cargos e Hierarquia de Permissões
 * 
 * Hierarquia (do maior para o menor):
 * 1. ADMINISTRADOR - Acesso total, pode adicionar colaboradores
 * 2. GERENTE - Gestão operacional e financeira
 * 3. ADMINISTRATIVO - Operações e suporte
 * 4. VENDEDOR - Vendas e atendimento
 */

export type UserRole = "ADMIN" | "ADMINISTRATIVO" | "VENDEDOR";

export const ROLE_HIERARCHY: Record<UserRole, number> = {
  ADMIN: 3,
  ADMINISTRATIVO: 2,
  VENDEDOR: 1,
};

export const ROLE_LABELS: Record<UserRole, string> = {
  ADMIN: "Administrador",
  ADMINISTRATIVO: "Administrativo",
  VENDEDOR: "Vendedor",
};

export const ROLE_DESCRIPTIONS: Record<UserRole, string> = {
  ADMIN: "Acesso total ao sistema, pode adicionar colaboradores e gerenciar todas as configurações",
  ADMINISTRATIVO: "Gestão operacional, financeira e de equipes. Acesso a relatórios e comissões",
  VENDEDOR: "Criação de vendas, visualização de próprias comissões e metas",
};

/**
 * Verifica se um cargo tem permissão superior ou igual a outro
 */
export function hasRolePermission(userRole: UserRole, requiredRole: UserRole): boolean {
  return ROLE_HIERARCHY[userRole] >= ROLE_HIERARCHY[requiredRole];
}

/**
 * Verifica se um cargo pode gerenciar outro cargo
 */
export function canManageRole(managerRole: UserRole, targetRole: UserRole): boolean {
  return ROLE_HIERARCHY[managerRole] > ROLE_HIERARCHY[targetRole];
}

/**
 * Permissões específicas por cargo
 */
export const RolePermissions = {
  // Gestão de colaboradores
  canInviteUsers: (role: UserRole) => role === "ADMIN",
  canEditUsers: (role: UserRole) => role === "ADMIN",
  canDeleteUsers: (role: UserRole) => role === "ADMIN",
  canViewAllUsers: (role: UserRole) => ["ADMIN", "ADMINISTRATIVO"].includes(role),
  
  // Vendas
  canCreateSale: (role: UserRole) => ["ADMIN", "ADMINISTRATIVO", "VENDEDOR"].includes(role),
  canEditOwnSale: (role: UserRole) => ["ADMIN", "ADMINISTRATIVO", "VENDEDOR"].includes(role),
  canEditAnySale: (role: UserRole) => ["ADMIN", "ADMINISTRATIVO"].includes(role),
  canCancelSale: (role: UserRole) => ["ADMIN", "ADMINISTRATIVO"].includes(role),
  canDeleteSale: (role: UserRole) => role === "ADMIN",
  
  // Operações
  canViewOperations: (role: UserRole) => ["ADMIN", "ADMINISTRATIVO", "VENDEDOR"].includes(role),
  canEditOperations: (role: UserRole) => ["ADMIN", "ADMINISTRATIVO"].includes(role),
  canAssignTeams: (role: UserRole) => ["ADMIN", "ADMINISTRATIVO"].includes(role),
  
  // Financeiro
  canViewOwnCommission: (role: UserRole) => ["ADMIN", "ADMINISTRATIVO", "VENDEDOR"].includes(role),
  canViewAllCommissions: (role: UserRole) => ["ADMIN", "ADMINISTRATIVO"].includes(role),
  canEditCommissions: (role: UserRole) => role === "ADMIN",
  canDeleteCommissions: (role: UserRole) => role === "ADMIN",
  
  // Metas
  canViewOwnGoal: (role: UserRole) => ["ADMIN", "ADMINISTRATIVO", "VENDEDOR"].includes(role),
  canViewAllGoals: (role: UserRole) => ["ADMIN", "ADMINISTRATIVO"].includes(role),
  canEditGoals: (role: UserRole) => ["ADMIN", "ADMINISTRATIVO"].includes(role),
  
  // Gamificação
  canViewLeaderboard: (role: UserRole) => ["ADMIN", "ADMINISTRATIVO", "VENDEDOR"].includes(role),
  
  // Configurações
  canManageCompany: (role: UserRole) => role === "ADMIN",
  canExportReports: (role: UserRole) => ["ADMIN", "ADMINISTRATIVO"].includes(role),
};

/**
 * Lista de cargos disponíveis para seleção
 */
export const AVAILABLE_ROLES: UserRole[] = ["ADMIN", "ADMINISTRATIVO", "VENDEDOR"];
