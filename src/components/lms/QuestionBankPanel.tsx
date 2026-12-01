"use client";

import { useMemo, useState } from "react";
import {
  Award,
  BookOpen,
  Check,
  CheckCircle2,
  Eye,
  FileQuestion,
  FileText,
  FolderOpen,
  HelpCircle,
  Lightbulb,
  Pencil,
  Plus,
  Sparkles,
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
  COURSE_DEFAULT_CATEGORY,
  KNOWLEDGE_CATEGORIES,
  type QuestionBankItem,
  type QuestionDifficulty,
  type QuestionType,
} from "@/data/mock/lmsAssessment";

interface QuestionBankPanelProps {
  items: QuestionBankItem[];
  onChange: (items: QuestionBankItem[]) => void;
  onNotify: (message: string) => void;
}

const PAGE_SIZE = 6;

const DIFFICULTY_META: Record<
  QuestionDifficulty,
  { label: string; variant: "success" | "warning" | "danger"; hint: string }
> = {
  easy: { label: "ระดับง่าย", variant: "success", hint: "วัดความเข้าใจพื้นฐานและคำนิยามสำคัญ" },
  medium: { label: "ระดับกลาง", variant: "warning", hint: "วัดการประยุกต์ใช้ในสถานการณ์ทำงานจริง" },
  hard: { label: "ระดับยาก", variant: "danger", hint: "วัดการวิเคราะห์เชิงลึกและการตัดสินใจ" },
};

const STANDARD_COURSES = [
  "Generative AI Essentials for Everyday Work",
  "Leadership & Coaching for First-Time Managers",
  "PDPA & Information Security Compliance 2569",
  "HR & Business Data Storytelling with Power BI",
  "OKR & Goal Alignment Mastery",
  "Strategic Business Communication",
];

const CATEGORY_OPTIONS = KNOWLEDGE_CATEGORIES.map((c) => ({ value: c, label: c }));

