"use client";

import { useState } from "react";
import {
  Calendar,
  Check,
  CheckCircle2,
  ClipboardCheck,
  MessageSquare,
  Pencil,
  Sparkles,
  Star,
  ThumbsUp,
  UserCheck,
} from "lucide-react";
import {
  Badge,
  Button,
  Input,
  Modal,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableHeader,
  TableRow,
  Tooltip,
} from "@/components/ui";
import type { MssTeamMember } from "@/data/mock/mssData";

export function MssTeamOverviewPanel({ team }: { team: MssTeamMember[] }) {
  return (
    <TableContainer>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-[26%]">รหัส / สมาชิกในทีม</TableHead>
            <TableHead className="w-[18%]">ความคืบหน้า KPI</TableHead>
            <TableHead className="w-[14%] text-center">ความพร้อมทักษะ</TableHead>
            <TableHead className="w-[14%] text-center">แผน IDP</TableHead>
            <TableHead className="w-[14%] text-center">ชั่วโมงอบรม</TableHead>
            <TableHead className="w-[14%] text-center">สถานะ Talent</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {team.map((m) => (
            <TableRow key={m.id}>
              <TableCell>
                <span className="inline-block rounded-md bg-[#F3F0FF] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#7C6CF6]">
                  {m.employeeCode}
                </span>
                <div className="mt-1 font-semibold text-[#1E293B]">{m.name}</div>
                <div className="text-xs text-[#64748B]">
                  {m.position} • {m.jobGrade}
                </div>
              </TableCell>
              <TableCell>
                <Tooltip className="block w-full" content={`ความคืบหน้า KPI รวม ${m.kpiProgress}%`}>
                  <div className="space-y-1.5">
                    <div className="text-right text-xs font-semibold text-[#1E293B]">
                      {m.kpiProgress}%
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-[#EEF2F6]">
                      <div
                        className={`h-full rounded-full ${
                          m.kpiProgress >= 85 ? "bg-emerald-500" : "bg-[#2563EB]"
                        }`}
                        style={{ width: `${m.kpiProgress}%` }}
                      />
                    </div>
                  </div>
                </Tooltip>
              </TableCell>
              <TableCell className="text-center">
                <Tooltip content={`ผ่านเกณฑ์สมรรถนะประจำตำแหน่งแล้ว ${m.skillReadiness}%`}>
                  <Badge variant={m.skillReadiness >= 85 ? "success" : "primary"}>
                    {m.skillReadiness}%
                  </Badge>
                </Tooltip>
              </TableCell>
              <TableCell className="text-center">
                <Tooltip content={`ความคืบหน้าแผนพัฒนา IDP ${m.idpProgress}%`}>
                  <Badge variant={m.idpProgress === 100 ? "success" : "neutral"}>
                    {m.idpProgress}%
                  </Badge>
                </Tooltip>
              </TableCell>
              <TableCell className="text-center">
                <Tooltip content={`สะสมชั่วโมงอบรม ${m.trainingHours} จากเกณฑ์ 30 ชม./ปี`}>
                  <span className="cursor-help text-xs font-semibold text-[#334155]">
                    {m.trainingHours} / 30 ชม.
                  </span>
                </Tooltip>
              </TableCell>
              <TableCell className="text-center">
                <Tooltip
                  content={
                    m.talentNominated
                      ? "ได้รับการเสนอชื่อเข้ากลุ่ม Talent Pool แล้ว"
                      : "ยังไม่ได้เสนอชื่อเข้า Talent Pool"
                  }
                >
                  <Badge variant={m.talentNominated ? "primary" : "neutral"} dot>
                    {m.talentNominated ? "ใน Talent Pool" : "ทั่วไป"}
                  </Badge>
                </Tooltip>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}

const MANAGER_RUBRIC_LEVELS = [
  {
    level: 1,
    score: 1.5,
    name: "ต้องปรับปรุง (Needs Improvement)",
    scoreRange: "1.0 – 2.4",
    desc: "ผลงานต่ำกว่าเป้าหมายมาก ต้องจัดทำแผน PIP และติดตามอย่างใกล้ชิด",
    badgeVariant: "danger" as const,
    activeColor: "border-rose-500 bg-rose-50 text-rose-900 ring-2 ring-rose-400",
    color: "border-slate-200 bg-white hover:border-rose-300 text-slate-700",
  },
  {
    level: 2,
    score: 2.8,
    name: "ใกล้เคียงเป้าหมาย (Approaching Target)",
    scoreRange: "2.5 – 3.4",
    desc: "ผลงานได้เกือบตามเป้า ยังมีบางทักษะหรือผลลัพธ์ที่ต้องโค้ชชิ่งเพิ่มเติม",
    badgeVariant: "warning" as const,
    activeColor: "border-amber-500 bg-amber-50 text-amber-900 ring-2 ring-amber-400",
    color: "border-slate-200 bg-white hover:border-amber-300 text-slate-700",
  },
  {
    level: 3,
    score: 3.8,
    name: "ได้ตามมาตรฐาน (Meets Expectations)",
    scoreRange: "3.5 – 4.2",
    desc: "ผลงานได้ตามเกณฑ์มาตรฐานที่ตกลงไว้ ตรงเวลา มีความรับผิดชอบดี",
    badgeVariant: "neutral" as const,
    activeColor: "border-blue-500 bg-blue-50 text-blue-900 ring-2 ring-blue-400",
    color: "border-slate-200 bg-white hover:border-blue-300 text-slate-700",
  },
  {
    level: 4,
    score: 4.5,
    name: "เกินเป้าหมาย (Exceeds Expectations)",
    scoreRange: "4.3 – 4.8",
    desc: "ผลงานเกินเป้าหมาย คุณภาพสูง แก้ปัญหาซับซ้อนและช่วยเหลือทีมได้ดีมาก",
    badgeVariant: "primary" as const,
    activeColor: "border-emerald-500 bg-emerald-50 text-emerald-900 ring-2 ring-emerald-400",
    color: "border-slate-200 bg-white hover:border-emerald-300 text-slate-700",
  },
  {
    level: 5,
    score: 5.0,
    name: "โดดเด่นยอดเยี่ยม (Role Model)",
    scoreRange: "4.9 – 5.0",
    desc: "ผลงานเป็นเลิศ โดดเด่นในระดับองค์กร เป็นต้นแบบภาวะผู้นำและนวัตกรรม",
    badgeVariant: "success" as const,
    activeColor: "border-purple-500 bg-purple-50 text-purple-900 ring-2 ring-purple-400",
    color: "border-slate-200 bg-white hover:border-purple-300 text-slate-700",
  },
];

function getManagerRubric(score: number | null) {
  if (score === null) return null;
  if (score >= 4.9) return MANAGER_RUBRIC_LEVELS[4];
  if (score >= 4.3) return MANAGER_RUBRIC_LEVELS[3];
  if (score >= 3.5) return MANAGER_RUBRIC_LEVELS[2];
  if (score >= 2.5) return MANAGER_RUBRIC_LEVELS[1];
  return MANAGER_RUBRIC_LEVELS[0];
}

export function MssTeamPerformancePanel({
  team,
  onChange,
  onNotify,
}: {
  team: MssTeamMember[];
  onChange: (team: MssTeamMember[]) => void;
  onNotify: (msg: string) => void;
}) {
  const [selected, setSelected] = useState<MssTeamMember | null>(null);
  const [score, setScore] = useState("4.5");
  const [selectedRubricLevel, setSelectedRubricLevel] = useState<number>(4);
  const [feedback, setFeedback] = useState("");
  const [strengths, setStrengths] = useState("");
  const [developmentAreas, setDevelopmentAreas] = useState("");
  const [oneOnOneDone, setOneOnOneDone] = useState(true);

  const openRate = (m: MssTeamMember) => {
    setSelected(m);
    const initScore = m.managerScore ?? m.selfScore ?? 4.0;
    setScore(String(initScore));
    const matched = getManagerRubric(initScore);
    setSelectedRubricLevel(matched ? matched.level : 4);
    setFeedback(m.managerFeedback ?? "");
    setStrengths(m.strengths ?? "");
    setDevelopmentAreas(m.developmentAreas ?? "");
    setOneOnOneDone(m.oneOnOneCompleted ?? true);
  };

  const handleSelectRubric = (level: number, defaultScore: number) => {
    setSelectedRubricLevel(level);
    setScore(String(defaultScore));
  };

  const handleSave = () => {
    if (!selected) return;
    const val = Math.min(5, Math.max(1, Number(score) || 4));
    onChange(
      team.map((m) =>
        m.id === selected.id
          ? {
              ...m,
              managerScore: val,
              managerFeedback: feedback.trim() || undefined,
              strengths: strengths.trim() || undefined,
              developmentAreas: developmentAreas.trim() || undefined,
              oneOnOneCompleted: oneOnOneDone,
              oneOnOneDate: oneOnOneDone ? "เพิ่งดำเนินการ" : undefined,
            }
          : m
      )
    );
    onNotify(`บันทึกผลการประเมินและข้อเสนอแนะให้ ${selected.name} (${val.toFixed(1)}/5.0) เรียบร้อยแล้ว`);
    setSelected(null);
  };

  return (
    <div className="space-y-4">
      {/* Review Workflow Tips */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-indigo-200/80 bg-indigo-50/50 px-4 py-3 text-xs text-indigo-900">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-indigo-600 shrink-0" />
          <span>
            แนวทางประเมิน: ตรวจสอบผลงานจริงที่ลูกทีมส่งเข้ามา เทียบกับเกณฑ์เป้าหมาย และบันทึกข้อเสนอแนะจากการพูดคุย 1-on-1
          </span>
        </div>
        <div className="text-slate-600 font-medium">
          ประเมินแล้ว {team.filter((m) => m.managerScore !== null).length} / {team.length} คน
        </div>
      </div>

      <TableContainer>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[24%]">รหัส / พนักงานในทีม</TableHead>
              <TableHead className="w-[14%]">ความคืบหน้า KPI</TableHead>
              <TableHead className="w-[14%] text-center">ประเมินตนเอง</TableHead>
              <TableHead className="w-[18%]">คะแนนหัวหน้างาน</TableHead>
              <TableHead className="w-[16%] text-center">การคุย 1-on-1</TableHead>
              <TableHead className="w-[14%] text-center">จัดการ</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {team.map((m) => {
              const managerRubric = getManagerRubric(m.managerScore);
              return (
                <TableRow key={m.id}>
                  <TableCell>
                    <span className="inline-block rounded-md bg-[#F3F0FF] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#7C6CF6]">
                      {m.employeeCode}
                    </span>
                    <div className="mt-1 font-semibold text-[#1E293B]">{m.name}</div>
                    <div className="text-xs text-[#64748B]">{m.position} • {m.jobGrade}</div>
                  </TableCell>
                  <TableCell>
                    <Tooltip className="block w-full" content={`KPI บรรลุแล้ว ${m.kpiProgress}%`}>
                      <div className="space-y-1.5">
                        <div className="text-right text-xs font-semibold text-[#1E293B]">
                          {m.kpiProgress}%
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-[#EEF2F6]">
                          <div
                            className="h-full rounded-full bg-[#2563EB]"
                            style={{ width: `${m.kpiProgress}%` }}
                          />
                        </div>
                      </div>
                    </Tooltip>
                  </TableCell>
                  <TableCell className="text-center font-semibold text-[#475569]">
                    <div className="flex items-center justify-center gap-1">
                      <Star className="h-3 w-3 fill-amber-400 text-amber-500" />
                      <span>{m.selfScore.toFixed(1)} / 5.0</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    {m.managerScore !== null && managerRubric ? (
                      <Tooltip
                        title="ข้อคิดเห็นของหัวหน้างาน"
                        content={m.managerFeedback || "ประเมินผลงานเรียบร้อยแล้ว"}
                      >
                        <div className="cursor-help space-y-1">
                          <div className="flex items-center gap-1.5 font-bold text-slate-900">
                            <Star className="h-3.5 w-3.5 fill-blue-500 text-blue-600" />
                            <span>{m.managerScore.toFixed(1)} / 5.0</span>
                          </div>
                          <Badge variant={managerRubric.badgeVariant}>
                            {managerRubric.name.split(" ")[0]}
                          </Badge>
                        </div>
                      </Tooltip>
                    ) : (
                      <span className="inline-block rounded-lg bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-700">
                        รอการประเมิน
                      </span>
                    )}
                  </TableCell>
                  <TableCell className="text-center">
                    <Tooltip
                      content={
                        m.oneOnOneCompleted
                          ? `จัดประชุมสะท้อนผลงาน 1-on-1 แล้ว ${m.oneOnOneDate ? `(${m.oneOnOneDate})` : ""}`
                          : "ยังไม่ได้ดำเนินการสะท้อนผลงานแบบ 1-on-1"
                      }
                    >
                      <Badge variant={m.oneOnOneCompleted ? "success" : "neutral"} dot>
                        {m.oneOnOneCompleted ? "1-on-1 แล้ว" : "รอนัดหมาย"}
                      </Badge>
                    </Tooltip>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center justify-center">
                      <Button
                        size="sm"
                        variant={m.managerScore === null ? "primary" : "outline"}
                        leftIcon={
                          m.managerScore === null ? (
                            <ClipboardCheck className="h-3.5 w-3.5" />
                          ) : (
                            <Pencil className="h-3.5 w-3.5" />
                          )
                        }
                        onClick={() => openRate(m)}
                        className="w-[110px] justify-center"
                      >
                        {m.managerScore === null ? "ประเมิน" : "ปรับคะแนน"}
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Enterprise Manager Review & 1-on-1 Modal */}
      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title="ประเมินผลงานและบันทึกการพูดคุย 1-on-1"
        description={selected ? `${selected.name} (${selected.position} • ${selected.jobGrade})` : undefined}
        size="lg"
        footer={
          <>
            <Button variant="outline" onClick={() => setSelected(null)}>
              ยกเลิก
            </Button>
            <Button
              variant="primary"
              leftIcon={<CheckCircle2 className="h-4 w-4" />}
              onClick={handleSave}
            >
              บันทึกคะแนนและยืนยันผล 1-on-1
            </Button>
          </>
        }
      >
        {selected && (
          <div className="space-y-4">
            {/* Employee Self-Score & Status Header */}
            <div className="grid grid-cols-2 gap-3 rounded-xl border border-slate-200 bg-slate-50/80 p-3.5 text-xs text-slate-700">
              <div>
                ความคืบหน้า KPI ลูกทีม: <strong className="text-blue-600">{selected.kpiProgress}%</strong>
              </div>
              <div>
                ลูกทีมประเมินตนเอง: <strong className="text-purple-600">★ {selected.selfScore.toFixed(1)} / 5.0</strong>
              </div>
            </div>

            {/* Rubric Selection for Manager */}
            <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
              <div className="flex items-center justify-between">
                <div>
                  <label className="text-xs font-bold text-slate-900">
                    1. เกณฑ์การประเมินผลงานโดยหัวหน้างาน (Performance Rubric)
                  </label>
                  <p className="text-[11px] text-slate-500">
                    เลือกเกณฑ์ที่สอดคล้องกับผลสัมฤทธิ์ของงานและพฤติกรรมจริง
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-xs text-slate-500">คะแนน: </span>
                  <strong className="text-base text-blue-600">{Number(score).toFixed(1)}</strong>
                  <span className="text-xs text-slate-400"> / 5.0</span>
                </div>
              </div>

              <div className="space-y-2">
                {MANAGER_RUBRIC_LEVELS.map((rubric) => {
                  const isSelected = selectedRubricLevel === rubric.level;
                  return (
                    <div
                      key={rubric.level}
                      onClick={() => handleSelectRubric(rubric.level, rubric.score)}
                      className={`cursor-pointer rounded-xl border p-3 transition-all ${
                        isSelected ? rubric.activeColor : rubric.color
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-slate-900/10 text-[11px] font-bold">
                            {rubric.level}
                          </span>
                          <span className="text-xs font-bold">{rubric.name}</span>
                          <span className="text-[11px] opacity-75">({rubric.scoreRange})</span>
                        </div>
                        {isSelected && (
                          <div className="flex items-center gap-1 text-xs font-bold">
                            <Check className="h-4 w-4" />
                            <span>เลือกเกณฑ์นี้</span>
                          </div>
                        )}
                      </div>
                      <p className="mt-1 text-[11.5px] opacity-90 leading-relaxed">{rubric.desc}</p>
                    </div>
                  );
                })}
              </div>

              <div className="flex items-center justify-between border-t border-slate-100 pt-2 text-xs">
                <span className="text-slate-500">ปรับคะแนนละเอียด (1.0 – 5.0):</span>
                <div className="w-28">
                  <Input
                    type="number"
                    step="0.1"
                    min={1}
                    max={5}
                    value={score}
                    onChange={(e) => {
                      setScore(e.target.value);
                      const sc = Number(e.target.value);
                      const matched = getManagerRubric(sc);
                      if (matched) setSelectedRubricLevel(matched.level);
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Qualitative Feedback */}
            <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
              <label className="text-xs font-bold text-slate-900">
                2. ข้อคิดเห็นและข้อเสนอแนะในการพัฒนา (Manager Feedback)
              </label>
              <div>
                <span className="mb-1 block text-xs font-medium text-slate-600">
                  ข้อเสนอแนะต่อผลงาน (Feedback ที่พนักงานจะมองเห็น)
                </span>
                <textarea
                  rows={2}
                  className="w-full rounded-xl border border-slate-200 p-2.5 text-xs text-slate-800 placeholder-slate-400 focus:border-blue-500 focus:outline-hidden"
                  placeholder="เช่น ผลงานโดดเด่นมาก โดยเฉพาะงานพัฒนา Core API ปฏิบัติตามมาตรฐานได้ยอดเยี่ยม..."
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                />
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <span className="mb-1 block text-xs font-medium text-slate-600">
                    จุดเด่นสำคัญ (Key Strengths)
                  </span>
                  <Input
                    placeholder="เช่น Problem Solving, Code Quality..."
                    value={strengths}
                    onChange={(e) => setStrengths(e.target.value)}
                  />
                </div>
                <div>
                  <span className="mb-1 block text-xs font-medium text-slate-600">
                    จุดที่ควรพัฒนาต่อ (Areas for Development)
                  </span>
                  <Input
                    placeholder="เช่น People Leadership, Delegation..."
                    value={developmentAreas}
                    onChange={(e) => setDevelopmentAreas(e.target.value)}
                  />
                </div>
              </div>
            </div>

            {/* 1-on-1 Meeting Confirmation */}
            <div className="flex items-center gap-3 rounded-xl border border-blue-200 bg-blue-50/60 p-3.5">
              <input
                type="checkbox"
                id="oneOnOneCheck"
                checked={oneOnOneDone}
                onChange={(e) => setOneOnOneDone(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
              <label htmlFor="oneOnOneCheck" className="cursor-pointer text-xs text-blue-900">
                <strong>ยืนยันการประชุมสะท้อนผลงาน 1-on-1</strong> (ได้นัดหมายและพูดคุยทำความเข้าใจร่วมกับลูกทีมแล้ว)
              </label>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

export function MssTeamCompetencyPanel({
  team,
  onChange,
  onNotify,
}: {
  team: MssTeamMember[];
  onChange: (team: MssTeamMember[]) => void;
  onNotify: (msg: string) => void;
}) {
  const handleBoost = (m: MssTeamMember) => {
    const next = Math.min(100, m.skillReadiness + 5);
    onChange(team.map((row) => (row.id === m.id ? { ...row, skillReadiness: next } : row)));
    onNotify(`อัปเดตผลประเมินความพร้อมทักษะของ ${m.name} เป็น ${next}% แล้ว`);
  };

  return (
    <TableContainer>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-[28%]">รหัส / พนักงานในทีม</TableHead>
            <TableHead className="w-[26%]">ความพร้อมทักษะประจำตำแหน่ง</TableHead>
            <TableHead className="w-[22%] text-center">ระดับความพร้อม</TableHead>
            <TableHead className="w-[24%] text-center">จัดการ</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {team.map((m) => (
            <TableRow key={m.id}>
              <TableCell>
                <span className="inline-block rounded-md bg-[#F3F0FF] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#7C6CF6]">
                  {m.employeeCode}
                </span>
                <div className="mt-1 font-semibold text-[#1E293B]">{m.name}</div>
                <div className="text-xs text-[#64748B]">{m.position}</div>
              </TableCell>
              <TableCell>
                <Tooltip className="block w-full" content={`ความพร้อมสมรรถนะรวม ${m.skillReadiness}%`}>
                  <div className="space-y-1.5">
                    <div className="text-right text-xs font-semibold text-[#1E293B]">
                      {m.skillReadiness}%
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-[#EEF2F6]">
                      <div
                        className={`h-full rounded-full ${
                          m.skillReadiness >= 85 ? "bg-emerald-500" : "bg-[#2563EB]"
                        }`}
                        style={{ width: `${m.skillReadiness}%` }}
                      />
                    </div>
                  </div>
                </Tooltip>
              </TableCell>
              <TableCell className="text-center">
                <Tooltip
                  content={
                    m.skillReadiness >= 85
                      ? "ผ่านเกณฑ์สมรรถนะหลักครบถ้วน"
                      : "ยังมีทักษะบางรายการที่ต้องพัฒนาต่อ"
                  }
                >
                  <Badge variant={m.skillReadiness >= 85 ? "success" : "warning"} dot>
                    {m.skillReadiness >= 85 ? "ผ่านเกณฑ์" : "กำลังปิด Gap"}
                  </Badge>
                </Tooltip>
              </TableCell>
              <TableCell>
                <div className="flex items-center justify-center">
                  <Tooltip content="บันทึกผลการประเมินทักษะรอบใหม่ (+5% Demo)">
                    <Button
                      size="sm"
                      variant="outline"
                      leftIcon={<ClipboardCheck className="h-3.5 w-3.5" />}
                      onClick={() => handleBoost(m)}
                      className="w-[120px] justify-center"
                    >
                      อัปเดตทักษะ
                    </Button>
                  </Tooltip>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}

export function MssTeamIdpPanel({
  team,
  onChange,
  onNotify,
}: {
  team: MssTeamMember[];
  onChange: (team: MssTeamMember[]) => void;
  onNotify: (msg: string) => void;
}) {
  const handleApproveIdp = (m: MssTeamMember) => {
    onChange(
      team.map((row) => (row.id === m.id ? { ...row, idpStatus: "approved" } : row))
    );
    onNotify(`อนุมัติแผนพัฒนา IDP ของ ${m.name} เรียบร้อยแล้ว`);
  };

  return (
    <TableContainer>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-[28%]">รหัส / พนักงานในทีม</TableHead>
            <TableHead className="w-[26%]">ความคืบหน้าแผน IDP</TableHead>
            <TableHead className="w-[22%] text-center">สถานะแผน IDP</TableHead>
            <TableHead className="w-[24%] text-center">อนุมัติแผน</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {team.map((m) => (
            <TableRow key={m.id}>
              <TableCell>
                <span className="inline-block rounded-md bg-[#F3F0FF] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#7C6CF6]">
                  {m.employeeCode}
                </span>
                <div className="mt-1 font-semibold text-[#1E293B]">{m.name}</div>
                <div className="text-xs text-[#64748B]">{m.position}</div>
              </TableCell>
              <TableCell>
                <Tooltip className="block w-full" content={`ความคืบหน้าแผน IDP ${m.idpProgress}%`}>
                  <div className="space-y-1.5">
                    <div className="text-right text-xs font-semibold text-[#1E293B]">
                      {m.idpProgress}%
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-[#EEF2F6]">
                      <div
                        className={`h-full rounded-full ${
                          m.idpProgress === 100 ? "bg-emerald-500" : "bg-[#2563EB]"
                        }`}
                        style={{ width: `${m.idpProgress}%` }}
                      />
                    </div>
                  </div>
                </Tooltip>
              </TableCell>
              <TableCell className="text-center">
                <Tooltip
                  content={
                    m.idpStatus === "pending"
                      ? "พนักงานส่งแผน IDP แล้ว รอหัวหน้างานพิจารณาอนุมัติ"
                      : m.idpStatus === "completed"
                        ? "ดำเนินกิจกรรมตามแผน IDP ครบ 100% แล้ว"
                        : "อนุมัติแผนแล้ว อยู่ระหว่างติดตามความคืบหน้า"
                  }
                >
                  <Badge
                    variant={
                      m.idpStatus === "completed"
                        ? "success"
                        : m.idpStatus === "approved"
                          ? "primary"
                          : "warning"
                    }
                    dot
                  >
                    {m.idpStatus === "completed"
                      ? "สำเร็จตามแผน"
                      : m.idpStatus === "approved"
                        ? "อนุมัติแล้ว"
                        : "รออนุมัติแผน"}
                  </Badge>
                </Tooltip>
              </TableCell>
              <TableCell>
                <div className="flex items-center justify-center">
                  {m.idpStatus === "pending" ? (
                    <Tooltip content="อนุมัติแผนพัฒนา IDP ให้ลูกทีมเริ่มดำเนินการ">
                      <Button
                        size="sm"
                        variant="primary"
                        leftIcon={<ThumbsUp className="h-3.5 w-3.5" />}
                        onClick={() => handleApproveIdp(m)}
                        className="w-[104px] justify-center"
                      >
                        อนุมัติแผน
                      </Button>
                    </Tooltip>
                  ) : (
                    <span className="inline-flex w-[104px] items-center justify-center text-xs font-medium text-emerald-600">
                      อนุมัติแล้ว
                    </span>
                  )}
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
