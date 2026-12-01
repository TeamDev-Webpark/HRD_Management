"use client";

import { useMemo, useState } from "react";
import {
  AlertCircle,
  BookOpen,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  FolderOpen,
  Pencil,
  Plus,
  RotateCcw,
  Target,
  ThumbsUp,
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
  EmployeeIdpItem,
  IdpActivityItem,
  IdpMethod,
  IdpPlanStatus,
  IdpPurpose,
} from "@/data/mock/idpData";
import { HRM_EMPLOYEES_REF } from "@/data/mock/hrmReference";
import {
  INITIAL_COMPETENCY_ASSESSMENTS,
  INITIAL_COMPETENCY_DICTIONARY,
} from "@/data/mock/competencyFramework";
import { INITIAL_SKILL_GAPS } from "@/data/mock/skillAnalytics";

interface EmployeeIdpPanelProps {
  items: EmployeeIdpItem[];
  activities?: IdpActivityItem[];
  onChange: (items: EmployeeIdpItem[]) => void;
  onAddActivities?: (newActivities: IdpActivityItem[]) => void;
  onNotify: (message: string) => void;
}

interface DraftActivity {
  id: string;
  title: string;
  method: IdpMethod;
  dueDate: string;
}

const PAGE_SIZE = 6;

const STATUS_META: Record<
  IdpPlanStatus,
  { label: string; variant: "neutral" | "primary" | "warning" | "success" | "danger" }
> = {
  draft: { label: "รออนุมัติ", variant: "warning" },
  revision: { label: "ส่งกลับแก้ไข", variant: "danger" },
  approved: { label: "อนุมัติแล้ว", variant: "primary" },
  "in-progress": { label: "กำลังพัฒนา", variant: "primary" },
  completed: { label: "สำเร็จตามแผน", variant: "success" },
};

const PURPOSE_META: Record<IdpPurpose, { label: string; short: string }> = {
  "skill-gap": { label: "ปิดช่องว่างทักษะ (Close Skill Gap)", short: "ปิด Skill Gap" },
  "career-growth": { label: "เตรียมความพร้อมเลื่อนตำแหน่ง (Career Growth)", short: "เตรียมเลื่อนตำแหน่ง" },
  performance: { label: "ยกระดับผลการปฏิบัติงาน (Performance)", short: "ยกระดับผลงาน" },
  "role-transition": { label: "ปรับเปลี่ยนสายงาน / บทบาทใหม่ (Role Transition)", short: "ปรับบทบาทใหม่" },
};

const METHOD_META: Record<IdpMethod, { label: string; short: string; variant: "primary" | "warning" | "success" }> = {
  "70-ojt": { label: "70% On-the-Job (หน้างาน / โปรเจกต์จริง)", short: "70% OJT", variant: "primary" },
  "20-coaching": { label: "20% Coaching / Mentoring (โค้ชชิ่ง / พี่เลี้ยง)", short: "20% Coaching", variant: "warning" },
  "10-training": { label: "10% Formal Training (คอร์สอบรม / LMS)", short: "10% Training", variant: "success" },
};

const CYCLE_OPTIONS = [
  { value: "IDP 2569", label: "IDP 2569 (รอบประจำปี)" },
  { value: "IDP H1/2569", label: "IDP H1/2569 (ครึ่งปีแรก)" },
  { value: "IDP H2/2569", label: "IDP H2/2569 (ครึ่งปีหลัง)" },
  { value: "IDP 2570", label: "IDP 2570 (วางแผนล่วงหน้า)" },
];

const LEVEL_OPTIONS = [
  { value: "1", label: "Lv.1 — พื้นฐาน (Basic)" },
  { value: "2", label: "Lv.2 — ปฏิบัติการ (Intermediate)" },
  { value: "3", label: "Lv.3 — ชำนาญการ (Advanced)" },
  { value: "4", label: "Lv.4 — เชี่ยวชาญ (Expert)" },
  { value: "5", label: "Lv.5 — ยุทธศาสตร์ (Mastery)" },
];

const WIZARD_STEPS = [
  { step: 1, label: "พนักงานและขอบเขตแผน" },
  { step: 2, label: "สมรรถนะและตัวชี้วัด" },
  { step: 3, label: "กิจกรรม 70-20-10" },
] as const;

function formatThaiDateShort(isoDate?: string): string {
  if (!isoDate) return "—";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return isoDate;
  const [y, m, d] = isoDate.split("-").map(Number);
  const months = ["ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.", "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค."];
  return `${d} ${months[(m - 1) % 12]} ${y + 543}`;
}

