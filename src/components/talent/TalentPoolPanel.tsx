"use client";

import { useMemo, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Eye,
  FolderOpen,
  Pencil,
  Plus,
  ShieldAlert,
  Trash2,
  UserCheck,
} from "lucide-react";
import { HRM_EMPLOYEES_REF } from "@/data/mock/hrmReference";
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
import type {
  NineBoxScore,
  RetentionRisk,
  TalentPoolItem,
  TalentPoolStatus,
  TalentTier,
} from "@/data/mock/talentManagement";

interface TalentPoolPanelProps {
  items: TalentPoolItem[];
  onChange: (items: TalentPoolItem[]) => void;
  onNotify: (message: string) => void;
}

const PAGE_SIZE = 6;

const TIER_META: Record<
  TalentTier,
  { rank: number; variant: "primary" | "success" | "warning" | "neutral"; hint: string }
> = {
  HiPo: {
    rank: 1,
    variant: "primary",
    hint: "ระดับ 1 (สูงสุด) — High Potential ศักยภาพและผลงานโดดเด่น พร้อมพัฒนาสู่ผู้นำระดับสูง",
  },
  "Key Talent": {
    rank: 2,
    variant: "success",
    hint: "ระดับ 2 — บุคลากรสำคัญที่มีทักษะเชี่ยวชาญและสร้างผลกระทบสูงต่อธุรกิจ (รองจาก HiPo)",
  },
  "Emerging Talent": {
    rank: 3,
    variant: "warning",
    hint: "ระดับ 3 — ดาวรุ่งรุ่นใหม่ที่กำลังเติบโต มีแววก้าวขึ้นเป็น Key Talent / HiPo ในอนาคต",
  },
  "Core Performer": {
    rank: 4,
    variant: "neutral",
    hint: "ระดับ 4 (ฐานหลัก) — ผู้ปฏิบัติงานหลักที่รักษามาตรฐานผลงานได้อย่างสม่ำเสมอ",
  },
};

const TIER_ORDER: TalentTier[] = ["HiPo", "Key Talent", "Emerging Talent", "Core Performer"];

const RISK_META: Record<
  RetentionRisk,
  { label: string; variant: "success" | "warning" | "danger"; hint: string }
> = {
  low: {
    label: "ความเสี่ยงต่ำ",
    variant: "success",
    hint: "มีความผูกพันกับองค์กรสูง โอกาสลาออกใน 12 เดือนต่ำ",
  },
  medium: {
    label: "ปานกลาง",
    variant: "warning",
    hint: "ควรติดตามความก้าวหน้าและจัดคุย Career Check-in อย่างสม่ำเสมอ",
  },
  high: {
    label: "เสี่ยงสูง",
    variant: "danger",
    hint: "มีโอกาสถูกดึงตัวหรือลาออกสูง ควรจัดทำ Retention Plan เร่งด่วน",
  },
};

const STATUS_META: Record<
  TalentPoolStatus,
  { label: string; variant: "success" | "primary" | "danger"; hint: string }
> = {
  active: {
    label: "อยู่ใน Pool",
    variant: "success",
    hint: "ได้รับการอนุมัติเข้าทะเบียน Talent Pool และอยู่ระหว่างพัฒนาตามแผน",
  },
  nominated: {
    label: "เสนอชื่อเข้า Pool",
    variant: "primary",
    hint: "หัวหน้างานเสนอชื่อแล้ว รอฝ่าย HRD / คณะกรรมการยืนยันรับเข้า Pool",
  },
  "on-watch": {
    label: "เฝ้าระวังรักษาตัว",
    variant: "danger",
    hint: "กลุ่ม Talent สำคัญที่ต้องดูแลใกล้ชิดเพื่อป้องกันการลาออก",
  },
};

const SCORE_OPTIONS = [
  { value: "3", label: "3 — สูง (High)" },
  { value: "2", label: "2 — ปานกลาง (Medium)" },
  { value: "1", label: "1 — ต้องพัฒนา (Low)" },
];

