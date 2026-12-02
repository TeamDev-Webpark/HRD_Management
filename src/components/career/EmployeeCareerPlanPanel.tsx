"use client";

import { useMemo, useState } from "react";
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Eye,
  FolderOpen,
  GitBranch,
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
  CareerPathItem,
  CareerReadinessChecklist,
  CareerReadinessStatus,
  CareerRequirementItem,
  CareerTrackType,
  EmployeeCareerPlanItem,
} from "@/data/mock/careerPathData";
import { HRM_EMPLOYEES_REF } from "@/data/mock/hrmReference";

interface EmployeeCareerPlanPanelProps {
  items: EmployeeCareerPlanItem[];
  careerPaths?: CareerPathItem[];
  requirements?: CareerRequirementItem[];
  onChange: (items: EmployeeCareerPlanItem[]) => void;
  onNotify: (message: string) => void;
}

const PAGE_SIZE = 6;

const STATUS_META: Record<
  CareerReadinessStatus,
  { label: string; variant: "success" | "primary" | "warning" }
> = {
  "ready-now": { label: "พร้อมเลื่อนระดับ", variant: "success" },
  developing: { label: "กำลังเตรียมความพร้อม", variant: "primary" },
  exploring: { label: "สำรวจเส้นทาง", variant: "warning" },
};

const TIMEFRAME_OPTIONS = [
  { value: "ภายใน 6 เดือน", label: "ภายใน 6 เดือน (เร่งด่วน / Ready Soon)" },
  { value: "ภายใน 12 เดือน", label: "ภายใน 12 เดือน (1 ปี)" },
  { value: "ภายใน 18 เดือน", label: "ภายใน 18 เดือน (1.5 ปี)" },
  { value: "ภายใน 24 เดือน", label: "ภายใน 24 เดือน (2 ปี)" },
];

const DEFAULT_CHECKLIST: CareerReadinessChecklist = {
  tenureMet: false,
  perfMet: false,
  skillsMet: false,
  certMet: false,
};

function computeChecklistReadiness(c: CareerReadinessChecklist): number {
  const count = [c.tenureMet, c.perfMet, c.skillsMet, c.certMet].filter(Boolean).length;
  return count * 25;
}

