"use client";

import { useMemo, useState } from "react";
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Eye,
  FolderOpen,
  Pencil,
  Plus,
  Sparkles,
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
  CareerRequirementItem,
  JobFamilyItem,
} from "@/data/mock/careerPathData";
import { INITIAL_COMPETENCY_DICTIONARY } from "@/data/mock/competencyFramework";

interface CareerRequirementsPanelProps {
  items: CareerRequirementItem[];
  jobFamilies?: JobFamilyItem[];
  careerPaths?: CareerPathItem[];
  onChange: (items: CareerRequirementItem[]) => void;
  onNotify: (message: string) => void;
}

const PAGE_SIZE = 6;

const PERF_PRESETS = [
  "เกรด A (ดีเยี่ยม)",
  "เกรด B+ ขึ้นไป (2 รอบติด)",
  "เกรด B ขึ้นไป",
  "บรรลุเป้ายอดขาย ≥ 105%",
];

const EVAL_PROCESS_OPTIONS = [
  { value: "ผ่านการประเมิน Competency และ Panel Review คณะกรรมการ", label: "Competency Audit + Panel Review คณะกรรมการ" },
  { value: "สอบ Technical Presentation / Case Study และอนุมัติโดย VP", label: "Technical Presentation / Case Study + VP อนุมัติ" },
  { value: "ประเมินผลงานย้อนหลัง 2 รอบ + สัมภาษณ์โดยหัวหน้าสายงาน", label: "Performance Review 2 รอบ + สัมภาษณ์หัวหน้าสายงาน" },
  { value: "ผ่านแบบทดสอบมาตรฐานวิชาชีพ + อนุมัติโดย HR Committee", label: "แบบทดสอบมาตรฐานวิชาชีพ + HR Committee" },
];