export function TalentPoolPanel({ items, onChange, onNotify }: TalentPoolPanelProps) {
  const [search, setSearch] = useState("");
  const [tierFilter, setTierFilter] = useState<"all" | TalentTier>("all");
  const [riskFilter, setRiskFilter] = useState<"all" | RetentionRisk>("all");
  const [statusFilter, setStatusFilter] = useState<"all" | TalentPoolStatus>("all");
  const [page, setPage] = useState(1);

  // Create / Edit Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<TalentPoolItem | null>(null);

  const [formEmpCode, setFormEmpCode] = useState(HRM_EMPLOYEES_REF[0].employeeCode);
  const [formPosition, setFormPosition] = useState(HRM_EMPLOYEES_REF[0].position);
  const [formDept, setFormDept] = useState(HRM_EMPLOYEES_REF[0].department);
  const [formTier, setFormTier] = useState<TalentTier>("HiPo");
  const [formPerf, setFormPerf] = useState<NineBoxScore>(3);
  const [formPot, setFormPot] = useState<NineBoxScore>(3);
  const [formRisk, setFormRisk] = useState<RetentionRisk>("low");
  const [formStatus, setFormStatus] = useState<TalentPoolStatus>("nominated");
  const [formNextRole, setFormNextRole] = useState("");
  const [formNominatedBy, setFormNominatedBy] = useState(HRM_EMPLOYEES_REF[0].managerName);
  const [formReason, setFormReason] = useState("");
  const [formRetentionPlan, setFormRetentionPlan] = useState("");
  const [showOptionalDetails, setShowOptionalDetails] = useState(false);

  // View Profile & Delete Modals
  const [viewTarget, setViewTarget] = useState<TalentPoolItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<TalentPoolItem | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (tierFilter !== "all" && item.tier !== tierFilter) return false;
      if (riskFilter !== "all" && item.retentionRisk !== riskFilter) return false;
      if (statusFilter !== "all" && item.status !== statusFilter) return false;
      if (!q) return true;
      return (
        item.code.toLowerCase().includes(q) ||
        item.employeeName.toLowerCase().includes(q) ||
        item.employeeCode.toLowerCase().includes(q) ||
        item.position.toLowerCase().includes(q) ||
        item.department.toLowerCase().includes(q) ||
        item.targetNextRole.toLowerCase().includes(q)
      );
    });
  }, [items, search, tierFilter, riskFilter, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paged = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const openCreateModal = () => {
    const defaultEmp = HRM_EMPLOYEES_REF[0];
    setEditing(null);
    setFormEmpCode(defaultEmp.employeeCode);
    setFormPosition(defaultEmp.position);
    setFormDept(defaultEmp.department);
    setFormTier("HiPo");
    setFormPerf(3);
    setFormPot(3);
    setFormRisk("low");
    setFormStatus("nominated");
    setFormNextRole("");
    setFormNominatedBy(defaultEmp.managerName || "หัวหน้าสายงาน");
    setFormReason("");
    setFormRetentionPlan("");
    setModalOpen(true);
  };

  const openEditModal = (item: TalentPoolItem) => {
    const hrmEmp = HRM_EMPLOYEES_REF.find(
      (e) =>
        e.employeeCode === item.employeeCode ||
        e.name.toLowerCase() === item.employeeName.toLowerCase()
    );
    setEditing(item);
    setFormEmpCode(item.employeeCode);
    setFormPosition(item.position);
    setFormDept(item.department);
    setFormTier(item.tier);
    setFormPerf(item.performance);
    setFormPot(item.potential);
    setFormRisk(item.retentionRisk);
    setFormStatus(item.status);
    setFormNextRole(item.targetNextRole);
    setFormNominatedBy(item.nominatedBy?.trim() || hrmEmp?.managerName || "หัวหน้าสายงาน");
    setFormReason(
      item.nominationReason?.trim() ||
        `ผลงานและศักยภาพโดดเด่นในระดับ ${item.tier} พร้อมพัฒนาสู่ตำแหน่ง ${item.targetNextRole}`
    );
    setFormRetentionPlan(item.retentionPlan ?? "");
    setShowOptionalDetails(item.retentionRisk === "high");
    setModalOpen(true);
  };

  const handleConfirmPool = (item: TalentPoolItem) => {
    const nextStatus: TalentPoolStatus = item.retentionRisk === "high" ? "on-watch" : "active";
    onChange(
      items.map((row) => (row.id === item.id ? { ...row, status: nextStatus } : row))
    );
    onNotify(`อนุมัติรับ ${item.employeeName} เข้าสู่ทะเบียน Talent Pool เรียบร้อยแล้ว`);
  };

  const handleSave = () => {
    if (!formNextRole.trim() || !formReason.trim()) return;

    const autoStatus: TalentPoolStatus =
      formRisk === "high" && formStatus === "active" ? "on-watch" : formStatus;

    if (editing) {
      onChange(
        items.map((row) =>
          row.id === editing.id
            ? {
                ...row,
                tier: formTier,
                performance: formPerf,
                potential: formPot,
                retentionRisk: formRisk,
                targetNextRole: formNextRole.trim(),
                nominatedBy: formNominatedBy.trim() || undefined,
                nominationReason: formReason.trim(),
                retentionPlan: formRetentionPlan.trim() || undefined,
                status: autoStatus,
              }
            : row
        )
      );
      onNotify(`อัปเดตข้อมูล Talent ของ ${editing.employeeName} เรียบร้อยแล้ว`);
    } else {
      const emp =
        HRM_EMPLOYEES_REF.find((e) => e.employeeCode === formEmpCode) || HRM_EMPLOYEES_REF[0];
      const nextNum = String(items.length + 1).padStart(2, "0");
      const created: TalentPoolItem = {
        id: `TL-${Date.now()}`,
        code: `TLT-69-${nextNum}`,
        employeeCode: emp.employeeCode,
        employeeName: emp.name,
        position: emp.position,
        department: emp.department,
        tier: formTier,
        performance: formPerf,
        potential: formPot,
        retentionRisk: formRisk,
        targetNextRole: formNextRole.trim(),
        nominatedBy: formNominatedBy.trim() || emp.managerName || "หัวหน้าสายงาน",
        nominationReason: formReason.trim(),
        retentionPlan: formRetentionPlan.trim() || undefined,
        status: formRisk === "high" ? "on-watch" : "nominated",
      };
      onChange([created, ...items]);
      onNotify(`เสนอชื่อ ${created.employeeName} เข้าสู่ทะเบียน Talent Pool เรียบร้อยแล้ว`);
    }
    setModalOpen(false);
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    onChange(items.filter((row) => row.id !== deleteTarget.id));
    onNotify(`ถอดรายชื่อ ${deleteTarget.employeeName} ออกจากทะเบียน Talent Pool แล้ว`);
    setDeleteTarget(null);
  };

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-1 flex-wrap items-center gap-2.5">
          <SearchBar
            value={search}
            onChange={(v) => {
              setSearch(v);
              setPage(1);
            }}
            placeholder="ค้นหาชื่อ Talent, รหัส, ตำแหน่ง หรือแผนก..."
            className="w-full sm:w-64"
          />
          <Select
            aria-label="กรองตามกลุ่ม Talent"
            value={tierFilter}
            onChange={(v) => {
              setTierFilter(v as "all" | TalentTier);
              setPage(1);
            }}
            options={[
              { value: "all", label: "กลุ่ม Talent: ทั้งหมด" },
              { value: "HiPo", label: "HiPo (High Potential)" },
              { value: "Key Talent", label: "Key Talent" },
              { value: "Emerging Talent", label: "Emerging Talent" },
              { value: "Core Performer", label: "Core Performer" },
            ]}
            className="w-full sm:w-52"
          />
          <Select
            aria-label="กรองตามความเสี่ยงลาออก"
            value={riskFilter}
            onChange={(v) => {
              setRiskFilter(v as "all" | RetentionRisk);
              setPage(1);
            }}
            options={[
              { value: "all", label: "ความเสี่ยง: ทั้งหมด" },
              { value: "high", label: "เสี่ยงสูง (High Risk)" },
              { value: "medium", label: "ปานกลาง (Medium)" },
              { value: "low", label: "ความเสี่ยงต่ำ (Low)" },
            ]}
            className="w-full sm:w-52"
          />
          <Select
            aria-label="กรองตามสถานะใน Pool"
            value={statusFilter}
            onChange={(v) => {
              setStatusFilter(v as "all" | TalentPoolStatus);
              setPage(1);
            }}
            options={[
              { value: "all", label: "สถานะ: ทั้งหมด" },
              { value: "active", label: "อยู่ใน Pool" },
              { value: "nominated", label: "เสนอชื่อเข้า Pool" },
              { value: "on-watch", label: "เฝ้าระวังรักษาตัว" },
            ]}
            className="w-40"
          />
        </div>
        <Button
          variant="primary"
          leftIcon={<Plus className="h-4 w-4" />}
          onClick={openCreateModal}
        >
          เสนอชื่อเข้า Talent Pool
        </Button>
      </div>

      {/* Hierarchy Guide */}
      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[#EEF2F6] bg-[#F8FAFC] px-3.5 py-2.5 text-xs">
        <span className="font-semibold text-[#475569]">ลำดับระดับกลุ่ม Talent (สูงสุด → ฐานหลัก):</span>
        <div className="flex flex-wrap items-center gap-1.5">
          {TIER_ORDER.map((tier, idx) => {
            const meta = TIER_META[tier];
            return (
              <div key={tier} className="inline-flex items-center gap-1.5">
                <Tooltip title={`ระดับ ${meta.rank}: ${tier}`} content={meta.hint}>
                  <Badge variant={meta.variant}>
                    {meta.rank}. {tier}
                  </Badge>
                </Tooltip>
                {idx < TIER_ORDER.length - 1 && (
                  <span className="font-bold text-[#94A3B8]">›</span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Table */}
      {paged.length === 0 ? (
        <EmptyState
          icon={<FolderOpen className="h-6 w-6" />}
          title="ไม่พบรายชื่อใน Talent Pool"
          description="ลองปรับคำค้นหาหรือเสนอชื่อพนักงานศักยภาพสูงเข้าสู่กลุ่ม Talent"
        />
      ) : (
        <TableContainer>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[22%]">พนักงาน / ตำแหน่งปัจจุบัน</TableHead>
                <TableHead className="w-[14%] text-center">กลุ่ม Talent</TableHead>
                <TableHead className="w-[23%]">เป้าหมายถัดไป & 9-Box</TableHead>
                <TableHead className="w-[13%] text-center">ความเสี่ยงลาออก</TableHead>
                <TableHead className="w-[14%] text-center">สถานะ</TableHead>
                <TableHead className="w-[14%] text-center">จัดการ</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paged.map((item) => {
                const tierMeta = TIER_META[item.tier];
                const riskMeta = RISK_META[item.retentionRisk];
                const statusMeta = STATUS_META[item.status];

                return (
                  <TableRow key={item.id}>
                    <TableCell>
                      <div className="flex items-center gap-1.5">
                        <span className="inline-block rounded-md bg-[#F1F5F9] px-1.5 py-0.5 font-mono text-[11px] font-semibold text-[#475569]">
                          {item.code}
                        </span>
                        <span className="font-semibold text-[#1E293B]">{item.employeeName}</span>
                      </div>
                      <div className="mt-1 text-xs text-[#64748B]">{item.position}</div>
                      <div className="text-[11px] text-[#94A3B8]">{item.department}</div>
                    </TableCell>

                    <TableCell className="text-center">
                      <Tooltip title={item.tier} content={tierMeta.hint}>
                        <Badge variant={tierMeta.variant}>{item.tier}</Badge>
                      </Tooltip>
                    </TableCell>

                    <TableCell>
                      <div className="font-medium text-[#1E293B]">{item.targetNextRole}</div>
                      <Tooltip
                        content={`ตำแหน่งบน 9-Box Grid: ผลงานระดับ ${item.performance}/3 และศักยภาพระดับ ${item.potential}/3`}
                      >
                        <div className="mt-0.5 inline-block cursor-help text-[11px] text-[#64748B]">
                          Perf {item.performance}/3 • Potential {item.potential}/3
                        </div>
                      </Tooltip>
                      {item.retentionPlan && item.retentionRisk !== "low" && (
                        <div className="mt-0.5 text-[11px] text-rose-600 line-clamp-1">
                          Retention: {item.retentionPlan}
                        </div>
                      )}
                    </TableCell>

                    <TableCell className="text-center">
                      <Tooltip title={`ความเสี่ยงการลาออก: ${riskMeta.label}`} content={riskMeta.hint}>
                        <Badge variant={riskMeta.variant}>{riskMeta.label}</Badge>
                      </Tooltip>
                    </TableCell>

                    <TableCell className="text-center">
                      <Tooltip title={statusMeta.label} content={statusMeta.hint}>
                        <Badge variant={statusMeta.variant} dot>
                          {statusMeta.label}
                        </Badge>
                      </Tooltip>
                    </TableCell>

                    <TableCell>
                      <div className="flex items-center justify-center gap-1">
                        <Tooltip content="ดูโปรไฟล์ Talent และแผนรักษาบุคลากร">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => setViewTarget(item)}
                            className="h-8 w-8 p-0"
                          >
                            <Eye className="h-3.5 w-3.5 text-[#64748B]" />
                          </Button>
                        </Tooltip>

                        {item.status === "nominated" && (
                          <Tooltip content="อนุมัติรับเข้าทะเบียน Talent Pool">
                            <Button
                              size="sm"
                              variant="primary"
                              leftIcon={<UserCheck className="h-3 w-3" />}
                              onClick={() => handleConfirmPool(item)}
                              className="h-8 px-2 text-xs"
                            >
                              รับเข้า
                            </Button>
                          </Tooltip>
                        )}

                        <Tooltip content="แก้ไขกลุ่ม Talent / คะแนน 9-Box / แผนรักษาตัว">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => openEditModal(item)}
                            className="h-8 w-8 p-0"
                          >
                            <Pencil className="h-3.5 w-3.5 text-[#64748B]" />
                          </Button>
                        </Tooltip>

                        <Tooltip content="ถอดรายชื่อออกจาก Talent Pool">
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
                );
              })}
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
      {/* Nominate / Edit Talent Modal                                     */}
      {/* ---------------------------------------------------------------- */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={
          editing
            ? `แก้ไขข้อมูล Talent — ${editing.employeeName} (${editing.code})`
            : "เสนอชื่อพนักงานเข้าทะเบียน Talent Pool"
        }
        description="ระบุกลุ่ม Talent, คะแนนประเมิน 9-Box, ความเสี่ยงลาออก และเหตุผลประกอบการเสนอชื่อ"
        size="lg"
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              ยกเลิก
            </Button>
            <Button
              variant="primary"
              leftIcon={<CheckCircle2 className="h-4 w-4" />}
              onClick={handleSave}
              disabled={!formNextRole.trim() || !formReason.trim()}
            >
              {editing ? "บันทึกการแก้ไข" : "บันทึกการเสนอชื่อ"}
            </Button>
          </div>
        }
      >
        <div className="space-y-4 text-xs">
          {/* Employee & Dept */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <Select
                label="เลือกพนักงาน (Employee)"
                required
                searchable
                disabled={Boolean(editing)}
                searchPlaceholder="ค้นหาชื่อ หรือรหัส..."
                value={formEmpCode}
                onChange={(v) => {
                  setFormEmpCode(v);
                  const emp = HRM_EMPLOYEES_REF.find((e) => e.employeeCode === v);
                  if (emp) {
                    setFormPosition(emp.position);
                    setFormDept(emp.department);
                    setFormNominatedBy(emp.managerName || "หัวหน้าสายงาน");
                  }
                }}
                options={HRM_EMPLOYEES_REF.map((e) => ({
                  value: e.employeeCode,
                  label: `${e.employeeCode} — ${e.name} (${e.position})`,
                }))}
              />
            </div>
            <Input label="แผนกสังกัด (HRM)" value={formDept} disabled />
          </div>

          {/* Tier & Target Next Role */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Select
              label="กลุ่มระดับ Talent (Tier)"
              required
              value={formTier}
              onChange={(v) => setFormTier(v as TalentTier)}
              options={[
                { value: "HiPo", label: "1. HiPo (High Potential)" },
                { value: "Key Talent", label: "2. Key Talent" },
                { value: "Emerging Talent", label: "3. Emerging Talent" },
                { value: "Core Performer", label: "4. Core Performer" },
              ]}
            />
            <Input
              label="ตำแหน่งเป้าหมายถัดไป (Target Next Role)"
              required
              placeholder="เช่น Engineering Team Lead / Head of Product"
              value={formNextRole}
              onChange={(e) => setFormNextRole(e.target.value)}
            />
          </div>

          {/* 9-Box Scores & Retention Risk */}
          <div className="rounded-xl border border-[#EEF2F6] bg-[#F8FAFC] p-3.5 space-y-3">
            <div className="font-semibold text-[#1E293B]">
              คะแนนประเมิน 9-Box Grid & ความเสี่ยงการลาออก
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <Select
                label="ผลงาน (Performance)"
                required
                value={String(formPerf)}
                onChange={(v) => setFormPerf(Number(v) as NineBoxScore)}
                options={SCORE_OPTIONS}
              />
              <Select
                label="ศักยภาพ (Potential)"
                required
                value={String(formPot)}
                onChange={(v) => setFormPot(Number(v) as NineBoxScore)}
                options={SCORE_OPTIONS}
              />
              <Select
                label="ความเสี่ยงลาออก (Retention Risk)"
                required
                value={formRisk}
                onChange={(v) => setFormRisk(v as RetentionRisk)}
                options={[
                  { value: "low", label: "ความเสี่ยงต่ำ (Low)" },
                  { value: "medium", label: "ปานกลาง (Medium)" },
                  { value: "high", label: "เสี่ยงสูง (High — เฝ้าระวัง)" },
                ]}
              />
            </div>
          </div>

          {/* Nomination Justification */}
          <div className="space-y-1.5">
            <label className="block font-semibold text-[#334155]">
              เหตุผลและผลงานโดดเด่นประกอบการเสนอชื่อ <span className="text-[#DC2626]">*</span>
            </label>
            <textarea
              rows={2}
              value={formReason}
              onChange={(e) => setFormReason(e.target.value)}
              placeholder="ระบุผลงานสำคัญ ความสามารถในการเรียนรู้ (Learning Agility) และศักยภาพในการเติบโต..."
              className="w-full rounded-xl border border-[#E2E8F0] p-3 text-xs text-[#1E293B] focus:border-[#2563EB] focus:outline-hidden"
            />
          </div>

          {/* Progressive Disclosure for Secondary Details */}
          <div className="rounded-xl border border-[#E2E8F0] bg-white">
            <button
              type="button"
              onClick={() => setShowOptionalDetails((prev) => !prev)}
              className="flex w-full items-center justify-between px-3.5 py-2.5 text-left text-xs font-semibold text-[#334155] hover:bg-[#F8FAFC]"
            >
              <span>ข้อมูลเพิ่มเติม (ผู้เสนอชื่อ / สถานะในทะเบียน / แผนรักษาบุคลากร)</span>
              <span className="text-[#2563EB]">
                {showOptionalDetails || formRisk === "high" ? "ซ่อน" : "+ แสดงเพิ่มเติม"}
              </span>
            </button>
            {(showOptionalDetails || formRisk === "high") && (
              <div className="space-y-3 border-t border-[#E2E8F0] p-3.5">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <Input
                    label="ผู้เสนอชื่อ / หัวหน้าสายงาน (Nominated By)"
                    value={formNominatedBy}
                    onChange={(e) => setFormNominatedBy(e.target.value)}
                  />
                  {editing && (
                    <Select
                      label="สถานะในทะเบียน Talent Pool"
                      value={formStatus}
                      onChange={(v) => setFormStatus(v as TalentPoolStatus)}
                      options={[
                        { value: "active", label: "อยู่ใน Pool (Active)" },
                        { value: "on-watch", label: "เฝ้าระวังรักษาตัว (On Watch)" },
                        { value: "nominated", label: "รอคณะกรรมการอนุมัติ (Nominated)" },
                      ]}
                    />
                  )}
                </div>

                <div
                  className={`space-y-1.5 rounded-xl border p-3 ${
                    formRisk === "high"
                      ? "border-rose-200 bg-rose-50/50"
                      : "border-[#E2E8F0] bg-[#F8FAFC]"
                  }`}
                >
                  <label className="flex items-center gap-1.5 font-semibold text-[#334155]">
                    {formRisk === "high" && <AlertTriangle className="h-3.5 w-3.5 text-rose-600" />}
                    <span>แผนการดูแลและรักษาบุคลากร (Retention Action Plan)</span>
                  </label>
                  <textarea
                    rows={2}
                    value={formRetentionPlan}
                    onChange={(e) => setFormRetentionPlan(e.target.value)}
                    placeholder="เช่น มอบหมายโปรเจกต์ท้าทาย, ทบทวน Career Path หรือจัด Executive Coaching..."
                    className="w-full rounded-lg border border-[#E2E8F0] bg-white p-2.5 text-xs text-[#1E293B] focus:border-[#2563EB] focus:outline-hidden"
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      </Modal>

      {/* ---------------------------------------------------------------- */}
      {/* View Talent Profile Modal                                        */}
      {/* ---------------------------------------------------------------- */}
      <Modal
        open={Boolean(viewTarget)}
        onClose={() => setViewTarget(null)}
        title={viewTarget ? `โปรไฟล์ Talent — ${viewTarget.code}` : "โปรไฟล์ Talent"}
        description={
          viewTarget
            ? `${viewTarget.employeeName} (${viewTarget.employeeCode}) • ${viewTarget.position}`
            : undefined
        }
        size="md"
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
                  openEditModal(target);
                }}
              >
                แก้ไขข้อมูล Talent
              </Button>
            )}
          </div>
        }
      >
        {viewTarget && (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-3 gap-3 rounded-xl border border-[#EEF2F6] bg-[#F8FAFC] p-3.5 text-center">
              <div>
                <div className="text-[#64748B]">กลุ่ม Talent</div>
                <div className="mt-1">
                  <Badge variant={TIER_META[viewTarget.tier].variant}>{viewTarget.tier}</Badge>
                </div>
              </div>
              <div>
                <div className="text-[#64748B]">9-Box (Perf / Pot)</div>
                <div className="mt-1 font-bold text-sm text-[#1E293B]">
                  {viewTarget.performance}/3 • {viewTarget.potential}/3
                </div>
              </div>
              <div>
                <div className="text-[#64748B]">ความเสี่ยงลาออก</div>
                <div className="mt-1">
                  <Badge variant={RISK_META[viewTarget.retentionRisk].variant}>
                    {RISK_META[viewTarget.retentionRisk].label}
                  </Badge>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-[#E2E8F0] p-4 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <span className="text-[#64748B] block">ตำแหน่งเป้าหมายถัดไป:</span>
                  <div className="mt-0.5 font-semibold text-[#2563EB]">
                    {viewTarget.targetNextRole}
                  </div>
                </div>
                <div>
                  <span className="text-[#64748B] block">ผู้เสนอชื่อ:</span>
                  <div className="mt-0.5 font-medium text-[#1E293B]">
                    {viewTarget.nominatedBy || "—"}
                  </div>
                </div>
              </div>

              <div className="pt-2 border-t border-[#EEF2F6]">
                <span className="text-[#64748B] block">เหตุผลและผลงานประกอบการเสนอชื่อ:</span>
                <p className="mt-1 rounded-lg bg-[#F8FAFC] p-2.5 text-[#334155] leading-relaxed">
                  {viewTarget.nominationReason || "ไม่ได้ระบุรายละเอียด"}
                </p>
              </div>

              <div className="pt-2 border-t border-[#EEF2F6]">
                <span className="flex items-center gap-1 text-[#64748B]">
                  <ShieldAlert className="h-3.5 w-3.5 text-amber-600" />
                  <span>แผนการดูแลและรักษาบุคลากร (Retention Plan):</span>
                </span>
                <p className="mt-1 rounded-lg bg-[#F8FAFC] p-2.5 text-[#334155] leading-relaxed">
                  {viewTarget.retentionPlan || "ยังไม่ได้กำหนดแผนรักษาบุคลากรเพิ่มเติม"}
                </p>
              </div>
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
        title="ยืนยันการถอดรายชื่อออกจาก Talent Pool"
        size="sm"
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>
              ยกเลิก
            </Button>
            <Button variant="danger" onClick={handleConfirmDelete}>
              ยืนยันการถอดรายชื่อ
            </Button>
          </div>
        }
      >
        {deleteTarget && (
          <div className="space-y-2 text-xs text-[#475569]">
            <p>
              คุณต้องการถอดรายชื่อ <strong>{deleteTarget.employeeName}</strong> (
              {deleteTarget.code}) ออกจากทะเบียน Talent Pool ใช่หรือไม่?
            </p>
            <p className="text-[#94A3B8]">
              รายชื่อนี้จะถูกนำออกจากมุมมอง 9-Box Grid ของทะเบียน Talent ด้วย
            </p>
          </div>
        )}
      </Modal>
    </div>
  );
}