export function EmployeeCareerPlanPanel({
  items,
  careerPaths = [],
  requirements = [],
  onChange,
  onNotify,
}: EmployeeCareerPlanPanelProps) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | CareerReadinessStatus>("all");
  const [trackFilter, setTrackFilter] = useState<"all" | CareerTrackType>("all");
  const [page, setPage] = useState(1);

  // Update Readiness & Checklist Modal state
  const [selectedUpdate, setSelectedUpdate] = useState<EmployeeCareerPlanItem | null>(null);
  const [formReadiness, setFormReadiness] = useState<number>(80);
  const [formTimeframe, setFormTimeframe] = useState("ภายใน 12 เดือน");
  const [formTargetPos, setFormTargetPos] = useState("");
  const [formMentor, setFormMentor] = useState("");
  const [formChecklist, setFormChecklist] = useState<CareerReadinessChecklist>(DEFAULT_CHECKLIST);
  const [formGap, setFormGap] = useState("");
  const [formMentorNotes, setFormMentorNotes] = useState("");

  // Create New Career Plan Modal state
  const [createOpen, setCreateOpen] = useState(false);
  const [newEmpCode, setNewEmpCode] = useState(HRM_EMPLOYEES_REF[0].employeeCode);
  const [newCurrentPos, setNewCurrentPos] = useState(
    `${HRM_EMPLOYEES_REF[0].position} (${HRM_EMPLOYEES_REF[0].jobGrade})`
  );
  const [newDept, setNewDept] = useState(HRM_EMPLOYEES_REF[0].department);
  const [newPathCode, setNewPathCode] = useState(careerPaths[0]?.code ?? "");
  const [newTrackType, setNewTrackType] = useState<CareerTrackType>(
    careerPaths[0]?.trackType ?? "Management"
  );
  const [newTargetPos, setNewTargetPos] = useState("");
  const [newTimeframe, setNewTimeframe] = useState("ภายใน 12 เดือน");
  const [newMentor, setNewMentor] = useState(HRM_EMPLOYEES_REF[0].managerName);
  const [newLinkedIdp, setNewLinkedIdp] = useState("");
  const [newGap, setNewGap] = useState("");

  // View Detail & Delete Modals
  const [viewTarget, setViewTarget] = useState<EmployeeCareerPlanItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<EmployeeCareerPlanItem | null>(null);
  const [showOptionalFields, setShowOptionalFields] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (statusFilter !== "all" && item.status !== statusFilter) return false;
      if (trackFilter !== "all" && item.trackType !== trackFilter) return false;
      if (!q) return true;
      return (
        item.code.toLowerCase().includes(q) ||
        item.employeeName.toLowerCase().includes(q) ||
        item.employeeCode.toLowerCase().includes(q) ||
        item.currentPosition.toLowerCase().includes(q) ||
        item.targetPosition.toLowerCase().includes(q) ||
        item.department.toLowerCase().includes(q)
      );
    });
  }, [items, search, statusFilter, trackFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paged = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  // Selected career path object in Create Modal
  const selectedCreatePath = useMemo(
    () => careerPaths.find((p) => p.code === newPathCode) ?? null,
    [careerPaths, newPathCode]
  );

  // Matching requirement for update or view modal
  const findRequirementFor = (item: EmployeeCareerPlanItem | null) => {
    if (!item) return null;
    return (
      requirements.find(
        (r) =>
          r.toPosition.toLowerCase().includes(item.targetPosition.split("(")[0].trim().toLowerCase()) ||
          r.fromPosition.toLowerCase().includes(item.currentPosition.split("(")[0].trim().toLowerCase())
      ) ?? null
    );
  };

  const updateMatchedReq = useMemo(
    () => findRequirementFor(selectedUpdate),
    [selectedUpdate, requirements]
  );
  const viewMatchedReq = useMemo(
    () => findRequirementFor(viewTarget),
    [viewTarget, requirements]
  );

  const openUpdate = (item: EmployeeCareerPlanItem) => {
    setSelectedUpdate(item);
    setFormReadiness(item.readiness);
    setFormTimeframe(item.timeframe);
    setFormTargetPos(item.targetPosition);
    setFormMentor(item.mentorName);
    setFormChecklist(item.checklist ?? DEFAULT_CHECKLIST);
    setFormGap(item.gapToTarget ?? "");
    setFormMentorNotes(item.mentorNotes ?? "");
  };

  const handleToggleCheckItem = (key: keyof CareerReadinessChecklist) => {
    const next = { ...formChecklist, [key]: !formChecklist[key] };
    setFormChecklist(next);
    setFormReadiness(computeChecklistReadiness(next));
  };

  const handleSaveUpdate = () => {
    if (!selectedUpdate || !formTargetPos.trim()) return;
    const pct = Math.min(100, Math.max(0, formReadiness));
    const nextStatus: CareerReadinessStatus =
      pct >= 90 ? "ready-now" : pct >= 65 ? "developing" : "exploring";

    onChange(
      items.map((row) =>
        row.id === selectedUpdate.id
          ? {
              ...row,
              targetPosition: formTargetPos.trim(),
              timeframe: formTimeframe,
              mentorName: formMentor.trim() || row.mentorName,
              readiness: pct,
              checklist: formChecklist,
              gapToTarget: formGap.trim() || undefined,
              mentorNotes: formMentorNotes.trim() || undefined,
              status: nextStatus,
            }
          : row
      )
    );
    onNotify(
      `อัปเดตความพร้อมแผนอาชีพของ ${selectedUpdate.employeeName} (${pct}%) เรียบร้อยแล้ว`
    );
    setSelectedUpdate(null);
  };

  const openCreateModal = () => {
    const defaultEmp = HRM_EMPLOYEES_REF[0];
    const defaultPath = careerPaths[0];
    setNewEmpCode(defaultEmp.employeeCode);
    setNewCurrentPos(`${defaultEmp.position} (${defaultEmp.jobGrade})`);
    setNewDept(defaultEmp.department);
    setNewMentor(defaultEmp.managerName || "หัวหน้างาน");
    setNewPathCode(defaultPath?.code ?? "");
    setNewTrackType(defaultPath?.trackType ?? "Management");
    setNewTargetPos(defaultPath?.steps[defaultPath.steps.length - 1] ?? "");
    setNewTimeframe("ภายใน 12 เดือน");
    setNewLinkedIdp("");
    setNewGap("");
    setCreateOpen(true);
  };

  const handleCreatePlan = () => {
    const emp = HRM_EMPLOYEES_REF.find((e) => e.employeeCode === newEmpCode);
    if (!emp || !newTargetPos.trim()) return;
    const nextNum = String(items.length + 1).padStart(2, "0");

    const created: EmployeeCareerPlanItem = {
      id: `ECP-${Date.now()}`,
      code: `CPL-69-${nextNum}`,
      employeeCode: emp.employeeCode,
      employeeName: emp.name,
      department: emp.department,
      careerPathCode: newPathCode || undefined,
      currentPosition: newCurrentPos.trim(),
      targetPosition: newTargetPos.trim(),
      trackType: newTrackType,
      timeframe: newTimeframe,
      readiness: 25,
      checklist: { tenureMet: true, perfMet: false, skillsMet: false, certMet: false },
      gapToTarget: newGap.trim() || undefined,
      mentorName: newMentor.trim() || emp.managerName || "หัวหน้างาน",
      linkedIdpCode: newLinkedIdp.trim() || undefined,
      status: "exploring",
    };

    onChange([created, ...items]);
    onNotify(`สร้างแผนเส้นทางอาชีพ (${created.code}) ให้ ${created.employeeName} เรียบร้อยแล้ว`);
    setCreateOpen(false);
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    onChange(items.filter((row) => row.id !== deleteTarget.id));
    onNotify(`ลบแผนเส้นทางอาชีพของ ${deleteTarget.employeeName} เรียบร้อยแล้ว`);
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
            placeholder="ค้นหาพนักงาน, รหัส, ตำแหน่งปัจจุบัน หรือเป้าหมาย..."
            className="w-full sm:w-72"
          />
          <Select
            aria-label="กรองตามสถานะความพร้อม"
            value={statusFilter}
            onChange={(v) => {
              setStatusFilter(v as "all" | CareerReadinessStatus);
              setPage(1);
            }}
            options={[
              { value: "all", label: "สถานะ: ทั้งหมด" },
              { value: "ready-now", label: "พร้อมเลื่อนระดับ" },
              { value: "developing", label: "กำลังเตรียมความพร้อม" },
              { value: "exploring", label: "สำรวจเส้นทาง" },
            ]}
            className="w-48"
          />
          <Select
            aria-label="กรองตามสายการเติบโต"
            value={trackFilter}
            onChange={(v) => {
              setTrackFilter(v as "all" | CareerTrackType);
              setPage(1);
            }}
            options={[
              { value: "all", label: "สายอาชีพ: ทั้งหมด" },
              { value: "Management", label: "Management Track" },
              { value: "Specialist", label: "Specialist Track" },
              { value: "Dual", label: "Dual Track" },
            ]}
            className="w-44"
          />
        </div>
        <Button
          variant="primary"
          leftIcon={<Plus className="h-4 w-4" />}
          onClick={openCreateModal}
        >
          สร้างแผนอาชีพพนักงาน
        </Button>
      </div>

      {/* Table */}
      {paged.length === 0 ? (
        <EmptyState
          icon={<FolderOpen className="h-6 w-6" />}
          title="ไม่พบแผนเส้นทางอาชีพพนักงาน"
          description="ลองปรับคำค้นหาหรือสร้างแผนเส้นทางอาชีพให้พนักงาน"
        />
      ) : (
        <TableContainer>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[20%]">พนักงาน / แผนก</TableHead>
                <TableHead className="w-[30%]">ตำแหน่งปัจจุบัน → เป้าหมาย</TableHead>
                <TableHead className="w-[14%]">ความพร้อม</TableHead>
                <TableHead className="w-[11%] text-center">ระยะเวลา</TableHead>
                <TableHead className="w-[13%] text-center">สถานะ</TableHead>
                <TableHead className="w-[12%] text-center">จัดการ</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paged.map((item) => {
                const sMeta = STATUS_META[item.status];
                const checklistDone = item.checklist
                  ? [
                      item.checklist.tenureMet,
                      item.checklist.perfMet,
                      item.checklist.skillsMet,
                      item.checklist.certMet,
                    ].filter(Boolean).length
                  : null;

                return (
                  <TableRow key={item.id}>
                    <TableCell>
                      <div className="flex items-center gap-1.5">
                        <span className="inline-block rounded-md bg-[#F1F5F9] px-1.5 py-0.5 font-mono text-[11px] font-semibold text-[#475569]">
                          {item.code}
                        </span>
                        <span className="font-semibold text-[#1E293B]">{item.employeeName}</span>
                      </div>
                      <div className="mt-1 text-xs text-[#64748B]">{item.department}</div>
                      {item.linkedIdpCode && (
                        <div className="mt-0.5 text-[11px] text-[#2563EB]">
                          เชื่อมโยง {item.linkedIdpCode}
                        </div>
                      )}
                    </TableCell>

                    <TableCell>
                      <div className="flex flex-wrap items-center gap-1 text-xs font-medium text-[#334155]">
                        <span>{item.currentPosition}</span>
                        <ArrowRight className="h-3.5 w-3.5 text-[#2563EB]" />
                        <span className="font-semibold text-[#2563EB]">{item.targetPosition}</span>
                      </div>
                      <div className="mt-1 text-[11px] text-[#64748B]">
                        Mentor: {item.mentorName} • {item.trackType} Track
                      </div>
                      {item.gapToTarget && (
                        <div className="mt-0.5 text-[11px] text-[#94A3B8] line-clamp-1">
                          {item.gapToTarget}
                        </div>
                      )}
                    </TableCell>

                    <TableCell>
                      <Tooltip
                        className="block w-full"
                        content={`ความพร้อมตามเกณฑ์เลื่อนระดับ ${item.readiness}%`}
                      >
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-[11px] text-[#64748B]">
                              {checklistDone !== null ? `${checklistDone}/4 เกณฑ์` : "ความพร้อม"}
                            </span>
                            <span className="font-semibold text-[#1E293B]">{item.readiness}%</span>
                          </div>
                          <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#E2E8F0]">
                            <div
                              className={`h-full rounded-full ${
                                item.readiness >= 90 ? "bg-emerald-500" : "bg-[#2563EB]"
                              }`}
                              style={{ width: `${item.readiness}%` }}
                            />
                          </div>
                        </div>
                      </Tooltip>
                    </TableCell>

                    <TableCell className="text-center text-xs font-medium text-[#475569]">
                      {item.timeframe}
                    </TableCell>

                    <TableCell className="text-center">
                      <Tooltip
                        content={
                          item.status === "ready-now"
                            ? "ความพร้อม ≥ 90% ผ่านเกณฑ์พร้อมพิจารณาเลื่อนระดับแล้ว"
                            : item.status === "developing"
                              ? "กำลังพัฒนาสมรรถนะและประสบการณ์ตามแผน IDP"
                              : "อยู่ในช่วงสำรวจเส้นทางและเตรียมความพร้อมเบื้องต้น"
                        }
                      >
                        <Badge variant={sMeta.variant} dot>
                          {sMeta.label}
                        </Badge>
                      </Tooltip>
                    </TableCell>

                    <TableCell>
                      <div className="flex items-center justify-center gap-1">
                        <Tooltip content="ดูรายละเอียดแผนอาชีพและเกณฑ์เลื่อนระดับ">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => setViewTarget(item)}
                            className="h-8 w-8 p-0"
                          >
                            <Eye className="h-3.5 w-3.5 text-[#64748B]" />
                          </Button>
                        </Tooltip>
                        <Tooltip content="อัปเดตความพร้อมและตรวจ Checklist เกณฑ์เลื่อนระดับ">
                          <Button
                            size="sm"
                            variant="outline"
                            leftIcon={<Pencil className="h-3 w-3" />}
                            onClick={() => openUpdate(item)}
                            className="h-8 px-2.5 text-xs"
                          >
                            อัปเดต
                          </Button>
                        </Tooltip>
                        <Tooltip content="ลบแผนอาชีพ">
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
      {/* Update Readiness & Promotion Checklist Modal                     */}
      {/* ---------------------------------------------------------------- */}
      <Modal
        open={Boolean(selectedUpdate)}
        onClose={() => setSelectedUpdate(null)}
        title="อัปเดตความพร้อมแผนเส้นทางอาชีพ"
        description={
          selectedUpdate
            ? `${selectedUpdate.employeeName} (${selectedUpdate.currentPosition}) → ${selectedUpdate.targetPosition}`
            : undefined
        }
        size="lg"
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setSelectedUpdate(null)}>
              ยกเลิก
            </Button>
            <Button
              variant="primary"
              leftIcon={<CheckCircle2 className="h-4 w-4" />}
              onClick={handleSaveUpdate}
              disabled={!formTargetPos.trim()}
            >
              บันทึกความพร้อม ({formReadiness}%)
            </Button>
          </div>
        }
      >
        {selectedUpdate && (
          <div className="space-y-4 text-xs">
            {/* Reference Career Requirement */}
            {updateMatchedReq && (
              <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 space-y-1.5">
                <div className="flex items-center gap-1.5 font-semibold text-[#1E293B]">
                  <Award className="h-3.5 w-3.5 text-[#2563EB]" />
                  <span>เกณฑ์มาตรฐานสำหรับเลื่อนสู่ {updateMatchedReq.toPosition}:</span>
                </div>
                <div className="text-[#475569]">
                  อายุงาน ≥ {updateMatchedReq.minTenureYears} ปี • ผลงาน{" "}
                  {updateMatchedReq.minPerfGrade} • สมรรถนะ: {updateMatchedReq.requiredSkills} •
                  ใบรับรอง: {updateMatchedReq.requiredCert}
                </div>
              </div>
            )}

            {/* Readiness Checklist (4 Dimensions) */}
            <div className="space-y-2 rounded-xl border border-[#E2E8F0] p-3.5">
              <div className="flex items-center justify-between">
                <label className="font-semibold text-[#1E293B]">
                  ตรวจสอบความพร้อมตามเกณฑ์ 4 ด้าน (Readiness Checklist)
                </label>
                <span className="text-[11px] text-[#64748B]">
                  ติ๊กเพื่อคำนวณความพร้อมเบื้องต้นอัตโนมัติ
                </span>
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {[
                  { key: "tenureMet" as const, label: "1. อายุงานในตำแหน่งปัจจุบันถึงเกณฑ์" },
                  { key: "perfMet" as const, label: "2. ผลประเมินผลงาน (Performance) ผ่านเกณฑ์" },
                  { key: "skillsMet" as const, label: "3. สมรรถนะ (Competency) ผ่านตามเป้าหมาย" },
                  { key: "certMet" as const, label: "4. ใบรับรอง / หลักสูตรบังคับครบถ้วน" },
                ].map((chk) => (
                  <label
                    key={chk.key}
                    className={`flex items-center gap-2 rounded-lg border p-2.5 cursor-pointer transition-colors ${
                      formChecklist[chk.key]
                        ? "border-emerald-200 bg-emerald-50/60 text-emerald-900 font-medium"
                        : "border-[#E2E8F0] bg-white text-[#475569] hover:bg-[#F8FAFC]"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={formChecklist[chk.key]}
                      onChange={() => handleToggleCheckItem(chk.key)}
                      className="rounded border-[#CBD5E1] text-[#2563EB] focus:ring-0"
                    />
                    <span>{chk.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Readiness Slider */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="font-semibold text-[#334155]">
                  เปอร์เซ็นต์ความพร้อมโดยรวม <span className="text-[#DC2626]">*</span>
                </label>
                <span className="text-sm font-bold text-[#2563EB]">{formReadiness}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                step={1}
                value={formReadiness}
                onChange={(e) => setFormReadiness(Number(e.target.value))}
                className="w-full accent-[#2563EB]"
              />
            </div>

            {/* Target Position, Timeframe & Mentor */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <Input
                label="ตำแหน่งเป้าหมาย"
                required
                value={formTargetPos}
                onChange={(e) => setFormTargetPos(e.target.value)}
              />
              <Select
                label="ระยะเวลาเป้าหมาย"
                value={formTimeframe}
                onChange={setFormTimeframe}
                options={TIMEFRAME_OPTIONS}
              />
              <Input
                label="พี่เลี้ยง (Mentor)"
                value={formMentor}
                onChange={(e) => setFormMentor(e.target.value)}
              />
            </div>

            {/* Progressive Disclosure: Gap & Mentor Notes */}
            <div className="rounded-xl border border-[#E2E8F0] bg-white">
              <button
                type="button"
                onClick={() => setShowOptionalFields((prev) => !prev)}
                className="flex w-full items-center justify-between px-3.5 py-2.5 text-left text-xs font-semibold text-[#334155] hover:bg-[#F8FAFC]"
              >
                <span>ข้อมูลเพิ่มเติม (Gap ที่ต้องพัฒนา &amp; ความเห็นจาก Mentor)</span>
                <span className="text-[#2563EB]">
                  {showOptionalFields ? "ซ่อน" : "+ แสดงเพิ่มเติม"}
                </span>
              </button>
              {showOptionalFields && (
                <div className="grid grid-cols-1 gap-3 border-t border-[#E2E8F0] p-3.5 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <label className="block font-semibold text-[#334155]">
                      สิ่งที่ยังต้องพัฒนา (Gap to Target Role)
                    </label>
                    <textarea
                      rows={2}
                      value={formGap}
                      onChange={(e) => setFormGap(e.target.value)}
                      placeholder="ระบุทักษะหรือประสบการณ์ที่ยังขาดเพื่อเตรียมเข้าแผน IDP..."
                      className="w-full rounded-xl border border-[#E2E8F0] p-3 text-xs text-[#1E293B] focus:border-[#2563EB] focus:outline-hidden"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="block font-semibold text-[#334155]">
                      ความเห็นและคำแนะนำจาก Mentor
                    </label>
                    <textarea
                      rows={2}
                      value={formMentorNotes}
                      onChange={(e) => setFormMentorNotes(e.target.value)}
                      placeholder="บันทึกพัฒนาการและคำแนะนำในการเตรียมตัวเลื่อนระดับ..."
                      className="w-full rounded-xl border border-[#E2E8F0] p-3 text-xs text-[#1E293B] focus:border-[#2563EB] focus:outline-hidden"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>

      {/* ---------------------------------------------------------------- */}
      {/* Create New Employee Career Plan Modal                            */}
      {/* ---------------------------------------------------------------- */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="สร้างแผนเส้นทางอาชีพพนักงาน (Career Plan)"
        description="ดึงข้อมูลพนักงานจาก HRM และเชื่อมโยงกับ Career Ladder ขององค์กร"
        size="lg"
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setCreateOpen(false)}>
              ยกเลิก
            </Button>
            <Button
              variant="primary"
              leftIcon={<CheckCircle2 className="h-4 w-4" />}
              onClick={handleCreatePlan}
              disabled={!newEmpCode || !newTargetPos.trim()}
            >
              บันทึกแผนเส้นทางอาชีพ
            </Button>
          </div>
        }
      >
        <div className="space-y-4 text-xs">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Select
              label="เลือกพนักงาน (Employee)"
              required
              searchable
              searchPlaceholder="ค้นหาชื่อ หรือรหัสพนักงาน..."
              value={newEmpCode}
              onChange={(code) => {
                setNewEmpCode(code);
                const emp = HRM_EMPLOYEES_REF.find((e) => e.employeeCode === code);
                if (emp) {
                  setNewCurrentPos(`${emp.position} (${emp.jobGrade})`);
                  setNewDept(emp.department);
                  setNewMentor(emp.managerName || "หัวหน้างาน");
                }
              }}
              options={HRM_EMPLOYEES_REF.map((e) => ({
                value: e.employeeCode,
                label: `${e.name} (${e.employeeCode}) — ${e.position}`,
              }))}
            />
            <Input label="แผนกสังกัด (ดึงจาก HRM)" value={newDept} disabled />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Input
              label="ตำแหน่งปัจจุบัน (ดึงจาก HRM)"
              value={newCurrentPos}
              onChange={(e) => setNewCurrentPos(e.target.value)}
            />
            {careerPaths.length > 0 && (
              <Select
                label="อ้างอิงเส้นทางอาชีพ (Career Ladder)"
                searchable
                value={newPathCode}
                onChange={(code) => {
                  setNewPathCode(code);
                  const path = careerPaths.find((p) => p.code === code);
                  if (path) {
                    setNewTrackType(path.trackType);
                    if (path.steps.length > 0) {
                      setNewTargetPos(path.steps[path.steps.length - 1]);
                    }
                  }
                }}
                options={careerPaths.map((p) => ({
                  value: p.code,
                  label: `${p.code} — ${p.trackName} (${p.trackType})`,
                }))}
              />
            )}
          </div>

          {/* Quick step pick from selected Career Path */}
          {selectedCreatePath && selectedCreatePath.steps.length > 0 && (
            <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 space-y-1.5">
              <div className="flex items-center gap-1.5 font-semibold text-[#1E293B]">
                <GitBranch className="h-3.5 w-3.5 text-[#2563EB]" />
                <span>คลิกเลือกตำแหน่งเป้าหมายจากเส้นทาง {selectedCreatePath.trackName}:</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {selectedCreatePath.steps.map((step) => (
                  <button
                    key={step}
                    type="button"
                    onClick={() => setNewTargetPos(step)}
                    className={`rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                      newTargetPos === step
                        ? "border-[#2563EB] bg-[#EFF6FF] text-[#1D4ED8]"
                        : "border-[#CBD5E1] bg-white text-[#334155] hover:border-[#2563EB]"
                    }`}
                  >
                    {step}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Input
              label="ตำแหน่งเป้าหมาย (Target Role)"
              required
              placeholder="เช่น Engineering Team Lead (JG-07)"
              value={newTargetPos}
              onChange={(e) => setNewTargetPos(e.target.value)}
            />
            <Select
              label="สายการเติบโต (Track)"
              value={newTrackType}
              onChange={(v) => setNewTrackType(v as CareerTrackType)}
              options={[
                { value: "Management", label: "Management Track" },
                { value: "Specialist", label: "Specialist Track" },
                { value: "Dual", label: "Dual Track" },
              ]}
            />
            <Select
              label="ระยะเวลาเป้าหมาย"
              value={newTimeframe}
              onChange={setNewTimeframe}
              options={TIMEFRAME_OPTIONS}
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Input
              label="พี่เลี้ยง (Mentor / Sponsor)"
              value={newMentor}
              onChange={(e) => setNewMentor(e.target.value)}
            />
            <Input
              label="รหัสแผน IDP ที่เชื่อมโยง (ถ้ามี)"
              placeholder="เช่น IDP-69-01"
              value={newLinkedIdp}
              onChange={(e) => setNewLinkedIdp(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <label className="block font-semibold text-[#334155]">
              สิ่งที่ต้องพัฒนาเพิ่มเติม (Development Focus / Gap)
            </label>
            <textarea
              rows={2}
              value={newGap}
              onChange={(e) => setNewGap(e.target.value)}
              placeholder="ระบุทักษะหรือประสบการณ์ที่ต้องเตรียมพร้อมก่อนเลื่อนตำแหน่ง..."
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
        title={viewTarget ? `แผนเส้นทางอาชีพ — ${viewTarget.code}` : "แผนเส้นทางอาชีพ"}
        description={
          viewTarget
            ? `${viewTarget.employeeName} (${viewTarget.employeeCode}) • ${viewTarget.department}`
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
                  openUpdate(target);
                }}
              >
                อัปเดตความพร้อม
              </Button>
            )}
          </div>
        }
      >
        {viewTarget && (
          <div className="space-y-4 text-xs">
            <div className="rounded-xl border border-[#EEF2F6] bg-[#F8FAFC] p-4 space-y-2">
              <div className="flex items-center justify-between">
                <Badge variant={STATUS_META[viewTarget.status].variant} dot>
                  {STATUS_META[viewTarget.status].label}
                </Badge>
                <span className="font-bold text-sm text-[#2563EB]">
                  ความพร้อม {viewTarget.readiness}%
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-1.5 pt-1 text-sm font-bold text-[#1E293B]">
                <span>{viewTarget.currentPosition}</span>
                <ArrowRight className="h-4 w-4 text-[#2563EB]" />
                <span className="text-[#2563EB]">{viewTarget.targetPosition}</span>
              </div>
              <div className="text-[#64748B]">
                {viewTarget.trackType} Track • เป้าหมาย: {viewTarget.timeframe} • Mentor:{" "}
                {viewTarget.mentorName}
              </div>
            </div>

            {viewMatchedReq && (
              <div className="rounded-xl border border-[#E2E8F0] p-3.5 space-y-1.5">
                <div className="font-semibold text-[#1E293B]">เกณฑ์เลื่อนระดับที่ต้องผ่าน:</div>
                <div className="text-[#475569]">
                  อายุงาน ≥ {viewMatchedReq.minTenureYears} ปี • ผลงาน {viewMatchedReq.minPerfGrade}
                </div>
                <div className="text-[#475569]">สมรรถนะ: {viewMatchedReq.requiredSkills}</div>
                <div className="text-[#2563EB] font-medium">
                  ใบรับรอง: {viewMatchedReq.requiredCert}
                </div>
              </div>
            )}

            <div className="rounded-xl border border-[#E2E8F0] p-3.5 space-y-2.5">
              <div>
                <span className="text-[#64748B] block">สิ่งที่ยังต้องพัฒนา (Gap):</span>
                <p className="mt-0.5 text-[#334155] leading-relaxed">
                  {viewTarget.gapToTarget || "ไม่ได้ระบุ"}
                </p>
              </div>
              <div className="pt-2 border-t border-[#EEF2F6]">
                <span className="text-[#64748B] block">ความเห็นจาก Mentor ({viewTarget.mentorName}):</span>
                <p className="mt-0.5 text-[#334155] leading-relaxed">
                  {viewTarget.mentorNotes || "ไม่มีบันทึกเพิ่มเติม"}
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
        title="ยืนยันการลบแผนเส้นทางอาชีพ"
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
              คุณต้องการลบแผนเส้นทางอาชีพของ <strong>{deleteTarget.employeeName}</strong> (
              {deleteTarget.code}) ใช่หรือไม่?
            </p>
            <p className="text-[#94A3B8]">
              ข้อมูลความพร้อมและบันทึกของ Mentor ในแผนนี้จะถูกลบออก
            </p>
          </div>
        )}
      </Modal>
    </div>
  );
}
