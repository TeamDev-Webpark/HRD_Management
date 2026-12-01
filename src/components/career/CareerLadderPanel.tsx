"use client";

import { useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Award,
  CheckCircle2,
  ChevronRight,
  Clock,
  FolderOpen,
  Layers,
  Pencil,
  Plus,
  Power,
  Sparkles,
  Trash2,
  Trophy,
  X,
} from "lucide-react";
import {
  Badge,
  Button,
  EmptyState,
  Input,
  Modal,
  SearchBar,
  Select,
  Tooltip,
} from "@/components/ui";
import type {
  CareerPathItem,
  CareerRequirementItem,
  CareerTrackType,
  JobFamilyItem,
} from "@/data/mock/careerPathData";

interface CareerLadderPanelProps {
  items: CareerPathItem[];
  jobFamilies?: JobFamilyItem[];
  requirements?: CareerRequirementItem[];
  onChange: (items: CareerPathItem[]) => void;
  onNotify: (message: string) => void;
}

interface DraftStep {
  id: string;
  title: string;
  grade: string;
}

const TRACK_META: Record<
  CareerTrackType,
  {
    label: string;
    shortLabel: string;
    variant: "primary" | "success" | "warning";
    hint: string;
    dotColor: string;
  }
> = {
  Management: {
    label: "Management Track",
    shortLabel: "Management",
    variant: "primary",
    hint: "สายบริหารทีมและผู้จัดการหน่วยงาน",
    dotColor: "bg-[#2563EB]",
  },
  Specialist: {
    label: "Specialist Track",
    shortLabel: "Specialist",
    variant: "success",
    hint: "สายผู้เชี่ยวชาญเฉพาะทางระดับสูง (Individual Contributor)",
    dotColor: "bg-emerald-500",
  },
  Dual: {
    label: "Dual Track",
    shortLabel: "Dual Track",
    variant: "warning",
    hint: "รองรับการเติบโตสลับได้ทั้งสายผู้เชี่ยวชาญและสายบริหาร",
    dotColor: "bg-amber-500",
  },
};

const JOB_GRADES = [
  "JG-03",
  "JG-04",
  "JG-05",
  "JG-06",
  "JG-07",
  "JG-08",
  "JG-09",
  "JG-10",
];

function parseStep(raw: string): { title: string; grade: string | null } {
  const match = raw.match(/^(.*?)\s*\(([^)]+)\)\s*$/);
  if (match) {
    return { title: match[1].trim(), grade: match[2].trim() };
  }
  return { title: raw.trim(), grade: null };
}

