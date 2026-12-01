"use client";

import { useMemo, useState } from "react";
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  ClipboardCheck,
  Eye,
  FolderOpen,
  Pencil,
  Plus,
  Target,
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
  EmployeeIdpItem,
  IdpActivityItem,
  IdpEvalResult,
  IdpEvaluationItem,
  IdpNextAction,
} from "@/data/mock/idpData";
import { INITIAL_COMPETENCY_DICTIONARY } from "@/data/mock/competencyFramework";

interface IdpEvaluationPanelProps {
  items: IdpEvaluationItem[];
  plans?: EmployeeIdpItem[];
  activities?: IdpActivityItem[];
  onChange: (items: IdpEvaluationItem[]) => void;
  onNotify: (message: string) => void;
}

const PAGE_SIZE = 6;

const RESULT_META: Record<
  IdpEvalResult,
  { label: string; variant: "primary" | "success" | "warning" | "neutral" }
> = {
  exceed: { label: "สูงกว่าเป้าหมาย", variant: "primary" },
  achieved: { label: "บรรลุเป้าหมาย", variant: "success" },
  developing: { label: "กำลังพัฒนาต่อเนื่อง", variant: "warning" },
  pending: { label: "รอประเมินผล", variant: "neutral" },
};

const NEXT_ACTION_META: Record<IdpNextAction, { label: string; short: string }> = {
  "close-plan": { label: "ปิดแผน IDP สมบูรณ์ (Close Plan)", short: "ปิดแผนสมบูรณ์" },
  "career-ready": { label: "เสนอชื่อเข้า Talent Pool / เตรียมเลื่อนตำแหน่ง", short: "เข้า Talent Pool" },
  "mentor-role": { label: "เสนอเป็นพี่เลี้ยง / วิทยากรภายใน (Mentor)", short: "เป็น Mentor" },
  "carry-over": { label: "โอนต่อเป้าหมายไปยังรอบพัฒนาถัดไป (Carry Over)", short: "โอนต่อรอบหน้า" },
};

const LEVEL_NAMES: Record<number, string> = {
  1: "Awareness",
  2: "Basic",
  3: "Practitioner",
  4: "Advanced",
  5: "Expert",
};

const METHOD_SHORT: Record<string, string> = {
  "70-ojt": "70% OJT",
  "20-coaching": "20% Coaching",
  "10-training": "10% Training",
};

function formatCurrentThaiDate(): string {
  const now = new Date();
  const months = [
    "ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.",
    "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค.",
  ];
  return `${now.getDate()} ${months[now.getMonth()]} ${now.getFullYear() + 543}`;
}

