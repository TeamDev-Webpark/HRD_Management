"use client";

import { useMemo, useState } from "react";
import {
  CheckCircle2,
  Eye,
  FolderOpen,
  Pencil,
  Plus,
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
  KeyPositionItem,
  ReadinessLevel,
  SuccessorItem,
  SuccessorStatus,
} from "@/data/mock/successionData";

interface SuccessorsPanelProps {
  items: SuccessorItem[];
  keyPositions?: KeyPositionItem[];
  onChange: (items: SuccessorItem[]) => void;
  onNotify: (message: string) => void;
}

const PAGE_SIZE = 6;

const READINESS_META: Record<
  ReadinessLevel,
  { label: string; variant: "success" | "primary" | "warning"; hint: string }
> = {
  "ready-now": {
    label: "พร้อมรับตำแหน่งทันที",
    variant: "success",
    hint: "ระดับ 1 (สูงสุด) — ผ่านเกณฑ์ความพร้อม ≥ 88% สามารถรับช่วงต่อได้ทันที",
  },
  "1-2-years": {
    label: "พร้อมใน 1–2 ปี",
    variant: "primary",
    hint: "ระดับ 2 — มีพื้นฐานแข็งแกร่ง ต้องการประสบการณ์หรือโปรเจกต์เสริมอีก 1–2 ปี",
  },
  "3-plus-years": {
    label: "พัฒนาระยะยาว 3+ ปี",
    variant: "warning",
    hint: "ระดับ 3 — ดาวรุ่งที่มีศักยภาพ ต้องพัฒนาสมรรถนะผู้นำอย่างต่อเนื่อง",
  },
};

