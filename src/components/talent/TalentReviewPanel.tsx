"use client";

import { useMemo, useState } from "react";
import {
  CheckCircle2,
  Clock,
  Eye,
  FolderOpen,
  Gavel,
  Pencil,
  Plus,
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
  NineBoxScore,
  TalentPoolItem,
  TalentReviewItem,
  TalentReviewStatus,
} from "@/data/mock/talentManagement";

interface TalentReviewPanelProps {
  items: TalentReviewItem[];
  pool?: TalentPoolItem[];
  onChange: (items: TalentReviewItem[]) => void;
  onNotify: (message: string) => void;
}

const PAGE_SIZE = 6;

const STATUS_META: Record<
  TalentReviewStatus,
  { label: string; variant: "warning" | "success" | "neutral" }
> = {
  pending: { label: "รอมติคณะกรรมการ", variant: "warning" },
  approved: { label: "อนุมัติมติแล้ว", variant: "success" },
  deferred: { label: "เลื่อนพิจารณา", variant: "neutral" },
};

const ACTION_PRESETS = [
  "Fast-Track Promotion + Executive Mentoring",
  "Retention Package + Critical Project Assignment",
  "บรรจุเป็น Successor ลำดับที่ 1 + Stretch Assignment",
  "Cross-Functional Rotation + Leadership Program",
];

const CYCLE_OPTIONS = [
  { value: "Talent Review 2569", label: "Talent Review 2569 (ประจำปี)" },
  { value: "Talent Review Q4/2569", label: "Talent Review Q4/2569" },
  { value: "Talent Review H1/2570", label: "Talent Review H1/2570" },
];

const QUARTER_OPTIONS = [
  { value: "Q1/2570", label: "Q1/2570 (ม.ค. – มี.ค.)" },
  { value: "Q2/2570", label: "Q2/2570 (เม.ย. – มิ.ย.)" },
  { value: "Q3/2570", label: "Q3/2570 (ก.ค. – ก.ย.)" },
  { value: "ทันที (ภายใน 30 วัน)", label: "เร่งด่วน (ภายใน 30 วัน)" },
];

function getBoxLabelFromScore(perf: NineBoxScore, pot: NineBoxScore): string {
  if (perf === 3 && pot === 3) return "Star (Box 9)";
  if (perf === 2 && pot === 3) return "High Potential (Box 8)";
  if (perf === 1 && pot === 3) return "Enigma (Box 7)";
  if (perf === 3 && pot === 2) return "High Performer (Box 6)";
  if (perf === 2 && pot === 2) return "Core Player (Box 5)";
  if (perf === 1 && pot === 2) return "Dilemma (Box 4)";
  if (perf === 3 && pot === 1) return "Trusted Pro (Box 3)";
  if (perf === 2 && pot === 1) return "Effective (Box 2)";
  return "Underperformer (Box 1)";
}

function formatCurrentThaiDate(): string {
  const now = new Date();
  const months = [
    "ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.",
    "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค.",
  ];
  return `${now.getDate()} ${months[now.getMonth()]} ${now.getFullYear() + 543}`;
}

