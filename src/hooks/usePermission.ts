"use client";

import { useMemo } from "react";
import { useLayout } from "@/context/LayoutContext";
import type { PermissionAction } from "@/data/mock/rbacData";
import { rbacService } from "@/services/rbacService";

/**
 * Hook for checking granular RBAC permissions inside any HRD module component.
 * Module IDs: "m01" (Dashboard) .. "m10" (Settings & RBAC).
 */
export function usePermission(moduleId: string) {
  const { role, currentUser } = useLayout();

  return useMemo(() => {
    const can = (action: PermissionAction) =>
      rbacService.hasPermission(moduleId, action, role, currentUser?.email);

    return {
      can,
      canView: can("view"),
      canCreate: can("create"),
      canEdit: can("edit"),
      canDelete: can("delete"),
      canApprove: can("approve"),
      canExport: can("export"),
    };
  }, [moduleId, role, currentUser?.email]);
}
