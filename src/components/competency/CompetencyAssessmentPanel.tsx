"use client";

import { useMemo, useState } from "react";
import { formatCurrentThaiDate } from "@/utils/thaiDate";
import { competencyService } from "@/services/competencyService";
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Eye,
  FolderOpen,
  Pencil,
  Send,
  Sparkles,
} from "lucide-react";
import {
  Badge,
  Button,
  EmptyState,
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
  AssessmentStatus,
  CompetencyAssessmentItem,
  CompetencyDictItem,
  CompetencyType,
} from "@/data/mock/competencyFramework";

interface CompetencyAssessmentPanelProps {
  items: CompetencyAssessmentItem[];
  dictionary?: CompetencyDictItem[];
  onChange: (items: CompetencyAssessmentItem[]) => void;
  onNotify: (message: string) => void;
}

const PAGE_SIZE = 6;

const TYPE_META: Record<CompetencyType, { label: string; variant: "primary" | "warning" | "success" }> = {
  Core: { label: "Core", variant: "primary" },
  Managerial: { label: "Managerial", variant: "warning" },
  Functional: { label: "Functional", variant: "success" },
};

const METHOD_LABELS: Record<string, string> = {
  manager: "หัวหน้างานประเมินโดยตรง",
  portfolio: "แฟ้มผลงาน / Evidence Review",
  assessment: "แบบทดสอบ / ข้อสอบออนไลน์",
};

