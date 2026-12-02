"use client";

import { useMemo, useState } from "react";
import {
  Check,
  CheckCircle2,
  Copy,
  FolderOpen,
  Lock,
  Pencil,
  Plus,
  Power,
  ShieldCheck,
  Trash2,
} from "lucide-react";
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
import {
  HRD_MODULES_FOR_RBAC,
  PERMISSION_ACTIONS,
  type PermissionAction,
  type RoleDefinition,
} from "@/data/mock/rbacData";

interface RolesListPanelProps {
  roles: RoleDefinition[];
  onCreateRole: (
    name: string,
    code: string,
    description: string,
    permissions: Record<string, PermissionAction[]>,
    active: boolean
  ) => void;
  onUpdateRole: (
    id: string,
    name: string,
    description: string,
    permissions: Record<string, PermissionAction[]>,
    active: boolean
  ) => void;
  onCopyRole: (role: RoleDefinition) => void;
  onToggleRole: (role: RoleDefinition) => void;
  onDeleteRole: (role: RoleDefinition) => void;
}

export function RolesListPanel({
  roles,
  onCreateRole,
  onUpdateRole,
  onCopyRole,
  onToggleRole,
  onDeleteRole,
}: RolesListPanelProps) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive">("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<RoleDefinition | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<RoleDefinition | null>(null);
  const [formCode, setFormCode] = useState("");
  const [formName, setFormName] = useState("");
  const [formDesc, setFormDesc] = useState("");
  const [formActive, setFormActive] = useState(true);
  const [formPerms, setFormPerms] = useState<Record<string, PermissionAction[]>>({});

  const buildDefaultPerms = (mode: "view" | "all") => {
    const next: Record<string, PermissionAction[]> = {};
    const allKeys = PERMISSION_ACTIONS.map((a) => a.key);
    HRD_MODULES_FOR_RBAC.forEach((m) => {
      next[m.id] = mode === "all" ? [...allKeys] : ["view"];
    });
    return next;
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return roles.filter((r) => {
      if (statusFilter === "active" && !r.active) return false;
      if (statusFilter === "inactive" && r.active) return false;
      if (!q) return true;
      return (
        r.code.toLowerCase().includes(q) ||
        r.name.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q)
      );
    });
  }, [roles, search, statusFilter]);

  const openCreate = () => {
    setEditing(null);
    setFormCode(`ROLE-CUSTOM-${roles.length + 1}`);
    setFormName("");
    setFormDesc("");
    setFormActive(true);
    setFormPerms(buildDefaultPerms("view"));
    setModalOpen(true);
  };

  const openEdit = (role: RoleDefinition) => {
    setEditing(role);
    setFormCode(role.code);
    setFormName(role.name);
    setFormDesc(role.description);
    setFormActive(role.active);
    const cloned: Record<string, PermissionAction[]> = {};
    HRD_MODULES_FOR_RBAC.forEach((m) => {
      cloned[m.id] = [...(role.permissions[m.id] ?? [])];
    });
    setFormPerms(cloned);
    setModalOpen(true);
  };

  const toggleFormPerm = (moduleId: string, action: PermissionAction) => {
    if (editing?.isProtectedAdmin && moduleId === "m10") return;
    setFormPerms((prev) => {
      const current = prev[moduleId] ?? [];
      const exists = current.includes(action);
      return {
        ...prev,
        [moduleId]: exists ? current.filter((a) => a !== action) : [...current, action],
      };
    });
  };

  const handleSave = () => {
    if (!formName.trim()) return;
    if (editing) {
      onUpdateRole(editing.id, formName.trim(), formDesc.trim(), formPerms, formActive);
    } else {
      onCreateRole(
        formName.trim(),
        formCode.trim() || `ROLE-${roles.length + 1}`,
        formDesc.trim() || "บทบาทที่กำหนดสิทธิ์เฉพาะทางในระบบ HRD",
        formPerms,
        formActive
      );
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-4">
      {/* Security Guardrails Notice */}
      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-blue-100 bg-blue-50/60 px-4 py-2.5 text-xs text-[#1E40AF]">
        <ShieldCheck className="h-4 w-4 shrink-0 text-[#2563EB]" />
        <span>
          <strong>กฎความปลอดภัย (Security Rules):</strong> บทบาทระบบหลัก (`Admin`, `Manager`, `Employee`) ไม่สามารถลบได้ และบทบาท `Admin` ไม่สามารถปิดใช้งานเพื่อป้องกันการล็อกระบบ
        </span>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-wrap items-center gap-2.5">
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="ค้นหาชื่อบทบาท, รหัส หรือคำอธิบาย..."
            className="w-full sm:w-72"
          />
          <Select
            value={statusFilter}
            onChange={(v) => setStatusFilter(v as "all" | "active" | "inactive")}
            options={[
              { value: "all", label: "สถานะ: ทั้งหมด" },
              { value: "active", label: "เปิดใช้งาน" },
              { value: "inactive", label: "ปิดใช้งาน" },
            ]}
            className="w-full sm:w-44"
          />
        </div>
        <Button variant="primary" leftIcon={<Plus className="h-4 w-4" />} onClick={openCreate}>
          สร้างบทบาทใหม่
        </Button>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<FolderOpen className="h-6 w-6" />}
          title="ไม่พบบทบาทผู้ใช้งาน"
          description="ลองปรับคำค้นหาหรือสร้างบทบาทใหม่"
        />
      ) : (
        <>
          <div className="space-y-3 md:hidden">
            {filtered.map((role) => {
              const totalPerms = Object.values(role.permissions).reduce(
                (acc, list) => acc + list.length,
                0
              );
              return (
                <div
                  key={role.id}
                  className="space-y-2.5 rounded-xl border border-[#EEF2F6] bg-white p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-md bg-[#F3F0FF] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#7C6CF6]">
                      {role.code}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <Badge variant={role.isSystem ? "primary" : "neutral"}>
                        {role.isSystem ? "ระบบ" : "Custom"}
                      </Badge>
                      <Badge variant={role.active ? "success" : "neutral"} dot>
                        {role.active ? "เปิดใช้งาน" : "ปิดใช้งาน"}
                      </Badge>
                    </div>
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-[#1E293B]">{role.name}</div>
                    <p className="mt-0.5 text-xs text-[#64748B]">{role.description}</p>
                  </div>
                  <div className="flex items-center justify-between border-t border-[#F1F5F9] pt-2.5 text-xs text-[#64748B]">
                    <span>
                      {totalPerms}/60 สิทธิ์ • {role.usersCount} คน
                    </span>
                    <div className="flex items-center gap-1.5">
                      <Button size="sm" variant="outline" onClick={() => openEdit(role)}>
                        แก้ไข
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => onCopyRole(role)}>
                        คัดลอก
                      </Button>
                      {!role.isSystem && (
                        <Button
                          size="sm"
                          variant="danger"
                          onClick={() => setDeleteTarget(role)}
                        >
                          ลบ
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <TableContainer className="hidden md:block">
            <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[26%]">รหัส / ชื่อบทบาท (Role)</TableHead>
                <TableHead className="w-[30%]">คำอธิบายสิทธิ์</TableHead>
                <TableHead className="w-[10%] text-center">ประเภท</TableHead>
                <TableHead className="w-[10%] text-center">ผู้ใช้งาน</TableHead>
                <TableHead className="w-[10%] text-center">สถานะ</TableHead>
                <TableHead className="w-[14%] text-center">จัดการ</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((role) => {
                const totalPerms = Object.values(role.permissions).reduce(
                  (acc, list) => acc + list.length,
                  0
                );
                return (
                  <TableRow key={role.id}>
                    <TableCell>
                      <div className="flex items-center gap-1.5">
                        <span className="inline-block rounded-md bg-[#F3F0FF] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#7C6CF6]">
                          {role.code}
                        </span>
                        {role.isProtectedAdmin && (
                          <Tooltip content="บทบาท Admin หลักของระบบ — ป้องกันการปิดใช้งานและลบ">
                            <Lock className="h-3.5 w-3.5 text-[#64748B]" />
                          </Tooltip>
                        )}
                      </div>
                      <div className="mt-1 font-semibold text-[#1E293B]">{role.name}</div>
                      <div className="text-xs text-[#94A3B8]">
                        เปิดใช้งาน {totalPerms} สิทธิ์จาก 60 สิทธิ์ทั้งหมด
                      </div>
                    </TableCell>
                    <TableCell className="text-xs leading-relaxed text-[#475569]">
                      {role.description}
                    </TableCell>
                    <TableCell className="text-center">
                      <Tooltip
                        content={
                          role.isSystem
                            ? "บทบาทมาตรฐานของระบบ (ไม่สามารถลบได้)"
                            : "บทบาทที่สร้างขึ้นเอง (แก้ไข/คัดลอก/ลบได้)"
                        }
                      >
                        <Badge variant={role.isSystem ? "primary" : "neutral"}>
                          {role.isSystem ? "System" : "Custom"}
                        </Badge>
                      </Tooltip>
                    </TableCell>
                    <TableCell className="text-center font-semibold text-[#1E293B]">
                      {role.usersCount} คน
                    </TableCell>
                    <TableCell className="text-center">
                      <Badge variant={role.active ? "success" : "neutral"} dot>
                        {role.active ? "ใช้งาน" : "ปิดใช้งาน"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center justify-center gap-1.5">
                        <Tooltip content="แก้ไขชื่อและคำอธิบายบทบาท">
                          <button
                            type="button"
                            onClick={() => openEdit(role)}
                            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#E2E8F0] bg-white text-[#475569] hover:border-[#2563EB] hover:text-[#2563EB]"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                        </Tooltip>
                        <Tooltip content="คัดลอกบทบาทนี้พร้อมตารางสิทธิ์ทั้งหมดเป็นบทบาทใหม่">
                          <button
                            type="button"
                            onClick={() => onCopyRole(role)}
                            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#E2E8F0] bg-white text-[#475569] hover:border-[#2563EB] hover:text-[#2563EB]"
                          >
                            <Copy className="h-3.5 w-3.5" />
                          </button>
                        </Tooltip>
                        <Tooltip
                          content={
                            role.isProtectedAdmin
                              ? "ไม่สามารถปิดใช้งานบทบาท Admin หลักได้"
                              : role.active
                                ? "ปิดใช้งานบทบาทนี้ชั่วคราว"
                                : "เปิดใช้งานบทบาทนี้"
                          }
                        >
                          <button
                            type="button"
                            disabled={role.isProtectedAdmin}
                            onClick={() => onToggleRole(role)}
                            className={`flex h-8 w-8 items-center justify-center rounded-lg border ${
                              role.isProtectedAdmin
                                ? "cursor-not-allowed border-[#EEF2F6] bg-[#F8FAFC] text-[#CBD5E1]"
                                : "cursor-pointer border-[#E2E8F0] bg-white text-[#475569] hover:border-amber-500 hover:text-amber-600"
                            }`}
                          >
                            <Power className="h-3.5 w-3.5" />
                          </button>
                        </Tooltip>
                        <Tooltip
                          content={
                            role.isSystem
                              ? "ไม่สามารถลบบทบาทมาตรฐานของระบบได้"
                              : "ลบบทบาทนี้"
                          }
                        >
                          <button
                            type="button"
                            disabled={role.isSystem}
                            onClick={() => setDeleteTarget(role)}
                            className={`flex h-8 w-8 items-center justify-center rounded-lg border ${
                              role.isSystem
                                ? "cursor-not-allowed border-[#EEF2F6] bg-[#F8FAFC] text-[#CBD5E1]"
                                : "cursor-pointer border-[#E2E8F0] bg-white text-[#475569] hover:border-rose-500 hover:text-rose-600"
                            }`}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </Tooltip>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
        </>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "แก้ไขข้อมูลบทบาท (Role)" : "สร้างบทบาทใหม่ (Dynamic Role)"}
        size="lg"
        footer={
          <>
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              ยกเลิก
            </Button>
            <Button
              variant="primary"
              leftIcon={<CheckCircle2 className="h-4 w-4" />}
              onClick={handleSave}
              disabled={!formName.trim()}
            >
              บันทึกบทบาท
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <Input
              label="รหัสบทบาท (Role Code)"
              required={!editing}
              value={formCode}
              onChange={(e) => setFormCode(e.target.value)}
              disabled={Boolean(editing)}
            />
            <Input
              label="ชื่อบทบาท (Role Name)"
              required
              placeholder="เช่น Training Coordinator"
              value={formName}
              onChange={(e) => setFormName(e.target.value)}
            />
          </div>

          <Input
            label="คำอธิบายขอบเขตสิทธิ์"
            placeholder="ระบุหน้าที่ความรับผิดชอบของบทบาทนี้"
            value={formDesc}
            onChange={(e) => setFormDesc(e.target.value)}
          />

          <div className="flex items-center justify-between rounded-xl border border-[#EEF2F6] bg-[#F8FAFC] px-4 py-2.5">
            <div>
              <p className="text-xs font-semibold text-[#1E293B]">สถานะการเปิดใช้งานบทบาท</p>
              <p className="text-[11px] text-[#64748B]">
                {editing?.isProtectedAdmin
                  ? "บทบาท Admin หลักถูกป้องกันไม่ให้ปิดใช้งาน"
                  : "กำหนดให้ผู้ใช้งานสามารถเลือกใช้บทบาทนี้ได้"}
              </p>
            </div>
            {editing?.isProtectedAdmin ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                <Lock className="h-3 w-3" />
                เปิดใช้งาน (ถาวร)
              </span>
            ) : (
              <button
                type="button"
                role="switch"
                aria-checked={formActive}
                onClick={() => setFormActive((prev) => !prev)}
                className="inline-flex items-center gap-2 cursor-pointer"
              >
                <span
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    formActive ? "bg-emerald-600" : "bg-slate-300"
                  }`}
                >
                  <span
                    className={`inline-block h-4.5 w-4.5 rounded-full bg-white shadow-xs transition-transform ${
                      formActive ? "translate-x-5.5" : "translate-x-1"
                    }`}
                  />
                </span>
                <span className={`text-xs font-semibold ${formActive ? "text-emerald-700" : "text-slate-500"}`}>
                  {formActive ? "เปิดใช้งาน" : "ปิดใช้งาน"}
                </span>
              </button>
            )}
          </div>

          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-semibold text-[#1E293B]">
                กำหนดสิทธิ์รายโมดูล ({Object.values(formPerms).reduce((s, a) => s + a.length, 0)} / 60 สิทธิ์)
              </p>
              <div className="flex items-center gap-1.5">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    if (editing?.isProtectedAdmin) return;
                    setFormPerms(buildDefaultPerms("view"));
                  }}
                  disabled={Boolean(editing?.isProtectedAdmin)}
                >
                  สิทธิ์ดูอย่างเดียว
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => setFormPerms(buildDefaultPerms("all"))}
                >
                  เปิดทุกสิทธิ์
                </Button>
              </div>
            </div>

            <div className="overflow-hidden rounded-xl border border-[#E2E8F0]">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#F8FAFC] text-[11px] font-semibold text-[#64748B]">
                  <tr>
                    <th className="px-3 py-1.5">โมดูล</th>
                    {PERMISSION_ACTIONS.map((a) => (
                      <th key={a.key} className="px-2 py-1.5 text-center">
                        {a.label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F5F9]">
                  {HRD_MODULES_FOR_RBAC.map((mod) => {
                    const locked = Boolean(editing?.isProtectedAdmin && mod.id === "m10");
                    const modPerms = formPerms[mod.id] ?? [];
                    return (
                      <tr key={mod.id} className="hover:bg-[#F8FAFC]/60">
                        <td className="px-3 py-1.5 font-medium text-[#1E293B]">
                          {mod.name}
                          {locked && <Lock className="ml-1 inline h-3 w-3 text-[#2563EB]" />}
                        </td>
                        {PERMISSION_ACTIONS.map((act) => {
                          const checked = modPerms.includes(act.key);
                          return (
                            <td key={act.key} className="px-2 py-1.5 text-center">
                              <button
                                type="button"
                                disabled={locked}
                                onClick={() => toggleFormPerm(mod.id, act.key)}
                                className={`inline-flex h-5 w-5 items-center justify-center rounded border transition-colors ${
                                  locked
                                    ? "cursor-not-allowed border-[#CBD5E1] bg-[#E2E8F0] text-[#64748B]"
                                    : checked
                                      ? "cursor-pointer border-[#2563EB] bg-[#2563EB] text-white"
                                      : "cursor-pointer border-[#CBD5E1] bg-white hover:border-[#2563EB]"
                                }`}
                              >
                                {checked && <Check className="h-3 w-3" />}
                              </button>
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </Modal>

      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="ยืนยันการลบบทบาทผู้ใช้งาน"
        description={
          deleteTarget
            ? `ต้องการลบบทบาท "${deleteTarget.name}" (${deleteTarget.code}) ออกจากระบบใช่หรือไม่?`
            : undefined
        }
        footer={
          <>
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>
              ยกเลิก
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                if (deleteTarget) onDeleteRole(deleteTarget);
                setDeleteTarget(null);
              }}
            >
              ยืนยันการลบ
            </Button>
          </>
        }
      >
        <p className="text-sm text-[#475569]">
          หากลบบทบาทนี้แล้ว ผู้ใช้งานที่เคยผูกสิทธิ์ไว้จะไม่สามารถใช้สิทธิ์จากบทบาทนี้ได้อีก
        </p>
      </Modal>
    </div>
  );
}