export function SuccessorsPanel({
  items,
  keyPositions = [],
  onChange,
  onNotify,
}: SuccessorsPanelProps) {
  const [search, setSearch] = useState("");
  const [positionFilter, setPositionFilter] = useState("all");
  const [readinessFilter, setReadinessFilter] = useState<"all" | ReadinessLevel>("all");
  const [statusFilter, setStatusFilter] = useState<"all" | SuccessorStatus>("all");
  const [page, setPage] = useState(1);

  // Create / Edit Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<SuccessorItem | null>(null);

  const [formEmpCode, setFormEmpCode] = useState(HRM_EMPLOYEES_REF[0].employeeCode);
  const [formCurrentPos, setFormCurrentPos] = useState(HRM_EMPLOYEES_REF[0].position);
  const [formDept, setFormDept] = useState(HRM_EMPLOYEES_REF[0].department);
  const [formTargetPos, setFormTargetPos] = useState(
    keyPositions[0]?.positionTitle ?? "Engineering Manager"
  );
  const [formRank, setFormRank] = useState<"1" | "2">("1");
  const [formReadiness, setFormReadiness] = useState<ReadinessLevel>("1-2-years");
  const [formScore, setFormScore] = useState<number>(80);
  const [formStatus, setFormStatus] = useState<SuccessorStatus>("nominated");
  const [formNominatedBy, setFormNominatedBy] = useState(
    HRM_EMPLOYEES_REF[0].managerName || "หัวหน้าสายงาน"
  );
  const [formStrengths, setFormStrengths] = useState("");
  const [formGap, setFormGap] = useState("");

  // View Detail & Delete Modals
  const [viewTarget, setViewTarget] = useState<SuccessorItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<SuccessorItem | null>(null);
  const [showOptionalDetails, setShowOptionalDetails] = useState(false);

  const targetPositionOptions = useMemo(() => {
    const titles = Array.from(
      new Set([
        ...keyPositions.map((k) => k.positionTitle),
        ...items.map((i) => i.targetKeyPosition),
      ])
    );
    return titles;
  }, [keyPositions, items]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (positionFilter !== "all" && item.targetKeyPosition !== positionFilter) return false;
      if (readinessFilter !== "all" && item.readiness !== readinessFilter) return false;
      if (statusFilter !== "all" && item.status !== statusFilter) return false;
      if (!q) return true;
      return (
        item.code.toLowerCase().includes(q) ||
        item.candidateName.toLowerCase().includes(q) ||
        item.candidateCode.toLowerCase().includes(q) ||
        item.targetKeyPosition.toLowerCase().includes(q) ||
        item.department.toLowerCase().includes(q)
      );
    });
  }, [items, search, positionFilter, readinessFilter, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paged = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const openCreateModal = () => {
    const defaultEmp = HRM_EMPLOYEES_REF[0];
    const defaultTarget = targetPositionOptions[0] ?? "Engineering Manager";
    setEditing(null);
    setFormEmpCode(defaultEmp.employeeCode);
    setFormCurrentPos(defaultEmp.position);
    setFormDept(defaultEmp.department);
    setFormTargetPos(defaultTarget);
    setFormRank("1");
    setFormReadiness("1-2-years");
    setFormScore(78);
    setFormStatus("nominated");
    setFormNominatedBy(defaultEmp.managerName || "หัวหน้าสายงาน");
    setFormStrengths("");
    setFormGap("");
    setModalOpen(true);
  };

  const openEditModal = (item: SuccessorItem) => {
    setEditing(item);
    setFormEmpCode(item.candidateCode);
    setFormCurrentPos(item.currentPosition);
    setFormDept(item.department);
    setFormTargetPos(item.targetKeyPosition);
    setFormRank(String(item.rank) as "1" | "2");
    setFormReadiness(item.readiness);
    setFormScore(item.readinessScore);
    setFormStatus(item.status);
    setFormNominatedBy(item.nominatedBy?.trim() || "หัวหน้าสายงาน");
    setFormStrengths(
      item.strengths?.trim() ||
        `มีความพร้อมและศักยภาพเหมาะสมสำหรับตำแหน่ง ${item.targetKeyPosition}`
    );
    setFormGap(item.developmentGap ?? "");
    setShowOptionalDetails(false);
    setModalOpen(true);
  };

  const handleReadinessLevelChange = (nextLevel: ReadinessLevel) => {
    setFormReadiness(nextLevel);
    if (!editing) {
      setFormScore(nextLevel === "ready-now" ? 90 : nextLevel === "1-2-years" ? 78 : 60);
    }
  };

  const handleConfirm = (item: SuccessorItem) => {
    onChange(
      items.map((row) => (row.id === item.id ? { ...row, status: "confirmed" } : row))
    );
    onNotify(`ยืนยันรับรอง ${item.candidateName} เป็นผู้สืบทอดตำแหน่ง ${item.targetKeyPosition} แล้ว`);
  };

  const handleSave = () => {
    if (!formTargetPos.trim() || !formStrengths.trim()) return;
    const clampedScore = Math.min(100, Math.max(0, formScore));

    if (editing) {
      onChange(
        items.map((row) =>
          row.id === editing.id
            ? {
                ...row,
                currentPosition: formCurrentPos.trim() || row.currentPosition,
                targetKeyPosition: formTargetPos.trim(),
                rank: Number(formRank) as 1 | 2,
                readiness: formReadiness,
                readinessScore: clampedScore,
                strengths: formStrengths.trim(),
                developmentGap: formGap.trim() || undefined,
                nominatedBy: formNominatedBy.trim() || undefined,
                status: formStatus,
              }
            : row
        )
      );
      onNotify(`อัปเดตข้อมูลผู้สืบทอด ${editing.candidateName} เรียบร้อยแล้ว`);
    } else {
      const emp =
        HRM_EMPLOYEES_REF.find((e) => e.employeeCode === formEmpCode) || HRM_EMPLOYEES_REF[0];
      const nextNum = String(items.length + 1).padStart(2, "0");
      const created: SuccessorItem = {
        id: `SUC-${Date.now()}`,
        code: `SUC-69-${nextNum}`,
        candidateCode: emp.employeeCode,
        candidateName: emp.name,
        currentPosition: formCurrentPos.trim() || emp.position,
        department: formDept.trim() || emp.department,
        targetKeyPosition: formTargetPos.trim(),
        rank: Number(formRank) as 1 | 2,
        readiness: formReadiness,
        readinessScore: clampedScore,
        strengths: formStrengths.trim(),
        developmentGap: formGap.trim() || undefined,
        nominatedBy: formNominatedBy.trim() || emp.managerName || "หัวหน้าสายงาน",
        status: "nominated",
      };
      onChange([created, ...items]);
      onNotify(
        `เสนอชื่อ ${created.candidateName} เป็นผู้สืบทอดตำแหน่ง ${created.targetKeyPosition} เรียบร้อยแล้ว`
      );
    }
    setModalOpen(false);
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    onChange(items.filter((row) => row.id !== deleteTarget.id));
    onNotify(`ถอดรายชื่อ ${deleteTarget.candidateName} จากตำแหน่ง ${deleteTarget.targetKeyPosition} แล้ว`);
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
            placeholder="ค้นหาชื่อผู้สืบทอด, รหัส, ตำแหน่งเป้าหมาย หรือแผนก..."
            className="w-full sm:w-64"
          />
          <Select
            aria-label="กรองตามตำแหน่งสำคัญเป้าหมาย"
            value={positionFilter}
            onChange={(v) => {
              setPositionFilter(v);
              setPage(1);
            }}
            options={[
              { value: "all", label: "ตำแหน่งเป้าหมาย: ทั้งหมด" },
              ...targetPositionOptions.map((t) => ({ value: t, label: t })),
            ]}
            className="w-48"
          />
          <Select
            aria-label="กรองตามระดับความพร้อม"
            value={readinessFilter}
            onChange={(v) => {
              setReadinessFilter(v as "all" | ReadinessLevel);
              setPage(1);
            }}
            options={[
              { value: "all", label: "ความพร้อม: ทั้งหมด" },
              { value: "ready-now", label: "พร้อมรับตำแหน่งทันที" },
              { value: "1-2-years", label: "พร้อมใน 1–2 ปี" },
              { value: "3-plus-years", label: "พัฒนาระยะยาว 3+ ปี" },
            ]}
            className="w-44"
          />
          <Select
            aria-label="กรองตามสถานะรับรอง"
            value={statusFilter}
            onChange={(v) => {
              setStatusFilter(v as "all" | SuccessorStatus);
              setPage(1);
            }}
            options={[
              { value: "all", label: "สถานะ: ทั้งหมด" },
              { value: "confirmed", label: "ยืนยันแล้ว" },
              { value: "nominated", label: "รอรับรอง" },
            ]}
            className="w-36"
          />
        </div>
        <Button
          variant="primary"
          leftIcon={<Plus className="h-4 w-4" />}
          onClick={openCreateModal}
        >
          เสนอผู้สืบทอดตำแหน่ง
        </Button>
      </div>

      {/* Table */}
      {paged.length === 0 ? (
        <EmptyState
          icon={<FolderOpen className="h-6 w-6" />}
          title="ไม่พบรายชื่อผู้สืบทอดตำแหน่ง"
          description="ลองปรับคำค้นหาหรือเสนอชื่อผู้สืบทอดใหม่"
        />
      ) : (
        <TableContainer>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[22%]">ผู้สืบทอด / ตำแหน่งปัจจุบัน</TableHead>
                <TableHead className="w-[22%]">ตำแหน่งสำคัญเป้าหมาย</TableHead>
                <TableHead className="w-[13%] text-center">ลำดับตัวเลือก</TableHead>
                <TableHead className="w-[17%] text-center">ระดับความพร้อม</TableHead>
                <TableHead className="w-[12%] text-center">สถานะ</TableHead>
                <TableHead className="w-[14%] text-center">จัดการ</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paged.map((item) => {
                const rMeta = READINESS_META[item.readiness];
                return (
                  <TableRow key={item.id}>
                    <TableCell>
                      <div className="flex items-center gap-1.5">
                        <span className="inline-block rounded-md bg-[#F1F5F9] px-1.5 py-0.5 font-mono text-[11px] font-semibold text-[#475569]">
                          {item.code}
                        </span>
                        <span className="font-semibold text-[#1E293B]">{item.candidateName}</span>
                      </div>
                      <div className="mt-1 text-xs text-[#64748B]">{item.currentPosition}</div>
                      <div className="text-[11px] text-[#94A3B8]">{item.department}</div>
                    </TableCell>

                    <TableCell>
                      <div className="font-semibold text-[#2563EB]">{item.targetKeyPosition}</div>
                      <div className="mt-0.5 text-xs text-[#64748B]">
                        คะแนนความพร้อม: <strong>{item.readinessScore}%</strong>
                      </div>
                      {item.developmentGap && (
                        <div className="mt-0.5 text-[11px] text-[#94A3B8] line-clamp-1">
                          พัฒนาต่อ: {item.developmentGap}
                        </div>
                      )}
                    </TableCell>

                    <TableCell className="text-center">
                      <Tooltip
                        content={
                          item.rank === 1
                            ? "ผู้สืบทอดอันดับ 1 (ตัวหลัก) ที่จะพิจารณาก่อนเป็นคนแรก"
                            : "ผู้สืบทอดอันดับ 2 (สำรอง) รองรับกรณีฉุกเฉิน"
                        }
                      >
                        <Badge variant={item.rank === 1 ? "primary" : "neutral"}>
                          {item.rank === 1 ? "อันดับ 1 (ตัวหลัก)" : "อันดับ 2 (สำรอง)"}
                        </Badge>
                      </Tooltip>
                    </TableCell>

                    <TableCell className="text-center">
                      <Tooltip title={rMeta.label} content={rMeta.hint}>
                        <Badge variant={rMeta.variant}>{rMeta.label}</Badge>
                      </Tooltip>
                    </TableCell>

                    <TableCell className="text-center">
                      <Badge variant={item.status === "confirmed" ? "success" : "warning"} dot>
                        {item.status === "confirmed" ? "ยืนยันแล้ว" : "รอรับรอง"}
                      </Badge>
                    </TableCell>

                    <TableCell>
                      <div className="flex items-center justify-center gap-1">
                        <Tooltip content="ดูโปรไฟล์ผู้สืบทอด จุดแข็ง และสิ่งที่ต้องพัฒนา">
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
                          <Tooltip content="ยืนยันรับรองรายชื่อผู้สืบทอดเข้าแผน Succession">
                            <Button
                              size="sm"
                              variant="primary"
                              leftIcon={<UserCheck className="h-3 w-3" />}
                              onClick={() => handleConfirm(item)}
                              className="h-8 px-2 text-xs"
                            >
                              ยืนยัน
                            </Button>
                          </Tooltip>
                        )}

                        <Tooltip content="แก้ไขลำดับ ความพร้อม และรายละเอียดผู้สืบทอด">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => openEditModal(item)}
                            className="h-8 w-8 p-0"
                          >
                            <Pencil className="h-3.5 w-3.5 text-[#64748B]" />
                          </Button>
                        </Tooltip>

                        <Tooltip content="ถอดรายชื่อผู้สืบทอด">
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
      {/* Nominate / Edit Successor Modal                                  */}
      {/* ---------------------------------------------------------------- */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={
          editing
            ? `แก้ไขข้อมูลผู้สืบทอด — ${editing.candidateName} (${editing.code})`
            : "เสนอชื่อผู้สืบทอดตำแหน่ง (Successor)"
        }
        description="เชื่อมโยงตำแหน่งสำคัญขององค์กร ประเมินลำดับตัวเลือก ความพร้อม และจุดที่ต้องพัฒนาต่อ"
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
              disabled={!formTargetPos.trim() || !formStrengths.trim()}
            >
              {editing ? "บันทึกการแก้ไข" : "บันทึกผู้สืบทอด"}
            </Button>
          </div>
        }
      >
        <div className="space-y-4 text-xs">
          {/* Employee Selection */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Select
              label="เลือกพนักงาน (ผู้สืบทอดตำแหน่ง)"
              required
              searchable
              disabled={Boolean(editing)}
              searchPlaceholder="ค้นหาชื่อ หรือรหัส..."
              value={formEmpCode}
              onChange={(v) => {
                setFormEmpCode(v);
                const emp = HRM_EMPLOYEES_REF.find((e) => e.employeeCode === v);
                if (emp) {
                  setFormCurrentPos(emp.position);
                  setFormDept(emp.department);
                  setFormNominatedBy(emp.managerName || "หัวหน้าสายงาน");
                }
              }}
              options={HRM_EMPLOYEES_REF.map((e) => ({
                value: e.employeeCode,
                label: `${e.employeeCode} — ${e.name} (${e.position})`,
              }))}
            />
            <Input
              label="ตำแหน่งปัจจุบัน (HRM)"
              value={formCurrentPos}
              onChange={(e) => setFormCurrentPos(e.target.value)}
            />
          </div>

          {/* Target Key Position (Connected to KeyPositions) & Rank */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <Select
                label="ตำแหน่งสำคัญเป้าหมาย (Key Position)"
                required
                searchable
                value={formTargetPos}
                onChange={setFormTargetPos}
                options={targetPositionOptions.map((pos) => {
                  const kp = keyPositions.find((k) => k.positionTitle === pos);
                  return {
                    value: pos,
                    label: kp ? `${kp.code} — ${pos} (${kp.jobGrade})` : pos,
                  };
                })}
              />
            </div>
            <Select
              label="ลำดับตัวเลือก"
              required
              value={formRank}
              onChange={(v) => setFormRank(v as "1" | "2")}
              options={[
                { value: "1", label: "อันดับ 1 (ตัวหลัก)" },
                { value: "2", label: "อันดับ 2 (สำรอง)" },
              ]}
            />
          </div>

          {/* Readiness Level & Score Slider */}
          <div className="rounded-xl border border-[#EEF2F6] bg-[#F8FAFC] p-3.5 space-y-3">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Select
                label="ระดับความพร้อม (Readiness Timeline)"
                required
                value={formReadiness}
                onChange={(v) => handleReadinessLevelChange(v as ReadinessLevel)}
                options={[
                  { value: "ready-now", label: "พร้อมรับตำแหน่งทันที (Ready Now)" },
                  { value: "1-2-years", label: "พร้อมใน 1–2 ปี" },
                  { value: "3-plus-years", label: "พัฒนาระยะยาว 3+ ปี" },
                ]}
              />
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="font-semibold text-[#334155]">
                    คะแนนความพร้อมโดยรวม <span className="text-[#DC2626]">*</span>
                  </label>
                  <span className="font-bold text-sm text-[#2563EB]">{formScore}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={2}
                  value={formScore}
                  onChange={(e) => setFormScore(Number(e.target.value))}
                  className="w-full accent-[#2563EB]"
                />
              </div>
            </div>
          </div>

          {/* Strengths (Required) */}
          <div className="space-y-1.5">
            <label className="block font-semibold text-[#334155]">
              จุดแข็งและความเหมาะสมหลัก (Key Strengths) <span className="text-[#DC2626]">*</span>
            </label>
            <textarea
              rows={2}
              value={formStrengths}
              onChange={(e) => setFormStrengths(e.target.value)}
              placeholder="เช่น เข้าใจระบบงานหลักดีเยี่ยม ผลงานโดดเด่นต่อเนื่อง และเป็นที่ยอมรับในทีม..."
              className="w-full rounded-xl border border-[#E2E8F0] p-3 text-xs text-[#1E293B] focus:border-[#2563EB] focus:outline-hidden"
            />
          </div>

          {/* Progressive Disclosure: Nominated By, Status & Development Gap */}
          <div className="rounded-xl border border-[#E2E8F0] bg-white">
            <button
              type="button"
              onClick={() => setShowOptionalDetails((prev) => !prev)}
              className="flex w-full items-center justify-between px-3.5 py-2.5 text-left text-xs font-semibold text-[#334155] hover:bg-[#F8FAFC]"
            >
              <span>ข้อมูลเพิ่มเติม (ผู้เสนอชื่อ / สถานะรับรอง / สิ่งที่ต้องพัฒนา)</span>
              <span className="text-[#2563EB]">
                {showOptionalDetails ? "ซ่อน" : "+ แสดงเพิ่มเติม"}
              </span>
            </button>
            {showOptionalDetails && (
              <div className="space-y-3 border-t border-[#E2E8F0] p-3.5">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <Input
                    label="ผู้เสนอชื่อ / ผู้สนับสนุน (Nominated By)"
                    value={formNominatedBy}
                    onChange={(e) => setFormNominatedBy(e.target.value)}
                  />
                  {editing && (
                    <Select
                      label="สถานะการรับรอง"
                      value={formStatus}
                      onChange={(v) => setFormStatus(v as SuccessorStatus)}
                      options={[
                        { value: "confirmed", label: "ยืนยันรับรองแล้ว (Confirmed)" },
                        { value: "nominated", label: "รอรับรอง (Nominated)" },
                      ]}
                    />
                  )}
                </div>
                <div className="space-y-1.5">
                  <label className="block font-semibold text-[#334155]">
                    สิ่งที่ต้องพัฒนาเพิ่มเติมก่อนรับตำแหน่ง (Development Gap)
                  </label>
                  <textarea
                    rows={2}
                    value={formGap}
                    onChange={(e) => setFormGap(e.target.value)}
                    placeholder="เช่น เสริมประสบการณ์บริหารงบประมาณ และการสื่อสารระดับผู้บริหาร..."
                    className="w-full rounded-xl border border-[#E2E8F0] p-3 text-xs text-[#1E293B] focus:border-[#2563EB] focus:outline-hidden"
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      </Modal>

      {/* ---------------------------------------------------------------- */}
      {/* View Detail Modal                                                */}
      {/* ---------------------------------------------------------------- */}
      <Modal
        open={Boolean(viewTarget)}
        onClose={() => setViewTarget(null)}
        title={viewTarget ? `โปรไฟล์ผู้สืบทอด — ${viewTarget.code}` : "โปรไฟล์ผู้สืบทอด"}
        description={
          viewTarget
            ? `${viewTarget.candidateName} (${viewTarget.candidateCode}) • ${viewTarget.currentPosition}`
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
                แก้ไขข้อมูล
              </Button>
            )}
          </div>
        }
      >
        {viewTarget && (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-3 gap-3 rounded-xl border border-[#EEF2F6] bg-[#F8FAFC] p-3.5 text-center">
              <div>
                <div className="text-[#64748B]">ลำดับตัวเลือก</div>
                <div className="mt-1">
                  <Badge variant={viewTarget.rank === 1 ? "primary" : "neutral"}>
                    {viewTarget.rank === 1 ? "อันดับ 1 (ตัวหลัก)" : "อันดับ 2 (สำรอง)"}
                  </Badge>
                </div>
              </div>
              <div>
                <div className="text-[#64748B]">ความพร้อม</div>
                <div className="mt-1 font-bold text-sm text-[#2563EB]">
                  {viewTarget.readinessScore}%
                </div>
              </div>
              <div>
                <div className="text-[#64748B]">สถานะ</div>
                <div className="mt-1">
                  <Badge variant={viewTarget.status === "confirmed" ? "success" : "warning"} dot>
                    {viewTarget.status === "confirmed" ? "ยืนยันแล้ว" : "รอรับรอง"}
                  </Badge>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-[#E2E8F0] p-4 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <span className="text-[#64748B] block">ตำแหน่งสำคัญเป้าหมาย:</span>
                  <div className="mt-0.5 font-semibold text-[#2563EB]">
                    {viewTarget.targetKeyPosition}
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
                <span className="text-[#64748B] block">จุดแข็งและความเหมาะสมหลัก:</span>
                <p className="mt-1 rounded-lg bg-[#F8FAFC] p-2.5 text-[#334155] leading-relaxed">
                  {viewTarget.strengths || "ไม่ได้ระบุรายละเอียด"}
                </p>
              </div>

              <div>
                <span className="text-[#64748B] block">สิ่งที่ต้องพัฒนาเพิ่มเติม (Gap):</span>
                <p className="mt-1 rounded-lg bg-[#F8FAFC] p-2.5 text-[#334155] leading-relaxed">
                  {viewTarget.developmentGap || "ยังไม่มีบันทึกเพิ่มเติม"}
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
        title="ยืนยันการถอดรายชื่อผู้สืบทอดตำแหน่ง"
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
              คุณต้องการถอดรายชื่อ <strong>{deleteTarget.candidateName}</strong> ออกจากตำแหน่ง{" "}
              <strong>{deleteTarget.targetKeyPosition}</strong> ใช่หรือไม่?
            </p>
          </div>
        )}
      </Modal>
    </div>
  );
}