export function CareerRequirementsPanel({
  items,
  jobFamilies = [],
  careerPaths = [],
  onChange,
  onNotify,
}: CareerRequirementsPanelProps) {
  const [search, setSearch] = useState("");
  const [familyFilter, setFamilyFilter] = useState("all");
  const [page, setPage] = useState(1);

  // Create / Edit Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<CareerRequirementItem | null>(null);

  const [formCode, setFormCode] = useState("");
  const [jobFamilyName, setJobFamilyName] = useState("");
  const [fromPosition, setFromPosition] = useState("");
  const [toPosition, setToPosition] = useState("");
  const [minTenureYears, setMinTenureYears] = useState("2");
  const [minPerfGrade, setMinPerfGrade] = useState("เกรด B+ ขึ้นไป (2 รอบติด)");
  const [requiredSkills, setRequiredSkills] = useState("");
  const [requiredCert, setRequiredCert] = useState("");
  const [evaluationProcess, setEvaluationProcess] = useState(EVAL_PROCESS_OPTIONS[0].value);
  const [notes, setNotes] = useState("");

  // Quick Competency Picker helper inside Modal
  const [pickedCompCode, setPickedCompCode] = useState(INITIAL_COMPETENCY_DICTIONARY[0]?.code ?? "");
  const [pickedCompLevel, setPickedCompLevel] = useState("3");

  // Detail & Delete Modals
  const [viewTarget, setViewTarget] = useState<CareerRequirementItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CareerRequirementItem | null>(null);
  const [showOptionalFields, setShowOptionalFields] = useState(false);

  const familyOptions = useMemo(() => {
    const families = Array.from(
      new Set([
        ...jobFamilies.map((f) => f.name),
        ...items.map((i) => i.jobFamilyName),
      ])
    );
    return families;
  }, [jobFamilies, items]);

  // Career step pairs available in the currently selected Job Family (deduplicated)
  const suggestedStepPairs = useMemo(() => {
    const matchingPaths = careerPaths.filter((p) => p.jobFamilyName === jobFamilyName);
    const pairs: { label: string; from: string; to: string }[] = [];
    const seen = new Set<string>();
    matchingPaths.forEach((p) => {
      for (let i = 0; i < p.steps.length - 1; i++) {
        const label = `${p.steps[i]} → ${p.steps[i + 1]}`;
        if (seen.has(label)) continue;
        seen.add(label);
        pairs.push({
          label,
          from: p.steps[i],
          to: p.steps[i + 1],
        });
      }
    });
    return pairs;
  }, [careerPaths, jobFamilyName]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (familyFilter !== "all" && item.jobFamilyName !== familyFilter) return false;
      if (!q) return true;
      return (
        item.code.toLowerCase().includes(q) ||
        item.fromPosition.toLowerCase().includes(q) ||
        item.toPosition.toLowerCase().includes(q) ||
        item.jobFamilyName.toLowerCase().includes(q) ||
        item.requiredSkills.toLowerCase().includes(q) ||
        item.requiredCert.toLowerCase().includes(q)
      );
    });
  }, [items, search, familyFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paged = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const openCreateModal = () => {
    const defaultFamily = familyOptions[0] ?? "เทคโนโลยีและวิศวกรรมซอฟต์แวร์";
    setEditing(null);
    setFormCode(`REQ-${String(items.length + 1).padStart(2, "0")}`);
    setJobFamilyName(defaultFamily);
    setFromPosition("");
    setToPosition("");
    setMinTenureYears("2");
    setMinPerfGrade("เกรด B+ ขึ้นไป (2 รอบติด)");
    setRequiredSkills("");
    setRequiredCert("");
    setEvaluationProcess(EVAL_PROCESS_OPTIONS[0].value);
    setNotes("");
    setModalOpen(true);
  };

  const openEditModal = (item: CareerRequirementItem) => {
    setEditing(item);
    setFormCode(item.code);
    setJobFamilyName(item.jobFamilyName);
    setFromPosition(item.fromPosition);
    setToPosition(item.toPosition);
    setMinTenureYears(String(item.minTenureYears));
    setMinPerfGrade(item.minPerfGrade);
    setRequiredSkills(item.requiredSkills);
    setRequiredCert(item.requiredCert);
    setEvaluationProcess(item.evaluationProcess ?? EVAL_PROCESS_OPTIONS[0].value);
    setNotes(item.notes ?? "");
    setModalOpen(true);
  };

  const handleAppendCompetencySkill = () => {
    const comp = INITIAL_COMPETENCY_DICTIONARY.find((c) => c.code === pickedCompCode);
    if (!comp) return;
    const token = `${comp.nameEn || comp.name} Lv.${pickedCompLevel}`;
    setRequiredSkills((prev) => {
      if (!prev.trim()) return token;
      if (prev.includes(token)) return prev;
      return `${prev.trim()}, ${token}`;
    });
  };

  const handleSave = () => {
    if (!fromPosition.trim() || !toPosition.trim() || !requiredSkills.trim()) return;
    const tenure = Math.max(1, Number(minTenureYears) || 2);

    if (editing) {
      onChange(
        items.map((row) =>
          row.id === editing.id
            ? {
                ...row,
                code: formCode.trim() || row.code,
                jobFamilyName,
                fromPosition: fromPosition.trim(),
                toPosition: toPosition.trim(),
                minTenureYears: tenure,
                minPerfGrade: minPerfGrade.trim() || "เกรด B+ ขึ้นไป",
                requiredSkills: requiredSkills.trim(),
                requiredCert: requiredCert.trim() || "ไม่มีใบรับรองบังคับ",
                evaluationProcess,
                notes: notes.trim() || undefined,
              }
            : row
        )
      );
      onNotify(`อัปเดตเกณฑ์การเลื่อนระดับ "${toPosition.trim()}" เรียบร้อยแล้ว`);
    } else {
      const created: CareerRequirementItem = {
        id: `CR-${Date.now()}`,
        code: formCode.trim() || `REQ-${String(items.length + 1).padStart(2, "0")}`,
        fromPosition: fromPosition.trim(),
        toPosition: toPosition.trim(),
        jobFamilyName,
        minTenureYears: tenure,
        minPerfGrade: minPerfGrade.trim() || "เกรด B+ ขึ้นไป",
        requiredSkills: requiredSkills.trim(),
        requiredCert: requiredCert.trim() || "ไม่มีใบรับรองบังคับ",
        evaluationProcess,
        notes: notes.trim() || undefined,
      };
      onChange([created, ...items]);
      onNotify(`เพิ่มเกณฑ์การเลื่อนระดับ "${created.toPosition}" เรียบร้อยแล้ว`);
    }
    setModalOpen(false);
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    onChange(items.filter((row) => row.id !== deleteTarget.id));
    onNotify(`ลบเกณฑ์การเลื่อนระดับ "${deleteTarget.code}" เรียบร้อยแล้ว`);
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
            placeholder="ค้นหาตำแหน่ง, กลุ่มสายงาน, ทักษะ หรือใบรับรอง..."
            className="w-full sm:w-72"
          />
          <Select
            aria-label="กรองตามกลุ่มสายงาน"
            value={familyFilter}
            onChange={(v) => {
              setFamilyFilter(v);
              setPage(1);
            }}
            options={[
              { value: "all", label: "กลุ่มสายงาน: ทั้งหมด" },
              ...familyOptions.map((f) => ({ value: f, label: f })),
            ]}
            className="w-56"
          />
        </div>
        <Button
          variant="primary"
          leftIcon={<Plus className="h-4 w-4" />}
          onClick={openCreateModal}
        >
          เพิ่มเกณฑ์เลื่อนระดับ
        </Button>
      </div>

      {/* Table */}
      {paged.length === 0 ? (
        <EmptyState
          icon={<FolderOpen className="h-6 w-6" />}
          title="ไม่พบเกณฑ์การเลื่อนระดับ"
          description="ลองปรับคำค้นหาหรือเพิ่มเงื่อนไขการเลื่อนตำแหน่งใหม่"
        />
      ) : (
        <TableContainer>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[28%]">เส้นทางการเลื่อนระดับ</TableHead>
                <TableHead className="w-[11%] text-center">อายุงาน</TableHead>
                <TableHead className="w-[15%]">เกณฑ์ผลประเมิน</TableHead>
                <TableHead className="w-[20%]">สมรรถนะที่ต้องผ่าน</TableHead>
                <TableHead className="w-[15%]">ใบรับรอง / หลักสูตร</TableHead>
                <TableHead className="w-[11%] text-center">จัดการ</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paged.map((item) => (
                <TableRow key={item.id}>
                  <TableCell>
                    <span className="inline-block rounded-md bg-[#F1F5F9] px-1.5 py-0.5 font-mono text-[11px] font-semibold text-[#475569]">
                      {item.code}
                    </span>
                    <div className="mt-1.5 flex flex-wrap items-center gap-1 text-xs font-semibold text-[#1E293B]">
                      <span>{item.fromPosition}</span>
                      <ArrowRight className="h-3.5 w-3.5 text-[#2563EB]" />
                      <span className="text-[#2563EB]">{item.toPosition}</span>
                    </div>
                    <div className="mt-0.5 text-[11px] text-[#64748B]">{item.jobFamilyName}</div>
                  </TableCell>
                  <TableCell className="text-center">
                    <Badge variant="neutral">≥ {item.minTenureYears} ปี</Badge>
                  </TableCell>
                  <TableCell className="text-xs font-medium text-[#334155]">
                    {item.minPerfGrade}
                  </TableCell>
                  <TableCell className="text-xs text-[#475569]">{item.requiredSkills}</TableCell>
                  <TableCell className="text-xs font-medium text-[#2563EB]">
                    {item.requiredCert}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center justify-center gap-1">
                      <Tooltip content="ดูรายละเอียดเกณฑ์และขั้นตอนพิจารณา">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setViewTarget(item)}
                          className="h-8 w-8 p-0"
                        >
                          <Eye className="h-3.5 w-3.5 text-[#64748B]" />
                        </Button>
                      </Tooltip>
                      <Tooltip content="แก้ไขเกณฑ์เลื่อนระดับ">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => openEditModal(item)}
                          className="h-8 w-8 p-0"
                        >
                          <Pencil className="h-3.5 w-3.5 text-[#64748B]" />
                        </Button>
                      </Tooltip>
                      <Tooltip content="ลบเกณฑ์เลื่อนระดับ">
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
      {/* Create / Edit Career Requirement Modal                           */}
      {/* ---------------------------------------------------------------- */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={
          editing
            ? `แก้ไขเกณฑ์การเลื่อนระดับ — ${editing.code}`
            : "เพิ่มเกณฑ์การเลื่อนระดับ (Career Requirements)"
        }
        description="กำหนดเงื่อนไขการเลื่อนตำแหน่งที่ชัดเจนและเชื่อมโยงกับกลุ่มสายงานและคลังสมรรถนะ"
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
              disabled={!fromPosition.trim() || !toPosition.trim() || !requiredSkills.trim()}
            >
              {editing ? "บันทึกการแก้ไข" : "บันทึกเกณฑ์"}
            </Button>
          </div>
        }
      >
        <div className="space-y-4 text-xs">
          {/* Code & Job Family */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Input
              label="รหัสเกณฑ์"
              required
              value={formCode}
              onChange={(e) => setFormCode(e.target.value)}
            />
            <div className="sm:col-span-2">
              <Select
                label="กลุ่มสายงาน (Job Family)"
                required
                searchable
                searchPlaceholder="ค้นหากลุ่มสายงาน..."
                value={jobFamilyName}
                onChange={setJobFamilyName}
                options={familyOptions.map((f) => ({ value: f, label: f }))}
              />
            </div>
          </div>

          {/* Quick-fill Step Pairs from Career Ladder */}
          {suggestedStepPairs.length > 0 && (
            <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 space-y-2">
              <div className="flex items-center gap-1.5 font-semibold text-[#1E293B]">
                <Sparkles className="h-3.5 w-3.5 text-[#2563EB]" />
                <span>ดึงคู่ตำแหน่งจากเส้นทางอาชีพของสายงานนี้ (คลิกเพื่อเติมอัตโนมัติ):</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {suggestedStepPairs.map((pair, idx) => (
                  <button
                    key={`${pair.label}-${idx}`}
                    type="button"
                    onClick={() => {
                      setFromPosition(pair.from);
                      setToPosition(pair.to);
                    }}
                    className="rounded-lg border border-[#CBD5E1] bg-white px-2.5 py-1 text-[11px] font-medium text-[#334155] hover:border-[#2563EB] hover:text-[#2563EB]"
                  >
                    {pair.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* From Position & To Position */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Input
              label="ตำแหน่งต้นทาง (From Position)"
              required
              placeholder="เช่น Software Engineer (JG-05)"
              value={fromPosition}
              onChange={(e) => setFromPosition(e.target.value)}
            />
            <Input
              label="ตำแหน่งเป้าหมาย (Target Position)"
              required
              placeholder="เช่น Senior Software Engineer (JG-06)"
              value={toPosition}
              onChange={(e) => setToPosition(e.target.value)}
            />
          </div>

          {/* Tenure & Performance Grade */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Input
              label="อายุงานขั้นต่ำในตำแหน่งปัจจุบัน (ปี)"
              required
              type="number"
              min={1}
              max={15}
              value={minTenureYears}
              onChange={(e) => setMinTenureYears(e.target.value)}
            />
            <div className="space-y-1.5">
              <Input
                label="เกณฑ์ผลประเมินผลงานขั้นต่ำ"
                required
                value={minPerfGrade}
                onChange={(e) => setMinPerfGrade(e.target.value)}
              />
              <div className="flex flex-wrap gap-1">
                {PERF_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setMinPerfGrade(preset)}
                    className="rounded border border-[#E2E8F0] bg-[#F8FAFC] px-1.5 py-0.5 text-[10px] text-[#475569] hover:border-[#2563EB] hover:text-[#2563EB]"
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Competency Picker Helper + Required Skills */}
          <div className="space-y-2 rounded-xl border border-[#E2E8F0] p-3.5">
            <label className="block font-semibold text-[#1E293B]">
              สมรรถนะที่ต้องผ่าน <span className="text-[#DC2626]">*</span>
            </label>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <div className="min-w-0 flex-1">
                <Select
                  value={pickedCompCode}
                  onChange={setPickedCompCode}
                  searchable
                  searchPlaceholder="ค้นหาสมรรถนะจากคลัง..."
                  options={INITIAL_COMPETENCY_DICTIONARY.map((c) => ({
                    value: c.code,
                    label: `[${c.type}] ${c.code} — ${c.name}`,
                  }))}
                />
              </div>
              <Select
                value={pickedCompLevel}
                onChange={setPickedCompLevel}
                options={[
                  { value: "2", label: "Lv.2" },
                  { value: "3", label: "Lv.3" },
                  { value: "4", label: "Lv.4" },
                  { value: "5", label: "Lv.5" },
                ]}
                className="w-24"
              />
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={handleAppendCompetencySkill}
                className="shrink-0"
              >
                + เพิ่มเข้าเกณฑ์
              </Button>
            </div>
            <Input
              placeholder="เช่น System Architecture Lv.4, People Leadership Lv.3"
              value={requiredSkills}
              onChange={(e) => setRequiredSkills(e.target.value)}
            />
          </div>

          {/* Progressive Disclosure: Required Cert, Process & Notes */}
          <div className="rounded-xl border border-[#E2E8F0] bg-white">
            <button
              type="button"
              onClick={() => setShowOptionalFields((prev) => !prev)}
              className="flex w-full items-center justify-between px-3.5 py-2.5 text-left text-xs font-semibold text-[#334155] hover:bg-[#F8FAFC]"
            >
              <span>เกณฑ์เสริม (ใบรับรองบังคับ / ขั้นตอนพิจารณา / หมายเหตุ)</span>
              <span className="text-[#2563EB]">
                {showOptionalFields ? "ซ่อน" : "+ แสดงเพิ่มเติม"}
              </span>
            </button>
            {showOptionalFields && (
              <div className="space-y-3 border-t border-[#E2E8F0] p-3.5">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <Input
                    label="ใบรับรอง / หลักสูตรบังคับ"
                    placeholder="เช่น AWS Solutions Architect หรือผ่านหลักสูตร Internal Lead"
                    value={requiredCert}
                    onChange={(e) => setRequiredCert(e.target.value)}
                  />
                  <Select
                    label="ขั้นตอนการพิจารณาเลื่อนระดับ"
                    value={evaluationProcess}
                    onChange={setEvaluationProcess}
                    options={EVAL_PROCESS_OPTIONS}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block font-semibold text-[#334155]">
                    หมายเหตุเพิ่มเติม / ข้อยกเว้น (ถ้ามี)
                  </label>
                  <textarea
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="เช่น กรณี High Potential (9-Box) สามารถลดอายุงานขั้นต่ำลงได้ 6 เดือน..."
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
        title={viewTarget ? `เกณฑ์การเลื่อนระดับ — ${viewTarget.code}` : "เกณฑ์การเลื่อนระดับ"}
        description={viewTarget?.jobFamilyName}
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
                แก้ไขเกณฑ์
              </Button>
            )}
          </div>
        }
      >
        {viewTarget && (
          <div className="space-y-4 text-xs">
            <div className="rounded-xl border border-[#EEF2F6] bg-[#F8FAFC] p-4 space-y-2">
              <div className="text-[#64748B]">เส้นทางการปรับตำแหน่ง</div>
              <div className="flex flex-wrap items-center gap-2 text-sm font-bold text-[#1E293B]">
                <span>{viewTarget.fromPosition}</span>
                <ArrowRight className="h-4 w-4 text-[#2563EB]" />
                <span className="text-[#2563EB]">{viewTarget.toPosition}</span>
              </div>
            </div>

            <div className="rounded-xl border border-[#E2E8F0] p-4 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <span className="text-[#64748B] block">อายุงานขั้นต่ำในตำแหน่ง:</span>
                  <div className="mt-0.5 font-semibold text-[#1E293B]">
                    ≥ {viewTarget.minTenureYears} ปี
                  </div>
                </div>
                <div>
                  <span className="text-[#64748B] block">เกณฑ์ผลประเมินผลงาน:</span>
                  <div className="mt-0.5 font-semibold text-[#1E293B]">
                    {viewTarget.minPerfGrade}
                  </div>
                </div>
              </div>

              <div className="pt-2 border-t border-[#EEF2F6]">
                <span className="text-[#64748B] block">สมรรถนะที่ต้องผ่าน:</span>
                <div className="mt-0.5 font-medium text-[#1E293B]">{viewTarget.requiredSkills}</div>
              </div>

              <div className="pt-2 border-t border-[#EEF2F6]">
                <span className="text-[#64748B] block">ใบรับรอง / หลักสูตรบังคับ:</span>
                <div className="mt-0.5 flex items-center gap-1.5 font-semibold text-[#2563EB]">
                  <Award className="h-3.5 w-3.5 shrink-0" />
                  <span>{viewTarget.requiredCert}</span>
                </div>
              </div>

              <div className="pt-2 border-t border-[#EEF2F6]">
                <span className="text-[#64748B] block">ขั้นตอนการพิจารณาเลื่อนระดับ:</span>
                <div className="mt-0.5 font-medium text-[#334155]">
                  {viewTarget.evaluationProcess || EVAL_PROCESS_OPTIONS[0].value}
                </div>
              </div>

              {viewTarget.notes && (
                <div className="pt-2 border-t border-[#EEF2F6]">
                  <span className="text-[#64748B] block">หมายเหตุ / ข้อยกเว้น:</span>
                  <p className="mt-0.5 text-[#475569]">{viewTarget.notes}</p>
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
        title="ยืนยันการลบเกณฑ์การเลื่อนระดับ"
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
              คุณต้องการลบเกณฑ์ <strong>{deleteTarget.code}</strong> ({deleteTarget.fromPosition} →{" "}
              {deleteTarget.toPosition}) ใช่หรือไม่?
            </p>
            <p className="text-[#94A3B8]">
              การลบจะทำให้เงื่อนไขนี้ไม่แสดงในบันไดความก้าวหน้า (Career Ladder) ที่เชื่อมโยง
            </p>
          </div>
        )}
      </Modal>
    </div>
  );
}
