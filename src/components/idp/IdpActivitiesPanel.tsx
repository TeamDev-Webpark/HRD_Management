"use client";

import { useMemo, useState } from "react";
import {
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  Eye,
  FolderOpen,
  Pencil,
  Plus,
  SlidersHorizontal,
  Trash2,
  UserCheck,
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
  IdpActivityStatus,
  IdpMethod,
} from "@/data/mock/idpData";
import { INITIAL_COMPETENCY_DICTIONARY } from "@/data/mock/competencyFramework";

interface IdpActivitiesPanelProps {
  items: IdpActivityItem[];
  plans?: EmployeeIdpItem[];
  onChange: (items: IdpActivityItem[]) => void;
  onNotify: (message: string) => void;
}

const PAGE_SIZE = 6;

const METHOD_META: Record<
  IdpMethod,
  {
    label: string;
    short: string;
    variant: "primary" | "warning" | "success";
    hint: string;
    providerLabel: string;
    providerPlaceholder: string;
    titlePlaceholder: string;
    deliverablePlaceholder: string;
  }
> = {
  "70-ojt": {
    label: "70% On-the-Job",
    short: "70% OJT",
    variant: "primary",
    hint: "เรียนรู้จากการลงมือปฏิบัติจริง โปรเจกต์พิเศษ หรือ Job Rotation",
    providerLabel: "ผู้มอบหมายงาน / Project Sponsor",
    providerPlaceholder: "เช่น ชื่อหัวหน้างาน หรือผู้ดูแลโครงการ",
    titlePlaceholder: "เช่น นำทีมออกแบบและย้ายระบบ Auth ข้าม 3 ทีม",
    deliverablePlaceholder: "เช่น เอกสาร Architecture Plan และส่งมอบระบบใช้งานจริงโดย Zero Downtime",
  },
  "20-coaching": {
    label: "20% Coaching",
    short: "20% Coaching",
    variant: "warning",
    hint: "เรียนรู้จากการโค้ชชิ่ง พี่เลี้ยง (Mentoring) และรับ Feedback",
    providerLabel: "ผู้โค้ช / พี่เลี้ยง (Coach / Mentor)",
    providerPlaceholder: "เช่น ชื่อผู้จัดการฝ่าย หรือ Executive Mentor (พร้อมจำนวนรอบ)",
    titlePlaceholder: "เช่น 1-on-1 Coaching การบริหารทีมและให้ Feedback เดือนละ 1 ครั้ง",
    deliverablePlaceholder: "เช่น บันทึก Coaching Log ครบ 6 ครั้ง และแผนพัฒนาทีมงาน",
  },
  "10-training": {
    label: "10% Training",
    short: "10% Training",
    variant: "success",
    hint: "เรียนรู้ผ่านหลักสูตรฝึกอบรม คอร์สออนไลน์ (LMS) หรือสัมมนา",
    providerLabel: "สถาบันฝึกอบรม / แหล่งเรียนรู้ (Provider / LMS)",
    providerPlaceholder: "เช่น LMS องค์กร, Coursera, AWS Training, สถาบันภายนอก",
    titlePlaceholder: "เช่น อบรมหลักสูตร People Analytics & Data Storytelling",
    deliverablePlaceholder: "เช่น ใบรับรองการจบหลักสูตร (คะแนน ≥ 80%) และชิ้นงานประยุกต์ใช้จริง 1 ชิ้น",
  },
};

const STATUS_META: Record<
  IdpActivityStatus,
  { label: string; variant: "neutral" | "primary" | "success" }
> = {
  planned: { label: "วางแผนแล้ว", variant: "neutral" },
  "in-progress": { label: "กำลังดำเนินการ", variant: "primary" },
  done: { label: "เสร็จสิ้น", variant: "success" },
};

function formatThaiDateShort(isoDate?: string): string {
  if (!isoDate) return "—";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return isoDate;
  const [y, m, d] = isoDate.split("-").map(Number);
  const months = ["ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.", "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค."];
  return `${d} ${months[(m - 1) % 12]} ${y + 543}`;
}

