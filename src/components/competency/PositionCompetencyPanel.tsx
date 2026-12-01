"use client";

import { useMemo, useState } from "react";
import {
  AlertCircle,
  Briefcase,
  CheckCircle2,
  Eye,
  FileCheck2,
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
  POSITION_OPTIONS,
  type CompetencyDictItem,
  type PositionCompetencyItem,
} from "@/data/mock/competencyFramework";

interface PositionCompetencyPanelProps {
  items: PositionCompetencyItem[];
  dictionary: CompetencyDictItem[];
  onChange: (items: PositionCompetencyItem[]) => void;
  onNotify: (message: string) => void;
}

const LEVEL_LABELS: Record<number, { title: string; badge: string }> = {
  1: { title: "Level 1 — Basic", badge: "bg-slate-100 text-slate-700 border-slate-200" },
  2: { title: "Level 2 — Intermediate", badge: "bg-slate-100 text-slate-700 border-slate-200" },
  3: { title: "Level 3 — Practitioner", badge: "bg-blue-50 text-blue-700 border-blue-200" },
  4: { title: "Level 4 — Advanced", badge: "bg-indigo-50 text-indigo-700 border-indigo-200" },
  5: { title: "Level 5 — Expert", badge: "bg-purple-50 text-purple-700 border-purple-200" },
};

const EVAL_METHOD_LABELS: Record<string, string> = {
  manager: "ประเมินโดยหัวหน้างาน",
  assessment: "สอบวัดผล LMS",
  portfolio: "ตรวจผลงานจริง",
};