export function IdpEvaluationPanel({
  items,
  plans = [],
  activities = [],
  onChange,
  onNotify,
}: IdpEvaluationPanelProps) {
  const [search, setSearch] = useState("");
  const [resultFilter, setResultFilter] = useState<"all" | IdpEvalResult>("all");
  const [page, setPage] = useState(1);

  // Evaluate Modal state
  const [selected, setSelected] = useState<IdpEvaluationItem | null>(null);
  const [formAfterLevel, setFormAfterLevel] = useState<number>(4);
  const [formResult, setFormResult] = useState<IdpEvalResult>("achieved");
  const [formImpactEvidence, setFormImpactEvidence] = useState("");
  const [formFeedback, setFormFeedback] = useState("");
  const [formNextAction, setFormNextAction] = useState<IdpNextAction>("close-plan");
  const [formEvaluatorName, setFormEvaluatorName] = useState("");

  // Detail View Modal state
  const [viewTarget, setViewTarget] = useState<IdpEvaluationItem | null>(null);

  // Create Evaluation from Plan Modal state
  const [createOpen, setCreateOpen] = useState(false);
  const [selectedPlanCode, setSelectedPlanCode] = useState("");
  const [createEvaluatorName, setCreateEvaluatorName] = useState("");
  const [createEvalType, setCreateEvalType] = useState("ประเมินปลายรอบ 2569");

  // Plans not yet in evaluation list
  const unEvaluatedPlans = useMemo(() => {
    const existingCodes = new Set(items.map((i) => i.idpCode).filter(Boolean));
    return plans.filter((p) => !existingCodes.has(p.code));
  }, [plans, items]);

  const selectedPlanForCreate = useMemo(() => {
    const plan = plans.find((p) => p.code === selectedPlanCode);
    if (!plan) return null;
    const linkedActs = activities.filter((a) => a.idpCode === plan.code);
    const doneActs = linkedActs.filter((a) => a.status === "done").length;
    return { plan, linkedActsCount: linkedActs.length, doneActsCount: doneActs };
  }, [plans, activities, selectedPlanCode]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (resultFilter !== "all" && item.result !== resultFilter) return false;
      if (!q) return true;
      return (
        item.code.toLowerCase().includes(q) ||
        (item.idpCode ?? "").toLowerCase().includes(q) ||
        item.employeeName.toLowerCase().includes(q) ||
        item.focusGoal.toLowerCase().includes(q) ||
        item.department.toLowerCase().includes(q) ||
        (item.competencyName ?? "").toLowerCase().includes(q)
      );
    });
  }, [items, search, resultFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paged = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  // Find competency definition for behavioral rubric preview
  const selectedCompDef = useMemo(() => {
    if (!selected) return null;
    return (
      INITIAL_COMPETENCY_DICTIONARY.find(
        (c) =>
          (selected.competencyCode && c.code === selected.competencyCode) ||
          c.name === selected.competencyName
      ) ?? null
    );
  }, [selected]);

  // Linked plan & activities stats for selected evaluation
  const selectedPlanStats = useMemo(() => {
    if (!selected) return null;
    const plan = plans.find((p) => p.code === selected.idpCode);
    const linkedActs = activities.filter((a) => a.idpCode === selected.idpCode);
    const doneActs = linkedActs.filter((a) => a.status === "done").length;
    return { plan, linkedActs, linkedActsCount: linkedActs.length, doneActsCount: doneActs };
  }, [selected, plans, activities]);

  const computeSuggestedResult = (afterLv: number, targetLv: number): IdpEvalResult => {
    if (afterLv > targetLv) return "exceed";
    if (afterLv === targetLv) return "achieved";
    return "developing";
  };

  const openEvaluate = (item: IdpEvaluationItem) => {
    const targetLv = item.targetLevel ?? Math.min(5, item.beforeLevel + 1);
    const initialAfter = item.afterLevel ?? targetLv;
    setSelected(item);
    setFormAfterLevel(initialAfter);
    setFormResult(
      item.result === "pending"
        ? computeSuggestedResult(initialAfter, targetLv)
        : item.result
    );
    setFormImpactEvidence(item.impactEvidence ?? "");
    setFormFeedback(item.evaluatorFeedback ?? "");
    setFormEvaluatorName(item.evaluatorName);
    setFormNextAction(
      item.nextAction ??
        (initialAfter >= targetLv ? "close-plan" : "carry-over")
    );
  };

  const handleSelectAfterLevel = (lvl: number) => {
    setFormAfterLevel(lvl);
    if (!selected) return;
    const targetLv = selected.targetLevel ?? Math.min(5, selected.beforeLevel + 1);
    const suggested = computeSuggestedResult(lvl, targetLv);
    setFormResult(suggested);
    setFormNextAction(suggested === "developing" ? "carry-over" : "close-plan");
  };

  const handleSaveEvaluation = () => {
    if (!selected || !formImpactEvidence.trim()) return;
    const today = formatCurrentThaiDate();

    onChange(
      items.map((row) =>
        row.id === selected.id
          ? {
              ...row,
              afterLevel: formAfterLevel,
              result: formResult,
              impactEvidence: formImpactEvidence.trim(),
              evaluatorFeedback: formFeedback.trim() || undefined,
              evaluatorName: formEvaluatorName.trim() || row.evaluatorName,
              nextAction: formNextAction,
              evaluatedDate: today,
            }
          : row
      )
    );
    onNotify(
      `บันทึกผลประเมินปลายรอบของ ${selected.employeeName} (Lv.${selected.beforeLevel} → Lv.${formAfterLevel}) เรียบร้อยแล้ว`
    );
    setSelected(null);
  };

  const handleCreateFromPlan = (evaluateNow: boolean) => {
    const plan = plans.find((p) => p.code === selectedPlanCode);
    if (!plan) return;
    const linkedActs = activities.filter((a) => a.idpCode === plan.code);
    const doneActs = linkedActs.filter((a) => a.status === "done").length;
    const nextNum = String(items.length + 1).padStart(2, "0");

    const created: IdpEvaluationItem = {
      id: `EVL-${Date.now()}`,
      code: `EVL-69-${nextNum}`,
      idpCode: plan.code,
      employeeCode: plan.employeeCode,
      employeeName: plan.employeeName,
      position: plan.position,
      department: plan.department,
      competencyCode: plan.competencyCode,
      competencyName: plan.competencyName,
      focusGoal: plan.focusGoal,
      successCriteria: plan.successCriteria,
      beforeLevel: plan.currentLevel ?? 2,
      targetLevel: plan.targetLevel ?? 3,
      afterLevel: null,
      activitiesCompleted:
        linkedActs.length > 0
          ? `${doneActs}/${linkedActs.length} กิจกรรม (${plan.progress}%)`
          : `${plan.activitiesCount} กิจกรรม (${plan.progress}%)`,
      evaluatorName: createEvaluatorName.trim() || plan.managerName,
      evaluatedDate: `รอ${createEvalType}`,
      result: "pending",
    };

    onChange([created, ...items]);
    onNotify(`เปิด${createEvalType}สำหรับแผน ${plan.code} (${plan.employeeName}) เรียบร้อยแล้ว`);
    setCreateOpen(false);
    if (evaluateNow) {
      openEvaluate(created);
    }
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
            placeholder="ค้นหาพนักงาน, รหัส IDP, สมรรถนะ หรือเป้าหมาย..."
            className="w-full sm:w-80"
          />
          <Select
            aria-label="กรองตามผลการประเมิน"
            value={resultFilter}
            onChange={(v) => {
              setResultFilter(v as "all" | IdpEvalResult);
              setPage(1);
            }}
            options={[
              { value: "all", label: "ผลประเมิน: ทั้งหมด" },
              { value: "exceed", label: "สูงกว่าเป้าหมาย" },
              { value: "achieved", label: "บรรลุเป้าหมาย" },
              { value: "developing", label: "กำลังพัฒนาต่อเนื่อง" },
              { value: "pending", label: "รอประเมินผล" },
            ]}
            className="w-48"
          />
        </div>
        {unEvaluatedPlans.length > 0 && (
          <Button
            variant="primary"
            leftIcon={<Plus className="h-4 w-4" />}
            onClick={() => {
              const firstPlan = unEvaluatedPlans[0];
              setSelectedPlanCode(firstPlan.code);
              setCreateEvaluatorName(firstPlan.managerName);
              setCreateEvalType("ประเมินปลายรอบ 2569");
              setCreateOpen(true);
            }}
          >
            เปิดประเมินแผน IDP
          </Button>
        )}
      </div>

      {/* Table */}
      {paged.length === 0 ? (
        <EmptyState
          icon={<FolderOpen className="h-6 w-6" />}
          title="ไม่พบรายการประเมินผล IDP"
          description="ลองปรับคำค้นหาหรือตัวกรองผลการประเมิน"
        />
      ) : (
        <TableContainer>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[21%]">พนักงาน / รหัสแผน</TableHead>
                <TableHead className="w-[27%]">เป้าหมายและสมรรถนะที่ประเมิน</TableHead>
                <TableHead className="w-[16%] text-center">ก่อน → เป้า → หลัง</TableHead>
                <TableHead className="w-[10%] text-center">พัฒนาการ</TableHead>
                <TableHead className="w-[14%] text-center">ผลประเมิน & ก้าวถัดไป</TableHead>
                <TableHead className="w-[12%] text-center">จัดการ</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paged.map((item) => {
                const growth =
                  item.afterLevel !== null ? item.afterLevel - item.beforeLevel : null;
                const rMeta = RESULT_META[item.result];
                const targetLv = item.targetLevel ?? Math.min(5, item.beforeLevel + 1);

                return (
                  <TableRow key={item.id}>
                    <TableCell>
                      <div className="flex items-center gap-1.5">
                        <span className="inline-block rounded-md bg-[#F1F5F9] px-1.5 py-0.5 font-mono text-[11px] font-semibold text-[#475569]">
                          {item.idpCode ?? item.code}
                        </span>
                        <span className="font-semibold text-[#1E293B]">{item.employeeName}</span>
                      </div>
                      <div className="mt-1 text-xs text-[#64748B]">{item.position}</div>
                      <div className="text-[11px] text-[#94A3B8]">{item.department}</div>
                    </TableCell>

                    <TableCell>
                      <div className="font-medium text-[#1E293B] leading-snug">{item.focusGoal}</div>
                      {item.competencyName && (
                        <div className="mt-1 text-[11px] text-[#2563EB]">
                          {item.competencyCode ? `${item.competencyCode}: ` : ""}
                          {item.competencyName}
                        </div>
                      )}
                      <div className="mt-0.5 text-[11px] text-[#94A3B8]">
                        ผู้ประเมิน: {item.evaluatorName} • {item.evaluatedDate}
                      </div>
                    </TableCell>

                    <TableCell className="text-center">
                      <Tooltip
                        content={`ก่อนพัฒนา Lv.${item.beforeLevel} • เป้าหมาย Lv.${targetLv} • หลังพัฒนา ${
                          item.afterLevel !== null ? `Lv.${item.afterLevel}` : "รอประเมิน"
                        }`}
                      >
                        <div className="inline-flex items-center gap-1 rounded-lg border border-[#EEF2F6] bg-[#F8FAFC] px-2.5 py-1 text-xs font-semibold">
                          <span className="text-[#64748B]">Lv.{item.beforeLevel}</span>
                          <span className="text-[#CBD5E1]">→</span>
                          <span className="text-[11px] text-[#64748B]">(เป้า {targetLv})</span>
                          <span className="text-[#CBD5E1]">→</span>
                          <span
                            className={
                              item.afterLevel === null
                                ? "text-[#94A3B8]"
                                : item.afterLevel >= targetLv
                                  ? "text-emerald-600 font-bold"
                                  : "text-amber-600 font-bold"
                            }
                          >
                            {item.afterLevel !== null ? `Lv.${item.afterLevel}` : "—"}
                          </span>
                        </div>
                      </Tooltip>
                    </TableCell>

                    <TableCell className="text-center">
                      {growth === null ? (
                        <span className="text-xs text-[#94A3B8]">รอผล</span>
                      ) : growth > 0 ? (
                        <Badge variant="success">+{growth} ระดับ</Badge>
                      ) : growth < 0 ? (
                        <Badge variant="danger">{growth} ระดับ</Badge>
                      ) : (
                        <Badge variant="warning">คงเดิม</Badge>
                      )}
                    </TableCell>

                    <TableCell className="text-center">
                      <Badge variant={rMeta.variant} dot>
                        {rMeta.label}
                      </Badge>
                      {item.nextAction && (
                        <div className="mt-1 text-[11px] text-[#64748B]">
                          {NEXT_ACTION_META[item.nextAction].short}
                        </div>
                      )}
                    </TableCell>

                    <TableCell>
                      <div className="flex items-center justify-center gap-1">
                        <Tooltip content="ดูรายงานผลประเมินปลายรอบฉบับเต็ม">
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
                            item.result === "pending"
                              ? "บันทึกผลการประเมินปลายรอบ IDP"
                              : "แก้ไขผลการประเมินและหลักฐาน"
                          }
                        >
                          <Button
                            size="sm"
                            variant={item.result === "pending" ? "primary" : "outline"}
                            leftIcon={
                              item.result === "pending" ? (
                                <ClipboardCheck className="h-3.5 w-3.5" />
                              ) : (
                                <Pencil className="h-3.5 w-3.5" />
                              )
                            }
                            onClick={() => openEvaluate(item)}
                            className="h-8 px-2.5 text-xs"
                          >
                            {item.result === "pending" ? "ประเมิน" : "ปรับผล"}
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
      {/* Evidence-Based IDP Evaluation Modal                              */}
      {/* ---------------------------------------------------------------- */}
      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title="บันทึกผลประเมินแผนพัฒนา IDP ปลายรอบ"
        description={
          selected
            ? `${selected.employeeName} (${selected.position}) — ${selected.focusGoal}`
            : undefined
        }
        size="lg"
        footer={
          <div className="flex w-full items-center justify-between">
            <div className="text-xs text-[#64748B]">
              {selected && (
                <span>
                  พัฒนาการ:{" "}
                  <strong
                    className={
                      formAfterLevel > selected.beforeLevel
                        ? "text-emerald-600"
                        : "text-amber-600"
                    }
                  >
                    Lv.{selected.beforeLevel} → Lv.{formAfterLevel} (
                    {formAfterLevel - selected.beforeLevel >= 0
                      ? `+${formAfterLevel - selected.beforeLevel}`
                      : formAfterLevel - selected.beforeLevel}
                    )
                  </strong>
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" onClick={() => setSelected(null)}>
                ยกเลิก
              </Button>
              <Button
                variant="primary"
                leftIcon={<Award className="h-4 w-4" />}
                onClick={handleSaveEvaluation}
                disabled={!formImpactEvidence.trim()}
              >
                บันทึกผลประเมิน
              </Button>
            </div>
          </div>
        }
      >
        {selected && (
          <div className="space-y-4 text-xs">
            {/* Baseline & Plan Context */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 rounded-xl border border-[#EEF2F6] bg-[#F8FAFC] p-3.5">
              <div>
                <span className="text-[#64748B]">ก่อนพัฒนา (Before)</span>
                <div className="mt-0.5 font-bold text-sm text-[#1E293B]">Lv.{selected.beforeLevel}</div>
              </div>
              <div>
                <span className="text-[#64748B]">เป้าหมายที่ตั้งไว้ (Target)</span>
                <div className="mt-0.5 font-bold text-sm text-[#2563EB]">
                  Lv.{selected.targetLevel ?? Math.min(5, selected.beforeLevel + 1)}
                </div>
              </div>
              <div>
                <span className="text-[#64748B]">ผลกิจกรรม 70-20-10</span>
                <div className="mt-0.5 font-semibold text-[#1E293B]">
                  {selectedPlanStats && selectedPlanStats.linkedActsCount > 0
                    ? `${selectedPlanStats.doneActsCount}/${selectedPlanStats.linkedActsCount} กิจกรรมเสร็จสิ้น`
                    : selected.activitiesCompleted ?? "—"}
                </div>
              </div>
              <div>
                <span className="text-[#64748B]">ผู้ประเมิน</span>
                <div className="mt-0.5 font-medium text-[#1E293B]">{selected.evaluatorName}</div>
              </div>
            </div>

            {/* Success Criteria Reference */}
            {(selected.successCriteria || selectedPlanStats?.plan?.successCriteria) && (
              <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 space-y-1">
                <div className="flex items-center gap-1.5 font-semibold text-[#1E293B]">
                  <Target className="h-3.5 w-3.5 text-[#2563EB]" />
                  <span>ตัวชี้วัดความสำเร็จที่ตกลงไว้ในแผน (Success Criteria):</span>
                </div>
                <p className="text-[#334155] leading-relaxed">
                  {selected.successCriteria || selectedPlanStats?.plan?.successCriteria}
                </p>
              </div>
            )}

            {/* Linked 70-20-10 Activities Evidence Preview */}
            {selectedPlanStats && selectedPlanStats.linkedActs.length > 0 && (
              <div className="rounded-xl border border-[#E2E8F0] p-3 space-y-2">
                <div className="flex items-center justify-between font-semibold text-[#1E293B]">
                  <span>หลักฐานจากกิจกรรม 70-20-10 ในแผน ({selectedPlanStats.linkedActs.length} รายการ)</span>
                  <span className="text-[11px] font-medium text-[#64748B]">
                    เสร็จสิ้น {selectedPlanStats.doneActsCount}/{selectedPlanStats.linkedActsCount}
                  </span>
                </div>
                <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                  {selectedPlanStats.linkedActs.map((act) => (
                    <div
                      key={act.id}
                      className="rounded-lg border border-[#EEF2F6] bg-[#F8FAFC] px-2.5 py-2 space-y-0.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-medium text-[#1E293B] truncate">
                          [{METHOD_SHORT[act.method] ?? act.method}] {act.title}
                        </span>
                        <span
                          className={`shrink-0 font-bold ${
                            act.progress === 100 ? "text-emerald-600" : "text-[#2563EB]"
                          }`}
                        >
                          {act.progress}%
                        </span>
                      </div>
                      {act.evidenceNote && (
                        <div className="text-[11px] text-[#64748B] line-clamp-1">
                          หลักฐาน: {act.evidenceNote}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            <Input
              label="ผู้ประเมินผล (Evaluator)"
              value={formEvaluatorName}
              onChange={(e) => setFormEvaluatorName(e.target.value)}
              placeholder="ระบุชื่อหัวหน้างานหรือผู้ประเมิน"
            />

            {/* 5-Level Selector + Behavioral Rubric */}
            <div className="space-y-2">
              <label className="block font-semibold text-[#334155]">
                ระดับทักษะที่ประเมินได้หลังพัฒนา (After Level 1–5) *
              </label>
              <div className="grid grid-cols-5 gap-1.5">
                {[1, 2, 3, 4, 5].map((lvl) => {
                  const isSelected = formAfterLevel === lvl;
                  const targetLv = selected.targetLevel ?? Math.min(5, selected.beforeLevel + 1);
                  const isTarget = targetLv === lvl;
                  return (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => handleSelectAfterLevel(lvl)}
                      className={`relative flex flex-col items-center justify-center rounded-xl border p-2.5 text-center transition-all ${
                        isSelected
                          ? "border-[#2563EB] bg-[#2563EB] text-white shadow-xs"
                          : "border-[#E2E8F0] bg-white text-[#334155] hover:bg-[#F8FAFC]"
                      }`}
                    >
                      {isTarget && (
                        <span
                          className={`absolute -top-2 rounded-full px-1.5 text-[9px] font-bold ${
                            isSelected ? "bg-amber-300 text-amber-900" : "bg-[#2563EB] text-white"
                          }`}
                        >
                          เป้าหมาย
                        </span>
                      )}
                      <span className="font-bold">Lv.{lvl}</span>
                      <span
                        className={`text-[10px] mt-0.5 ${
                          isSelected ? "text-blue-100" : "text-[#64748B]"
                        }`}
                      >
                        {LEVEL_NAMES[lvl]}
                      </span>
                    </button>
                  );
                })}
              </div>

              {selectedCompDef && (
                <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3">
                  <div className="font-semibold text-[#1E293B]">
                    เกณฑ์พฤติกรรมของ {selectedCompDef.code} ที่ระดับ {formAfterLevel}:
                  </div>
                  <p className="mt-1 text-[#334155] leading-relaxed">
                    {selectedCompDef.levels?.find((l) => l.level === formAfterLevel)?.behavior ??
                      selectedCompDef.description}
                  </p>
                </div>
              )}
            </div>

            {/* Result & Next Cycle Action */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Select
                label="สรุปผลลัพธ์แผนพัฒนา IDP"
                value={formResult}
                onChange={(v) => setFormResult(v as IdpEvalResult)}
                options={[
                  { value: "exceed", label: "สูงกว่าเป้าหมาย (Exceed)" },
                  { value: "achieved", label: "บรรลุเป้าหมาย (Achieved)" },
                  { value: "developing", label: "กำลังพัฒนาต่อเนื่อง (Developing)" },
                ]}
              />
              <Select
                label="การดำเนินการต่อยอดหลังจบแผน (Next Action)"
                value={formNextAction}
                onChange={(v) => setFormNextAction(v as IdpNextAction)}
                options={Object.entries(NEXT_ACTION_META).map(([value, meta]) => ({
                  value,
                  label: meta.label,
                }))}
              />
            </div>

            {/* Impact & Deliverable Evidence */}
            <div className="space-y-1.5">
              <label className="block font-semibold text-[#334155]">
                หลักฐานความสำเร็จและผลกระทบต่องานจริง (Impact & Deliverable Evidence) *
              </label>
              <textarea
                rows={3}
                value={formImpactEvidence}
                onChange={(e) => setFormImpactEvidence(e.target.value)}
                placeholder="ระบุผลงานที่ส่งมอบได้จริง ตัวเลข KPI ที่ดีขึ้น หรือพฤติกรรมที่เปลี่ยนแปลงอย่างชัดเจน..."
                className="w-full rounded-xl border border-[#E2E8F0] p-3 text-xs text-[#1E293B] focus:border-[#2563EB] focus:outline-hidden"
              />
            </div>

            {/* Evaluator Feedback */}
            <div className="space-y-1.5">
              <label className="block font-semibold text-[#334155]">
                ความเห็นและข้อเสนอแนะจากผู้ประเมิน (Evaluator Summary Feedback)
              </label>
              <textarea
                rows={2}
                value={formFeedback}
                onChange={(e) => setFormFeedback(e.target.value)}
                placeholder="สรุปจุดแข็ง และคำแนะนำสำหรับการต่อยอดในสายอาชีพหรือรอบพัฒนาถัดไป..."
                className="w-full rounded-xl border border-[#E2E8F0] p-3 text-xs text-[#1E293B] focus:border-[#2563EB] focus:outline-hidden"
              />
            </div>
          </div>
        )}
      </Modal>

      {/* ---------------------------------------------------------------- */}
      {/* Open Evaluation from Existing IDP Plan                           */}
      {/* ---------------------------------------------------------------- */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="เปิดรอบประเมินปลายรอบจากแผน IDP"
        description="ตรวจสอบรายละเอียดแผนพัฒนา ความคืบหน้า และกำหนดผู้ประเมินก่อนเปิดรอบประเมิน"
        size="lg"
        footer={
          <div className="flex w-full items-center justify-between">
            <Button variant="outline" onClick={() => setCreateOpen(false)}>
              ยกเลิก
            </Button>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                onClick={() => handleCreateFromPlan(false)}
                disabled={!selectedPlanCode}
              >
                สร้างรายการรอประเมิน
              </Button>
              <Button
                variant="primary"
                leftIcon={<CheckCircle2 className="h-4 w-4" />}
                onClick={() => handleCreateFromPlan(true)}
                disabled={!selectedPlanCode}
              >
                สร้างและประเมินทันที
              </Button>
            </div>
          </div>
        }
      >
        <div className="space-y-4 text-xs">
          <Select
            label="เลือกแผน IDP ที่ยังไม่ได้ประเมินปลายรอบ"
            required
            searchable
            searchPlaceholder="ค้นหารหัสแผน หรือชื่อพนักงาน..."
            value={selectedPlanCode}
            onChange={(code) => {
              setSelectedPlanCode(code);
              const nextPlan = plans.find((p) => p.code === code);
              if (nextPlan) {
                setCreateEvaluatorName(nextPlan.managerName);
              }
            }}
            options={unEvaluatedPlans.map((p) => ({
              value: p.code,
              label: `${p.code} — ${p.employeeName} (${p.position} • ${p.progress}%)`,
            }))}
          />

          {/* Selected Plan Context Preview */}
          {selectedPlanForCreate && (
            <div className="space-y-3">
              {/* Warning if plan is draft / revision or low progress */}
              {(selectedPlanForCreate.plan.status === "draft" ||
                selectedPlanForCreate.plan.status === "revision" ||
                selectedPlanForCreate.plan.progress < 100) && (
                <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50/70 p-3 text-amber-900">
                  <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600 mt-0.5" />
                  <div className="space-y-0.5">
                    <div className="font-semibold">
                      {selectedPlanForCreate.plan.status === "draft"
                        ? "แผนนี้ยังอยู่ในสถานะ 'รออนุมัติ' (Draft)"
                        : selectedPlanForCreate.plan.status === "revision"
                          ? "แผนนี้กำลังอยู่ระหว่าง 'ส่งกลับแก้ไข'"
                          : `ความคืบหน้าของกิจกรรมอยู่ที่ ${selectedPlanForCreate.plan.progress}% (ยังไม่ครบ 100%)`}
                    </div>
                    <div className="text-[11px] text-amber-800">
                      สามารถเปิดประเมินกลางรอบ (Mid-Year Review) หรือส่งรายการไว้รอประเมินเมื่อจบกิจกรรมได้
                    </div>
                  </div>
                </div>
              )}

              <div className="rounded-xl border border-[#EEF2F6] bg-[#F8FAFC] p-3.5 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#E2E8F0]">
                  <div>
                    <span className="text-[#64748B]">พนักงาน: </span>
                    <strong className="text-[#1E293B]">
                      {selectedPlanForCreate.plan.employeeName} ({selectedPlanForCreate.plan.department})
                    </strong>
                  </div>
                  <div className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-0.5 font-semibold">
                    <span className="text-[#64748B]">
                      ก่อนพัฒนา Lv.{selectedPlanForCreate.plan.currentLevel ?? 2}
                    </span>
                    <span className="text-[#94A3B8]">→</span>
                    <span className="text-[#2563EB]">
                      เป้าหมาย Lv.{selectedPlanForCreate.plan.targetLevel ?? 3}
                    </span>
                  </div>
                </div>

                <div>
                  <span className="text-[#64748B] block">เป้าหมายการพัฒนาหลัก (Focus Goal):</span>
                  <div className="mt-0.5 font-semibold text-[#1E293B]">
                    {selectedPlanForCreate.plan.focusGoal}
                  </div>
                  {selectedPlanForCreate.plan.competencyName && (
                    <div className="mt-0.5 text-[#2563EB]">
                      สมรรถนะ: {selectedPlanForCreate.plan.competencyCode} —{" "}
                      {selectedPlanForCreate.plan.competencyName}
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3 pt-1">
                  <div>
                    <span className="text-[#64748B]">ความคืบหน้ากิจกรรม 70-20-10: </span>
                    <strong className="text-[#1E293B]">
                      {selectedPlanForCreate.linkedActsCount > 0
                        ? `${selectedPlanForCreate.doneActsCount}/${selectedPlanForCreate.linkedActsCount} รายการ (${selectedPlanForCreate.plan.progress}%)`
                        : `${selectedPlanForCreate.plan.activitiesCount} รายการ (${selectedPlanForCreate.plan.progress}%)`}
                    </strong>
                  </div>
                  <div>
                    <span className="text-[#64748B]">รอบแผน: </span>
                    <strong className="text-[#1E293B]">{selectedPlanForCreate.plan.cycle}</strong>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Evaluation Setup */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Select
              label="ประเภท / รอบการประเมิน"
              value={createEvalType}
              onChange={setCreateEvalType}
              options={[
                { value: "ประเมินปลายรอบ 2569", label: "ประเมินปลายรอบ (Year-End Evaluation)" },
                { value: "ประเมินกลางรอบ 2569", label: "ประเมินกลางรอบ (Mid-Year Check)" },
                { value: "ประเมินปิดแผนเร่งด่วน", label: "ประเมินปิดแผนเฉพาะกิจ (Post-Project)" },
              ]}
            />
            <Input
              label="ผู้ประเมินผล (Evaluator)"
              required
              value={createEvaluatorName}
              onChange={(e) => setCreateEvaluatorName(e.target.value)}
              placeholder="ระบุชื่อหัวหน้างานหรือผู้ประเมิน"
            />
          </div>
        </div>
      </Modal>

      {/* ---------------------------------------------------------------- */}
      {/* View Full Evaluation Summary Modal                               */}
      {/* ---------------------------------------------------------------- */}
      <Modal
        open={Boolean(viewTarget)}
        onClose={() => setViewTarget(null)}
        title={viewTarget ? `สรุปผลประเมินแผน IDP — ${viewTarget.code}` : "สรุปผลประเมินแผน IDP"}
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
                  openEvaluate(target);
                }}
              >
                แก้ไขผลประเมิน
              </Button>
            )}
          </div>
        }
      >
        {viewTarget && (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-3 gap-3 rounded-xl border border-[#EEF2F6] bg-[#F8FAFC] p-3.5 text-center">
              <div>
                <div className="text-[#64748B]">ก่อนพัฒนา</div>
                <div className="mt-0.5 font-bold text-sm text-[#1E293B]">
                  Lv.{viewTarget.beforeLevel}
                </div>
              </div>
              <div>
                <div className="text-[#64748B]">เป้าหมาย</div>
                <div className="mt-0.5 font-bold text-sm text-[#2563EB]">
                  Lv.{viewTarget.targetLevel ?? Math.min(5, viewTarget.beforeLevel + 1)}
                </div>
              </div>
              <div>
                <div className="text-[#64748B]">หลังพัฒนา</div>
                <div
                  className={`mt-0.5 font-bold text-sm ${
                    viewTarget.afterLevel === null
                      ? "text-[#94A3B8]"
                      : viewTarget.afterLevel >=
                          (viewTarget.targetLevel ?? viewTarget.beforeLevel + 1)
                        ? "text-emerald-600"
                        : "text-amber-600"
                  }`}
                >
                  {viewTarget.afterLevel !== null ? `Lv.${viewTarget.afterLevel}` : "รอประเมิน"}
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-[#E2E8F0] p-4 space-y-3">
              <div>
                <span className="text-[#64748B] block">เป้าหมายและสมรรถนะ:</span>
                <div className="mt-0.5 font-semibold text-[#1E293B]">{viewTarget.focusGoal}</div>
                {viewTarget.competencyName && (
                  <div className="mt-0.5 text-[#2563EB]">{viewTarget.competencyName}</div>
                )}
              </div>

              {viewTarget.successCriteria && (
                <div className="pt-2 border-t border-[#EEF2F6]">
                  <span className="text-[#64748B] block">ตัวชี้วัดความสำเร็จที่ตกลงไว้:</span>
                  <p className="mt-1 text-[#334155] leading-relaxed">{viewTarget.successCriteria}</p>
                </div>
              )}

              <div className="pt-2 border-t border-[#EEF2F6]">
                <span className="text-[#64748B] block">หลักฐานความสำเร็จและผลกระทบต่องาน:</span>
                <p className="mt-1 rounded-lg bg-[#F8FAFC] p-2.5 text-[#334155] leading-relaxed">
                  {viewTarget.impactEvidence || "ยังไม่มีการบันทึกหลักฐานปลายรอบ"}
                </p>
              </div>

              <div>
                <span className="text-[#64748B] block">ความเห็นผู้ประเมิน ({viewTarget.evaluatorName}):</span>
                <p className="mt-1 rounded-lg bg-[#F8FAFC] p-2.5 text-[#334155] leading-relaxed">
                  {viewTarget.evaluatorFeedback || "ไม่มีข้อคิดเห็นเพิ่มเติม"}
                </p>
              </div>

              {viewTarget.nextAction && (
                <div className="pt-2 border-t border-[#EEF2F6] flex items-center justify-between">
                  <span className="text-[#64748B]">การดำเนินการต่อยอด:</span>
                  <span className="font-semibold text-[#1E293B]">
                    {NEXT_ACTION_META[viewTarget.nextAction].label}
                  </span>
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
