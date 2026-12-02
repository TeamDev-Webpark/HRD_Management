"use client";

import { useMemo, useState } from "react";
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Eye,
  FileText,
  FolderOpen,
  GraduationCap,
  Layers,
  Pencil,
  Plus,
  ShieldCheck,
  Target,
  Trash2,
  X,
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
import {
  INITIAL_COMPETENCY_ASSESSMENTS,
  INITIAL_POSITION_COMPETENCIES,
  JOB_FAMILIES,
  type CompetencyAssessmentItem,
  type CompetencyDictItem,
  type CompetencyLevelDefinition,
  type CompetencyType,
  type PositionCompetencyItem,
} from "@/data/mock/competencyFramework";
import { readRepoValue } from "@/repositories/localStorageRepo";
import { competencyService } from "@/services/competencyService";
import { usePermission } from "@/hooks/usePermission";

interface CompetencyDictionaryPanelProps {
  items: CompetencyDictItem[];
  onChange: (items: CompetencyDictItem[]) => void;
  onNotify: (message: string) => void;
}

const PAGE_SIZE = 6;

const TYPE_CONFIG: Record<
  CompetencyType,
  {
    name: string;
    sub: string;
    badgeVariant: "primary" | "warning" | "success";
  }
> = {
  Core: {
    name: "Core Competency",
    sub: "สมรรถนะหลักร่วมกันทั้งองค์กร",
    badgeVariant: "primary",
  },
  Managerial: {
    name: "Managerial Competency",
    sub: "การบริหารและภาวะผู้นำ",
    badgeVariant: "warning",
  },
  Functional: {
    name: "Functional Competency",
    sub: "ทักษะเฉพาะทางตามตำแหน่ง",
    badgeVariant: "success",
  },
};

const AVAILABLE_LMS_COURSES = [
  "Generative AI Essentials for Everyday Work",
  "Leadership & Coaching for First-Time Managers",
  "PDPA & Information Security Compliance 2569",
  "HR & Business Data Storytelling with Power BI",
  "OKR & Goal Alignment Mastery",
  "Strategic Business Communication",
];

const DEFAULT_LEVELS: CompetencyLevelDefinition[] = [
  {
    level: 1,
    title: "Level 1: Basic (พื้นฐาน)",
    behavior: "เข้าใจกติกาพื้นฐาน ปฏิบัติตามคำแนะนำและคู่มือการทำงานได้ถูกต้อง",
  },
  {
    level: 2,
    title: "Level 2: Intermediate (ปฏิบัติการ)",
    behavior: "ปฏิบัติงานได้ด้วยตนเอง แก้ไขปัญหาเฉพาะหน้าในงานประจำวันได้ถูกต้อง",
  },
  {
    level: 3,
    title: "Level 3: Advanced (ชำนาญการ)",
    behavior: "แก้ไขปัญหาที่ซับซ้อน คาดการณ์อุปสรรค แนะนำและสอนงานเพื่อนร่วมทีมได้",
  },
  {
    level: 4,
    title: "Level 4: Expert (เชี่ยวชาญ)",
    behavior: "กำหนดแนวทาง ปรับปรุงมาตรฐานกระบวนการทำงาน และผลักดันโครงการสำเร็จ",
  },
  {
    level: 5,
    title: "Level 5: Mastery (ยุทธศาสตร์)",
    behavior: "ชี้นำวิสัยทัศน์ วางกลยุทธ์ระดับองค์กร และสร้างนวัตกรรมที่ก่อให้เกิดผลกระทบต่อธุรกิจ",
  },
];

