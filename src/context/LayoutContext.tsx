"use client";

import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import { DEMO_USERS } from "@/data/mock/layout";
import type { DemoUser, RoleKey } from "@/types/hrd";
import { usePersistentState } from "@/utils/usePersistentState";

interface LayoutContextValue {
  sidebarCollapsed: boolean;
  toggleSidebarCollapsed: () => void;
  mobileMenuOpen: boolean;
  setMobileMenuOpen: (open: boolean) => void;
  role: RoleKey;
  setRole: (role: RoleKey) => void;
  currentUser: DemoUser;
}

const LayoutContext = createContext<LayoutContextValue | null>(null);

export function LayoutProvider({ children }: { children: ReactNode }) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [role, setRole] = usePersistentState<RoleKey>("session_active_role_v1", "admin");

  const value = useMemo<LayoutContextValue>(
    () => ({
      sidebarCollapsed,
      toggleSidebarCollapsed: () => setSidebarCollapsed((prev) => !prev),
      mobileMenuOpen,
      setMobileMenuOpen,
      role,
      setRole,
      currentUser: DEMO_USERS[role],
    }),
    [sidebarCollapsed, mobileMenuOpen, role, setRole]
  );

  return <LayoutContext.Provider value={value}>{children}</LayoutContext.Provider>;
}

export function useLayout() {
  const ctx = useContext(LayoutContext);
  if (!ctx) {
    throw new Error("useLayout must be used within LayoutProvider");
  }
  return ctx;
}
