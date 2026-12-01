"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  AlertTriangle,
  Award,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  FileCheck2,
  FileQuestion,
  FolderOpen,
  HelpCircle,
  Layers,
  Lightbulb,
  Pencil,
  PlayCircle,
  Plus,
  RotateCcw,
  Search,
  ShieldCheck,
  Shuffle,
  Sparkles,
  Timer,
  Trash2,
  X,
  XCircle,
} from "lucide-react";
import {
  Badge,
  Button,
  EmptyState,
  Input,
  Modal,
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
import { useLayout } from "@/context/LayoutContext";
import {
  COURSE_DEFAULT_CATEGORY,
  KNOWLEDGE_CATEGORIES,
  type OnlineAssessmentItem,
  type QuestionBankItem,
  type QuestionDifficulty,
} from "@/data/mock/lmsAssessment";

interface OnlineAssessmentPanelProps {
  items: OnlineAssessmentItem[];
  onChange: (items: OnlineAssessmentItem[]) => void;
  onNotify: (message: string) => void;
  questions?: QuestionBankItem[];
  onCompleteExam?: (assessment: OnlineAssessmentItem, score: number, passed: boolean) => void;
  onViewCertificates?: () => void;
}

const STANDARD_COURSES = [
  "Generative AI Essentials for Everyday Work",
  "Leadership & Coaching for First-Time Managers",
  "PDPA & Information Security Compliance 2569",
  "HR & Business Data Storytelling with Power BI",
  "OKR & Goal Alignment Mastery",
  "Strategic Business Communication",
];

const DIFFICULTY_META: Record<
  QuestionDifficulty,
  { label: string; variant: "success" | "warning" | "danger" }
> = {
  easy: { label: "ระดับง่าย", variant: "success" },
  medium: { label: "ระดับกลาง", variant: "warning" },
  hard: { label: "ระดับยาก", variant: "danger" },
};

export function OnlineAssessmentPanel({
  items,
  onChange,
  onNotify,
  questions = [],
  onCompleteExam,
  onViewCertificates,
}: OnlineAssessmentPanelProps) {
  const { currentUser } = useLayout();
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");

  // ================= ADMIN CREATE / EDIT MODAL STATE =================
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [courseTitle, setCourseTitle] = useState(STANDARD_COURSES[0]);
  const [category, setCategory] = useState<string>("Digital & AI");
  const [selectedQuestionIds, setSelectedQuestionIds] = useState<string[]>([]);
  const [timeLimitMin, setTimeLimitMin] = useState("30");
  const [passingScore, setPassingScore] = useState("80");

  // Modal sub-tabs: "selected" = ดูข้อสอบในชุดนี้, "bank" = เลือกเพิ่มจากคลังข้อสอบ
  const [modalTab, setModalTab] = useState<"selected" | "bank">("selected");
  const [bankSearch, setBankSearch] = useState("");
  const [bankDiffFilter, setBankDiffFilter] = useState("all");
  const [bankCategoryFilter, setBankCategoryFilter] = useState("match"); // "match" = เฉพาะหมวดหมู่นี้

  // ================= EXAM RUNNER STATE =================
  const [activeExam, setActiveExam] = useState<OnlineAssessmentItem | null>(null);
  const [examQuestions, setExamQuestions] = useState<QuestionBankItem[]>([]);
  const [userAnswers, setUserAnswers] = useState<Record<number, number>>({});
  const [examCurrentIdx, setExamCurrentIdx] = useState(0);
  const [timeLeftSec, setTimeLeftSec] = useState(0);
  const [isExamFinished, setIsExamFinished] = useState(false);
  const [showConfirmSubmit, setShowConfirmSubmit] = useState(false);
  const [examResult, setExamResult] = useState<{
    score: number;
    passed: boolean;
    correctCount: number;
    totalCount: number;
    earnedPoints: number;
    totalPoints: number;
  } | null>(null);

  // Timer Countdown Effect
  useEffect(() => {
    if (!activeExam || isExamFinished || timeLeftSec <= 0) return;

    const timer = setInterval(() => {
      setTimeLeftSec((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleSubmitExam();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [activeExam, isExamFinished, timeLeftSec]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((i) => {
      const itemCat = i.category || COURSE_DEFAULT_CATEGORY[i.courseTitle] || "";
      const matchCat = categoryFilter === "all" || itemCat === categoryFilter;
      const matchSearch =
        !q ||
        i.code.toLowerCase().includes(q) ||
        i.title.toLowerCase().includes(q) ||
        i.courseTitle.toLowerCase().includes(q) ||
        itemCat.toLowerCase().includes(q);
      return matchCat && matchSearch;
    });
  }, [items, search, categoryFilter]);

  // Questions currently selected for the editing assessment
  const selectedQuestions = useMemo(() => {
    return questions.filter((q) => selectedQuestionIds.includes(q.id));
  }, [questions, selectedQuestionIds]);

  const totalSelectedPoints = useMemo(() => {
    return selectedQuestions.reduce((sum, q) => sum + (q.points || 1), 0);
  }, [selectedQuestions]);

  // Available questions in the bank for the "bank" tab (Strict Category Isolation)
  const availableBankQuestions = useMemo(() => {
    const qSearch = bankSearch.trim().toLowerCase();
    return questions.filter((q) => {
      // 1. Category Filter
      if (bankCategoryFilter === "match" && q.category !== category) return false;
      if (
        bankCategoryFilter !== "all" &&
        bankCategoryFilter !== "match" &&
        q.category !== bankCategoryFilter
      ) {
        return false;
      }

      // 2. Difficulty Filter
      if (bankDiffFilter !== "all" && q.difficulty !== bankDiffFilter) return false;

      // 3. Search Keyword
      if (!qSearch) return true;
      return (
        q.code.toLowerCase().includes(qSearch) ||
        q.question.toLowerCase().includes(qSearch) ||
        q.courseTitle.toLowerCase().includes(qSearch) ||
        q.category.toLowerCase().includes(qSearch)
      );
    });
  }, [questions, bankSearch, bankDiffFilter, bankCategoryFilter, category]);

  const openCreate = () => {
    setEditingId(null);
    setTitle("");
    const initialCourse = STANDARD_COURSES[0];
    const initialCat = COURSE_DEFAULT_CATEGORY[initialCourse] || "Digital & AI";
    setCourseTitle(initialCourse);
    setCategory(initialCat);

    // Pick matching questions from Question Bank strictly matching this category
    const matching = questions.filter(
      (q) => q.active && (q.category === initialCat || q.courseTitle === initialCourse)
    );
    const defaultIds =
      matching.length > 0
        ? matching.slice(0, 3).map((q) => q.id)
        : questions.slice(0, 2).map((q) => q.id);

    setSelectedQuestionIds(defaultIds);
    setTimeLimitMin("30");
    setPassingScore("80");
    setModalTab("selected");
    setBankSearch("");
    setBankDiffFilter("all");
    setBankCategoryFilter("match");
    setModalOpen(true);
  };

  const openEdit = (item: OnlineAssessmentItem) => {
    setEditingId(item.id);
    setTitle(item.title);
    setCourseTitle(item.courseTitle);
    const targetCat = item.category || COURSE_DEFAULT_CATEGORY[item.courseTitle] || "Digital & AI";
    setCategory(targetCat);

    // Pick existing questionIds or find matching ones strictly for this category
    let qIds = item.questionIds;
    if (!qIds || qIds.length === 0) {
      const matching = questions.filter(
        (q) => q.active && (q.category === targetCat || q.courseTitle === item.courseTitle)
      );
      qIds =
        matching.length > 0
          ? matching.slice(0, 3).map((q) => q.id)
          : questions.slice(0, 2).map((q) => q.id);
    }
    setSelectedQuestionIds(qIds);
    setTimeLimitMin(String(item.timeLimitMin));
    setPassingScore(String(item.passingScore));
    setModalTab("selected");
    setBankSearch("");
    setBankDiffFilter("all");
    setBankCategoryFilter("match");
    setModalOpen(true);
  };

  const handleToggleQuestionInSet = (questionId: string) => {
    setSelectedQuestionIds((prev) =>
      prev.includes(questionId)
        ? prev.filter((id) => id !== questionId)
        : [...prev, questionId]
    );
  };

  const handleAutoRandomize = () => {
    // STRICT FILTER: Match the knowledge category of this assessment to prevent irrelevant questions!
    let pool = questions.filter((q) => q.active && q.category === category);
    if (pool.length === 0) {
      pool = questions.filter((q) => q.active && q.courseTitle === courseTitle);
    }

    if (pool.length === 0) {
      onNotify(`⚠️ ไม่พบข้อสอบในหมวดหมู่ "${category}" ในคลังข้อสอบ จึงไม่สามารถสุ่มดึงได้ (เพื่อป้องกันข้อสอบไม่เกี่ยวข้อง)`);
      return;
    }

    // Pick up to 5 randomized questions strictly from this category
    const shuffled = [...pool].sort(() => 0.5 - Math.random());
    const pickedIds = shuffled.slice(0, Math.min(5, shuffled.length)).map((q) => q.id);
    setSelectedQuestionIds(pickedIds);
    onNotify(`สุ่มดึงข้อสอบเฉพาะหมวดหมู่ "${category}" จำนวน ${pickedIds.length} ข้อจากคลังเรียบร้อยแล้ว`);
  };

  const handleSave = () => {
    if (!title.trim()) return;
    const finalQuestionCount = Math.max(1, selectedQuestionIds.length);

    if (editingId) {
      onChange(
        items.map((item) =>
          item.id === editingId
            ? {
                ...item,
                title: title.trim(),
                courseTitle: courseTitle.trim() || item.courseTitle,
                category,
                questionIds: selectedQuestionIds,
                questionCount: finalQuestionCount,
                timeLimitMin: Math.max(5, Number(timeLimitMin) || 15),
                passingScore: Math.min(100, Math.max(1, Number(passingScore) || 80)),
              }
            : item
        )
      );
      onNotify(`อัปเดตแบบทดสอบ "${title.trim()}" (หมวด ${category} - ${finalQuestionCount} ข้อ) เรียบร้อยแล้ว`);
    } else {
      const created: OnlineAssessmentItem = {
        id: `ASM-${Date.now()}`,
        code: `EXAM-NEW-${String(items.length + 1).padStart(2, "0")}`,
        title: title.trim(),
        courseTitle: courseTitle.trim() || "หลักสูตรออนไลน์",
        category,
        questionIds: selectedQuestionIds,
        questionCount: finalQuestionCount,
        timeLimitMin: Math.max(5, Number(timeLimitMin) || 15),
        passingScore: Math.min(100, Math.max(1, Number(passingScore) || 80)),
        attemptsCount: 0,
        passRate: 0,
        active: true,
      };
      onChange([created, ...items]);
      onNotify(`สร้างแบบทดสอบออนไลน์ "${created.title}" (หมวด ${category} - ${finalQuestionCount} ข้อ) แล้ว`);
    }
    setModalOpen(false);
  };

  const toggleActive = (id: string) => {
    const target = items.find((i) => i.id === id);
    onChange(items.map((i) => (i.id === id ? { ...i, active: !i.active } : i)));
    if (target) {
      onNotify(`${target.active ? "ปิดรับสอบ" : "เปิดรับสอบ"} "${target.title}" แล้ว`);
    }
  };

  // ================= START EXAM =================
  const startExam = (item: OnlineAssessmentItem) => {
    // 1. Gather questions directly from item.questionIds
    let selected: QuestionBankItem[] = [];
    if (item.questionIds && item.questionIds.length > 0) {
      selected = questions.filter((q) => item.questionIds?.includes(q.id));
    }

    // Fallback if none found
    if (selected.length === 0) {
      selected = questions.filter((q) => q.active && q.courseTitle === item.courseTitle);
    }
    if (selected.length === 0) {
      selected = questions.filter((q) => q.active);
    }

    setActiveExam(item);
    setExamQuestions(selected);
    setUserAnswers({});
    setExamCurrentIdx(0);
    setTimeLeftSec(item.timeLimitMin * 60);
    setIsExamFinished(false);
    setExamResult(null);
    setShowConfirmSubmit(false);
  };

  // ================= SUBMIT EXAM =================
  const handleSubmitExam = () => {
    if (!activeExam || examQuestions.length === 0) return;

    let earned = 0;
    let totalPossible = 0;
    let correctCount = 0;

    examQuestions.forEach((q, idx) => {
      const pts = q.points || 1;
      totalPossible += pts;

      const userChoiceIdx = userAnswers[idx];
      const correctIdx =
        typeof q.answerIndex === "number"
          ? q.answerIndex
          : q.choices?.findIndex((c) => c === q.correctAnswer) ?? 0;

      if (userChoiceIdx === correctIdx) {
        earned += pts;
        correctCount += 1;
      }
    });

    const scorePct = Math.round((earned / totalPossible) * 100);
    const passed = scorePct >= activeExam.passingScore;

    const res = {
      score: scorePct,
      passed,
      correctCount,
      totalCount: examQuestions.length,
      earnedPoints: earned,
      totalPoints: totalPossible,
    };

    setExamResult(res);
    setIsExamFinished(true);
    setShowConfirmSubmit(false);

    // Call End-to-End Persistence callback to update progress & certificates
    if (onCompleteExam) {
      onCompleteExam(activeExam, scorePct, passed);
    }
  };

  const formatTimer = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const secs = sec % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  };

  const answeredCount = Object.keys(userAnswers).length;
  const currentQ = examQuestions[examCurrentIdx];

  return (
    <div className="space-y-4">
      {/* Top action bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2.5">
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="ค้นหารหัส ชื่อแบบทดสอบ หรือหลักสูตร..."
            containerClassName="w-full sm:w-64"
          />
          <Select
            value={categoryFilter}
            onChange={setCategoryFilter}
            options={[
              { value: "all", label: "ทุกหมวดหมู่ความรู้" },
              ...KNOWLEDGE_CATEGORIES.map((cat) => ({ value: cat, label: cat })),
            ]}
            className="w-full sm:w-48"
          />
        </div>
        <Button leftIcon={<Plus className="h-4 w-4" />} onClick={openCreate}>
          + สร้างแบบทดสอบออนไลน์
        </Button>
      </div>

      {/* Assessment Table */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={<FolderOpen className="h-6 w-6" />}
          title="ไม่พบแบบทดสอบออนไลน์"
          description="ลองปรับคำค้นหาใหม่"
        />
      ) : (
        <TableContainer className="rounded-xl border border-[#EEF2F6]">
          <Table>
            <TableHeader className="bg-[#F8FAFC]">
              <TableRow className="hover:bg-transparent">
                <TableHead className="pl-5">รหัส / แบบทดสอบออนไลน์</TableHead>
                <TableHead className="w-36 text-center">ข้อสอบในชุด / เวลา</TableHead>
                <TableHead className="w-28 text-center">เกณฑ์ผ่าน</TableHead>
                <TableHead className="w-44 px-4">สถิติการสอบผ่าน</TableHead>
                <TableHead className="w-20 text-center">เปิดสอบ</TableHead>
                <TableHead className="w-48 pr-5 text-center">จัดการ & เข้าสอบ</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((item) => {
                const actualCount = item.questionIds?.length || item.questionCount;
                return (
                  <TableRow key={item.id} className={!item.active ? "opacity-60" : ""}>
                    <TableCell className="py-3.5 pl-5">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="rounded-md bg-[#F3F0FF] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#7C6CF6]">
                          {item.code}
                        </span>
                        <span className="rounded bg-indigo-50 border border-indigo-200 text-indigo-700 px-2 py-0.5 text-[10px] font-bold">
                          หมวด: {item.category || COURSE_DEFAULT_CATEGORY[item.courseTitle] || "ทั่วไป"}
                        </span>
                      </div>
                      <p className="mt-1 font-semibold text-[#1E293B]">{item.title}</p>
                      <p className="text-xs text-[#94A3B8]">{item.courseTitle}</p>
                    </TableCell>

                    <TableCell className="py-3.5 text-center">
                      <div className="inline-flex items-center gap-1 font-semibold text-xs text-[#1E293B]">
                        <FileQuestion className="h-3.5 w-3.5 text-indigo-600" />
                        <span>{actualCount} ข้อ</span>
                      </div>
                      <p className="mt-0.5 inline-flex items-center gap-1 text-[11px] text-[#94A3B8]">
                        <Clock className="h-3 w-3" />
                        {item.timeLimitMin} นาที
                      </p>
                    </TableCell>

                    <TableCell className="py-3.5 text-center">
                      <Badge variant="primary">≥ {item.passingScore}%</Badge>
                    </TableCell>

                    <TableCell className="py-3.5 px-4">
                      <Tooltip
                        className="block w-full"
                        content={`มีผู้เข้าสอบแล้ว ${item.attemptsCount} ครั้ง • อัตราผ่านเกณฑ์ ${item.passRate}%`}
                      >
                        <div className="w-full cursor-help space-y-1.5">
                          <div className="flex items-center justify-between gap-2 text-xs tabular-nums">
                            <span className="text-[#64748B]">{item.attemptsCount} ครั้ง</span>
                            <span className="font-semibold text-[#1E293B]">{item.passRate}%</span>
                          </div>
                          <div className="h-2 w-full overflow-hidden rounded-full bg-[#EEF2F6]">
                            <div
                              className="h-full rounded-full bg-[#22B89A]"
                              style={{ width: `${item.passRate}%` }}
                            />
                          </div>
                        </div>
                      </Tooltip>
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
                        title={item.active ? "เปิดรับสอบอยู่" : "ปิดรับสอบชั่วคราว"}
                      >
                        <span
                          className={`inline-block h-4.5 w-4.5 rounded-full bg-white shadow-xs transition-transform ${
                            item.active ? "translate-x-5.5" : "translate-x-1"
                          }`}
                        />
                      </button>
                    </TableCell>

                    <TableCell className="py-3.5 pr-5 text-center">
                      <div className="inline-flex items-center justify-center gap-2">
                        <Button
                          size="sm"
                          disabled={!item.active}
                          leftIcon={<FileCheck2 className="h-4 w-4" />}
                          onClick={() => startExam(item)}
                          className="cursor-pointer"
                        >
                          ทำข้อสอบจริง
                        </Button>
                        <Tooltip content="แก้ไขการจัดชุดข้อสอบ & เวลาสอบ">
                          <button
                            type="button"
                            onClick={() => openEdit(item)}
                            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[#64748B] hover:bg-[#EFF6FF] hover:text-[#2563EB] transition-colors"
                          >
                            <Pencil className="h-4 w-4" />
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
      )}

      {/* ================= INTERACTIVE EXAM RUNNER MODAL ================= */}
      <Modal
        open={Boolean(activeExam)}
        onClose={() => {
          if (!isExamFinished && answeredCount > 0) {
            setShowConfirmSubmit(true);
          } else {
            setActiveExam(null);
          }
        }}
        size="xl"
        title={
          isExamFinished
            ? `ผลการประเมินแบบทดสอบออนไลน์: ${activeExam?.title}`
            : `ห้องสอบออนไลน์: ${activeExam?.title}`
        }
        description={
          isExamFinished
            ? "สรุปคะแนน สถานะผ่านเกณฑ์ และตรวจทานเฉลยอย่างละเอียดทุกข้อ"
            : `ผู้เข้าสอบ: ${currentUser?.name || "สมชาย ประเสริฐ"} • เวลาที่กำหนด: ${activeExam?.timeLimitMin} นาที • เกณฑ์ผ่าน: ${activeExam?.passingScore}%`
        }
        footer={
          isExamFinished ? (
            <div className="flex w-full items-center justify-between">
              <span className="text-xs text-[#64748B]">
                ระบบบันทึกคะแนนและปรับปรุงความคืบหน้าการเรียนให้อัตโนมัติแล้ว
              </span>
              <div className="flex items-center gap-2">
                {examResult?.passed && onViewCertificates && (
                  <Button
                    variant="primary"
                    leftIcon={<Award className="h-4 w-4" />}
                    onClick={() => {
                      setActiveExam(null);
                      onViewCertificates();
                    }}
                  >
                    ดูใบประกาศนียบัตรของคุณ
                  </Button>
                )}
                {!examResult?.passed && (
                  <Button
                    variant="primary"
                    leftIcon={<RotateCcw className="h-4 w-4" />}
                    onClick={() => activeExam && startExam(activeExam)}
                  >
                    ลองสอบใหม่อีกครั้ง
                  </Button>
                )}
                <Button variant="outline" onClick={() => setActiveExam(null)}>
                  ปิดหน้าต่าง
                </Button>
              </div>
            </div>
          ) : (
            <div className="flex w-full items-center justify-between">
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={examCurrentIdx <= 0}
                  onClick={() => setExamCurrentIdx((i) => Math.max(0, i - 1))}
                  leftIcon={<ChevronLeft className="h-4 w-4" />}
                >
                  ข้อก่อนหน้า
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={examCurrentIdx >= examQuestions.length - 1}
                  onClick={() =>
                    setExamCurrentIdx((i) => Math.min(examQuestions.length - 1, i + 1))
                  }
                  rightIcon={<ChevronRight className="h-4 w-4" />}
                >
                  ข้อถัดไป
                </Button>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs text-[#64748B]">
                  ตอบแล้ว {answeredCount} จาก {examQuestions.length} ข้อ
                </span>
                <Button
                  variant="primary"
                  leftIcon={<Check className="h-4 w-4" />}
                  onClick={() => setShowConfirmSubmit(true)}
                >
                  ส่งกระดาษคำตอบ
                </Button>
              </div>
            </div>
          )
        }
      >
        {activeExam && !isExamFinished && currentQ && (
          <div className="space-y-4 py-1">
            {/* Countdown Timer & Progress Banner */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-600 text-white font-bold text-xs">
                  {examCurrentIdx + 1}
                </span>
                <div>
                  <span className="text-xs font-bold text-slate-800">
                    ข้อที่ {examCurrentIdx + 1} จาก {examQuestions.length} ข้อ
                  </span>
                  <span className="text-[11px] text-slate-500 block">
                    {currentQ.points || 1} คะแนน • {currentQ.category}
                  </span>
                </div>
              </div>

              {/* Timer */}
              <div
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1 font-mono text-sm font-bold border transition-colors ${
                  timeLeftSec <= 60
                    ? "border-rose-400 bg-rose-50 text-rose-700 animate-pulse"
                    : timeLeftSec <= 180
                    ? "border-amber-400 bg-amber-50 text-amber-800"
                    : "border-slate-300 bg-white text-slate-800"
                }`}
              >
                <Timer className="h-4 w-4" />
                <span>เวลาเหลือ: {formatTimer(timeLeftSec)}</span>
              </div>
            </div>

            {/* Quick Navigation Palette */}
            <div className="flex flex-wrap items-center gap-1.5 p-2 bg-slate-100/70 rounded-xl border border-slate-200">
              <span className="text-[11px] font-semibold text-slate-500 mr-1.5">ข้ามไปข้อ:</span>
              {examQuestions.map((_, qIdx) => {
                const isAnswered = typeof userAnswers[qIdx] === "number";
                const isCurrent = qIdx === examCurrentIdx;
                return (
                  <button
                    key={qIdx}
                    type="button"
                    onClick={() => setExamCurrentIdx(qIdx)}
                    className={`flex h-7 w-7 items-center justify-center rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      isCurrent
                        ? "border-2 border-indigo-600 bg-indigo-600 text-white shadow-xs"
                        : isAnswered
                        ? "border border-emerald-400 bg-emerald-100 text-emerald-900"
                        : "border border-slate-300 bg-white text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    {qIdx + 1}
                  </button>
                );
              })}
            </div>

            {/* Scenario Context (if any) */}
            {currentQ.scenarioContext && (
              <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 space-y-1">
                <span className="text-xs font-bold text-amber-950 flex items-center gap-1.5">
                  <Lightbulb className="h-4 w-4 text-amber-600" />
                  <span>บริบทสถานการณ์จำลอง (Scenario Context):</span>
                </span>
                <p className="text-xs text-amber-900 leading-relaxed">
                  {currentQ.scenarioContext}
                </p>
              </div>
            )}

            {/* Question Text */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
              <h3 className="text-base font-bold text-slate-900 leading-snug">
                {currentQ.question}
              </h3>

              {/* Choices Selection */}
              <div className="space-y-2.5">
                {(currentQ.choices || ["ตัวเลือก 1", "ตัวเลือก 2", "ตัวเลือก 3", "ตัวเลือก 4"]).map(
                  (choiceText, cIdx) => {
                    const isSelected = userAnswers[examCurrentIdx] === cIdx;
                    return (
                      <button
                        key={cIdx}
                        type="button"
                        onClick={() => {
                          setUserAnswers((prev) => ({
                            ...prev,
                            [examCurrentIdx]: cIdx,
                          }));
                        }}
                        className={`flex w-full items-center gap-3.5 rounded-xl border p-3.5 text-left transition-all cursor-pointer ${
                          isSelected
                            ? "border-indigo-600 bg-indigo-50/80 text-indigo-950 font-semibold ring-2 ring-indigo-200 shadow-xs"
                            : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50"
                        }`}
                      >
                        <span
                          className={`flex h-6 w-6 items-center justify-center rounded-full border-2 text-xs font-bold transition-all shrink-0 ${
                            isSelected
                              ? "border-indigo-600 bg-indigo-600 text-white"
                              : "border-slate-300 bg-white text-slate-500"
                          }`}
                        >
                          {String.fromCharCode(65 + cIdx)}
                        </span>
                        <span className="text-xs sm:text-sm leading-relaxed">{choiceText}</span>
                      </button>
                    );
                  }
                )}
              </div>
            </div>
          </div>
        )}

        {/* ================= EXAM RESULTS SCREEN ================= */}
        {activeExam && isExamFinished && examResult && (
          <div className="space-y-5 py-2 max-h-[72vh] overflow-y-auto pr-1">
            {/* Result Hero Banner */}
            <div
              className={`rounded-2xl border-2 p-5 text-center shadow-xs ${
                examResult.passed
                  ? "border-emerald-300 bg-gradient-to-b from-emerald-50 to-emerald-100/60 text-emerald-950"
                  : "border-rose-300 bg-gradient-to-b from-rose-50 to-rose-100/60 text-rose-950"
              }`}
            >
              <div
                className={`mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl shadow-sm ${
                  examResult.passed ? "bg-emerald-600 text-white" : "bg-rose-600 text-white"
                }`}
              >
                {examResult.passed ? <Award className="h-8 w-8" /> : <AlertTriangle className="h-8 w-8" />}
              </div>

              <h3 className="text-lg font-bold">
                {examResult.passed
                  ? "🎉 ยินดีด้วย! คุณสอบผ่านเกณฑ์มาตรฐาน"
                  : "ยังไม่ผ่านเกณฑ์การประเมินรอบนี้"}
              </h3>

              <div className="mt-3 flex flex-wrap items-center justify-center gap-4 text-xs">
                <div className="rounded-xl bg-white/90 border px-3 py-1.5 shadow-2xs">
                  <span className="text-slate-500 block text-[10px]">คะแนนของคุณ</span>
                  <span
                    className={`text-xl font-black ${
                      examResult.passed ? "text-emerald-600" : "text-rose-600"
                    }`}
                  >
                    {examResult.score}%
                  </span>
                </div>
                <div className="rounded-xl bg-white/90 border px-3 py-1.5 shadow-2xs">
                  <span className="text-slate-500 block text-[10px]">เกณฑ์ผ่านขั้นต่ำ</span>
                  <span className="text-xl font-black text-slate-800">
                    {activeExam.passingScore}%
                  </span>
                </div>
                <div className="rounded-xl bg-white/90 border px-3 py-1.5 shadow-2xs">
                  <span className="text-slate-500 block text-[10px]">ตอบถูก</span>
                  <span className="text-xl font-black text-indigo-600">
                    {examResult.correctCount} / {examResult.totalCount} ข้อ
                  </span>
                </div>
              </div>

              <p className="mt-3 text-xs text-slate-600 max-w-md mx-auto">
                {examResult.passed
                  ? `ระบบได้บันทึกคะแนนสอบ ${examResult.score}% เข้าสู่ทะเบียนการเรียน และออกใบประกาศนียบัตรอย่างเป็นทางการให้คุณแล้ว`
                  : `คะแนนของคุณยังไม่ถึงเกณฑ์ ${activeExam.passingScore}% สามารถทบทวนเฉลยด้านล่างแล้วกด "ลองสอบใหม่อีกครั้ง" เพื่อปรับปรุงผลสอบ`}
              </p>
            </div>

            {/* Detailed Questions Review */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-slate-800 flex items-center gap-1.5 border-b pb-2">
                <FileCheck2 className="h-4 w-4 text-indigo-600" />
                <span>ตรวจทานคำตอบและคำอธิบายเฉลยทุกข้อ ({examQuestions.length} ข้อ)</span>
              </h4>

              <div className="space-y-3">
                {examQuestions.map((q, idx) => {
                  const userChoiceIdx = userAnswers[idx];
                  const correctIdx =
                    typeof q.answerIndex === "number"
                      ? q.answerIndex
                      : q.choices?.findIndex((c) => c === q.correctAnswer) ?? 0;
                  const isCorrect = userChoiceIdx === correctIdx;

                  return (
                    <div
                      key={idx}
                      className={`rounded-xl border p-4 space-y-3 shadow-2xs ${
                        isCorrect
                          ? "border-emerald-200 bg-emerald-50/30"
                          : "border-rose-200 bg-rose-50/30"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span
                            className={`flex h-6 w-6 items-center justify-center rounded-lg text-xs font-bold text-white shrink-0 ${
                              isCorrect ? "bg-emerald-600" : "bg-rose-600"
                            }`}
                          >
                            {idx + 1}
                          </span>
                          <span className="font-bold text-xs sm:text-sm text-slate-900 leading-snug">
                            {q.question}
                          </span>
                        </div>
                        <Badge variant={isCorrect ? "success" : "danger"}>
                          {isCorrect ? "✓ ถูกต้อง (+1 คะแนน)" : "✗ ไม่ถูกต้อง (0 คะแนน)"}
                        </Badge>
                      </div>

                      {/* User's choice vs Correct choice */}
                      <div className="space-y-1.5 pt-1 text-xs">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-slate-500 w-24 shrink-0">คำตอบของคุณ:</span>
                          <span
                            className={`font-semibold px-2 py-0.5 rounded-md ${
                              isCorrect
                                ? "bg-emerald-100 text-emerald-950"
                                : "bg-rose-100 text-rose-950"
                            }`}
                          >
                            {typeof userChoiceIdx === "number" && q.choices?.[userChoiceIdx]
                              ? `${String.fromCharCode(65 + userChoiceIdx)}. ${q.choices[userChoiceIdx]}`
                              : "(ยังไม่ได้ตอบข้อนี้)"}
                          </span>
                        </div>

                        {!isCorrect && (
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-slate-500 w-24 shrink-0">เฉลยที่ถูกต้อง:</span>
                            <span className="font-semibold text-emerald-900 bg-emerald-100 px-2 py-0.5 rounded-md">
                              {q.choices?.[correctIdx]
                                ? `${String.fromCharCode(65 + correctIdx)}. ${q.choices[correctIdx]}`
                                : q.correctAnswer}
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Explanation */}
                      {q.explanation && (
                        <div className="rounded-lg border border-blue-200 bg-blue-50/70 p-2.5 text-xs text-blue-950">
                          <span className="font-bold block mb-0.5 flex items-center gap-1 text-blue-900">
                            <Lightbulb className="h-3.5 w-3.5" />
                            <span>คำอธิบายเฉลยและเหตุผล:</span>
                          </span>
                          <span className="text-[11px] leading-relaxed text-blue-900">
                            {q.explanation}
                          </span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* ================= CONFIRM SUBMIT MODAL ================= */}
      <Modal
        open={showConfirmSubmit}
        onClose={() => setShowConfirmSubmit(false)}
        title="ยืนยันการส่งกระดาษคำตอบ"
        size="sm"
        footer={
          <>
            <Button variant="outline" onClick={() => setShowConfirmSubmit(false)}>
              กลับไปทำต่อ
            </Button>
            <Button variant="primary" onClick={handleSubmitExam}>
              ยืนยันส่งข้อสอบ
            </Button>
          </>
        }
      >
        <div className="space-y-3 py-1">
          <p className="text-xs sm:text-sm text-slate-700">
            คุณได้ตอบคำถามไปแล้ว{" "}
            <strong className="text-indigo-600 font-bold">{answeredCount}</strong> จาก{" "}
            <strong>{examQuestions.length}</strong> ข้อ
          </p>
          {answeredCount < examQuestions.length && (
            <div className="rounded-lg border border-amber-200 bg-amber-50 p-2.5 text-xs text-amber-800">
              ⚠️ ยังมีคำถามที่ยังไม่ได้ตอบอีก {examQuestions.length - answeredCount} ข้อ
              ต้องการส่งกระดาษคำตอบทันทีหรือไม่?
            </div>
          )}
        </div>
      </Modal>

      {/* ================= ADMIN CREATE / EDIT MODAL (REAL QUESTION ASSEMBLY BUILDER) ================= */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        size="xl"
        title={editingId ? "แก้ไขการจัดชุดข้อสอบ & แบบทดสอบออนไลน์" : "สร้างแบบทดสอบออนไลน์ใหม่"}
        description="เลือกข้อสอบจริงจากคลังข้อสอบ (Question Bank), กำหนดเกณฑ์ผ่าน และระยะเวลาสอบ"
        footer={
          <div className="flex w-full items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="rounded-lg bg-indigo-50 border border-indigo-200 px-2.5 py-1 text-xs font-bold text-indigo-900">
                เลือกแล้ว: {selectedQuestionIds.length} ข้อ
              </span>
              <span className="rounded-lg bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-xs font-bold text-emerald-900">
                รวม: {totalSelectedPoints} คะแนน
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" onClick={() => setModalOpen(false)}>
                ยกเลิก
              </Button>
              <Button
                disabled={!title.trim() || selectedQuestionIds.length === 0}
                onClick={handleSave}
              >
                {editingId ? "บันทึกการจัดชุดข้อสอบ" : "สร้างแบบทดสอบ"}
              </Button>
            </div>
          </div>
        }
      >
        <div className="space-y-5 py-1 max-h-[72vh] overflow-y-auto pr-1">
          {/* SECTION 1: GENERAL METADATA */}
          <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
            <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5 border-b border-slate-200 pb-2">
              <FileQuestion className="h-4 w-4 text-[#2563EB]" />
              <span>1. ข้อมูลทั่วไปของแบบทดสอบ</span>
            </span>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <Input
                label="ชื่อแบบทดสอบ *"
                placeholder="เช่น แบบทดสอบวัดผลปลายภาค: Generative AI"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
              <Select
                label="หลักสูตรที่เชื่อมโยง *"
                value={courseTitle}
                onChange={(c) => {
                  setCourseTitle(c);
                  const autoCat = COURSE_DEFAULT_CATEGORY[c];
                  if (autoCat) setCategory(autoCat);
                }}
                options={STANDARD_COURSES.map((c) => ({ value: c, label: c }))}
              />
              <Select
                label="หมวดหมู่ความรู้ (Knowledge Category) *"
                value={category}
                onChange={(cat) => setCategory(cat)}
                options={KNOWLEDGE_CATEGORIES.map((c) => ({ value: c, label: c }))}
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <Input
                label="เวลาสอบ (นาที)"
                type="number"
                min={5}
                max={180}
                value={timeLimitMin}
                onChange={(e) => setTimeLimitMin(e.target.value)}
              />
              <Input
                label="เกณฑ์ผ่าน (%)"
                type="number"
                min={1}
                max={100}
                value={passingScore}
                onChange={(e) => setPassingScore(e.target.value)}
              />
              <div>
                <label className="text-xs font-bold text-[#0F172A] block mb-1">
                  จำนวนข้อสอบในชุด (คำนวณจริง)
                </label>
                <div className="flex h-10 w-full items-center rounded-xl border border-[#CBD5E1] bg-white px-3 text-sm font-bold text-indigo-700">
                  {selectedQuestionIds.length} ข้อ ({totalSelectedPoints} คะแนน)
                </div>
              </div>
            </div>
          </div>

          {/* SECTION 2: QUESTION ASSEMBLY BUILDER */}
          <div className="space-y-3 rounded-xl border-2 border-indigo-200 bg-indigo-50/30 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-indigo-200 pb-3">
              <div className="flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-indigo-600 text-white font-bold text-xs">
                  2
                </span>
                <div>
                  <h4 className="text-xs font-bold text-[#0F172A] sm:text-sm flex items-center gap-2">
                    <span>การจัดชุดข้อสอบ (Question Assembly)</span>
                    <span className="rounded-full bg-indigo-100 border border-indigo-300 px-2 py-0.5 text-[10px] font-bold text-indigo-800">
                      ดึงจากคลังข้อสอบจริง
                    </span>
                  </h4>
                  <p className="text-[11px] text-[#64748B]">
                    เลือกข้อสอบมาตรฐานจากคลังข้อสอบ (Question Bank) เข้าสู่ชุดนี้ หรือใช้ระบบสุ่มดึงอัตโนมัติ
                  </p>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleAutoRandomize}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-300 bg-white px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-50 transition-colors cursor-pointer shadow-2xs"
                  title={`สุ่มดึงข้อสอบจากคลังเฉพาะหมวด ${category} เพื่อป้องกันข้อสอบไม่เกี่ยวข้อง`}
                >
                  <Shuffle className="h-3.5 w-3.5 text-indigo-600" />
                  <span>🎲 สุ่มดึงเฉพาะหมวด &quot;{category}&quot;</span>
                </button>
              </div>
            </div>

            {/* Modal Tabs: "selected" vs "bank" */}
            <div className="flex border-b border-indigo-200">
              <button
                type="button"
                onClick={() => setModalTab("selected")}
                className={`flex items-center gap-2 border-b-2 px-4 py-2 text-xs font-bold cursor-pointer transition-colors ${
                  modalTab === "selected"
                    ? "border-indigo-600 text-indigo-700 bg-white/60 rounded-t-lg"
                    : "border-transparent text-slate-500 hover:text-slate-800"
                }`}
              >
                <FileCheck2 className="h-4 w-4" />
                <span>ข้อสอบในชุดนี้ ({selectedQuestionIds.length})</span>
              </button>
              <button
                type="button"
                onClick={() => setModalTab("bank")}
                className={`flex items-center gap-2 border-b-2 px-4 py-2 text-xs font-bold cursor-pointer transition-colors ${
                  modalTab === "bank"
                    ? "border-indigo-600 text-indigo-700 bg-white/60 rounded-t-lg"
                    : "border-transparent text-slate-500 hover:text-slate-800"
                }`}
              >
                <Layers className="h-4 w-4" />
                <span>เลือกเพิ่มจากคลังข้อสอบ ({questions.length})</span>
              </button>
            </div>

            {/* TAB 1: SELECTED QUESTIONS IN THIS ASSESSMENT */}
            {modalTab === "selected" && (
              <div className="space-y-3 pt-1">
                {selectedQuestions.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-indigo-300 bg-white p-6 text-center text-xs text-slate-600 space-y-2">
                    <p className="font-semibold text-slate-800">
                      ยังไม่มีข้อสอบในชุดนี้
                    </p>
                    <p className="text-[11px] text-slate-500">
                      กรุณากดสลับไปที่แท็บ <strong>&quot;เลือกเพิ่มจากคลังข้อสอบ&quot;</strong> หรือกดปุ่ม <strong>&quot;สุ่มดึงจากคลัง&quot;</strong> ด้านบน
                    </p>
                    <div className="pt-2">
                      <Button
                        size="sm"
                        leftIcon={<Plus className="h-3.5 w-3.5" />}
                        onClick={() => setModalTab("bank")}
                      >
                        เปิดคลังข้อสอบเพื่อเลือก
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {selectedQuestions.map((q, idx) => (
                      <div
                        key={q.id}
                        className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-2 shadow-2xs hover:border-indigo-200 transition-colors"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="flex h-5 w-5 items-center justify-center rounded-md bg-indigo-600 text-white font-bold text-[10px]">
                              {idx + 1}
                            </span>
                            <span className="font-mono text-xs font-bold text-indigo-700">
                              {q.code}
                            </span>
                            <Badge variant={DIFFICULTY_META[q.difficulty].variant}>
                              {DIFFICULTY_META[q.difficulty].label}
                            </Badge>
                            <span className="rounded bg-indigo-50 border border-indigo-200 text-indigo-700 px-1.5 py-0.5 text-[10px] font-bold">
                              {q.category}
                            </span>
                            <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600">
                              {q.type}
                            </span>
                            <span className="rounded bg-emerald-50 text-emerald-800 border border-emerald-200 px-1.5 py-0.5 text-[10px] font-bold">
                              {q.points || 1} คะแนน
                            </span>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleToggleQuestionInSet(q.id)}
                            className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold text-rose-600 hover:bg-rose-50 cursor-pointer transition-colors"
                            title="นำข้อนี้ออกจากชุด"
                          >
                            <Trash2 className="h-3 w-3" />
                            <span>ลบออกจากชุด</span>
                          </button>
                        </div>

                        <p className="font-semibold text-xs text-slate-900 leading-snug">
                          {q.question}
                        </p>

                        {/* Choices Preview */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-1 text-[11px]">
                          {(q.choices || [q.correctAnswer]).map((c, cIdx) => {
                            const isAnswer = c === q.correctAnswer;
                            return (
                              <div
                                key={cIdx}
                                className={`flex items-center gap-1.5 rounded-md px-2 py-1 border ${
                                  isAnswer
                                    ? "border-emerald-300 bg-emerald-50 text-emerald-950 font-semibold"
                                    : "border-slate-100 bg-slate-50 text-slate-600"
                                }`}
                              >
                                <span className="font-bold text-[10px]">
                                  {String.fromCharCode(65 + cIdx)}.
                                </span>
                                <span className="truncate">{c}</span>
                                {isAnswer && (
                                  <span className="ml-auto text-[10px] text-emerald-700 font-bold shrink-0">
                                    ✓ เฉลย
                                  </span>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB 2: PICK FROM QUESTION BANK */}
            {modalTab === "bank" && (
              <div className="space-y-3 pt-1">
                {/* Bank filters */}
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white border border-slate-200 p-2.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="relative">
                      <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
                      <input
                        type="text"
                        placeholder="ค้นหาโจทย์ หรือรหัสในคลัง..."
                        className="h-8 w-52 rounded-lg border border-slate-200 pl-8 pr-3 text-xs focus:border-indigo-500 focus:outline-hidden"
                        value={bankSearch}
                        onChange={(e) => setBankSearch(e.target.value)}
                      />
                    </div>
                    <select
                      className={`h-8 rounded-lg border px-2.5 text-xs font-semibold focus:outline-hidden ${
                        bankCategoryFilter === "match"
                          ? "border-indigo-400 bg-indigo-50/70 text-indigo-900"
                          : "border-slate-200 text-slate-700 bg-white"
                      }`}
                      value={bankCategoryFilter}
                      onChange={(e) => setBankCategoryFilter(e.target.value)}
                      title="เลือกหมวดหมู่ความรู้เพื่อแยกข้อสอบและป้องกันข้อสอบที่ไม่เกี่ยวข้อง"
                    >
                      <option value="match">🎯 เฉพาะหมวด: {category} (ป้องกันข้อสอบไม่เกี่ยว)</option>
                      <option value="all">ทุกหมวดหมู่ความรู้</option>
                      {KNOWLEDGE_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          หมวด: {cat}
                        </option>
                      ))}
                    </select>
                    <select
                      className="h-8 rounded-lg border border-slate-200 px-2.5 text-xs text-slate-700 focus:border-indigo-500 focus:outline-hidden"
                      value={bankDiffFilter}
                      onChange={(e) => setBankDiffFilter(e.target.value)}
                    >
                      <option value="all">ทุกระดับความยาก</option>
                      <option value="easy">ระดับง่าย</option>
                      <option value="medium">ระดับกลาง</option>
                      <option value="hard">ระดับยาก</option>
                    </select>
                  </div>
                  <span className="text-[11px] font-medium text-slate-500">
                    พบข้อสอบในคลัง {availableBankQuestions.length} ข้อ
                  </span>
                </div>

                {/* Bank Question List */}
                <div className="space-y-2 max-h-[320px] overflow-y-auto pr-1">
                  {availableBankQuestions.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/50 p-6 text-center text-xs text-slate-500 space-y-1.5">
                      <p className="font-semibold text-slate-700">ไม่พบข้อสอบที่ตรงกับหมวดหมู่นี้</p>
                      <p className="text-[11px]">
                        ลองปรับตัวกรองหมวดหมู่ความรู้เป็น &quot;ทุกหมวดหมู่ความรู้&quot; หรือเพิ่มคำถามในหมวดนี้ในคลังข้อสอบ
                      </p>
                    </div>
                  ) : (
                    availableBankQuestions.map((q) => {
                      const isSelected = selectedQuestionIds.includes(q.id);
                      return (
                        <div
                          key={q.id}
                          onClick={() => handleToggleQuestionInSet(q.id)}
                          className={`flex items-start justify-between gap-3 rounded-xl border p-3 cursor-pointer transition-all ${
                            isSelected
                              ? "border-indigo-400 bg-indigo-50/70 ring-1 ring-indigo-200 shadow-2xs"
                              : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50"
                          }`}
                        >
                          <div className="flex items-start gap-2.5">
                            <input
                              type="checkbox"
                              checked={isSelected}
                              onChange={() => {}} // handled by parent onClick
                              className="mt-1 h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                            />
                            <div>
                              <div className="flex flex-wrap items-center gap-1.5 mb-1">
                                <span className="font-mono text-[11px] font-bold text-indigo-700">
                                  {q.code}
                                </span>
                                <Badge variant={DIFFICULTY_META[q.difficulty].variant}>
                                  {DIFFICULTY_META[q.difficulty].label}
                                </Badge>
                                <span className="rounded bg-indigo-50 border border-indigo-200 text-indigo-700 px-1.5 py-0.5 text-[10px] font-bold">
                                  {q.category}
                                </span>
                                {q.category !== category && (
                                  <span className="rounded bg-amber-50 border border-amber-200 text-amber-800 px-1.5 py-0.5 text-[10px] font-medium">
                                    ต่างหมวด
                                  </span>
                                )}
                                <span className="text-[10px] text-slate-500">
                                  {q.courseTitle}
                                </span>
                                <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-1 rounded border border-emerald-200">
                                  {q.points || 1} คะแนน
                                </span>
                              </div>
                              <p className="text-xs font-semibold text-slate-900 leading-snug">
                                {q.question}
                              </p>
                            </div>
                          </div>

                          <span
                            className={`rounded-md px-2 py-1 text-[11px] font-bold shrink-0 transition-colors ${
                              isSelected
                                ? "bg-emerald-600 text-white"
                                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                            }`}
                          >
                            {isSelected ? "✓ อยู่ในชุดแล้ว" : "+ เพิ่มเข้าชุด"}
                          </span>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </Modal>
    </div>
  );
}
