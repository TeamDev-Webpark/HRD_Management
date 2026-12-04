"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  ArrowUpRight,
  Award,
  BookOpen,
  Calendar,
  Check,
  CheckCircle2,
  CheckSquare,
  ChevronRight,
  Clock,
  Compass,
  ExternalLink,
  FileText,
  Flame,
  GraduationCap,
  HelpCircle,
  MessageSquare,
  Pencil,
  PlayCircle,
  Send,
  ShieldCheck,
  Sparkles,
  Star,
  Target,
  TrendingUp,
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
import type { AssignedFormItem } from "@/context/DemoStoreContext";
import {
  ESS_EMPLOYEE_PROFILE,
  type EssGoalItem,
  type EssIdpActivity,
  type EssSkillItem,
  type EssTrainingItem,
} from "@/data/mock/essData";

export function EssOverviewPanel({
  assignedForms,
  goals = [],
  idpItems = [],
  trainings = [],
  onSubmitForm,
}: {
  assignedForms: AssignedFormItem[];
  goals?: EssGoalItem[];
  idpItems?: EssIdpActivity[];
  trainings?: EssTrainingItem[];
  onSubmitForm: (formId: string, note: string) => void;
}) {
  const [activeForm, setActiveForm] = useState<AssignedFormItem | null>(null);
  const [responseNote, setResponseNote] = useState("");
  // Structured fields by form type
  const [evalScore1, setEvalScore1] = useState(4);
  const [evalScore2, setEvalScore2] = useState(4);
  const [evalScore3, setEvalScore3] = useState(5);
  const [surveyTopic, setSurveyTopic] = useState("Generative AI & Data Analytics");
  const [surveyFormat, setSurveyFormat] = useState("Online Live");
  const [policyAccepted, setPolicyAccepted] = useState(false);

  const openFormModal = (frm: AssignedFormItem) => {
    setActiveForm(frm);
    setResponseNote("");
    setEvalScore1(4);
    setEvalScore2(4);
    setEvalScore3(5);
    setSurveyTopic("Generative AI & Data Analytics");
    setSurveyFormat("Online Live");
    setPolicyAccepted(false);
  };

  const handleConfirmSubmit = () => {
    if (!activeForm) return;
    let summary = responseNote.trim();
    if (activeForm.type === "แบบฟอร์มประเมิน") {
      const avg = ((evalScore1 + evalScore2 + evalScore3) / 3).toFixed(2);
      summary = `คะแนนประเมินตนเองเฉลี่ย ${avg}/5.0 (KPI: ${evalScore1}, คุณภาพงาน: ${evalScore2}, ทีมเวิร์ก: ${evalScore3})${summary ? ` • ${summary}` : ""}`;
    } else if (activeForm.type === "แบบสำรวจความต้องการอบรม") {
      summary = `หัวข้อที่สนใจ: ${surveyTopic} (รูปแบบ: ${surveyFormat})${summary ? ` • ${summary}` : ""}`;
    } else {
      summary = `ยืนยันอ่านและรับทราบนโยบายแล้ว${summary ? ` • ${summary}` : ""}`;
    }
    onSubmitForm(activeForm.id, summary);
    setActiveForm(null);
  };

  const canSubmitForm =
    activeForm?.type === "เอกสารรับทราบนโยบาย" ? policyAccepted : true;

  // Live KPI Calculations
  const totalWeight = goals.reduce((s, g) => s + g.weight, 0);
  const weightedProgress = totalWeight
    ? Math.round(goals.reduce((s, g) => s + (g.progress * g.weight) / 100, 0))
    : 83;
  const scoredCount = goals.filter((g) => g.selfScore !== null).length;

  // Live IDP Calculations
  const completedIdpCount = idpItems.filter((i) => i.status === "done").length;
  const inProgressIdp = idpItems.filter((i) => i.status !== "done");

  return (
    <div className="space-y-6">
      {/* 1. Executive Personal Hero Banner */}
      <div className="relative overflow-hidden rounded-2xl border border-blue-200/80 bg-gradient-to-br from-[#1E293B] via-[#0F172A] to-[#1E3A8A] p-6 text-white shadow-sm">
        <div className="relative z-10 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-500 text-xl font-bold text-white shadow-lg shadow-blue-500/20 ring-4 ring-white/10">
              ณจ
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="text-xl font-bold tracking-tight text-white">
                  {ESS_EMPLOYEE_PROFILE.name}
                </h2>
                <span className="rounded-md bg-blue-500/20 px-2 py-0.5 font-mono text-xs font-semibold text-blue-300 ring-1 ring-blue-400/30">
                  {ESS_EMPLOYEE_PROFILE.employeeCode}
                </span>
                <span className="rounded-md bg-emerald-500/20 px-2.5 py-0.5 text-xs font-bold text-emerald-300 ring-1 ring-emerald-400/30">
                  {ESS_EMPLOYEE_PROFILE.jobGrade}
                </span>
              </div>
              <p className="mt-1 text-sm text-slate-300">
                {ESS_EMPLOYEE_PROFILE.position} • {ESS_EMPLOYEE_PROFILE.department}
              </p>
              <div className="mt-2.5 flex flex-wrap items-center gap-3 text-xs text-slate-400">
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-emerald-400" />
                  หัวหน้างาน: <strong className="text-slate-200">{ESS_EMPLOYEE_PROFILE.managerName}</strong>
                </span>
                <span>•</span>
                <span className="text-slate-300">
                  เป้าหมายถัดไป: <strong className="text-amber-300">{ESS_EMPLOYEE_PROFILE.nextTargetRole}</strong>
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-3.5 backdrop-blur-xs text-right">
              <div className="text-[11px] font-medium text-slate-400">ความพร้อมสู่ตำแหน่งถัดไป</div>
              <div className="mt-0.5 flex items-center justify-end gap-1.5">
                <Award className="h-5 w-5 text-amber-400" />
                <span className="text-2xl font-black text-amber-300">
                  {ESS_EMPLOYEE_PROFILE.careerReadiness}%
                </span>
              </div>
              <div className="text-[10px] text-slate-400">เทียบเกณฑ์ JG-07</div>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-3.5 backdrop-blur-xs text-right">
              <div className="text-[11px] font-medium text-slate-400">ความคืบหน้า KPI เฉลี่ย</div>
              <div className="mt-0.5 text-2xl font-black text-blue-400">{weightedProgress}%</div>
              <div className="text-[10px] text-emerald-400">ผลงานตามเกณฑ์ดีเยี่ยม</div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Row 1: Performance Analytics & IDP 70-20-10 Widgets */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left: KPI & OKR Breakdown (7 Cols) */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs lg:col-span-7">
          <div>
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                  <Target className="h-4.5 w-4.5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">เป้าหมายผลงาน KPI / OKR ประจำปี</h3>
                  <p className="text-[11px] text-slate-500">ติดตามความคืบหน้าและคะแนนประเมินตนเอง</p>
                </div>
              </div>
              <Badge variant="primary">ถ่วงน้ำหนักรวม {weightedProgress}%</Badge>
            </div>

            <div className="mt-4 space-y-3.5">
              {goals.map((g) => (
                <div
                  key={g.id}
                  className="rounded-xl border border-slate-100 bg-slate-50/60 p-3.5 transition-all hover:border-blue-200 hover:bg-blue-50/20"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[11px] font-bold text-purple-600">{g.code}</span>
                        <span className="text-xs font-semibold text-slate-800 truncate">{g.title}</span>
                      </div>
                      <div className="mt-0.5 text-[11px] text-slate-500">เป้าหมาย: {g.target} • น้ำหนัก {g.weight}%</div>
                    </div>
                    <div className="shrink-0 text-right">
                      <span className="text-xs font-bold text-slate-900">{g.progress}%</span>
                      {g.selfScore !== null ? (
                        <div className="mt-0.5 text-[11px] font-bold text-blue-600">★ {g.selfScore.toFixed(1)}/5.0</div>
                      ) : (
                        <div className="mt-0.5 text-[10px] text-amber-600 font-semibold">รอประเมิน</div>
                      )}
                    </div>
                  </div>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200/70">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        g.progress >= 100 ? "bg-emerald-500" : "bg-blue-600"
                      }`}
                      style={{ width: `${g.progress}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
            <span className="text-xs text-slate-500">ประเมินตนเองแล้ว {scoredCount} / {goals.length} รายการ</span>
            <Link
              href="/ess?tab=performance"
              className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:underline"
            >
              <span>เปิดดูและประเมินผลงานทั้งหมด</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {/* Right: IDP 70-20-10 Tracker (5 Cols) */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs lg:col-span-5">
          <div>
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-purple-50 text-purple-600">
                  <TrendingUp className="h-4.5 w-4.5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">แผนพัฒนา 70-20-10</h3>
                  <p className="text-[11px] text-slate-500">ความก้าวหน้ากิจกรรมพัฒนาตนเอง</p>
                </div>
              </div>
              <Badge variant="success">สำเร็จ {completedIdpCount} / {idpItems.length}</Badge>
            </div>

            {/* 70-20-10 Segmented Bar */}
            <div className="mt-4 space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
                <span>สัดส่วนการเรียนรู้ 70-20-10</span>
                <span className="text-purple-600 font-bold">100% ภาพรวม</span>
              </div>
              <div className="flex h-3 w-full overflow-hidden rounded-full bg-slate-100">
                <div className="h-full bg-blue-600 transition-all" style={{ width: "70%" }} title="70% On the job" />
                <div className="h-full bg-purple-500 transition-all" style={{ width: "20%" }} title="20% Mentoring" />
                <div className="h-full bg-amber-400 transition-all" style={{ width: "10%" }} title="10% Formal" />
              </div>
              <div className="flex items-center justify-between text-[11px] text-slate-500">
                <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-blue-600" /> งานจริง 70%</span>
                <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-purple-500" /> พี่เลี้ยง 20%</span>
                <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-amber-400" /> อบรม 10%</span>
              </div>
            </div>

            {/* Next Up Activity */}
            <div className="mt-4 rounded-xl border border-purple-100 bg-purple-50/40 p-3.5">
              <div className="text-[11px] font-bold text-purple-700 uppercase tracking-wider">
                กิจกรรมถัดไปที่ต้องทำ
              </div>
              {inProgressIdp.length > 0 ? (
                <div className="mt-1">
                  <div className="text-xs font-bold text-slate-900">{inProgressIdp[0].title}</div>
                  <div className="mt-1 flex items-center justify-between text-[11px] text-slate-600">
                    <span>{inProgressIdp[0].method}</span>
                    <span className="font-semibold text-rose-600">กำหนด: {inProgressIdp[0].dueDate}</span>
                  </div>
                </div>
              ) : (
                <div className="mt-1 text-xs text-emerald-700 font-medium">ทำกิจกรรม IDP ครบถ้วนแล้ว</div>
              )}
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
            <span className="text-xs text-slate-500">พี่เลี้ยง: {ESS_EMPLOYEE_PROFILE.managerName}</span>
            <Link
              href="/ess?tab=idp"
              className="inline-flex items-center gap-1 text-xs font-bold text-purple-600 hover:underline"
            >
              <span>จัดการแผน IDP ทั้งหมด</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>

      {/* 3. Row 2: Active E-Learning Course & Upcoming Deadlines / Forms */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left: Active Course / E-Learning Widget (6 Cols) */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs lg:col-span-6">
          <div>
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                  <BookOpen className="h-4.5 w-4.5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">ห้องเรียนออนไลน์ที่กำลังศึกษา</h3>
                  <p className="text-[11px] text-slate-500">เรียนรู้ด้วยตนเองและสอบรับใบประกาศนียบัตร</p>
                </div>
              </div>
              <Badge variant="success">เรียนอยู่</Badge>
            </div>

            <div className="mt-4 rounded-xl border border-slate-200/80 bg-slate-50/70 p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="rounded-md bg-blue-100 px-2 py-0.5 font-mono text-[10.5px] font-bold text-blue-700">
                    LMS-SEC-01
                  </span>
                  <h4 className="mt-1.5 text-sm font-bold text-slate-900">
                    Cloud Security & Microservices Architecture
                  </h4>
                  <p className="text-xs text-slate-500">หมวดหมู่: เทคโนโลยีสารสนเทศและความปลอดภัย</p>
                </div>
                <Link
                  href="/ess?tab=lms"
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-blue-600 px-3 text-xs font-bold text-white shadow-xs hover:bg-blue-700 transition-colors"
                >
                  <PlayCircle className="h-4 w-4" />
                  <span>เรียนต่อ</span>
                </Link>
              </div>

              <div className="mt-3.5 space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-600">ความคืบหน้าบทเรียน: <strong>6 / 8 บทเรียน</strong></span>
                  <span className="font-bold text-blue-600">75%</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
                  <div className="h-full rounded-full bg-emerald-500" style={{ width: "75%" }} />
                </div>
                <div className="text-[11px] text-slate-500 text-right">กำหนดเรียนจบ: 30 ธ.ค. 2569</div>
              </div>
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
            <div className="flex items-center gap-1.5 text-xs text-slate-600">
              <Award className="h-4 w-4 text-amber-500" />
              <span>มีใบรับรองสะสมแล้ว <strong>2 ใบ</strong></span>
            </div>
            <Link
              href="/ess?tab=certificates"
              className="text-xs font-bold text-blue-600 hover:underline"
            >
              ดูใบประกาศนียบัตรทั้งหมด →
            </Link>
          </div>
        </div>

        {/* Right: Assigned Tasks & HR Timeline Checklist (6 Cols) */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs lg:col-span-6">
          <div>
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
                  <Calendar className="h-4.5 w-4.5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">กำหนดการและงานที่ได้รับมอบหมาย</h3>
                  <p className="text-[11px] text-slate-500">เอกสารจาก HRD และกำหนดส่งสำคัญ</p>
                </div>
              </div>
              <Badge variant={assignedForms.some((f) => f.status === "pending") ? "warning" : "neutral"}>
                งานค้าง {assignedForms.filter((f) => f.status === "pending").length} รายการ
              </Badge>
            </div>

            {/* Assigned Form Direct Trigger */}
            <div className="mt-4 space-y-2.5">
              {assignedForms.map((frm) => (
                <div
                  key={frm.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-blue-200/80 bg-blue-50/50 p-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[10px] font-bold text-blue-700">{frm.code}</span>
                      <span className="text-xs font-bold text-slate-900 truncate">{frm.title}</span>
                    </div>
                    <div className="text-[11px] text-slate-600">
                      กำหนดส่ง: <strong className="text-rose-600">{frm.dueDate}</strong> • จาก {frm.senderName}
                    </div>
                  </div>
                  {frm.status === "pending" ? (
                    <Button
                      size="sm"
                      variant="primary"
                      leftIcon={<Send className="h-3 w-3" />}
                      onClick={() => openFormModal(frm)}
                      className="shrink-0"
                    >
                      ทำแบบฟอร์ม
                    </Button>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 shrink-0">
                      <CheckCircle2 className="h-4 w-4" /> ส่งแล้ว
                    </span>
                  )}
                </div>
              ))}

              {/* Milestones Checklist */}
              <div className="space-y-2 pt-1">
                <div className="flex items-center gap-2.5 text-xs text-slate-700">
                  <span className="h-2 w-2 rounded-full bg-rose-500 shrink-0" />
                  <span className="font-semibold">15 ธ.ค. 2569:</span>
                  <span>กำหนดส่งแบบประเมินตนเอง (Self-Assessment)</span>
                </div>
                <div className="flex items-center gap-2.5 text-xs text-slate-700">
                  <span className="h-2 w-2 rounded-full bg-blue-500 shrink-0" />
                  <span className="font-semibold">20 ธ.ค. 2569:</span>
                  <span>นัดหมายประชุม 1-on-1 สะท้อนผลงานกับหัวหน้างาน</span>
                </div>
                <div className="flex items-center gap-2.5 text-xs text-slate-700">
                  <span className="h-2 w-2 rounded-full bg-emerald-500 shrink-0" />
                  <span className="font-semibold">30 ธ.ค. 2569:</span>
                  <span>สรุปชั่วโมงอบรมประจำปีและผลสอบหลักสูตรออนไลน์</span>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
            <span className="text-xs text-slate-500">ระบบแจ้งเตือนอัตโนมัติล่วงหน้า 3 วัน</span>
            <span className="text-xs font-semibold text-slate-700">ปีงบประมาณ 2569</span>
          </div>
        </div>
      </div>

      {/* 4. Row 3: Career Progression & Promotion Ladder to JG-07 */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-b border-slate-100 pb-3">
          <div>
            <div className="flex items-center gap-2">
              <Compass className="h-5 w-5 text-indigo-600" />
              <h3 className="text-sm font-bold text-slate-900">
                เส้นทางความก้าวหน้าในสายอาชีพ (Career Pathway: Engineering Track)
              </h3>
            </div>
            <p className="mt-0.5 text-xs text-slate-500">
              บันไดความก้าวหน้าสู่ตำแหน่ง <strong>{ESS_EMPLOYEE_PROFILE.nextTargetRole}</strong>
            </p>
          </div>
          <Link
            href="/ess?tab=career"
            className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:underline"
          >
            <span>ดูเกณฑ์และประวัติสายอาชีพ</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {/* 4-step Career Ladder Visual */}
        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-3 text-center">
            <div className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-emerald-600 text-xs font-bold text-white mb-1.5">
              ✓
            </div>
            <div className="text-xs font-bold text-slate-900">Software Engineer</div>
            <div className="text-[11px] text-emerald-700 font-semibold">JG-05 • ผ่านเกณฑ์แล้ว</div>
          </div>

          <div className="relative rounded-xl border-2 border-blue-500 bg-blue-50/70 p-3 text-center shadow-xs">
            <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 rounded-full bg-blue-600 px-2 py-0.2 text-[9.5px] font-bold text-white uppercase tracking-wider">
              ตำแหน่งปัจจุบัน
            </div>
            <div className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-blue-600 text-xs font-bold text-white mb-1.5 mt-0.5">
              ⭐
            </div>
            <div className="text-xs font-bold text-slate-900">{ESS_EMPLOYEE_PROFILE.position}</div>
            <div className="text-[11px] text-blue-700 font-semibold">{ESS_EMPLOYEE_PROFILE.jobGrade} • ดำรงตำแหน่ง 2.4 ปี</div>
          </div>

          <div className="rounded-xl border-2 border-dashed border-amber-300 bg-amber-50/50 p-3 text-center">
            <div className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-amber-500 text-xs font-bold text-white mb-1.5">
              🎯
            </div>
            <div className="text-xs font-bold text-slate-900">Engineering Team Lead</div>
            <div className="text-[11px] text-amber-700 font-bold">JG-07 • ความพร้อม {ESS_EMPLOYEE_PROFILE.careerReadiness}%</div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-3 text-center text-slate-400">
            <div className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-slate-200 text-xs font-bold text-slate-600 mb-1.5">
              4
            </div>
            <div className="text-xs font-bold text-slate-700">Engineering Manager</div>
            <div className="text-[11px] text-slate-500">JG-08 • เป้าหมายระยะยาว</div>
          </div>
        </div>

        {/* Promotion Readiness Checklist */}
        <div className="mt-4 rounded-xl border border-slate-100 bg-slate-50/80 p-3.5">
          <div className="text-xs font-bold text-slate-800 mb-2">
            เกณฑ์คุณสมบัติที่ต้องผ่านเพื่อปรับระดับสู่ JG-07:
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 text-xs">
            <div className="flex items-center gap-2 text-slate-700">
              <Check className="h-4 w-4 text-emerald-600 shrink-0 font-bold" />
              <span>อายุงานในระดับ JG-06 ครบ 2 ปีขึ้นไป (ปัจจุบัน 2 ปี 4 เดือน)</span>
            </div>
            <div className="flex items-center gap-2 text-slate-700">
              <Check className="h-4 w-4 text-emerald-600 shrink-0 font-bold" />
              <span>เกรดผลงานสะสมเฉลี่ยระดับดีมาก (A/B+) ต่อเนื่อง 2 ปี</span>
            </div>
            <div className="flex items-center gap-2 text-slate-700">
              <Check className="h-4 w-4 text-emerald-600 shrink-0 font-bold" />
              <span>สมรรถนะ Functional Technical Architecture ผ่านระดับ Lv.4</span>
            </div>
            <div className="flex items-center gap-2 text-slate-700">
              <Clock className="h-4 w-4 text-amber-600 shrink-0" />
              <span>กิจกรรม IDP ด้าน People Leadership (กำลังดำเนินการ 1 กิจกรรม)</span>
            </div>
          </div>
        </div>
      </div>

      {/* Form Submission Modal */}
      <Modal
        open={Boolean(activeForm)}
        onClose={() => setActiveForm(null)}
        title={activeForm?.title ?? "ทำแบบฟอร์ม"}
        description={activeForm?.description}
        size="md"
        footer={
          <>
            <Button variant="outline" onClick={() => setActiveForm(null)}>
              ยกเลิก
            </Button>
            <Button
              variant="primary"
              leftIcon={<Send className="h-4 w-4" />}
              disabled={!canSubmitForm}
              onClick={handleConfirmSubmit}
            >
              ส่งแบบฟอร์มกลับ HRD
            </Button>
          </>
        }
      >
        {activeForm && (
          <div className="space-y-4">
            <div className="rounded-xl border border-[#EEF2F6] bg-[#F8FAFC] p-3 text-xs text-[#475569]">
              ประเภท: <strong>{activeForm.type}</strong> • ผู้ส่ง:{" "}
              <strong>{activeForm.senderName}</strong> • กำหนดส่ง:{" "}
              <strong>{activeForm.dueDate}</strong>
            </div>

            {activeForm.type === "แบบฟอร์มประเมิน" && (
              <div className="space-y-3.5 rounded-xl border border-[#EEF2F6] bg-white p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-xs font-bold text-[#1E293B] block">
                      ให้คะแนนประเมินตนเองรายหัวข้อ (Self-Rating 1–5 คะแนน)
                    </span>
                    <span className="text-[11px] text-[#64748B]">
                      เกณฑ์: 1=ต้องปรับปรุง · 2=พอใช้ · 3=ตามมาตรฐาน · 4=ดีมาก · 5=ยอดเยี่ยม
                    </span>
                  </div>
                  <Badge variant="primary">
                    เฉลี่ย {((evalScore1 + evalScore2 + evalScore3) / 3).toFixed(2)} / 5.0
                  </Badge>
                </div>
                {[
                  {
                    label: "1. ความสำเร็จตามเป้าหมาย KPI / OKR",
                    hint: "ประเมินผลสัมฤทธิ์ของเป้าหมายงานที่ได้รับมอบหมายตลอดรอบปี",
                    val: evalScore1,
                    set: setEvalScore1,
                  },
                  {
                    label: "2. คุณภาพงาน ความรับผิดชอบ และความตรงต่อเวลา",
                    hint: "ประเมินความถูกต้องตามมาตรฐานงาน ความเสร็จทันเวลา และการติดตามงาน",
                    val: evalScore2,
                    set: setEvalScore2,
                  },
                  {
                    label: "3. การสื่อสารและการทำงานร่วมกับทีม",
                    hint: "ประเมินการทำงานเชิงรุก การแลกเปลี่ยนความรู้ และความร่วมมือระหว่างทีม",
                    val: evalScore3,
                    set: setEvalScore3,
                  },
                ].map((row) => (
                  <div
                    key={row.label}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-t border-[#F1F5F9] pt-2.5"
                  >
                    <div>
                      <span className="text-xs font-medium text-[#334155] block">{row.label}</span>
                      <span className="text-[11px] text-[#94A3B8]">{row.hint}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <button
                          key={n}
                          type="button"
                          onClick={() => row.set(n)}
                          className={`h-7 w-7 cursor-pointer rounded-lg text-xs font-bold transition-colors ${
                            row.val === n
                              ? "bg-[#2563EB] text-white shadow-xs"
                              : "border border-[#E2E8F0] bg-[#F8FAFC] text-[#64748B] hover:border-[#2563EB]"
                          }`}
                        >
                          {n}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeForm.type === "แบบสำรวจความต้องการอบรม" && (
              <div className="space-y-3 rounded-xl border border-[#EEF2F6] bg-white p-4">
                <Input
                  label="หัวข้อ / ทักษะที่ต้องการเข้าอบรม"
                  value={surveyTopic}
                  onChange={(e) => setSurveyTopic(e.target.value)}
                />
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-[#1E293B]">รูปแบบที่ต้องการ</label>
                  <div className="flex gap-2">
                    {["Online Live", "Classroom", "Self-paced LMS"].map((fmt) => (
                      <button
                        key={fmt}
                        type="button"
                        onClick={() => setSurveyFormat(fmt)}
                        className={`cursor-pointer rounded-xl px-3 py-1.5 text-xs font-medium transition-colors ${
                          surveyFormat === fmt
                            ? "bg-[#2563EB] text-white"
                            : "border border-[#E2E8F0] bg-[#F8FAFC] text-[#64748B]"
                        }`}
                      >
                        {fmt}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeForm.type === "เอกสารรับทราบนโยบาย" && (
              <div className="space-y-3 rounded-xl border border-[#EEF2F6] bg-white p-4">
                <p className="text-xs leading-relaxed text-[#475569]">
                  ข้าพเจ้ายืนยันว่าได้อ่าน ทำความเข้าใจ และยอมรับข้อกำหนดในนโยบายการรักษาความปลอดภัยข้อมูล
                  และจรรยาบรรณองค์กรประจำปีเรียบร้อยแล้ว
                </p>
                <label className="flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={policyAccepted}
                    onChange={(e) => setPolicyAccepted(e.target.checked)}
                    className="h-4 w-4 rounded border-[#CBD5E1] text-[#2563EB]"
                  />
                  <span className="text-xs font-semibold text-[#1E293B]">
                    ข้าพเจ้ารับทราบและยอมรับเงื่อนไข
                  </span>
                </label>
              </div>
            )}

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#1E293B]">
                หมายเหตุเพิ่มเติมถึง HRD / ผู้ส่ง
              </label>
              <textarea
                rows={2}
                value={responseNote}
                onChange={(e) => setResponseNote(e.target.value)}
                placeholder="ระบุข้อความหรือข้อคิดเห็นเพิ่มเติม (ถ้ามี)..."
                className="w-full rounded-xl border border-[#E2E8F0] p-2.5 text-xs text-[#1E293B] placeholder-[#94A3B8] focus:border-[#2563EB] focus:outline-hidden"
              />
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

const BEHAVIORAL_RUBRIC_LEVELS = [
  {
    level: 1,
    score: 1.5,
    name: "ต้องปรับปรุง (Needs Improvement)",
    scoreRange: "1.0 – 2.4",
    desc: "ผลงานต่ำกว่า 60% ของเป้าหมาย หรือส่งมอบงานล่าช้ากว่ากำหนดและมีข้อบกพร่องที่ส่งผลกระทบ",
    badgeVariant: "danger" as const,
    activeColor: "border-rose-500 bg-rose-50 text-rose-900 ring-2 ring-rose-400",
    color: "border-slate-200 bg-white hover:border-rose-300 text-slate-700",
  },
  {
    level: 2,
    score: 2.8,
    name: "ใกล้เคียงเป้าหมาย (Approaching Target)",
    scoreRange: "2.5 – 3.4",
    desc: "ผลงานได้ 60–84% ของเป้าหมาย บรรลุผลงานหลักส่วนใหญ่แต่ยังมีบางส่วนต้องพัฒนาเพิ่มเติม",
    badgeVariant: "warning" as const,
    activeColor: "border-amber-500 bg-amber-50 text-amber-900 ring-2 ring-amber-400",
    color: "border-slate-200 bg-white hover:border-amber-300 text-slate-700",
  },
  {
    level: 3,
    score: 3.8,
    name: "ได้ตามมาตรฐาน (Meets Expectations)",
    scoreRange: "3.5 – 4.2",
    desc: "ผลงานได้ 85–100% บรรลุตามเป้าหมายและเกณฑ์มาตรฐานที่ตกลงไว้ ตรงเวลาและถูกต้องครบถ้วน",
    badgeVariant: "neutral" as const,
    activeColor: "border-blue-500 bg-blue-50 text-blue-900 ring-2 ring-blue-400",
    color: "border-slate-200 bg-white hover:border-blue-300 text-slate-700",
  },
  {
    level: 4,
    score: 4.5,
    name: "เกินเป้าหมาย (Exceeds Expectations)",
    scoreRange: "4.3 – 4.8",
    desc: "ผลงานได้ 101–120% เกินเป้าหมาย มีคุณภาพสูง แก้ไขปัญหาซับซ้อนได้อย่างมีประสิทธิภาพและรวดเร็ว",
    badgeVariant: "primary" as const,
    activeColor: "border-emerald-500 bg-emerald-50 text-emerald-900 ring-2 ring-emerald-400",
    color: "border-slate-200 bg-white hover:border-emerald-300 text-slate-700",
  },
  {
    level: 5,
    score: 5.0,
    name: "โดดเด่นยอดเยี่ยม (Role Model)",
    scoreRange: "4.9 – 5.0",
    desc: "ผลงานเกิน 120% โดดเด่นเป็นเลิศ สร้างนวัตกรรมใหม่ หรือเป็นแบบอย่างและส่งผลกระทบเชิงบวกสูงต่อองค์กร",
    badgeVariant: "success" as const,
    activeColor: "border-purple-500 bg-purple-50 text-purple-900 ring-2 ring-purple-400",
    color: "border-slate-200 bg-white hover:border-purple-300 text-slate-700",
  },
];

function getRubricFromScore(score: number | null) {
  if (score === null) return null;
  if (score >= 4.9) return BEHAVIORAL_RUBRIC_LEVELS[4];
  if (score >= 4.3) return BEHAVIORAL_RUBRIC_LEVELS[3];
  if (score >= 3.5) return BEHAVIORAL_RUBRIC_LEVELS[2];
  if (score >= 2.5) return BEHAVIORAL_RUBRIC_LEVELS[1];
  return BEHAVIORAL_RUBRIC_LEVELS[0];
}

export function EssPerformancePanel({
  goals,
  onUpdateGoal,
}: {
  goals: EssGoalItem[];
  onUpdateGoal: (
    goalId: string,
    progress: number,
    selfScore: number,
    actualResult?: string,
    evidenceLink?: string,
    challengesNote?: string
  ) => void;
}) {
  const [selected, setSelected] = useState<EssGoalItem | null>(null);
  const [formProgress, setFormProgress] = useState("80");
  const [formScore, setFormScore] = useState("4.5");
  const [selectedRubricLevel, setSelectedRubricLevel] = useState<number>(4);
  const [formActualResult, setFormActualResult] = useState("");
  const [formEvidenceLink, setFormEvidenceLink] = useState("");
  const [formChallengesNote, setFormChallengesNote] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);

  const openEdit = (g: EssGoalItem) => {
    setSelected(g);
    setFormProgress(String(g.progress));
    const initScore = g.selfScore ?? 4.0;
    setFormScore(String(initScore));
    const matched = getRubricFromScore(initScore);
    setSelectedRubricLevel(matched ? matched.level : 3);
    setFormActualResult(g.actualResult ?? "");
    setFormEvidenceLink(g.evidenceLink ?? "");
    setFormChallengesNote(g.challengesNote ?? "");
    setValidationError(null);
  };

  const handleSelectRubric = (level: number, defaultScore: number) => {
    setSelectedRubricLevel(level);
    setFormScore(String(defaultScore));
    setValidationError(null);
  };

  const handleSave = () => {
    if (!selected) return;
    const pct = Number(formProgress);
    const score = Number(formScore);
    if (Number.isNaN(pct) || pct < 0 || pct > 100) {
      setValidationError("กรุณาระบุความคืบหน้าให้อยู่ระหว่าง 0 – 100%");
      return;
    }
    if (Number.isNaN(score) || score < 1 || score > 5) {
      setValidationError("กรุณาเลือกเกณฑ์ประเมินตนเอง (คะแนนระหว่าง 1.0 – 5.0)");
      return;
    }
    setValidationError(null);
    onUpdateGoal(
      selected.id,
      pct,
      score,
      formActualResult.trim() || undefined,
      formEvidenceLink.trim() || undefined,
      formChallengesNote.trim() || undefined
    );
    setSelected(null);
  };

  // Calculations for KPI Summary
  const totalWeight = goals.reduce((s, g) => s + g.weight, 0);
  const weightedProgress = totalWeight
    ? Math.round(goals.reduce((s, g) => s + (g.progress * g.weight) / 100, 0))
    : 0;
  const scoredGoals = goals.filter((g) => g.selfScore !== null);
  const avgSelfScore = scoredGoals.length
    ? (scoredGoals.reduce((s, g) => s + (g.selfScore ?? 0), 0) / scoredGoals.length).toFixed(1)
    : "—";

  return (
    <div className="space-y-5">
      {/* Performance Review Cycle Banner */}
      <div className="rounded-2xl border border-blue-200/80 bg-gradient-to-r from-blue-50/80 via-indigo-50/40 to-sky-50/60 p-4.5">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white shadow-xs">
              <Calendar className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-slate-900">
                  รอบการประเมินผลงาน: ประจำปี 2569 (End-Year Appraisal)
                </span>
                <Badge variant="primary">เปิดรับประเมินตนเอง</Badge>
              </div>
              <p className="mt-0.5 text-xs text-slate-600">
                ผู้ประเมินหลัก: <strong>{ESS_EMPLOYEE_PROFILE.managerName} (Engineering Manager)</strong> •
                กำหนดส่งผลงานและประเมินตนเอง: <span className="font-semibold text-rose-600">15 ธันวาคม 2569</span>
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="rounded-xl border border-slate-200/80 bg-white/90 px-3.5 py-1.5 text-right shadow-2xs">
              <div className="text-[11px] text-slate-500">ความคืบหน้ารวมถ่วงน้ำหนัก</div>
              <div className="text-base font-bold text-blue-600">{weightedProgress}%</div>
            </div>
            <div className="rounded-xl border border-slate-200/80 bg-white/90 px-3.5 py-1.5 text-right shadow-2xs">
              <div className="text-[11px] text-slate-500">ประเมินตนเองเฉลี่ย</div>
              <div className="text-base font-bold text-purple-600">{avgSelfScore} / 5.0</div>
            </div>
          </div>
        </div>
      </div>

      <TableContainer>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[30%]">รหัส / เป้าหมาย KPI & OKR</TableHead>
              <TableHead className="w-[10%] text-center">น้ำหนัก</TableHead>
              <TableHead className="w-[16%]">ความคืบหน้า</TableHead>
              <TableHead className="w-[20%]">ประเมินตนเอง (Rubric)</TableHead>
              <TableHead className="w-[14%] text-center">หัวหน้างาน (1-on-1)</TableHead>
              <TableHead className="w-[10%] text-center">จัดการ</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {goals.map((g) => {
              const selfRubric = getRubricFromScore(g.selfScore);
              return (
                <TableRow key={g.id}>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <span className="inline-block rounded-md bg-[#F3F0FF] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#7C6CF6]">
                        {g.code}
                      </span>
                      <span className="text-xs text-slate-500">เป้าหมาย: {g.target}</span>
                    </div>
                    <div className="mt-1 font-semibold text-slate-900">{g.title}</div>
                    {g.actualResult && (
                      <div className="mt-1.5 rounded-lg border border-slate-200/80 bg-slate-50 p-2 text-[12px] text-slate-700">
                        <span className="font-semibold text-slate-900">ผลงานจริง:</span> {g.actualResult}
                        {g.evidenceLink && (
                          <div className="mt-1">
                            <a
                              href={g.evidenceLink}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 text-[11px] font-medium text-blue-600 hover:underline"
                            >
                              <ExternalLink className="h-3 w-3" /> เอกสาร/หลักฐานอ้างอิง
                            </a>
                          </div>
                        )}
                      </div>
                    )}
                  </TableCell>
                  <TableCell className="text-center font-semibold text-slate-700">
                    {g.weight}%
                  </TableCell>
                  <TableCell>
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-slate-700">{g.progress}%</span>
                        <Badge
                          variant={
                            g.status === "completed"
                              ? "success"
                              : g.status === "on-track"
                                ? "primary"
                                : "warning"
                          }
                          dot
                        >
                          {g.status === "completed"
                            ? "สำเร็จ"
                            : g.status === "on-track"
                              ? "ตามแผน"
                              : "เร่งติดตาม"}
                        </Badge>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${
                            g.progress >= 100 ? "bg-emerald-500" : "bg-blue-600"
                          }`}
                          style={{ width: `${g.progress}%` }}
                        />
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    {selfRubric && g.selfScore !== null ? (
                      <div className="space-y-1">
                        <div className="flex items-center gap-1.5 font-bold text-slate-900">
                          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
                          <span>{g.selfScore.toFixed(1)} / 5.0</span>
                        </div>
                        <Badge variant={selfRubric.badgeVariant}>
                          {selfRubric.name.split(" ")[0]}
                        </Badge>
                      </div>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-600">
                        <AlertCircle className="h-3.5 w-3.5" />
                        ยังไม่ได้ประเมิน
                      </span>
                    )}
                  </TableCell>
                  <TableCell className="text-center">
                    {g.managerScore !== null && g.managerScore !== undefined ? (
                      <Tooltip
                        title="ความเห็นจากหัวหน้างาน (1-on-1)"
                        content={g.managerFeedback || "ประเมินและยืนยันคะแนนเรียบร้อยแล้ว"}
                      >
                        <div className="inline-block cursor-help rounded-xl border border-emerald-200 bg-emerald-50/80 px-2.5 py-1.5">
                          <div className="text-xs font-bold text-emerald-800">
                            ★ {g.managerScore.toFixed(1)} / 5.0
                          </div>
                          <div className="text-[10px] text-emerald-600">ยืนยันแล้ว</div>
                        </div>
                      </Tooltip>
                    ) : (
                      <span className="inline-block rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-500">
                        รอรอบ 1-on-1
                      </span>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center justify-center">
                      <Button
                        size="sm"
                        variant={g.selfScore === null ? "primary" : "outline"}
                        leftIcon={<Pencil className="h-3.5 w-3.5" />}
                        onClick={() => openEdit(g)}
                        className="w-[110px] justify-center"
                      >
                        {g.selfScore === null ? "ประเมินผล" : "แก้ไขผลงาน"}
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Enterprise Self-Evaluation & Accomplishment Modal */}
      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title="รายงานผลงานและประเมินตนเอง (Self-Assessment)"
        description={selected ? `${selected.code}: ${selected.title}` : undefined}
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
              บันทึกและส่งการประเมินตนเอง
            </Button>
          </>
        }
      >
        {selected && (
          <div className="space-y-5">
            {validationError && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
                {validationError}
              </div>
            )}

            {/* Target Criteria Overview Header */}
            <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3.5 text-xs text-slate-700">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  เกณฑ์เป้าหมาย: <strong className="text-slate-900">{selected.target}</strong>
                </div>
                <div>
                  น้ำหนักในรอบนี้: <strong className="text-blue-700">{selected.weight}%</strong>
                </div>
              </div>
            </div>

            {/* 1. Progress Slider & Quick Buttons */}
            <div className="space-y-2 rounded-xl border border-slate-200 bg-white p-4">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-900">
                  1. ความคืบหน้าของเป้าหมายจริง (Progress %)
                </label>
                <span className="text-sm font-bold text-blue-600">{formProgress}%</span>
              </div>
              <div className="flex items-center gap-2">
                {[25, 50, 75, 100].map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setFormProgress(String(val))}
                    className={`cursor-pointer rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                      Number(formProgress) === val
                        ? "bg-blue-600 text-white"
                        : "border border-slate-200 bg-slate-50 text-slate-600 hover:border-blue-400"
                    }`}
                  >
                    {val}% {val === 100 ? "เสร็จสิ้น" : ""}
                  </button>
                ))}
                <div className="ml-auto w-32">
                  <Input
                    type="number"
                    min={0}
                    max={100}
                    value={formProgress}
                    onChange={(e) => setFormProgress(e.target.value)}
                  />
                </div>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className={`h-full rounded-full transition-all duration-200 ${
                    Number(formProgress) >= 100 ? "bg-emerald-500" : "bg-blue-600"
                  }`}
                  style={{ width: `${Math.min(100, Math.max(0, Number(formProgress) || 0))}%` }}
                />
              </div>
            </div>

            {/* 2. Actual Deliverables & Evidence */}
            <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
              <label className="text-xs font-bold text-slate-900">
                2. สรุปผลงานที่ทำได้จริงและหลักฐานเชิงประจักษ์ (Actual Deliverables & Evidence)
              </label>
              <div>
                <span className="mb-1 block text-xs font-medium text-slate-600">
                  ผลงานที่ส่งมอบ / ตัวเลขผลลัพธ์จริงที่ทำได้
                </span>
                <textarea
                  rows={3}
                  className="w-full rounded-xl border border-slate-200 p-2.5 text-xs text-slate-800 placeholder-slate-400 focus:border-blue-500 focus:outline-hidden"
                  placeholder="เช่น ปรับปรุงระบบเสร็จสิ้น ลด Response Time ได้ตามเป้า 165ms และ Deploy ขึ้น Production เรียบร้อยแล้ว..."
                  value={formActualResult}
                  onChange={(e) => setFormActualResult(e.target.value)}
                />
              </div>
              <div>
                <span className="mb-1 block text-xs font-medium text-slate-600">
                  ลิงก์เอกสาร / แดชบอร์ด / หลักฐานอ้างอิง
                </span>
                <Input
                  placeholder="เช่น https://grafana.internal/dashboard หรือ ลิงก์เอกสารรายงานผลงาน..."
                  value={formEvidenceLink}
                  onChange={(e) => setFormEvidenceLink(e.target.value)}
                />
              </div>
              <div>
                <span className="mb-1 block text-xs font-medium text-slate-600">
                  อุปสรรคที่พบและแนวทางแก้ไข (Challenges & Learnings)
                </span>
                <textarea
                  rows={2}
                  className="w-full rounded-xl border border-slate-200 p-2.5 text-xs text-slate-800 placeholder-slate-400 focus:border-blue-500 focus:outline-hidden"
                  placeholder="เช่น พบข้อจำกัดด้าน Database ในช่วงแรก จึงแก้ปัญหาด้วยการทำ Indexing และเพิ่ม Caching..."
                  value={formChallengesNote}
                  onChange={(e) => setFormChallengesNote(e.target.value)}
                />
              </div>
            </div>

            {/* 3. Behavioral Rubric Selection (Instead of raw number typing!) */}
            <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
              <div className="flex items-center justify-between">
                <div>
                  <label className="text-xs font-bold text-slate-900">
                    3. การประเมินตนเองตามเกณฑ์พฤติกรรม (Behavioral Rubric Level)
                  </label>
                  <p className="text-[11px] text-slate-500">
                    คลิกเลือกระดับที่ตรงกับผลงานจริงของคุณเพื่อประกอบการสนทนา 1-on-1 กับหัวหน้างาน
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-xs text-slate-500">คะแนนประเมิน: </span>
                  <strong className="text-base text-blue-600">{Number(formScore).toFixed(1)}</strong>
                  <span className="text-xs text-slate-400"> / 5.0</span>
                </div>
              </div>

              <div className="space-y-2">
                {BEHAVIORAL_RUBRIC_LEVELS.map((rubric) => {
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
                <span className="text-slate-500">ปรับคะแนนละเอียด (Fine-tune Score):</span>
                <div className="w-28">
                  <Input
                    type="number"
                    step="0.1"
                    min={1}
                    max={5}
                    value={formScore}
                    onChange={(e) => {
                      setFormScore(e.target.value);
                      const sc = Number(e.target.value);
                      const matched = getRubricFromScore(sc);
                      if (matched) setSelectedRubricLevel(matched.level);
                    }}
                  />
                </div>
              </div>
            </div>

            {/* 4. Manager Feedback (Read-Only) */}
            {selected.managerScore !== null && selected.managerScore !== undefined && (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-emerald-900">
                    ความคิดเห็นและคะแนนจากหัวหน้างาน (Manager Assessment)
                  </span>
                  <Badge variant="success">★ {selected.managerScore.toFixed(1)} / 5.0</Badge>
                </div>
                <p className="mt-1 text-xs text-emerald-800">
                  {selected.managerFeedback || "ผ่านการประเมินและเห็นชอบตามที่ส่งมอบผลงาน"}
                </p>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}

export function EssSkillsPanel({ skills }: { skills: EssSkillItem[] }) {
  const metCount = skills.filter((s) => s.actualLevel >= s.targetLevel).length;
  const gapCount = skills.filter((s) => s.actualLevel < s.targetLevel).length;

  return (
    <div className="space-y-4">
      {/* Skill Level Standard Reference & Stats */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-3.5">
          <div className="text-xs text-slate-500">สมรรถนะทั้งหมด</div>
          <div className="mt-1 text-xl font-bold text-slate-900">{skills.length} ทักษะ</div>
          <div className="mt-0.5 text-[11px] text-slate-500">ตามโครงสร้างตำแหน่งปัจจุบัน (JG-06)</div>
        </div>
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-3.5">
          <div className="text-xs text-emerald-700">ผ่านหรือสูงกว่าเกณฑ์</div>
          <div className="mt-1 text-xl font-bold text-emerald-800">{metCount} ทักษะ</div>
          <div className="mt-0.5 text-[11px] text-emerald-600">พร้อมสำหรับการเติบโตในสายอาชีพ</div>
        </div>
        <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-3.5">
          <div className="text-xs text-amber-700">มีช่องว่างที่ต้องพัฒนา (Skill Gap)</div>
          <div className="mt-1 text-xl font-bold text-amber-800">{gapCount} ทักษะ</div>
          <div className="mt-0.5 text-[11px] text-amber-600">เชื่อมโยงไปยังแผนพัฒนา IDP แล้ว</div>
        </div>
      </div>

      {/* Level Standard Legend */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50/80 px-3.5 py-2.5 text-[11.5px] text-slate-600">
        <span className="font-semibold text-slate-800">เกณฑ์มาตรฐานระดับสมรรถนะ:</span>
        <div className="flex flex-wrap items-center gap-3">
          <span><strong>Lv.1</strong> พื้นฐาน</span>
          <span className="text-slate-300">•</span>
          <span><strong>Lv.2</strong> ปฏิบัติได้</span>
          <span className="text-slate-300">•</span>
          <span><strong>Lv.3</strong> ชำนาญอิสระ</span>
          <span className="text-slate-300">•</span>
          <span><strong>Lv.4</strong> เชี่ยวชาญ/โค้ชได้</span>
          <span className="text-slate-300">•</span>
          <span><strong>Lv.5</strong> ระดับผู้นำองค์กร</span>
        </div>
      </div>

      <TableContainer>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[32%]">รหัส / สมรรถนะและทักษะ</TableHead>
              <TableHead className="w-[12%] text-center">ประเภท</TableHead>
              <TableHead className="w-[24%]">ระดับความสามารถ (เป้าหมาย vs จริง)</TableHead>
              <TableHead className="w-[14%] text-center">สถานะ Gap</TableHead>
              <TableHead className="w-[18%] text-center">การพัฒนาต่อยอด</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {skills.map((s) => {
              const gap = s.actualLevel - s.targetLevel;
              return (
                <TableRow key={s.id}>
                  <TableCell>
                    <span className="inline-block rounded-md bg-[#F3F0FF] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#7C6CF6]">
                      {s.code}
                    </span>
                    <div className="mt-1 font-semibold text-[#1E293B]">{s.name}</div>
                    <div className="text-[11px] text-slate-500">ประเมินล่าสุด: {s.lastAssessed}</div>
                  </TableCell>
                  <TableCell className="text-center">
                    <Tooltip
                      content={
                        s.type === "Core"
                          ? "สมรรถนะหลักที่พนักงานทุกคนในองค์กรต้องมี"
                          : s.type === "Managerial"
                            ? "สมรรถนะด้านภาวะผู้นำและการบริหารจัดการ"
                            : "สมรรถนะเฉพาะทางตามสายงานและตำแหน่ง"
                      }
                    >
                      <Badge
                        variant={
                          s.type === "Core" ? "primary" : s.type === "Managerial" ? "warning" : "success"
                        }
                      >
                        {s.type}
                      </Badge>
                    </Tooltip>
                  </TableCell>
                  <TableCell>
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-600">
                          เป้าหมาย: <strong className="text-slate-800">Lv.{s.targetLevel}</strong>
                        </span>
                        <span className={gap < 0 ? "font-bold text-amber-700" : "font-bold text-emerald-700"}>
                          ปัจจุบัน: Lv.{s.actualLevel}
                        </span>
                      </div>
                      {/* 5-step visual level meter */}
                      <div className="grid grid-cols-5 gap-1">
                        {[1, 2, 3, 4, 5].map((lvl) => {
                          const isTarget = lvl === s.targetLevel;
                          const isFilled = lvl <= s.actualLevel;
                          return (
                            <div
                              key={lvl}
                              className={`h-2 rounded-xs transition-colors ${
                                isFilled
                                  ? gap < 0 && lvl > s.actualLevel
                                    ? "bg-amber-300"
                                    : "bg-blue-600"
                                  : "bg-slate-200"
                              } ${isTarget ? "ring-2 ring-indigo-400" : ""}`}
                              title={`Lv.${lvl} ${isTarget ? "(เป้าหมาย)" : ""}`}
                            />
                          );
                        })}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-center">
                    {gap < 0 ? (
                      <Tooltip content="ยังต่ำกว่าเกณฑ์ตำแหน่ง ควรพัฒนาเพิ่มเติมผ่านแผน IDP หรือคอร์ส LMS">
                        <Badge variant="warning">{gap} ระดับ (ต้องพัฒนา)</Badge>
                      </Tooltip>
                    ) : gap === 0 ? (
                      <Tooltip content="ผ่านเกณฑ์มาตรฐานประจำตำแหน่งเรียบร้อยแล้ว">
                        <Badge variant="success">ตรงตามเกณฑ์</Badge>
                      </Tooltip>
                    ) : (
                      <Tooltip content={`สูงกว่าเกณฑ์เป้าหมายตำแหน่ง +${gap} ระดับ`}>
                        <Badge variant="primary">+{gap} เกินเกณฑ์</Badge>
                      </Tooltip>
                    )}
                  </TableCell>
                  <TableCell className="text-center">
                    {gap < 0 ? (
                      <Link
                        href="/ess?tab=idp"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline"
                      >
                        <span>เปิดดูแผน IDP</span>
                        <ArrowRight className="h-3 w-3" />
                      </Link>
                    ) : (
                      <span className="text-xs text-slate-500">พร้อมต่อยอด JG-07</span>
                    )}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>
    </div>
  );
}

export function EssIdpPanel({
  items,
  onComplete,
}: {
  items: EssIdpActivity[];
  onComplete: (activityId: string, title: string, reflectionNote?: string, artifactLink?: string) => void;
}) {
  const [completingItem, setCompletingItem] = useState<EssIdpActivity | null>(null);
  const [reflectionNote, setReflectionNote] = useState("");
  const [artifactLink, setArtifactLink] = useState("");

  const completedCount = items.filter((i) => i.status === "done").length;
  const overallPct = items.length
    ? Math.round(items.reduce((s, i) => s + i.progress, 0) / items.length)
    : 0;

  const handleOpenComplete = (item: EssIdpActivity) => {
    setCompletingItem(item);
    setReflectionNote("");
    setArtifactLink("");
  };

  const handleConfirmDone = () => {
    if (!completingItem) return;
    onComplete(completingItem.id, completingItem.title, reflectionNote, artifactLink);
    setCompletingItem(null);
  };

  return (
    <div className="space-y-4">
      {/* 70-20-10 Learning Framework Banner */}
      <div className="rounded-2xl border border-indigo-200/80 bg-gradient-to-r from-purple-50/70 via-indigo-50/50 to-blue-50/70 p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-slate-900">
                กรอบการพัฒนารายบุคคล 70-20-10 (IDP Framework)
              </span>
              <Badge variant="primary">เป้าหมาย JG-07</Badge>
            </div>
            <p className="mt-0.5 text-xs text-slate-600">
              70% งานจริง/โปรเจกต์ • 20% โค้ชชิ่ง/พี่เลี้ยง • 10% อบรม/LMS เพื่อพัฒนาสู่ Engineering Team Lead
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="rounded-xl border border-slate-200/80 bg-white/90 px-3 py-1.5 text-right shadow-2xs">
              <div className="text-[11px] text-slate-500">ความสำเร็จภาพรวม</div>
              <div className="text-base font-bold text-purple-600">{overallPct}%</div>
            </div>
            <div className="rounded-xl border border-slate-200/80 bg-white/90 px-3 py-1.5 text-right shadow-2xs">
              <div className="text-[11px] text-slate-500">กิจกรรมที่สำเร็จ</div>
              <div className="text-base font-bold text-emerald-600">
                {completedCount} / {items.length}
              </div>
            </div>
          </div>
        </div>
      </div>

      <TableContainer>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[34%]">รหัส / กิจกรรมพัฒนา (IDP)</TableHead>
              <TableHead className="w-[16%] text-center">รูปแบบ 70-20-10</TableHead>
              <TableHead className="w-[18%]">ความคืบหน้า</TableHead>
              <TableHead className="w-[12%] text-center">กำหนดเสร็จ</TableHead>
              <TableHead className="w-[10%] text-center">สถานะ</TableHead>
              <TableHead className="w-[10%] text-center">จัดการ</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map((item) => (
              <TableRow key={item.id}>
                <TableCell>
                  <span className="inline-block rounded-md bg-[#F3F0FF] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#7C6CF6]">
                    {item.code}
                  </span>
                  <div className="mt-1 font-semibold text-[#1E293B]">{item.title}</div>
                </TableCell>
                <TableCell className="text-center">
                  <Tooltip
                    content={
                      item.method.startsWith("70%")
                        ? "เรียนรู้จากการลงมือปฏิบัติจริงในงานและโปรเจกต์"
                        : item.method.startsWith("20%")
                          ? "เรียนรู้จากการโค้ชชิ่งและพี่เลี้ยง (Mentoring)"
                          : "เรียนรู้ผ่านหลักสูตรฝึกอบรมและคอร์ส LMS"
                    }
                  >
                    <Badge
                      variant={
                        item.method.startsWith("70%")
                          ? "primary"
                          : item.method.startsWith("20%")
                            ? "warning"
                            : "success"
                      }
                    >
                      {item.method}
                    </Badge>
                  </Tooltip>
                </TableCell>
                <TableCell>
                  <Tooltip className="block w-full" content={`ความคืบหน้ากิจกรรม ${item.progress}%`}>
                    <div className="space-y-1.5">
                      <div className="text-right text-xs font-semibold text-[#1E293B]">
                        {item.progress}%
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-[#EEF2F6]">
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
                <TableCell className="text-center text-xs text-[#64748B]">{item.dueDate}</TableCell>
                <TableCell className="text-center">
                  <Tooltip
                    content={
                      item.status === "done"
                        ? "ดำเนินกิจกรรมพัฒนาเสร็จสมบูรณ์แล้ว"
                        : "อยู่ระหว่างดำเนินการตามแผน IDP"
                    }
                  >
                    <Badge variant={item.status === "done" ? "success" : "primary"} dot>
                      {item.status === "done" ? "เสร็จสิ้น" : "กำลังทำ"}
                    </Badge>
                  </Tooltip>
                </TableCell>
                <TableCell>
                  <div className="flex items-center justify-center">
                    {item.status !== "done" ? (
                      <Tooltip content="บันทึกผลการเรียนรู้และยืนยันว่าทำกิจกรรมเสร็จสมบูรณ์แล้ว">
                        <Button
                          size="sm"
                          variant="primary"
                          leftIcon={<CheckCircle2 className="h-3.5 w-3.5" />}
                          onClick={() => handleOpenComplete(item)}
                          className="w-[100px] justify-center"
                        >
                          เสร็จสิ้น
                        </Button>
                      </Tooltip>
                    ) : (
                      <span className="inline-flex w-[100px] items-center justify-center text-xs font-semibold text-emerald-600">
                        สำเร็จแล้ว
                      </span>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Complete IDP Modal with Reflection Note */}
      <Modal
        open={Boolean(completingItem)}
        onClose={() => setCompletingItem(null)}
        title="บันทึกผลการทำกิจกรรม IDP เสร็จสมบูรณ์"
        description={completingItem ? `${completingItem.code}: ${completingItem.title}` : undefined}
        size="md"
        footer={
          <>
            <Button variant="outline" onClick={() => setCompletingItem(null)}>
              ยกเลิก
            </Button>
            <Button
              variant="primary"
              leftIcon={<CheckCircle2 className="h-4 w-4" />}
              onClick={handleConfirmDone}
            >
              ยืนยันกิจกรรมเสร็จสิ้น
            </Button>
          </>
        }
      >
        {completingItem && (
          <div className="space-y-4">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-700">
              หมวดหมู่การเรียนรู้: <strong>{completingItem.method}</strong> • กำหนดเสร็จ:{" "}
              <strong>{completingItem.dueDate}</strong>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-900">
                สิ่งที่ได้เรียนรู้และผลลัพธ์จากการลงมือทำ (Key Learnings & Outcomes)
              </label>
              <textarea
                rows={3}
                className="w-full rounded-xl border border-slate-200 p-2.5 text-xs text-slate-800 placeholder-slate-400 focus:border-blue-500 focus:outline-hidden"
                placeholder="ระบุความรู้ ทักษะใหม่ หรือผลงานที่ได้ส่งมอบจากการทำกิจกรรมพัฒนาในรอบนี้..."
                value={reflectionNote}
                onChange={(e) => setReflectionNote(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-900">
                หลักฐาน / ลิงก์เอกสารอ้างอิง (Optional)
              </label>
              <Input
                placeholder="เช่น ลิงก์เอกสารสรุป, สไลด์นำเสนอ, หรือหลักฐานการโค้ชชิ่ง..."
                value={artifactLink}
                onChange={(e) => setArtifactLink(e.target.value)}
              />
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
