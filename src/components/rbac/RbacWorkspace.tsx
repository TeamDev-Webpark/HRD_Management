"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  ClipboardList,
  Grid3x3,
  Lock,
  ShieldCheck,
  UserCheck,
  Users,
} from "lucide-react";
import { Card, InfoHint, Tooltip } from "@/components/ui";
import { formatCurrentThaiDate } from "@/utils/thaiDate";
import { usePersistentState } from "@/utils/usePersistentState";
import { HRM_EMPLOYEES_REF } from "@/data/mock/hrmReference";
import {
  HRD_MODULES_FOR_RBAC,
  INITIAL_RBAC_AUDIT_LOGS,
  INITIAL_ROLES,
  INITIAL_USER_ROLE_MAPPINGS,
  type AuditActionType,
  type PermissionAction,
  type RbacAuditLogItem,
  type RoleDefinition,
  type UserRoleMappingItem,
} from "@/data/mock/rbacData";
import { RolesListPanel } from "./RolesListPanel";
import { PermissionMatrixPanel } from "./PermissionMatrixPanel";
import { UserRoleMappingPanel } from "./UserRoleMappingPanel";
import { RbacAuditLogPanel } from "./RbacAuditLogPanel";

type RbacTabKey = "roles" | "users" | "audit";
const VALID_TABS: RbacTabKey[] = ["roles", "users", "audit"];

const TAB_META: Record<RbacTabKey, { title: string; subtitle: string; hint: string; isConsolidated?: boolean }> = {
  roles: {
    title: "บทบาทและสิทธิ์การใช้งาน (Roles & Permissions)",
    subtitle: "สร้าง แก้ไข คัดลอก เปิด-ปิดบทบาท และกำหนดสิทธิ์ 6 Actions ในพื้นที่เดียว",
    hint: "รวมเมนูจัดการบทบาทและตารางกำหนดสิทธิ์เข้าด้วยกัน เพื่อไม่ต้องสลับหน้าซ้ำซ้อน",
    isConsolidated: true,
  },
  users: {
    title: "กำหนดบทบาทให้ผู้ใช้งาน (User-Role Mapping)",
    subtitle: "เชื่อมโยงพนักงานแต่ละคนเข้ากับบทบาทในระบบ HRD สามารถปรับเปลี่ยนบทบาทได้ทันที",
    hint: "การเปลี่ยนบทบาทผู้ใช้งานทุกครั้งจะถูกบันทึกเข้า Audit Log อัตโนมัติเพื่อความโปร่งใส",
  },
  audit: {
    title: "ประวัติการเปลี่ยนแปลงสิทธิ์ (RBAC Audit Log)",
    subtitle: "บันทึกประวัติการสร้าง/แก้ไขบทบาท การปรับตารางสิทธิ์ และการเปลี่ยนบทบาทผู้ใช้แบบตรวจสอบย้อนหลังได้",
    hint: "ข้อมูลใน Audit Log เป็นแบบ Append-Only ไม่สามารถแก้ไขหรือลบย้อนหลังได้",
  },
};

