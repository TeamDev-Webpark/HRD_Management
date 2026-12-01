"use client";

import { useMemo, useState } from "react";
import {
  Building2,
  CheckCircle2,
  Eye,
  FolderOpen,
  GitBranch,
  Layers,
  Pencil,
  Plus,
  Trash2,
  Users,
  X,
} from "lucide-react";
import {
  Badge,
  Button,
  EmptyState,
  Input,
  Modal,
  Pagination,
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
import type { CareerPathItem, JobFamilyItem } from "@/data/mock/careerPathData";
import { HRM_DEPARTMENTS_REF, HRM_POSITIONS_REF } from "@/data/mock/hrmReference";
import { INITIAL_COMPETENCY_DICTIONARY } from "@/data/mock/competencyFramework";

interface JobFamilyPanelProps {
  items: JobFamilyItem[];
  careerPaths?: CareerPathItem[];
  onChange: (items: JobFamilyItem[]) => void;
  onNotify: (message: string) => void;
}

const PAGE_SIZE = 6;

export function JobFamilyPanel({
  items,
  careerPaths = [],
  onChange,
  onNotify,
}: JobFamilyPanelProps) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive">("all");
  const [page, setPage] = useState(1);

  // Create / Edit Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<JobFamilyItem | null>(null);

  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [nameEn, setNameEn] = useState("");
  const [selectedDepts, setSelectedDepts] = useState<string[]>([]);
  const [familyHead, setFamilyHead] = useState("");
  const [gradeRange, setGradeRange] = useState("JG-04 – JG-08");
  const [keyRoles, setKeyRoles] = useState<string[]>([]);
  const [newRoleInput, setNewRoleInput] = useState("");
  const [coreCompetencies, setCoreCompetencies] = useState<string[]>([]);
  const [description, setDescription] = useState("");
  const [active, setActive] = useState(true);

  // View Detail Modal
  const [viewTarget, setViewTarget] = useState<JobFamilyItem | null>(null);

  // Delete Confirm Modal
  const [deleteTarget, setDeleteTarget] = useState<JobFamilyItem | null>(null);

  // Filter rows
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (statusFilter === "active" && !item.active) return false;
      if (statusFilter === "inactive" && item.active) return false;
      if (!q) return true;
      return (
        item.code.toLowerCase().includes(q) ||
        item.name.toLowerCase().includes(q) ||
        item.nameEn.toLowerCase().includes(q) ||
        item.departmentScope.toLowerCase().includes(q) ||
        (item.familyHead ?? "").toLowerCase().includes(q)
      );
    });
  }, [items, search, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paged = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  // Real-time HRM stats calculated from selected departments & roles
  const hrmDerivedStats = useMemo(() => {
    const depts = HRM_DEPARTMENTS_REF.filter((d) => selectedDepts.includes(d.name));
    const headcountSum = depts.reduce((acc, d) => acc + d.headcount, 0);
    const hrmPositions = HRM_POSITIONS_REF.filter((p) => selectedDepts.includes(p.department));
    return {
      depts,
      headcountSum,
      hrmPositions,
    };
  }, [selectedDepts]);

  const openCreate = () => {
    const defaultDept = HRM_DEPARTMENTS_REF[0];
    setEditing(null);
    setCode(`JF-${String(items.length + 1).padStart(2, "0")}`);
    setName("");
    setNameEn("");
    setSelectedDepts(defaultDept ? [defaultDept.name] : []);
    setFamilyHead(defaultDept ? defaultDept.headName : "");
    setGradeRange("JG-04 – JG-08");
    const defaultRoles = defaultDept
      ? HRM_POSITIONS_REF.filter((p) => p.department === defaultDept.name).map((p) => p.title)
      : [];
    setKeyRoles(defaultRoles);
    setNewRoleInput("");
    setCoreCompetencies([]);
    setDescription("");
    setActive(true);
    setModalOpen(true);
  };

  const openEdit = (item: JobFamilyItem) => {
    setEditing(item);
    setCode(item.code);
    setName(item.name);
    setNameEn(item.nameEn);
    const matchedDepts =
      item.departmentNames && item.departmentNames.length > 0
        ? item.departmentNames
        : HRM_DEPARTMENTS_REF.filter((d) => item.departmentScope.includes(d.name)).map((d) => d.name);
    setSelectedDepts(matchedDepts);
    setFamilyHead(item.familyHead ?? "");
    setGradeRange(item.gradeRange ?? "JG-04 – JG-08");
    setKeyRoles(item.keyRoles ?? []);
    setNewRoleInput("");
    setCoreCompetencies(item.coreCompetencies ?? []);
    setDescription(item.description);
    setActive(item.active);
    setModalOpen(true);
  };

  const handleToggleDepartment = (deptName: string) => {
    setSelectedDepts((prev) => {
      const exists = prev.includes(deptName);
      const next = exists ? prev.filter((d) => d !== deptName) : [...prev, deptName];

      // Auto-fill family head and key roles on create when toggling
      if (!exists) {
        const deptObj = HRM_DEPARTMENTS_REF.find((d) => d.name === deptName);
        if (deptObj && !familyHead.trim()) {
          setFamilyHead(deptObj.headName);
        }
        const deptRoles = HRM_POSITIONS_REF.filter((p) => p.department === deptName).map(
          (p) => p.title
        );
        if (deptRoles.length > 0) {
          setKeyRoles((prevRoles) => Array.from(new Set([...prevRoles, ...deptRoles])));
        }
      }
      return next;
    });
  };

  const handleAddRole = () => {
    const trimmed = newRoleInput.trim();
    if (!trimmed) return;
    if (!keyRoles.includes(trimmed)) {
      setKeyRoles((prev) => [...prev, trimmed]);
    }
    setNewRoleInput("");
  };

  const handleToggleCompetency = (compCode: string) => {
    setCoreCompetencies((prev) =>
      prev.includes(compCode) ? prev.filter((c) => c !== compCode) : [...prev, compCode]
    );
  };

  const handleSave = () => {
    if (!name.trim() || selectedDepts.length === 0) return;

    const deptScopeLabel = selectedDepts.join(", ");
    const realEmpCount =
      hrmDerivedStats.headcountSum > 0
        ? hrmDerivedStats.headcountSum
        : editing?.employeesCount ?? 0;
    const realPosCount =
      keyRoles.length > 0
        ? keyRoles.length
        : hrmDerivedStats.hrmPositions.length > 0
          ? hrmDerivedStats.hrmPositions.length
          : editing?.positionsCount ?? 0;

    if (editing) {
      onChange(
        items.map((row) =>
          row.id === editing.id
            ? {
                ...row,
                code: code.trim() || row.code,
                name: name.trim(),
                nameEn: nameEn.trim() || row.nameEn,
                departmentScope: deptScopeLabel,
                departmentNames: selectedDepts,
                familyHead: familyHead.trim() || undefined,
                gradeRange: gradeRange.trim() || undefined,
                keyRoles,
                coreCompetencies,
                positionsCount: Math.max(realPosCount, row.positionsCount > 0 && keyRoles.length === 0 ? row.positionsCount : realPosCount),
                employeesCount: hrmDerivedStats.headcountSum > 0 ? hrmDerivedStats.headcountSum : row.employeesCount,
                description: description.trim() || row.description,
                active,
              }
            : row
        )
      );
      onNotify(`อัปเดตกลุ่มสายงาน "${name.trim()}" เรียบร้อยแล้ว`);
    } else {
      const created: JobFamilyItem = {
        id: `JF-${Date.now()}`,
        code: code.trim() || `JF-0${items.length + 1}`,
        name: name.trim(),
        nameEn: nameEn.trim() || name.trim(),
        departmentScope: deptScopeLabel,
        departmentNames: selectedDepts,
        familyHead: familyHead.trim() || undefined,
        gradeRange: gradeRange.trim() || "JG-04 – JG-08",
        keyRoles,
        coreCompetencies,
        positionsCount: realPosCount,
        employeesCount: realEmpCount,
        description: description.trim() || `กลุ่มสายงานด้าน ${name.trim()}`,
        active,
      };
      onChange([created, ...items]);
      onNotify(
        `เพิ่มกลุ่มสายงาน "${created.name}" (${created.positionsCount} ตำแหน่ง, ${created.employeesCount} คน) เรียบร้อยแล้ว`
      );
    }
    setModalOpen(false);
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    onChange(items.filter((row) => row.id !== deleteTarget.id));
    onNotify(`ลบกลุ่มสายงาน "${deleteTarget.name}" เรียบร้อยแล้ว`);
    setDeleteTarget(null);
  };

  // Career paths linked to currently viewed job family
  const viewLinkedPaths = useMemo(() => {
    if (!viewTarget) return [];
    return careerPaths.filter((p) => p.jobFamilyName === viewTarget.name);
  }, [viewTarget, careerPaths]);

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-wrap items-center gap-2.5">
          <SearchBar
            value={search}
            onChange={(v) => {
              setSearch(v);
              setPage(1);
            }}
            placeholder="ค้นหารหัส, ชื่อกลุ่มสายงาน, แผนก หรือผู้ดูแลสายงาน..."
            className="w-full sm:w-80"
          />
          <Select
            aria-label="กรองตามสถานะกลุ่มสายงาน"
            value={statusFilter}
            onChange={(v) => {
              setStatusFilter(v as "all" | "active" | "inactive");
              setPage(1);
            }}
            options={[
              { value: "all", label: "สถานะ: ทั้งหมด" },
              { value: "active", label: "ใช้งานอยู่ (Active)" },
              { value: "inactive", label: "ปิดใช้งาน (Inactive)" },
            ]}
            className="w-44"
          />
        </div>
        <Button variant="primary" leftIcon={<Plus className="h-4 w-4" />} onClick={openCreate}>
          เพิ่มกลุ่มสายงาน
        </Button>
      </div>

      {/* Table */}
      {paged.length === 0 ? (
        <EmptyState
          icon={<FolderOpen className="h-6 w-6" />}
          title="ไม่พบกลุ่มสายงาน"
          description="ลองปรับคำค้นหาหรือเพิ่มกลุ่มสายงานใหม่"
        />
      ) : (
        <TableContainer>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[24%]">รหัส / กลุ่มสายงาน</TableHead>
                <TableHead className="w-[33%]">ขอบเขตแผนก / ผู้ดูแล & สมรรถนะ</TableHead>
                <TableHead className="w-[11%] text-center">ตำแหน่ง</TableHead>
                <TableHead className="w-[11%] text-center">พนักงาน</TableHead>
                <TableHead className="w-[9%] text-center">สถานะ</TableHead>
                <TableHead className="w-[12%] text-center">จัดการ</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paged.map((item) => (
                <TableRow key={item.id}>
                  <TableCell>
                    <div className="flex items-center gap-1.5">
                      <span className="inline-block rounded-md bg-[#F1F5F9] px-1.5 py-0.5 font-mono text-[11px] font-semibold text-[#475569]">
                        {item.code}
                      </span>
                      {item.gradeRange && (
                        <span className="rounded bg-[#EFF6FF] px-1.5 py-0.5 text-[10px] font-medium text-[#2563EB]">
                          {item.gradeRange}
                        </span>
                      )}
                    </div>
                    <div className="mt-1 font-semibold text-[#1E293B]">{item.name}</div>
                    <div className="text-xs text-[#64748B]">{item.nameEn}</div>
                  </TableCell>

                  <TableCell>
                    <div className="text-xs font-medium text-[#334155]">{item.departmentScope}</div>
                    {item.familyHead && (
                      <div className="mt-0.5 text-[11px] text-[#64748B]">
                        ผู้ดูแลสายงาน: {item.familyHead}
                      </div>
                    )}
                    {item.coreCompetencies && item.coreCompetencies.length > 0 && (
                      <div className="mt-1.5 flex flex-wrap gap-1">
                        {item.coreCompetencies.map((compCode) => (
                          <span
                            key={compCode}
                            className="inline-block rounded border border-[#E2E8F0] bg-[#F8FAFC] px-1.5 py-0.5 font-mono text-[10px] font-medium text-[#475569]"
                          >
                            {compCode}
                          </span>
                        ))}
                      </div>
                    )}
                  </TableCell>

                  <TableCell className="text-center">
                    <Badge variant="primary">{item.positionsCount} ตำแหน่ง</Badge>
                  </TableCell>

                  <TableCell className="text-center font-semibold text-[#1E293B]">
                    {item.employeesCount} คน
                  </TableCell>

                  <TableCell className="text-center">
                    <Badge variant={item.active ? "success" : "neutral"} dot>
                      {item.active ? "ใช้งาน" : "ปิดใช้งาน"}
                    </Badge>
                  </TableCell>

                  <TableCell>
                    <div className="flex items-center justify-center gap-1">
                      <Tooltip content="ดูโครงสร้างตำแหน่ง สมรรถนะ และ Career Path">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setViewTarget(item)}
                          className="h-8 w-8 p-0"
                        >
                          <Eye className="h-3.5 w-3.5 text-[#64748B]" />
                        </Button>
                      </Tooltip>
                      <Tooltip content="แก้ไขข้อมูลกลุ่มสายงาน">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => openEdit(item)}
                          className="h-8 w-8 p-0"
                        >
                          <Pencil className="h-3.5 w-3.5 text-[#64748B]" />
                        </Button>
                      </Tooltip>
                      <Tooltip content="ลบกลุ่มสายงาน">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setDeleteTarget(item)}
                          className="h-8 w-8 p-0 text-rose-500 hover:bg-rose-50 hover:text-rose-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </Tooltip>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {totalPages > 1 && (
        <Pagination
          currentPage={safePage}
          onPageChange={setPage}
          totalItems={filtered.length}
          pageSize={PAGE_SIZE}
        />
      )}

      {/* ---------------------------------------------------------------- */}
      {/* Create / Edit Job Family Modal (HRM & Competency Integrated)     */}
      {/* ---------------------------------------------------------------- */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `แก้ไขกลุ่มสายงาน — ${editing.code}` : "เพิ่มกลุ่มสายงานใหม่ (Job Family)"}
        description="เชื่อมโยงแผนกจากระบบ HRM ตำแหน่งงานหลัก และสมรรถนะประจำสายงาน"
        size="lg"
        footer={
          <div className="flex w-full items-center justify-between">
            <div className="text-xs text-[#64748B]">
              อ้างอิง HRM: <strong>{selectedDepts.length} แผนก</strong> •{" "}
              <strong>{hrmDerivedStats.headcountSum} คน</strong> •{" "}
              <strong>{keyRoles.length} ตำแหน่งหลัก</strong>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" onClick={() => setModalOpen(false)}>
                ยกเลิก
              </Button>
              <Button
                variant="primary"
                leftIcon={<CheckCircle2 className="h-4 w-4" />}
                onClick={handleSave}
                disabled={!name.trim() || selectedDepts.length === 0}
              >
                บันทึกข้อมูล
              </Button>
            </div>
          </div>
        }
      >
        <div className="space-y-4 text-xs">
          {/* Code & English Name */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Input
              label="รหัสกลุ่มสายงาน"
              required
              value={code}
              onChange={(e) => setCode(e.target.value)}
            />
            <div className="sm:col-span-2">
              <Input
                label="ชื่อกลุ่มสายงาน (ภาษาไทย)"
                required
                placeholder="เช่น การเงิน บัญชี และวิเคราะห์ธุรกิจ"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Input
              label="ชื่อภาษาอังกฤษ"
              placeholder="เช่น Finance & Accounting"
              value={nameEn}
              onChange={(e) => setNameEn(e.target.value)}
            />
            <Input
              label="ผู้ดูแลสายงาน (Job Family Owner)"
              placeholder="เช่น ชื่อ VP หรือ Head of Department"
              value={familyHead}
              onChange={(e) => setFamilyHead(e.target.value)}
            />
            <Input
              label="ช่วงระดับงาน (Job Grade Range)"
              placeholder="เช่น JG-04 – JG-09"
              value={gradeRange}
              onChange={(e) => setGradeRange(e.target.value)}
            />
          </div>

          {/* Link HRM Departments */}
          <div className="space-y-2 rounded-xl border border-[#E2E8F0] p-3.5">
            <div className="flex items-center justify-between">
              <label className="font-semibold text-[#1E293B]">
                เลือกแผนกในสังกัดจากฐานข้อมูล HRM <span className="text-[#DC2626]">*</span>
              </label>
              <span className="text-[11px] text-[#64748B]">
                ระบบคำนวณจำนวนพนักงานจากแผนกให้อัตโนมัติ
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {HRM_DEPARTMENTS_REF.map((dept) => {
                const isSelected = selectedDepts.includes(dept.name);
                return (
                  <button
                    key={dept.id}
                    type="button"
                    onClick={() => handleToggleDepartment(dept.name)}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-medium transition-colors ${
                      isSelected
                        ? "border-[#2563EB] bg-[#EFF6FF] text-[#1D4ED8]"
                        : "border-[#E2E8F0] bg-white text-[#475569] hover:bg-[#F8FAFC]"
                    }`}
                  >
                    <Building2 className="h-3 w-3" />
                    <span>{dept.name}</span>
                    <span className="opacity-70">({dept.headcount} คน)</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Key Roles in Job Family */}
          <div className="space-y-2 rounded-xl border border-[#E2E8F0] p-3.5">
            <label className="block font-semibold text-[#1E293B]">
              ตำแหน่งงานหลักในกลุ่มสายงาน (Key Roles — {keyRoles.length} ตำแหน่ง)
            </label>
            <div className="flex gap-2">
              <Input
                placeholder="พิมพ์เพิ่มชื่อตำแหน่งในสายงาน เช่น Data Engineer, Senior Analyst..."
                value={newRoleInput}
                onChange={(e) => setNewRoleInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddRole();
                  }
                }}
              />
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={handleAddRole}
                disabled={!newRoleInput.trim()}
                className="shrink-0"
              >
                เพิ่มตำแหน่ง
              </Button>
            </div>
            {keyRoles.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {keyRoles.map((role) => (
                  <span
                    key={role}
                    className="inline-flex items-center gap-1 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-2 py-1 text-[11px] font-medium text-[#334155]"
                  >
                    <span>{role}</span>
                    <button
                      type="button"
                      onClick={() => setKeyRoles((prev) => prev.filter((r) => r !== role))}
                      className="text-[#94A3B8] hover:text-rose-600"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Link Functional / Core Competencies */}
          <div className="space-y-2 rounded-xl border border-[#E2E8F0] p-3.5">
            <label className="block font-semibold text-[#1E293B]">
              สมรรถนะหลักประจำกลุ่มสายงาน (Mapped Competencies)
            </label>
            <div className="flex flex-wrap gap-1.5">
              {INITIAL_COMPETENCY_DICTIONARY.map((comp) => {
                const isSelected = coreCompetencies.includes(comp.code);
                return (
                  <button
                    key={comp.id}
                    type="button"
                    onClick={() => handleToggleCompetency(comp.code)}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                      isSelected
                        ? "border-[#2563EB] bg-[#EFF6FF] text-[#1D4ED8]"
                        : "border-[#E2E8F0] bg-white text-[#475569] hover:bg-[#F8FAFC]"
                    }`}
                  >
                    <span className="font-mono">{comp.code}</span>
                    <span>{comp.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <label className="block font-semibold text-[#334155]">
              คำอธิบายบทบาทและความรับผิดชอบของสายงาน
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="อธิบายขอบเขตงานหลัก เป้าหมาย และความสำคัญของกลุ่มสายงานต่อองค์กร..."
              className="w-full rounded-xl border border-[#E2E8F0] p-3 text-xs text-[#1E293B] focus:border-[#2563EB] focus:outline-hidden"
            />
          </div>

          {/* Active Toggle */}
          <label className="flex items-center gap-2 cursor-pointer font-medium text-[#334155]">
            <input
              type="checkbox"
              checked={active}
              onChange={(e) => setActive(e.target.checked)}
              className="rounded border-[#CBD5E1] text-[#2563EB] focus:ring-0"
            />
            <span>เปิดใช้งานกลุ่มสายงานนี้ในโครงสร้าง Career Path และคลังสมรรถนะ</span>
          </label>
        </div>
      </Modal>

      {/* ---------------------------------------------------------------- */}
      {/* View Job Family Structure Modal                                  */}
      {/* ---------------------------------------------------------------- */}
      <Modal
        open={Boolean(viewTarget)}
        onClose={() => setViewTarget(null)}
        title={viewTarget ? `${viewTarget.code} — ${viewTarget.name}` : "โครงสร้างกลุ่มสายงาน"}
        description={viewTarget?.nameEn}
        size="lg"
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setViewTarget(null)}>
              ปิดหน้าต่าง
            </Button>
            {viewTarget && (
              <Button
                variant="primary"
                leftIcon={<Pencil className="h-3.5 w-3.5" />}
                onClick={() => {
                  const target = viewTarget;
                  setViewTarget(null);
                  openEdit(target);
                }}
              >
                แก้ไขข้อมูลสายงาน
              </Button>
            )}
          </div>
        }
      >
        {viewTarget && (
          <div className="space-y-4 text-xs">
            {/* KPI Summary Strip */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 rounded-xl border border-[#EEF2F6] bg-[#F8FAFC] p-3.5">
              <div>
                <span className="text-[#64748B]">สถานะ</span>
                <div className="mt-1">
                  <Badge variant={viewTarget.active ? "success" : "neutral"} dot>
                    {viewTarget.active ? "ใช้งาน" : "ปิดใช้งาน"}
                  </Badge>
                </div>
              </div>
              <div>
                <span className="text-[#64748B]">ช่วงระดับงาน</span>
                <div className="mt-1 font-bold text-[#1E293B]">
                  {viewTarget.gradeRange || "ไม่ได้ระบุ"}
                </div>
              </div>
              <div>
                <span className="text-[#64748B]">ตำแหน่งในสาย</span>
                <div className="mt-1 flex items-center gap-1 font-bold text-[#1E293B]">
                  <Layers className="h-3.5 w-3.5 text-[#2563EB]" />
                  <span>{viewTarget.positionsCount} ตำแหน่ง</span>
                </div>
              </div>
              <div>
                <span className="text-[#64748B]">พนักงานทั้งหมด</span>
                <div className="mt-1 flex items-center gap-1 font-bold text-[#1E293B]">
                  <Users className="h-3.5 w-3.5 text-[#2563EB]" />
                  <span>{viewTarget.employeesCount} คน</span>
                </div>
              </div>
            </div>

            {/* Scope & Description */}
            <div className="rounded-xl border border-[#E2E8F0] p-4 space-y-2.5">
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <div>
                  <span className="text-[#64748B] block">ขอบเขตหน่วยงาน / แผนก:</span>
                  <div className="mt-0.5 font-semibold text-[#1E293B]">
                    {viewTarget.departmentScope}
                  </div>
                </div>
                <div>
                  <span className="text-[#64748B] block">ผู้ดูแลสายงาน (Job Family Owner):</span>
                  <div className="mt-0.5 font-semibold text-[#1E293B]">
                    {viewTarget.familyHead || "ไม่ได้ระบุ"}
                  </div>
                </div>
              </div>
              <div className="pt-2 border-t border-[#EEF2F6]">
                <span className="text-[#64748B] block">คำอธิบายบทบาทสายงาน:</span>
                <p className="mt-0.5 text-[#334155] leading-relaxed">{viewTarget.description}</p>
              </div>
            </div>

            {/* Key Roles & Competencies */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-[#E2E8F0] p-3.5 space-y-2">
                <div className="font-semibold text-[#1E293B]">
                  ตำแหน่งงานหลักในสายงาน ({viewTarget.keyRoles?.length ?? 0})
                </div>
                {viewTarget.keyRoles && viewTarget.keyRoles.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {viewTarget.keyRoles.map((role) => (
                      <span
                        key={role}
                        className="rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-2 py-1 text-[11px] font-medium text-[#334155]"
                      >
                        {role}
                      </span>
                    ))}
                  </div>
                ) : (
                  <div className="text-[#94A3B8]">ยังไม่ได้ระบุตำแหน่งหลัก</div>
                )}
              </div>

              <div className="rounded-xl border border-[#E2E8F0] p-3.5 space-y-2">
                <div className="font-semibold text-[#1E293B]">
                  สมรรถนะประจำสายงาน ({viewTarget.coreCompetencies?.length ?? 0})
                </div>
                {viewTarget.coreCompetencies && viewTarget.coreCompetencies.length > 0 ? (
                  <div className="space-y-1">
                    {viewTarget.coreCompetencies.map((cCode) => {
                      const def = INITIAL_COMPETENCY_DICTIONARY.find((d) => d.code === cCode);
                      return (
                        <div
                          key={cCode}
                          className="rounded-md bg-[#EFF6FF] px-2 py-1 text-[11px] font-medium text-[#1D4ED8]"
                        >
                          <span className="font-mono font-semibold">{cCode}</span>
                          {def ? ` — ${def.name}` : ""}
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-[#94A3B8]">ยังไม่ได้ผูกสมรรถนะประจำสายงาน</div>
                )}
              </div>
            </div>

            {/* Linked Career Paths */}
            <div className="rounded-xl border border-[#E2E8F0] p-3.5 space-y-2">
              <div className="flex items-center gap-1.5 font-semibold text-[#1E293B]">
                <GitBranch className="h-3.5 w-3.5 text-[#2563EB]" />
                <span>เส้นทางความก้าวหน้า (Career Ladders) ในกลุ่มสายงานนี้ ({viewLinkedPaths.length})</span>
              </div>
              {viewLinkedPaths.length === 0 ? (
                <div className="text-[#94A3B8]">ยังไม่มีเส้นทางสายอาชีพที่ผูกกับกลุ่มสายงานนี้</div>
              ) : (
                <div className="space-y-1.5">
                  {viewLinkedPaths.map((cp) => (
                    <div
                      key={cp.id}
                      className="rounded-lg border border-[#EEF2F6] bg-[#F8FAFC] px-3 py-2 space-y-1"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-[#1E293B]">{cp.trackName}</span>
                        <Badge variant="primary">{cp.trackType}</Badge>
                      </div>
                      <div className="text-[11px] text-[#64748B]">
                        {cp.steps.join(" → ")}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>

      {/* ---------------------------------------------------------------- */}
      {/* Delete Confirmation Modal                                        */}
      {/* ---------------------------------------------------------------- */}
      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="ยืนยันการลบกลุ่มสายงาน"
        size="sm"
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>
              ยกเลิก
            </Button>
            <Button variant="danger" onClick={handleConfirmDelete}>
              ยืนยันการลบ
            </Button>
          </div>
        }
      >
        {deleteTarget && (
          <div className="space-y-2 text-xs text-[#475569]">
            <p>
              คุณต้องการลบกลุ่มสายงาน <strong>{deleteTarget.name}</strong> ({deleteTarget.code}) ใช่หรือไม่?
            </p>
            <p className="text-[#94A3B8]">
              การลบจะทำให้เส้นทางอาชีพ (Career Ladder) ที่เชื่อมโยงขาดการอ้างอิงกลุ่มสายงาน
            </p>
          </div>
        )}
      </Modal>
    </div>
  );
}
