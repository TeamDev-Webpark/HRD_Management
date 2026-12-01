"use client";

import { useMemo, useState } from "react";
import {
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
  ReadinessAssessmentItem,
  ReadinessLevel,
  SuccessorItem,
} from "@/data/mock/successionData";

interface ReadinessAssessmentPanelProps {
  items: ReadinessAssessmentItem[];
  successors?: SuccessorItem[];
  onChange: (items: ReadinessAssessmentItem[]) => void;
  onNotify: (message: string) => void;
}

const PAGE_SIZE = 6;

function deriveReadiness(avg: number): ReadinessLevel {
  if (avg >= 85) return "ready-now";
  if (avg >= 70) return "1-2-years";
  return "3-plus-years";
}

const READINESS_BADGE: Record<
  ReadinessLevel,
  { label: string; variant: "success" | "primary" | "warning" }
> = {
  "ready-now": { label: "พร้อมทันที (≥85%)", variant: "success" },
  "1-2-years": { label: "1–2 ปี (70–84%)", variant: "primary" },
  "3-plus-years": { label: "3+ ปี (<70%)", variant: "warning" },
};

const RUBRIC_DESCRIPTIONS: Record<
  "leadership" | "experience" | "skill",
  { title: string; high: string; mid: string; low: string }
> = {
  leadership: {
    title: "Leadership Readiness (ความพร้อมด้านภาวะผู้นำ)",
    high: "85–100%: นำทีมข้ามสายงาน ตัดสินใจเชิงกลยุทธ์ และบริหารความขัดแย้งได้อย่างเป็นระบบ",
    mid: "70–84%: บริหารทีมงานในสายงานตนเองได้ แต่ยังต้องฝึกการตัดสินใจระดับผู้บริหาร",
    low: "0–69%: เน้นงานปฏิบัติการหรือการสั่งการ ยังต้องพัฒนาทักษะ Coaching และการนำทีม",
  },
  experience: {
    title: "Experience Match (ความพร้อมด้านประสบการณ์งาน)",
    high: "85–100%: ผ่านโครงการสำคัญขนาดใหญ่และเข้าใจบริบทงานเป้าหมายครบถ้วน",
    mid: "70–84%: มีประสบการณ์พื้นฐานที่ดี ควรได้รับ Stretch Assignment เพิ่มในบางมิติ",
    low: "0–69%: ขาดประสบการณ์ตรงในขอบเขตงานสำคัญของตำแหน่งเป้าหมาย",
  },
  skill: {
    title: "Skill & Competency Match (ความสอดคล้องสมรรถนะ)",
    high: "85–100%: ผ่านเกณฑ์สมรรถนะหลักและใบรับรองวิชาชีพครบตาม Target Level",
    mid: "70–84%: ผ่านสมรรถนะส่วนใหญ่แล้ว เหลือปิด Gap เฉพาะทางอีก 1–2 ด้าน",
    low: "0–69%: มีช่องว่างสมรรถนะหลายด้านเมื่อเทียบกับมาตรฐานตำแหน่งเป้าหมาย",
  },
};

function getRubricHint(dim: "leadership" | "experience" | "skill", score: number): string {
  const g = RUBRIC_DESCRIPTIONS[dim];
  if (score >= 85) return g.high;
  if (score >= 70) return g.mid;
  return g.low;
}

function formatCurrentThaiDate(): string {
  const now = new Date();
  const months = [
    "ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.",
    "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค.",
  ];
  return `${now.getDate()} ${months[now.getMonth()]} ${now.getFullYear() + 543}`;
}