export function RbacWorkspace() {
  const searchParams = useSearchParams();
  const rawTab = searchParams.get("tab");
  const normalizedTab = rawTab === "matrix" ? "roles" : rawTab;
  const activeTab: RbacTabKey =
    normalizedTab && VALID_TABS.includes(normalizedTab as RbacTabKey)
      ? (normalizedTab as RbacTabKey)
      : "roles";
  const [roleView, setRoleView] = useState<"roles" | "matrix">(
    rawTab === "matrix" ? "matrix" : "roles"
  );

  useEffect(() => {
    if (rawTab === "matrix") setRoleView("matrix");
    else if (rawTab === "roles") setRoleView("roles");
  }, [rawTab]);

  const [roles, setRoles] = usePersistentState<RoleDefinition[]>("hrd_rbac_roles_v1", INITIAL_ROLES);
  const [users, setUsers] = usePersistentState<UserRoleMappingItem[]>(
    "hrd_rbac_users_v1",
    INITIAL_USER_ROLE_MAPPINGS
  );
  const [logs, setLogs] = usePersistentState<RbacAuditLogItem[]>(
    "hrd_rbac_logs_v1",
    INITIAL_RBAC_AUDIT_LOGS
  );
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const notify = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3200);
  };

  const appendAudit = (actionType: AuditActionType, target: string, detail: string) => {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, "0");
    const mm = String(now.getMinutes()).padStart(2, "0");
    const entry: RbacAuditLogItem = {
      id: `AUD-${Date.now()}`,
      timestamp: `${formatCurrentThaiDate()} ${hh}:${mm}`,
      actorName: "พิมพ์ชนก วัฒนากูล",
      actionType,
      target,
      detail,
    };
    setLogs((prev) => [entry, ...prev]);
  };

  const handleCreateRole = (
    name: string,
    code: string,
    description: string,
    permissions: Record<string, PermissionAction[]>,
    active: boolean
  ) => {
    const created: RoleDefinition = {
      id: `role-${Date.now()}`,
      code,
      name,
      description,
      isSystem: false,
      active,
      usersCount: 0,
      permissions,
    };
    const total = Object.values(permissions).reduce((a, arr) => a + arr.length, 0);
    setRoles((prev) => [...prev, created]);
    appendAudit("ROLE_CREATED", `${name} (${code})`, `สร้างบทบาทใหม่ (${total} สิทธิ์)`);
    notify(`สร้างบทบาท "${name}" เรียบร้อยแล้ว`);
  };

  const handleUpdateRole = (
    id: string,
    name: string,
    description: string,
    permissions: Record<string, PermissionAction[]>,
    active: boolean
  ) => {
    const target = roles.find((r) => r.id === id);
    const nextActive = target?.isProtectedAdmin ? true : active;
    setRoles((prev) =>
      prev.map((r) =>
        r.id === id ? { ...r, name, description, permissions, active: nextActive } : r
      )
    );
    if (target) {
      const total = Object.values(permissions).reduce((a, arr) => a + arr.length, 0);
      appendAudit(
        "ROLE_UPDATED",
        `${name} (${target.code})`,
        `อัปเดตข้อมูลบทบาทและสิทธิ์การใช้งาน (${total} สิทธิ์)`
      );
    }
    notify(`อัปเดตบทบาท "${name}" เรียบร้อยแล้ว`);
  };

  const handleCopyRole = (role: RoleDefinition) => {
    const copiedPerms: Record<string, PermissionAction[]> = {};
    Object.entries(role.permissions).forEach(([k, v]) => {
      copiedPerms[k] = [...v];
    });
    const copied: RoleDefinition = {
      id: `role-copy-${Date.now()}`,
      code: `${role.code}-COPY`,
      name: `${role.name} (สำเนา)`,
      description: role.description,
      isSystem: false,
      active: true,
      usersCount: 0,
      permissions: copiedPerms,
    };
    setRoles((prev) => [...prev, copied]);
    appendAudit(
      "ROLE_COPIED",
      `${copied.name} (${copied.code})`,
      `คัดลอกตารางสิทธิ์ทั้งหมดมาจากบทบาท ${role.name}`
    );
    notify(`คัดลอกบทบาท "${role.name}" เป็น "${copied.name}" แล้ว`);
  };

  const handleToggleRole = (role: RoleDefinition) => {
    if (role.isProtectedAdmin) return;
    const nextActive = !role.active;
    setRoles((prev) =>
      prev.map((r) => (r.id === role.id ? { ...r, active: nextActive } : r))
    );
    appendAudit(
      "ROLE_TOGGLED",
      `${role.name} (${role.code})`,
      nextActive ? "เปิดใช้งานบทบาท" : "ปิดใช้งานบทบาทชั่วคราว"
    );
    notify(`${nextActive ? "เปิดใช้งาน" : "ปิดใช้งาน"}บทบาท "${role.name}" แล้ว`);
  };

  const handleDeleteRole = (role: RoleDefinition) => {
    if (role.isSystem) return;
    const assignedUsers = users.filter((u) => u.roleId === role.id);
    const fallbackRole = roles.find((r) => r.code === "ROLE-EMP") ?? roles.find((r) => r.id !== role.id);
    if (assignedUsers.length > 0 && fallbackRole) {
      setUsers((prev) =>
        prev.map((u) =>
          u.roleId === role.id
            ? { ...u, roleId: fallbackRole.id, assignedDate: formatCurrentThaiDate() }
            : u
        )
      );
      setRoles((prev) =>
        prev
          .filter((r) => r.id !== role.id)
          .map((r) =>
            r.id === fallbackRole.id
              ? { ...r, usersCount: r.usersCount + assignedUsers.length }
              : r
          )
      );
      appendAudit(
        "ROLE_UPDATED",
        `${role.name} (${role.code})`,
        `ลบบทบาท Custom และโอนย้ายผู้ใช้ ${assignedUsers.length} รายไปยัง ${fallbackRole.name}`
      );
      notify(`ลบบทบาท "${role.name}" และโอนย้ายผู้ใช้ ${assignedUsers.length} รายไปยัง "${fallbackRole.name}" แล้ว`);
      return;
    }
    setRoles((prev) => prev.filter((r) => r.id !== role.id));
    appendAudit("ROLE_UPDATED", `${role.name} (${role.code})`, "ลบบทบาท Custom ออกจากระบบ");
    notify(`ลบบทบาท "${role.name}" เรียบร้อยแล้ว`);
  };

  const handleSavePermissions = (
    roleId: string,
    nextPermissions: Record<string, PermissionAction[]>
  ) => {
    const target = roles.find((r) => r.id === roleId);
    setRoles((prev) =>
      prev.map((r) => (r.id === roleId ? { ...r, permissions: nextPermissions } : r))
    );
    if (target) {
      const total = Object.values(nextPermissions).reduce((a, arr) => a + arr.length, 0);
      appendAudit(
        "PERMISSION_CHANGED",
        `${target.name} (${target.code})`,
        `บันทึกตารางสิทธิ์ใหม่ (เปิดใช้งานรวม ${total} สิทธิ์จาก 60 สิทธิ์)`
      );
      notify(`บันทึกตารางสิทธิ์ของบทบาท "${target.name}" เรียบร้อยแล้ว`);
    }
  };

  const handleAssignRole = (user: UserRoleMappingItem, nextRoleId: string) => {
    const nextRole = roles.find((r) => r.id === nextRoleId);
    if (!nextRole || user.roleId === nextRoleId) return;
    const prevRoleId = user.roleId;
    setUsers((prev) =>
      prev.map((u) =>
        u.id === user.id
          ? { ...u, roleId: nextRoleId, assignedDate: formatCurrentThaiDate() }
          : u
      )
    );
    setRoles((prev) =>
      prev.map((r) => {
        if (r.id === prevRoleId) return { ...r, usersCount: Math.max(0, r.usersCount - 1) };
        if (r.id === nextRoleId) return { ...r, usersCount: r.usersCount + 1 };
        return r;
      })
    );
    appendAudit(
      "USER_ASSIGNED",
      `${user.employeeName} (${user.employeeCode})`,
      `เปลี่ยนบทบาทเป็น ${nextRole.name}`
    );
    notify(`เปลี่ยนบทบาทของ ${user.employeeName} เป็น "${nextRole.name}" แล้ว`);
  };

  const handleAddUserRole = (
    employeeCode: string,
    roleId: string,
    email: string,
    status: "active" | "suspended",
    note?: string
  ) => {
    const emp = HRM_EMPLOYEES_REF.find((e) => e.employeeCode === employeeCode);
    const role = roles.find((r) => r.id === roleId);
    if (!emp || !role) return;
    const exists = users.some((u) => u.employeeCode === emp.employeeCode);
    if (exists) {
      notify(`พนักงาน ${emp.name} มีข้อมูลบทบาทในระบบแล้ว`);
      return;
    }
    const created: UserRoleMappingItem = {
      id: `USR-${Date.now()}`,
      employeeCode: emp.employeeCode,
      employeeName: emp.name,
      email: email.trim() || `${emp.employeeCode.toLowerCase()}@company.co.th`,
      position: emp.position,
      department: emp.department,
      roleId: role.id,
      assignedDate: formatCurrentThaiDate(),
      status,
    };
    setUsers((prev) => [created, ...prev]);
    setRoles((prev) =>
      prev.map((r) => (r.id === role.id ? { ...r, usersCount: r.usersCount + 1 } : r))
    );
    appendAudit(
      "USER_ASSIGNED",
      `${emp.name} (${emp.employeeCode})`,
      `เพิ่มผู้ใช้งานใหม่พร้อมมอบหมายบทบาท ${role.name}${note?.trim() ? ` — ${note.trim()}` : ""}`
    );
    notify(`เพิ่ม "${emp.name}" ในบทบาท "${role.name}" เรียบร้อยแล้ว`);
  };

  const handleRemoveUserRole = (user: UserRoleMappingItem) => {
    setUsers((prev) => prev.filter((u) => u.id !== user.id));
    setRoles((prev) =>
      prev.map((r) =>
        r.id === user.roleId ? { ...r, usersCount: Math.max(0, r.usersCount - 1) } : r
      )
    );
    appendAudit(
      "USER_ASSIGNED",
      `${user.employeeName} (${user.employeeCode})`,
      "นำผู้ใช้งานออกจากรายการกำหนดสิทธิ์ HRD"
    );
    notify(`นำ "${user.employeeName}" ออกจากรายการกำหนดสิทธิ์แล้ว`);
  };

  const handleToggleUserStatus = (user: UserRoleMappingItem) => {
    const nextStatus = user.status === "active" ? "suspended" : "active";
    setUsers((prev) =>
      prev.map((u) => (u.id === user.id ? { ...u, status: nextStatus } : u))
    );
    appendAudit(
      "USER_ASSIGNED",
      `${user.employeeName} (${user.employeeCode})`,
      nextStatus === "active" ? "เปิดใช้งานบัญชีผู้ใช้" : "ระงับสิทธิ์การเข้าถึงชั่วคราว"
    );
    notify(
      `${nextStatus === "active" ? "เปิดใช้งาน" : "ระงับสิทธิ์"}บัญชีของ "${user.employeeName}" แล้ว`
    );
  };

  const kpiCards = useMemo(() => {
    const activeRolesCount = roles.filter((r) => r.active).length;
    const customRolesCount = roles.filter((r) => !r.isSystem).length;
    const totalMappedUsers = roles.reduce((a, r) => a + r.usersCount, 0);
    return [
      {
        label: "บทบาททั้งหมดในระบบ",
        value: `${roles.length} บทบาท`,
        sub: `เปิดใช้งาน ${activeRolesCount} บทบาท (Custom ${customRolesCount})`,
        icon: <ShieldCheck className="h-5 w-5" />,
        color: "bg-[#EEF4FF] text-[#2563EB]",
      },
      {
        label: "โมดูลที่ควบคุมสิทธิ์",
        value: `${HRD_MODULES_FOR_RBAC.length} โมดูล`,
        sub: "ละเอียด 6 สิทธิ์ต่อโมดูล (60 สิทธิ์)",
        icon: <Grid3x3 className="h-5 w-5" />,
        color: "bg-[#F3E8FF] text-[#7C3AED]",
      },
      {
        label: "ผู้ใช้งานที่ผูกบทบาท",
        value: `${totalMappedUsers} บัญชี`,
        sub: `จัดการรายบุคคล ${users.length} ราย (จาก HRM)`,
        icon: <Users className="h-5 w-5" />,
        color: "bg-[#DCFCE7] text-[#16A34A]",
      },
      {
        label: "บันทึก Audit Log",
        value: `${logs.length} รายการ`,
        sub: "ติดตามการแก้ไขสิทธิ์แบบ Real-time",
        icon: activeTab === "audit" ? <ClipboardList className="h-5 w-5" /> : <Lock className="h-5 w-5" />,
        color: "bg-[#FEF3C7] text-[#D97706]",
      },
    ];
  }, [roles, logs, activeTab]);

  const meta = TAB_META[activeTab];

  return (
    <div className="w-full space-y-6">
      <div className="flex flex-col gap-1">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-xl font-bold text-[#1E293B]">{meta.title}</h1>
          <InfoHint content={meta.hint} />
        </div>
        <p className="text-sm text-[#64748B]">{meta.subtitle}</p>
      </div>

      {/* Context-Aware 4 White KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpiCards.map((kpi) => (
          <Tooltip
            key={kpi.label}
            className="block w-full"
            title={kpi.label}
            content={`${kpi.value} — ${kpi.sub}`}
          >
            <Card className="flex items-start justify-between gap-3 p-5 transition-colors hover:border-[#DCE6F5]">
              <div className="min-w-0">
                <div className="text-xs font-medium text-[#64748B]">{kpi.label}</div>
                <div className="mt-1.5 text-2xl font-bold tracking-tight text-[#1E293B]">
                  {kpi.value}
                </div>
                <div className="mt-1 text-xs text-[#94A3B8]">{kpi.sub}</div>
              </div>
              <div
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${kpi.color}`}
              >
                {kpi.icon}
              </div>
            </Card>
          </Tooltip>
        ))}
      </div>

      {toastMessage && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-medium text-emerald-700 shadow-xs">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      <Card className="p-6">
        {activeTab === "roles" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-[#EEF2F6] pb-3.5">
              <div className="flex w-full rounded-xl bg-[#F4F6FA] p-1 sm:inline-flex sm:w-auto">
                <button
                  type="button"
                  onClick={() => setRoleView("roles")}
                  className={`flex-1 cursor-pointer rounded-lg px-3.5 py-1.5 text-center text-xs font-semibold transition-all sm:flex-initial ${
                    roleView === "roles"
                      ? "bg-white text-[#1E293B] shadow-xs"
                      : "text-[#64748B] hover:text-[#1E293B]"
                  }`}
                >
                  รายการบทบาท (Roles)
                </button>
                <button
                  type="button"
                  onClick={() => setRoleView("matrix")}
                  className={`flex-1 cursor-pointer rounded-lg px-3.5 py-1.5 text-center text-xs font-semibold transition-all sm:flex-initial ${
                    roleView === "matrix"
                      ? "bg-white text-[#1E293B] shadow-xs"
                      : "text-[#64748B] hover:text-[#1E293B]"
                  }`}
                >
                  ตารางสิทธิ์ 6 Actions
                </button>
              </div>
            </div>

            {roleView === "roles" ? (
              <RolesListPanel
                roles={roles}
                onCreateRole={handleCreateRole}
                onUpdateRole={handleUpdateRole}
                onCopyRole={handleCopyRole}
                onToggleRole={handleToggleRole}
                onDeleteRole={handleDeleteRole}
              />
            ) : (
              <PermissionMatrixPanel
                roles={roles}
                onSavePermissions={handleSavePermissions}
              />
            )}
          </div>
        )}
        {activeTab === "users" && (
          <UserRoleMappingPanel
            users={users}
            roles={roles}
            onAssignRole={handleAssignRole}
            onAddUserRole={handleAddUserRole}
            onToggleUserStatus={handleToggleUserStatus}
            onRemoveUserRole={handleRemoveUserRole}
          />
        )}
        {activeTab === "audit" && <RbacAuditLogPanel logs={logs} />}
      </Card>
    </div>
  );
}