export function IdpActivitiesPanel({
  items,
  plans = [],
  onChange,
  onNotify,
}: IdpActivitiesPanelProps) {
  const [search, setSearch] = useState("");
  const [methodFilter, setMethodFilter] = useState<"all" | IdpMethod>("all");
  const [statusFilter, setStatusFilter] = useState<"all" | IdpActivityStatus>("all");
  const [planFilter, setPlanFilter] = useState<string>("all");
  const [page, setPage] = useState(1);

  // Add / Edit Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "edit">("create");
  const [editingActivity, setEditingActivity] = useState<IdpActivityItem | null>(null);

  const [formIdpCode, setFormIdpCode] = useState(plans[0]?.code ?? "IDP-69-01");
  const [formMethod, setFormMethod] = useState<IdpMethod>("70-ojt");
  const [formTitle, setFormTitle] = useState("");
  const [formProvider, setFormProvider] = useState("");
  const [formDeliverable, setFormDeliverable] = useState("");
  const [formStartDate, setFormStartDate] = useState("2026-12-01");
  const [formDueDate, setFormDueDate] = useState("2027-03-31");
  const [formHours, setFormHours] = useState("16");
  const [formBudget, setFormBudget] = useState("");

  // Progress Update Modal state
  const [progressTarget, setProgressTarget] = useState<IdpActivityItem | null>(null);
  const [formProgress, setFormProgress] = useState<number>(50);
  const [formEvidence, setFormEvidence] = useState("");

  // View Detail Modal state
  const [viewTarget, setViewTarget] = useState<IdpActivityItem | null>(null);

  // Delete Confirmation Modal state
  const [deleteTarget, setDeleteTarget] = useState<IdpActivityItem | null>(null);

  // Active plan selected in create/edit modal
  const selectedPlan = useMemo(
    () => plans.find((p) => p.code === formIdpCode) ?? null,
    [plans, formIdpCode]
  );

  // Recommended courses from competency linked to selected plan
  const recommendedCourses = useMemo(() => {
    if (!selectedPlan?.competencyCode && !selectedPlan?.competencyName) return [];
    const def = INITIAL_COMPETENCY_DICTIONARY.find(
      (c) =>
        (selectedPlan.competencyCode && c.code === selectedPlan.competencyCode) ||
        c.name === selectedPlan.competencyName
    );
    return def?.mappedCourses ?? [];
  }, [selectedPlan]);

  // Filter rows
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (methodFilter !== "all" && item.method !== methodFilter) return false;
      if (statusFilter !== "all" && item.status !== statusFilter) return false;
      if (planFilter !== "all" && item.idpCode !== planFilter) return false;
      if (!q) return true;
      return (
        item.code.toLowerCase().includes(q) ||
        item.employeeName.toLowerCase().includes(q) ||
        item.title.toLowerCase().includes(q) ||
        item.idpCode.toLowerCase().includes(q) ||
        (item.competencyName ?? "").toLowerCase().includes(q) ||
        (item.coachOrProvider ?? "").toLowerCase().includes(q)
      );
    });
  }, [items, search, methodFilter, statusFilter, planFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paged = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  // Open Create Modal
  const openCreateModal = () => {
    const defaultPlan = plans[0];
    setModalMode("create");
    setEditingActivity(null);
    setFormIdpCode(defaultPlan?.code ?? "IDP-69-01");
    setFormMethod("70-ojt");
    setFormTitle("");
    setFormProvider(defaultPlan?.managerName ?? "");
    setFormDeliverable("");
    setFormStartDate("2026-12-01");
    setFormDueDate(defaultPlan?.endDate ?? "2027-03-31");
    setFormHours("20");
    setFormBudget("");
    setModalOpen(true);
  };

  // Open Edit Modal
  const openEditModal = (item: IdpActivityItem) => {
    setModalMode("edit");
    setEditingActivity(item);
    setFormIdpCode(item.idpCode);
    setFormMethod(item.method);
    setFormTitle(item.title);
    setFormProvider(item.coachOrProvider ?? "");
    setFormDeliverable(item.deliverable ?? "");
    setFormStartDate(item.startDate ?? "2026-12-01");
    setFormDueDate(/^\d{4}-\d{2}-\d{2}$/.test(item.dueDate) ? item.dueDate : "2027-03-31");
    setFormHours(item.estimatedHours ? String(item.estimatedHours) : "");
    setFormBudget(item.budget ? String(item.budget) : "");
    setModalOpen(true);
  };

  // Switch method and auto-suggest provider cleanly
  const handleChangeMethod = (nextMethod: IdpMethod) => {
    setFormMethod(nextMethod);
    if (modalMode === "create" && selectedPlan) {
      if (nextMethod === "70-ojt") {
        setFormProvider(selectedPlan.managerName);
        setFormHours("40");
        setFormBudget("");
      } else if (nextMethod === "20-coaching") {
        setFormProvider(selectedPlan.mentorName || selectedPlan.managerName);
        setFormHours("12");
        setFormBudget("");
      } else if (nextMethod === "10-training") {
        setFormProvider("LMS องค์กร");
        setFormHours("16");
      }
    }
  };

  // Save Activity (Create or Edit)
  const handleSaveActivity = () => {
    if (!formTitle.trim()) return;
    const linkedPlan = plans.find((p) => p.code === formIdpCode);
    const parsedHours = formHours.trim() ? Number(formHours) : undefined;
    const parsedBudget = formBudget.trim() ? Number(formBudget) : 0;

    if (modalMode === "create") {
      const nextNum = String(items.length + 1).padStart(2, "0");
      const created: IdpActivityItem = {
        id: `ACT-${Date.now()}`,
        code: `ACT-69-${nextNum}`,
        idpCode: linkedPlan?.code ?? formIdpCode,
        employeeCode: linkedPlan?.employeeCode,
        employeeName: linkedPlan?.employeeName ?? "พนักงาน",
        department: linkedPlan?.department ?? "—",
        competencyName: linkedPlan?.competencyName,
        title: formTitle.trim(),
        method: formMethod,
        startDate: formStartDate,
        dueDate: formatThaiDateShort(formDueDate),
        estimatedHours: parsedHours && !Number.isNaN(parsedHours) ? parsedHours : undefined,
        budget: formMethod === "10-training" && !Number.isNaN(parsedBudget) ? parsedBudget : 0,
        coachOrProvider: formProvider.trim() || undefined,
        deliverable: formDeliverable.trim() || undefined,
        progress: 0,
        status: "planned",
      };
      onChange([created, ...items]);
      onNotify(`เพิ่มกิจกรรมพัฒนา "${created.title}" เข้าแผน ${created.idpCode} เรียบร้อยแล้ว`);
    } else if (modalMode === "edit" && editingActivity) {
      onChange(
        items.map((row) =>
          row.id === editingActivity.id
            ? {
                ...row,
                idpCode: linkedPlan?.code ?? formIdpCode,
                employeeCode: linkedPlan?.employeeCode ?? row.employeeCode,
                employeeName: linkedPlan?.employeeName ?? row.employeeName,
                department: linkedPlan?.department ?? row.department,
                competencyName: linkedPlan?.competencyName ?? row.competencyName,
                title: formTitle.trim(),
                method: formMethod,
                startDate: formStartDate,
                dueDate: formatThaiDateShort(formDueDate),
                estimatedHours: parsedHours && !Number.isNaN(parsedHours) ? parsedHours : undefined,
                budget: formMethod === "10-training" && !Number.isNaN(parsedBudget) ? parsedBudget : 0,
                coachOrProvider: formProvider.trim() || undefined,
                deliverable: formDeliverable.trim() || undefined,
              }
            : row
        )
      );
      onNotify(`อัปเดตรายละเอียดกิจกรรม "${formTitle.trim()}" เรียบร้อยแล้ว`);
    }
    setModalOpen(false);
  };

  // Open Progress Update Modal
  const openProgressModal = (item: IdpActivityItem) => {
    setProgressTarget(item);
    setFormProgress(item.progress);
    setFormEvidence(item.evidenceNote ?? "");
  };

  // Save Progress & Evidence
  const handleSaveProgress = () => {
    if (!progressTarget) return;
    const clamped = Math.max(0, Math.min(100, formProgress));
    const nextStatus: IdpActivityStatus =
      clamped === 100 ? "done" : clamped > 0 ? "in-progress" : "planned";

    onChange(
      items.map((row) =>
        row.id === progressTarget.id
          ? {
              ...row,
              progress: clamped,
              status: nextStatus,
              evidenceNote: formEvidence.trim() || row.evidenceNote,
            }
          : row
      )
    );
    onNotify(
      `อัปเดตความคืบหน้ากิจกรรม "${progressTarget.title}" เป็น ${clamped}% และซิงค์แผน ${progressTarget.idpCode} แล้ว`
    );
    setProgressTarget(null);
  };

  // Confirm Delete
  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    onChange(items.filter((row) => row.id !== deleteTarget.id));
    onNotify(`ลบกิจกรรมพัฒนา "${deleteTarget.title}" ออกจากแผน ${deleteTarget.idpCode} แล้ว`);
    setDeleteTarget(null);
  };

  const methodCfg = METHOD_META[formMethod];

  return (
    <div className="space-y-4">
      {/* Search & Filters Header */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-1 flex-wrap items-center gap-2.5">
          <SearchBar
            value={search}
            onChange={(v) => {
              setSearch(v);
              setPage(1);
            }}
            placeholder="ค้นหากิจกรรม, พนักงาน, รหัส IDP หรือผู้โค้ช/สถาบัน..."
            className="w-full sm:w-72"
          />
          <Select
            aria-label="กรองตามรูปแบบ 70-20-10"
            value={methodFilter}
            onChange={(v) => {
              setMethodFilter(v as "all" | IdpMethod);
              setPage(1);
            }}
            options={[
              { value: "all", label: "รูปแบบ 70-20-10: ทั้งหมด" },
              { value: "70-ojt", label: "70% On-the-Job" },
              { value: "20-coaching", label: "20% Coaching" },
              { value: "10-training", label: "10% Training" },
            ]}
            className="w-48"
          />
          <Select
            aria-label="กรองตามสถานะกิจกรรม"
            value={statusFilter}
            onChange={(v) => {
              setStatusFilter(v as "all" | IdpActivityStatus);
              setPage(1);
            }}
            options={[
              { value: "all", label: "สถานะ: ทั้งหมด" },
              { value: "planned", label: "วางแผนแล้ว" },
              { value: "in-progress", label: "กำลังดำเนินการ" },
              { value: "done", label: "เสร็จสิ้น" },
            ]}
            className="w-40"
          />
          {plans.length > 0 && (
            <Select
              aria-label="กรองตามแผน IDP"
              value={planFilter}
              onChange={(v) => {
                setPlanFilter(v);
                setPage(1);
              }}
              options={[
                { value: "all", label: "แผน IDP: ทั้งหมด" },
                ...plans.map((p) => ({
                  value: p.code,
                  label: `${p.code} — ${p.employeeName}`,
                })),
              ]}
              className="w-48"
            />
          )}
        </div>
        <Button
          variant="primary"
          leftIcon={<Plus className="h-4 w-4" />}
          onClick={openCreateModal}
        >
          เพิ่มกิจกรรมพัฒนา
        </Button>
      </div>

      {/* Activities Table */}
      {paged.length === 0 ? (
        <EmptyState
          icon={<FolderOpen className="h-6 w-6" />}
          title="ไม่พบกิจกรรมการพัฒนา"
          description="ลองปรับคำค้นหาหรือเพิ่มกิจกรรมใหม่ภายใต้โมเดล 70-20-10"
        />
      ) : (
        <TableContainer>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[19%]">แผน IDP / พนักงาน</TableHead>
                <TableHead className="w-[29%]">กิจกรรมพัฒนาและผลลัพธ์</TableHead>
                <TableHead className="w-[14%] text-center">รูปแบบ 70-20-10</TableHead>
                <TableHead className="w-[13%]">ความคืบหน้า</TableHead>
                <TableHead className="w-[12%] text-center">กำหนดเสร็จ / ชม.</TableHead>
                <TableHead className="w-[13%] text-center">จัดการ</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paged.map((item) => {
                const mMeta = METHOD_META[item.method];
                const sMeta = STATUS_META[item.status];
                return (
                  <TableRow key={item.id}>
                    <TableCell>
                      <div className="flex items-center gap-1.5">
                        <span className="inline-block rounded-md bg-[#F1F5F9] px-1.5 py-0.5 font-mono text-[11px] font-semibold text-[#475569]">
                          {item.idpCode}
                        </span>
                        <span className="font-semibold text-[#1E293B]">{item.employeeName}</span>
                      </div>
                      <div className="mt-1 text-xs text-[#64748B]">{item.department}</div>
                      {item.competencyName && (
                        <div className="mt-0.5 text-[11px] text-[#2563EB] line-clamp-1">
                          {item.competencyName}
                        </div>
                      )}
                    </TableCell>

                    <TableCell>
                      <div className="font-medium text-[#1E293B] leading-snug">{item.title}</div>
                      {item.coachOrProvider && (
                        <div className="mt-1 flex items-center gap-1 text-[11px] text-[#64748B]">
                          <UserCheck className="h-3 w-3 shrink-0 text-[#94A3B8]" />
                          <span className="truncate">{item.coachOrProvider}</span>
                        </div>
                      )}
                      {item.deliverable && (
                        <div className="mt-0.5 text-[11px] text-[#94A3B8] line-clamp-1">
                          ผลลัพธ์: {item.deliverable}
                        </div>
                      )}
                    </TableCell>

                    <TableCell className="text-center">
                      <Tooltip content={mMeta.hint}>
                        <Badge variant={mMeta.variant}>{mMeta.short}</Badge>
                      </Tooltip>
                      <div className="mt-1">
                        <Badge variant={sMeta.variant} dot>
                          {sMeta.label}
                        </Badge>
                      </div>
                    </TableCell>

                    <TableCell>
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-[#64748B]">คืบหน้า</span>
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
                    </TableCell>

                    <TableCell className="text-center">
                      <div className="text-xs font-medium text-[#334155]">{item.dueDate}</div>
                      {item.estimatedHours ? (
                        <div className="mt-0.5 inline-flex items-center gap-1 text-[11px] text-[#64748B]">
                          <Clock className="h-3 w-3 text-[#94A3B8]" />
                          <span>{item.estimatedHours} ชม.</span>
                        </div>
                      ) : (
                        <div className="mt-0.5 text-[11px] text-[#94A3B8]">—</div>
                      )}
                    </TableCell>

                    <TableCell>
                      <div className="flex items-center justify-center gap-1">
                        <Tooltip content="ดูรายละเอียดกิจกรรมและหลักฐาน">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => setViewTarget(item)}
                            className="h-8 w-8 p-0"
                          >
                            <Eye className="h-3.5 w-3.5 text-[#64748B]" />
                          </Button>
                        </Tooltip>
                        <Tooltip content="อัปเดตความคืบหน้าและแนบหลักฐาน">
                          <Button
                            size="sm"
                            variant={item.status === "done" ? "outline" : "primary"}
                            onClick={() => openProgressModal(item)}
                            className="h-8 px-2 text-xs"
                            leftIcon={<SlidersHorizontal className="h-3 w-3" />}
                          >
                            อัปเดต
                          </Button>
                        </Tooltip>
                        <Tooltip content="แก้ไขกิจกรรม">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => openEditModal(item)}
                            className="h-8 w-8 p-0"
                          >
                            <Pencil className="h-3.5 w-3.5 text-[#64748B]" />
                          </Button>
                        </Tooltip>
                        <Tooltip content="ลบกิจกรรม">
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
      {/* Add / Edit Activity Modal (Context-Aware 70-20-10 Form)          */}
      {/* ---------------------------------------------------------------- */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={
          modalMode === "create"
            ? "เพิ่มกิจกรรมการพัฒนา (70-20-10)"
            : `แก้ไขกิจกรรมพัฒนา (${editingActivity?.code})`
        }
        description="ผูกกิจกรรมเข้ากับแผน IDP จริงของพนักงาน พร้อมระบุผลลัพธ์ที่ต้องส่งมอบและชั่วโมงการพัฒนา"
        size="lg"
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              ยกเลิก
            </Button>
            <Button
              variant="primary"
              leftIcon={<CheckCircle2 className="h-4 w-4" />}
              onClick={handleSaveActivity}
              disabled={!formTitle.trim() || !formDeliverable.trim()}
            >
              {modalMode === "create" ? "บันทึกกิจกรรม" : "บันทึกการแก้ไข"}
            </Button>
          </div>
        }
      >
        <div className="space-y-4 text-xs">
          {/* Select Real IDP Plan (No Hardcoded IDP-69-01) */}
          <Select
            label="เชื่อมโยงกับแผนพัฒนา IDP ของพนักงาน"
            required
            searchable
            searchPlaceholder="ค้นหารหัสแผน IDP, ชื่อพนักงาน หรือเป้าหมาย..."
            value={formIdpCode}
            onChange={(code) => {
              setFormIdpCode(code);
              const nextPlan = plans.find((p) => p.code === code);
              if (nextPlan && modalMode === "create") {
                if (formMethod === "70-ojt") setFormProvider(nextPlan.managerName);
                if (formMethod === "20-coaching")
                  setFormProvider(nextPlan.mentorName || nextPlan.managerName);
                if (nextPlan.endDate) setFormDueDate(nextPlan.endDate);
              }
            }}
            options={plans.map((p) => ({
              value: p.code,
              label: `${p.code} — ${p.employeeName} (${p.department})`,
            }))}
          />

          {/* Selected Plan Context Preview */}
          {selectedPlan && (
            <div className="rounded-xl border border-[#EEF2F6] bg-[#F8FAFC] p-3 space-y-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold text-[#1E293B]">
                  เป้าหมายแผน: {selectedPlan.focusGoal}
                </span>
                {selectedPlan.competencyName && (
                  <span className="rounded-md bg-[#EFF6FF] px-2 py-0.5 text-[11px] font-medium text-[#1D4ED8]">
                    {selectedPlan.competencyCode ? `${selectedPlan.competencyCode}: ` : ""}
                    {selectedPlan.competencyName}
                  </span>
                )}
              </div>
              <div className="text-[11px] text-[#64748B]">
                ตำแหน่ง: {selectedPlan.position} • หัวหน้าผู้ดูแล: {selectedPlan.managerName}
              </div>
            </div>
          )}

          {/* 70-20-10 Method Selector Cards */}
          <div className="space-y-1.5">
            <label className="block font-semibold text-[#334155]">
              รูปแบบการเรียนรู้ตามหลัก 70-20-10 *
            </label>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              {(["70-ojt", "20-coaching", "10-training"] as IdpMethod[]).map((methodKey) => {
                const cfg = METHOD_META[methodKey];
                const active = formMethod === methodKey;
                return (
                  <button
                    key={methodKey}
                    type="button"
                    onClick={() => handleChangeMethod(methodKey)}
                    className={`rounded-xl border p-3 text-left transition-colors ${
                      active
                        ? "border-[#2563EB] bg-[#EFF6FF] text-[#1D4ED8]"
                        : "border-[#E2E8F0] bg-white text-[#334155] hover:bg-[#F8FAFC]"
                    }`}
                  >
                    <div className="font-semibold">{cfg.label}</div>
                    <div className="mt-0.5 text-[11px] opacity-80 leading-snug">{cfg.hint}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quick-pick Recommended Courses when 10% Training is chosen */}
          {formMethod === "10-training" && recommendedCourses.length > 0 && (
            <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 space-y-2">
              <div className="font-semibold text-[#1E293B]">
                หลักสูตร LMS แนะนำสำหรับสมรรถนะของแผนนี้ (คลิกเพื่อเลือก):
              </div>
              <div className="flex flex-wrap gap-1.5">
                {recommendedCourses.map((course) => (
                  <button
                    key={course}
                    type="button"
                    onClick={() => {
                      setFormTitle(`อบรมหลักสูตร: ${course}`);
                      setFormProvider("LMS องค์กร");
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-2.5 py-1 text-[11px] font-medium text-[#334155] hover:border-[#2563EB] hover:text-[#2563EB]"
                  >
                    <BookOpen className="h-3 w-3" />
                    <span>{course}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Activity Title */}
          <Input
            label="ชื่อกิจกรรมการพัฒนา"
            required
            placeholder={methodCfg.titlePlaceholder}
            value={formTitle}
            onChange={(e) => setFormTitle(e.target.value)}
          />

          {/* Method-Specific Provider / Coach & Budget */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Input
              label={methodCfg.providerLabel}
              placeholder={methodCfg.providerPlaceholder}
              value={formProvider}
              onChange={(e) => setFormProvider(e.target.value)}
            />
            {formMethod === "10-training" ? (
              <Input
                label="งบประมาณค่าอบรม (บาท)"
                type="number"
                placeholder="0 (หากเรียนผ่าน LMS ภายใน)"
                value={formBudget}
                onChange={(e) => setFormBudget(e.target.value)}
              />
            ) : (
              <Input
                label="จำนวนชั่วโมงพัฒนาโดยประมาณ (ชั่วโมง)"
                type="number"
                placeholder="เช่น 20"
                value={formHours}
                onChange={(e) => setFormHours(e.target.value)}
              />
            )}
          </div>

          {/* Dates & Hours */}
          <div className={`grid grid-cols-1 gap-3 ${formMethod === "10-training" ? "sm:grid-cols-3" : "sm:grid-cols-2"}`}>
            <Input
              type="date"
              label="วันที่เริ่มต้น"
              value={formStartDate}
              onChange={(e) => setFormStartDate(e.target.value)}
            />
            <Input
              type="date"
              label="กำหนดเสร็จสิ้น"
              required
              value={formDueDate}
              onChange={(e) => setFormDueDate(e.target.value)}
            />
            {formMethod === "10-training" && (
              <Input
                label="ชั่วโมงเรียนรู้ (Learning Hours)"
                type="number"
                placeholder="เช่น 18"
                value={formHours}
                onChange={(e) => setFormHours(e.target.value)}
              />
            )}
          </div>

          {/* Expected Deliverable / Evidence */}
          <div className="space-y-1.5">
            <label className="block font-semibold text-[#334155]">
              ผลลัพธ์ / หลักฐานที่ต้องส่งมอบเพื่อปิดกิจกรรม (Deliverable / Evidence) *
            </label>
            <textarea
              rows={2}
              value={formDeliverable}
              onChange={(e) => setFormDeliverable(e.target.value)}
              placeholder={methodCfg.deliverablePlaceholder}
              className="w-full rounded-xl border border-[#E2E8F0] p-3 text-xs text-[#1E293B] focus:border-[#2563EB] focus:outline-hidden"
            />
          </div>
        </div>
      </Modal>

      {/* ---------------------------------------------------------------- */}
      {/* Progress & Evidence Update Modal                                 */}
      {/* ---------------------------------------------------------------- */}
      <Modal
        open={Boolean(progressTarget)}
        onClose={() => setProgressTarget(null)}
        title="อัปเดตความคืบหน้าและบันทึกหลักฐาน"
        description={
          progressTarget
            ? `${progressTarget.code} (${progressTarget.idpCode}) — ${progressTarget.employeeName}`
            : undefined
        }
        size="md"
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setProgressTarget(null)}>
              ยกเลิก
            </Button>
            <Button
              variant="primary"
              leftIcon={<CheckCircle2 className="h-4 w-4" />}
              onClick={handleSaveProgress}
            >
              บันทึกความคืบหน้า ({formProgress}%)
            </Button>
          </div>
        }
      >
        {progressTarget && (
          <div className="space-y-4 text-xs">
            <div className="rounded-xl border border-[#EEF2F6] bg-[#F8FAFC] p-3">
              <div className="font-semibold text-[#1E293B]">{progressTarget.title}</div>
              {progressTarget.deliverable && (
                <div className="mt-1 text-[#64748B]">
                  เกณฑ์ส่งมอบ: {progressTarget.deliverable}
                </div>
              )}
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="font-semibold text-[#334155]">ระดับความคืบหน้าปัจจุบัน (%)</label>
                <span className="font-bold text-sm text-[#2563EB]">{formProgress}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                step={5}
                value={formProgress}
                onChange={(e) => setFormProgress(Number(e.target.value))}
                className="w-full accent-[#2563EB]"
              />
              <div className="flex justify-between gap-1.5">
                {[0, 25, 50, 75, 100].map((pct) => (
                  <button
                    key={pct}
                    type="button"
                    onClick={() => setFormProgress(pct)}
                    className={`flex-1 rounded-lg border py-1 text-[11px] font-medium transition-colors ${
                      formProgress === pct
                        ? "border-[#2563EB] bg-[#EFF6FF] text-[#1D4ED8]"
                        : "border-[#E2E8F0] bg-white text-[#64748B] hover:bg-[#F8FAFC]"
                    }`}
                  >
                    {pct}%
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block font-semibold text-[#334155]">
                บันทึกผลการดำเนินงาน / หลักฐานอ้างอิง (Progress & Evidence Note)
              </label>
              <textarea
                rows={3}
                value={formEvidence}
                onChange={(e) => setFormEvidence(e.target.value)}
                placeholder="เช่น สอบผ่านหลักสูตรแล้ว 92%, ส่งมอบงานเฟส 1 เรียบร้อย หรือแนบลิงก์เอกสารผลงาน..."
                className="w-full rounded-xl border border-[#E2E8F0] p-3 text-xs text-[#1E293B] focus:border-[#2563EB] focus:outline-hidden"
              />
            </div>
          </div>
        )}
      </Modal>

      {/* ---------------------------------------------------------------- */}
      {/* View Detail Modal                                                */}
      {/* ---------------------------------------------------------------- */}
      <Modal
        open={Boolean(viewTarget)}
        onClose={() => setViewTarget(null)}
        title={viewTarget ? `รายละเอียดกิจกรรม — ${viewTarget.code}` : "รายละเอียดกิจกรรม"}
        description={
          viewTarget
            ? `${viewTarget.employeeName} (${viewTarget.department}) • แผน ${viewTarget.idpCode}`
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
                leftIcon={<SlidersHorizontal className="h-3.5 w-3.5" />}
                onClick={() => {
                  const target = viewTarget;
                  setViewTarget(null);
                  openProgressModal(target);
                }}
              >
                อัปเดตความคืบหน้า
              </Button>
            )}
          </div>
        }
      >
        {viewTarget && (
          <div className="space-y-4 text-xs">
            <div className="rounded-xl border border-[#EEF2F6] bg-[#F8FAFC] p-3.5 space-y-2">
              <div className="flex items-start justify-between gap-2">
                <span className="font-semibold text-sm text-[#1E293B]">{viewTarget.title}</span>
                <Badge variant={METHOD_META[viewTarget.method].variant}>
                  {METHOD_META[viewTarget.method].short}
                </Badge>
              </div>
              {viewTarget.competencyName && (
                <div className="text-[#2563EB] font-medium">
                  สมรรถนะที่พัฒนา: {viewTarget.competencyName}
                </div>
              )}
            </div>

            <div className="rounded-xl border border-[#E2E8F0] p-4 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <span className="text-[#64748B] block">ผู้โค้ช / ผู้ดูแล / สถาบัน</span>
                  <div className="mt-0.5 font-medium text-[#1E293B]">
                    {viewTarget.coachOrProvider || "—"}
                  </div>
                </div>
                <div>
                  <span className="text-[#64748B] block">กำหนดแล้วเสร็จ</span>
                  <div className="mt-0.5 flex items-center gap-1 font-medium text-[#1E293B]">
                    <Calendar className="h-3.5 w-3.5 text-[#94A3B8]" />
                    <span>{viewTarget.dueDate}</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 pt-2 border-t border-[#EEF2F6]">
                <div>
                  <span className="text-[#64748B] block">ความคืบหน้า</span>
                  <div className="mt-0.5 font-bold text-[#1E293B]">{viewTarget.progress}%</div>
                </div>
                <div>
                  <span className="text-[#64748B] block">ชั่วโมงพัฒนา</span>
                  <div className="mt-0.5 font-medium text-[#1E293B]">
                    {viewTarget.estimatedHours ? `${viewTarget.estimatedHours} ชม.` : "—"}
                  </div>
                </div>
                <div>
                  <span className="text-[#64748B] block">งบประมาณ</span>
                  <div className="mt-0.5 font-medium text-[#1E293B]">
                    {viewTarget.budget ? `${viewTarget.budget.toLocaleString()} บาท` : "ไม่มีค่าใช้จ่าย"}
                  </div>
                </div>
              </div>

              <div className="pt-2 border-t border-[#EEF2F6]">
                <span className="text-[#64748B] block">ผลลัพธ์ที่ต้องส่งมอบ (Deliverable)</span>
                <p className="mt-1 rounded-lg bg-[#F8FAFC] p-2.5 text-[#334155] leading-relaxed">
                  {viewTarget.deliverable || "ไม่ได้ระบุ"}
                </p>
              </div>

              <div>
                <span className="text-[#64748B] block">หลักฐานและความคืบหน้าล่าสุด</span>
                <p className="mt-1 rounded-lg bg-[#F8FAFC] p-2.5 text-[#334155] leading-relaxed">
                  {viewTarget.evidenceNote || "ยังไม่มีการบันทึกความคืบหน้า"}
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
        title="ยืนยันการลบกิจกรรมพัฒนา"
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
              ต้องการลบกิจกรรม <strong>{deleteTarget.title}</strong> ออกจากแผน{" "}
              <strong>{deleteTarget.idpCode}</strong> ใช่หรือไม่?
            </p>
            <p className="text-[#94A3B8]">
              ระบบจะคำนวณจำนวนกิจกรรมและความคืบหน้ารวมของแผน IDP ใหม่อัตโนมัติ
            </p>
          </div>
        )}
      </Modal>
    </div>
  );
}