export function CareerLadderPanel({
  items,
  jobFamilies = [],
  requirements = [],
  onChange,
  onNotify,
}: CareerLadderPanelProps) {
  const [search, setSearch] = useState("");
  const [familyFilter, setFamilyFilter] = useState("all");
  const [trackFilter, setTrackFilter] = useState<"all" | CareerTrackType>("all");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive">("all");
  const [selectedId, setSelectedId] = useState<string>(items[0]?.id ?? "");

  // Create / Edit Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<CareerPathItem | null>(null);

  const [formCode, setFormCode] = useState("");
  const [formFamily, setFormFamily] = useState("");
  const [formTrackName, setFormTrackName] = useState("");
  const [formTrackType, setFormTrackType] = useState<CareerTrackType>("Specialist");
  const [formMinYears, setFormMinYears] = useState("6");
  const [formDescription, setFormDescription] = useState("");
  const [formActive, setFormActive] = useState(true);
  const [draftSteps, setDraftSteps] = useState<DraftStep[]>([]);
  const [newStepTitle, setNewStepTitle] = useState("");
  const [newStepGrade, setNewStepGrade] = useState("JG-05");

  // Delete Confirm Modal
  const [deleteTarget, setDeleteTarget] = useState<CareerPathItem | null>(null);

  const familyFilterOptions = useMemo(() => {
    const families = Array.from(
      new Set([
        ...jobFamilies.map((f) => f.name),
        ...items.map((i) => i.jobFamilyName),
      ])
    );
    return [
      { value: "all", label: "กลุ่มสายงาน: ทั้งหมด" },
      ...families.map((f) => ({ value: f, label: f })),
    ];
  }, [items, jobFamilies]);

  const formFamilyOptions = useMemo(() => {
    const families = Array.from(
      new Set([
        ...jobFamilies.filter((f) => f.active).map((f) => f.name),
        ...items.map((i) => i.jobFamilyName),
      ])
    );
    return families.map((f) => ({ value: f, label: f }));
  }, [items, jobFamilies]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (familyFilter !== "all" && item.jobFamilyName !== familyFilter) return false;
      if (trackFilter !== "all" && item.trackType !== trackFilter) return false;
      if (statusFilter === "active" && !item.active) return false;
      if (statusFilter === "inactive" && item.active) return false;
      if (!q) return true;
      return (
        item.code.toLowerCase().includes(q) ||
        item.trackName.toLowerCase().includes(q) ||
        item.jobFamilyName.toLowerCase().includes(q) ||
        item.steps.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [items, search, familyFilter, trackFilter, statusFilter]);

  const activeItem = useMemo(
    () => filtered.find((item) => item.id === selectedId) ?? filtered[0] ?? null,
    [filtered, selectedId]
  );

  // Selected JobFamily object inside modal for quick role import
  const selectedJobFamilyObj = useMemo(
    () => jobFamilies.find((f) => f.name === formFamily) ?? null,
    [jobFamilies, formFamily]
  );

  const openCreateModal = () => {
    const defaultFamily = formFamilyOptions[0]?.value ?? "เทคโนโลยีและวิศวกรรมซอฟต์แวร์";
    setEditing(null);
    setFormCode(`CP-${String(items.length + 1).padStart(2, "0")}`);
    setFormFamily(defaultFamily);
    setFormTrackName("");
    setFormTrackType("Specialist");
    setFormMinYears("6");
    setFormDescription("");
    setFormActive(true);
    setDraftSteps([
      { id: "STP-1", title: "Officer / Specialist", grade: "JG-04" },
      { id: "STP-2", title: "Senior Specialist", grade: "JG-06" },
      { id: "STP-3", title: "Lead / Manager", grade: "JG-08" },
    ]);
    setNewStepTitle("");
    setNewStepGrade("JG-05");
    setModalOpen(true);
  };

  const openEditModal = (item: CareerPathItem) => {
    setEditing(item);
    setFormCode(item.code);
    setFormFamily(item.jobFamilyName);
    setFormTrackName(item.trackName);
    setFormTrackType(item.trackType);
    setFormMinYears(String(item.minYearsToTop));
    setFormDescription(item.description ?? "");
    setFormActive(item.active);
    setDraftSteps(
      item.steps.map((s, idx) => {
        const parsed = parseStep(s);
        return {
          id: `STP-${idx}-${Date.now()}`,
          title: parsed.title,
          grade: parsed.grade ?? "JG-05",
        };
      })
    );
    setNewStepTitle("");
    setNewStepGrade("JG-05");
    setModalOpen(true);
  };

  const handleImportRolesFromFamily = () => {
    if (!selectedJobFamilyObj?.keyRoles || selectedJobFamilyObj.keyRoles.length === 0) return;
    const imported: DraftStep[] = selectedJobFamilyObj.keyRoles.map((role, idx) => ({
      id: `STP-IMP-${idx}-${Date.now()}`,
      title: role,
      grade: JOB_GRADES[Math.min(JOB_GRADES.length - 1, idx + 1)] ?? "JG-05",
    }));
    setDraftSteps(imported);
  };

  const handleAddDraftStep = () => {
    if (!newStepTitle.trim()) return;
    setDraftSteps((prev) => [
      ...prev,
      {
        id: `STP-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title: newStepTitle.trim(),
        grade: newStepGrade,
      },
    ]);
    setNewStepTitle("");
  };

  const handleMoveStep = (index: number, direction: -1 | 1) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= draftSteps.length) return;
    setDraftSteps((prev) => {
      const copy = [...prev];
      const temp = copy[index];
      copy[index] = copy[targetIdx];
      copy[targetIdx] = temp;
      return copy;
    });
  };

  const handleRemoveStep = (id: string) => {
    setDraftSteps((prev) => prev.filter((s) => s.id !== id));
  };

  const handleUpdateStepField = (id: string, field: "title" | "grade", value: string) => {
    setDraftSteps((prev) =>
      prev.map((s) => (s.id === id ? { ...s, [field]: value } : s))
    );
  };

  const handleSave = () => {
    if (!formTrackName.trim() || !formFamily || draftSteps.length < 2) return;
    const formattedSteps = draftSteps
      .filter((s) => s.title.trim())
      .map((s) => `${s.title.trim()} (${s.grade})`);
    const parsedYears = Math.max(1, Number(formMinYears) || formattedSteps.length * 2);

    if (editing) {
      onChange(
        items.map((row) =>
          row.id === editing.id
            ? {
                ...row,
                code: formCode.trim() || row.code,
                jobFamilyName: formFamily,
                trackName: formTrackName.trim(),
                trackType: formTrackType,
                steps: formattedSteps,
                minYearsToTop: parsedYears,
                description: formDescription.trim() || undefined,
                active: formActive,
              }
            : row
        )
      );
      onNotify(`อัปเดตเส้นทางความก้าวหน้า "${formTrackName.trim()}" เรียบร้อยแล้ว`);
    } else {
      const created: CareerPathItem = {
        id: `CP-${Date.now()}`,
        code: formCode.trim() || `CP-0${items.length + 1}`,
        jobFamilyName: formFamily,
        trackName: formTrackName.trim(),
        trackType: formTrackType,
        steps: formattedSteps,
        minYearsToTop: parsedYears,
        description: formDescription.trim() || undefined,
        active: formActive,
      };
      onChange([created, ...items]);
      setSelectedId(created.id);
      onNotify(`เพิ่มเส้นทางความก้าวหน้า "${created.trackName}" เรียบร้อยแล้ว`);
    }
    setModalOpen(false);
  };

  const handleToggleActive = (item: CareerPathItem) => {
    onChange(
      items.map((row) => (row.id === item.id ? { ...row, active: !row.active } : row))
    );
    onNotify(
      !item.active
        ? `เปิดใช้งานเส้นทาง "${item.trackName}" แล้ว`
        : `ปิดใช้งานเส้นทาง "${item.trackName}" ชั่วคราวแล้ว`
    );
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    const remaining = items.filter((row) => row.id !== deleteTarget.id);
    onChange(remaining);
    if (selectedId === deleteTarget.id) {
      setSelectedId(remaining[0]?.id ?? "");
    }
    onNotify(`ลบเส้นทางความก้าวหน้า "${deleteTarget.trackName}" เรียบร้อยแล้ว`);
    setDeleteTarget(null);
  };

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-1 flex-wrap items-center gap-2.5">
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="ค้นหาเส้นทางสายอาชีพ, กลุ่มสายงาน หรือชื่อตำแหน่ง..."
            className="w-full sm:w-64"
          />
          <Select
            aria-label="กรองตามกลุ่มสายงาน"
            value={familyFilter}
            onChange={setFamilyFilter}
            options={familyFilterOptions}
            className="w-52"
          />
          <Select
            aria-label="กรองตามสายการเติบโต"
            value={trackFilter}
            onChange={(v) => setTrackFilter(v as "all" | CareerTrackType)}
            options={[
              { value: "all", label: "สายการเติบโต: ทั้งหมด" },
              { value: "Management", label: "Management Track" },
              { value: "Specialist", label: "Specialist Track" },
              { value: "Dual", label: "Dual Track" },
            ]}
            className="w-44"
          />
          <Select
            aria-label="กรองตามสถานะเส้นทาง"
            value={statusFilter}
            onChange={(v) => setStatusFilter(v as "all" | "active" | "inactive")}
            options={[
              { value: "all", label: "สถานะ: ทั้งหมด" },
              { value: "active", label: "ใช้งานอยู่" },
              { value: "inactive", label: "ปิดใช้งาน" },
            ]}
            className="w-36"
          />
        </div>
        <Button
          variant="primary"
          leftIcon={<Plus className="h-4 w-4" />}
          onClick={openCreateModal}
        >
          เพิ่มเส้นทางอาชีพ
        </Button>
      </div>

      {filtered.length === 0 || !activeItem ? (
        <EmptyState
          icon={<FolderOpen className="h-6 w-6" />}
          title="ไม่พบเส้นทางสายอาชีพ"
          description="ลองปรับคำค้นหาหรือเพิ่มเส้นทางความก้าวหน้าใหม่"
        />
      ) : (
        /* Master-Detail Split Layout */
        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
          {/* Left: Track Selector List */}
          <div className="space-y-2 lg:col-span-5">
            <div className="px-1 text-xs font-semibold text-[#64748B]">
              เลือกเส้นทางเพื่อดูลำดับขั้น ({filtered.length} เส้นทาง)
            </div>
            <div className="hrd-scrollbar max-h-[560px] space-y-2 overflow-y-auto pr-1">
              {filtered.map((item) => {
                const isSelected = item.id === activeItem.id;
                const tMeta = TRACK_META[item.trackType];

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedId(item.id)}
                    className={`group flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl border p-3.5 text-left transition-all ${
                      isSelected
                        ? "border-[#2563EB] bg-[#EFF6FF]/60 shadow-2xs"
                        : "border-[#EEF2F6] bg-white hover:border-[#CBD5E1] hover:bg-[#F8FAFC]"
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-block rounded-md bg-[#F1F5F9] px-1.5 py-0.5 font-mono text-[10.5px] font-semibold text-[#475569]">
                          {item.code}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#64748B]">
                          <span className={`h-1.5 w-1.5 rounded-full ${tMeta.dotColor}`} />
                          {tMeta.shortLabel}
                        </span>
                        {!item.active && (
                          <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-500">
                            ปิดใช้งาน
                          </span>
                        )}
                      </div>
                      <div
                        className={`mt-1.5 truncate text-sm font-semibold ${
                          isSelected ? "text-[#1D4ED8]" : "text-[#1E293B]"
                        }`}
                      >
                        {item.trackName}
                      </div>
                      <div className="mt-0.5 truncate text-xs text-[#64748B]">
                        {item.jobFamilyName} • {item.steps.length} ระดับ (~{item.minYearsToTop} ปี)
                      </div>
                    </div>
                    <ChevronRight
                      className={`h-4 w-4 shrink-0 transition-transform ${
                        isSelected
                          ? "translate-x-0.5 text-[#2563EB]"
                          : "text-[#CBD5E1] group-hover:text-[#64748B]"
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Focused Vertical Career Ladder Detail */}
          <div className="rounded-2xl border border-[#EEF2F6] bg-[#FAFCFF] p-6 lg:sticky lg:top-20 lg:col-span-7">
            {(() => {
              const tMeta = TRACK_META[activeItem.trackType];
              const parsedSteps = activeItem.steps.map(parseStep);

              return (
                <div className="space-y-6">
                  {/* Focused Track Header + Manage Actions */}
                  <div className="flex flex-col gap-3 border-b border-[#EEF2F6] pb-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="inline-block rounded-md bg-[#F1F5F9] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#475569]">
                            {activeItem.code}
                          </span>
                          <Tooltip content={tMeta.hint}>
                            <Badge variant={tMeta.variant}>{tMeta.label}</Badge>
                          </Tooltip>
                          <Badge variant={activeItem.active ? "success" : "neutral"} dot>
                            {activeItem.active ? "ใช้งาน" : "ปิดใช้งาน"}
                          </Badge>
                        </div>
                        <h3 className="mt-2 text-lg font-bold text-[#1E293B]">
                          {activeItem.trackName}
                        </h3>
                        <p className="mt-0.5 text-xs text-[#64748B]">
                          กลุ่มสายงาน: {activeItem.jobFamilyName}
                        </p>
                        {activeItem.description && (
                          <p className="mt-1 text-xs text-[#475569]">{activeItem.description}</p>
                        )}
                      </div>

                      {/* Action Buttons */}
                      <div className="flex items-center gap-1.5">
                        <Tooltip content="แก้ไขเส้นทางและลำดับตำแหน่ง">
                          <Button
                            size="sm"
                            variant="outline"
                            leftIcon={<Pencil className="h-3.5 w-3.5" />}
                            onClick={() => openEditModal(activeItem)}
                          >
                            แก้ไข
                          </Button>
                        </Tooltip>
                        <Tooltip content={activeItem.active ? "ปิดใช้งานเส้นทางชั่วคราว" : "เปิดใช้งานเส้นทาง"}>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleToggleActive(activeItem)}
                            className="h-8 w-8 p-0"
                          >
                            <Power
                              className={`h-3.5 w-3.5 ${
                                activeItem.active ? "text-emerald-600" : "text-[#94A3B8]"
                              }`}
                            />
                          </Button>
                        </Tooltip>
                        <Tooltip content="ลบเส้นทางอาชีพ">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => setDeleteTarget(activeItem)}
                            className="h-8 w-8 p-0 text-rose-500 hover:bg-rose-50 hover:text-rose-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </Tooltip>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-1 text-xs font-medium text-[#475569]">
                        <Layers className="h-3.5 w-3.5 text-[#64748B]" />
                        {activeItem.steps.length} ระดับ
                      </span>
                      <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-1 text-xs font-medium text-[#475569]">
                        <Clock className="h-3.5 w-3.5 text-[#64748B]" />
                        ~{activeItem.minYearsToTop} ปี
                      </span>
                    </div>
                  </div>

                  {/* Vertical Stepper with Promotion Requirements Linkage */}
                  <div className="relative pl-4">
                    <div
                      aria-hidden="true"
                      className="absolute top-4 bottom-4 left-[31px] w-[2px] bg-[#E2E8F0]"
                    />
                    <ol className="space-y-3">
                      {parsedSteps.map((step, idx) => {
                        const isFirst = idx === 0;
                        const isLast = idx === parsedSteps.length - 1;
                        const nextStep = !isLast ? parsedSteps[idx + 1] : null;

                        // Find matching requirement from step -> nextStep
                        const promotionReq = nextStep
                          ? requirements.find(
                              (r) =>
                                r.fromPosition.toLowerCase().includes(step.title.toLowerCase()) ||
                                r.toPosition.toLowerCase().includes(nextStep.title.toLowerCase())
                            )
                          : null;

                        return (
                          <li key={`${activeItem.id}-${idx}`} className="space-y-2">
                            <div className="relative flex items-center gap-4">
                              <div
                                className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ring-4 ring-[#FAFCFF] ${
                                  isLast
                                    ? "bg-[#2563EB] text-white"
                                    : isFirst
                                      ? "border-2 border-[#CBD5E1] bg-white text-[#64748B]"
                                      : "border-2 border-[#93C5FD] bg-white text-[#2563EB]"
                                }`}
                              >
                                {isLast ? <Trophy className="h-3.5 w-3.5" /> : idx + 1}
                              </div>

                              <div
                                className={`flex flex-1 items-center justify-between gap-3 rounded-xl border px-4 py-3 ${
                                  isLast
                                    ? "border-blue-200 bg-blue-50/50"
                                    : "border-[#EEF2F6] bg-white"
                                }`}
                              >
                                <div className="min-w-0">
                                  <div className="text-sm font-semibold text-[#1E293B]">
                                    {step.title}
                                  </div>
                                  <div className="text-[11px] text-[#94A3B8]">
                                    {isFirst
                                      ? "ระดับเริ่มต้นของเส้นทาง"
                                      : isLast
                                        ? "เป้าหมายสูงสุดของเส้นทางนี้"
                                        : `ขั้นพัฒนาที่ ${idx + 1}`}
                                  </div>
                                </div>
                                {step.grade && (
                                  <span
                                    className={`shrink-0 rounded-md px-2.5 py-1 font-mono text-xs font-semibold ${
                                      isLast
                                        ? "bg-white text-[#2563EB]"
                                        : "bg-[#F1F5F9] text-[#475569]"
                                    }`}
                                  >
                                    {step.grade}
                                  </span>
                                )}
                              </div>
                            </div>

                            {/* Promotion Criteria Bridge to Next Step */}
                            {promotionReq && (
                              <div className="ml-12 rounded-lg border border-dashed border-[#CBD5E1] bg-white/80 px-3 py-2 text-[11px] text-[#475569]">
                                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                                  <span className="inline-flex items-center gap-1 font-semibold text-[#2563EB]">
                                    <Award className="h-3 w-3" />
                                    เกณฑ์เลื่อนสู่ {promotionReq.toPosition}:
                                  </span>
                                  <span>อายุงาน ≥ {promotionReq.minTenureYears} ปี</span>
                                  <span>•</span>
                                  <span>ผลงาน {promotionReq.minPerfGrade}</span>
                                </div>
                                <div className="mt-0.5 text-[#64748B]">
                                  ทักษะ/ใบรับรอง: {promotionReq.requiredSkills}
                                  {promotionReq.requiredCert && promotionReq.requiredCert !== "—"
                                    ? ` (${promotionReq.requiredCert})`
                                    : ""}
                                </div>
                              </div>
                            )}
                          </li>
                        );
                      })}
                    </ol>
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      )}

      {/* ---------------------------------------------------------------- */}
      {/* Create / Edit Career Path Modal (Step Builder + Job Family Link) */}
      {/* ---------------------------------------------------------------- */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={
          editing
            ? `แก้ไขเส้นทางความก้าวหน้า — ${editing.code}`
            : "เพิ่มเส้นทางความก้าวหน้า (Career Path)"
        }
        description="เชื่อมโยงกลุ่มสายงานและจัดลำดับตำแหน่งขั้นบันไดพร้อม Job Grade"
        size="lg"
        footer={
          <div className="flex w-full items-center justify-between">
            <span className="text-xs text-[#64748B]">
              จำนวนขั้นในเส้นทาง: <strong>{draftSteps.length} ระดับ</strong> (ต้องมีอย่างน้อย 2 ระดับ)
            </span>
            <div className="flex items-center gap-2">
              <Button variant="outline" onClick={() => setModalOpen(false)}>
                ยกเลิก
              </Button>
              <Button
                variant="primary"
                leftIcon={<CheckCircle2 className="h-4 w-4" />}
                onClick={handleSave}
                disabled={!formTrackName.trim() || !formFamily || draftSteps.length < 2}
              >
                {editing ? "บันทึกการแก้ไข" : "บันทึกเส้นทาง"}
              </Button>
            </div>
          </div>
        }
      >
        <div className="space-y-4 text-xs">
          {/* Code & Track Name */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Input
              label="รหัสเส้นทาง"
              required
              value={formCode}
              onChange={(e) => setFormCode(e.target.value)}
            />
            <div className="sm:col-span-2">
              <Input
                label="ชื่อเส้นทางสายอาชีพ (Track Name)"
                required
                placeholder="เช่น Data Science Specialist Track"
                value={formTrackName}
                onChange={(e) => setFormTrackName(e.target.value)}
              />
            </div>
          </div>

          {/* Job Family, Track Type, Min Years */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Select
              label="กลุ่มสายงาน (Job Family)"
              required
              searchable
              searchPlaceholder="ค้นหากลุ่มสายงาน..."
              value={formFamily}
              onChange={setFormFamily}
              options={formFamilyOptions}
            />
            <Select
              label="รูปแบบสายการเติบโต"
              required
              value={formTrackType}
              onChange={(v) => setFormTrackType(v as CareerTrackType)}
              options={[
                { value: "Management", label: "Management Track" },
                { value: "Specialist", label: "Specialist Track" },
                { value: "Dual", label: "Dual Track" },
              ]}
            />
            <Input
              label="ระยะเวลาเป้าหมายถึงขั้นสูงสุด (ปี)"
              required
              type="number"
              min={1}
              max={20}
              value={formMinYears}
              onChange={(e) => setFormMinYears(e.target.value)}
            />
          </div>

          {/* Step Builder */}
          <div className="space-y-3 rounded-xl border border-[#E2E8F0] p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="font-semibold text-[#1E293B]">
                จัดลำดับตำแหน่งขั้นบันได (Career Steps) <span className="text-[#DC2626]">*</span>
              </label>
              {selectedJobFamilyObj?.keyRoles && selectedJobFamilyObj.keyRoles.length > 0 && (
                <button
                  type="button"
                  onClick={handleImportRolesFromFamily}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] px-2.5 py-1 text-[11px] font-medium text-[#2563EB] hover:bg-[#EFF6FF]"
                >
                  <Sparkles className="h-3 w-3" />
                  <span>ดึงตำแหน่งหลักจาก {selectedJobFamilyObj.code}</span>
                </button>
              )}
            </div>

            {/* Existing Steps List */}
            <div className="space-y-1.5">
              {draftSteps.map((step, idx) => (
                <div
                  key={step.id}
                  className="flex items-center gap-2 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-2"
                >
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white border border-[#CBD5E1] text-[11px] font-bold text-[#475569]">
                    {idx + 1}
                  </span>
                  <input
                    type="text"
                    value={step.title}
                    onChange={(e) => handleUpdateStepField(step.id, "title", e.target.value)}
                    placeholder="ชื่อตำแหน่ง..."
                    className="min-w-0 flex-1 rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-xs text-[#1E293B] focus:border-[#2563EB] focus:outline-hidden"
                  />
                  <select
                    value={step.grade}
                    onChange={(e) => handleUpdateStepField(step.id, "grade", e.target.value)}
                    className="rounded-lg border border-[#E2E8F0] bg-white px-2 py-1.5 font-mono text-xs text-[#334155] focus:border-[#2563EB] focus:outline-hidden"
                  >
                    {JOB_GRADES.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                  <div className="flex items-center gap-0.5">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => handleMoveStep(idx, -1)}
                      className="rounded p-1 text-[#64748B] hover:bg-white disabled:opacity-30"
                      title="เลื่อนขึ้น"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === draftSteps.length - 1}
                      onClick={() => handleMoveStep(idx, 1)}
                      className="rounded p-1 text-[#64748B] hover:bg-white disabled:opacity-30"
                      title="เลื่อนลง"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRemoveStep(step.id)}
                      className="rounded p-1 text-[#94A3B8] hover:bg-rose-50 hover:text-rose-600"
                      title="ลบขั้นนี้"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Add New Step Bar */}
            <div className="flex flex-col gap-2 pt-1 sm:flex-row sm:items-center">
              <input
                type="text"
                value={newStepTitle}
                onChange={(e) => setNewStepTitle(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddDraftStep();
                  }
                }}
                placeholder="พิมพ์ชื่อตำแหน่งใหม่เพื่อเพิ่มขั้นบันได..."
                className="min-w-0 flex-1 rounded-xl border border-[#E2E8F0] bg-white px-3 py-2 text-xs text-[#1E293B] focus:border-[#2563EB] focus:outline-hidden"
              />
              <select
                value={newStepGrade}
                onChange={(e) => setNewStepGrade(e.target.value)}
                className="rounded-xl border border-[#E2E8F0] bg-white px-3 py-2 font-mono text-xs text-[#334155] focus:border-[#2563EB] focus:outline-hidden"
              >
                {JOB_GRADES.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
              <Button
                type="button"
                size="sm"
                variant="outline"
                leftIcon={<Plus className="h-3.5 w-3.5" />}
                onClick={handleAddDraftStep}
                disabled={!newStepTitle.trim()}
              >
                เพิ่มขั้น
              </Button>
            </div>
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <label className="block font-semibold text-[#334155]">
              คำอธิบายเส้นทางและเป้าหมายการเติบโต
            </label>
            <textarea
              rows={2}
              value={formDescription}
              onChange={(e) => setFormDescription(e.target.value)}
              placeholder="อธิบายจุดมุ่งหมายของสายอาชีพนี้ เช่น เน้นความเป็นผู้นำด้านสถาปัตยกรรมระบบหรือการบริหารทีม..."
              className="w-full rounded-xl border border-[#E2E8F0] p-3 text-xs text-[#1E293B] focus:border-[#2563EB] focus:outline-hidden"
            />
          </div>

          <label className="flex items-center gap-2 cursor-pointer font-medium text-[#334155]">
            <input
              type="checkbox"
              checked={formActive}
              onChange={(e) => setFormActive(e.target.checked)}
              className="rounded border-[#CBD5E1] text-[#2563EB] focus:ring-0"
            />
            <span>เปิดใช้งานเส้นทางความก้าวหน้านี้ในระบบ</span>
          </label>
        </div>
      </Modal>

      {/* ---------------------------------------------------------------- */}
      {/* Delete Confirmation Modal                                        */}
      {/* ---------------------------------------------------------------- */}
      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="ยืนยันการลบเส้นทางความก้าวหน้า"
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
              คุณต้องการลบเส้นทาง <strong>{deleteTarget.trackName}</strong> ({deleteTarget.code}) ใช่หรือไม่?
            </p>
            <p className="text-[#94A3B8]">
              พนักงานที่วางแผนอาชีพตามเส้นทางนี้จะไม่สามารถอ้างอิงลำดับขั้นได้
            </p>
          </div>
        )}
      </Modal>
    </div>
  );
}
