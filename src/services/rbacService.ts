import {
  INITIAL_ROLES,
  INITIAL_USER_ROLE_MAPPINGS,
  type PermissionAction,
  type RoleDefinition,
  type UserRoleMappingItem,
} from "@/data/mock/rbacData";
import { readRepoValue } from "@/repositories/localStorageRepo";
import type { RoleKey } from "@/types/hrd";

const ROLE_TO_RBAC_ID: Record<RoleKey, string> = {
  admin: "role-admin",
  manager: "role-manager",
  employee: "role-employee",
};

/**
 * RBAC Permission Service — resolves granular module × action permissions
 * from the active RBAC role definitions and user-role mappings.
 */
export const rbacService = {
  getRoles(): RoleDefinition[] {
    return readRepoValue("hrd_rbac_roles_v1", INITIAL_ROLES);
  },

  getUserMappings(): UserRoleMappingItem[] {
    return readRepoValue("hrd_rbac_users_v1", INITIAL_USER_ROLE_MAPPINGS);
  },

  resolveRoleDefinition(
    activeRole: RoleKey,
    userEmail?: string
  ): RoleDefinition | undefined {
    const roles = this.getRoles();
    if (userEmail) {
      const mapping = this.getUserMappings().find(
        (u) => u.email.toLowerCase() === userEmail.toLowerCase() && u.status === "active"
      );
      if (mapping) {
        const mappedRole = roles.find((r) => r.id === mapping.roleId && r.active);
        if (mappedRole) return mappedRole;
      }
    }
    const fallbackId = ROLE_TO_RBAC_ID[activeRole];
    return roles.find((r) => r.id === fallbackId && r.active) ?? roles[0];
  },

  hasPermission(
    moduleId: string,
    action: PermissionAction,
    activeRole: RoleKey,
    userEmail?: string
  ): boolean {
    if (activeRole === "admin") {
      // Admin role can still respect explicit RBAC unless protected admin
      const roleDef = this.resolveRoleDefinition(activeRole, userEmail);
      if (!roleDef || roleDef.isProtectedAdmin) return true;
      return (roleDef.permissions[moduleId] ?? []).includes(action);
    }
    const roleDef = this.resolveRoleDefinition(activeRole, userEmail);
    if (!roleDef) return false;
    return (roleDef.permissions[moduleId] ?? []).includes(action);
  },
};