export function EmployeeIdpPanel({
  items,
  activities = [],
  onChange,
  onAddActivities,
  onNotify,
}: EmployeeIdpPanelProps) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | IdpPlanStatus>("all");
  const [purposeFilter, setPurposeFilter] = useState<"all" | IdpPurpose>("all");
  const [page, setPage] = useState(1);

  // Create / Edit Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "edit">("create");
  const [editingPlan, setEditingPlan] = useState<EmployeeIdpItem | null>(null);
  const [wizardStep, setWizardStep] = useState<1 | 2 | 3>(1);

  // Form Step 1: Employee & Scope
  const [selectedEmpCode, setSelectedEmpCode] = useState(HRM_EMPLOYEES_REF[0].employeeCode);
  const [formPosition, setFormPosition] = useState(HRM_EMPLOYEES_REF[0].position);
  const [formDept, setFormDept] = useState(HRM_EMPLOYEES_REF[0].department);
  const [formManager, setFormManager] = useState(HRM_EMPLOYEES_REF[0].managerName || "หัวหน้างาน");
  const [formMentor, setFormMentor] = useState("");
  const [formCycle, setFormCycle] = useState("IDP 2569");
  const [formPurpose, setFormPurpose] = useState<IdpPurpose>("skill-gap");
  const [formStartDate, setFormStartDate] = useState("2026-12-01");
  const [formEndDate, setFormEndDate] = useState("2027-06-30");
  const [formBudget, setFormBudget] = useState("");

  // Form Step 2: Competency & Criteria
  const [formCompCode, setFormCompCode] = useState(INITIAL_COMPETENCY_DICTIONARY[0]?.code ?? "");
  const [formCurrentLevel, setFormCurrentLevel] = useState("2");
  const [formTargetLevel, setFormTargetLevel] = useState("3");
  const [formGoal, setFormGoal] = useState("");
  const [formSuccessCriteria, setFormSuccessCriteria] = useState("");

  // Form Step 3: 70-20-10 Activities
  const [draftActivities, setDraftActivities] = useState<DraftActivity[]>([]);
  const [newActTitle, setNewActTitle] = useState("");
  const [newActMethod, setNewActMethod] = useState<IdpMethod>("70-ojt");
  const [newActDueDate, setNewActDueDate] = useState("2027-03-31");

  // Detail View Modal
  const [viewPlan, setViewPlan] = useState<EmployeeIdpItem | null>(null);

  // Request Revision Modal
  const [revisionTarget, setRevisionTarget] = useState<EmployeeIdpItem | null>(null);
  const [revisionNote, setRevisionNote] = useState("");

  // Filtered rows
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (statusFilter !== "all" && item.status !== statusFilter) return false;
      if (purposeFilter !== "all" && item.purpose !== purposeFilter) return false;
      if (!q) return true;
      return (
        item.code.toLowerCase().includes(q) ||
        item.employeeName.toLowerCase().includes(q) ||
        item.employeeCode.toLowerCase().includes(q) ||
        item.focusGoal.toLowerCase().includes(q) ||
        item.department.toLowerCase().includes(q) ||
        (item.competencyName ?? "").toLowerCase().includes(q)
      );
    });
  }, [items, search, statusFilter, purposeFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paged = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  // Selected competency definition from dictionary
  const selectedCompDef = useMemo(
    () => INITIAL_COMPETENCY_DICTIONARY.find((c) => c.code === formCompCode) ?? null,
    [formCompCode]
  );

  // Detected skill gaps for currently selected employee
  const employeeDetectedGaps = useMemo(() => {
    const assessGaps = INITIAL_COMPETENCY_ASSESSMENTS.filter(
      (a) =>
        a.employeeCode === selectedEmpCode &&
        a.actualLevel !== null &&
        a.actualLevel < a.targetLevel
    ).map((a) => ({
      source: "ผลประเมินสมรรถนะ",
      competencyCode: a.competencyCode ?? "",
      name: a.competencyName,
      current: a.actualLevel ?? 2,
      target: a.targetLevel,
      course: a.recommendedCourses?.[0],
    }));

    const analyticsGaps = INITIAL_SKILL_GAPS.filter(
      (g) => g.employeeCode === selectedEmpCode && g.status !== "closed"
    ).map((g) => ({
      source: "Skill Gap Analysis",
      competencyCode: "",
      name: g.skillName,
      current: g.actualLevel,
      target: g.targetLevel,
      course: g.recommendedCourse,
    }));

    return [...assessGaps, ...analyticsGaps];
  }, [selectedEmpCode]);

  const openCreateModal = () => {
    const defaultEmp = HRM_EMPLOYEES_REF[0];
    setModalMode("create");
    setEditingPlan(null);
    setWizardStep(1);
    setSelectedEmpCode(defaultEmp.employeeCode);
    setFormPosition(defaultEmp.position);
    setFormDept(defaultEmp.department);
    setFormManager(defaultEmp.managerName || "หัวหน้างาน");
    setFormMentor("");
    setFormCycle("IDP 2569");
    setFormPurpose("skill-gap");
    setFormStartDate("2026-12-01");
    setFormEndDate("2027-06-30");
    setFormBudget("");
    setFormCompCode(INITIAL_COMPETENCY_DICTIONARY[0]?.code ?? "");
    setFormCurrentLevel("2");
    setFormTargetLevel("3");
    setFormGoal("");
    setFormSuccessCriteria("");
    setDraftActivities([]);
    setNewActTitle("");
    setNewActMethod("70-ojt");
    setNewActDueDate("2027-03-31");
    setModalOpen(true);
  };

  const openEditModal = (plan: EmployeeIdpItem) => {
    setModalMode("edit");
    setEditingPlan(plan);
    setWizardStep(1);
    setSelectedEmpCode(plan.employeeCode);
    setFormPosition(plan.position);
    setFormDept(plan.department);
    setFormManager(plan.managerName);
    setFormMentor(plan.mentorName ?? "");
    setFormCycle(plan.cycle);
    setFormPurpose(plan.purpose ?? "skill-gap");
    setFormStartDate(plan.startDate ?? "2026-12-01");
    setFormEndDate(plan.endDate ?? "2027-06-30");
    setFormBudget(plan.budgetEstimate ? String(plan.budgetEstimate) : "");
    setFormCompCode(plan.competencyCode ?? INITIAL_COMPETENCY_DICTIONARY[0]?.code ?? "");
    setFormCurrentLevel(String(plan.currentLevel ?? 2));
    setFormTargetLevel(String(plan.targetLevel ?? 3));
    setFormGoal(plan.focusGoal);
    setFormSuccessCriteria(plan.successCriteria ?? "");
    setDraftActivities([]);
    setNewActTitle("");
    setNewActMethod("70-ojt");
    setNewActDueDate(plan.endDate ?? "2027-03-31");
    setModalOpen(true);
  };

  const handleApplyDetectedGap = (gap: {
    competencyCode: string;
    name: string;
    current: number;
    target: number;
    course?: string;
  }) => {
    if (gap.competencyCode) {
      setFormCompCode(gap.competencyCode);
    }
    setFormCurrentLevel(String(gap.current));
    setFormTargetLevel(String(gap.target));
    setFormPurpose("skill-gap");
    if (!formGoal.trim()) {
      setFormGoal(`ปิดช่องว่างทักษะด้าน ${gap.name} จากระดับ ${gap.current} สู่ระดับ ${gap.target}`);
    }
    if (gap.course && !draftActivities.some((a) => a.title === gap.course)) {
      setDraftActivities((prev) => [
        ...prev,
        {
          id: `DRAFT-${Date.now()}`,
          title: `อบรมหลักสูตร: ${gap.course}`,
          method: "10-training",
          dueDate: formEndDate || "2027-03-31",
        },
      ]);
    }
  };

  const handleAddDraftActivity = () => {
    if (!newActTitle.trim()) return;
    setDraftActivities((prev) => [
      ...prev,
      {
        id: `DRAFT-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title: newActTitle.trim(),
        method: newActMethod,
        dueDate: newActDueDate || formEndDate,
      },
    ]);
    setNewActTitle("");
  };

  const handleQuickAddCourseActivity = (courseName: string) => {
    const label = `อบรมหลักสูตร: ${courseName}`;
    if (draftActivities.some((a) => a.title === label)) return;
    setDraftActivities((prev) => [
      ...prev,
      {
        id: `DRAFT-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title: label,
        method: "10-training",
        dueDate: formEndDate || "2027-03-31",
      },
    ]);
  };

  const handleRemoveDraftActivity = (id: string) => {
    setDraftActivities((prev) => prev.filter((a) => a.id !== id));
  };

  const handleSavePlan = () => {
    if (!formGoal.trim()) return;
    const emp =
      HRM_EMPLOYEES_REF.find((e) => e.employeeCode === selectedEmpCode) || HRM_EMPLOYEES_REF[0];
    const comp = INITIAL_COMPETENCY_DICTIONARY.find((c) => c.code === formCompCode);
    const parsedBudget = formBudget.trim() ? Number(formBudget) : undefined;

    if (modalMode === "create") {
      const nextNum = String(items.length + 1).padStart(2, "0");
      const newCode = `IDP-69-${nextNum}`;

      const created: EmployeeIdpItem = {
        id: `IDP-${Date.now()}`,
        code: newCode,
        employeeCode: emp.employeeCode,
        employeeName: emp.name,
        position: emp.position,
        department: emp.department,
        cycle: formCycle,
        purpose: formPurpose,
        competencyCode: comp?.code,
        competencyName: comp?.name,
        currentLevel: Number(formCurrentLevel),
        targetLevel: Number(formTargetLevel),
        focusGoal: formGoal.trim(),
        successCriteria: formSuccessCriteria.trim() || undefined,
        startDate: formStartDate,
        endDate: formEndDate,
        budgetEstimate: parsedBudget && !Number.isNaN(parsedBudget) ? parsedBudget : undefined,
        managerName: formManager || emp.managerName || "หัวหน้างาน",
        mentorName: formMentor.trim() || undefined,
        activitiesCount: draftActivities.length,
        progress: 0,
        status: "draft",
      };

      onChange([created, ...items]);

      if (draftActivities.length > 0 && onAddActivities) {
        const baseCount = activities.length;
        const createdActs: IdpActivityItem[] = draftActivities.map((act, idx) => ({
          id: `ACT-${Date.now()}-${idx}`,
          code: `ACT-69-${String(baseCount + idx + 1).padStart(2, "0")}`,
          idpCode: newCode,
          employeeName: emp.name,
          department: emp.department,
          title: act.title,
          method: act.method,
          dueDate: formatThaiDateShort(act.dueDate),
          progress: 0,
          status: "planned",
        }));
        onAddActivities(createdActs);
      }

      onNotify(
        `สร้างแผน IDP (${created.code}) สำหรับ ${created.employeeName}${
          draftActivities.length > 0 ? ` พร้อมกิจกรรมพัฒนา ${draftActivities.length} รายการ` : ""
        } เรียบร้อยแล้ว`
      );
    } else if (modalMode === "edit" && editingPlan) {
      const additionalCount = draftActivities.length;
      onChange(
        items.map((row) =>
          row.id === editingPlan.id
            ? {
                ...row,
                cycle: formCycle,
                purpose: formPurpose,
                competencyCode: comp?.code,
                competencyName: comp?.name,
                currentLevel: Number(formCurrentLevel),
                targetLevel: Number(formTargetLevel),
                focusGoal: formGoal.trim(),
                successCriteria: formSuccessCriteria.trim() || undefined,
                startDate: formStartDate,
                endDate: formEndDate,
                budgetEstimate: parsedBudget && !Number.isNaN(parsedBudget) ? parsedBudget : undefined,
                mentorName: formMentor.trim() || undefined,
                activitiesCount: row.activitiesCount + additionalCount,
                status: row.status === "revision" ? "draft" : row.status,
                revisionNote: row.status === "revision" ? undefined : row.revisionNote,
              }
            : row
        )
      );

      if (draftActivities.length > 0 && onAddActivities) {
        const baseCount = activities.length;
        const createdActs: IdpActivityItem[] = draftActivities.map((act, idx) => ({
          id: `ACT-${Date.now()}-${idx}`,
          code: `ACT-69-${String(baseCount + idx + 1).padStart(2, "0")}`,
          idpCode: editingPlan.code,
          employeeName: editingPlan.employeeName,
          department: editingPlan.department,
          title: act.title,
          method: act.method,
          dueDate: formatThaiDateShort(act.dueDate),
          progress: 0,
          status: "planned",
        }));
        onAddActivities(createdActs);
      }

      onNotify(`อัปเดตแผนพัฒนา IDP (${editingPlan.code}) ของ ${editingPlan.employeeName} เรียบร้อยแล้ว`);
    }

    setModalOpen(false);
  };

  const handleApprove = (item: EmployeeIdpItem) => {
    onChange(
      items.map((row) =>
        row.id === item.id
          ? { ...row, status: "approved", revisionNote: undefined }
          : row
      )
    );
    onNotify(`อนุมัติแผนพัฒนา IDP (${item.code}) ของ ${item.employeeName} เรียบร้อยแล้ว`);
  };

  const handleConfirmRevision = () => {
    if (!revisionTarget || !revisionNote.trim()) return;
    onChange(
      items.map((row) =>
        row.id === revisionTarget.id
          ? { ...row, status: "revision", revisionNote: revisionNote.trim() }
          : row
      )
    );
    onNotify(`ส่งกลับแผน IDP (${revisionTarget.code}) ให้ ${revisionTarget.employeeName} ปรับปรุงเรียบร้อยแล้ว`);
    setRevisionTarget(null);
    setRevisionNote("");
  };

  const viewPlanActivities = useMemo(() => {
    if (!viewPlan) return [];
    return activities.filter((a) => a.idpCode === viewPlan.code);
  }, [viewPlan, activities]);

  // Step 2 validation check
  const canProceedStep2 = formGoal.trim().length > 0 && formSuccessCriteria.trim().length > 0;

  return (
    <div className="space-y-4">
      {/* Filter Toolbar */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-1 flex-wrap items-center gap-2.5">
          <SearchBar
            value={search}
            onChange={(v) => {
              setSearch(v);
              setPage(1);
            }}
            placeholder="ค้นหาพนักงาน, รหัส IDP, สมรรถนะ หรือเป้าหมาย..."
            className="w-full sm:w-72"
          />
          <Select
            aria-label="กรองตามสถานะแผน IDP"
            value={statusFilter}
            onChange={(v) => {
              setStatusFilter(v as "all" | IdpPlanStatus);
              setPage(1);
            }}
            options={[
              { value: "all", label: "สถานะ: ทั้งหมด" },
              { value: "draft", label: "รออนุมัติ" },
              { value: "revision", label: "ส่งกลับแก้ไข" },
              { value: "approved", label: "อนุมัติแล้ว" },
              { value: "in-progress", label: "กำลังพัฒนา" },
              { value: "completed", label: "สำเร็จตามแผน" },
            ]}
            className="w-40"
          />
          <Select
            aria-label="กรองตามวัตถุประสงค์แผน"
            value={purposeFilter}
            onChange={(v) => {
              setPurposeFilter(v as "all" | IdpPurpose);
              setPage(1);
            }}
            options={[
              { value: "all", label: "วัตถุประสงค์: ทั้งหมด" },
              { value: "skill-gap", label: "ปิดช่องว่างทักษะ (Skill Gap)" },
              { value: "career-growth", label: "เตรียมเลื่อนตำแหน่ง" },
              { value: "performance", label: "ยกระดับผลงาน" },
              { value: "role-transition", label: "ปรับเปลี่ยนบทบาท" },
            ]}
            className="w-48"
          />
        </div>
        <Button
          variant="primary"
          leftIcon={<Plus className="h-4 w-4" />}
          onClick={openCreateModal}
        >
          สร้างแผน IDP ใหม่
        </Button>
      </div>

      {/* Main Table */}
      {paged.length === 0 ? (
        <EmptyState
          icon={<FolderOpen className="h-6 w-6" />}
          title="ไม่พบแผนพัฒนารายบุคคล (IDP)"
          description="ลองปรับคำค้นหาหรือสร้างแผน IDP ใหม่ให้พนักงาน"
        />
      ) : (
        <TableContainer>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[21%]">พนักงาน / ตำแหน่ง</TableHead>
                <TableHead className="w-[29%]">เป้าหมายและสมรรถนะที่พัฒนา</TableHead>
                <TableHead className="w-[14%]">ระยะเวลา / กิจกรรม</TableHead>
                <TableHead className="w-[14%]">ความคืบหน้า</TableHead>
                <TableHead className="w-[10%] text-center">สถานะ</TableHead>
                <TableHead className="w-[12%] text-center">จัดการ</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paged.map((item) => {
                const sMeta = STATUS_META[item.status];
                const linkedActCount =
                  activities.filter((a) => a.idpCode === item.code).length || item.activitiesCount;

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

                    <TableCell>
                      <div className="font-medium text-[#1E293B] leading-snug">{item.focusGoal}</div>
                      <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                        {item.purpose && (
                          <span className="inline-flex items-center rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-1.5 py-0.5 text-[10px] font-medium text-[#475569]">
                            {PURPOSE_META[item.purpose].short}
                          </span>
                        )}
                        {item.competencyName && (
                          <span className="inline-flex items-center gap-1 rounded-md bg-[#EFF6FF] px-1.5 py-0.5 text-[10px] font-medium text-[#1D4ED8]">
                            {item.competencyCode ? `${item.competencyCode}: ` : ""}
                            {item.competencyName}
                            {item.currentLevel !== undefined && item.targetLevel !== undefined
                              ? ` (Lv.${item.currentLevel}→${item.targetLevel})`
                              : ""}
                          </span>
                        )}
                      </div>
                      <div className="mt-1 text-[11px] text-[#94A3B8]">
                        ผู้ดูแลแผน: {item.managerName} • {item.cycle}
                      </div>
                    </TableCell>

                    <TableCell>
                      <div className="flex items-center gap-1 text-xs text-[#334155]">
                        <Calendar className="h-3.5 w-3.5 text-[#94A3B8]" />
                        <span>{formatThaiDateShort(item.endDate)}</span>
                      </div>
                      <div className="mt-1 text-[11px] text-[#64748B]">
                        กิจกรรม 70-20-10:{" "}
                        <span className="font-semibold text-[#1E293B]">{linkedActCount} รายการ</span>
                      </div>
                      {item.budgetEstimate !== undefined && item.budgetEstimate > 0 && (
                        <div className="mt-0.5 text-[11px] text-[#94A3B8]">
                          งบประมาณ ~{item.budgetEstimate.toLocaleString()} บ.
                        </div>
                      )}
                    </TableCell>

                    <TableCell>
                      <Tooltip
                        className="block w-full"
                        content={`ความคืบหน้ารวมของแผน IDP อยู่ที่ ${item.progress}%`}
                      >
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-[#64748B]">ความคืบหน้า</span>
                            <span className="font-semibold text-[#1E293B]">{item.progress}%</span>
                          </div>
                          <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#E2E8F0]">
                            <div
                              className={`h-full rounded-full ${
                                item.progress === 100 ? "bg-emerald-500" : "bg-[#2563EB]"
                              }`}
                              style={{ width: `${item.progress}%` }}
                            />
                          </div>
                        </div>
                      </Tooltip>
                    </TableCell>

                    <TableCell className="text-center">
                      <Tooltip
                        content={
                          item.status === "revision" && item.revisionNote
                            ? `ส่งกลับแก้ไข: ${item.revisionNote}`
                            : item.status === "draft"
                              ? "รอหัวหน้างานพิจารณาอนุมัติแผน IDP"
                              : item.status === "completed"
                                ? "ทำกิจกรรมครบ 100% และบรรลุเป้าหมายแล้ว"
                                : "แผน IDP ได้รับการอนุมัติและอยู่ระหว่างดำเนินการ"
                        }
                      >
                        <Badge variant={sMeta.variant} dot>
                          {sMeta.label}
                        </Badge>
                      </Tooltip>
                    </TableCell>

                    <TableCell>
                      <div className="flex items-center justify-center gap-1">
                        <Tooltip content="ดูรายละเอียดแผน IDP ฉบับเต็ม">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => setViewPlan(item)}
                            className="h-8 w-8 p-0"
                          >
                            <Eye className="h-3.5 w-3.5 text-[#64748B]" />
                          </Button>
                        </Tooltip>

                        <Tooltip content="แก้ไขแผน IDP">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => openEditModal(item)}
                            className="h-8 w-8 p-0"
                          >
                            <Pencil className="h-3.5 w-3.5 text-[#64748B]" />
                          </Button>
                        </Tooltip>

                        {item.status === "draft" && (
                          <>
                            <Tooltip content="อนุมัติแผน IDP">
                              <Button
                                size="sm"
                                variant="primary"
                                onClick={() => handleApprove(item)}
                                className="h-8 px-2 text-xs"
                                leftIcon={<ThumbsUp className="h-3 w-3" />}
                              >
                                อนุมัติ
                              </Button>
                            </Tooltip>
                            <Tooltip content="ส่งกลับให้ปรับปรุงแผน">
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => {
                                  setRevisionTarget(item);
                                  setRevisionNote("");
                                }}
                                className="h-8 w-8 p-0 text-amber-600 hover:bg-amber-50"
                              >
                                <RotateCcw className="h-3.5 w-3.5" />
                              </Button>
                            </Tooltip>
                          </>
                        )}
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
      {/* Create / Edit IDP Wizard Modal (3 Clean Enterprise Steps)        */}
      {/* ---------------------------------------------------------------- */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={
          modalMode === "create"
            ? "สร้างแผนพัฒนารายบุคคล (IDP) ใหม่"
            : `แก้ไขแผนพัฒนา IDP (${editingPlan?.code})`
        }
        description="กำหนดขอบเขตแผน เชื่อมโยงสมรรถนะและตัวชี้วัดความสำเร็จ พร้อมวางกิจกรรมตามหลัก 70-20-10"
        size="lg"
        footer={
          <div className="flex w-full items-center justify-between">
            <div>
              {wizardStep > 1 ? (
                <Button
                  variant="outline"
                  leftIcon={<ChevronLeft className="h-4 w-4" />}
                  onClick={() => setWizardStep((s) => (s - 1) as 1 | 2 | 3)}
                >
                  ย้อนกลับ
                </Button>
              ) : (
                <Button variant="outline" onClick={() => setModalOpen(false)}>
                  ยกเลิก
                </Button>
              )}
            </div>

            <div className="flex items-center gap-2">
              {wizardStep < 3 ? (
                <Button
                  variant="primary"
                  rightIcon={<ChevronRight className="h-4 w-4" />}
                  onClick={() => setWizardStep((s) => (s + 1) as 1 | 2 | 3)}
                  disabled={wizardStep === 2 && !canProceedStep2}
                >
                  ถัดไป
                </Button>
              ) : (
                <Button
                  variant="primary"
                  leftIcon={<CheckCircle2 className="h-4 w-4" />}
                  onClick={handleSavePlan}
                  disabled={!formGoal.trim()}
                >
                  {modalMode === "create" ? "บันทึกแผน IDP" : "บันทึกการแก้ไข"}
                </Button>
              )}
            </div>
          </div>
        }
      >
        <div className="space-y-5">
          {/* Clean Stepper Bar (No Duplicate Step Numbers) */}
          <div className="grid grid-cols-3 gap-2">
            {WIZARD_STEPS.map((item) => {
              const isActive = wizardStep === item.step;
              const isDone = wizardStep > item.step;
              return (
                <button
                  key={item.step}
                  type="button"
                  onClick={() => {
                    if (item.step < wizardStep || (item.step === 2) || (item.step === 3 && canProceedStep2)) {
                      setWizardStep(item.step);
                    }
                  }}
                  className={`flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left text-xs transition-colors ${
                    isActive
                      ? "border-[#2563EB] bg-[#EFF6FF] font-semibold text-[#1D4ED8]"
                      : isDone
                        ? "border-[#CBD5E1] bg-[#F8FAFC] font-medium text-[#334155]"
                        : "border-[#E2E8F0] bg-white text-[#64748B]"
                  }`}
                >
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                      isActive
                        ? "bg-[#2563EB] text-white"
                        : isDone
                          ? "bg-emerald-600 text-white"
                          : "bg-[#F1F5F9] text-[#64748B]"
                    }`}
                  >
                    {item.step}
                  </span>
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </div>

          {/* STEP 1: Employee & Plan Scope */}
          {wizardStep === 1 && (
            <div className="space-y-4 text-xs">
              <Select
                label="เลือกพนักงาน (Employee)"
                searchable
                searchPlaceholder="ค้นหาชื่อ หรือรหัสพนักงาน..."
                value={selectedEmpCode}
                disabled={modalMode === "edit"}
                onChange={(code) => {
                  setSelectedEmpCode(code);
                  const emp = HRM_EMPLOYEES_REF.find((e) => e.employeeCode === code);
                  if (emp) {
                    setFormPosition(emp.position);
                    setFormDept(emp.department);
                    setFormManager(emp.managerName || "หัวหน้างาน");
                  }
                }}
                options={HRM_EMPLOYEES_REF.map((e) => ({
                  value: e.employeeCode,
                  label: `${e.name} (${e.employeeCode}) — ${e.position}`,
                }))}
              />

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Input label="ตำแหน่ง (ดึงจาก HRM)" value={formPosition} disabled />
                <Input label="แผนกสังกัด (ดึงจาก HRM)" value={formDept} disabled />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Input
                  label="หัวหน้าผู้ดูแลแผน (Direct Manager)"
                  value={formManager}
                  disabled
                  helperText="ผู้อนุมัติแผนตามสายบังคับบัญชา"
                />
                <Input
                  label="พี่เลี้ยง / โค้ชร่วม (Mentor / Coach — ถ้ามี)"
                  placeholder="เช่น ผู้เชี่ยวชาญเฉพาะด้าน หรือ Manager ท่านอื่น"
                  value={formMentor}
                  onChange={(e) => setFormMentor(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Select
                  label="รอบการพัฒนา (IDP Cycle)"
                  value={formCycle}
                  onChange={setFormCycle}
                  options={CYCLE_OPTIONS}
                />
                <Select
                  label="วัตถุประสงค์หลักของแผน (Development Purpose)"
                  value={formPurpose}
                  onChange={(v) => setFormPurpose(v as IdpPurpose)}
                  options={Object.entries(PURPOSE_META).map(([value, meta]) => ({
                    value,
                    label: meta.label,
                  }))}
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <Input
                  label="วันที่เริ่มแผน"
                  type="date"
                  value={formStartDate}
                  onChange={(e) => setFormStartDate(e.target.value)}
                />
                <Input
                  label="วันที่สิ้นสุดเป้าหมาย"
                  type="date"
                  value={formEndDate}
                  onChange={(e) => setFormEndDate(e.target.value)}
                />
                <Input
                  label="งบประมาณโดยประมาณ (บาท)"
                  type="number"
                  placeholder="เช่น 15000 (ถ้ามี)"
                  value={formBudget}
                  onChange={(e) => setFormBudget(e.target.value)}
                />
              </div>
            </div>
          )}

          {/* STEP 2: Competency Link, Goal & Success Criteria */}
          {wizardStep === 2 && (
            <div className="space-y-4 text-xs">
              {/* Auto-detected Skill Gaps for selected employee */}
              {employeeDetectedGaps.length > 0 && (
                <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-3 space-y-2">
                  <div className="flex items-center gap-1.5 font-semibold text-amber-900">
                    <AlertCircle className="h-4 w-4 text-amber-600 shrink-0" />
                    <span>พบช่องว่างทักษะ (Skill Gap) ของพนักงานท่านนี้ในระบบ — คลิกเพื่อนำมาสร้างแผนได้ทันที</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {employeeDetectedGaps.map((g, idx) => (
                      <button
                        key={`${g.name}-${idx}`}
                        type="button"
                        onClick={() => handleApplyDetectedGap(g)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-white px-2.5 py-1 text-[11px] font-medium text-amber-900 hover:bg-amber-100/70 transition-colors"
                      >
                        <Target className="h-3 w-3 text-amber-600" />
                        <span>
                          {g.name} (Lv.{g.current} → Lv.{g.target})
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <Select
                label="เชื่อมโยงสมรรถนะจากคลัง (Competency Dictionary)"
                searchable
                searchPlaceholder="ค้นหาชื่อหรือรหัสสมรรถนะ..."
                value={formCompCode}
                onChange={setFormCompCode}
                options={INITIAL_COMPETENCY_DICTIONARY.map((c) => ({
                  value: c.code,
                  label: `[${c.type}] ${c.code} — ${c.name}`,
                }))}
              />

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Select
                  label="ระดับทักษะปัจจุบัน (Current Level)"
                  value={formCurrentLevel}
                  onChange={setFormCurrentLevel}
                  options={LEVEL_OPTIONS}
                />
                <Select
                  label="ระดับทักษะที่คาดหวังหลังจบแผน (Target Level)"
                  value={formTargetLevel}
                  onChange={setFormTargetLevel}
                  options={LEVEL_OPTIONS}
                />
              </div>

              {/* Expected Behavior Preview at Target Level */}
              {selectedCompDef && (
                <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 space-y-1">
                  <div className="flex items-center justify-between text-[#64748B]">
                    <span className="font-semibold text-[#1E293B]">
                      พฤติกรรมที่คาดหวังเมื่อจบแผน (ระดับ {formTargetLevel}):
                    </span>
                    <span className="font-medium text-[#2563EB]">
                      เป้าหมายยกระดับ +{Math.max(0, Number(formTargetLevel) - Number(formCurrentLevel))} Lv
                    </span>
                  </div>
                  <p className="text-[#334155] leading-relaxed">
                    {selectedCompDef.levels?.find((l) => l.level === Number(formTargetLevel))?.behavior ??
                      selectedCompDef.description}
                  </p>
                </div>
              )}

              <Input
                label="เป้าหมายการพัฒนาหลัก (Focus Goal)"
                placeholder="เช่น ยกระดับการวิเคราะห์ข้อมูลธุรกิจและนำเสนอ Dashboard ระดับผู้บริหาร"
                value={formGoal}
                onChange={(e) => setFormGoal(e.target.value)}
                required
              />

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-[#334155]">
                  ตัวชี้วัดความสำเร็จ / ผลลัพธ์ที่จับต้องได้ (Success Criteria / Deliverables) *
                </label>
                <textarea
                  rows={3}
                  value={formSuccessCriteria}
                  onChange={(e) => setFormSuccessCriteria(e.target.value)}
                  placeholder="ระบุเกณฑ์วัดผลปลายรอบ เช่น ส่งมอบ Dashboard ใช้งานจริง 1 ระบบ, สอบผ่านใบรับรอง หรือผ่านประเมินสมรรถนะระดับ 4"
                  className="w-full rounded-xl border border-[#E2E8F0] p-3 text-xs text-[#1E293B] focus:border-[#2563EB] focus:outline-hidden"
                />
              </div>
            </div>
          )}

          {/* STEP 3: 70-20-10 Action Plan Builder */}
          {wizardStep === 3 && (
            <div className="space-y-4 text-xs">
              {/* Recommended LMS Courses from Competency Dictionary */}
              {selectedCompDef?.mappedCourses && selectedCompDef.mappedCourses.length > 0 && (
                <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 space-y-2">
                  <div className="font-semibold text-[#1E293B]">
                    คอร์สอบรมแนะนำที่ผูกกับ {selectedCompDef.code} (คลิกเพื่อเพิ่มเป็นกิจกรรม 10% Training):
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedCompDef.mappedCourses.map((course) => {
                      const alreadyAdded = draftActivities.some(
                        (a) => a.title === `อบรมหลักสูตร: ${course}`
                      );
                      return (
                        <button
                          key={course}
                          type="button"
                          disabled={alreadyAdded}
                          onClick={() => handleQuickAddCourseActivity(course)}
                          className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                            alreadyAdded
                              ? "border-emerald-200 bg-emerald-50 text-emerald-700 cursor-default"
                              : "border-[#CBD5E1] bg-white text-[#334155] hover:border-[#2563EB] hover:text-[#2563EB]"
                          }`}
                        >
                          <BookOpen className="h-3 w-3" />
                          <span>{course}</span>
                          {alreadyAdded ? <span>(เพิ่มแล้ว)</span> : <Plus className="h-3 w-3" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Add New Activity Form */}
              <div className="rounded-xl border border-[#E2E8F0] p-3.5 space-y-3">
                <div className="font-semibold text-[#1E293B]">
                  เพิ่มกิจกรรมการพัฒนาตามหลัก 70-20-10
                </div>
                <Input
                  label="ชื่อกิจกรรม / โปรเจกต์ / หัวข้อโค้ชชิ่ง"
                  placeholder="เช่น เป็น Project Lead ย้ายระบบ Auth (70%) หรือ 1-on-1 Coaching กับหัวหน้าเดือนละครั้ง (20%)"
                  value={newActTitle}
                  onChange={(e) => setNewActTitle(e.target.value)}
                />
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div className="sm:col-span-2">
                    <Select
                      label="รูปแบบการพัฒนา (70-20-10 Model)"
                      value={newActMethod}
                      onChange={(v) => setNewActMethod(v as IdpMethod)}
                      options={Object.entries(METHOD_META).map(([value, meta]) => ({
                        value,
                        label: meta.label,
                      }))}
                    />
                  </div>
                  <Input
                    label="กำหนดแล้วเสร็จ"
                    type="date"
                    value={newActDueDate}
                    onChange={(e) => setNewActDueDate(e.target.value)}
                  />
                </div>
                <div className="flex justify-end">
                  <Button
                    size="sm"
                    variant="outline"
                    leftIcon={<Plus className="h-3.5 w-3.5" />}
                    onClick={handleAddDraftActivity}
                    disabled={!newActTitle.trim()}
                  >
                    เพิ่มกิจกรรมเข้าแผน
                  </Button>
                </div>
              </div>

              {/* Added Activities List */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-[#1E293B]">
                    รายการกิจกรรมในแผน ({draftActivities.length} รายการ)
                  </span>
                  <div className="flex items-center gap-2 text-[11px] text-[#64748B]">
                    <span>70% OJT: {draftActivities.filter((a) => a.method === "70-ojt").length}</span>
                    <span>•</span>
                    <span>20% Coaching: {draftActivities.filter((a) => a.method === "20-coaching").length}</span>
                    <span>•</span>
                    <span>10% Training: {draftActivities.filter((a) => a.method === "10-training").length}</span>
                  </div>
                </div>

                {draftActivities.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-[#CBD5E1] bg-[#F8FAFC] p-4 text-center text-[#64748B]">
                    ยังไม่มีกิจกรรมที่เพิ่มใหม่ (สามารถบันทึกแผนก่อนและเพิ่มกิจกรรมภายหลังในแท็บ 70-20-10 ได้)
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    {draftActivities.map((act) => (
                      <div
                        key={act.id}
                        className="flex items-center justify-between gap-2 rounded-lg border border-[#E2E8F0] bg-white px-3 py-2"
                      >
                        <div className="min-w-0 flex items-center gap-2">
                          <Badge variant={METHOD_META[act.method].variant}>
                            {METHOD_META[act.method].short}
                          </Badge>
                          <span className="truncate font-medium text-[#1E293B]">{act.title}</span>
                        </div>
                        <div className="flex shrink-0 items-center gap-2">
                          <span className="text-[11px] text-[#64748B]">
                            {formatThaiDateShort(act.dueDate)}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleRemoveDraftActivity(act.id)}
                            className="rounded p-1 text-[#94A3B8] hover:bg-rose-50 hover:text-rose-600"
                            title="ลบกิจกรรม"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </Modal>

      {/* ---------------------------------------------------------------- */}
      {/* View Full IDP Detail Modal                                       */}
      {/* ---------------------------------------------------------------- */}
      <Modal
        open={Boolean(viewPlan)}
        onClose={() => setViewPlan(null)}
        title={viewPlan ? `รายละเอียดแผนพัฒนา IDP — ${viewPlan.code}` : "รายละเอียดแผนพัฒนา IDP"}
        description={
          viewPlan
            ? `${viewPlan.employeeName} (${viewPlan.employeeCode}) • ${viewPlan.position} — ${viewPlan.department}`
            : undefined
        }
        size="lg"
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setViewPlan(null)}>
              ปิดหน้าต่าง
            </Button>
            {viewPlan && (
              <Button
                variant="primary"
                leftIcon={<Pencil className="h-3.5 w-3.5" />}
                onClick={() => {
                  const target = viewPlan;
                  setViewPlan(null);
                  openEditModal(target);
                }}
              >
                แก้ไขแผน
              </Button>
            )}
          </div>
        }
      >
        {viewPlan && (
          <div className="space-y-4 text-xs">
            {/* Summary Strip */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 rounded-xl border border-[#EEF2F6] bg-[#F8FAFC] p-3.5">
              <div>
                <div className="text-[#64748B]">สถานะแผน</div>
                <div className="mt-1">
                  <Badge variant={STATUS_META[viewPlan.status].variant} dot>
                    {STATUS_META[viewPlan.status].label}
                  </Badge>
                </div>
              </div>
              <div>
                <div className="text-[#64748B]">วัตถุประสงค์</div>
                <div className="mt-1 font-semibold text-[#1E293B]">
                  {viewPlan.purpose ? PURPOSE_META[viewPlan.purpose].short : "พัฒนาทักษะทั่วไป"}
                </div>
              </div>
              <div>
                <div className="text-[#64748B]">ช่วงระยะเวลา</div>
                <div className="mt-1 font-medium text-[#1E293B]">
                  {formatThaiDateShort(viewPlan.startDate)} – {formatThaiDateShort(viewPlan.endDate)}
                </div>
              </div>
              <div>
                <div className="text-[#64748B]">งบประมาณ</div>
                <div className="mt-1 font-semibold text-[#1E293B]">
                  {viewPlan.budgetEstimate
                    ? `${viewPlan.budgetEstimate.toLocaleString()} บาท`
                    : "ไม่ใช้งบประมาณ"}
                </div>
              </div>
            </div>

            {viewPlan.status === "revision" && viewPlan.revisionNote && (
              <div className="rounded-xl border border-rose-200 bg-rose-50/70 p-3 text-rose-800">
                <div className="font-semibold">หมายเหตุการส่งกลับแก้ไขจากหัวหน้างาน:</div>
                <p className="mt-0.5">{viewPlan.revisionNote}</p>
              </div>
            )}

            {/* Competency & Goal Block */}
            <div className="rounded-xl border border-[#E2E8F0] p-4 space-y-3">
              {viewPlan.competencyName && (
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#EEF2F6]">
                  <div>
                    <div className="text-[#64748B]">สมรรถนะที่เชื่อมโยง</div>
                    <div className="mt-0.5 font-semibold text-[#1E293B]">
                      {viewPlan.competencyCode ? `${viewPlan.competencyCode} — ` : ""}
                      {viewPlan.competencyName}
                    </div>
                  </div>
                  {viewPlan.currentLevel !== undefined && viewPlan.targetLevel !== undefined && (
                    <div className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1 font-semibold">
                      <span className="text-[#64748B]">Lv.{viewPlan.currentLevel}</span>
                      <span className="text-[#94A3B8]">→</span>
                      <span className="text-[#2563EB]">Lv.{viewPlan.targetLevel}</span>
                    </div>
                  )}
                </div>
              )}

              <div>
                <div className="text-[#64748B]">เป้าหมายการพัฒนาหลัก (Focus Goal)</div>
                <div className="mt-0.5 font-semibold text-[#1E293B] text-sm">{viewPlan.focusGoal}</div>
              </div>

              <div>
                <div className="text-[#64748B]">ตัวชี้วัดความสำเร็จ / ผลลัพธ์ที่คาดหวัง (Success Criteria)</div>
                <p className="mt-1 rounded-lg bg-[#F8FAFC] p-2.5 text-[#334155] leading-relaxed">
                  {viewPlan.successCriteria || "ไม่ได้ระบุตัวชี้วัดเพิ่มเติม"}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2 border-t border-[#EEF2F6]">
                <div>
                  <span className="text-[#64748B]">หัวหน้าผู้ดูแลแผน: </span>
                  <span className="font-medium text-[#1E293B]">{viewPlan.managerName}</span>
                </div>
                <div>
                  <span className="text-[#64748B]">พี่เลี้ยง / โค้ชร่วม: </span>
                  <span className="font-medium text-[#1E293B]">{viewPlan.mentorName || "—"}</span>
                </div>
              </div>
            </div>

            {/* Linked 70-20-10 Activities */}
            <div className="space-y-2">
              <div className="font-semibold text-[#1E293B]">
                กิจกรรมการพัฒนา 70-20-10 ที่เชื่อมโยง ({viewPlanActivities.length} รายการ)
              </div>
              {viewPlanActivities.length === 0 ? (
                <div className="rounded-xl border border-dashed border-[#CBD5E1] bg-[#F8FAFC] p-3 text-center text-[#64748B]">
                  ยังไม่มีรายการกิจกรรมเชื่อมโยงในแท็บ 70-20-10
                </div>
              ) : (
                <div className="space-y-1.5">
                  {viewPlanActivities.map((act) => (
                    <div
                      key={act.id}
                      className="flex items-center justify-between gap-3 rounded-lg border border-[#E2E8F0] px-3 py-2"
                    >
                      <div className="min-w-0 flex items-center gap-2">
                        <Badge variant={METHOD_META[act.method].variant}>
                          {METHOD_META[act.method].short}
                        </Badge>
                        <span className="truncate font-medium text-[#1E293B]">{act.title}</span>
                      </div>
                      <div className="flex shrink-0 items-center gap-3 text-[11px] text-[#64748B]">
                        <span>กำหนด: {act.dueDate}</span>
                        <span className="font-semibold text-[#1E293B]">{act.progress}%</span>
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
      {/* Request Revision Modal                                           */}
      {/* ---------------------------------------------------------------- */}
      <Modal
        open={Boolean(revisionTarget)}
        onClose={() => setRevisionTarget(null)}
        title="ส่งกลับแผน IDP เพื่อปรับปรุง"
        description={
          revisionTarget
            ? `${revisionTarget.code} — ${revisionTarget.employeeName} (${revisionTarget.position})`
            : undefined
        }
        size="sm"
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setRevisionTarget(null)}>
              ยกเลิก
            </Button>
            <Button
              variant="primary"
              onClick={handleConfirmRevision}
              disabled={!revisionNote.trim()}
            >
              ยืนยันการส่งกลับ
            </Button>
          </div>
        }
      >
        <div className="space-y-2 text-xs">
          <label className="block font-semibold text-[#334155]">
            ระบุเหตุผลหรือจุดที่ต้องการให้ปรับปรุง *
          </label>
          <textarea
            rows={3}
            value={revisionNote}
            onChange={(e) => setRevisionNote(e.target.value)}
            placeholder="เช่น กรุณาเพิ่มกิจกรรมแบบ 70% On-the-Job และระบุตัวชี้วัดความสำเร็จให้ชัดเจนขึ้น"
            className="w-full rounded-xl border border-[#E2E8F0] p-3 text-xs text-[#1E293B] focus:border-[#2563EB] focus:outline-hidden"
          />
        </div>
      </Modal>
    </div>
  );
}