export function CompetencyDictionaryPanel({
  items,
  onChange,
  onNotify,
}: CompetencyDictionaryPanelProps) {
  const { canDelete } = usePermission("m05");
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<"all" | CompetencyType>("all");
  const [jobFamilyFilter, setJobFamilyFilter] = useState("all");
  const [page, setPage] = useState(1);

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CompetencyDictItem | null>(null);
  const [viewTarget, setViewTarget] = useState<CompetencyDictItem | null>(null);
  const [modalTab, setModalTab] = useState<"step1" | "step2" | "step3">("step1");

  // Form Fields
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [nameEn, setNameEn] = useState("");
  const [type, setType] = useState<CompetencyType>("Core");
  const [jobFamily, setJobFamily] = useState<string>(JOB_FAMILIES[0]);
  const [description, setDescription] = useState("");
  const [negativeIndicators, setNegativeIndicators] = useState("");
  const [mappedCourses, setMappedCourses] = useState<string[]>([]);
  const [levels, setLevels] = useState<CompetencyLevelDefinition[]>(DEFAULT_LEVELS);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      const matchType = typeFilter === "all" || item.type === typeFilter;
      const matchFamily = jobFamilyFilter === "all" || item.jobFamily === jobFamilyFilter;
      const matchQuery =
        !q ||
        item.code.toLowerCase().includes(q) ||
        item.name.toLowerCase().includes(q) ||
        item.nameEn.toLowerCase().includes(q) ||
        (item.jobFamily && item.jobFamily.toLowerCase().includes(q));
      return matchType && matchFamily && matchQuery;
    });
  }, [items, search, typeFilter, jobFamilyFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paged = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const openCreate = () => {
    setEditingId(null);
    setCode(`FC-${String(items.length + 1).padStart(2, "0")}`);
    setName("");
    setNameEn("");
    setType("Functional");
    setJobFamily("เทคโนโลยีและวิศวกรรม (IT & Software Engineering)");
    setDescription("");
    setNegativeIndicators("");
    setMappedCourses([AVAILABLE_LMS_COURSES[0]]);
    setLevels(DEFAULT_LEVELS.map((lvl) => ({ ...lvl })));
    setModalTab("step1");
    setModalOpen(true);
  };

  const openEdit = (item: CompetencyDictItem) => {
    setEditingId(item.id);
    setCode(item.code);
    setName(item.name);
    setNameEn(item.nameEn);
    setType(item.type);
    setJobFamily(item.jobFamily || (item.type === "Core" ? JOB_FAMILIES[0] : JOB_FAMILIES[1]));
    setDescription(item.description);
    setNegativeIndicators(item.negativeIndicators || "");
    setMappedCourses(item.mappedCourses || [AVAILABLE_LMS_COURSES[0]]);
    setLevels(
      item.levels && item.levels.length > 0
        ? item.levels.map((lvl) => ({ ...lvl }))
        : DEFAULT_LEVELS.map((lvl) => ({ ...lvl }))
    );
    setModalTab("step1");
    setModalOpen(true);
  };

  const handleLevelBehaviorChange = (lvlNum: number, newBehavior: string) => {
    setLevels((prev) =>
      prev.map((l) => (l.level === lvlNum ? { ...l, behavior: newBehavior } : l))
    );
  };

  const handleToggleCourse = (courseName: string) => {
    setMappedCourses((prev) =>
      prev.includes(courseName) ? prev.filter((c) => c !== courseName) : [...prev, courseName]
    );
  };

  const handleSave = () => {
    if (!code.trim() || !name.trim()) return;
    if (editingId) {
      onChange(
        items.map((item) =>
          item.id === editingId
            ? {
                ...item,
                code: code.trim().toUpperCase(),
                name: name.trim(),
                nameEn: nameEn.trim() || item.nameEn,
                type,
                jobFamily,
                description: description.trim() || "-",
                negativeIndicators: negativeIndicators.trim(),
                mappedCourses,
                levels,
              }
            : item
        )
      );
      onNotify(`อัปเดตสมรรถนะ "${name.trim()}" เรียบร้อยแล้ว`);
    } else {
      const created: CompetencyDictItem = {
        id: `CMP-${Date.now()}`,
        code: code.trim().toUpperCase(),
        name: name.trim(),
        nameEn: nameEn.trim() || name.trim(),
        type,
        jobFamily,
        maxLevel: 5,
        mappedPositions: 0,
        description: description.trim() || "-",
        negativeIndicators: negativeIndicators.trim(),
        mappedCourses,
        levels,
        active: true,
      };
      onChange([created, ...items]);
      setPage(1);
      onNotify(`เพิ่มสมรรถนะ "${created.name}" เข้าคลังเรียบร้อยแล้ว`);
    }
    setModalOpen(false);
  };

  const toggleActive = (id: string) => {
    onChange(items.map((i) => (i.id === id ? { ...i, active: !i.active } : i)));
    onNotify("อัปเดตสถานะการใช้งานเรียบร้อยแล้ว");
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    if (!canDelete) {
      onNotify("คุณไม่มีสิทธิ์ลบข้อมูลในคลังสมรรถนะ");
      setDeleteTarget(null);
      return;
    }
    const positions = readRepoValue<PositionCompetencyItem[]>("hrd_cmp_pos_v1", INITIAL_POSITION_COMPETENCIES);
    const assessments = readRepoValue<CompetencyAssessmentItem[]>("hrd_cmp_assess_v1", INITIAL_COMPETENCY_ASSESSMENTS);
    const check = competencyService.canDeleteCompetency(
      deleteTarget.code,
      deleteTarget.name,
      positions,
      assessments
    );
    if (!check.allowed) {
      onNotify(check.reason || "ไม่สามารถลบสมรรถนะนี้ได้เนื่องจากมีข้อมูลอ้างอิงอยู่");
      setDeleteTarget(null);
      return;
    }
    onChange(items.filter((i) => i.id !== deleteTarget.id));
    onNotify(`ลบสมรรถนะ "${deleteTarget.name}" เรียบร้อยแล้ว`);
    setDeleteTarget(null);
  };

  return (
    <div className="space-y-4">
      {/* Top Filter & Action Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2.5">
          <SearchBar
            value={search}
            onChange={(v) => {
              setSearch(v);
              setPage(1);
            }}
            placeholder="ค้นหารหัส ชื่อสมรรถนะ หรือสายงาน..."
            containerClassName="w-full sm:w-60"
          />
          <Select
            value={typeFilter}
            onChange={(v) => {
              setTypeFilter(v as "all" | CompetencyType);
              setPage(1);
            }}
            options={[
              { value: "all", label: "ทุกประเภทสมรรถนะ" },
              { value: "Core", label: "Core Competency" },
              { value: "Managerial", label: "Managerial Competency" },
              { value: "Functional", label: "Functional Competency" },
            ]}
            className="w-full sm:w-52"
          />
          <Select
            value={jobFamilyFilter}
            onChange={(v) => {
              setJobFamilyFilter(v);
              setPage(1);
            }}
            options={[
              { value: "all", label: "ทุกกลุ่มสายงาน" },
              ...JOB_FAMILIES.map((f) => ({ value: f, label: f })),
            ]}
            className="w-full sm:w-56"
          />
        </div>

        <Button leftIcon={<Plus className="h-4 w-4" />} onClick={openCreate}>
          + เพิ่มสมรรถนะเข้าคลัง
        </Button>
      </div>

      {/* Competency Table */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={<FolderOpen className="h-6 w-6" />}
          title="ไม่พบสมรรถนะในคลัง"
          description="ลองปรับคำค้นหาหรือตัวกรองประเภทและสายงาน"
        />
      ) : (
        <>
          <TableContainer className="rounded-xl border border-[#EEF2F6]">
            <Table>
              <TableHeader className="bg-[#F8FAFC]">
                <TableRow className="hover:bg-transparent">
                  <TableHead className="pl-5">รหัส / ชื่อสมรรถนะ</TableHead>
                  <TableHead className="w-56">ประเภท & สายงาน</TableHead>
                  <TableHead className="w-32 text-center">ระดับเกณฑ์</TableHead>
                  <TableHead className="w-28 text-center">ตำแหน่งที่ใช้</TableHead>
                  <TableHead className="w-20 text-center">ใช้งาน</TableHead>
                  <TableHead className="w-32 pr-5 text-center">จัดการ</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paged.map((item) => {
                  const cfg = TYPE_CONFIG[item.type];
                  return (
                    <TableRow key={item.id} className={!item.active ? "opacity-60" : ""}>
                      <TableCell className="py-3.5 pl-5">
                        <div className="flex items-center gap-2">
                          <span className="rounded-md bg-[#F1F5F9] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#475569]">
                            {item.code}
                          </span>
                          <span className="font-semibold text-[#1E293B]">{item.name}</span>
                        </div>
                        <p className="mt-0.5 text-xs text-[#64748B] italic">{item.nameEn}</p>
                        <p className="mt-1 line-clamp-1 text-xs text-[#64748B]">
                          {item.description}
                        </p>
                      </TableCell>

                      <TableCell className="py-3.5">
                        <div className="space-y-1">
                          <Badge variant={cfg.badgeVariant}>
                            {cfg.name}
                          </Badge>
                          <p className="text-[11px] text-[#64748B] truncate max-w-[190px]">
                            {item.jobFamily || "ทุกสายงาน"}
                          </p>
                        </div>
                      </TableCell>

                      <TableCell className="py-3.5 text-center">
                        <span className="inline-flex items-center gap-1 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-2 py-0.5 text-xs font-semibold text-[#334155]">
                          <Layers className="h-3.5 w-3.5 text-[#2563EB]" />
                          <span>5 ระดับ</span>
                        </span>
                      </TableCell>

                      <TableCell className="py-3.5 text-center tabular-nums font-semibold text-xs text-[#1E293B]">
                        {item.mappedPositions} ตำแหน่ง
                      </TableCell>

                      <TableCell className="py-3.5 text-center">
                        <button
                          type="button"
                          role="switch"
                          aria-checked={item.active}
                          onClick={() => toggleActive(item.id)}
                          className={`relative inline-flex h-6 w-11 cursor-pointer items-center rounded-full transition-colors ${
                            item.active ? "bg-[#22B89A]" : "bg-[#CBD5E1]"
                          }`}
                          title={item.active ? "เปิดใช้งาน" : "ปิดใช้งาน"}
                        >
                          <span
                            className={`inline-block h-4.5 w-4.5 rounded-full bg-white shadow-xs transition-transform ${
                              item.active ? "translate-x-5.5" : "translate-x-1"
                            }`}
                          />
                        </button>
                      </TableCell>

                      <TableCell className="py-3.5 pr-5 text-center">
                        <div className="inline-flex items-center gap-1">
                          <Tooltip content="ดูเกณฑ์ Level 1–5">
                            <button
                              type="button"
                              onClick={() => setViewTarget(item)}
                              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F172A] transition-colors"
                            >
                              <Eye className="h-4 w-4" />
                            </button>
                          </Tooltip>
                          <Tooltip content="แก้ไขข้อมูล">
                            <button
                              type="button"
                              onClick={() => openEdit(item)}
                              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[#64748B] hover:bg-[#EFF6FF] hover:text-[#2563EB] transition-colors"
                            >
                              <Pencil className="h-4 w-4" />
                            </button>
                          </Tooltip>
                          <Tooltip content="ลบสมรรถนะ">
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(item)}
                              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[#64748B] hover:bg-red-50 hover:text-[#DC2626] transition-colors"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </Tooltip>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>

          <Pagination
            currentPage={currentPage}
            totalItems={filtered.length}
            pageSize={PAGE_SIZE}
            onPageChange={setPage}
          />
        </>
      )}

      {/* ================= EDIT / CREATE MODAL (CLEAN SEGMENTED STEPS) ================= */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        size="xl"
        title={
          editingId
            ? `แก้ไขข้อมูลสมรรถนะ: ${name || code}`
            : "เพิ่มสมรรถนะใหม่เข้าคลัง"
        }
        description="กำหนดนิยาม เกณฑ์พฤติกรรม Level 1–5 และหลักสูตรอบรมที่เกี่ยวข้อง"
        footer={
          <div className="flex w-full items-center justify-between">
            <span className="text-xs text-[#64748B]">
              * เกณฑ์พฤติกรรมที่ชัดเจนช่วยให้การประเมินมีความเป็นธรรมและมีหลักฐานอ้างอิง
            </span>
            <div className="flex items-center gap-2">
              <Button variant="outline" onClick={() => setModalOpen(false)}>
                ยกเลิก
              </Button>
              <Button disabled={!code.trim() || !name.trim()} onClick={handleSave}>
                {editingId ? "บันทึกการแก้ไข" : "บันทึกเข้าคลัง"}
              </Button>
            </div>
          </div>
        }
      >
        <div className="space-y-4 py-1 max-h-[72vh] overflow-y-auto pr-1">
          {/* Minimal Clean Segmented Step Control */}
          <div className="flex rounded-xl bg-[#F1F5F9] p-1 gap-1">
            <button
              type="button"
              onClick={() => setModalTab("step1")}
              className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                modalTab === "step1"
                  ? "bg-white text-[#0F172A] shadow-xs"
                  : "text-[#64748B] hover:text-[#0F172A]"
              }`}
            >
              <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#E2E8F0] text-[10px] font-bold text-[#475569]">
                1
              </span>
              <span>ข้อมูลสมรรถนะ</span>
            </button>
            <button
              type="button"
              onClick={() => setModalTab("step2")}
              className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                modalTab === "step2"
                  ? "bg-white text-[#0F172A] shadow-xs"
                  : "text-[#64748B] hover:text-[#0F172A]"
              }`}
            >
              <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#E2E8F0] text-[10px] font-bold text-[#475569]">
                2
              </span>
              <span>เกณฑ์พฤติกรรม Level 1–5</span>
            </button>
            <button
              type="button"
              onClick={() => setModalTab("step3")}
              className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                modalTab === "step3"
                  ? "bg-white text-[#0F172A] shadow-xs"
                  : "text-[#64748B] hover:text-[#0F172A]"
              }`}
            >
              <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#E2E8F0] text-[10px] font-bold text-[#475569]">
                3
              </span>
              <span>วิชาอบรม & พฤติกรรมที่ไม่พึงประสงค์</span>
            </button>
          </div>

          {/* STEP 1: WHAT IS THIS SKILL & WHO IS IT FOR */}
          {modalTab === "step1" && (
            <div className="space-y-4 pt-1">
              {/* Type Selection */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#0F172A] block">
                  ประเภทสมรรถนะ *
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {(["Core", "Managerial", "Functional"] as const).map((t) => {
                    const cfg = TYPE_CONFIG[t];
                    const isSelected = type === t;
                    return (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setType(t)}
                        className={`flex flex-col text-left p-3 rounded-xl border transition-all cursor-pointer ${
                          isSelected
                            ? "border-[#2563EB] bg-[#EFF6FF] text-[#0F172A] shadow-2xs"
                            : "border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] text-[#334155]"
                        }`}
                      >
                        <span className="font-semibold text-xs text-[#0F172A] mb-1 flex items-center justify-between">
                          <span>{cfg.name}</span>
                          {isSelected && <span className="text-[#2563EB] font-bold">✓</span>}
                        </span>
                        <span className="text-[11px] text-[#64748B] leading-snug">{cfg.sub}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Input
                  label="รหัสสมรรถนะ *"
                  placeholder="เช่น CC-01, MC-01, FC-01"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  required
                />
                <Select
                  label="กลุ่มสายงาน (Job Family) *"
                  value={jobFamily}
                  onChange={setJobFamily}
                  options={JOB_FAMILIES.map((f) => ({ value: f, label: f }))}
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Input
                  label="ชื่อสมรรถนะ (ภาษาไทย) *"
                  placeholder="เช่น การมุ่งเน้นลูกค้าและคุณภาพงาน"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
                <Input
                  label="ชื่อสมรรถนะ (ภาษาอังกฤษ)"
                  placeholder="เช่น Customer & Quality Focus"
                  value={nameEn}
                  onChange={(e) => setNameEn(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#0F172A] block">
                  คำนิยามสมรรถนะ (Standard Definition)
                </label>
                <textarea
                  rows={2}
                  className="w-full rounded-xl border border-[#CBD5E1] bg-white p-3 text-xs text-[#0F172A] focus:border-[#2563EB] focus:outline-hidden"
                  placeholder="อธิบายความหมายและขอบเขตของสมรรถนะนี้..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>

              <div className="pt-2 flex justify-end">
                <Button onClick={() => setModalTab("step2")}>
                  ถัดไป: กำหนดเกณฑ์ Level 1–5 →
                </Button>
              </div>
            </div>
          )}

          {/* STEP 2: PROFICIENCY LEVEL 1 TO 5 */}
          {modalTab === "step2" && (
            <div className="space-y-3 pt-1">
              <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-xs text-[#475569]">
                ระบุพฤติกรรมที่สังเกตและวัดผลได้จริงสำหรับแต่ละระดับความเชี่ยวชาญ (Level 1 ถึง 5)
              </div>

              <div className="space-y-2.5">
                {levels.map((lvl) => {
                  const levelRoles = [
                    "พนักงานใหม่ / ระดับต้น",
                    "พนักงานปฏิบัติการ / ชำนาญงาน",
                    "ผู้เชี่ยวชาญ / ระดับอาวุโส",
                    "หัวหน้างาน / ผู้จัดการ",
                    "ผู้บริหารระดับสูง / ที่ปรึกษา",
                  ];

                  return (
                    <div
                      key={lvl.level}
                      className="rounded-xl border border-[#E2E8F0] bg-white p-3 space-y-2 shadow-2xs"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-1">
                        <div className="flex items-center gap-2">
                          <span className="rounded-md bg-[#F1F5F9] px-2 py-0.5 text-xs font-semibold text-[#0F172A]">
                            Level {lvl.level}
                          </span>
                          <span className="text-xs font-semibold text-[#0F172A]">{lvl.title}</span>
                        </div>
                        <span className="text-[11px] text-[#64748B]">สำหรับ: {levelRoles[lvl.level - 1]}</span>
                      </div>

                      <textarea
                        rows={2}
                        className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-2.5 text-xs text-[#0F172A] focus:border-[#2563EB] focus:bg-white focus:outline-hidden"
                        placeholder={`ระบุพฤติกรรมที่ต้องทำให้เห็นสำหรับ Level ${lvl.level}...`}
                        value={lvl.behavior}
                        onChange={(e) => handleLevelBehaviorChange(lvl.level, e.target.value)}
                      />
                    </div>
                  );
                })}
              </div>

              <div className="pt-2 flex items-center justify-between">
                <Button variant="outline" onClick={() => setModalTab("step1")}>
                  ← ย้อนกลับ
                </Button>
                <Button onClick={() => setModalTab("step3")}>
                  ถัดไป: วิชาอบรม & ข้อห้าม →
                </Button>
              </div>
            </div>
          )}

          {/* STEP 3: LINKED LMS COURSES & NEGATIVE BEHAVIORS */}
          {modalTab === "step3" && (
            <div className="space-y-4 pt-1">
              {/* Linked Training Courses */}
              <div className="space-y-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
                <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-2">
                  <span className="text-xs font-bold text-[#0F172A] flex items-center gap-1.5">
                    <GraduationCap className="h-4 w-4 text-[#2563EB]" />
                    <span>หลักสูตรอบรม LMS ที่เชื่อมโยง</span>
                  </span>
                  <span className="text-[11px] text-[#64748B]">
                    แนะนำในแผน IDP เมื่อมี Gap
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 pt-1">
                  {AVAILABLE_LMS_COURSES.map((course) => {
                    const isChecked = mappedCourses.includes(course);
                    return (
                      <div
                        key={course}
                        onClick={() => handleToggleCourse(course)}
                        className={`flex items-center gap-2.5 rounded-lg border p-2.5 text-xs cursor-pointer transition-colors ${
                          isChecked
                            ? "border-[#2563EB] bg-[#EFF6FF] text-[#0F172A] font-semibold"
                            : "border-[#E2E8F0] bg-white text-[#334155] hover:bg-[#F8FAFC]"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => {}}
                          className="h-4 w-4 rounded border-slate-300 text-[#2563EB] focus:ring-[#2563EB]"
                        />
                        <span className="truncate">{course}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Negative Indicators */}
              <div className="space-y-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
                <span className="text-xs font-bold text-[#0F172A] flex items-center gap-1.5 border-b border-[#E2E8F0] pb-2">
                  <AlertTriangle className="h-4 w-4 text-amber-600" />
                  <span>พฤติกรรมที่ไม่พึงประสงค์ (Negative Indicators)</span>
                </span>
                <p className="text-[11px] text-[#64748B]">
                  ระบุพฤติกรรมเชิงลบที่แสดงว่ายังขาดสมรรถนะนี้ เพื่อใช้สังเกตข้อควรปรับปรุง
                </p>
                <textarea
                  rows={2}
                  className="w-full rounded-xl border border-[#E2E8F0] bg-white p-3 text-xs text-[#0F172A] focus:border-[#2563EB] focus:outline-hidden"
                  placeholder="เช่น ปัดความรับผิดชอบ ไม่ติดตามงาน หรือทำงานแบบไซโล..."
                  value={negativeIndicators}
                  onChange={(e) => setNegativeIndicators(e.target.value)}
                />
              </div>

              <div className="pt-2 flex items-center justify-between">
                <Button variant="outline" onClick={() => setModalTab("step2")}>
                  ← ย้อนกลับ
                </Button>
                <Button onClick={handleSave}>
                  บันทึกข้อมูลสมรรถนะ
                </Button>
              </div>
            </div>
          )}
        </div>
      </Modal>

      {/* ================= VIEW DETAIL MODAL (CLEAN STAIRCASE) ================= */}
      <Modal
        open={Boolean(viewTarget)}
        onClose={() => setViewTarget(null)}
        title={`เกณฑ์สมรรถนะ: ${viewTarget?.name}`}
        size="lg"
        footer={
          <div className="flex w-full items-center justify-between">
            <span className="text-xs text-[#64748B]">
              รหัส: {viewTarget?.code} • ตำแหน่งที่ใช้งาน: {viewTarget?.mappedPositions} ตำแหน่ง
            </span>
            <Button variant="outline" onClick={() => setViewTarget(null)}>
              ปิดหน้าต่าง
            </Button>
          </div>
        }
      >
        {viewTarget && (
          <div className="space-y-4 py-1 max-h-[72vh] overflow-y-auto pr-1">
            {/* Header info */}
            <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] pb-2">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-semibold text-[#475569] bg-white border border-[#E2E8F0] px-2 py-0.5 rounded">
                    {viewTarget.code}
                  </span>
                  <Badge variant={TYPE_CONFIG[viewTarget.type].badgeVariant}>
                    {TYPE_CONFIG[viewTarget.type].name}
                  </Badge>
                  <span className="text-xs text-[#64748B]">
                    {viewTarget.jobFamily || "ทุกสายงาน"}
                  </span>
                </div>
              </div>
              <h3 className="font-bold text-sm text-[#0F172A]">{viewTarget.name}</h3>
              <p className="text-xs text-[#64748B] italic">{viewTarget.nameEn}</p>
              <p className="text-xs text-[#334155] leading-relaxed pt-1">
                {viewTarget.description}
              </p>
            </div>

            {/* Level 1 - 5 Clean Progression */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-[#0F172A] flex items-center gap-1.5">
                <Layers className="h-4 w-4 text-[#2563EB]" />
                <span>เกณฑ์พฤติกรรม 5 ระดับ (Level 1 ถึง Level 5)</span>
              </h4>

              <div className="space-y-2">
                {(viewTarget.levels || DEFAULT_LEVELS).map((lvl) => (
                  <div
                    key={lvl.level}
                    className="rounded-xl border border-[#E2E8F0] bg-white p-3 space-y-1 shadow-2xs"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="rounded bg-[#F1F5F9] px-2 py-0.5 text-[11px] font-semibold text-[#0F172A]">
                          Level {lvl.level}
                        </span>
                        <span className="text-xs font-semibold text-[#0F172A]">{lvl.title}</span>
                      </div>
                    </div>
                    <p className="text-xs text-[#334155] leading-relaxed pt-1">
                      {lvl.behavior}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Negative Indicators */}
            {viewTarget.negativeIndicators && (
              <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 space-y-1">
                <span className="text-xs font-bold text-[#0F172A] flex items-center gap-1.5">
                  <AlertTriangle className="h-4 w-4 text-amber-600" />
                  <span>พฤติกรรมที่ไม่พึงประสงค์ (Negative Indicators)</span>
                </span>
                <p className="text-xs text-[#475569] leading-relaxed">
                  {viewTarget.negativeIndicators}
                </p>
              </div>
            )}

            {/* Mapped courses */}
            {viewTarget.mappedCourses && viewTarget.mappedCourses.length > 0 && (
              <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 space-y-2">
                <span className="text-xs font-bold text-[#0F172A] flex items-center gap-1.5">
                  <GraduationCap className="h-4 w-4 text-[#2563EB]" />
                  <span>วิชาอบรม LMS ที่เชื่อมโยง</span>
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {viewTarget.mappedCourses.map((c, idx) => (
                    <span
                      key={idx}
                      className="rounded-md bg-white border border-[#E2E8F0] px-2.5 py-1 text-xs font-medium text-[#334155]"
                    >
                      ✓ {c}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="ยืนยันการลบสมรรถนะ"
        size="sm"
        footer={
          <>
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>
              ยกเลิก
            </Button>
            <Button variant="danger" onClick={confirmDelete}>
              ยืนยันลบ
            </Button>
          </>
        }
      >
        <p className="text-sm text-[#334155]">
          ต้องการลบสมรรถนะ <strong className="text-[#1E293B]">{deleteTarget?.name}</strong> ออกจากคลังใช่หรือไม่?
        </p>
      </Modal>
    </div>
  );
}