export function TalentReviewPanel({
  items,
  pool = [],
  onChange,
  onNotify,
}: TalentReviewPanelProps) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | TalentReviewStatus>("all");
  const [cycleFilter, setCycleFilter] = useState<string>("all");
  const [page, setPage] = useState(1);

  // Committee Decision Modal state
  const [decisionTarget, setDecisionTarget] = useState<TalentReviewItem | null>(null);
  const [formDecisionStatus, setFormDecisionStatus] = useState<TalentReviewStatus>("approved");
  const [formProposedAction, setFormProposedAction] = useState("");
  const [formCommitteeNote, setFormCommitteeNote] = useState("");
  const [formActionOwner, setFormActionOwner] = useState("");
  const [formTargetQuarter, setFormTargetQuarter] = useState(QUARTER_OPTIONS[0].value);
  const [formDecidedBy, setFormDecidedBy] = useState("คณะกรรมการ Talent Committee");

  // Create New Agenda Modal state
  const [createOpen, setCreateOpen] = useState(false);
  const [newEmpCode, setNewEmpCode] = useState(pool[0]?.employeeCode ?? "");
  const [newCycle, setNewCycle] = useState(CYCLE_OPTIONS[0].value);
  const [newAction, setNewAction] = useState(ACTION_PRESETS[0]);
  const [newNote, setNewNote] = useState("");
  const [newOwner, setNewOwner] = useState("HRBP & หัวหน้าสายงาน");
  const [newQuarter, setNewQuarter] = useState(QUARTER_OPTIONS[0].value);

  // View Detail & Delete Modals
  const [viewTarget, setViewTarget] = useState<TalentReviewItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<TalentReviewItem | null>(null);
  const [showOptionalDetails, setShowOptionalDetails] = useState(false);

  const cycleFilterOptions = useMemo(() => {
    const cycles = Array.from(new Set(items.map((i) => i.reviewCycle)));
    return [
      { value: "all", label: "รอบทบทวน: ทั้งหมด" },
      ...cycles.map((c) => ({ value: c, label: c })),
    ];
  }, [items]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (statusFilter !== "all" && item.status !== statusFilter) return false;
      if (cycleFilter !== "all" && item.reviewCycle !== cycleFilter) return false;
      if (!q) return true;
      return (
        item.code.toLowerCase().includes(q) ||
        item.employeeName.toLowerCase().includes(q) ||
        item.employeeCode.toLowerCase().includes(q) ||
        item.proposedAction.toLowerCase().includes(q) ||
        item.committeeNote.toLowerCase().includes(q) ||
        item.boxLabel.toLowerCase().includes(q)
      );
    });
  }, [items, search, statusFilter, cycleFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paged = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const selectedPoolTalent = useMemo(
    () => pool.find((t) => t.employeeCode === newEmpCode) ?? null,
    [pool, newEmpCode]
  );

  const openDecisionModal = (item: TalentReviewItem) => {
    setDecisionTarget(item);
    setFormDecisionStatus(item.status === "pending" ? "approved" : item.status);
    setFormProposedAction(item.proposedAction);
    setFormCommitteeNote(item.committeeNote);
    setFormActionOwner(item.actionOwner ?? "HRBP & หัวหน้าสายงาน");
    setFormTargetQuarter(item.targetQuarter ?? QUARTER_OPTIONS[0].value);
    setFormDecidedBy(item.decidedBy ?? "คณะกรรมการ Talent Committee");
  };

  const handleSaveDecision = () => {
    if (!decisionTarget || !formProposedAction.trim() || !formCommitteeNote.trim()) return;
    const today = formatCurrentThaiDate();

    onChange(
      items.map((row) =>
        row.id === decisionTarget.id
          ? {
              ...row,
              proposedAction: formProposedAction.trim(),
              committeeNote: formCommitteeNote.trim(),
              actionOwner: formActionOwner.trim() || "HRBP & หัวหน้าสายงาน",
              targetQuarter: formTargetQuarter,
              decidedBy: formDecidedBy.trim() || "คณะกรรมการ Talent Committee",
              decisionDate: today,
              status: formDecisionStatus,
            }
          : row
      )
    );

    const statusMsg =
      formDecisionStatus === "approved"
        ? "อนุมัติมติ"
        : formDecisionStatus === "deferred"
          ? "เลื่อนพิจารณา"
          : "บันทึกความคืบหน้าวาระ";
    onNotify(`${statusMsg} Talent Review ของ ${decisionTarget.employeeName} เรียบร้อยแล้ว`);
    setDecisionTarget(null);
  };

  const openCreateAgenda = () => {
    const first = pool[0];
    setNewEmpCode(first?.employeeCode ?? "");
    setNewCycle(CYCLE_OPTIONS[0].value);
    setNewAction(ACTION_PRESETS[0]);
    setNewNote("");
    setNewOwner(first?.nominatedBy ? `HRBP & ${first.nominatedBy}` : "HRBP & หัวหน้าสายงาน");
    setNewQuarter(QUARTER_OPTIONS[0].value);
    setCreateOpen(true);
  };

  const handleCreateAgenda = () => {
    if (!selectedPoolTalent || !newAction.trim() || !newNote.trim()) return;
    const nextNum = String(items.length + 1).padStart(2, "0");
    const boxLabel = getBoxLabelFromScore(
      selectedPoolTalent.performance,
      selectedPoolTalent.potential
    );

    const created: TalentReviewItem = {
      id: `TR-${Date.now()}`,
      code: `REV-69-${nextNum}`,
      employeeCode: selectedPoolTalent.employeeCode,
      employeeName: selectedPoolTalent.employeeName,
      position: selectedPoolTalent.position,
      department: selectedPoolTalent.department,
      boxLabel,
      proposedAction: newAction.trim(),
      committeeNote: newNote.trim(),
      reviewCycle: newCycle,
      actionOwner: newOwner.trim() || "HRBP & หัวหน้าสายงาน",
      targetQuarter: newQuarter,
      status: "pending",
    };

    onChange([created, ...items]);
    onNotify(`เพิ่มวาระทบทวน Talent Review (${created.code}) ของ ${created.employeeName} แล้ว`);
    setCreateOpen(false);
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    onChange(items.filter((row) => row.id !== deleteTarget.id));
    onNotify(`ลบวาระทบทวน "${deleteTarget.code}" เรียบร้อยแล้ว`);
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
            placeholder="ค้นหาพนักงาน, รหัส, กลุ่ม 9-Box หรือข้อเสนอ..."
            className="w-full sm:w-72"
          />
          <Select
            aria-label="กรองตามสถานะมติ"
            value={statusFilter}
            onChange={(v) => {
              setStatusFilter(v as "all" | TalentReviewStatus);
              setPage(1);
            }}
            options={[
              { value: "all", label: "สถานะมติ: ทั้งหมด" },
              { value: "pending", label: "รอมติคณะกรรมการ" },
              { value: "approved", label: "อนุมัติมติแล้ว" },
              { value: "deferred", label: "เลื่อนพิจารณา" },
            ]}
            className="w-44"
          />
          <Select
            aria-label="กรองตามรอบทบทวน"
            value={cycleFilter}
            onChange={(v) => {
              setCycleFilter(v);
              setPage(1);
            }}
            options={cycleFilterOptions}
            className="w-48"
          />
        </div>
        {pool.length > 0 && (
          <Button
            variant="primary"
            leftIcon={<Plus className="h-4 w-4" />}
            onClick={openCreateAgenda}
          >
            เสนอวาระเข้าที่ประชุม
          </Button>
        )}
      </div>

      {/* Table */}
      {paged.length === 0 ? (
        <EmptyState
          icon={<FolderOpen className="h-6 w-6" />}
          title="ไม่พบวาระทบทวน Talent Review"
          description="ลองปรับคำค้นหาหรือเสนอวาระเข้าที่ประชุมใหม่"
        />
      ) : (
        <TableContainer>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[21%]">พนักงาน / ตำแหน่ง</TableHead>
                <TableHead className="w-[14%] text-center">กลุ่ม 9-Box</TableHead>
                <TableHead className="w-[36%]">ข้อเสนอและมติคณะกรรมการ</TableHead>
                <TableHead className="w-[14%] text-center">สถานะมติ</TableHead>
                <TableHead className="w-[15%] text-center">ดำเนินการ</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paged.map((item) => {
                const sMeta = STATUS_META[item.status];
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
                      <div className="text-[11px] text-[#94A3B8]">
                        {item.department} • {item.reviewCycle}
                      </div>
                    </TableCell>

                    <TableCell className="text-center">
                      <Tooltip content={`ตำแหน่งในตาราง 9-Box Grid ของ ${item.employeeName}`}>
                        <Badge variant="primary">{item.boxLabel}</Badge>
                      </Tooltip>
                    </TableCell>

                    <TableCell>
                      <div className="font-semibold text-[#1E293B]">{item.proposedAction}</div>
                      <div className="mt-1 text-xs text-[#64748B] leading-relaxed">
                        {item.committeeNote}
                      </div>
                      {(item.actionOwner || item.targetQuarter) && (
                        <div className="mt-1 text-[11px] text-[#94A3B8]">
                          ผู้รับผิดชอบ: {item.actionOwner ?? "HRBP"} • เป้าหมาย:{" "}
                          {item.targetQuarter ?? "ตามรอบ"}
                        </div>
                      )}
                    </TableCell>

                    <TableCell className="text-center">
                      <Tooltip
                        content={
                          item.status === "approved"
                            ? `อนุมัติมติแล้ว${item.decisionDate ? ` เมื่อ ${item.decisionDate}` : ""}`
                            : item.status === "pending"
                              ? "รอคณะกรรมการบริหารบุคลากรพิจารณาลงมติ"
                              : "เลื่อนการพิจารณาไปยังรอบทบทวนถัดไป"
                        }
                      >
                        <Badge variant={sMeta.variant} dot>
                          {sMeta.label}
                        </Badge>
                      </Tooltip>
                    </TableCell>

                    <TableCell>
                      <div className="flex items-center justify-center gap-1">
                        <Tooltip content="ดูรายละเอียดวาระและบันทึกการประชุม">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => setViewTarget(item)}
                            className="h-8 w-8 p-0"
                          >
                            <Eye className="h-3.5 w-3.5 text-[#64748B]" />
                          </Button>
                        </Tooltip>

                        <Tooltip
                          content={
                            item.status === "pending"
                              ? "ลงมติคณะกรรมการ (อนุมัติ / เลื่อนพิจารณา)"
                              : "แก้ไขมติหรือความเห็นคณะกรรมการ"
                          }
                        >
                          <Button
                            size="sm"
                            variant={item.status === "pending" ? "primary" : "outline"}
                            leftIcon={
                              item.status === "pending" ? (
                                <Gavel className="h-3.5 w-3.5" />
                              ) : (
                                <Pencil className="h-3.5 w-3.5" />
                              )
                            }
                            onClick={() => openDecisionModal(item)}
                            className="h-8 px-2.5 text-xs"
                          >
                            {item.status === "pending" ? "ลงมติ" : "ทบทวน"}
                          </Button>
                        </Tooltip>

                        <Tooltip content="ลบวาระการทบทวน">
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
      {/* Committee Decision Modal                                         */}
      {/* ---------------------------------------------------------------- */}
      <Modal
        open={Boolean(decisionTarget)}
        onClose={() => setDecisionTarget(null)}
        title="บันทึกมติคณะกรรมการ (Committee Decision)"
        description={
          decisionTarget
            ? `${decisionTarget.code} • ${decisionTarget.employeeName} (${decisionTarget.boxLabel})`
            : undefined
        }
        size="lg"
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setDecisionTarget(null)}>
              ยกเลิก
            </Button>
            <Button
              variant="primary"
              leftIcon={<CheckCircle2 className="h-4 w-4" />}
              onClick={handleSaveDecision}
              disabled={!formProposedAction.trim() || !formCommitteeNote.trim()}
            >
              บันทึกมติที่ประชุม
            </Button>
          </div>
        }
      >
        {decisionTarget && (
          <div className="space-y-4 text-xs">
            {/* Employee & 9-Box Summary */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 rounded-xl border border-[#EEF2F6] bg-[#F8FAFC] p-3.5">
              <div>
                <span className="text-[#64748B]">ตำแหน่งและแผนก</span>
                <div className="mt-0.5 font-semibold text-[#1E293B]">
                  {decisionTarget.position}
                </div>
                <div className="text-[11px] text-[#64748B]">{decisionTarget.department}</div>
              </div>
              <div>
                <span className="text-[#64748B]">ตำแหน่งใน 9-Box</span>
                <div className="mt-1">
                  <Badge variant="primary">{decisionTarget.boxLabel}</Badge>
                </div>
              </div>
              <div>
                <span className="text-[#64748B]">รอบทบทวน</span>
                <div className="mt-0.5 font-medium text-[#1E293B]">
                  {decisionTarget.reviewCycle}
                </div>
              </div>
            </div>

            {/* Decision Selector */}
            <div className="space-y-1.5">
              <label className="block font-semibold text-[#334155]">
                ผลการลงมติของคณะกรรมการ <span className="text-[#DC2626]">*</span>
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  {
                    value: "approved" as const,
                    label: "อนุมัติมติ (Approve)",
                    icon: CheckCircle2,
                    activeClass: "border-emerald-500 bg-emerald-50 text-emerald-800",
                  },
                  {
                    value: "deferred" as const,
                    label: "เลื่อนพิจารณา (Defer)",
                    icon: Clock,
                    activeClass: "border-amber-500 bg-amber-50 text-amber-800",
                  },
                  {
                    value: "pending" as const,
                    label: "รอข้อมูลเพิ่มเติม (Pending)",
                    icon: Gavel,
                    activeClass: "border-[#2563EB] bg-[#EFF6FF] text-[#1D4ED8]",
                  },
                ].map((opt) => {
                  const Icon = opt.icon;
                  const active = formDecisionStatus === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setFormDecisionStatus(opt.value)}
                      className={`flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2.5 font-semibold transition-colors ${
                        active
                          ? opt.activeClass
                          : "border-[#E2E8F0] bg-white text-[#475569] hover:bg-[#F8FAFC]"
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      <span>{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Proposed Action */}
            <div className="space-y-1.5">
              <Input
                label="แผนดำเนินการที่เสนอ / อนุมัติ (Proposed Action)"
                required
                value={formProposedAction}
                onChange={(e) => setFormProposedAction(e.target.value)}
              />
              <div className="flex flex-wrap gap-1">
                {ACTION_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setFormProposedAction(preset)}
                    className="rounded border border-[#E2E8F0] bg-[#F8FAFC] px-2 py-0.5 text-[10.5px] text-[#475569] hover:border-[#2563EB] hover:text-[#2563EB]"
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>

            {/* Committee Note (Required) */}
            <div className="space-y-1.5">
              <label className="block font-semibold text-[#334155]">
                บันทึกความเห็นและมติคณะกรรมการ (Committee Resolution Note){" "}
                <span className="text-[#DC2626]">*</span>
              </label>
              <textarea
                rows={2}
                value={formCommitteeNote}
                onChange={(e) => setFormCommitteeNote(e.target.value)}
                placeholder="ระบุเหตุผลประกอบการอนุมัติ เงื่อนไขเพิ่มเติม หรือสิ่งที่ต้องติดตามในรอบถัดไป..."
                className="w-full rounded-xl border border-[#E2E8F0] p-3 text-xs text-[#1E293B] focus:border-[#2563EB] focus:outline-hidden"
              />
            </div>

            {/* Progressive Disclosure: Action Owner, Quarter & Committee */}
            <div className="rounded-xl border border-[#E2E8F0] bg-white">
              <button
                type="button"
                onClick={() => setShowOptionalDetails((prev) => !prev)}
                className="flex w-full items-center justify-between px-3.5 py-2.5 text-left text-xs font-semibold text-[#334155] hover:bg-[#F8FAFC]"
              >
                <span>รายละเอียดผู้รับผิดชอบและรอบติดตาม (Owner / Quarter / ประธาน)</span>
                <span className="text-[#2563EB]">
                  {showOptionalDetails ? "ซ่อน" : "+ แสดงเพิ่มเติม"}
                </span>
              </button>
              {showOptionalDetails && (
                <div className="grid grid-cols-1 gap-3 border-t border-[#E2E8F0] p-3.5 sm:grid-cols-3">
                  <Input
                    label="ผู้รับผิดชอบแผน (Action Owner)"
                    value={formActionOwner}
                    onChange={(e) => setFormActionOwner(e.target.value)}
                    placeholder="เช่น HRBP & VP Engineering"
                  />
                  <Select
                    label="กรอบเวลาดำเนินการ"
                    value={formTargetQuarter}
                    onChange={setFormTargetQuarter}
                    options={QUARTER_OPTIONS}
                  />
                  <Input
                    label="คณะกรรมการ / ประธานผู้ลงมติ"
                    value={formDecidedBy}
                    onChange={(e) => setFormDecidedBy(e.target.value)}
                  />
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>

      {/* ---------------------------------------------------------------- */}
      {/* Create New Talent Review Agenda Modal                            */}
      {/* ---------------------------------------------------------------- */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="เสนอวาระเข้าที่ประชุม Talent Review"
        description="ดึงรายชื่อจากทะเบียน Talent Pool และ 9-Box Grid เพื่อนำเสนอให้คณะกรรมการพิจารณา"
        size="lg"
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setCreateOpen(false)}>
              ยกเลิก
            </Button>
            <Button
              variant="primary"
              leftIcon={<CheckCircle2 className="h-4 w-4" />}
              onClick={handleCreateAgenda}
              disabled={!selectedPoolTalent || !newAction.trim() || !newNote.trim()}
            >
              เสนอเข้าวาระประชุม
            </Button>
          </div>
        }
      >
        <div className="space-y-4 text-xs">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Select
              label="เลือกบุคลากรจาก Talent Pool"
              required
              searchable
              searchPlaceholder="ค้นหาชื่อ หรือรหัส Talent..."
              value={newEmpCode}
              onChange={(code) => {
                setNewEmpCode(code);
                const found = pool.find((t) => t.employeeCode === code);
                if (found) {
                  setNewOwner(
                    found.nominatedBy ? `HRBP & ${found.nominatedBy}` : "HRBP & หัวหน้าสายงาน"
                  );
                }
              }}
              options={pool.map((t) => ({
                value: t.employeeCode,
                label: `${t.employeeName} (${t.tier} • ${getBoxLabelFromScore(t.performance, t.potential)})`,
              }))}
            />
            <Select
              label="รอบการประชุม (Review Cycle)"
              required
              value={newCycle}
              onChange={setNewCycle}
              options={CYCLE_OPTIONS}
            />
          </div>

          {selectedPoolTalent && (
            <div className="rounded-xl border border-[#EEF2F6] bg-[#F8FAFC] p-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="font-semibold text-[#1E293B]">
                  {selectedPoolTalent.position} • {selectedPoolTalent.department}
                </span>
                <div className="text-[11px] text-[#64748B]">
                  ตำแหน่งเป้าหมายถัดไป: {selectedPoolTalent.targetNextRole}
                </div>
              </div>
              <Badge variant="primary">
                {getBoxLabelFromScore(selectedPoolTalent.performance, selectedPoolTalent.potential)}
              </Badge>
            </div>
          )}

          <div className="space-y-1.5">
            <Input
              label="ข้อเสนอเพื่อพิจารณา (Proposed Action)"
              required
              value={newAction}
              onChange={(e) => setNewAction(e.target.value)}
            />
            <div className="flex flex-wrap gap-1">
              {ACTION_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setNewAction(preset)}
                  className="rounded border border-[#E2E8F0] bg-[#F8FAFC] px-2 py-0.5 text-[10.5px] text-[#475569] hover:border-[#2563EB] hover:text-[#2563EB]"
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Input
              label="ผู้รับผิดชอบดำเนินการ (Action Owner)"
              value={newOwner}
              onChange={(e) => setNewOwner(e.target.value)}
            />
            <Select
              label="กรอบเวลาเป้าหมาย"
              value={newQuarter}
              onChange={setNewQuarter}
              options={QUARTER_OPTIONS}
            />
          </div>

          <div className="space-y-1.5">
            <label className="block font-semibold text-[#334155]">
              ข้อมูลสรุปและเหตุผลเสนอวาระ <span className="text-[#DC2626]">*</span>
            </label>
            <textarea
              rows={2}
              value={newNote}
              onChange={(e) => setNewNote(e.target.value)}
              placeholder="สรุปผลงาน จุดแข็ง ความเสี่ยงลาออก หรือเหตุผลที่ต้องนำเข้าที่ประชุมพิจารณา..."
              className="w-full rounded-xl border border-[#E2E8F0] p-3 text-xs text-[#1E293B] focus:border-[#2563EB] focus:outline-hidden"
            />
          </div>
        </div>
      </Modal>

      {/* ---------------------------------------------------------------- */}
      {/* View Detail Modal                                                */}
      {/* ---------------------------------------------------------------- */}
      <Modal
        open={Boolean(viewTarget)}
        onClose={() => setViewTarget(null)}
        title={viewTarget ? `รายละเอียดวาระทบทวน — ${viewTarget.code}` : "รายละเอียดวาระ"}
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
                leftIcon={<Gavel className="h-3.5 w-3.5" />}
                onClick={() => {
                  const target = viewTarget;
                  setViewTarget(null);
                  openDecisionModal(target);
                }}
              >
                ลงมติ / แก้ไข
              </Button>
            )}
          </div>
        }
      >
        {viewTarget && (
          <div className="space-y-4 text-xs">
            <div className="rounded-xl border border-[#EEF2F6] bg-[#F8FAFC] p-4 flex items-center justify-between gap-2">
              <div>
                <div className="text-[#64748B]">{viewTarget.reviewCycle}</div>
                <div className="mt-1 font-bold text-sm text-[#1E293B]">{viewTarget.boxLabel}</div>
              </div>
              <Badge variant={STATUS_META[viewTarget.status].variant} dot>
                {STATUS_META[viewTarget.status].label}
              </Badge>
            </div>

            <div className="rounded-xl border border-[#E2E8F0] p-4 space-y-3">
              <div>
                <span className="text-[#64748B] block">แผนดำเนินการที่เสนอ:</span>
                <div className="mt-0.5 font-semibold text-[#1E293B]">
                  {viewTarget.proposedAction}
                </div>
              </div>

              <div className="pt-2 border-t border-[#EEF2F6]">
                <span className="text-[#64748B] block">บันทึกความเห็น / มติคณะกรรมการ:</span>
                <p className="mt-1 rounded-lg bg-[#F8FAFC] p-2.5 text-[#334155] leading-relaxed">
                  {viewTarget.committeeNote}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2 border-t border-[#EEF2F6]">
                <div>
                  <span className="text-[#64748B] block">ผู้รับผิดชอบดำเนินการ:</span>
                  <div className="mt-0.5 font-medium text-[#1E293B]">
                    {viewTarget.actionOwner || "HRBP & หัวหน้าสายงาน"}
                  </div>
                </div>
                <div>
                  <span className="text-[#64748B] block">กรอบเวลาดำเนินการ:</span>
                  <div className="mt-0.5 font-medium text-[#1E293B]">
                    {viewTarget.targetQuarter || "ตามรอบพัฒนา"}
                  </div>
                </div>
              </div>

              {viewTarget.decisionDate && (
                <div className="pt-2 border-t border-[#EEF2F6] text-[#64748B]">
                  ลงมติโดย <strong>{viewTarget.decidedBy ?? "Talent Committee"}</strong> เมื่อ{" "}
                  {viewTarget.decisionDate}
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
        title="ยืนยันการลบวาระทบทวน Talent Review"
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
              คุณต้องการลบวาระ <strong>{deleteTarget.code}</strong> ของ{" "}
              <strong>{deleteTarget.employeeName}</strong> ใช่หรือไม่?
            </p>
          </div>
        )}
      </Modal>
    </div>
  );
}