export function PositionCompetencyPanel({
  items,
  dictionary,
  onChange,
  onNotify,
}: PositionCompetencyPanelProps) {
  const [selectedPosId, setSelectedPosId] = useState("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<PositionCompetencyItem | null>(null);
  const [viewProfileTarget, setViewProfileTarget] = useState<string | null>(null);

  // Form states
  const [formPosId, setFormPosId] = useState("POS-01");
  const [formCompCode, setFormCompCode] = useState(dictionary[0]?.code ?? "CC-01");
  const [formTargetLevel, setFormTargetLevel] = useState("3");
  const [formWeight, setFormWeight] = useState("25");
  const [formCritical, setFormCritical] = useState("true");
  const [formEvalMethod, setFormEvalMethod] = useState<"manager" | "assessment" | "portfolio">("manager");
  const [formNotes, setFormNotes] = useState("");

  const filtered = useMemo(() => {
    if (selectedPosId === "all") return items;
    return items.filter((i) => i.positionId === selectedPosId);
  }, [items, selectedPosId]);

  // Selected position summary metrics
  const activePositionSummary = useMemo(() => {
    if (selectedPosId === "all") return null;
    const posItems = items.filter((i) => i.positionId === selectedPosId);
    const totalWeight = posItems.reduce((sum, item) => sum + (item.weightPct || 0), 0);
    const criticalCount = posItems.filter((item) => item.critical).length;
    const posOption = POSITION_OPTIONS.find((p) => p.value === selectedPosId);
    return {
      title: posOption?.label ?? selectedPosId,
      count: posItems.length,
      totalWeight,
      criticalCount,
    };
  }, [items, selectedPosId]);

  // Lookup the currently selected competency in the form for live preview
  const currentFormComp = useMemo(() => {
    return dictionary.find((d) => d.code === formCompCode) ?? dictionary[0];
  }, [dictionary, formCompCode]);

  // Lookup expected behavior for the selected level
  const currentLevelBehavior = useMemo(() => {
    const lvlNum = Number(formTargetLevel) || 1;
    const foundLvl = currentFormComp?.levels?.find((l) => l.level === lvlNum);
    if (foundLvl?.behavior) return foundLvl.behavior;
    return "เข้าใจและปฏิบัติงานตามมาตรฐานที่กำหนดสำหรับระดับนี้ได้อย่างถูกต้องและมีประสิทธิภาพ";
  }, [currentFormComp, formTargetLevel]);

  const openCreate = () => {
    setEditing(null);
    const targetPos = selectedPosId === "all" ? "POS-01" : selectedPosId;
    setFormPosId(targetPos);
    setFormCompCode(dictionary[0]?.code ?? "CC-01");
    setFormTargetLevel("3");
    setFormWeight("25");
    setFormCritical("true");
    setFormEvalMethod("manager");
    setFormNotes("");
    setModalOpen(true);
  };

  const openEdit = (item: PositionCompetencyItem) => {
    setEditing(item);
    setFormPosId(item.positionId);
    setFormCompCode(item.competencyCode);
    setFormTargetLevel(String(item.targetLevel));
    setFormWeight(String(item.weightPct ?? 25));
    setFormCritical(String(item.critical));
    setFormEvalMethod(item.evaluationMethod ?? "manager");
    setFormNotes(item.notes ?? "");
    setModalOpen(true);
  };

  const handleSave = () => {
    const posLabel = POSITION_OPTIONS.find((p) => p.value === formPosId)?.label ?? "ตำแหน่งงาน";
    const posTitle = posLabel.split(" (")[0];
    const comp = dictionary.find((d) => d.code === formCompCode) ?? dictionary[0];
    const level = Math.min(5, Math.max(1, Number(formTargetLevel) || 3));
    const weight = Math.min(100, Math.max(1, Number(formWeight) || 20));
    const isCritical = formCritical === "true";

    if (editing) {
      onChange(
        items.map((item) =>
          item.id === editing.id
            ? {
                ...item,
                targetLevel: level,
                weightPct: weight,
                critical: isCritical,
                evaluationMethod: formEvalMethod,
                notes: formNotes.trim(),
              }
            : item
        )
      );
      onNotify(
        `อัปเดตสเปก "${editing.competencyName}" ของตำแหน่ง ${editing.positionTitle} เป็น Lv.${level} (น้ำหนัก ${weight}%) แล้ว`
      );
    } else {
      const created: PositionCompetencyItem = {
        id: `PC-${Date.now()}`,
        positionId: formPosId,
        positionTitle: posTitle,
        department: "อ้างอิงโครงสร้าง HRM",
        jobGrade: posLabel.match(/\(([^)]+)\)/)?.[1] ?? "JG-05",
        competencyCode: comp.code,
        competencyName: comp.name,
        type: comp.type,
        targetLevel: level,
        weightPct: weight,
        critical: isCritical,
        evaluationMethod: formEvalMethod,
        notes: formNotes.trim(),
      };
      onChange([created, ...items]);
      onNotify(
        `กำหนดสมรรถนะ "${created.competencyName}" (Lv.${level} - น้ำหนัก ${weight}%) ให้ตำแหน่ง ${posTitle} แล้ว`
      );
    }
    setModalOpen(false);
  };

  const handleDelete = (item: PositionCompetencyItem) => {
    onChange(items.filter((i) => i.id !== item.id));
    onNotify(`นำสมรรถนะ "${item.competencyName}" ออกจากตำแหน่ง ${item.positionTitle} แล้ว`);
  };

  return (
    <div className="space-y-4">
      {/* Top Filter and Actions */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2.5">
          <Select
            value={selectedPosId}
            onChange={setSelectedPosId}
            options={[{ value: "all", label: "ทุกตำแหน่งงาน (HRM)" }, ...POSITION_OPTIONS]}
            className="w-full sm:w-80"
          />
          {selectedPosId !== "all" && (
            <Button
              variant="outline"
              size="sm"
              leftIcon={<Eye className="h-4 w-4 text-[#2563EB]" />}
              onClick={() => setViewProfileTarget(selectedPosId)}
              className="cursor-pointer"
            >
              ดูสเปกตำแหน่งฉบับเต็ม
            </Button>
          )}
        </div>
        <Button leftIcon={<Plus className="h-4 w-4" />} onClick={openCreate}>
          + กำหนดสมรรถนะประจำตำแหน่ง
        </Button>
      </div>

      {/* Selected Position Summary Bar (Clean flat minimalist) */}
      {activePositionSummary && (
        <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white border border-[#E2E8F0] text-[#2563EB] font-bold shadow-2xs">
              <Briefcase className="h-4 w-4" />
            </span>
            <div>
              <h4 className="text-xs font-bold text-[#0F172A] sm:text-sm">
                {activePositionSummary.title}
              </h4>
              <p className="text-[11px] text-[#64748B]">
                กำหนดแล้ว {activePositionSummary.count} สมรรถนะ
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 text-xs">
            <div className="rounded-lg bg-white border border-[#E2E8F0] px-3 py-1.5">
              <span className="text-[#64748B] block text-[10px]">น้ำหนักรวม</span>
              <span
                className={`font-bold ${
                  activePositionSummary.totalWeight === 100
                    ? "text-[#16A34A]"
                    : activePositionSummary.totalWeight > 100
                    ? "text-[#DC2626]"
                    : "text-[#D97706]"
                }`}
              >
                {activePositionSummary.totalWeight}% / 100%
              </span>
            </div>
            <div className="rounded-lg bg-white border border-[#E2E8F0] px-3 py-1.5">
              <span className="text-[#64748B] block text-[10px]">เกณฑ์บังคับ</span>
              <span className="font-bold text-[#2563EB]">
                {activePositionSummary.criticalCount} ทักษะ
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Position Competency Table */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={<FolderOpen className="h-6 w-6" />}
          title="ยังไม่ได้กำหนดสมรรถนะสำหรับตำแหน่งนี้"
          description="คลิกปุ่ม '+ กำหนดสมรรถนะประจำตำแหน่ง' เพื่อเลือกทักษะและระดับพฤติกรรมที่คาดหวัง"
        />
      ) : (
        <TableContainer className="rounded-xl border border-[#EEF2F6]">
          <Table>
            <TableHeader className="bg-[#F8FAFC]">
              <TableRow className="hover:bg-transparent">
                <TableHead className="w-[24%] pl-5">ตำแหน่งงาน (HRM)</TableHead>
                <TableHead>สมรรถนะที่กำหนด (Competency)</TableHead>
                <TableHead className="w-32 text-center">ระดับเป้าหมาย</TableHead>
                <TableHead className="w-24 text-center">น้ำหนัก</TableHead>
                <TableHead className="w-28 text-center">ความสำคัญ</TableHead>
                <TableHead className="w-36 text-center">วิธีประเมิน</TableHead>
                <TableHead className="w-24 pr-5 text-center">จัดการ</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((item) => {
                const comp = dictionary.find((d) => d.code === item.competencyCode);
                const lvlInfo = LEVEL_LABELS[item.targetLevel] || LEVEL_LABELS[3];
                const evalLabel = EVAL_METHOD_LABELS[item.evaluationMethod ?? "manager"] || "ประเมินโดยหัวหน้า";

                return (
                  <TableRow key={item.id}>
                    <TableCell className="py-3.5 pl-5">
                      <p className="font-semibold text-xs text-[#1E293B]">{item.positionTitle}</p>
                      <div className="mt-1 flex items-center gap-1.5">
                        <Badge variant="neutral">
                          {item.jobGrade}
                        </Badge>
                        <span className="text-[11px] text-[#64748B] truncate max-w-[150px]">
                          {item.department}
                        </span>
                      </div>
                    </TableCell>

                    <TableCell className="py-3.5">
                      <div className="flex items-center gap-1.5">
                        <span className="rounded-md bg-[#F1F5F9] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#475569]">
                          {item.competencyCode}
                        </span>
                        <span className="font-semibold text-xs text-[#1E293B]">
                          {item.competencyName}
                        </span>
                        <Badge
                          variant={
                            item.type === "Core"
                              ? "primary"
                              : item.type === "Managerial"
                              ? "warning"
                              : "success"
                          }
                        >
                          {item.type}
                        </Badge>
                      </div>
                      {item.notes && (
                        <p className="mt-1 text-[11px] text-[#64748B]">
                          {item.notes}
                        </p>
                      )}
                    </TableCell>

                    <TableCell className="py-3.5 text-center">
                      <Tooltip
                        content={
                          comp?.levels?.find((l) => l.level === item.targetLevel)?.behavior ||
                          "พฤติกรรมระดับนี้"
                        }
                      >
                        <span
                          className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-semibold ${lvlInfo.badge}`}
                        >
                          <Target className="h-3 w-3" />
                          <span>Lv.{item.targetLevel}</span>
                        </span>
                      </Tooltip>
                    </TableCell>

                    <TableCell className="py-3.5 text-center">
                      <span className="font-semibold text-xs text-[#1E293B]">
                        {item.weightPct ?? 25}%
                      </span>
                    </TableCell>

                    <TableCell className="py-3.5 text-center">
                      {item.critical ? (
                        <span className="inline-flex items-center rounded-md bg-amber-50 border border-amber-200 px-2 py-0.5 text-[11px] font-medium text-amber-900">
                          เกณฑ์บังคับ
                        </span>
                      ) : (
                        <span className="text-[11px] text-[#94A3B8]">
                          เสริม
                        </span>
                      )}
                    </TableCell>

                    <TableCell className="py-3.5 text-center">
                      <span className="text-xs text-[#475569]">
                        {evalLabel}
                      </span>
                    </TableCell>

                    <TableCell className="py-3.5 pr-5 text-center">
                      <div className="inline-flex items-center gap-1">
                        <Tooltip content="แก้ไขสเปกทักษะนี้">
                          <button
                            type="button"
                            onClick={() => openEdit(item)}
                            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[#64748B] hover:bg-[#EFF6FF] hover:text-[#2563EB] transition-colors"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                        </Tooltip>
                        <Tooltip content="นำออกจากตำแหน่ง">
                          <button
                            type="button"
                            onClick={() => handleDelete(item)}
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
      )}

      {/* ================= CLEAN POSITION COMPETENCY BUILDER MODAL ================= */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        size="lg"
        title={
          editing
            ? `ปรับสเปกสมรรถนะ: ${editing.competencyName}`
            : "กำหนดสมรรถนะประจำตำแหน่ง"
        }
        description="ผูกทักษะ กำหนดระดับที่คาดหวัง และตรวจสอบพฤติกรรมจริงที่ต้องทำให้ได้"
        footer={
          <div className="flex w-full items-center justify-between">
            <span className="text-xs text-[#64748B]">
              * พฤติกรรมด้านล่างจะถูกนำไปใช้เป็นเกณฑ์ประเมินของตำแหน่งนี้
            </span>
            <div className="flex items-center gap-2">
              <Button variant="outline" onClick={() => setModalOpen(false)}>
                ยกเลิก
              </Button>
              <Button onClick={handleSave}>
                {editing ? "บันทึกการแก้ไข" : "บันทึกข้อมูล"}
              </Button>
            </div>
          </div>
        }
      >
        <div className="space-y-4 py-1 max-h-[72vh] overflow-y-auto pr-1">
          {/* Section 1: Position & Competency Selection */}
          {!editing ? (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Select
                label="เลือกตำแหน่งงาน (HRM) *"
                value={formPosId}
                onChange={setFormPosId}
                options={POSITION_OPTIONS}
              />
              <Select
                label="เลือกสมรรถนะจากคลัง *"
                value={formCompCode}
                onChange={setFormCompCode}
                options={dictionary.map((d) => ({
                  value: d.code,
                  label: `${d.code} — ${d.name} (${d.type})`,
                }))}
              />
            </div>
          ) : (
            <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 flex items-center justify-between">
              <div>
                <span className="text-[11px] text-[#64748B] block">ตำแหน่งงาน</span>
                <span className="font-semibold text-xs text-[#0F172A]">{editing.positionTitle}</span>
              </div>
              <div className="text-right">
                <span className="text-[11px] text-[#64748B] block">สมรรถนะ</span>
                <span className="font-semibold text-xs text-[#2563EB]">
                  {editing.competencyCode} — {editing.competencyName}
                </span>
              </div>
            </div>
          )}

          {/* Section 2: Target Level, Weight, Critical Gate & Eval Method */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Select
              label="ระดับเป้าหมายที่คาดหวัง *"
              value={formTargetLevel}
              onChange={setFormTargetLevel}
              options={[
                { value: "1", label: "Level 1 — Basic" },
                { value: "2", label: "Level 2 — Intermediate" },
                { value: "3", label: "Level 3 — Practitioner" },
                { value: "4", label: "Level 4 — Advanced" },
                { value: "5", label: "Level 5 — Expert" },
              ]}
            />
            <Input
              label="ค่าน้ำหนักความสำคัญ (Weight %)"
              type="number"
              min={1}
              max={100}
              value={formWeight}
              onChange={(e) => setFormWeight(e.target.value)}
              placeholder="เช่น 25"
            />
            <Select
              label="ความสำคัญต่อตำแหน่ง"
              value={formCritical}
              onChange={setFormCritical}
              options={[
                { value: "true", label: "เกณฑ์บังคับ (Critical)" },
                { value: "false", label: "สมรรถนะเสริม (Secondary)" },
              ]}
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Select
              label="วิธีการประเมินผลสำหรับตำแหน่งนี้"
              value={formEvalMethod}
              onChange={(v) =>
                setFormEvalMethod(v as "manager" | "assessment" | "portfolio")
              }
              options={[
                { value: "manager", label: "ประเมินโดยหัวหน้างาน (Manager Review)" },
                { value: "assessment", label: "สอบวัดผล LMS (Online Exam)" },
                { value: "portfolio", label: "ตรวจผลงานจริง / โปรเจกต์ (Portfolio)" },
              ]}
            />
            <Input
              label="หมายเหตุเกณฑ์ของตำแหน่ง"
              placeholder="เช่น ต้องผ่านเกณฑ์ก่อนรับรองงานระดับ Production"
              value={formNotes}
              onChange={(e) => setFormNotes(e.target.value)}
            />
          </div>

          {/* Section 3: CLEAN EXPECTED BEHAVIOR PREVIEW */}
          <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 space-y-2">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-2">
              <span className="text-xs font-bold text-[#0F172A] flex items-center gap-1.5">
                <Target className="h-4 w-4 text-[#2563EB]" />
                <span>พฤติกรรมจริงที่คาดหวัง (Expected Behavior at Level {formTargetLevel})</span>
              </span>
              <span className="text-[11px] text-[#64748B]">
                ดึงจากคลังสมรรถนะ
              </span>
            </div>

            <p className="text-xs text-[#334155] leading-relaxed bg-white p-3 rounded-lg border border-[#E2E8F0]">
              {currentLevelBehavior}
            </p>

            {/* Linked courses preview */}
            {currentFormComp?.mappedCourses && currentFormComp.mappedCourses.length > 0 && (
              <div className="pt-1 flex flex-wrap items-center gap-1.5 text-[11px]">
                <span className="text-[#64748B] font-medium flex items-center gap-1">
                  <GraduationCap className="h-3.5 w-3.5 text-[#16A34A]" />
                  <span>วิชาอบรม LMS รองรับ:</span>
                </span>
                {currentFormComp.mappedCourses.map((c, idx) => (
                  <span
                    key={idx}
                    className="rounded bg-white text-[#16A34A] border border-[#DCFCE7] px-2 py-0.5 text-[10px] font-medium"
                  >
                    ✓ {c}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </Modal>

      {/* ================= FULL POSITION COMPETENCY PROFILE MODAL ================= */}
      <Modal
        open={Boolean(viewProfileTarget)}
        onClose={() => setViewProfileTarget(null)}
        title="สเปกสมรรถนะประจำตำแหน่ง (Job Competency Profile)"
        size="lg"
        footer={
          <Button variant="outline" onClick={() => setViewProfileTarget(null)}>
            ปิดหน้าต่าง
          </Button>
        }
      >
        {viewProfileTarget && (
          <div className="space-y-4 py-1 max-h-[72vh] overflow-y-auto pr-1">
            <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
              <span className="text-xs text-[#64748B] block">ตำแหน่งงาน</span>
              <h3 className="text-sm font-bold text-[#0F172A]">
                {POSITION_OPTIONS.find((p) => p.value === viewProfileTarget)?.label}
              </h3>
            </div>

            <div className="space-y-2">
              <h4 className="text-xs font-bold text-[#0F172A] flex items-center gap-1.5">
                <Layers className="h-4 w-4 text-[#2563EB]" />
                <span>รายการสมรรถนะทั้งหมดของตำแหน่ง</span>
              </h4>

              <div className="space-y-2">
                {items
                  .filter((i) => i.positionId === viewProfileTarget)
                  .map((pItem) => {
                    const comp = dictionary.find((d) => d.code === pItem.competencyCode);
                    const lvlBehavior =
                      comp?.levels?.find((l) => l.level === pItem.targetLevel)?.behavior ||
                      "พฤติกรรมตามเกณฑ์";

                    return (
                      <div
                        key={pItem.id}
                        className="rounded-xl border border-[#E2E8F0] bg-white p-3 space-y-2"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="rounded bg-[#F1F5F9] font-mono text-[10px] font-bold text-[#475569] px-1.5 py-0.5">
                              {pItem.competencyCode}
                            </span>
                            <span className="text-xs font-bold text-[#0F172A]">
                              {pItem.competencyName}
                            </span>
                            <Badge
                              variant={
                                pItem.type === "Core"
                                  ? "primary"
                                  : pItem.type === "Managerial"
                                  ? "warning"
                                  : "success"
                              }
                            >
                              {pItem.type}
                            </Badge>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="rounded bg-blue-50 text-[#2563EB] border border-blue-200 px-2 py-0.5 text-xs font-semibold">
                              เป้าหมาย: Level {pItem.targetLevel}
                            </span>
                            <span className="rounded bg-[#F1F5F9] px-2 py-0.5 text-xs font-semibold text-[#475569]">
                              น้ำหนัก {pItem.weightPct ?? 25}%
                            </span>
                          </div>
                        </div>

                        <p className="text-xs text-[#334155] leading-relaxed bg-[#F8FAFC] p-2.5 rounded-lg border border-[#E2E8F0]">
                          <strong className="text-[#0F172A]">พฤติกรรมที่คาดหวัง:</strong> {lvlBehavior}
                        </p>

                        <div className="flex items-center justify-between text-[11px] text-[#64748B] pt-0.5">
                          <span>
                            วิธีประเมิน: {EVAL_METHOD_LABELS[pItem.evaluationMethod ?? "manager"]}
                          </span>
                          {pItem.critical && (
                            <span className="text-amber-800 font-semibold flex items-center gap-1">
                              เกณฑ์บังคับเลื่อนตำแหน่ง
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