export function CompetencyAssessmentPanel({
  items,
  dictionary = [],
  onChange,
  onNotify,
}: CompetencyAssessmentPanelProps) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | AssessmentStatus>("all");
  const [gapFilter, setGapFilter] = useState<"all" | "gap" | "met" | "exceeded">("all");
  const [typeFilter, setTypeFilter] = useState<"all" | CompetencyType>("all");
  const [page, setPage] = useState(1);

  // Assess / Edit Modal state
  const [selectedAssess, setSelectedAssess] = useState<CompetencyAssessmentItem | null>(null);
  const [formActualLevel, setFormActualLevel] = useState<number>(3);
  const [formEvaluationMethod, setFormEvaluationMethod] = useState<"manager" | "assessment" | "portfolio">("manager");
  const [formEvidence, setFormEvidence] = useState("");
  const [formFeedback, setFormFeedback] = useState("");
  const [formRouteIdp, setFormRouteIdp] = useState(false);

  // Detail View Modal state
  const [selectedView, setSelectedView] = useState<CompetencyAssessmentItem | null>(null);

  // Filter items
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (statusFilter !== "all" && item.status !== statusFilter) return false;
      if (typeFilter !== "all" && item.type !== typeFilter) return false;

      const gap = item.actualLevel !== null ? item.actualLevel - item.targetLevel : null;
      if (gapFilter === "gap" && (gap === null || gap >= 0)) return false;
      if (gapFilter === "met" && gap !== 0) return false;
      if (gapFilter === "exceeded" && (gap === null || gap <= 0)) return false;

      if (!q) return true;
      return (
        item.code.toLowerCase().includes(q) ||
        item.employeeName.toLowerCase().includes(q) ||
        item.employeeCode.toLowerCase().includes(q) ||
        item.competencyName.toLowerCase().includes(q) ||
        item.department.toLowerCase().includes(q) ||
        item.position.toLowerCase().includes(q)
      );
    });
  }, [items, search, statusFilter, gapFilter, typeFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paged = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  // Find linked competency definition from dictionary
  const getCompetencyDef = (item: CompetencyAssessmentItem | null) => {
    if (!item) return null;
    return dictionary.find(
      (d) =>
        (item.competencyCode && d.code === item.competencyCode) ||
        d.name === item.competencyName
    ) ?? null;
  };

  const currentDef = useMemo(() => getCompetencyDef(selectedAssess), [selectedAssess, dictionary]);
  const viewDef = useMemo(() => getCompetencyDef(selectedView), [selectedView, dictionary]);

  // Open assess modal
  const openAssessModal = (item: CompetencyAssessmentItem) => {
    setSelectedAssess(item);
    const initialLevel = item.actualLevel ?? item.targetLevel;
    setFormActualLevel(initialLevel);
    setFormEvaluationMethod(item.evaluationMethod ?? "manager");
    setFormEvidence(item.evidence ?? "");
    setFormFeedback(item.feedback ?? "");
    setFormRouteIdp(item.idpStatus === "routed");
  };

  // Save assessment
  const handleSaveAssessment = () => {
    if (!selectedAssess) return;
    const actual = formActualLevel;
    const today = formatCurrentThaiDate();
    const gap = actual - selectedAssess.targetLevel;
    const isIdp = gap < 0 && formRouteIdp;

    const updatedCourses =
      selectedAssess.recommendedCourses && selectedAssess.recommendedCourses.length > 0
        ? selectedAssess.recommendedCourses
        : currentDef?.mappedCourses ?? [];

    onChange(
      items.map((item) =>
        item.id === selectedAssess.id
          ? {
              ...item,
              actualLevel: actual,
              assessedDate: today,
              status: "assessed",
              evaluationMethod: formEvaluationMethod,
              evidence: formEvidence.trim(),
              feedback: formFeedback.trim(),
              idpStatus: isIdp ? "routed" : item.idpStatus ?? "none",
              recommendedCourses: updatedCourses,
            }
          : item
      )
    );

    if (isIdp) {
      competencyService.routeToIdp({
        employeeCode: selectedAssess.employeeCode,
        employeeName: selectedAssess.employeeName,
        department: selectedAssess.department,
        position: selectedAssess.position,
        competencyName: selectedAssess.competencyName,
        recommendedTitle:
          updatedCourses[0] || `พัฒนาสมรรถนะ ${selectedAssess.competencyName}`,
        currentLevel: actual,
        targetLevel: selectedAssess.targetLevel,
      });
    }

    const idpMsg = isIdp ? " และส่งเข้าแผนพัฒนาตนเอง (IDP) เรียบร้อยแล้ว" : "";
    onNotify(`บันทึกผลประเมินสมรรถนะของ ${selectedAssess.employeeName} (Lv.${actual}) เรียบร้อยแล้ว${idpMsg}`);
    setSelectedAssess(null);
  };

  // Fast route to IDP from table row
  const handleQuickRouteIdp = (item: CompetencyAssessmentItem) => {
    const res = competencyService.routeToIdp({
      employeeCode: item.employeeCode,
      employeeName: item.employeeName,
      department: item.department,
      position: item.position,
      competencyName: item.competencyName,
      recommendedTitle:
        item.recommendedCourses?.[0] || `พัฒนาสมรรถนะ ${item.competencyName}`,
      currentLevel: item.actualLevel ?? undefined,
      targetLevel: item.targetLevel,
    });

    onChange(
      items.map((i) =>
        i.id === item.id
          ? {
              ...i,
              idpStatus: "routed",
            }
          : i
      )
    );
    onNotify(
      `ส่งรายการสมรรถนะของ ${item.employeeName} เข้าแผน ${res.idpCode} เรียบร้อยแล้ว`
    );
  };

  return (
    <div className="space-y-4">
      {/* Search and Filters Header */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-1 flex-wrap items-center gap-2.5">
          <SearchBar
            value={search}
            onChange={(v) => {
              setSearch(v);
              setPage(1);
            }}
            placeholder="ค้นหาชื่อพนักงาน, รหัส, แผนก หรือสมรรถนะ..."
            className="w-full sm:w-72"
          />
          <Select
            aria-label="กรองตามสถานะการประเมิน"
            value={statusFilter}
            onChange={(val) => {
              setStatusFilter(val as "all" | AssessmentStatus);
              setPage(1);
            }}
            options={[
              { value: "all", label: "สถานะ: ทั้งหมด" },
              { value: "assessed", label: "ประเมินแล้ว" },
              { value: "pending", label: "รอประเมิน" },
            ]}
            className="w-40"
          />
          <Select
            aria-label="กรองตามผล Gap"
            value={gapFilter}
            onChange={(val) => {
              setGapFilter(val as "all" | "gap" | "met" | "exceeded");
              setPage(1);
            }}
            options={[
              { value: "all", label: "ผล Gap: ทั้งหมด" },
              { value: "gap", label: "มี Gap (ต่ำกว่าเป้าหมาย)" },
              { value: "met", label: "ตามเกณฑ์ตำแหน่ง" },
              { value: "exceeded", label: "สูงกว่าเกณฑ์ (+)" },
            ]}
            className="w-44"
          />
          <Select
            aria-label="กรองตามประเภทสมรรถนะ"
            value={typeFilter}
            onChange={(val) => {
              setTypeFilter(val as "all" | CompetencyType);
              setPage(1);
            }}
            options={[
              { value: "all", label: "ประเภท: ทั้งหมด" },
              { value: "Core", label: "Core Competency" },
              { value: "Managerial", label: "Managerial" },
              { value: "Functional", label: "Functional" },
            ]}
            className="w-40"
          />
        </div>
        <div className="text-xs text-[#64748B]">
          แสดง {filtered.length} รายการ จากทั้งหมด {items.length} รายการ
        </div>
      </div>

      {/* Main Assessment Table */}
      {paged.length === 0 ? (
        <EmptyState
          icon={<FolderOpen className="h-6 w-6" />}
          title="ไม่พบรายการประเมินสมรรถนะ"
          description="ลองปรับคำค้นหาหรือเปลี่ยนตัวกรองสถานะการประเมิน"
        />
      ) : (
        <TableContainer>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[22%]">พนักงาน / ตำแหน่ง</TableHead>
                <TableHead className="w-[24%]">สมรรถนะที่ประเมิน</TableHead>
                <TableHead className="w-[12%] text-center">ตนเอง vs จริง</TableHead>
                <TableHead className="w-[12%] text-center">เป้าหมาย vs จริง</TableHead>
                <TableHead className="w-[10%] text-center">ผล Gap</TableHead>
                <TableHead className="w-[10%] text-center">แผน IDP</TableHead>
                <TableHead className="w-[10%] text-center">จัดการ</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paged.map((item) => {
                const gap = item.actualLevel !== null ? item.actualLevel - item.targetLevel : null;
                const typeMeta = TYPE_META[item.type];

                return (
                  <TableRow key={item.id}>
                    {/* Employee Info */}
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <span className="inline-block rounded-md bg-[#F1F5F9] px-1.5 py-0.5 font-mono text-[11px] font-semibold text-[#475569]">
                          {item.employeeCode}
                        </span>
                        <span className="font-semibold text-[#1E293B]">{item.employeeName}</span>
                      </div>
                      <div className="mt-1 text-xs text-[#64748B]">
                        {item.position}
                      </div>
                      <div className="text-[11px] text-[#94A3B8]">
                        {item.department}
                      </div>
                    </TableCell>

                    {/* Competency & Assessor */}
                    <TableCell>
                      <div className="font-medium text-[#1E293B]">{item.competencyName}</div>
                      <div className="mt-1 flex flex-wrap items-center gap-1.5">
                        <Badge variant={typeMeta.variant}>
                          {typeMeta.label}
                        </Badge>
                        <span className="text-[11px] text-[#64748B]">
                          ผู้ประเมิน: {item.assessorName}
                        </span>
                      </div>
                      {item.evaluationMethod && (
                        <div className="mt-0.5 text-[11px] text-[#94A3B8]">
                          {METHOD_LABELS[item.evaluationMethod] ?? item.evaluationMethod}
                        </div>
                      )}
                    </TableCell>

                    {/* Self vs Actual */}
                    <TableCell className="text-center">
                      <Tooltip
                        content={`ประเมินตนเอง: Lv.${item.selfLevel ?? "—"} / ผลที่หัวหน้าประเมิน: ${item.actualLevel !== null ? `Lv.${item.actualLevel}` : "รอประเมิน"}`}
                      >
                        <div className="inline-flex items-center gap-1.5 rounded-lg border border-[#EEF2F6] bg-[#F8FAFC] px-2.5 py-1 text-xs font-semibold">
                          <span className="text-[#64748B]">
                            {item.selfLevel !== undefined ? `Lv.${item.selfLevel}` : "—"}
                          </span>
                          <span className="text-[#CBD5E1]">/</span>
                          <span
                            className={
                              item.actualLevel === null
                                ? "text-[#94A3B8]"
                                : item.actualLevel >= item.targetLevel
                                  ? "text-emerald-600 font-bold"
                                  : "text-amber-600 font-bold"
                            }
                          >
                            {item.actualLevel !== null ? `Lv.${item.actualLevel}` : "—"}
                          </span>
                        </div>
                      </Tooltip>
                    </TableCell>

                    {/* Target vs Actual */}
                    <TableCell className="text-center">
                      <Tooltip
                        content={
                          item.actualLevel !== null
                            ? `ระดับเป้าหมายประจำตำแหน่ง Lv.${item.targetLevel} / ผลจริง Lv.${item.actualLevel}`
                            : `ระดับเป้าหมายประจำตำแหน่ง Lv.${item.targetLevel} (รอประเมินผล)`
                        }
                      >
                        <div className="inline-flex items-center gap-1.5 rounded-lg border border-[#EEF2F6] bg-[#F8FAFC] px-2.5 py-1 text-xs font-semibold">
                          <span className="text-[#64748B]">Lv.{item.targetLevel}</span>
                          <span className="text-[#CBD5E1]">→</span>
                          <span
                            className={
                              item.actualLevel === null
                                ? "text-[#94A3B8]"
                                : item.actualLevel >= item.targetLevel
                                  ? "text-emerald-600 font-bold"
                                  : "text-rose-600 font-bold"
                            }
                          >
                            {item.actualLevel !== null ? `Lv.${item.actualLevel}` : "—"}
                          </span>
                        </div>
                      </Tooltip>
                    </TableCell>

                    {/* Gap */}
                    <TableCell className="text-center">
                      {gap === null ? (
                        <span className="text-xs text-[#94A3B8]">รอผล</span>
                      ) : gap < 0 ? (
                        <Tooltip content={`ต่ำกว่าเป้าหมายตำแหน่ง ${Math.abs(gap)} ระดับ — ต้องบรรจุในแผน IDP`}>
                          <Badge variant="danger">{gap} ระดับ</Badge>
                        </Tooltip>
                      ) : gap === 0 ? (
                        <Tooltip content="ตรงตามเกณฑ์มาตรฐานของตำแหน่งงาน">
                          <Badge variant="success">ตามเกณฑ์</Badge>
                        </Tooltip>
                      ) : (
                        <Tooltip content={`สูงกว่าเกณฑ์ตำแหน่ง +${gap} ระดับ — ศักยภาพเป็นพี่เลี้ยง/วิทยากร`}>
                          <Badge variant="primary">+{gap} ระดับ</Badge>
                        </Tooltip>
                      )}
                    </TableCell>

                    {/* IDP Action */}
                    <TableCell className="text-center">
                      {item.idpStatus === "routed" ? (
                        <Tooltip content="ส่งเข้าแผนพัฒนาตนเอง (IDP) เรียบร้อยแล้ว">
                          <Badge variant="neutral">ส่งเข้า IDP แล้ว</Badge>
                        </Tooltip>
                      ) : gap !== null && gap < 0 ? (
                        <Tooltip content="คลิกเพื่อส่งสมรรถนะที่มี Gap เข้าแผนพัฒนาตนเอง (IDP)">
                          <button
                            type="button"
                            onClick={() => handleQuickRouteIdp(item)}
                            className="inline-flex items-center gap-1 rounded-md border border-rose-200 bg-rose-50 px-2 py-0.5 text-xs font-medium text-rose-700 hover:bg-rose-100 transition-colors"
                          >
                            <Send className="h-3 w-3" />
                            <span>ส่ง IDP</span>
                          </button>
                        </Tooltip>
                      ) : (
                        <span className="text-xs text-[#CBD5E1]">—</span>
                      )}
                    </TableCell>

                    {/* Actions */}
                    <TableCell>
                      <div className="flex items-center justify-center gap-1.5">
                        <Tooltip content="ดูรายละเอียดผลการประเมินและหลักฐานเชิงประจักษ์">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => setSelectedView(item)}
                            className="h-8 w-8 p-0"
                          >
                            <Eye className="h-3.5 w-3.5 text-[#64748B]" />
                          </Button>
                        </Tooltip>
                        <Tooltip
                          content={
                            item.status === "assessed"
                              ? "ปรับปรุงระดับผลประเมินและข้อเสนอแนะ"
                              : "บันทึกผลการประเมินสมรรถนะ"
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
                            onClick={() => openAssessModal(item)}
                            className="h-8 px-2.5 text-xs"
                          >
                            {item.status === "pending" ? "ประเมิน" : "ปรับปรุง"}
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

      {/* Pagination */}
      {totalPages > 1 && (
        <Pagination
          currentPage={safePage}
          onPageChange={setPage}
          totalItems={filtered.length}
          pageSize={PAGE_SIZE}
        />
      )}

      {/* ------------------------------------------------------------- */}
      {/* Real-World Evaluation Modal (Evidence-based Assessment Form)    */}
      {/* ------------------------------------------------------------- */}
      <Modal
        open={Boolean(selectedAssess)}
        onClose={() => setSelectedAssess(null)}
        title="บันทึกผลการประเมินสมรรถนะรายบุคคล"
        description={
          selectedAssess
            ? `${selectedAssess.employeeName} (${selectedAssess.position}) — ${selectedAssess.competencyName}`
            : undefined
        }
        size="lg"
        footer={
          <div className="flex w-full items-center justify-between">
            <div className="text-xs text-[#64748B]">
              {selectedAssess && (
                <span>
                  เกณฑ์ตำแหน่ง: <strong>Lv.{selectedAssess.targetLevel}</strong> | ผลประเมินจริง:{" "}
                  <strong>Lv.{formActualLevel}</strong> (Gap:{" "}
                  <span
                    className={
                      formActualLevel >= selectedAssess.targetLevel
                        ? "text-emerald-600 font-bold"
                        : "text-rose-600 font-bold"
                    }
                  >
                    {formActualLevel - selectedAssess.targetLevel >= 0
                      ? `+${formActualLevel - selectedAssess.targetLevel}`
                      : `${formActualLevel - selectedAssess.targetLevel}`}
                  </span>
                  )
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" onClick={() => setSelectedAssess(null)}>
                ยกเลิก
              </Button>
              <Button
                variant="primary"
                leftIcon={<CheckCircle2 className="h-4 w-4" />}
                onClick={handleSaveAssessment}
              >
                บันทึกผลประเมิน
              </Button>
            </div>
          </div>
        }
      >
        {selectedAssess && (
          <div className="space-y-5">
            {/* Context Summary Cards */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 rounded-xl border border-[#EEF2F6] bg-[#F8FAFC] p-3.5 text-xs">
              <div>
                <span className="text-[#64748B]">ระดับเป้าหมายตำแหน่ง</span>
                <div className="mt-0.5 font-bold text-[#1E293B]">Lv.{selectedAssess.targetLevel} / 5</div>
              </div>
              <div>
                <span className="text-[#64748B]">ผลประเมินตนเอง (Self)</span>
                <div className="mt-0.5 font-semibold text-[#1E293B]">
                  {selectedAssess.selfLevel ? `Lv.${selectedAssess.selfLevel}` : "ยังไม่ได้ทำ"}
                </div>
              </div>
              <div>
                <span className="text-[#64748B]">ผู้ประเมิน</span>
                <div className="mt-0.5 font-medium text-[#1E293B] truncate">{selectedAssess.assessorName}</div>
              </div>
              <div>
                <span className="text-[#64748B]">รอบการประเมิน</span>
                <div className="mt-0.5 font-medium text-[#1E293B]">รอบประจำปี 2569</div>
              </div>
            </div>

            {/* Evaluation Method Selector */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#334155]">
                วิธีการประเมินผลสมรรถนะ
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { value: "manager", label: "หัวหน้างานประเมินโดยตรง" },
                  { value: "portfolio", label: "พิจารณาแฟ้มผลงาน (Evidence)" },
                  { value: "assessment", label: "แบบทดสอบสมรรถนะ" },
                ].map((m) => (
                  <button
                    key={m.value}
                    type="button"
                    onClick={() => setFormEvaluationMethod(m.value as "manager" | "assessment" | "portfolio")}
                    className={`rounded-lg border px-3 py-2 text-left text-xs transition-colors ${
                      formEvaluationMethod === m.value
                        ? "border-[#2563EB] bg-[#EFF6FF] font-semibold text-[#1D4ED8]"
                        : "border-[#E2E8F0] bg-white text-[#475569] hover:bg-[#F8FAFC]"
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Behavioral Rubrics Matrix: Level Selection Bar */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-[#334155]">
                  ระดับสมรรถนะที่ประเมินได้จริง (Actual Level 1–5) *
                </label>
                <span className="text-[11px] text-[#64748B]">
                  คลิกเลเวลเพื่อเทียบพฤติกรรมบ่งชี้ที่คาดหวัง
                </span>
              </div>

              {/* 5-Level Radio Selector */}
              <div className="grid grid-cols-5 gap-1.5">
                {[1, 2, 3, 4, 5].map((lvl) => {
                  const isSelected = formActualLevel === lvl;
                  const isTarget = selectedAssess.targetLevel === lvl;
                  return (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setFormActualLevel(lvl)}
                      className={`relative flex flex-col items-center justify-center rounded-xl border p-2.5 text-center transition-all ${
                        isSelected
                          ? "border-[#2563EB] bg-[#2563EB] text-white shadow-xs"
                          : "border-[#E2E8F0] bg-white text-[#334155] hover:border-[#CBD5E1] hover:bg-[#F8FAFC]"
                      }`}
                    >
                      {isTarget && (
                        <span
                          className={`absolute -top-2 rounded-full px-1.5 py-0.2 text-[9px] font-bold ${
                            isSelected ? "bg-amber-300 text-amber-900" : "bg-[#2563EB] text-white"
                          }`}
                        >
                          เป้าหมาย
                        </span>
                      )}
                      <span className="text-xs font-bold">Lv.{lvl}</span>
                      <span
                        className={`text-[10px] mt-0.5 line-clamp-1 ${
                          isSelected ? "text-blue-100" : "text-[#64748B]"
                        }`}
                      >
                        {lvl === 1 && "Awareness"}
                        {lvl === 2 && "Basic"}
                        {lvl === 3 && "Practitioner"}
                        {lvl === 4 && "Advanced"}
                        {lvl === 5 && "Expert"}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Dynamic Behavioral Indicator Preview for Selected Level */}
              <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-xs">
                <div className="flex items-center justify-between text-[#64748B]">
                  <span className="font-semibold text-[#1E293B]">
                    พฤติกรรมบ่งชี้ที่คาดหวังของ ระดับ {formActualLevel}:
                  </span>
                  {formActualLevel === selectedAssess.targetLevel ? (
                    <span className="text-emerald-700 font-medium">ตรงตามเกณฑ์ของตำแหน่ง</span>
                  ) : formActualLevel > selectedAssess.targetLevel ? (
                    <span className="text-[#2563EB] font-medium">
                      สูงกว่าเกณฑ์ตำแหน่ง (+{formActualLevel - selectedAssess.targetLevel})
                    </span>
                  ) : (
                    <span className="text-rose-700 font-medium">
                      ต่ำกว่าเกณฑ์ตำแหน่ง ({formActualLevel - selectedAssess.targetLevel})
                    </span>
                  )}
                </div>
                <p className="mt-1 text-[#334155] leading-relaxed">
                  {currentDef?.levels?.find((l) => l.level === formActualLevel)?.behavior ??
                    "แสดงออกถึงความเข้าใจในระดับการทำงาน ปฏิบัติหน้าที่ตามกระบวนการมาตรฐานที่กำหนดไว้ได้อย่างถูกต้องครบถ้วน"}
                </p>
              </div>

              {/* Negative Indicator Warning if any */}
              {currentDef?.negativeIndicators && (
                <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50/70 p-2.5 text-xs text-rose-800">
                  <AlertCircle className="h-4 w-4 shrink-0 text-rose-600 mt-0.5" />
                  <div>
                    <span className="font-semibold">ข้อสังเกตพฤติกรรมที่ไม่พึงประสงค์ (Negative Indicators): </span>
                    <span>{currentDef.negativeIndicators}</span>
                  </div>
                </div>
              )}
            </div>

            {/* Evidence & Project Showcase Field */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#334155]">
                หลักฐานเชิงประจักษ์ / ตัวอย่างผลงานที่นำมาพิจารณา (Evidence & Achievements)
              </label>
              <textarea
                rows={3}
                value={formEvidence}
                onChange={(e) => setFormEvidence(e.target.value)}
                placeholder="ระบุโครงการ ชิ้นงาน ลิงก์แดชบอร์ด หรือผลการสังเกตพฤติกรรมจริงในงาน..."
                className="w-full rounded-xl border border-[#E2E8F0] p-3 text-xs text-[#1E293B] focus:border-[#2563EB] focus:outline-hidden"
              />
            </div>

            {/* Manager Feedback Field */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#334155]">
                ข้อเสนอแนะในการพัฒนาและโค้ชชิ่ง (Manager Coaching Feedback)
              </label>
              <textarea
                rows={2}
                value={formFeedback}
                onChange={(e) => setFormFeedback(e.target.value)}
                placeholder="ระบุจุดแข็งและแนวทางพัฒนาเพื่อสนับสนุนให้พนักงานเติบโตหรือปิด Gap..."
                className="w-full rounded-xl border border-[#E2E8F0] p-3 text-xs text-[#1E293B] focus:border-[#2563EB] focus:outline-hidden"
              />
            </div>

            {/* Gap Action & IDP Bridge (When Actual < Target) */}
            {formActualLevel < selectedAssess.targetLevel && (
              <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-3.5 space-y-2.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 font-semibold text-amber-900 text-xs">
                    <Sparkles className="h-4 w-4 text-amber-600" />
                    <span>ตรวจพบช่องว่างทักษะ (Skill Gap: {formActualLevel - selectedAssess.targetLevel} ระดับ)</span>
                  </div>
                  <label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-amber-900">
                    <input
                      type="checkbox"
                      checked={formRouteIdp}
                      onChange={(e) => setFormRouteIdp(e.target.checked)}
                      className="rounded border-[#CBD5E1] text-[#2563EB] focus:ring-0"
                    />
                    <span>ส่งเข้าแผนพัฒนาตนเอง (Send to IDP)</span>
                  </label>
                </div>

                {/* Recommended Courses from Dictionary */}
                {currentDef?.mappedCourses && currentDef.mappedCourses.length > 0 && (
                  <div className="space-y-1 text-xs">
                    <div className="text-[11px] text-amber-800 font-medium">
                      หลักสูตรฝึกอบรมที่เชื่อมโยงกับสมรรถนะนี้ (LMS Courses):
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {currentDef.mappedCourses.map((c) => (
                        <span
                          key={c}
                          className="inline-flex items-center gap-1 rounded-md bg-white border border-amber-200 px-2 py-1 text-[11px] font-medium text-amber-900 shadow-2xs"
                        >
                          <BookOpen className="h-3 w-3 text-amber-600" />
                          {c}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* ------------------------------------------------------------- */}
      {/* Detail View Modal (Full Assessment Profile)                   */}
      {/* ------------------------------------------------------------- */}
      <Modal
        open={Boolean(selectedView)}
        onClose={() => setSelectedView(null)}
        title="สรุปผลการประเมินสมรรถนะรายบุคคล"
        description={
          selectedView
            ? `${selectedView.employeeName} (${selectedView.employeeCode}) — ${selectedView.position}`
            : undefined
        }
        size="md"
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setSelectedView(null)}>
              ปิดหน้าต่าง
            </Button>
            {selectedView && (
              <Button
                variant="primary"
                leftIcon={<Pencil className="h-3.5 w-3.5" />}
                onClick={() => {
                  const target = selectedView;
                  setSelectedView(null);
                  openAssessModal(target);
                }}
              >
                แก้ไขผลประเมิน
              </Button>
            )}
          </div>
        }
      >
        {selectedView && (
          <div className="space-y-4 text-xs">
            {/* Header Card */}
            <div className="rounded-xl border border-[#EEF2F6] bg-[#F8FAFC] p-3.5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-[#1E293B] text-sm">
                  {selectedView.competencyName}
                </span>
                <Badge variant={TYPE_META[selectedView.type].variant}>
                  {TYPE_META[selectedView.type].label}
                </Badge>
              </div>
              <div className="grid grid-cols-3 gap-2 pt-1 border-t border-[#EEF2F6] text-center">
                <div>
                  <div className="text-[11px] text-[#64748B]">เป้าหมายตำแหน่ง</div>
                  <div className="font-bold text-sm text-[#1E293B]">Lv.{selectedView.targetLevel}</div>
                </div>
                <div>
                  <div className="text-[11px] text-[#64748B]">ประเมินตนเอง</div>
                  <div className="font-semibold text-sm text-[#475569]">
                    {selectedView.selfLevel ? `Lv.${selectedView.selfLevel}` : "—"}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-[#64748B]">ผลประเมินจริง</div>
                  <div
                    className={`font-bold text-sm ${
                      selectedView.actualLevel === null
                        ? "text-[#94A3B8]"
                        : selectedView.actualLevel >= selectedView.targetLevel
                          ? "text-emerald-600"
                          : "text-rose-600"
                    }`}
                  >
                    {selectedView.actualLevel !== null ? `Lv.${selectedView.actualLevel}` : "รอประเมิน"}
                  </div>
                </div>
              </div>
            </div>

            {/* Assessment Details */}
            <div className="rounded-xl border border-[#E2E8F0] p-3.5 space-y-3">
              <div>
                <span className="text-[#64748B] block">ผู้ประเมินและวันที่:</span>
                <div className="mt-0.5 font-medium text-[#1E293B]">
                  {selectedView.assessorName} • บันทึกเมื่อ {selectedView.assessedDate}
                </div>
              </div>

              <div>
                <span className="text-[#64748B] block">วิธีการประเมิน:</span>
                <div className="mt-0.5 font-medium text-[#1E293B]">
                  {selectedView.evaluationMethod
                    ? METHOD_LABELS[selectedView.evaluationMethod] ?? selectedView.evaluationMethod
                    : "หัวหน้างานประเมินโดยตรง"}
                </div>
              </div>

              <div>
                <span className="text-[#64748B] block">หลักฐานเชิงประจักษ์ (Evidence):</span>
                <p className="mt-1 rounded-lg bg-[#F8FAFC] p-2.5 text-[#334155] leading-relaxed">
                  {selectedView.evidence || "ไม่มีการบันทึกหลักฐานแนบ"}
                </p>
              </div>

              <div>
                <span className="text-[#64748B] block">ข้อเสนอแนะในการพัฒนา (Coaching Feedback):</span>
                <p className="mt-1 rounded-lg bg-[#F8FAFC] p-2.5 text-[#334155] leading-relaxed">
                  {selectedView.feedback || "ไม่มีข้อคิดเห็นเพิ่มเติม"}
                </p>
              </div>

              {selectedView.recommendedCourses && selectedView.recommendedCourses.length > 0 && (
                <div>
                  <span className="text-[#64748B] block">หลักสูตรแนะนำสำหรับพัฒนา (Recommended Courses):</span>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {selectedView.recommendedCourses.map((c) => (
                      <span
                        key={c}
                        className="inline-flex items-center gap-1 rounded-md bg-[#EEF2FF] px-2 py-0.5 text-[11px] font-medium text-[#4338CA]"
                      >
                        <BookOpen className="h-3 w-3" />
                        {c}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