export function QuestionBankPanel({ items, onChange, onNotify }: QuestionBankPanelProps) {
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [diffFilter, setDiffFilter] = useState<"all" | QuestionDifficulty>("all");
  const [typeFilter, setTypeFilter] = useState<"all" | QuestionType>("all");
  const [page, setPage] = useState(1);

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<QuestionBankItem | null>(null);
  const [previewTarget, setPreviewTarget] = useState<QuestionBankItem | null>(null);

  // Form Fields
  const [question, setQuestion] = useState("");
  const [courseTitle, setCourseTitle] = useState(STANDARD_COURSES[0]);
  const [category, setCategory] = useState("Digital & AI");
  const [type, setType] = useState<QuestionType>("Multiple Choice");
  const [difficulty, setDifficulty] = useState<QuestionDifficulty>("medium");
  const [points, setPoints] = useState(1);
  const [scenarioContext, setScenarioContext] = useState("");
  const [choices, setChoices] = useState<string[]>([
    "ตัวเลือกที่ 1 (ถูกต้อง)",
    "ตัวเลือกที่ 2",
    "ตัวเลือกที่ 3",
    "ตัวเลือกที่ 4",
  ]);
  const [answerIndex, setAnswerIndex] = useState(0);
  const [correctAnswer, setCorrectAnswer] = useState("");
  const [explanation, setExplanation] = useState("");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      const matchDiff = diffFilter === "all" || item.difficulty === diffFilter;
      const matchType = typeFilter === "all" || item.type === typeFilter;
      const matchCat = categoryFilter === "all" || item.category === categoryFilter;
      const matchQuery =
        !q ||
        item.code.toLowerCase().includes(q) ||
        item.question.toLowerCase().includes(q) ||
        item.courseTitle.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return matchDiff && matchType && matchCat && matchQuery;
    });
  }, [items, search, diffFilter, typeFilter, categoryFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paged = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const openCreate = () => {
    setEditingId(null);
    setQuestion("");
    const initialCourse = STANDARD_COURSES[0];
    setCourseTitle(initialCourse);
    setCategory(COURSE_DEFAULT_CATEGORY[initialCourse] || "Digital & AI");
    setType("Multiple Choice");
    setDifficulty("medium");
    setPoints(1);
    setScenarioContext("");
    setChoices([
      "ลดความกำกวมและได้คำตอบตรงบริบทพร้อมใช้งานทันที",
      "ลดระยะเวลาที่ AI ต้องใช้ในการประมวลผลเซิร์ฟเวอร์",
      "ทำให้ AI ไม่ต้องเชื่อมต่อเครือข่ายอินเทอร์เน็ต",
      "จำกัดให้ AI ตอบเฉพาะภาษาอังกฤษเท่านั้น",
    ]);
    setAnswerIndex(0);
    setCorrectAnswer("ลดความกำกวมและได้คำตอบตรงบริบทพร้อมใช้งานทันที");
    setExplanation("การระบุ Role, Context, Task, และ Format ช่วยให้โมเดลจำกัดขอบเขตและให้คำตอบที่ถูกต้องตรงประเด็น");
    setModalOpen(true);
  };

  const openEdit = (item: QuestionBankItem) => {
    setEditingId(item.id);
    setQuestion(item.question);
    setCourseTitle(item.courseTitle);
    setCategory(item.category);
    setType(item.type);
    setDifficulty(item.difficulty);
    setPoints(item.points || 1);
    setScenarioContext(item.scenarioContext || "");

    const itemChoices =
      item.choices && item.choices.length > 0
        ? item.choices
        : item.type === "True/False"
        ? ["ถูก (True)", "ผิด (False)"]
        : [item.correctAnswer, "ตัวเลือกหลอกที่ 1", "ตัวเลือกหลอกที่ 2", "ตัวเลือกหลอกที่ 3"];
    setChoices(itemChoices);

    const targetIdx =
      typeof item.answerIndex === "number"
        ? item.answerIndex
        : itemChoices.findIndex((c) => c === item.correctAnswer);
    setAnswerIndex(targetIdx >= 0 ? targetIdx : 0);
    setCorrectAnswer(item.correctAnswer);
    setExplanation(item.explanation || "");
    setModalOpen(true);
  };

  const handleTypeChange = (newType: QuestionType) => {
    setType(newType);
    if (newType === "True/False") {
      setChoices(["ถูก (True)", "ผิด (False)"]);
      setAnswerIndex(0);
    } else if (choices.length < 3) {
      setChoices([
        "ตัวเลือกที่ 1 (ถูกต้อง)",
        "ตัวเลือกที่ 2",
        "ตัวเลือกที่ 3",
        "ตัวเลือกที่ 4",
      ]);
      setAnswerIndex(0);
    }
  };

  const handleSave = () => {
    if (!question.trim()) return;

    const finalAnswer =
      type === "True/False"
        ? answerIndex === 0
          ? "ถูก (True)"
          : "ผิด (False)"
        : choices[answerIndex] || correctAnswer || "คำตอบที่ถูกต้อง";

    const finalChoices =
      type === "True/False"
        ? ["ถูก (True)", "ผิด (False)"]
        : choices.map((c) => c.trim()).filter(Boolean);

    if (editingId) {
      onChange(
        items.map((item) =>
          item.id === editingId
            ? {
                ...item,
                question: question.trim(),
                courseTitle: courseTitle.trim() || item.courseTitle,
                category,
                type,
                difficulty,
                points: Number(points) || 1,
                scenarioContext: type === "Scenario" ? scenarioContext.trim() : undefined,
                choices: finalChoices,
                answerIndex,
                correctAnswer: finalAnswer,
                explanation: explanation.trim(),
              }
            : item
        )
      );
      onNotify("อัปเดตข้อสอบในคลังเรียบร้อยแล้ว");
    } else {
      const created: QuestionBankItem = {
        id: `QB-${Date.now()}`,
        code: `QB-NEW-${String(items.length + 1).padStart(3, "0")}`,
        question: question.trim(),
        courseTitle: courseTitle.trim() || "หลักสูตรออนไลน์",
        category,
        type,
        difficulty,
        points: Number(points) || 1,
        scenarioContext: type === "Scenario" ? scenarioContext.trim() : undefined,
        choices: finalChoices,
        answerIndex,
        correctAnswer: finalAnswer,
        explanation: explanation.trim(),
        active: true,
      };
      onChange([created, ...items]);
      setPage(1);
      onNotify("เพิ่มคำถามใหม่เข้าคลังข้อสอบแล้ว");
    }
    setModalOpen(false);
  };

  const toggleActive = (id: string) => {
    onChange(items.map((i) => (i.id === id ? { ...i, active: !i.active } : i)));
    onNotify("อัปเดตสถานะข้อสอบในคลังแล้ว");
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    onChange(items.filter((i) => i.id !== deleteTarget.id));
    onNotify(`ลบข้อสอบ ${deleteTarget.code} แล้ว`);
    setDeleteTarget(null);
  };

  return (
    <div className="space-y-4">
      {/* Search & Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2.5">
          <SearchBar
            value={search}
            onChange={(v) => {
              setSearch(v);
              setPage(1);
            }}
            placeholder="ค้นหาโจทย์ รหัสข้อสอบ หรือคอร์ส..."
            containerClassName="w-full sm:w-60"
          />
          <Select
            value={categoryFilter}
            onChange={(v) => {
              setCategoryFilter(v);
              setPage(1);
            }}
            options={[
              { value: "all", label: "ทุกหมวดหมู่ความรู้" },
              ...KNOWLEDGE_CATEGORIES.map((cat) => ({ value: cat, label: cat })),
            ]}
            className="w-full sm:w-44"
          />
          <Select
            value={typeFilter}
            onChange={(v) => {
              setTypeFilter(v as "all" | QuestionType);
              setPage(1);
            }}
            options={[
              { value: "all", label: "ทุกรูปแบบคำถาม" },
              { value: "Multiple Choice", label: "ปรนัย (Multiple Choice)" },
              { value: "True/False", label: "ถูก / ผิด (True/False)" },
              { value: "Scenario", label: "กรณีศึกษา (Scenario)" },
            ]}
            className="w-full sm:w-44"
          />
          <Select
            value={diffFilter}
            onChange={(v) => {
              setDiffFilter(v as "all" | QuestionDifficulty);
              setPage(1);
            }}
            options={[
              { value: "all", label: "ทุกระดับความยาก" },
              { value: "easy", label: "ระดับง่าย" },
              { value: "medium", label: "ระดับกลาง" },
              { value: "hard", label: "ระดับยาก" },
            ]}
            className="w-full sm:w-36"
          />
        </div>

        <Button leftIcon={<Plus className="h-4 w-4" />} onClick={openCreate}>
          + เพิ่มคำถามเข้าคลัง
        </Button>
      </div>

      {/* Table view */}
      {paged.length === 0 ? (
        <EmptyState
          icon={<FolderOpen className="h-6 w-6" />}
          title="ไม่พบคำถามในคลังข้อสอบ"
          description="ลองปรับคำค้นหาหรือตัวกรองรูปแบบและระดับความยาก"
        />
      ) : (
        <>
          <TableContainer className="rounded-xl border border-[#EEF2F6]">
            <Table>
              <TableHeader className="bg-[#F8FAFC]">
                <TableRow className="hover:bg-transparent">
                  <TableHead className="pl-5">รหัส / คำถามและเฉลย</TableHead>
                  <TableHead className="w-36 text-center">รูปแบบ / ตัวเลือก</TableHead>
                  <TableHead className="w-28 text-center">ความยาก</TableHead>
                  <TableHead className="w-24 text-center">คะแนน</TableHead>
                  <TableHead className="w-24 text-center">ใช้งาน</TableHead>
                  <TableHead className="w-28 pr-5 text-center">จัดการ</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paged.map((item) => {
                  const diff = DIFFICULTY_META[item.difficulty];
                  const choiceCount = item.choices?.length || (item.type === "True/False" ? 2 : 4);
                  return (
                    <TableRow key={item.id} className={!item.active ? "opacity-60" : ""}>
                      <TableCell className="py-3.5 pl-5">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="rounded-md bg-[#F3F0FF] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#7C6CF6]">
                            {item.code}
                          </span>
                          <span className="rounded-md bg-[#F1F5F9] px-2 py-0.5 text-[11px] font-medium text-[#475569]">
                            {item.category}
                          </span>
                          {item.scenarioContext && (
                            <span className="rounded-md bg-amber-50 border border-amber-200 px-1.5 py-0.5 text-[10px] font-bold text-amber-700">
                              📖 มีโจทย์จำลอง
                            </span>
                          )}
                        </div>
                        <p className="font-semibold text-sm text-[#1E293B] leading-snug">{item.question}</p>
                        <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-[#64748B]">
                          <span>{item.courseTitle}</span>
                          <span>•</span>
                          <span className="text-emerald-700 font-semibold bg-emerald-50 px-1.5 py-0.2 rounded border border-emerald-200">
                            เฉลย: {item.correctAnswer}
                          </span>
                        </div>
                      </TableCell>

                      <TableCell className="py-3.5 text-center">
                        <div className="flex flex-col items-center gap-1">
                          <Badge variant="neutral">{item.type}</Badge>
                          <span className="text-[11px] text-[#64748B] font-mono">
                            {choiceCount} ตัวเลือก
                          </span>
                        </div>
                      </TableCell>

                      <TableCell className="py-3.5 text-center">
                        <Tooltip title={diff.label} content={diff.hint}>
                          <Badge variant={diff.variant} className="cursor-help">
                            {diff.label}
                          </Badge>
                        </Tooltip>
                      </TableCell>

                      <TableCell className="py-3.5 text-center">
                        <span className="inline-flex items-center gap-1 font-bold text-xs text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-full border border-indigo-200">
                          <Award className="h-3 w-3" />
                          <span>{item.points || 1} คะแนน</span>
                        </span>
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
                          <Tooltip content="พรีวิวข้อสอบเสมือนจริง">
                            <button
                              type="button"
                              onClick={() => setPreviewTarget(item)}
                              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[#64748B] hover:bg-emerald-50 hover:text-emerald-600 transition-colors"
                            >
                              <Eye className="h-4 w-4" />
                            </button>
                          </Tooltip>
                          <Tooltip content="แก้ไขคำถามและตัวเลือก">
                            <button
                              type="button"
                              onClick={() => openEdit(item)}
                              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[#64748B] hover:bg-[#EFF6FF] hover:text-[#2563EB] transition-colors"
                            >
                              <Pencil className="h-4 w-4" />
                            </button>
                          </Tooltip>
                          <Tooltip content="ลบคำถาม">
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

      {/* ================= ADD / EDIT QUESTION MODAL ================= */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        size="xl"
        title={editingId ? "แก้ไขคำถามและตัวเลือกในคลังข้อสอบ" : "เพิ่มคำถามมาตรฐานใหม่เข้าคลังข้อสอบ"}
        description="ระบุโจทย์คำถาม ตัวเลือกคำตอบ ก, ข, ค, ง เฉลยที่ถูกต้อง และคำอธิบายสำหรับผู้เรียน"
        footer={
          <div className="flex w-full items-center justify-between">
            <span className="text-xs text-[#64748B]">
              {type === "Multiple Choice" ? `ตัวเลือกทั้งหมด: ${choices.length} ข้อ` : `รูปแบบ: ${type}`}
            </span>
            <div className="flex items-center gap-2">
              <Button variant="outline" onClick={() => setModalOpen(false)}>
                ยกเลิก
              </Button>
              <Button disabled={!question.trim()} onClick={handleSave}>
                {editingId ? "บันทึกการแก้ไขข้อสอบ" : "เพิ่มเข้าคลังข้อสอบ"}
              </Button>
            </div>
          </div>
        }
      >
        <div className="space-y-5 py-1 max-h-[72vh] overflow-y-auto pr-1">
          {/* SECTION 1: QUESTION & METADATA */}
          <div className="space-y-3 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] p-4">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-2">
              <span className="text-xs font-bold text-[#0F172A] flex items-center gap-1.5">
                <FileQuestion className="h-4 w-4 text-[#2563EB]" />
                <span>1. โจทย์คำถามและข้อมูลหลักสูตร</span>
              </span>
              <span className="text-[11px] font-semibold text-indigo-700 bg-indigo-50 border border-indigo-200 px-2 py-0.5 rounded-full">
                คะแนนเต็ม: {points} คะแนน
              </span>
            </div>

            <div>
              <label className="text-xs font-bold text-[#0F172A] block mb-1">
                โจทย์คำถาม *
              </label>
              <textarea
                rows={2}
                className="w-full rounded-xl border border-[#CBD5E1] bg-white p-3 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-hidden"
                placeholder="ระบุโจทย์คำถามที่ต้องการให้ผู้เรียนตอบ..."
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <Select
                label="หลักสูตรที่สังกัด"
                value={courseTitle}
                onChange={setCourseTitle}
                options={STANDARD_COURSES.map((c) => ({ value: c, label: c }))}
              />
              <Select
                label="หมวดหมู่ความรู้"
                value={category}
                onChange={setCategory}
                options={CATEGORY_OPTIONS}
              />
              <Input
                label="คะแนนประจำข้อ (Points)"
                type="number"
                min={1}
                max={10}
                value={String(points)}
                onChange={(e) => setPoints(Math.max(1, parseInt(e.target.value) || 1))}
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Select
                label="รูปแบบคำถาม (Question Type)"
                value={type}
                onChange={(v) => handleTypeChange(v as QuestionType)}
                options={[
                  { value: "Multiple Choice", label: "ปรนัย มีหลายตัวเลือก (Multiple Choice)" },
                  { value: "True/False", label: "ถูก / ผิด (True/False)" },
                  { value: "Scenario", label: "กรณีศึกษา / จำลองสถานการณ์ (Scenario)" },
                ]}
              />
              <Select
                label="ระดับความยาก (Difficulty Level)"
                value={difficulty}
                onChange={(v) => setDifficulty(v as QuestionDifficulty)}
                options={[
                  { value: "easy", label: "ระดับง่าย (ความจำและนิยาม)" },
                  { value: "medium", label: "ระดับกลาง (การประยุกต์ใช้จริง)" },
                  { value: "hard", label: "ระดับยาก (การวิเคราะห์และตัดสินใจ)" },
                ]}
              />
            </div>

            {/* Scenario Context (if Scenario type) */}
            {type === "Scenario" && (
              <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3 space-y-1.5">
                <label className="text-xs font-bold text-amber-950 flex items-center gap-1.5">
                  <Lightbulb className="h-4 w-4 text-amber-600" />
                  <span>บริบทหรือสถานการณ์จำลอง (Scenario Context / Case Study)</span>
                </label>
                <textarea
                  rows={2}
                  className="w-full rounded-lg border border-amber-300 bg-white p-2.5 text-xs text-[#0F172A] focus:border-amber-500 focus:outline-hidden"
                  placeholder="เช่น สมมติว่าคุณเป็นหัวหน้างาน และพบว่าลูกทีมเริ่มส่งรายงานล่าช้า..."
                  value={scenarioContext}
                  onChange={(e) => setScenarioContext(e.target.value)}
                />
              </div>
            )}
          </div>

          {/* SECTION 2: CHOICES & ANSWER KEY */}
          <div className="space-y-3 rounded-xl border border-emerald-200 bg-emerald-50/30 p-4">
            <div className="flex items-center justify-between border-b border-emerald-200 pb-2">
              <span className="text-xs font-bold text-[#0F172A] flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                <span>2. ตัวเลือกคำตอบและกำหนดเฉลยที่ถูกต้อง</span>
              </span>
              <span className="text-[11px] text-[#475569]">
                คลิกปุ่มวงกลมหน้ารายการ เพื่อเลือกข้อที่เป็นเฉลยที่ถูกต้อง
              </span>
            </div>

            {type === "True/False" ? (
              <div className="grid grid-cols-2 gap-3 py-2">
                {[
                  { text: "ถูก (True)", idx: 0, color: "emerald" },
                  { text: "ผิด (False)", idx: 1, color: "rose" },
                ].map((item) => {
                  const isChecked = answerIndex === item.idx;
                  return (
                    <button
                      key={item.text}
                      type="button"
                      onClick={() => {
                        setAnswerIndex(item.idx);
                        setCorrectAnswer(item.text);
                      }}
                      className={`flex flex-col items-center justify-center p-4 rounded-xl border-2 transition-all cursor-pointer ${
                        isChecked
                          ? item.color === "emerald"
                            ? "border-emerald-500 bg-emerald-100 text-emerald-950 font-bold ring-2 ring-emerald-300 shadow-xs"
                            : "border-rose-500 bg-rose-100 text-rose-950 font-bold ring-2 ring-rose-300 shadow-xs"
                          : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      <span className="text-sm font-bold">{item.text}</span>
                      <span className="text-[11px] mt-1 font-normal text-slate-500">
                        {isChecked ? "✓ กำหนดเป็นคำตอบที่ถูกต้อง" : "คลิกเพื่อเลือกเป็นเฉลย"}
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="space-y-2.5">
                {choices.map((choiceText, cIdx) => {
                  const isChecked = answerIndex === cIdx;
                  return (
                    <div
                      key={cIdx}
                      className={`flex items-center gap-2 rounded-xl border p-2.5 transition-colors ${
                        isChecked
                          ? "border-emerald-400 bg-emerald-50/80 ring-1 ring-emerald-300"
                          : "border-[#E2E8F0] bg-white"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setAnswerIndex(cIdx);
                          setCorrectAnswer(choiceText);
                        }}
                        className={`flex h-6 w-6 items-center justify-center rounded-full border-2 transition-all cursor-pointer shrink-0 ${
                          isChecked
                            ? "border-emerald-600 bg-emerald-600 text-white"
                            : "border-slate-300 bg-white text-transparent hover:border-slate-400"
                        }`}
                        title="คลิกเพื่อเลือกข้อนี้เป็นเฉลย"
                      >
                        <Check className="h-3.5 w-3.5" />
                      </button>

                      <span className="text-xs font-bold text-slate-500 w-6 text-center shrink-0">
                        {String.fromCharCode(65 + cIdx)}.
                      </span>

                      <input
                        type="text"
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-800 focus:border-emerald-500 focus:outline-hidden"
                        placeholder={`ระบุข้อความตัวเลือกที่ ${cIdx + 1}...`}
                        value={choiceText}
                        onChange={(e) => {
                          const nextChoices = [...choices];
                          nextChoices[cIdx] = e.target.value;
                          setChoices(nextChoices);
                          if (isChecked) setCorrectAnswer(e.target.value);
                        }}
                      />

                      {isChecked && (
                        <span className="rounded-md bg-emerald-600 px-2 py-1 text-[10px] font-bold text-white shrink-0">
                          เฉลยข้อนี้
                        </span>
                      )}

                      {choices.length > 2 && (
                        <button
                          type="button"
                          onClick={() => {
                            const nextChoices = choices.filter((_, idx) => idx !== cIdx);
                            setChoices(nextChoices);
                            if (answerIndex >= nextChoices.length) {
                              setAnswerIndex(0);
                              setCorrectAnswer(nextChoices[0] || "");
                            }
                          }}
                          className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-colors shrink-0"
                          title="ลบตัวเลือกนี้"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  );
                })}

                {choices.length < 6 && (
                  <button
                    type="button"
                    onClick={() => {
                      setChoices([...choices, `ตัวเลือกใหม่ที่ ${choices.length + 1}`]);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-dashed border-emerald-400 bg-white px-3 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-50 transition-colors cursor-pointer mt-1"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>+ เพิ่มตัวเลือกคำตอบ</span>
                  </button>
                )}
              </div>
            )}
          </div>

          {/* SECTION 3: EXPLANATION & EDUCATIONAL FEEDBACK */}
          <div className="space-y-2 rounded-xl border border-blue-200 bg-blue-50/30 p-4">
            <label className="text-xs font-bold text-[#0F172A] flex items-center gap-1.5">
              <Lightbulb className="h-4 w-4 text-blue-600" />
              <span>3. คำอธิบายเฉลยและเหตุผลประกอบ (Educational Feedback)</span>
            </label>
            <p className="text-[11px] text-[#64748B]">
              คำอธิบายนี้จะแสดงให้ผู้เรียนเห็นหลังส่งแบบทดสอบ เพื่อให้เข้าใจเหตุผลที่ถูกต้อง
            </p>
            <textarea
              rows={2}
              className="w-full rounded-xl border border-[#CBD5E1] bg-white p-3 text-xs text-[#0F172A] focus:border-[#2563EB] focus:outline-hidden"
              placeholder="ระบุเหตุผลประกอบว่าทำไมคำตอบข้อนี้จึงถูกต้อง และจุดสำคัญที่ควรจำ..."
              value={explanation}
              onChange={(e) => setExplanation(e.target.value)}
            />
          </div>

          {/* SECTION 4: LIVE PREVIEW (มุมมองผู้เรียน) */}
          <div className="space-y-2 rounded-xl border border-slate-300 bg-white p-4 shadow-xs">
            <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5 border-b border-slate-100 pb-2">
              <Eye className="h-4 w-4 text-[#2563EB]" />
              <span>พรีวิวการแสดงผลจริงในห้องสอบ (Learner Preview)</span>
            </span>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
              {type === "Scenario" && scenarioContext && (
                <div className="rounded-lg bg-amber-100/70 border border-amber-200 p-2.5 text-xs text-amber-900 leading-relaxed">
                  <strong>สถานการณ์:</strong> {scenarioContext}
                </div>
              )}

              <p className="font-semibold text-sm text-slate-900 leading-snug">
                {question || "(ยังไม่ได้ระบุโจทย์คำถาม)"}
              </p>

              <div className="space-y-1.5">
                {(type === "True/False" ? ["ถูก (True)", "ผิด (False)"] : choices).map(
                  (cText, cIdx) => (
                    <div
                      key={cIdx}
                      className="flex items-center gap-2.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700"
                    >
                      <span className="flex h-5 w-5 items-center justify-center rounded-full border border-slate-300 text-[10px] font-bold text-slate-500">
                        {String.fromCharCode(65 + cIdx)}
                      </span>
                      <span>{cText}</span>
                    </div>
                  )
                )}
              </div>
            </div>
          </div>
        </div>
      </Modal>

      {/* ================= PREVIEW MODAL ================= */}
      <Modal
        open={Boolean(previewTarget)}
        onClose={() => setPreviewTarget(null)}
        title="ตัวอย่างข้อสอบในคลัง"
        size="md"
        footer={
          <Button variant="outline" onClick={() => setPreviewTarget(null)}>
            ปิดหน้าต่าง
          </Button>
        }
      >
        {previewTarget && (
          <div className="space-y-4 py-2">
            <div className="flex items-center justify-between border-b pb-2">
              <span className="font-mono text-xs text-indigo-600 font-bold">
                {previewTarget.code}
              </span>
              <div className="flex items-center gap-2">
                <Badge variant={DIFFICULTY_META[previewTarget.difficulty].variant}>
                  {DIFFICULTY_META[previewTarget.difficulty].label}
                </Badge>
                <Badge variant="neutral">{previewTarget.type}</Badge>
              </div>
            </div>

            {previewTarget.scenarioContext && (
              <div className="rounded-lg bg-amber-50 border border-amber-200 p-3 text-xs text-amber-900">
                <strong>สถานการณ์:</strong> {previewTarget.scenarioContext}
              </div>
            )}

            <p className="font-bold text-sm text-[#0F172A]">{previewTarget.question}</p>

            <div className="space-y-2">
              {(previewTarget.choices || [previewTarget.correctAnswer, "ตัวเลือกหลอก 1", "ตัวเลือกหลอก 2"]).map(
                (c, idx) => {
                  const isCorrect = c === previewTarget.correctAnswer;
                  return (
                    <div
                      key={idx}
                      className={`flex items-center justify-between rounded-xl border p-2.5 text-xs ${
                        isCorrect
                          ? "border-emerald-300 bg-emerald-50 text-emerald-950 font-semibold"
                          : "border-slate-200 bg-white text-slate-700"
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-slate-100 text-[10px] font-bold">
                          {String.fromCharCode(65 + idx)}
                        </span>
                        <span>{c}</span>
                      </div>
                      {isCorrect && (
                        <span className="rounded-md bg-emerald-600 px-2 py-0.5 text-[10px] text-white font-bold">
                          เฉลยที่ถูกต้อง
                        </span>
                      )}
                    </div>
                  );
                }
              )}
            </div>

            {previewTarget.explanation && (
              <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-3 text-xs text-blue-950 space-y-1">
                <span className="font-bold flex items-center gap-1 text-blue-800">
                  <Lightbulb className="h-3.5 w-3.5" />
                  <span>คำอธิบายเฉลย:</span>
                </span>
                <p className="text-[11px] leading-relaxed text-blue-900">
                  {previewTarget.explanation}
                </p>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* ================= DELETE CONFIRMATION ================= */}
      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="ยืนยันการลบคำถาม"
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
          ต้องการลบคำถาม <strong className="text-[#1E293B]">{deleteTarget?.code}</strong> ออกจากคลังใช่หรือไม่?
        </p>
      </Modal>
    </div>
  );
}
