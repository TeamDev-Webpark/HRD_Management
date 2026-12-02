"use client";

import { useMemo, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Eye,
  FolderOpen,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
  Users,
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
  CriticalityLevel,
  KeyPositionItem,
  PositionCoverageStatus,
  SuccessorItem,
  VacancyRisk,
} from "@/data/mock/successionData";
import {
  HRM_DEPARTMENTS_REF,
  HRM_EMPLOYEES_REF,
  HRM_POSITIONS_REF,
} from "@/data/mock/hrmReference";

interface KeyPositionsPanelProps {
  items: KeyPositionItem[];
  successors?: SuccessorItem[];
  onChange: (items: KeyPositionItem[]) => void;
  onNotify: (message: string) => void;
}

const PAGE_SIZE = 6;

const CRIT_META: Record<
  CriticalityLevel,
  { label: string; variant: "danger" | "warning" | "neutral"; hint: string }
> = {
  critical: {
    label: "ระดับ 1: วิกฤตสูงสุด",
    variant: "danger",
    hint: "ตำแหน่งหลักที่หากว่างลงจะกระทบกลยุทธ์และรายได้องค์กรทันที ต้องมีผู้สืบทอดอย่างน้อย 2 คน",
  },
  high: {
    label: "ระดับ 2: สำคัญสูง",
    variant: "warning",
    hint: "ตำแหน่งผู้นำหรือผู้เชี่ยวชาญเฉพาะทางที่หาทดแทนจากภายนอกได้ยาก",
  },
  medium: {
    label: "ระดับ 3: สำคัญปานกลาง",
    variant: "neutral",
    hint: "ตำแหน่งหัวหน้างานระดับต้นที่ควรเตรียมผู้สืบทอดไว้ล่วงหน้า",
  },
};

const RISK_META: Record<VacancyRisk, { label: string; variant: "success" | "warning" | "danger" }> = {
  low: { label: "ความเสี่ยงต่ำ", variant: "success" },
  medium: { label: "ปานกลาง", variant: "warning" },
  high: { label: "เสี่ยงว่างสูง", variant: "danger" },
};

const COVERAGE_META: Record<
  PositionCoverageStatus,
  { label: string; variant: "success" | "warning" | "danger"; hint: string }
> = {
  covered: { label: "มีผู้สืบทอดครบ", variant: "success", hint: "มีผู้สืบทอดตัวหลักและสำรองรองรับแล้ว" },
  "at-risk": { label: "เสี่ยงขาดช่วง", variant: "warning", hint: "มีผู้สืบทอดน้อยหรือยังไม่พร้อมรับตำแหน่งทันที" },
  vacant: { label: "ตำแหน่งว่าง", variant: "danger", hint: "ยังไม่มีผู้ดำรงตำแหน่งตัวจริง ควรเร่งสรรหา/โอนย้าย" },
};

const READINESS_LABELS: Record<string, string> = {
  "ready-now": "พร้อมทันที",
  "1-2-years": "1–2 ปี",
  "3-plus-years": "3+ ปี",
};

