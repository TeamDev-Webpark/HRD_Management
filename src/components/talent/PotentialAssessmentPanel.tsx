"use client";

import { useMemo, useState } from "react";
import {
  CheckCircle2,
  ClipboardCheck,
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
import type { PotentialAssessmentItem, PotentialStatus } from "@/data/mock/talentManagement";
import { HRM_EMPLOYEES_REF } from "@/data/mock/hrmReference";

interface PotentialAssessmentPanelProps {
  items: PotentialAssessmentItem[];
  onChange: (items: PotentialAssessmentItem[]) => void;
  onNotify: (message: string) => void;
}

const PAGE_SIZE = 6;

const CEILING_OPTIONS = [
  { value: "Executive / VP Level (+2–3 ระดับ)", label: "Executive / VP Level (+2–3 ระดับ)" },
  { value: "Department Manager / Head (+1–2 ระดับ)", label: "Department Manager / Head (+1–2 ระดับ)" },
  { value: "Principal Specialist / Lead (+1–2 ระดับ)", label: "Principal Specialist / Lead (+1–2 ระดับ)" },
  { value: "Senior Practitioner (เชี่ยวชาญในสายงาน)", label: "Senior Practitioner (เชี่ยวชาญในสายงาน)" },
];

const RUBRIC_GUIDES: Record<
  "learning" | "leadership" | "strategic",
  { title: string; high: string; mid: string; low: string }
> = {
  learning: {
    title: "Learning Agility (ความคล่องตัวในการเรียนรู้)",
    high: "4.2–5.0: เรียนรู้ทักษะใหม่และปรับตัวได้เร็วมาก กล้าทดลองแนวทางใหม่และถ่ายทอดให้ทีมได้",
    mid: "3.5–4.1: เรียนรู้และรับมือความเปลี่ยนแปลงได้ดีเมื่อมีแนวทางหรือการแนะนำ",
    low: "1.0–3.4: ถนัดการทำงานตามกรอบเดิม ต้องใช้เวลาปรับตัวเมื่อเปลี่ยนเครื่องมือหรือบริบท",
  },
  leadership: {
    title: "Leadership Drive (แรงขับเคลื่อนความเป็นผู้นำ)",
    high: "4.2–5.0: อาสารับผิดชอบงานท้าทาย จูงใจและพัฒนาผู้อื่นได้ชัดเจน พร้อมรับบทบาทใหญ่ขึ้น",
    mid: "3.5–4.1: ดูแลงานในความรับผิดชอบและประสานงานกับเพื่อนร่วมงานได้ดี",
    low: "1.0–3.4: ปฏิบัติงานเฉพาะส่วนของตนได้ดี แต่ยังไม่แสดงบทบาทนำทีมหรือแก้ความขัดแย้ง",
  },
  strategic: {
    title: "Strategic Thinking (การคิดเชิงกลยุทธ์และภาพรวม)",
    high: "4.2–5.0: มองเห็นความเชื่อมโยงเชิงธุรกิจระยะยาว คาดการณ์ความเสี่ยงและเสนอทางออกเชิงระบบ",
    mid: "3.5–4.1: เข้าใจเป้าหมายหน่วยงานและวางแผนงานระยะสั้น-กลางได้สอดคล้องกับทีม",
    low: "1.0–3.4: มุ่งเน้นการแก้ปัญหาเฉพาะหน้ารายวัน ยังไม่เชื่อมโยงกับภาพรวมธุรกิจ",
  },
};

function getRubricHint(dim: "learning" | "leadership" | "strategic", score: number): string {
  const g = RUBRIC_GUIDES[dim];
  if (score >= 4.2) return g.high;
  if (score >= 3.5) return g.mid;
  return g.low;
}

function getPotentialSummary(avg: number) {
  if (avg >= 4.2) {
    return {
      avg: Number(avg.toFixed(2)),
      nineBoxPot: 3 as const,
      label: "ศักยภาพสูง (High)",
      variant: "success" as const,
    };
  }
  if (avg >= 3.5) {
    return {
      avg: Number(avg.toFixed(2)),
      nineBoxPot: 2 as const,
      label: "ปานกลาง (Moderate)",
      variant: "primary" as const,
    };
  }
  return {
    avg: Number(avg.toFixed(2)),
    nineBoxPot: 1 as const,
    label: "กำลังพัฒนา (Developing)",
    variant: "warning" as const,
  };
}

function formatCurrentThaiDate(): string {
  const now = new Date();
  const months = [
    "ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.",
    "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค.",
  ];
  return `${now.getDate()} ${months[now.getMonth()]} ${now.getFullYear() + 543}`;
}

export function PotentialAssessmentPanel({
  items,
  onChange,
  onNotify,
}: PotentialAssessmentPanelProps) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | PotentialStatus>("all");
  const [page, setPage] = useState(1);

  // Assess Modal state
  const [selected, setSelected] = useState<PotentialAssessmentItem | null>(null);
  const [learning, setLearning] = useState<number>(4.5);
  const [leadership, setLeadership] = useState<number>(4.2);
  const [strategic, setStrategic] = useState<number>(4.0);
  const [formAssessor, setFormAssessor] = useState("");
  const [formCeiling, setFormCeiling] = useState(CEILING_OPTIONS[1].value);
  const [formEvidence, setFormEvidence] = useState("");
  const [formNotes, setFormNotes] = useState("");

  // Create New Evaluation Modal state
  const [createOpen, setCreateOpen] = useState(false);
  const [newEmpCode, setNewEmpCode] = useState(HRM_EMPLOYEES_REF[0].employeeCode);
  const [newAssessorName, setNewAssessorName] = useState(HRM_EMPLOYEES_REF[0].managerName || "หัวหน้าสายงาน");
  const [newCycle, setNewCycle] = useState("ประเมินศักยภาพประจำปี 2569");
  const [newPurpose, setNewPurpose] = useState("คัดเลือกเข้าทะเบียน Talent Pool");

  const selectedCreateEmp = useMemo(
    () => HRM_EMPLOYEES_REF.find((e) => e.employeeCode === newEmpCode) ?? null,
    [newEmpCode]
  );

  // View & Delete Modals
  const [viewTarget, setViewTarget] = useState<PotentialAssessmentItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<PotentialAssessmentItem | null>(null);

  const availableEmployees = useMemo(() => {
    const existingCodes = new Set(items.map((i) => i.employeeCode));
    const unassessed = HRM_EMPLOYEES_REF.filter((e) => !existingCodes.has(e.employeeCode));
    return unassessed.length > 0 ? unassessed : HRM_EMPLOYEES_REF;
  }, [items]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (statusFilter !== "all" && item.status !== statusFilter) return false;
      if (!q) return true;
      return (
        item.code.toLowerCase().includes(q) ||
        item.employeeName.toLowerCase().includes(q) ||
        item.employeeCode.toLowerCase().includes(q) ||
        item.department.toLowerCase().includes(q) ||
        item.position.toLowerCase().includes(q)
      );
    });
  }, [items, search, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paged = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const openAssess = (item: PotentialAssessmentItem) => {
    setSelected(item);
    setLearning(item.learningAgility);
    setLeadership(item.leadershipDrive);
    setStrategic(item.strategicThinking);
    setFormAssessor(item.assessorName);
    setFormCeiling(item.careerCeiling ?? CEILING_OPTIONS[1].value);
    setFormEvidence(item.evidence ?? "");
    setFormNotes(item.assessorNotes ?? "");
  };

  const liveAvg = (learning + leadership + strategic) / 3;
  const liveSummary = getPotentialSummary(liveAvg);

  const handleSave = () => {
    if (!selected || !formEvidence.trim()) return;
    const clamp = (v: number) => Math.min(5, Math.max(1, Number(v.toFixed(1))));
    const today = formatCurrentThaiDate();

    onChange(
      items.map((row) =>
        row.id === selected.id
          ? {
              ...row,
              learningAgility: clamp(learning),
              leadershipDrive: clamp(leadership),
              strategicThinking: clamp(strategic),
              assessorName: formAssessor.trim() || row.assessorName,
              careerCeiling: formCeiling,
              evidence: formEvidence.trim(),
              assessorNotes: formNotes.trim() || undefined,
              assessedDate: today,
              status: "assessed",
            }
          : row
      )
    );
    onNotify(
      `บันทึกผลประเมินศักยภาพของ ${selected.employeeName} (เฉลี่ย ${liveSummary.avg} • 9-Box Potential ${liveSummary.nineBoxPot}/3) แล้ว`
    );
    setSelected(null);
  };

  const handleCreateEvaluation = (evaluateNow: boolean) => {
    const emp = HRM_EMPLOYEES_REF.find((e) => e.employeeCode === newEmpCode);
    if (!emp) return;
    const nextNum = String(items.length + 1).padStart(2, "0");
    const created: PotentialAssessmentItem = {
      id: `PA-${Date.now()}`,
      code: `POT-69-${nextNum}`,
      employeeCode: emp.employeeCode,
      employeeName: emp.name,
      position: emp.position,
      department: emp.department,
      learningAgility: 3.5,
      leadershipDrive: 3.5,
      strategicThinking: 3.5,
      assessorName: newAssessorName.trim() || emp.managerName || "หัวหน้าสายงาน",
      assessedDate: `รอประเมิน (${newCycle})`,
      assessorNotes: `วัตถุประสงค์: ${newPurpose}`,
      status: "pending",
    };
    onChange([created, ...items]);
    onNotify(`เปิดรายการประเมินศักยภาพสำหรับ ${emp.name} (${newCycle}) แล้ว`);
    setCreateOpen(false);
    if (evaluateNow) {
      openAssess(created);
    }
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    onChange(items.filter((row) => row.id !== deleteTarget.id));
    onNotify(`ลบรายการประเมินศักยภาพของ ${deleteTarget.employeeName} เรียบร้อยแล้ว`);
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
            placeholder="ค้นหาชื่อพนักงาน, รหัส, ตำแหน่ง หรือแผนก..."
            className="w-full sm:w-72"
          />
          <Select
            aria-label="กรองตามสถานะการประเมิน"
            value={statusFilter}
            onChange={(v) => {
              setStatusFilter(v as "all" | PotentialStatus);
              setPage(1);
            }}
            options={[
              { value: "all", label: "สถานะ: ทั้งหมด" },
              { value: "assessed", label: "ประเมินแล้ว" },
              { value: "pending", label: "รอประเมิน" },
            ]}
            className="w-40"
          />
        </div>
        <Button
          variant="primary"
          leftIcon={<Plus className="h-4 w-4" />}
          onClick={() => {
            const firstEmp = availableEmployees[0];
            setNewEmpCode(firstEmp.employeeCode);
            setNewAssessorName(firstEmp.managerName || "หัวหน้าสายงาน");
            setNewCycle("ประเมินศักยภาพประจำปี 2569");
            setNewPurpose("คัดเลือกเข้าทะเบียน Talent Pool");
            setCreateOpen(true);
          }}
        >
          เปิดประเมินพนักงาน
        </Button>
      </div>

      {/* Rubric Scale Legend */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#EEF2F6] bg-[#F8FAFC] px-3.5 py-2.5 text-xs text-[#64748B]">
        <span>
          เกณฑ์ 3 มิติ (เต็ม 5.0): <strong className="text-[#1E293B]">Learning Agility</strong> •{" "}
          <strong className="text-[#1E293B]">Leadership Drive</strong> •{" "}
          <strong className="text-[#1E293B]">Strategic Thinking</strong>
        </span>
        <span>
          เทียบ 9-Box Potential: ≥ 4.2 = ระดับ 3 (High) | 3.5–4.1 = ระดับ 2 (Mod) | &lt; 3.5 = ระดับ 1
        </span>
      </div>

      {/* Table */}
      {paged.length === 0 ? (
        <EmptyState
          icon={<FolderOpen className="h-6 w-6" />}
          title="ไม่พบรายการประเมินศักยภาพ"
          description="ลองปรับคำค้นหาหรือเปิดรายการประเมินพนักงานใหม่"
        />
      ) : (
        <TableContainer>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[23%]">พนักงาน / ตำแหน่ง</TableHead>
                <TableHead className="w-[10%] text-center">Learning</TableHead>
                <TableHead className="w-[10%] text-center">Leadership</TableHead>
                <TableHead className="w-[10%] text-center">Strategic</TableHead>
                <TableHead className="w-[18%] text-center">สรุปศักยภาพ (9-Box)</TableHead>
                <TableHead className="w-[14%] text-center">สถานะ</TableHead>
                <TableHead className="w-[15%] text-center">จัดการ</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paged.map((item) => {
                const avg = (item.learningAgility + item.leadershipDrive + item.strategicThinking) / 3;
                const summary = getPotentialSummary(avg);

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
                    <TableCell className="text-center font-semibold text-[#1E293B]">
                      {item.learningAgility.toFixed(1)}
                    </TableCell>
                    <TableCell className="text-center font-semibold text-[#1E293B]">
                      {item.leadershipDrive.toFixed(1)}
                    </TableCell>
                    <TableCell className="text-center font-semibold text-[#1E293B]">
                      {item.strategicThinking.toFixed(1)}
                    </TableCell>
                    <TableCell className="text-center">
                      <Tooltip
                        content={`คะแนนเฉลี่ย ${summary.avg}/5.0 → 9-Box Potential ระดับ ${summary.nineBoxPot}/3`}
                      >
                        <Badge variant={summary.variant}>
                          {summary.avg} • ระดับ {summary.nineBoxPot}/3
                        </Badge>
                      </Tooltip>
                      {item.careerCeiling && (
                        <div className="mt-1 text-[10.5px] text-[#64748B] line-clamp-1">
                          {item.careerCeiling}
                        </div>
                      )}
                    </TableCell>
                    <TableCell className="text-center">
                      <Tooltip
                        content={
                          item.status === "assessed"
                            ? `ประเมินโดย ${item.assessorName} เมื่อ ${item.assessedDate}`
                            : `รอ ${item.assessorName} บันทึกคะแนน`
                        }
                      >
                        <Badge variant={item.status === "assessed" ? "success" : "warning"} dot>
                          {item.status === "assessed" ? "ประเมินแล้ว" : "รอประเมิน"}
                        </Badge>
                      </Tooltip>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center justify-center gap-1">
                        <Tooltip content="ดูรายละเอียดผลประเมินและหลักฐาน">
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
                              ? "บันทึกคะแนนประเมินศักยภาพ"
                              : "ปรับปรุงคะแนนและหลักฐาน"
                          }
                        >
                          <Button
                            size="sm"
                            variant={item.status === "pending" ? "primary" : "outline"}
                            leftIcon={
                              item.status === "pending" ? (
                                <ClipboardCheck className="h-3.5 w-3.5" />
                              ) : (
                                <Pencil className="h-3.5 w-3.5" />
                              )
                            }
                            onClick={() => openAssess(item)}
                            className="h-8 px-2.5 text-xs"
                          >
                            {item.status === "pending" ? "ประเมิน" : "ปรับคะแนน"}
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
      {/* Rubric-Guided Potential Assessment Modal                         */}
      {/* ---------------------------------------------------------------- */}
      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title="ประเมินศักยภาพรายบุคคล (Potential Assessment)"
        description={
          selected
            ? `${selected.employeeName} (${selected.position}) — ${selected.department}`
            : undefined
        }
        size="lg"
        footer={
          <div className="flex w-full items-center justify-between">
            <div className="flex items-center gap-2 text-xs">
              <span className="text-[#64748B]">สรุปผลประเมิน:</span>
              <Badge variant={liveSummary.variant}>
                เฉลี่ย {liveSummary.avg} / 5.0 (9-Box Potential {liveSummary.nineBoxPot}/3)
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
            {/* 3 Dimensions with Sliders & Live Behavioral Rubric */}
            <div className="space-y-3">
              {[
                {
                  key: "learning" as const,
                  value: learning,
                  setter: setLearning,
                },
                {
                  key: "leadership" as const,
                  value: leadership,
                  setter: setLeadership,
                },
                {
                  key: "strategic" as const,
                  value: strategic,
                  setter: setStrategic,
                },
              ].map((dim) => (
                <div
                  key={dim.key}
                  className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <label className="font-semibold text-[#1E293B]">
                      {RUBRIC_GUIDES[dim.key].title} <span className="text-[#DC2626]">*</span>
                    </label>
                    <span className="rounded-md bg-white border border-[#E2E8F0] px-2 py-0.5 font-mono font-bold text-[#2563EB]">
                      {dim.value.toFixed(1)} / 5.0
                    </span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={5}
                    step={0.1}
                    value={dim.value}
                    onChange={(e) => dim.setter(Number(e.target.value))}
                    className="w-full accent-[#2563EB]"
                  />
                  <div className="text-[11px] text-[#475569] leading-relaxed">
                    {getRubricHint(dim.key, dim.value)}
                  </div>
                </div>
              ))}
            </div>

            {/* Assessor & Career Ceiling */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Select
                label="ระดับเพดานความก้าวหน้าที่คาดการณ์ (Career Ceiling)"
                value={formCeiling}
                onChange={setFormCeiling}
                options={CEILING_OPTIONS}
              />
              <Input
                label="ผู้ประเมินศักยภาพ (Assessor)"
                required
                value={formAssessor}
                onChange={(e) => setFormAssessor(e.target.value)}
              />
            </div>

            {/* Behavioral Evidence */}
            <div className="space-y-1.5">
              <label className="block font-semibold text-[#334155]">
                หลักฐานพฤติกรรมและตัวอย่างสถานการณ์จริง (Evidence & Key Observations){" "}
                <span className="text-[#DC2626]">*</span>
              </label>
              <textarea
                rows={3}
                value={formEvidence}
                onChange={(e) => setFormEvidence(e.target.value)}
                placeholder="ยกตัวอย่างสถานการณ์จริงที่สะท้อนความสามารถในการเรียนรู้ ความเป็นผู้นำ หรือการคิดเชิงกลยุทธ์..."
                className="w-full rounded-xl border border-[#E2E8F0] p-3 text-xs text-[#1E293B] focus:border-[#2563EB] focus:outline-hidden"
              />
            </div>

            {/* Assessor Notes */}
            <div className="space-y-1.5">
              <label className="block font-semibold text-[#334155]">
                ข้อเสนอแนะเพื่อต่อยอดศักยภาพ (Development Recommendation)
              </label>
              <textarea
                rows={2}
                value={formNotes}
                onChange={(e) => setFormNotes(e.target.value)}
                placeholder="ระบุจุดที่ควรเสริมผ่านโครงการท้าทาย (Stretch Assignment) หรือ Mentoring..."
                className="w-full rounded-xl border border-[#E2E8F0] p-3 text-xs text-[#1E293B] focus:border-[#2563EB] focus:outline-hidden"
              />
            </div>

            <div className="flex items-center gap-2 rounded-xl border border-[#E0E7FF] bg-[#EEF2FF]/60 px-3 py-2 text-[11px] text-[#3730A3]">
              <Sparkles className="h-3.5 w-3.5 shrink-0" />
              <span>
                เมื่อบันทึกแล้ว ระบบจะอัปเดตคะแนน Potential (1–3) บนหน้า 9-Box Grid ของพนักงานใน Talent Pool ให้อัตโนมัติ
              </span>
            </div>
          </div>
        )}
      </Modal>

      {/* ---------------------------------------------------------------- */}
      {/* Open New Potential Assessment Modal                              */}
      {/* ---------------------------------------------------------------- */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="เปิดรายการประเมินศักยภาพพนักงาน"
        description="ตรวจสอบข้อมูลพนักงานจาก HRM กำหนดรอบการประเมิน และผู้ประเมิน"
        size="lg"
        footer={
          <div className="flex w-full items-center justify-between">
            <Button variant="outline" onClick={() => setCreateOpen(false)}>
              ยกเลิก
            </Button>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                onClick={() => handleCreateEvaluation(false)}
                disabled={!newEmpCode}
              >
                สร้างรายการรอประเมิน
              </Button>
              <Button
                variant="primary"
                leftIcon={<CheckCircle2 className="h-4 w-4" />}
                onClick={() => handleCreateEvaluation(true)}
                disabled={!newEmpCode}
              >
                สร้างและประเมินทันที
              </Button>
            </div>
          </div>
        }
      >
        <div className="space-y-4 text-xs">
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
                setNewAssessorName(emp.managerName || "หัวหน้าสายงาน");
              }
            }}
            options={availableEmployees.map((e) => ({
              value: e.employeeCode,
              label: `${e.employeeCode} — ${e.name} (${e.position})`,
            }))}
          />

          {/* HRM Employee Context Preview */}
          {selectedCreateEmp && (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 rounded-xl border border-[#EEF2F6] bg-[#F8FAFC] p-3.5">
              <div>
                <span className="text-[#64748B]">ตำแหน่งปัจจุบัน</span>
                <div className="mt-0.5 font-semibold text-[#1E293B]">
                  {selectedCreateEmp.position}
                </div>
              </div>
              <div>
                <span className="text-[#64748B]">Job Grade</span>
                <div className="mt-0.5 font-mono font-semibold text-[#2563EB]">
                  {selectedCreateEmp.jobGrade}
                </div>
              </div>
              <div>
                <span className="text-[#64748B]">แผนกสังกัด</span>
                <div className="mt-0.5 font-medium text-[#1E293B]">
                  {selectedCreateEmp.department}
                </div>
              </div>
              <div>
                <span className="text-[#64748B]">วันเริ่มงาน</span>
                <div className="mt-0.5 font-medium text-[#1E293B]">
                  {selectedCreateEmp.startDate}
                </div>
              </div>
            </div>
          )}

          {/* Cycle, Purpose & Assessor */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Select
              label="รอบการประเมิน (Assessment Cycle)"
              required
              value={newCycle}
              onChange={setNewCycle}
              options={[
                { value: "ประเมินศักยภาพประจำปี 2569", label: "ประเมินศักยภาพประจำปี 2569" },
                { value: "รอบคัดเลือก Talent Q4/2569", label: "รอบคัดเลือก Talent Q4/2569" },
                { value: "รอบทบทวนผู้สืบทอดตำแหน่ง (Succession)", label: "รอบทบทวนผู้สืบทอดตำแหน่ง (Succession)" },
              ]}
            />
            <Select
              label="วัตถุประสงค์การประเมิน (Purpose)"
              value={newPurpose}
              onChange={setNewPurpose}
              options={[
                { value: "คัดเลือกเข้าทะเบียน Talent Pool", label: "คัดเลือกเข้าทะเบียน Talent Pool" },
                { value: "ทบทวนความพร้อมเลื่อนระดับ (Promotion)", label: "ทบทวนความพร้อมเลื่อนระดับ (Promotion)" },
                { value: "วางแผนสืบทอดตำแหน่งสำคัญ (Succession)", label: "วางแผนสืบทอดตำแหน่งสำคัญ (Succession)" },
              ]}
            />
          </div>

          <Input
            label="ผู้ประเมินศักยภาพ (Assessor)"
            required
            value={newAssessorName}
            onChange={(e) => setNewAssessorName(e.target.value)}
            placeholder="ระบุชื่อหัวหน้าสายงาน หรือผู้ประเมิน"
            helperText="ดึงชื่อหัวหน้าตามสายบังคับบัญชาใน HRM ให้อัตโนมัติ (สามารถมอบหมายผู้อื่นแทนได้)"
          />
        </div>
      </Modal>

      {/* ---------------------------------------------------------------- */}
      {/* View Detail Modal                                                */}
      {/* ---------------------------------------------------------------- */}
      <Modal
        open={Boolean(viewTarget)}
        onClose={() => setViewTarget(null)}
        title={viewTarget ? `ผลประเมินศักยภาพ — ${viewTarget.code}` : "ผลประเมินศักยภาพ"}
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
                leftIcon={<Pencil className="h-3.5 w-3.5" />}
                onClick={() => {
                  const target = viewTarget;
                  setViewTarget(null);
                  openAssess(target);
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
            {(() => {
              const avg =
                (viewTarget.learningAgility +
                  viewTarget.leadershipDrive +
                  viewTarget.strategicThinking) /
                3;
              const sum = getPotentialSummary(avg);
              return (
                <div className="grid grid-cols-4 gap-2 rounded-xl border border-[#EEF2F6] bg-[#F8FAFC] p-3.5 text-center">
                  <div>
                    <div className="text-[#64748B]">Learning</div>
                    <div className="mt-0.5 font-bold text-sm text-[#1E293B]">
                      {viewTarget.learningAgility.toFixed(1)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[#64748B]">Leadership</div>
                    <div className="mt-0.5 font-bold text-sm text-[#1E293B]">
                      {viewTarget.leadershipDrive.toFixed(1)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[#64748B]">Strategic</div>
                    <div className="mt-0.5 font-bold text-sm text-[#1E293B]">
                      {viewTarget.strategicThinking.toFixed(1)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[#64748B]">เฉลี่ย (9-Box)</div>
                    <div className="mt-0.5 font-bold text-sm text-[#2563EB]">
                      {sum.avg} ({sum.nineBoxPot}/3)
                    </div>
                  </div>
                </div>
              );
            })()}

            <div className="rounded-xl border border-[#E2E8F0] p-4 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <span className="text-[#64748B] block">เพดานความก้าวหน้า:</span>
                  <div className="mt-0.5 font-semibold text-[#1E293B]">
                    {viewTarget.careerCeiling || "ไม่ได้ระบุ"}
                  </div>
                </div>
                <div>
                  <span className="text-[#64748B] block">ผู้ประเมินและวันที่:</span>
                  <div className="mt-0.5 font-medium text-[#1E293B]">
                    {viewTarget.assessorName} • {viewTarget.assessedDate}
                  </div>
                </div>
              </div>

              <div className="pt-2 border-t border-[#EEF2F6]">
                <span className="text-[#64748B] block">หลักฐานพฤติกรรมที่สังเกตเห็น:</span>
                <p className="mt-1 rounded-lg bg-[#F8FAFC] p-2.5 text-[#334155] leading-relaxed">
                  {viewTarget.evidence || "ยังไม่มีการบันทึกหลักฐานประกอบ"}
                </p>
              </div>

              <div>
                <span className="text-[#64748B] block">ข้อเสนอแนะเพื่อต่อยอดศักยภาพ:</span>
                <p className="mt-1 rounded-lg bg-[#F8FAFC] p-2.5 text-[#334155] leading-relaxed">
                  {viewTarget.assessorNotes || "ไม่มีข้อคิดเห็นเพิ่มเติม"}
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
        title="ยืนยันการลบรายการประเมินศักยภาพ"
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
              คุณต้องการลบผลประเมินศักยภาพของ <strong>{deleteTarget.employeeName}</strong> (
              {deleteTarget.code}) ใช่หรือไม่?
            </p>
          </div>
        )}
      </Modal>
    </div>
  );
}
