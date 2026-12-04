"use client";

import { useMemo, useState } from "react";
import { FolderOpen, Plus, ShieldCheck, Trash2 } from "lucide-react";
import {
  Badge,
  Button,
  EmptyState,
  Input,
  Modal,
  SearchBar,
  Select,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableHeader,
  TableRow,
  Tooltip,
} from "@/components/ui";
import type { RoleDefinition, UserRoleMappingItem } from "@/data/mock/rbacData";
import { hrmService } from "@/services/hrmService";
import { useHydrated } from "@/hooks/useHydrated";

interface UserRoleMappingPanelProps {
  users: UserRoleMappingItem[];
  roles: RoleDefinition[];
  onAssignRole: (user: UserRoleMappingItem, nextRoleId: string) => void;
  onAddUserRole: (
    employeeCode: string,
    roleId: string,
    email: string,
    status: "active" | "suspended",
    note?: string
  ) => void;
  onToggleUserStatus: (user: UserRoleMappingItem) => void;
  onRemoveUserRole: (user: UserRoleMappingItem) => void;
}

export function UserRoleMappingPanel({
  users,
  roles,
  onAssignRole,
  onAddUserRole,
  onToggleUserStatus,
  onRemoveUserRole,
}: UserRoleMappingPanelProps) {
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [addOpen, setAddOpen] = useState(false);
  const [removeTarget, setRemoveTarget] = useState<UserRoleMappingItem | null>(null);

  const activeRoles = useMemo(() => roles.filter((r) => r.active), [roles]);

  const getRoleOptionsForUser = (userRoleId: string) => {
    const base = activeRoles.map((r) => ({ value: r.id, label: r.name }));
    if (activeRoles.some((r) => r.id === userRoleId)) return base;
    const inactiveCurrent = roles.find((r) => r.id === userRoleId);
    if (!inactiveCurrent) return base;
    return [{ value: inactiveCurrent.id, label: `${inactiveCurrent.name} (ปิดใช้งาน)` }, ...base];
  };
  const hydrated = useHydrated();
  const hrmEmployees = useMemo(() => hrmService.getEmployees(hydrated), [hydrated]);

  const unmappedEmployees = useMemo(() => {
    const mappedCodes = new Set(users.map((u) => u.employeeCode));
    return hrmEmployees.filter((e) => !mappedCodes.has(e.employeeCode));
  }, [users, hrmEmployees]);

  const [selectedEmpCode, setSelectedEmpCode] = useState(
    () => unmappedEmployees[0]?.employeeCode ?? hrmEmployees[0]?.employeeCode ?? ""
  );
  const [selectedRoleId, setSelectedRoleId] = useState(() => activeRoles[0]?.id ?? "");
  const [formEmail, setFormEmail] = useState("");
  const [formStatus, setFormStatus] = useState<"active" | "suspended">("active");
  const [formNote, setFormNote] = useState("");

  const selectedEmp = useMemo(
    () => hrmEmployees.find((e) => e.employeeCode === selectedEmpCode) ?? unmappedEmployees[0],
    [selectedEmpCode, unmappedEmployees, hrmEmployees]
  );

  const selectedRole = useMemo(
    () => activeRoles.find((r) => r.id === selectedRoleId) ?? activeRoles[0],
    [selectedRoleId, activeRoles]
  );

  const selectedRolePermCount = useMemo(() => {
    if (!selectedRole) return 0;
    return Object.values(selectedRole.permissions).reduce((s, arr) => s + arr.length, 0);
  }, [selectedRole]);

  const openAdd = () => {
    const firstEmp = unmappedEmployees[0] ?? hrmEmployees[0];
    setSelectedEmpCode(firstEmp?.employeeCode ?? "");
    setFormEmail(firstEmp ? `${firstEmp.employeeCode.toLowerCase()}@company.co.th` : "");
    setSelectedRoleId(activeRoles[0]?.id ?? "");
    setFormStatus("active");
    setFormNote("");
    setAddOpen(true);
  };

  const handleEmpChange = (code: string) => {
    setSelectedEmpCode(code);
    setFormEmail(`${code.toLowerCase()}@company.co.th`);
  };

  const handleConfirmAdd = () => {
    if (!selectedEmpCode || !selectedRoleId) return;
    onAddUserRole(selectedEmpCode, selectedRoleId, formEmail, formStatus, formNote);
    setAddOpen(false);
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      if (roleFilter !== "all" && u.roleId !== roleFilter) return false;
      if (!q) return true;
      return (
        u.employeeCode.toLowerCase().includes(q) ||
        u.employeeName.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.department.toLowerCase().includes(q)
      );
    });
  }, [users, search, roleFilter]);

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-wrap items-center gap-2.5">
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="ค้นหาชื่อ, อีเมล, รหัส หรือแผนก..."
            className="w-full sm:w-80"
          />
          <Select
            aria-label="กรองตามบทบาท"
            value={roleFilter}
            onChange={setRoleFilter}
            options={[
              { value: "all", label: "บทบาท: ทั้งหมด" },
              ...roles.map((r) => ({ value: r.id, label: r.name })),
            ]}
            className="w-full sm:w-56"
          />
        </div>
        <Button
          variant="primary"
          leftIcon={<Plus className="h-4 w-4" />}
          onClick={openAdd}
        >
          เพิ่มผู้ใช้งานเข้าบทบาท
        </Button>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<FolderOpen className="h-6 w-6" />}
          title="ไม่พบผู้ใช้งาน"
          description="ลองปรับคำค้นหาหรือเปลี่ยนตัวกรองบทบาท"
        />
      ) : (
        <>
          <div className="space-y-3 md:hidden">
            {filtered.map((user) => (
              <div
                key={user.id}
                className="space-y-2.5 rounded-xl border border-[#EEF2F6] bg-white p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-md bg-[#F3F0FF] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#7C6CF6]">
                    {user.employeeCode}
                  </span>
                  <button
                    type="button"
                    onClick={() => onToggleUserStatus(user)}
                    className="cursor-pointer"
                  >
                    <Badge variant={user.status === "active" ? "success" : "danger"} dot>
                      {user.status === "active" ? "ใช้งาน" : "ระงับ"}
                    </Badge>
                  </button>
                </div>
                <div>
                  <div className="text-sm font-semibold text-[#1E293B]">{user.employeeName}</div>
                  <div className="text-xs text-[#64748B]">
                    {user.position} • {user.department}
                  </div>
                  <div className="text-[11px] text-[#94A3B8]">{user.email}</div>
                </div>
                <div className="flex items-center gap-2 border-t border-[#F1F5F9] pt-2.5">
                  <div className="flex-1">
                    <Select
                      aria-label={`เปลี่ยนบทบาทของ ${user.employeeName}`}
                      value={user.roleId}
                      onChange={(nextRoleId) => onAssignRole(user, nextRoleId)}
                      options={getRoleOptionsForUser(user.roleId)}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => setRemoveTarget(user)}
                    className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-[#E2E8F0] text-[#64748B] hover:bg-rose-50 hover:text-rose-600"
                    aria-label="นำออก"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <TableContainer className="hidden md:block">
            <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[24%]">รหัส / ผู้ใช้งาน</TableHead>
                <TableHead className="w-[22%]">ตำแหน่งและแผนก</TableHead>
                <TableHead className="w-[13%] text-center">วันที่กำหนดสิทธิ์</TableHead>
                <TableHead className="w-[11%] text-center">สถานะบัญชี</TableHead>
                <TableHead className="w-[24%]">บทบาทที่ได้รับมอบหมาย (Role)</TableHead>
                <TableHead className="w-[6%] text-center">ลบ</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((user) => (
                <TableRow key={user.id}>
                  <TableCell>
                    <span className="inline-block rounded-md bg-[#F3F0FF] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#7C6CF6]">
                      {user.employeeCode}
                    </span>
                    <div className="mt-1 font-semibold text-[#1E293B]">{user.employeeName}</div>
                    <div className="text-xs text-[#64748B]">{user.email}</div>
                  </TableCell>
                  <TableCell>
                    <div className="font-medium text-[#1E293B]">{user.position}</div>
                    <div className="text-xs text-[#64748B]">{user.department}</div>
                  </TableCell>
                  <TableCell className="text-center text-xs font-medium text-[#475569]">
                    {user.assignedDate}
                  </TableCell>
                  <TableCell className="text-center">
                    <Tooltip
                      content={
                        user.status === "active"
                          ? "คลิกเพื่อระงับสิทธิ์การเข้าถึงชั่วคราว"
                          : "คลิกเพื่อเปิดใช้งานบัญชีผู้ใช้"
                      }
                    >
                      <button
                        type="button"
                        onClick={() => onToggleUserStatus(user)}
                        className="cursor-pointer"
                      >
                        <Badge variant={user.status === "active" ? "success" : "danger"} dot>
                          {user.status === "active" ? "ใช้งาน" : "ระงับ"}
                        </Badge>
                      </button>
                    </Tooltip>
                  </TableCell>
                  <TableCell>
                    <Select
                      aria-label={`เปลี่ยนบทบาทของ ${user.employeeName}`}
                      value={user.roleId}
                      onChange={(nextRoleId) => onAssignRole(user, nextRoleId)}
                      options={getRoleOptionsForUser(user.roleId)}
                    />
                  </TableCell>
                  <TableCell className="text-center">
                    <Tooltip content="นำผู้ใช้งานออกจากรายการกำหนดสิทธิ์">
                      <button
                        type="button"
                        onClick={() => setRemoveTarget(user)}
                        className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[#64748B] hover:bg-rose-50 hover:text-rose-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
        </>
      )}

      <Modal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="เพิ่มผู้ใช้งานเข้าบทบาท (User-Role Mapping)"
        description="เลือกพนักงานจากฐานข้อมูล HRM เพื่อกำหนดบทบาทการเข้าถึงระบบ HRD"
        footer={
          <>
            <Button variant="outline" onClick={() => setAddOpen(false)}>
              ยกเลิก
            </Button>
            <Button onClick={handleConfirmAdd} disabled={unmappedEmployees.length === 0}>
              บันทึกการกำหนดบทบาท
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          {unmappedEmployees.length === 0 ? (
            <p className="rounded-xl bg-[#F8FAFC] p-4 text-center text-xs text-[#64748B]">
              พนักงานในฐานข้อมูล HRM ถูกกำหนดบทบาทครบทุกคนแล้ว
            </p>
          ) : (
            <>
              <Select
                label="พนักงาน (อ้างอิง HRM)"
                required
                searchable
                value={selectedEmpCode}
                onChange={handleEmpChange}
                options={unmappedEmployees.map((e) => ({
                  value: e.employeeCode,
                  label: `${e.name} (${e.department})`,
                }))}
              />

              {selectedEmp && (
                <div className="grid grid-cols-2 gap-2 rounded-xl border border-[#EEF2F6] bg-[#F8FAFC] p-3 text-xs">
                  <div>
                    <span className="text-[#64748B]">รหัสพนักงาน: </span>
                    <span className="font-mono font-semibold text-[#1E293B]">
                      {selectedEmp.employeeCode}
                    </span>
                  </div>
                  <div>
                    <span className="text-[#64748B]">ตำแหน่ง: </span>
                    <span className="font-semibold text-[#1E293B]">{selectedEmp.position}</span>
                  </div>
                  <div>
                    <span className="text-[#64748B]">แผนก: </span>
                    <span className="font-medium text-[#1E293B]">{selectedEmp.department}</span>
                  </div>
                  <div>
                    <span className="text-[#64748B]">หัวหน้างาน: </span>
                    <span className="font-medium text-[#1E293B]">
                      {selectedEmp.managerName || "ผู้บริหาร"}
                    </span>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <Input
                  label="อีเมลองค์กร"
                  required
                  value={formEmail}
                  onChange={(e) => setFormEmail(e.target.value)}
                />
                <Select
                  label="สถานะบัญชีเริ่มต้น"
                  value={formStatus}
                  onChange={(v) => setFormStatus(v as "active" | "suspended")}
                  options={[
                    { value: "active", label: "เปิดใช้งานทันที (Active)" },
                    { value: "suspended", label: "ระงับชั่วคราว (Suspended)" },
                  ]}
                />
              </div>

              <Select
                label="บทบาทที่ต้องการมอบหมาย"
                required
                value={selectedRoleId}
                onChange={setSelectedRoleId}
                options={activeRoles.map((r) => ({
                  value: r.id,
                  label: `${r.name} (${r.code})`,
                }))}
              />

              {selectedRole && (
                <div className="rounded-xl border border-[#DBEAFE] bg-[#EFF6FF]/60 p-3 text-xs">
                  <div className="flex items-center justify-between font-semibold text-[#2563EB]">
                    <span className="inline-flex items-center gap-1.5">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      สิทธิ์ที่จะได้รับ: {selectedRole.name}
                    </span>
                    <span>{selectedRolePermCount} / 60 สิทธิ์</span>
                  </div>
                  <p className="mt-1 text-[#475569]">{selectedRole.description}</p>
                </div>
              )}

              <Input
                label="เหตุผล / หมายเหตุการกำหนดสิทธิ์ (บันทึกเข้า Audit Log)"
                placeholder="เช่น มอบหมายสิทธิ์ผู้ประสานงานฝึกอบรมประจำฝ่าย"
                value={formNote}
                onChange={(e) => setFormNote(e.target.value)}
              />
            </>
          )}
        </div>
      </Modal>

      <Modal
        open={Boolean(removeTarget)}
        onClose={() => setRemoveTarget(null)}
        title="ยืนยันการนำผู้ใช้งานออกจากบทบาท"
        description={
          removeTarget
            ? `ต้องการนำ "${removeTarget.employeeName}" (${removeTarget.employeeCode}) ออกจากรายการสิทธิ์ HRD ใช่หรือไม่?`
            : undefined
        }
        footer={
          <>
            <Button variant="outline" onClick={() => setRemoveTarget(null)}>
              ยกเลิก
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                if (removeTarget) onRemoveUserRole(removeTarget);
                setRemoveTarget(null);
              }}
            >
              ยืนยันการนำออก
            </Button>
          </>
        }
      >
        <p className="text-sm text-[#475569]">
          การดำเนินการนี้จะถูกบันทึกเข้าสู่ระบบ Audit Log โดยอัตโนมัติ
        </p>
      </Modal>
    </div>
  );
}