export function KeyPositionsPanel({
  items,
  successors = [],
  onChange,
  onNotify,
}: KeyPositionsPanelProps) {
  const [search, setSearch] = useState("");
  const [critFilter, setCritFilter] = useState<"all" | CriticalityLevel>("all");
  const [statusFilter, setStatusFilter] = useState<"all" | PositionCoverageStatus>("all");
  const [page, setPage] = useState(1);

  // Create / Edit Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<KeyPositionItem | null>(null);

  const [formCode, setFormCode] = useState("");
  const [title, setTitle] = useState("");
  const [dept, setDept] = useState(HRM_DEPARTMENTS_REF[0]?.name ?? "ฝ่ายวิศวกรรมซอฟต์แวร์");
  const [grade, setGrade] = useState("JG-08");
  const [incumbent, setIncumbent] = useState("");
  const [criticality, setCriticality] = useState<CriticalityLevel>("critical");
  const [vacancyRisk, setVacancyRisk] = useState<VacancyRisk>("medium");
  const [coverageStatus, setCoverageStatus] = useState<PositionCoverageStatus>("at-risk");
  const [vacancyReason, setVacancyReason] = useState("");
  const [businessImpact, setBusinessImpact] = useState("");

  // View Detail & Delete Modals
  const [viewTarget, setViewTarget] = useState<KeyPositionItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<KeyPositionItem | null>(null);
  const [showOptionalDetails, setShowOptionalDetails] = useState(false);

  // Compute real successors linked to each key position
  const getLinkedSuccessors = (positionTitle: string) =>
    successors.filter(
      (s) => s.targetKeyPosition.toLowerCase() === positionTitle.toLowerCase()
    );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (critFilter !== "all" && item.criticality !== critFilter) return false;
      if (statusFilter !== "all" && item.status !== statusFilter) return false;
      if (!q) return true;
      return (
        item.code.toLowerCase().includes(q) ||
        item.positionTitle.toLowerCase().includes(q) ||
        item.department.toLowerCase().includes(q) ||
        item.incumbentName.toLowerCase().includes(q)
      );
    });
  }, [items, search, critFilter, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paged = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const openCreateModal = () => {
    setEditing(null);
    setFormCode(`KEY-${String(items.length + 1).padStart(2, "0")}`);
    setTitle("");
    setDept(HRM_DEPARTMENTS_REF[0]?.name ?? "ฝ่ายวิศวกรรมซอฟต์แวร์");
    setGrade("JG-08");
    setIncumbent("");
    setCriticality("critical");
    setVacancyRisk("medium");
    setCoverageStatus("at-risk");
    setVacancyReason("");
    setBusinessImpact("");
    setModalOpen(true);
  };

  const openEditModal = (item: KeyPositionItem) => {
    setEditing(item);
    setFormCode(item.code);
    setTitle(item.positionTitle);
    setDept(item.department);
    setGrade(item.jobGrade);
    setIncumbent(item.incumbentName);
    setCriticality(item.criticality);
    setVacancyRisk(item.vacancyRisk);
    setCoverageStatus(item.status);
    setVacancyReason(item.vacancyReason ?? "");
    setBusinessImpact(item.businessImpact ?? "");
    setModalOpen(true);
  };

  const handleImportFromHrmPosition = (posCode: string) => {
    const pos = HRM_POSITIONS_REF.find((p) => p.code === posCode);
    if (!pos) return;
    setTitle(pos.title);
    setDept(pos.department);
    setGrade(pos.jobGrade);
    // Find employee holding this position in HRM
    const emp = HRM_EMPLOYEES_REF.find(
      (e) => e.position.toLowerCase() === pos.title.toLowerCase()
    );
    if (emp) {
      setIncumbent(emp.name);
      setCoverageStatus("at-risk");
    } else {
      setIncumbent("");
      setCoverageStatus("vacant");
    }
  };

  const handleSave = () => {
    if (!title.trim() || !dept.trim()) return;
    const linkedCount = getLinkedSuccessors(title.trim()).length;
    const finalIncumbent = incumbent.trim() || "ยังว่าง (รอสรรหา)";
    const finalStatus: PositionCoverageStatus =
      !incumbent.trim() ? "vacant" : coverageStatus;

    if (editing) {
      onChange(
        items.map((row) =>
          row.id === editing.id
            ? {
                ...row,
                code: formCode.trim() || row.code,
                positionTitle: title.trim(),
                department: dept.trim(),
                jobGrade: grade.trim() || row.jobGrade,
                incumbentName: finalIncumbent,
                criticality,
                vacancyRisk,
                vacancyReason: vacancyReason.trim() || undefined,
                businessImpact: businessImpact.trim() || undefined,
                successorsCount: linkedCount > 0 ? linkedCount : row.successorsCount,
                status: finalStatus,
              }
            : row
        )
      );
      onNotify(`อัปเดตตำแหน่งสำคัญ "${title.trim()}" เรียบร้อยแล้ว`);
    } else {
      const created: KeyPositionItem = {
        id: `KP-${Date.now()}`,
        code: formCode.trim() || `KEY-${String(items.length + 1).padStart(2, "0")}`,
        positionTitle: title.trim(),
        department: dept.trim(),
        jobGrade: grade.trim() || "JG-08",
        incumbentName: finalIncumbent,
        criticality,
        vacancyRisk,
        vacancyReason: vacancyReason.trim() || undefined,
        businessImpact: businessImpact.trim() || undefined,
        successorsCount: linkedCount,
        status: finalStatus,
      };
      onChange([created, ...items]);
      onNotify(`เพิ่มตำแหน่งสำคัญ "${created.positionTitle}" เรียบร้อยแล้ว`);
    }
    setModalOpen(false);
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    onChange(items.filter((row) => row.id !== deleteTarget.id));
    onNotify(`ลบตำแหน่งสำคัญ "${deleteTarget.positionTitle}" เรียบร้อยแล้ว`);
    setDeleteTarget(null);
  };

  const viewLinkedSuccessors = useMemo(
    () => (viewTarget ? getLinkedSuccessors(viewTarget.positionTitle) : []),
    [viewTarget, successors]
  );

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
            placeholder="ค้นหาตำแหน่งสำคัญ, แผนก หรือผู้ดำรงตำแหน่งปัจจุบัน..."
            className="w-full sm:w-72"
          />
          <Select
            aria-label="กรองตามระดับความสำคัญ"
            value={critFilter}
            onChange={(v) => {
              setCritFilter(v as "all" | CriticalityLevel);
              setPage(1);
            }}
            options={[
              { value: "all", label: "ความสำคัญ: ทั้งหมด" },
              { value: "critical", label: "ระดับ 1: วิกฤตสูงสุด" },
              { value: "high", label: "ระดับ 2: สำคัญสูง" },
              { value: "medium", label: "ระดับ 3: สำคัญปานกลาง" },
            ]}
            className="w-48"
          />
          <Select
            aria-label="กรองตามสถานะความพร้อม"
            value={statusFilter}
            onChange={(v) => {
              setStatusFilter(v as "all" | PositionCoverageStatus);
              setPage(1);
            }}
            options={[
              { value: "all", label: "สถานะ: ทั้งหมด" },
              { value: "covered", label: "มีผู้สืบทอดครบ" },
              { value: "at-risk", label: "เสี่ยงขาดช่วง" },
              { value: "vacant", label: "ตำแหน่งว่าง" },
            ]}
            className="w-44"
          />
        </div>
        <Button
          variant="primary"
          leftIcon={<Plus className="h-4 w-4" />}
          onClick={openCreateModal}
        >
          เพิ่มตำแหน่งสำคัญ
        </Button>
      </div>

      {/* Table */}
      {paged.length === 0 ? (
        <EmptyState
          icon={<FolderOpen className="h-6 w-6" />}
          title="ไม่พบตำแหน่งสำคัญ (Key Positions)"
          description="ลองปรับคำค้นหาหรือเพิ่มตำแหน่งสำคัญใหม่"
        />
      ) : (
        <TableContainer>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[24%]">รหัส / ตำแหน่งสำคัญ</TableHead>
                <TableHead className="w-[17%]">ผู้ดำรงตำแหน่งปัจจุบัน</TableHead>
                <TableHead className="w-[15%] text-center">ระดับความสำคัญ</TableHead>
                <TableHead className="w-[12%] text-center">ความเสี่ยงว่าง</TableHead>
                <TableHead className="w-[10%] text-center">ผู้สืบทอด</TableHead>
                <TableHead className="w-[11%] text-center">สถานะ</TableHead>
                <TableHead className="w-[11%] text-center">จัดการ</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paged.map((item) => {
                const cMeta = CRIT_META[item.criticality];
                const rMeta = RISK_META[item.vacancyRisk];
                const covMeta = COVERAGE_META[item.status];
                const linkedSuccessors = getLinkedSuccessors(item.positionTitle);
                const actualCount =
                  linkedSuccessors.length > 0 ? linkedSuccessors.length : item.successorsCount;

                return (
                  <TableRow key={item.id}>
                    <TableCell>
                      <span className="inline-block rounded-md bg-[#F1F5F9] px-1.5 py-0.5 font-mono text-[11px] font-semibold text-[#475569]">
                        {item.code}
                      </span>
                      <div className="mt-1 font-semibold text-[#1E293B]">{item.positionTitle}</div>
                      <div className="text-xs text-[#64748B]">
                        {item.department} • {item.jobGrade}
                      </div>
                    </TableCell>
                    <TableCell className="text-xs font-medium text-[#334155]">
                      {item.incumbentName}
                    </TableCell>
                    <TableCell className="text-center">
                      <Tooltip title={cMeta.label} content={cMeta.hint}>
                        <Badge variant={cMeta.variant}>{cMeta.label}</Badge>
                      </Tooltip>
                    </TableCell>
                    <TableCell className="text-center">
                      <Badge variant={rMeta.variant}>{rMeta.label}</Badge>
                    </TableCell>
                    <TableCell className="text-center">
                      <Tooltip
                        content={
                          linkedSuccessors.length > 0
                            ? `ผู้สืบทอด: ${linkedSuccessors.map((s) => s.candidateName).join(", ")}`
                            : "คลิกดูรายละเอียดเพื่อดูรายชื่อผู้สืบทอด"
                        }
                      >
                        <Badge variant={actualCount > 0 ? "primary" : "neutral"}>
                          {actualCount} คน
                        </Badge>
                      </Tooltip>
                    </TableCell>
                    <TableCell className="text-center">
                      <Tooltip title={covMeta.label} content={covMeta.hint}>
                        <Badge variant={covMeta.variant} dot>
                          {covMeta.label}
                        </Badge>
                      </Tooltip>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center justify-center gap-1">
                        <Tooltip content="ดูรายละเอียดและรายชื่อผู้สืบทอดตำแหน่ง">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => setViewTarget(item)}
                            className="h-8 w-8 p-0"
                          >
                            <Eye className="h-3.5 w-3.5 text-[#64748B]" />
                          </Button>
                        </Tooltip>
                        <Tooltip content="แก้ไขข้อมูลตำแหน่งและความเสี่ยง">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => openEditModal(item)}
                            className="h-8 w-8 p-0"
                          >
                            <Pencil className="h-3.5 w-3.5 text-[#64748B]" />
                          </Button>
                        </Tooltip>
                        <Tooltip content="ลบตำแหน่งสำคัญ">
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
      {/* Create / Edit Key Position Modal                                 */}
      {/* ---------------------------------------------------------------- */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={
          editing
            ? `แก้ไขตำแหน่งสำคัญ — ${editing.code}`
            : "เพิ่มตำแหน่งสำคัญขององค์กร (Key Position)"
        }
        description="เชื่อมโยงตำแหน่งจากฐานข้อมูล HRM พร้อมประเมินระดับความสำคัญและความเสี่ยงตำแหน่งว่าง"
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
              disabled={!title.trim() || !dept.trim()}
            >
              {editing ? "บันทึกการแก้ไข" : "บันทึกตำแหน่ง"}
            </Button>
          </div>
        }
      >
        <div className="space-y-4 text-xs">
          {/* Quick import from HRM Positions */}
          {!editing && (
            <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 space-y-2">
              <div className="flex items-center gap-1.5 font-semibold text-[#1E293B]">
                <Sparkles className="h-3.5 w-3.5 text-[#2563EB]" />
                <span>ดึงข้อมูลจากทะเบียนตำแหน่งในระบบ HRM (คลิกเพื่อเติมอัตโนมัติ):</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {HRM_POSITIONS_REF.slice(0, 8).map((pos) => (
                  <button
                    key={pos.id}
                    type="button"
                    onClick={() => handleImportFromHrmPosition(pos.code)}
                    className="rounded-lg border border-[#CBD5E1] bg-white px-2.5 py-1 text-[11px] font-medium text-[#334155] hover:border-[#2563EB] hover:text-[#2563EB]"
                  >
                    {pos.title} ({pos.jobGrade})
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Code & Title */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Input
              label="รหัสตำแหน่งสำคัญ"
              required
              value={formCode}
              onChange={(e) => setFormCode(e.target.value)}
            />
            <div className="sm:col-span-2">
              <Input
                label="ชื่อตำแหน่งสำคัญ (Key Position Title)"
                required
                placeholder="เช่น Head of Data Engineering"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>
          </div>

          {/* Department, Job Grade, Incumbent */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Select
              label="แผนก / หน่วยงาน"
              required
              searchable
              value={dept}
              onChange={setDept}
              options={[
                ...HRM_DEPARTMENTS_REF.map((d) => ({ value: d.name, label: d.name })),
                ...(!HRM_DEPARTMENTS_REF.some((d) => d.name === dept) && dept
                  ? [{ value: dept, label: dept }]
                  : []),
              ]}
            />
            <Select
              label="Job Grade"
              required
              value={grade}
              onChange={setGrade}
              options={[
                "JG-05",
                "JG-06",
                "JG-07",
                "JG-08",
                "JG-09",
                "JG-10",
              ].map((g) => ({ value: g, label: g }))}
            />
            <Input
              label="ผู้ดำรงตำแหน่งปัจจุบัน"
              placeholder="เว้นว่างหากตำแหน่งยังว่าง"
              value={incumbent}
              onChange={(e) => setIncumbent(e.target.value)}
            />
          </div>

          {/* Criticality, Vacancy Risk, Coverage Status */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Select
              label="ระดับความสำคัญต่อองค์กร"
              required
              value={criticality}
              onChange={(v) => setCriticality(v as CriticalityLevel)}
              options={[
                { value: "critical", label: "ระดับ 1: วิกฤตสูงสุด" },
                { value: "high", label: "ระดับ 2: สำคัญสูง" },
                { value: "medium", label: "ระดับ 3: สำคัญปานกลาง" },
              ]}
            />
            <Select
              label="ความเสี่ยงที่จะว่างลง (Vacancy Risk)"
              required
              value={vacancyRisk}
              onChange={(v) => setVacancyRisk(v as VacancyRisk)}
              options={[
                { value: "low", label: "ความเสี่ยงต่ำ (Low)" },
                { value: "medium", label: "ปานกลาง (Medium)" },
                { value: "high", label: "เสี่ยงว่างสูง (High)" },
              ]}
            />
            <Select
              label="สถานะความพร้อมผู้สืบทอด"
              value={coverageStatus}
              onChange={(v) => setCoverageStatus(v as PositionCoverageStatus)}
              options={[
                { value: "covered", label: "มีผู้สืบทอดครบ" },
                { value: "at-risk", label: "เสี่ยงขาดช่วง" },
                { value: "vacant", label: "ตำแหน่งว่าง" },
              ]}
            />
          </div>

          {/* Progressive Disclosure: Vacancy Reason & Business Impact */}
          <div className="rounded-xl border border-[#E2E8F0] bg-white">
            <button
              type="button"
              onClick={() => setShowOptionalDetails((prev) => !prev)}
              className="flex w-full items-center justify-between px-3.5 py-2.5 text-left text-xs font-semibold text-[#334155] hover:bg-[#F8FAFC]"
            >
              <span>ข้อมูลเพิ่มเติม (สาเหตุความเสี่ยงว่างลง &amp; ผลกระทบต่อธุรกิจ)</span>
              <span className="text-[#2563EB]">
                {showOptionalDetails ? "ซ่อน" : "+ แสดงเพิ่มเติม"}
              </span>
            </button>
            {showOptionalDetails && (
              <div className="grid grid-cols-1 gap-3 border-t border-[#E2E8F0] p-3.5 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label className="block font-semibold text-[#334155]">
                    สาเหตุความเสี่ยงว่างลง (Vacancy Risk Reason)
                  </label>
                  <textarea
                    rows={2}
                    value={vacancyReason}
                    onChange={(e) => setVacancyReason(e.target.value)}
                    placeholder="เช่น ผู้ดำรงตำแหน่งเตรียมเกษียณใน 18 เดือน, ตลาดแข่งขันสูง หรือเตรียมปรับเลื่อนขึ้น..."
                    className="w-full rounded-xl border border-[#E2E8F0] p-3 text-xs text-[#1E293B] focus:border-[#2563EB] focus:outline-hidden"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block font-semibold text-[#334155]">
                    ผลกระทบต่อธุรกิจหากตำแหน่งว่าง (Business Impact)
                  </label>
                  <textarea
                    rows={2}
                    value={businessImpact}
                    onChange={(e) => setBusinessImpact(e.target.value)}
                    placeholder="เช่น กระทบการส่งมอบโปรเจกต์หลัก ลูกค้ารายใหญ่ หรือมาตรฐาน SLA ของฝ่าย..."
                    className="w-full rounded-xl border border-[#E2E8F0] p-3 text-xs text-[#1E293B] focus:border-[#2563EB] focus:outline-hidden"
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      </Modal>

      {/* ---------------------------------------------------------------- */}
      {/* View Detail & Successors Modal                                   */}
      {/* ---------------------------------------------------------------- */}
      <Modal
        open={Boolean(viewTarget)}
        onClose={() => setViewTarget(null)}
        title={viewTarget ? `${viewTarget.code} — ${viewTarget.positionTitle}` : "รายละเอียดตำแหน่งสำคัญ"}
        description={
          viewTarget ? `${viewTarget.department} • ${viewTarget.jobGrade}` : undefined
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
                <div className="text-[#64748B]">ระดับความสำคัญ</div>
                <div className="mt-1">
                  <Badge variant={CRIT_META[viewTarget.criticality].variant}>
                    {CRIT_META[viewTarget.criticality].label}
                  </Badge>
                </div>
              </div>
              <div>
                <div className="text-[#64748B]">ความเสี่ยงว่าง</div>
                <div className="mt-1">
                  <Badge variant={RISK_META[viewTarget.vacancyRisk].variant}>
                    {RISK_META[viewTarget.vacancyRisk].label}
                  </Badge>
                </div>
              </div>
              <div>
                <div className="text-[#64748B]">สถานะความพร้อม</div>
                <div className="mt-1">
                  <Badge variant={COVERAGE_META[viewTarget.status].variant} dot>
                    {COVERAGE_META[viewTarget.status].label}
                  </Badge>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-[#E2E8F0] p-4 space-y-2.5">
              <div>
                <span className="text-[#64748B] block">ผู้ดำรงตำแหน่งปัจจุบัน:</span>
                <div className="mt-0.5 font-semibold text-[#1E293B]">
                  {viewTarget.incumbentName}
                </div>
              </div>
              {viewTarget.vacancyReason && (
                <div className="pt-2 border-t border-[#EEF2F6]">
                  <span className="flex items-center gap-1 text-[#64748B]">
                    <AlertTriangle className="h-3.5 w-3.5 text-amber-600" />
                    <span>สาเหตุความเสี่ยงว่างลง:</span>
                  </span>
                  <p className="mt-0.5 text-[#334155]">{viewTarget.vacancyReason}</p>
                </div>
              )}
              {viewTarget.businessImpact && (
                <div className="pt-2 border-t border-[#EEF2F6]">
                  <span className="text-[#64748B] block">ผลกระทบต่อธุรกิจ:</span>
                  <p className="mt-0.5 text-[#334155]">{viewTarget.businessImpact}</p>
                </div>
              )}
            </div>

            {/* Linked Successors */}
            <div className="rounded-xl border border-[#E2E8F0] p-4 space-y-2">
              <div className="flex items-center gap-1.5 font-semibold text-[#1E293B]">
                <Users className="h-3.5 w-3.5 text-[#2563EB]" />
                <span>รายชื่อผู้สืบทอดตำแหน่งที่วางแผนไว้ ({viewLinkedSuccessors.length} คน)</span>
              </div>
              {viewLinkedSuccessors.length === 0 ? (
                <div className="text-[#94A3B8]">
                  ยังไม่มีรายชื่อผู้สืบทอดเชื่อมโยงในแท็บ Successors
                </div>
              ) : (
                <div className="space-y-1.5">
                  {viewLinkedSuccessors.map((s) => (
                    <div
                      key={s.id}
                      className="flex items-center justify-between rounded-lg border border-[#EEF2F6] bg-[#F8FAFC] px-3 py-2"
                    >
                      <div>
                        <span className="font-semibold text-[#1E293B]">
                          อันดับ {s.rank}: {s.candidateName}
                        </span>
                        <div className="text-[11px] text-[#64748B]">{s.currentPosition}</div>
                      </div>
                      <div className="text-right">
                        <Badge variant={s.readiness === "ready-now" ? "success" : "primary"}>
                          {READINESS_LABELS[s.readiness] ?? s.readiness} ({s.readinessScore}%)
                        </Badge>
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
        title="ยืนยันการลบตำแหน่งสำคัญ"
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
              คุณต้องการลบตำแหน่งสำคัญ <strong>{deleteTarget.positionTitle}</strong> (
              {deleteTarget.code}) ใช่หรือไม่?
            </p>
          </div>
        )}
      </Modal>
    </div>
  );
}
