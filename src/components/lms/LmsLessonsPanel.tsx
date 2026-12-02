"use client";

import { useMemo, useState } from "react";
import {
  BookOpen,
  Check,
  Download,
  ExternalLink,
  Eye,
  FileText,
  FolderOpen,
  HelpCircle,
  Layers,
  Link as LinkIcon,
  Paperclip,
  Pencil,
  PlayCircle,
  Plus,
  Sparkles,
  Trash2,
  Video,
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
import type {
  LessonContentType,
  LmsCourseItem,
  LmsLessonItem,
} from "@/data/mock/lmsCourses";
import { parseVideoSource } from "./videoUtils";

interface LmsLessonsPanelProps {
  lessons: LmsLessonItem[];
  courses: LmsCourseItem[];
  onChange: (lessons: LmsLessonItem[]) => void;
  onNotify: (message: string) => void;
}

const CONTENT_TYPE_META: Record<
  LessonContentType,
  {
    label: string;
    variant: "primary" | "neutral" | "success" | "warning";
    hint: string;
    icon: React.ComponentType<{ className?: string }>;
  }
> = {
  Video: {
    label: "วิดีโอบรรยาย",
    variant: "primary",
    hint: "บทเรียนวิดีโอแบบ On-Demand รองรับการติดตามเวลาดูจริง",
    icon: PlayCircle,
  },
  Document: {
    label: "เอกสารอ่าน",
    variant: "neutral",
    hint: "คู่มือหรือสไลด์ PDF สำหรับอ่านประกอบและดาวน์โหลด",
    icon: FileText,
  },
  Interactive: {
    label: "เวิร์กช็อปโต้ตอบ",
    variant: "success",
    hint: "กิจกรรมจำลองสถานการณ์หรือ SCORM Lab ให้ผู้เรียนลงมือทำ",
    icon: Sparkles,
  },
  Quiz: {
    label: "แบบทดสอบ",
    variant: "warning",
    hint: "แบบทดสอบวัดความเข้าใจท้ายบทเรียนหรือท้ายคอร์ส",
    icon: HelpCircle,
  },
};

export function LmsLessonsPanel({
  lessons,
  courses,
  onChange,
  onNotify,
}: LmsLessonsPanelProps) {
  const [selectedCourseId, setSelectedCourseId] = useState(courses[0]?.id ?? "");
  const [search, setSearch] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<LmsLessonItem | null>(null);

  const [title, setTitle] = useState("");
  const [moduleTitle, setModuleTitle] = useState("Module 1: เนื้อหาหลัก");
  const [contentType, setContentType] = useState<LessonContentType>("Video");
  const [durationMinutes, setDurationMinutes] = useState("15");
  const [mandatory, setMandatory] = useState(true);
  const [description, setDescription] = useState("");
  const [contentUrl, setContentUrl] = useState("");
  const [contentBody, setContentBody] = useState("");
  const [attachmentName, setAttachmentName] = useState("");
  const [attachmentUrl, setAttachmentUrl] = useState("");
  const [previewItem, setPreviewItem] = useState<LmsLessonItem | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return lessons
      .filter((item) => {
        const matchCourse = !selectedCourseId || item.courseId === selectedCourseId;
        const matchQuery =
          !q ||
          item.title.toLowerCase().includes(q) ||
          item.moduleTitle.toLowerCase().includes(q) ||
          item.code.toLowerCase().includes(q) ||
          (item.description && item.description.toLowerCase().includes(q)) ||
          (item.contentBody && item.contentBody.toLowerCase().includes(q));
        return matchCourse && matchQuery;
      })
      .sort((a, b) => a.order - b.order);
  }, [lessons, selectedCourseId, search]);

  const openCreate = () => {
    setEditingId(null);
    setTitle("");
    setModuleTitle("Module 1: เนื้อหาหลัก");
    setContentType("Video");
    setDurationMinutes("15");
    setMandatory(true);
    setDescription("");
    setContentUrl("");
    setContentBody("");
    setAttachmentName("");
    setAttachmentUrl("");
    setModalOpen(true);
  };

  const openEdit = (item: LmsLessonItem) => {
    setEditingId(item.id);
    setTitle(item.title);
    setModuleTitle(item.moduleTitle);
    setContentType(item.contentType);
    setDurationMinutes(String(item.durationMinutes));
    setMandatory(item.mandatory);
    setDescription(item.description || "");
    setContentUrl(item.contentUrl || "");
    setContentBody(item.contentBody || "");
    setAttachmentName(item.attachmentName || "");
    setAttachmentUrl(item.attachmentUrl || "");
    setModalOpen(true);
  };

  const handleSave = () => {
    if (!title.trim()) return;
    if (editingId) {
      onChange(
        lessons.map((item) =>
          item.id === editingId
            ? {
                ...item,
                title: title.trim(),
                moduleTitle: moduleTitle.trim() || item.moduleTitle,
                contentType,
                durationMinutes: Math.max(1, Number(durationMinutes) || 10),
                mandatory,
                description: description.trim(),
                contentUrl: contentUrl.trim(),
                contentBody: contentBody.trim(),
                attachmentName: attachmentName.trim(),
                attachmentUrl: attachmentUrl.trim() || (attachmentName.trim() ? `/materials/${attachmentName.trim()}` : ""),
              }
            : item
        )
      );
      onNotify(`อัปเดตบทเรียนและเนื้อหา "${title.trim()}" เรียบร้อยแล้ว`);
    } else {
      const courseLessons = lessons.filter((l) => l.courseId === selectedCourseId);
      const nextOrder = courseLessons.length + 1;
      const created: LmsLessonItem = {
        id: `LES-${Date.now()}`,
        courseId: selectedCourseId || courses[0]?.id || "LMS-01",
        code: `LES-NEW-${String(nextOrder).padStart(2, "0")}`,
        order: nextOrder,
        title: title.trim(),
        moduleTitle: moduleTitle.trim() || "Module 1: เนื้อหาหลัก",
        contentType,
        durationMinutes: Math.max(1, Number(durationMinutes) || 15),
        mandatory,
        published: true,
        description: description.trim(),
        contentUrl: contentUrl.trim(),
        contentBody: contentBody.trim(),
        attachmentName: attachmentName.trim(),
        attachmentUrl: attachmentUrl.trim() || (attachmentName.trim() ? `/materials/${attachmentName.trim()}` : ""),
      };
      onChange([...lessons, created]);
      onNotify(`เพิ่มบทเรียนและเนื้อหาใหม่ "${created.title}" เรียบร้อยแล้ว`);
    }
    setModalOpen(false);
  };

  const togglePublished = (id: string) => {
    const target = lessons.find((l) => l.id === id);
    onChange(lessons.map((l) => (l.id === id ? { ...l, published: !l.published } : l)));
    if (target) {
      onNotify(`${target.published ? "ซ่อนบทเรียน" : "เปิดเผยแพร่บทเรียน"} "${target.title}" แล้ว`);
    }
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    onChange(lessons.filter((l) => l.id !== deleteTarget.id));
    onNotify(`ลบบทเรียน "${deleteTarget.title}" แล้ว`);
    setDeleteTarget(null);
  };

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <Select
            value={selectedCourseId}
            onChange={setSelectedCourseId}
            options={courses.map((c) => ({
              value: c.id,
              label: `${c.code} — ${c.title}`,
            }))}
            className="w-full sm:w-80"
          />
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="ค้นหาชื่อบทเรียน หรือโมดูล..."
            containerClassName="w-full sm:w-60"
          />
        </div>

        <Button leftIcon={<Plus className="h-4 w-4" />} onClick={openCreate}>
          เพิ่มบทเรียนใหม่
        </Button>
      </div>

      {/* Table */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={<FolderOpen className="h-6 w-6" />}
          title="ยังไม่มีบทเรียนในคอร์สนี้"
          description="คลิกปุ่ม 'เพิ่มบทเรียนใหม่' เพื่อสร้างโครงสร้างบทเรียนของคอร์ส"
          action={
            <Button size="sm" leftIcon={<Plus className="h-4 w-4" />} onClick={openCreate}>
              เพิ่มบทเรียนแรก
            </Button>
          }
        />
      ) : (
        <TableContainer className="rounded-xl border border-[#EEF2F6]">
          <Table>
            <TableHeader className="bg-[#F8FAFC]">
              <TableRow className="hover:bg-transparent">
                <TableHead className="w-16 pl-5 text-center">ลำดับ</TableHead>
                <TableHead>รหัส / ชื่อบทเรียน & เนื้อหา</TableHead>
                <TableHead className="w-36 text-center">รูปแบบสื่อ</TableHead>
                <TableHead className="w-24 text-center">เวลาเรียน</TableHead>
                <TableHead className="w-28 text-center">เงื่อนไข</TableHead>
                <TableHead className="w-28 text-center">สถานะเผยแพร่</TableHead>
                <TableHead className="w-36 pr-5 text-center">จัดการ</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((item) => {
                const meta = CONTENT_TYPE_META[item.contentType];
                const TypeIcon = meta.icon;
                return (
                  <TableRow
                    key={item.id}
                    onClick={() => setPreviewItem(item)}
                    className="group cursor-pointer hover:bg-[#F8FAFC] transition-colors"
                  >
                    <TableCell className="py-4 pl-5 text-center">
                      <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#EFF6FF] text-xs font-bold tabular-nums text-[#2563EB]">
                        {item.order}
                      </span>
                    </TableCell>
                    <TableCell className="py-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span
                            className={`rounded-md border px-2 py-0.5 font-mono text-[11px] font-bold shrink-0 ${
                              item.published
                                ? "bg-[#EEF2FF] border-[#E0E7FF] text-[#4F46E5]"
                                : "bg-[#FEF2F2] border-[#FECACA] text-[#DC2626]"
                            }`}
                          >
                            {item.code}
                          </span>
                          <span className="text-xs text-[#64748B]">{item.moduleTitle}</span>
                        </div>
                        <p className="font-semibold text-[#0F172A] group-hover:text-[#2563EB] group-hover:underline transition-colors">
                          {item.title}
                        </p>
                        {item.description && (
                          <p className="text-xs text-[#64748B] line-clamp-1">{item.description}</p>
                        )}
                        <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                          {item.contentUrl && (
                            <span className="inline-flex items-center gap-1 rounded bg-[#EFF6FF] border border-[#DBEAFE] px-1.5 py-0.5 text-[10px] font-medium text-[#2563EB]">
                              <LinkIcon className="h-2.5 w-2.5" />
                              มีลิงก์สื่อ
                            </span>
                          )}
                          {item.contentBody && (
                            <span className="inline-flex items-center gap-1 rounded bg-[#F0FDF4] border border-[#DCFCE7] px-1.5 py-0.5 text-[10px] font-medium text-[#16A34A]">
                              <FileText className="h-2.5 w-2.5" />
                              มีเนื้อหาบรรยาย
                            </span>
                          )}
                          {item.attachmentName && (
                            <span className="inline-flex items-center gap-1 rounded bg-[#F1F5F9] border border-[#E2E8F0] px-1.5 py-0.5 text-[10px] font-medium text-[#475569]">
                              <Paperclip className="h-2.5 w-2.5" />
                              {item.attachmentName}
                            </span>
                          )}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="py-4 text-center">
                      <Tooltip title={meta.label} content={meta.hint}>
                        <Badge variant={meta.variant} className="cursor-help">
                          <span className="inline-flex items-center gap-1">
                            <TypeIcon className="h-3 w-3" />
                            {meta.label}
                          </span>
                        </Badge>
                      </Tooltip>
                    </TableCell>
                    <TableCell className="py-4 text-center tabular-nums font-semibold text-[#1E293B]">
                      {item.durationMinutes} นาที
                    </TableCell>
                    <TableCell className="py-4 text-center">
                      <Tooltip
                        content={
                          item.mandatory
                            ? "ผู้เรียนต้องเรียนบทนี้ให้ครบจึงจะจบคอร์สได้"
                            : "บทเรียนเสริม สามารถเลือกเรียนเพิ่มเติมได้"
                        }
                      >
                        <Badge variant={item.mandatory ? "primary" : "neutral"} className="cursor-help">
                          {item.mandatory ? "บังคับเรียน" : "เพิ่มเติม"}
                        </Badge>
                      </Tooltip>
                    </TableCell>
                    <TableCell className="py-4 text-center" onClick={(e) => e.stopPropagation()}>
                      <Tooltip
                        content={item.published ? "สถานะ: เปิดแสดงในคอร์ส (คลิกเพื่อซ่อน)" : "สถานะ: ซ่อนชั่วคราว (คลิกเพื่อเปิด)"}
                      >
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            role="switch"
                            aria-checked={item.published}
                            onClick={() => togglePublished(item.id)}
                            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer shadow-xs focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 ${
                              item.published ? "bg-[#16A34A]" : "bg-[#94A3B8]"
                            }`}
                          >
                            <span
                              className={`inline-block h-4.5 w-4.5 rounded-full bg-white shadow-sm transition-transform ${
                                item.published ? "translate-x-5.5" : "translate-x-1"
                              }`}
                            />
                          </button>
                          <span className={`text-[11px] font-semibold ${item.published ? "text-[#16A34A]" : "text-[#DC2626]"}`}>
                            {item.published ? "เปิด" : "ปิด"}
                          </span>
                        </div>
                      </Tooltip>
                    </TableCell>
                    <TableCell className="py-4 pr-5 text-center" onClick={(e) => e.stopPropagation()}>
                      <div className="inline-flex items-center gap-1">
                        <Tooltip content="ดูตัวอย่างเนื้อหาบทเรียน">
                          <button
                            type="button"
                            onClick={() => setPreviewItem(item)}
                            className="flex h-8 items-center gap-1 px-2 rounded-lg border border-[#E2E8F0] bg-white text-xs font-semibold text-[#1E293B] hover:border-[#2563EB] hover:text-[#2563EB] hover:bg-[#EFF6FF] transition-all cursor-pointer shadow-2xs"
                          >
                            <Eye className="h-3.5 w-3.5 text-[#2563EB]" />
                            <span>ดูเนื้อหา</span>
                          </button>
                        </Tooltip>
                        <Tooltip content="แก้ไขบทเรียน">
                          <button
                            type="button"
                            onClick={() => openEdit(item)}
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E2E8F0] bg-white text-[#64748B] hover:border-[#2563EB] hover:text-[#2563EB] hover:bg-[#EFF6FF] transition-all cursor-pointer shadow-2xs"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                        </Tooltip>
                        <Tooltip content="ลบบทเรียน">
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(item)}
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E2E8F0] bg-white text-[#64748B] hover:border-red-200 hover:text-[#DC2626] hover:bg-red-50 transition-all cursor-pointer shadow-2xs"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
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

      {/* Add / Edit Lesson Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        size="xl"
        title={editingId ? "แก้ไขรายละเอียดและเนื้อหาบทเรียน" : "เพิ่มบทเรียนและเนื้อหาใหม่"}
        description="วางโครงสร้างบทเรียน ใส่เนื้อหาคำบรรยาย แนบสื่อการเรียนรู้ และไฟล์ประกอบสำหรับผู้เรียน"
        footer={
          <>
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              ยกเลิก
            </Button>
            <Button disabled={!title.trim()} onClick={handleSave}>
              {editingId ? "บันทึกการแก้ไข" : "เพิ่มบทเรียน"}
            </Button>
          </>
        }
      >
        <div className="space-y-5 py-1">
          {/* Section 1: ข้อมูลโครงสร้างบทเรียน */}
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 space-y-4">
            <h4 className="text-sm font-bold text-[#0F172A] border-b border-[#F1F5F9] pb-2.5 flex items-center gap-2">
              <Layers className="h-4 w-4 text-[#2563EB]" />
              ข้อมูลทั่วไปและโครงสร้างบทเรียน (Structure & Metadata)
            </h4>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                label="ชื่อบทเรียน"
                placeholder="เช่น การเขียน Prompt สำหรับวิเคราะห์ข้อมูลองค์กร"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
              <Input
                label="หมวดย่อย / โมดูล"
                placeholder="เช่น Module 1: พื้นฐาน Generative AI"
                value={moduleTitle}
                onChange={(e) => setModuleTitle(e.target.value)}
              />
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 items-center">
              <Select
                label="รูปแบบสื่อหลัก"
                value={contentType}
                onChange={(v) => setContentType(v as LessonContentType)}
                options={[
                  { value: "Video", label: "วิดีโอบรรยาย (Video)" },
                  { value: "Document", label: "เอกสารอ่าน (PDF/Slide)" },
                  { value: "Interactive", label: "เวิร์กช็อปโต้ตอบ (SCORM / Lab)" },
                  { value: "Quiz", label: "แบบทดสอบ (Quiz)" },
                ]}
              />
              <Input
                label="เวลาเรียนโดยประมาณ (นาที)"
                type="number"
                min={1}
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(e.target.value)}
                helperText="สำหรับการคำนวณเวลาจบคอร์ส"
              />
              <div className="pt-4">
                <label className="flex items-center gap-2.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5 text-xs text-[#334155] cursor-pointer hover:bg-[#F1F5F9]">
                  <input
                    type="checkbox"
                    checked={mandatory}
                    onChange={(e) => setMandatory(e.target.checked)}
                    className="h-4 w-4 rounded border-[#CBD5E1] accent-[#2563EB]"
                  />
                  <div>
                    <span className="font-semibold block">บทเรียนบังคับ (Mandatory)</span>
                    <span className="text-[11px] text-[#64748B]">ต้องเรียนก่อนรับใบรับรอง</span>
                  </div>
                </label>
              </div>
            </div>
          </div>

          {/* Section 2: เนื้อหาบทเรียนจริง */}
          <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-5 space-y-4">
            <h4 className="text-sm font-bold text-[#0F172A] border-b border-[#E2E8F0] pb-2.5 flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-[#2563EB]" />
              เนื้อหาบทเรียนและสื่อการเรียนรู้จริง (Lesson Content & Media)
            </h4>

            <div>
              <label className="text-xs font-semibold text-[#1E293B] mb-1.5 block">
                คำอธิบายสังเขป / วัตถุประสงค์บทเรียน (Overview & Learning Objectives)
              </label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="ระบุสิ่งที่ผู้เรียนจะได้รับและภาพรวมของบทเรียนนี้..."
                className="w-full rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2 text-sm text-[#0F172A] placeholder-[#94A3B8] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/15"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                label={
                  contentType === "Video"
                    ? "ลิงก์วิดีโอบรรยาย (YouTube / MP4 URL) *"
                    : contentType === "Document"
                    ? "ลิงก์เอกสารออนไลน์ / PDF URL *"
                    : contentType === "Interactive"
                    ? "ลิงก์ SCORM Package หรือ Interactive Simulator URL *"
                    : "ลิงก์ชุดข้อสอบหรือแบบทดสอบออนไลน์ *"
                }
                placeholder="https://... หรือ /materials/..."
                value={contentUrl}
                onChange={(e) => setContentUrl(e.target.value)}
                helperText="URL สื่อสำหรับเล่นหรือเปิดอ่านในระบบ"
              />
              <Input
                label="ชื่อเอกสารแนบ / สไลด์ประกอบการเรียน (ถ้ามี)"
                placeholder="เช่น Prompt_Engineering_CheatSheet.pdf"
                value={attachmentName}
                onChange={(e) => setAttachmentName(e.target.value)}
                helperText="ไฟล์ประกอบที่ให้ผู้เรียนดาวน์โหลดได้"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-[#1E293B] mb-1.5 block">
                เนื้อหาคำบรรยาย / สรุปสาระสำคัญของบทเรียน (Full Lesson Content & Key Takeaways)
              </label>
              <textarea
                rows={6}
                value={contentBody}
                onChange={(e) => setContentBody(e.target.value)}
                placeholder="พิมพ์เนื้อหาบทเรียน รายละเอียดขั้นตอน สรุปสาระสำคัญ หรือ Transcript บรรยายที่นี่..."
                className="w-full rounded-xl border border-[#CBD5E1] bg-white p-3.5 text-sm font-sans text-[#0F172A] placeholder-[#94A3B8] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/15 leading-relaxed"
              />
              <p className="text-[11px] text-[#64748B] mt-1">
                รองรับการขึ้นบรรทัดใหม่ สรุปเป็นข้อ ๆ หรือแทรกขั้นตอนทีละสเต็ป
              </p>
            </div>
          </div>
        </div>
      </Modal>

      {/* Lesson Content Preview Modal */}
      <Modal
        open={Boolean(previewItem)}
        onClose={() => setPreviewItem(null)}
        size="lg"
        title={previewItem?.title || "ตัวอย่างบทเรียน"}
        description={`${previewItem?.moduleTitle} • เวลาเรียน ${previewItem?.durationMinutes} นาที • ${previewItem?.mandatory ? "บทเรียนบังคับ" : "บทเรียนเสริม"}`}
        footer={
          <div className="flex w-full items-center justify-between">
            <span className="text-xs font-mono text-[#64748B]">
              รหัส: {previewItem?.code}
            </span>
            <div className="flex items-center gap-2">
              <Button variant="outline" onClick={() => setPreviewItem(null)}>
                ปิดหน้าต่าง
              </Button>
              {previewItem && (
                <Button
                  leftIcon={<Pencil className="h-4 w-4" />}
                  onClick={() => {
                    const item = previewItem;
                    setPreviewItem(null);
                    openEdit(item);
                  }}
                >
                  แก้ไขเนื้อหา
                </Button>
              )}
            </div>
          </div>
        }
      >
        {previewItem && (
          <div className="space-y-4 py-1">
            {/* Media / Video Preview */}
            {previewItem.contentUrl && (
              <div className="rounded-xl border border-[#DBEAFE] bg-[#EFF6FF] p-4">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="flex items-center gap-1.5 text-xs font-bold text-[#1D4ED8]">
                    <Video className="h-4 w-4" />
                    สื่อการเรียนรู้ ({previewItem.contentType})
                  </span>
                  <a
                    href={previewItem.contentUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs text-[#2563EB] hover:underline font-semibold"
                  >
                    <span>เปิดดูสื่อภายนอก</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
                {previewItem.contentType === "Video" && (() => {
                  const parsed = parseVideoSource(previewItem.contentUrl);
                  if (parsed?.embedUrl) {
                    return (
                      <div className="overflow-hidden rounded-xl border border-[#CBD5E1] bg-black shadow-xs aspect-video w-full my-2.5">
                        <iframe
                          src={parsed.embedUrl}
                          title={previewItem.title}
                          className="h-full w-full border-0"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                        />
                      </div>
                    );
                  }
                  if (parsed?.directUrl || previewItem.contentUrl.endsWith(".mp4")) {
                    return (
                      <div className="overflow-hidden rounded-xl border border-[#CBD5E1] bg-black shadow-xs aspect-video w-full my-2.5">
                        <video
                          controls
                          src={parsed?.directUrl || previewItem.contentUrl}
                          className="h-full w-full"
                        />
                      </div>
                    );
                  }
                  return null;
                })()}
                <p className="text-xs font-mono text-[#475569] truncate bg-white px-3 py-1.5 rounded-lg border border-[#BFDBFE]">
                  {previewItem.contentUrl}
                </p>
              </div>
            )}

            {/* Description */}
            {previewItem.description && (
              <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
                <h5 className="text-xs font-bold text-[#0F172A] mb-1">
                  วัตถุประสงค์และภาพรวมบทเรียน
                </h5>
                <p className="text-sm text-[#334155] leading-relaxed">
                  {previewItem.description}
                </p>
              </div>
            )}

            {/* Content Body */}
            {previewItem.contentBody && (
              <div className="rounded-xl border border-[#E2E8F0] bg-white p-4 space-y-2">
                <h5 className="text-xs font-bold text-[#0F172A] flex items-center gap-1.5">
                  <FileText className="h-4 w-4 text-[#2563EB]" />
                  เนื้อหาบทเรียน / สาระสำคัญ
                </h5>
                <div className="rounded-lg bg-[#F8FAFC] p-3.5 text-sm text-[#1E293B] whitespace-pre-line leading-relaxed font-sans border border-[#EEF2F6]">
                  {previewItem.contentBody}
                </div>
              </div>
            )}

            {/* Attachment */}
            {previewItem.attachmentName && (
              <div className="flex items-center justify-between rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#2563EB]/10 text-[#2563EB]">
                    <Paperclip className="h-4 w-4" />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-[#0F172A] block">
                      เอกสารดาวน์โหลดประกอบบทเรียน
                    </span>
                    <span className="text-xs text-[#64748B]">
                      {previewItem.attachmentName}
                    </span>
                  </div>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  leftIcon={<Download className="h-3.5 w-3.5" />}
                  onClick={() => {
                    const content = [
                      `เอกสารประกอบบทเรียน: ${previewItem.title}`,
                      `หมวดบทเรียน: ${previewItem.moduleTitle}`,
                      `ไฟล์แนบ: ${previewItem.attachmentName}`,
                      `---`,
                      previewItem.description || "เอกสารประกอบการเรียนจากระบบ HRD LMS",
                    ].join("\n");
                    const blob = new Blob(["\uFEFF" + content], { type: "text/plain;charset=utf-8;" });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement("a");
                    a.href = url;
                    a.download = previewItem.attachmentName || `${previewItem.code}-material.txt`;
                    a.click();
                    URL.revokeObjectURL(url);
                    onNotify(`ดาวน์โหลดเอกสาร "${previewItem.attachmentName}" เรียบร้อยแล้ว`);
                  }}
                >
                  ดาวน์โหลด
                </Button>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Delete Confirmation */}
      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="ยืนยันการลบบทเรียน"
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
          ต้องการลบบทเรียน <strong className="text-[#1E293B]">{deleteTarget?.title}</strong> ใช่หรือไม่?
        </p>
      </Modal>
    </div>
  );
}