export function ReadinessAssessmentPanel({
  items,
  successors = [],
  onChange,
  onNotify,
}: ReadinessAssessmentPanelProps) {
  const [search, setSearch] = useState("");
  const [readinessFilter, setReadinessFilter] = useState<"all" | ReadinessLevel>("all");
  const [page, setPage] = useState(1);

  // Edit / Assess Modal state
  const [selected, setSelected] = useState<ReadinessAssessmentItem | null>(null);
  const [leadScore, setLeadScore] = useState<number>(85);
  const [expScore, setExpScore] = useState<number>(85);
  const [skillScore, setSkillScore] = useState<number>(85);
  const [formAssessor, setFormAssessor] = useState("");
  const [formEvidence, setFormEvidence] = useState("");
  const [formGaps, setFormGaps] = useState("");

  // Create from Successor Modal state
  const [createOpen, setCreateOpen] = useState(false);
  const [selectedSuccessorCode, setSelectedSuccessorCode] = useState("");
  const [createAssessorName, setCreateAssessorName] = useState("คณะกรรมการ Succession / HRD");
  const [createCycle, setCreateCycle] = useState("Succession Review ประจำปี 2569");

  // View & Delete Modals
  const [viewTarget, setViewTarget] = useState<ReadinessAssessmentItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ReadinessAssessmentItem | null>(null);

  const selectedCreateSuccessor = useMemo(
    () => successors.find((s) => s.code === selectedSuccessorCode) ?? null,
    [successors, selectedSuccessorCode]
  );

  const unassessedSuccessors = useMemo(() => {
    const existingKeys = new Set(
      items.map((i) => `${i.candidateName}::${i.targetKeyPosition}`)
    );
    const list = successors.filter(
      (s) => !existingKeys.has(`${s.candidateName}::${s.targetKeyPosition}`)
    );
    return list.length > 0 ? list : successors;
  }, [items, successors]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (readinessFilter !== "all" && item.readiness !== readinessFilter) return false;
      if (!q) return true;
      return (
        item.code.toLowerCase().includes(q) ||
        item.candidateName.toLowerCase().includes(q) ||
        item.targetKeyPosition.toLowerCase().includes(q) ||
        item.department.toLowerCase().includes(q)
      );
    });
  }, [items, search, readinessFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paged = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const openEdit = (item: ReadinessAssessmentItem) => {
    setSelected(item);
    setLeadScore(item.leadershipScore);
    setExpScore(item.experienceScore);
    setSkillScore(item.skillMatchScore);
    setFormAssessor(item.assessorName ?? "คณะกรรมการ Succession / HRD");
    setFormEvidence(item.evidence ?? "");
    setFormGaps(item.readinessGaps ?? "");
  };

  const liveAvg = Math.round((leadScore + expScore + skillScore) / 3);
  const liveReadiness = deriveReadiness(liveAvg);

  const handleSave = () => {
    if (!selected || !formEvidence.trim()) return;
    const clamp = (v: number) => Math.min(100, Math.max(0, Math.round(v)));
    const l = clamp(leadScore);
    const e = clamp(expScore);
    const s = clamp(skillScore);
    const avg = Math.round((l + e + s) / 3);
    const nextReadiness = deriveReadiness(avg);
    const today = formatCurrentThaiDate();

    onChange(
      items.map((row) =>
        row.id === selected.id
          ? {
              ...row,
              leadershipScore: l,
              experienceScore: e,
              skillMatchScore: s,
              readiness: nextReadiness,
              assessorName: formAssessor.trim() || row.assessorName || "คณะกรรมการ Succession",
              evidence: formEvidence.trim(),
              readinessGaps: formGaps.trim() || undefined,
              assessedDate: today,
            }
          : row
      )
    );
    onNotify(
      `อัปเดตผลประเมินความพร้อมของ ${selected.candidateName} (เฉลี่ย ${avg}%) และซิงค์ข้อมูลแล้ว`
    );
    setSelected(null);
  };

  const handleCreateFromSuccessor = (evaluateNow: boolean) => {
    const suc = successors.find((s) => s.code === selectedSuccessorCode);
    if (!suc) return;
    const nextNum = String(items.length + 1).padStart(2, "0");
    const baseScore = suc.readinessScore || 75;
    const created: ReadinessAssessmentItem = {
      id: `RD-${Date.now()}`,
      code: `RDY-69-${nextNum}`,
      candidateName: suc.candidateName,
      targetKeyPosition: suc.targetKeyPosition,
      department: suc.department,
      leadershipScore: baseScore,
      experienceScore: baseScore,
      skillMatchScore: baseScore,
      readiness: deriveReadiness(baseScore),
      assessorName: createAssessorName.trim() || suc.nominatedBy || "คณะกรรมการ Succession",
      evidence: suc.strengths,
      readinessGaps: suc.developmentGap,
      assessedDate: evaluateNow ? formatCurrentThaiDate() : `รอประเมิน (${createCycle})`,
    };
    onChange([created, ...items]);
    onNotify(`เปิดการประเมินความพร้อมสำหรับ ${suc.candidateName} (${createCycle}) แล้ว`);
    setCreateOpen(false);
    if (evaluateNow) {
      openEdit(created);
    }
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    onChange(items.filter((row) => row.id !== deleteTarget.id));
    onNotify(`ลบรายการประเมินความพร้อม "${deleteTarget.code}" เรียบร้อยแล้ว`);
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
            placeholder="ค้นหาชื่อผู้สืบทอด, รหัส, ตำแหน่งเป้าหมาย หรือแผนก..."
            className="w-full sm:w-72"
          />
          <Select
            aria-label="กรองตามระดับความพร้อม"
            value={readinessFilter}
            onChange={(v) => {
              setReadinessFilter(v as "all" | ReadinessLevel);
              setPage(1);
            }}
            options={[
              { value: "all", label: "ระดับความพร้อม: ทั้งหมด" },
              { value: "ready-now", label: "พร้อมทันที (≥85%)" },
              { value: "1-2-years", label: "1–2 ปี (70–84%)" },
              { value: "3-plus-years", label: "3+ ปี (<70%)" },
            ]}
            className="w-48"
          />
        </div>
        {successors.length > 0 && (
          <Button
            variant="primary"
            leftIcon={<Plus className="h-4 w-4" />}
            onClick={() => {
              const firstSuc = unassessedSuccessors[0];
              setSelectedSuccessorCode(firstSuc?.code ?? "");
              setCreateAssessorName(firstSuc?.nominatedBy || "คณะกรรมการ Succession / HRD");
              setCreateCycle("Succession Review ประจำปี 2569");
              setCreateOpen(true);
            }}
          >
            ประเมินผู้สืบทอดเพิ่ม
          </Button>
        )}
      </div>

      {/* Benchmark Legend */}
      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[#EEF2F6] bg-[#F8FAFC] px-3.5 py-2.5 text-xs text-[#64748B]">
        <span className="font-semibold text-[#475569]">เกณฑ์ระดับความพร้อม (สูง → ต่ำ):</span>
        <Badge variant="success">พร้อมทันที ≥85%</Badge>
        <span>›</span>
        <Badge variant="primary">1–2 ปี (70–84%)</Badge>
        <span>›</span>
        <Badge variant="warning">3+ ปี (&lt;70%)</Badge>
      </div>

      {/* Table */}
      {paged.length === 0 ? (
        <EmptyState
          icon={<FolderOpen className="h-6 w-6" />}
          title="ไม่พบรายการประเมินความพร้อม"
          description="ลองปรับคำค้นหาหรือเพิ่มการประเมินผู้สืบทอดใหม่"
        />
      ) : (
        <TableContainer>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[24%]">ผู้สืบทอด / ตำแหน่งเป้าหมาย</TableHead>
                <TableHead className="w-[10%] text-center">Leadership</TableHead>
                <TableHead className="w-[10%] text-center">Experience</TableHead>
                <TableHead className="w-[10%] text-center">Skill Match</TableHead>
                <TableHead className="w-[11%] text-center">เฉลี่ยรวม</TableHead>
                <TableHead className="w-[18%] text-center">ระดับความพร้อม</TableHead>
                <TableHead className="w-[17%] text-center">จัดการ</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paged.map((item) => {
                const avg = Math.round(
                  (item.leadershipScore + item.experienceScore + item.skillMatchScore) / 3
                );
                const rBadge = READINESS_BADGE[item.readiness];

                return (
                  <TableRow key={item.id}>
                    <TableCell>
                      <div className="flex items-center gap-1.5">
                        <span className="inline-block rounded-md bg-[#F1F5F9] px-1.5 py-0.5 font-mono text-[11px] font-semibold text-[#475569]">
                          {item.code}
                        </span>
                        <span className="font-semibold text-[#1E293B]">{item.candidateName}</span>
                      </div>
                      <div className="mt-1 text-xs font-medium text-[#2563EB]">
                        เป้าหมาย: {item.targetKeyPosition}
                      </div>
                      <div className="text-[11px] text-[#94A3B8]">
                        {item.department} • อัปเดต {item.assessedDate}
                      </div>
                    </TableCell>
                    <TableCell className="text-center font-semibold text-[#1E293B]">
                      {item.leadershipScore}%
                    </TableCell>
                    <TableCell className="text-center font-semibold text-[#1E293B]">
                      {item.experienceScore}%
                    </TableCell>
                    <TableCell className="text-center font-semibold text-[#1E293B]">
                      {item.skillMatchScore}%
                    </TableCell>
                    <TableCell className="text-center text-sm font-bold text-[#2563EB]">
                      {avg}%
                    </TableCell>
                    <TableCell className="text-center">
                      <Badge variant={rBadge.variant}>{rBadge.label}</Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center justify-center gap-1">
                        <Tooltip content="ดูรายละเอียดผลประเมินและ Readiness Gaps">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => setViewTarget(item)}
                            className="h-8 w-8 p-0"
                          >
                            <Eye className="h-3.5 w-3.5 text-[#64748B]" />
                          </Button>
                        </Tooltip>
                        <Tooltip content="ปรับปรุงคะแนนความพร้อมและบันทึกหลักฐาน">
                          <Button
                            size="sm"
                            variant="outline"
                            leftIcon={<Pencil className="h-3.5 w-3.5" />}
                            onClick={() => openEdit(item)}
                            className="h-8 px-2.5 text-xs"
                          >
                            ประเมิน
                          </Button>
                        </Tooltip>
                        <Tooltip content="ลบรายการประเมิน">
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
      {/* Rubric-Guided Readiness Assessment Modal                         */}
      {/* ---------------------------------------------------------------- */}
      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title="ประเมินความพร้อมผู้สืบทอดตำแหน่ง (Readiness Assessment)"
        description={
          selected ? `${selected.candidateName} → ${selected.targetKeyPosition}` : undefined
        }
        size="lg"
        footer={
          <div className="flex w-full items-center justify-between">
            <div className="flex items-center gap-2 text-xs">
              <span className="text-[#64748B]">เฉลี่ยรวม:</span>
              <Badge variant={READINESS_BADGE[liveReadiness].variant}>
                {liveAvg}% • {READINESS_BADGE[liveReadiness].label}
              </Badge>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" onClick={() => setSelected(null)}>
                ยกเลิก
              </Button>
              <Button
                variant="primary"
                leftIcon={<CheckCircle2 className="h-4 w-4" />}
                onClick={handleSave}
                disabled={!formEvidence.trim()}
              >
                บันทึกผลประเมิน
              </Button>
            </div>
          </div>
        }
      >
        {selected && (
          <div className="space-y-4 text-xs">
            {/* 3 Score Sliders with Behavioral Rubrics */}
            <div className="space-y-3">
              {[
                { key: "leadership" as const, val: leadScore, setter: setLeadScore },
                { key: "experience" as const, val: expScore, setter: setExpScore },
                { key: "skill" as const, val: skillScore, setter: setSkillScore },
              ].map((dim) => (
                <div
                  key={dim.key}
                  className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <label className="font-semibold text-[#1E293B]">
                      {RUBRIC_DESCRIPTIONS[dim.key].title}{" "}
                      <span className="text-[#DC2626]">*</span>
                    </label>
                    <span className="rounded-md bg-white border border-[#E2E8F0] px-2 py-0.5 font-mono font-bold text-[#2563EB]">
                      {dim.val}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={2}
                    value={dim.val}
                    onChange={(e) => dim.setter(Number(e.target.value))}
                    className="w-full accent-[#2563EB]"
                  />
                  <div className="text-[11px] text-[#475569] leading-relaxed">
                    {getRubricHint(dim.key, dim.val)}
                  </div>
                </div>
              ))}
            </div>

            <Input
              label="ผู้ประเมิน / คณะกรรมการพิจารณา"
              required
              value={formAssessor}
              onChange={(e) => setFormAssessor(e.target.value)}
            />

            <div className="space-y-1.5">
              <label className="block font-semibold text-[#334155]">
                หลักฐานความพร้อมและผลงานที่ยืนยัน (Readiness Evidence){" "}
                <span className="text-[#DC2626]">*</span>
              </label>
              <textarea
                rows={2}
                value={formEvidence}
                onChange={(e) => setFormEvidence(e.target.value)}
                placeholder="เช่น รักษาการตำแหน่ง Manager ช่วงไตรมาส 3 ได้สำเร็จ, ผ่านการประเมิน Competency ระดับเป้าหมายครบ..."
                className="w-full rounded-xl border border-[#E2E8F0] p-3 text-xs text-[#1E293B] focus:border-[#2563EB] focus:outline-hidden"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block font-semibold text-[#334155]">
                ช่องว่างความพร้อมที่ต้องเร่งปิดก่อนรับตำแหน่ง (Readiness Gaps)
              </label>
              <textarea
                rows={2}
                value={formGaps}
                onChange={(e) => setFormGaps(e.target.value)}
                placeholder="ระบุทักษะหรือประสบการณ์ที่ต้องส่งต่อให้แผน Succession Plan..."
                className="w-full rounded-xl border border-[#E2E8F0] p-3 text-xs text-[#1E293B] focus:border-[#2563EB] focus:outline-hidden"
              />
            </div>

            <div className="flex items-center gap-2 rounded-xl border border-[#E0E7FF] bg-[#EEF2FF]/60 px-3 py-2 text-[11px] text-[#3730A3]">
              <Sparkles className="h-3.5 w-3.5 shrink-0" />
              <span>
                เมื่อบันทึกผลแล้ว ระบบจะซิงค์ระดับความพร้อมและคะแนน (%) กลับไปยังแท็บผู้สืบทอด (Successors) อัตโนมัติ
              </span>
            </div>
          </div>
        )}
      </Modal>

      {/* ---------------------------------------------------------------- */}
      {/* Create Readiness Assessment from Successor Modal                 */}
      {/* ---------------------------------------------------------------- */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="เปิดประเมินความพร้อมผู้สืบทอดตำแหน่ง"
        description="ตรวจสอบข้อมูลผู้สืบทอดจากแท็บ Successors กำหนดรอบประเมิน และผู้ประเมิน"
        size="lg"
        footer={
          <div className="flex w-full items-center justify-between">
            <Button variant="outline" onClick={() => setCreateOpen(false)}>
              ยกเลิก
            </Button>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                onClick={() => handleCreateFromSuccessor(false)}
                disabled={!selectedSuccessorCode}
              >
                สร้างรายการรอประเมิน
              </Button>
              <Button
                variant="primary"
                leftIcon={<CheckCircle2 className="h-4 w-4" />}
                onClick={() => handleCreateFromSuccessor(true)}
                disabled={!selectedSuccessorCode}
              >
                สร้างและประเมินทันที
              </Button>
            </div>
          </div>
        }
      >
        <div className="space-y-4 text-xs">
          <Select
            label="เลือกผู้สืบทอดตำแหน่ง (Successor)"
            required
            searchable
            value={selectedSuccessorCode}
            onChange={(code) => {
              setSelectedSuccessorCode(code);
              const found = successors.find((s) => s.code === code);
              if (found) {
                setCreateAssessorName(found.nominatedBy || "คณะกรรมการ Succession / HRD");
              }
            }}
            options={unassessedSuccessors.map((s) => ({
              value: s.code,
              label: `${s.candidateName} → ${s.targetKeyPosition} (อันดับ ${s.rank})`,
            }))}
          />

          {/* Selected Successor Context Preview */}
          {selectedCreateSuccessor && (
            <div className="rounded-xl border border-[#EEF2F6] bg-[#F8FAFC] p-3.5 space-y-2">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div>
                  <span className="text-[#64748B]">ตำแหน่งปัจจุบัน</span>
                  <div className="mt-0.5 font-semibold text-[#1E293B]">
                    {selectedCreateSuccessor.currentPosition}
                  </div>
                </div>
                <div>
                  <span className="text-[#64748B]">แผนก</span>
                  <div className="mt-0.5 font-medium text-[#1E293B]">
                    {selectedCreateSuccessor.department}
                  </div>
                </div>
                <div>
                  <span className="text-[#64748B]">ลำดับตัวเลือก</span>
                  <div className="mt-0.5 font-semibold text-[#2563EB]">
                    อันดับ {selectedCreateSuccessor.rank}{" "}
                    {selectedCreateSuccessor.rank === 1 ? "(ตัวหลัก)" : "(สำรอง)"}
                  </div>
                </div>
                <div>
                  <span className="text-[#64748B]">ความพร้อมเบื้องต้น</span>
                  <div className="mt-0.5 font-bold text-[#1E293B]">
                    {selectedCreateSuccessor.readinessScore}%
                  </div>
                </div>
              </div>
              {selectedCreateSuccessor.strengths && (
                <div className="pt-2 border-t border-[#E2E8F0] text-[11px] text-[#475569]">
                  <strong className="text-[#1E293B]">จุดแข็งเดิม: </strong>
                  {selectedCreateSuccessor.strengths}
                </div>
              )}
            </div>
          )}

          {/* Cycle & Assessor */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Select
              label="รอบการประเมินความพร้อม (Review Cycle)"
              required
              value={createCycle}
              onChange={setCreateCycle}
              options={[
                { value: "Succession Review ประจำปี 2569", label: "Succession Review ประจำปี 2569" },
                { value: "ทบทวนความพร้อม Q1/2570", label: "ทบทวนความพร้อม Q1/2570" },
                { value: "ประเมินเร่งด่วน (Emergency Succession)", label: "ประเมินเร่งด่วน (Emergency Succession)" },
              ]}
            />
            <Input
              label="ผู้ประเมิน / คณะกรรมการพิจารณา"
              required
              value={createAssessorName}
              onChange={(e) => setCreateAssessorName(e.target.value)}
              placeholder="ระบุชื่อผู้ประเมินหรือคณะกรรมการ"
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
        title={viewTarget ? `ผลประเมินความพร้อม — ${viewTarget.code}` : "ผลประเมินความพร้อม"}
        description={
          viewTarget
            ? `${viewTarget.candidateName} → ${viewTarget.targetKeyPosition}`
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
                  openEdit(target);
                }}
              >
                ปรับปรุงคะแนน
              </Button>
            )}
          </div>
        }
      >
        {viewTarget && (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-4 gap-2 rounded-xl border border-[#EEF2F6] bg-[#F8FAFC] p-3.5 text-center">
              <div>
                <div className="text-[#64748B]">Leadership</div>
                <div className="mt-0.5 font-bold text-sm text-[#1E293B]">
                  {viewTarget.leadershipScore}%
                </div>
              </div>
              <div>
                <div className="text-[#64748B]">Experience</div>
                <div className="mt-0.5 font-bold text-sm text-[#1E293B]">
                  {viewTarget.experienceScore}%
                </div>
              </div>
              <div>
                <div className="text-[#64748B]">Skill Match</div>
                <div className="mt-0.5 font-bold text-sm text-[#1E293B]">
                  {viewTarget.skillMatchScore}%
                </div>
              </div>
              <div>
                <div className="text-[#64748B]">เฉลี่ยรวม</div>
                <div className="mt-0.5 font-bold text-sm text-[#2563EB]">
                  {Math.round(
                    (viewTarget.leadershipScore +
                      viewTarget.experienceScore +
                      viewTarget.skillMatchScore) /
                      3
                  )}
                  %
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-[#E2E8F0] p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[#64748B]">
                  ผู้ประเมิน: <strong className="text-[#1E293B]">{viewTarget.assessorName || "คณะกรรมการ Succession"}</strong>
                </span>
                <span className="text-[#94A3B8]">เมื่อ {viewTarget.assessedDate}</span>
              </div>

              <div className="pt-2 border-t border-[#EEF2F6]">
                <span className="text-[#64748B] block">หลักฐานความพร้อมและผลงาน:</span>
                <p className="mt-1 rounded-lg bg-[#F8FAFC] p-2.5 text-[#334155] leading-relaxed">
                  {viewTarget.evidence || "ยังไม่ได้บันทึกหลักฐานประกอบ"}
                </p>
              </div>

              <div>
                <span className="text-[#64748B] block">ช่องว่างความพร้อมที่ต้องพัฒนา (Gaps):</span>
                <p className="mt-1 rounded-lg bg-[#F8FAFC] p-2.5 text-[#334155] leading-relaxed">
                  {viewTarget.readinessGaps || "ไม่มีรายการเพิ่มเติม"}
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
        title="ยืนยันการลบรายการประเมินความพร้อม"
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
              คุณต้องการลบผลประเมินความพร้อมของ <strong>{deleteTarget.candidateName}</strong> (
              {deleteTarget.code}) ใช่หรือไม่?
            </p>
          </div>
        )}
      </Modal>
    </div>
  );
}
