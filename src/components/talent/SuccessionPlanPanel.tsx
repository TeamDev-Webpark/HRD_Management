"use client";

import { useMemo, useState } from "react";
import {
  CheckCircle2,
  Eye,
  FolderOpen,
  Pencil,
  Plus,
  ShieldAlert,
  Trash2,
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
import type {
  KeyPositionItem,
  SuccessionPlanItem,
  SuccessionPlanStatus,
  SuccessorItem,
} from "@/data/mock/successionData";
import { HRM_EMPLOYEES_REF } from "@/data/mock/hrmReference";

interface SuccessionPlanPanelProps {
  items: SuccessionPlanItem[];
  keyPositions?: KeyPositionItem[];
  successors?: SuccessorItem[];
  onChange: (items: SuccessionPlanItem[]) => void;
  onNotify: (message: string) => void;
}

const PAGE_SIZE = 6;

const PLAN_STATUS_META: Record<
  SuccessionPlanStatus,
  { label: string; variant: "primary" | "success" | "warning" }
> = {
  active: { label: "กำลังเตรียมความพร้อม", variant: "primary" },
  completed: { label: "พร้อมส่งมอบแล้ว", variant: "success" },
  "review-needed": { label: "ควรทบทวนแผน", variant: "warning" },
};

const TARGET_DATE_OPTIONS = [
  { value: "มี.ค. 2570", label: "Q1/2570 (มี.ค. 2570)" },
  { value: "มิ.ย. 2570", label: "Q2/2570 (มิ.ย. 2570)" },
  { value: "ก.ย. 2570", label: "Q3/2570 (ก.ย. 2570)" },
  { value: "ธ.ค. 2570", label: "Q4/2570 (ธ.ค. 2570)" },
];

export function SuccessionPlanPanel({
  items,
  keyPositions = [],
  successors = [],
  onChange,
  onNotify,
}: SuccessionPlanPanelProps) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | SuccessionPlanStatus>("all");
  const [page, setPage] = useState(1);

  // Create / Edit Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<SuccessionPlanItem | null>(null);

  const [formKeyPosition, setFormKeyPosition] = useState("");
  const [formDept, setFormDept] = useState("");
  const [formPrimary, setFormPrimary] = useState("");
  const [formBackup, setFormBackup] = useState("");
  const [formTargetDate, setFormTargetDate] = useState(TARGET_DATE_OPTIONS[1].value);
  const [formSponsor, setFormSponsor] = useState("");
  const [formProgress, setFormProgress] = useState<number>(50);
  const [formStatus, setFormStatus] = useState<SuccessionPlanStatus>("active");
  const [formMilestone, setFormMilestone] = useState("");
  const [formHandover, setFormHandover] = useState("");
  const [formEmergency, setFormEmergency] = useState("");

  // View & Delete Modals
  const [viewTarget, setViewTarget] = useState<SuccessionPlanItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<SuccessionPlanItem | null>(null);

  const keyPositionOptions = useMemo(() => {
    const titles = Array.from(
      new Set([
        ...keyPositions.map((k) => k.positionTitle),
        ...items.map((i) => i.keyPosition),
      ])
    );
    return titles;
  }, [keyPositions, items]);

  const candidateOptions = useMemo(() => {
    const names = Array.from(
      new Set([
        ...successors.map((s) => s.candidateName),
        ...HRM_EMPLOYEES_REF.map((e) => e.name),
      ])
    );
    return names;
  }, [successors]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (statusFilter !== "all" && item.status !== statusFilter) return false;
      if (!q) return true;
      return (
        item.code.toLowerCase().includes(q) ||
        item.keyPosition.toLowerCase().includes(q) ||
        item.primarySuccessor.toLowerCase().includes(q) ||
        item.backupSuccessor.toLowerCase().includes(q) ||
        item.keyMilestone.toLowerCase().includes(q) ||
        item.department.toLowerCase().includes(q)
      );
    });
  }, [items, search, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paged = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const autoFillFromKeyPosition = (posTitle: string) => {
    setFormKeyPosition(posTitle);
    const kp = keyPositions.find((k) => k.positionTitle === posTitle);
    if (kp) {
      setFormDept(kp.department);
      setFormSponsor(kp.incumbentName && kp.incumbentName !== "ยังว่าง (รักษาการ)" ? kp.incumbentName : "HRD Committee");
    }
    const matchingSuccs = successors.filter(
      (s) => s.targetKeyPosition.toLowerCase() === posTitle.toLowerCase()
    );
    const rank1 = matchingSuccs.find((s) => s.rank === 1) ?? matchingSuccs[0];
    const rank2 = matchingSuccs.find((s) => s.rank === 2) ?? matchingSuccs[1];
    if (rank1) setFormPrimary(rank1.candidateName);
    if (rank2) setFormBackup(rank2.candidateName);
  };

  const openCreateModal = () => {
    const defaultPos = keyPositionOptions[0] ?? "Engineering Manager";
    setEditing(null);
    setFormPrimary("");
    setFormBackup("รอระบุผู้สืบทอดสำรอง");
    setFormTargetDate(TARGET_DATE_OPTIONS[1].value);
    setFormProgress(25);
    setFormStatus("active");
    setFormMilestone("");
    setFormHandover("");
    setFormEmergency("");
    autoFillFromKeyPosition(defaultPos);
    setModalOpen(true);
  };

  const openEditModal = (item: SuccessionPlanItem) => {
    setEditing(item);
    setFormKeyPosition(item.keyPosition);
    setFormDept(item.department);
    setFormPrimary(item.primarySuccessor);
    setFormBackup(item.backupSuccessor);
    setFormTargetDate(item.targetDate);
    setFormSponsor(item.sponsorName ?? "ผู้ดำรงตำแหน่งปัจจุบัน / HRD");
    setFormProgress(item.progress);
    setFormStatus(item.status);
    setFormMilestone(item.keyMilestone);
    setFormHandover(item.handoverPlan ?? "");
    setFormEmergency(item.emergencyInterim ?? "");
    setModalOpen(true);
  };

  const handleProgressChange = (val: number) => {
    const clamped = Math.min(100, Math.max(0, val));
    setFormProgress(clamped);
    if (clamped >= 100) {
      setFormStatus("completed");
    } else if (formStatus === "completed") {
      setFormStatus("active");
    }
  };

  const handleSave = () => {
    if (!formKeyPosition.trim() || !formPrimary.trim() || !formMilestone.trim()) return;
    const pct = Math.min(100, Math.max(0, formProgress));

    if (editing) {
      onChange(
        items.map((row) =>
          row.id === editing.id
            ? {
                ...row,
                keyPosition: formKeyPosition.trim(),
                department: formDept.trim() || row.department,
                primarySuccessor: formPrimary.trim(),
                backupSuccessor: formBackup.trim() || "รอระบุผู้สืบทอดสำรอง",
                targetDate: formTargetDate,
                sponsorName: formSponsor.trim() || undefined,
                progress: pct,
                status: formStatus,
                keyMilestone: formMilestone.trim(),
                handoverPlan: formHandover.trim() || undefined,
                emergencyInterim: formEmergency.trim() || undefined,
              }
            : row
        )
      );
      onNotify(`อัปเดตแผนการสืบทอดตำแหน่ง "${formKeyPosition}" (${pct}%) เรียบร้อยแล้ว`);
    } else {
      const nextNum = String(items.length + 1).padStart(2, "0");
      const created: SuccessionPlanItem = {
        id: `SP-${Date.now()}`,
        code: `SPLAN-69-${nextNum}`,
        keyPosition: formKeyPosition.trim(),
        department: formDept.trim() || "ฝ่ายงานหลัก",
        primarySuccessor: formPrimary.trim(),
        backupSuccessor: formBackup.trim() || "รอระบุผู้สืบทอดสำรอง",
        keyMilestone: formMilestone.trim(),
        handoverPlan: formHandover.trim() || undefined,
        emergencyInterim: formEmergency.trim() || undefined,
        sponsorName: formSponsor.trim() || undefined,
        targetDate: formTargetDate,
        progress: pct,
        status: formStatus,
      };
      onChange([created, ...items]);
      onNotify(`สร้างแผนสืบทอดตำแหน่ง "${created.keyPosition}" (${created.code}) เรียบร้อยแล้ว`);
    }
    setModalOpen(false);
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    onChange(items.filter((row) => row.id !== deleteTarget.id));
    onNotify(`ลบแผนการสืบทอดตำแหน่ง "${deleteTarget.code}" เรียบร้อยแล้ว`);
    setDeleteTarget(null);
  };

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
            placeholder="ค้นหาตำแหน่งสำคัญ, ผู้สืบทอด หรือแผนส่งมอบ..."
            className="w-full sm:w-80"
          />
          <Select
            aria-label="กรองตามสถานะแผนสืบทอด"
            value={statusFilter}
            onChange={(v) => {
              setStatusFilter(v as "all" | SuccessionPlanStatus);
              setPage(1);
            }}
            options={[
              { value: "all", label: "สถานะแผน: ทั้งหมด" },
              { value: "active", label: "กำลังเตรียมความพร้อม" },
              { value: "completed", label: "พร้อมส่งมอบแล้ว" },
              { value: "review-needed", label: "ควรทบทวนแผน" },
            ]}
            className="w-48"
          />
        </div>
        <Button
          variant="primary"
          leftIcon={<Plus className="h-4 w-4" />}
          onClick={openCreateModal}
        >
          สร้างแผนสืบทอดตำแหน่ง
        </Button>
      </div>

      {/* Table */}
      {paged.length === 0 ? (
        <EmptyState
          icon={<FolderOpen className="h-6 w-6" />}
          title="ไม่พบแผนการสืบทอดตำแหน่ง"
          description="ลองปรับคำค้นหาหรือสร้างแผนสืบทอดตำแหน่งใหม่"
        />
      ) : (
        <TableContainer>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[20%]">ตำแหน่งสำคัญ / เป้าหมาย</TableHead>
                <TableHead className="w-[18%]">ผู้สืบทอดตัวหลัก / สำรอง</TableHead>
                <TableHead className="w-[25%]">แผนพัฒนาและส่งมอบงาน</TableHead>
                <TableHead className="w-[12%]">ความคืบหน้า</TableHead>
                <TableHead className="w-[12%] text-center">สถานะ</TableHead>
                <TableHead className="w-[13%] text-center">จัดการ</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paged.map((item) => {
                const sMeta = PLAN_STATUS_META[item.status];
                return (
                  <TableRow key={item.id}>
                    <TableCell>
                      <span className="inline-block rounded-md bg-[#F1F5F9] px-1.5 py-0.5 font-mono text-[11px] font-semibold text-[#475569]">
                        {item.code}
                      </span>
                      <div className="mt-1 font-semibold text-[#1E293B]">{item.keyPosition}</div>
                      <div className="text-xs text-[#64748B]">
                        {item.department} • เป้า {item.targetDate}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-xs font-semibold text-[#1E293B]">
                        1. {item.primarySuccessor}
                      </div>
                      <div className="mt-0.5 text-xs text-[#64748B]">
                        2. {item.backupSuccessor}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-xs leading-relaxed text-[#334155]">
                        {item.keyMilestone}
                      </div>
                      {item.handoverPlan && (
                        <div className="mt-0.5 text-[11px] text-[#94A3B8] line-clamp-1">
                          Handover: {item.handoverPlan}
                        </div>
                      )}
                    </TableCell>
                    <TableCell>
                      <Tooltip
                        className="block w-full"
                        content={`ความคืบหน้าแผนการสืบทอดตำแหน่ง ${item.progress}%`}
                      >
                        <div className="space-y-1.5">
                          <div className="text-right text-xs font-semibold text-[#1E293B]">
                            {item.progress}%
                          </div>
                          <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#E2E8F0]">
                            <div
                              className={`h-full rounded-full ${
                                item.progress === 100
                                  ? "bg-emerald-500"
                                  : item.status === "review-needed"
                                    ? "bg-amber-500"
                                    : "bg-[#2563EB]"
                              }`}
                              style={{ width: `${item.progress}%` }}
                            />
                          </div>
                        </div>
                      </Tooltip>
                    </TableCell>
                    <TableCell className="text-center">
                      <Badge variant={sMeta.variant} dot>
                        {sMeta.label}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center justify-center gap-1">
                        <Tooltip content="ดูรายละเอียดแผนส่งมอบงานและแผนฉุกเฉิน">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => setViewTarget(item)}
                            className="h-8 w-8 p-0"
                          >
                            <Eye className="h-3.5 w-3.5 text-[#64748B]" />
                          </Button>
                        </Tooltip>
                        <Tooltip content="อัปเดตความคืบหน้าและรายละเอียดแผนสืบทอด">
                          <Button
                            size="sm"
                            variant="outline"
                            leftIcon={<Pencil className="h-3.5 w-3.5" />}
                            onClick={() => openEditModal(item)}
                            className="h-8 px-2.5 text-xs"
                          >
                            อัปเดต
                          </Button>
                        </Tooltip>
                        <Tooltip content="ลบแผนสืบทอดตำแหน่ง">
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
      {/* Create / Update Succession Plan Modal                            */}
      {/* ---------------------------------------------------------------- */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={
          editing
            ? `อัปเดตแผนการสืบทอดตำแหน่ง — ${editing.code}`
            : "สร้างแผนการสืบทอดตำแหน่ง (Succession Plan)"
        }
        description="เชื่อมโยงตำแหน่งสำคัญ ผู้สืบทอดตัวหลัก/สำรอง แผนถ่ายทอดความรู้ และแผนสำรองฉุกเฉิน"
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
              disabled={!formKeyPosition.trim() || !formPrimary.trim() || !formMilestone.trim()}
            >
              {editing ? `บันทึกแผน (${formProgress}%)` : "สร้างแผนสืบทอด"}
            </Button>
          </div>
        }
      >
        <div className="space-y-4 text-xs">
          {/* Key Position & Dept */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Select
              label="ตำแหน่งสำคัญ (Key Position)"
              required
              searchable
              value={formKeyPosition}
              onChange={(v) => autoFillFromKeyPosition(v)}
              options={keyPositionOptions.map((pos) => ({
                value: pos,
                label: pos,
              }))}
            />
            <Input
              label="หน่วยงาน / แผนก"
              value={formDept}
              onChange={(e) => setFormDept(e.target.value)}
            />
          </div>

          {/* Primary & Backup Successors */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Select
              label="ผู้สืบทอดตัวหลัก (Primary Successor)"
              required
              searchable
              value={formPrimary}
              onChange={setFormPrimary}
              options={candidateOptions.map((c) => ({ value: c, label: c }))}
            />
            <Select
              label="ผู้สืบทอดสำรอง (Backup Successor)"
              searchable
              value={formBackup}
              onChange={setFormBackup}
              options={[
                { value: "รอระบุผู้สืบทอดสำรอง", label: "— รอระบุผู้สืบทอดสำรอง —" },
                ...candidateOptions.map((c) => ({ value: c, label: c })),
              ]}
            />
          </div>

          {/* Target Date, Sponsor, Status */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Select
              label="กำหนดส่งมอบเป้าหมาย"
              required
              value={formTargetDate}
              onChange={setFormTargetDate}
              options={TARGET_DATE_OPTIONS}
            />
            <Input
              label="ผู้ดูแลแผน / Sponsor"
              value={formSponsor}
              onChange={(e) => setFormSponsor(e.target.value)}
              placeholder="เช่น ผู้ดำรงตำแหน่งปัจจุบัน / VP"
            />
            <Select
              label="สถานะแผนสืบทอด"
              value={formStatus}
              onChange={(v) => setFormStatus(v as SuccessionPlanStatus)}
              options={[
                { value: "active", label: "กำลังเตรียมความพร้อม" },
                { value: "completed", label: "พร้อมส่งมอบแล้ว" },
                { value: "review-needed", label: "ควรทบทวนแผน" },
              ]}
            />
          </div>

          {/* Progress Slider */}
          <div className="rounded-xl border border-[#EEF2F6] bg-[#F8FAFC] p-3.5 space-y-2">
            <div className="flex items-center justify-between">
              <label className="font-semibold text-[#334155]">
                ความคืบหน้าของแผนส่งมอบงาน (%)
              </label>
              <span className="font-bold text-sm text-[#2563EB]">{formProgress}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              step={5}
              value={formProgress}
              onChange={(e) => handleProgressChange(Number(e.target.value))}
              className="w-full accent-[#2563EB]"
            />
          </div>

          {/* Key Milestone */}
          <div className="space-y-1.5">
            <label className="block font-semibold text-[#334155]">
              แผนพัฒนาและหมุดหมายส่งมอบงานสำคัญ (Key Milestone){" "}
              <span className="text-[#DC2626]">*</span>
            </label>
            <textarea
              rows={2}
              value={formMilestone}
              onChange={(e) => setFormMilestone(e.target.value)}
              placeholder="เช่น รักษาการหัวหน้าทีมโปรเจกต์หลัก + Executive Shadowing 6 เดือน..."
              className="w-full rounded-xl border border-[#E2E8F0] p-3 text-xs text-[#1E293B] focus:border-[#2563EB] focus:outline-hidden"
            />
          </div>

          {/* Handover Plan & Emergency Interim */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="block font-semibold text-[#334155]">
                แผนถ่ายทอดองค์ความรู้ (Knowledge Transfer / Handover)
              </label>
              <textarea
                rows={2}
                value={formHandover}
                onChange={(e) => setFormHandover(e.target.value)}
                placeholder="เช่น จัดทำ SOP, ร่วมประชุมคณะกรรมการ, ส่งมอบบัญชีลูกค้ารายใหญ่..."
                className="w-full rounded-xl border border-[#E2E8F0] p-3 text-xs text-[#1E293B] focus:border-[#2563EB] focus:outline-hidden"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block font-semibold text-[#334155]">
                แผนสำรองกรณีฉุกเฉิน (Emergency Interim Plan)
              </label>
              <textarea
                rows={2}
                value={formEmergency}
                onChange={(e) => setFormEmergency(e.target.value)}
                placeholder="เช่น หากตำแหน่งว่างกะทันหัน ให้ VP หรือผู้สืบทอดสำรองรักษาการชั่วคราว..."
                className="w-full rounded-xl border border-[#E2E8F0] p-3 text-xs text-[#1E293B] focus:border-[#2563EB] focus:outline-hidden"
              />
            </div>
          </div>
        </div>
      </Modal>

      {/* ---------------------------------------------------------------- */}
      {/* View Detail Modal                                                */}
      {/* ---------------------------------------------------------------- */}
      <Modal
        open={Boolean(viewTarget)}
        onClose={() => setViewTarget(null)}
        title={viewTarget ? `แผนการสืบทอดตำแหน่ง — ${viewTarget.code}` : "แผนการสืบทอดตำแหน่ง"}
        description={
          viewTarget
            ? `${viewTarget.keyPosition} (${viewTarget.department}) • เป้าหมาย ${viewTarget.targetDate}`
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
                อัปเดตแผน
              </Button>
            )}
          </div>
        }
      >
        {viewTarget && (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-3 gap-3 rounded-xl border border-[#EEF2F6] bg-[#F8FAFC] p-3.5 text-center">
              <div>
                <div className="text-[#64748B]">ตัวหลัก (Primary)</div>
                <div className="mt-0.5 font-semibold text-[#1E293B]">
                  {viewTarget.primarySuccessor}
                </div>
              </div>
              <div>
                <div className="text-[#64748B]">สำรอง (Backup)</div>
                <div className="mt-0.5 font-medium text-[#475569]">
                  {viewTarget.backupSuccessor}
                </div>
              </div>
              <div>
                <div className="text-[#64748B]">ความคืบหน้า</div>
                <div className="mt-0.5 font-bold text-sm text-[#2563EB]">
                  {viewTarget.progress}%
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-[#E2E8F0] p-4 space-y-3">
              <div>
                <span className="text-[#64748B] block">หมุดหมายพัฒนาและส่งมอบงาน (Key Milestone):</span>
                <p className="mt-1 rounded-lg bg-[#F8FAFC] p-2.5 text-[#334155] leading-relaxed">
                  {viewTarget.keyMilestone}
                </p>
              </div>

              <div>
                <span className="text-[#64748B] block">แผนถ่ายทอดองค์ความรู้ (Knowledge Transfer):</span>
                <p className="mt-1 rounded-lg bg-[#F8FAFC] p-2.5 text-[#334155] leading-relaxed">
                  {viewTarget.handoverPlan || "ยังไม่ได้ระบุรายละเอียด Handover"}
                </p>
              </div>

              <div className="pt-2 border-t border-[#EEF2F6]">
                <span className="flex items-center gap-1 text-[#64748B]">
                  <ShieldAlert className="h-3.5 w-3.5 text-amber-600" />
                  <span>แผนสำรองกรณีฉุกเฉิน (Emergency Interim):</span>
                </span>
                <p className="mt-1 text-[#334155] leading-relaxed">
                  {viewTarget.emergencyInterim || "ยังไม่ได้ระบุแผนฉุกเฉิน"}
                </p>
              </div>

              {viewTarget.sponsorName && (
                <div className="pt-2 border-t border-[#EEF2F6] text-[#64748B]">
                  ผู้ดูแลแผน (Sponsor): <strong className="text-[#1E293B]">{viewTarget.sponsorName}</strong>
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
        title="ยืนยันการลบแผนการสืบทอดตำแหน่ง"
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
              คุณต้องการลบแผนสืบทอดตำแหน่ง <strong>{deleteTarget.keyPosition}</strong> (
              {deleteTarget.code}) ใช่หรือไม่?
            </p>
          </div>
        )}
      </Modal>
    </div>
  );
}
