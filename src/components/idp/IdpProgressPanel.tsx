"use client";

import { useMemo, useState } from "react";
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  Eye,
  FileText,
  FolderOpen,
  History,
  MessageSquarePlus,
  Plus,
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
  IdpActivityItem,
  IdpCheckinHistory,
  IdpMethod,
  IdpTrackingItem,
  IdpTrackStatus,
} from "@/data/mock/idpData";

interface IdpProgressPanelProps {
  items: IdpTrackingItem[];
  activities?: IdpActivityItem[];
  onChange: (items: IdpTrackingItem[]) => void;
  onNotify: (message: string) => void;
}

const PAGE_SIZE = 6;

const TRACK_STATUS_META: Record<
  IdpTrackStatus,
  { label: string; variant: "primary" | "danger" | "success" }
> = {
  "on-track": { label: "ตามแผน", variant: "primary" },
  "at-risk": { label: "ล่าช้ากว่าแผน", variant: "danger" },
  completed: { label: "บรรลุผลแล้ว", variant: "success" },
};

const METHOD_SHORT: Record<IdpMethod, string> = {
  "70-ojt": "70% OJT",
  "20-coaching": "20% Coaching",
  "10-training": "10% Training",
};

export function IdpProgressPanel({
  items,
  activities = [],
  onChange,
  onNotify,
}: IdpProgressPanelProps) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | IdpTrackStatus>("all");
  const [page, setPage] = useState(1);

  // Check-in Update Modal state
  const [selected, setSelected] = useState<IdpTrackingItem | null>(null);
  const [formProgress, setFormProgress] = useState<number>(80);
  const [formStatus, setFormStatus] = useState<IdpTrackStatus>("on-track");
  const [formEvidence, setFormEvidence] = useState("");
  const [formAttachment, setFormAttachment] = useState("");
  const [formBlocker, setFormBlocker] = useState("");
  const [formFeedback, setFormFeedback] = useState("");
  const [formNextStep, setFormNextStep] = useState("");

  // Create New Tracking from Activity Modal
  const [createOpen, setCreateOpen] = useState(false);
  const [selectedActivityCode, setSelectedActivityCode] = useState("");
  const [newProgress, setNewProgress] = useState<number>(25);
  const [newStatus, setNewStatus] = useState<IdpTrackStatus>("on-track");
  const [newEvidence, setNewEvidence] = useState("");
  const [newAttachment, setNewAttachment] = useState("");
  const [newFeedback, setNewFeedback] = useState("");
  const [newNextStep, setNewNextStep] = useState("");

  // History / Timeline Detail Modal
  const [detailTarget, setDetailTarget] = useState<IdpTrackingItem | null>(null);

  // Activities not yet tracked (or all activities if none left)
  const trackableActivities = useMemo(() => {
    const trackedCodes = new Set(items.map((i) => i.activityCode).filter(Boolean));
    const untracked = activities.filter((a) => !trackedCodes.has(a.code));
    return untracked.length > 0 ? untracked : activities;
  }, [activities, items]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (statusFilter !== "all" && item.status !== statusFilter) return false;
      if (!q) return true;
      return (
        item.code.toLowerCase().includes(q) ||
        (item.idpCode ?? "").toLowerCase().includes(q) ||
        item.employeeName.toLowerCase().includes(q) ||
        item.activityTitle.toLowerCase().includes(q) ||
        item.evidenceNote.toLowerCase().includes(q) ||
        item.managerFeedback.toLowerCase().includes(q)
      );
    });
  }, [items, search, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paged = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const openCheckin = (item: IdpTrackingItem) => {
    setSelected(item);
    setFormProgress(item.progress);
    setFormStatus(item.status);
    setFormEvidence(item.evidenceNote);
    setFormAttachment(item.evidenceAttachment ?? "");
    setFormBlocker(item.blockerNote ?? "");
    setFormFeedback(item.managerFeedback);
    setFormNextStep(item.nextStep ?? "");
  };

  const handleProgressChange = (val: number) => {
    const clamped = Math.min(100, Math.max(0, val));
    setFormProgress(clamped);
    if (clamped >= 100) {
      setFormStatus("completed");
    } else if (formStatus === "completed") {
      setFormStatus("on-track");
    }
  };

  const handleSaveCheckin = () => {
    if (!selected || !formEvidence.trim()) return;
    const pct = Math.min(100, Math.max(0, formProgress));
    const today = "1 ธ.ค. 2569";

    const newHistoryEntry: IdpCheckinHistory = {
      id: `HIS-${Date.now()}`,
      date: today,
      progress: pct,
      status: formStatus,
      evidence: formEvidence.trim(),
      feedback: formFeedback.trim() || "—",
      updatedBy: selected.managerName || "หัวหน้างานผู้ดูแลแผน",
    };

    onChange(
      items.map((row) =>
        row.id === selected.id
          ? {
              ...row,
              progress: pct,
              status: formStatus,
              evidenceNote: formEvidence.trim(),
              evidenceAttachment: formAttachment.trim() || undefined,
              blockerNote: formStatus === "at-risk" || formBlocker.trim() ? formBlocker.trim() : undefined,
              managerFeedback: formFeedback.trim() || row.managerFeedback,
              nextStep: formNextStep.trim() || undefined,
              updatedDate: today,
              history: [...(row.history ?? []), newHistoryEntry],
            }
          : row
      )
    );
    onNotify(`บันทึก Check-in ความคืบหน้าของ ${selected.employeeName} (${pct}%) เรียบร้อยแล้ว`);
    setSelected(null);
  };

  const openCreateModal = () => {
    const firstAct = trackableActivities[0];
    setSelectedActivityCode(firstAct?.code ?? "");
    setNewProgress(firstAct ? Math.max(firstAct.progress, 25) : 25);
    setNewStatus("on-track");
    setNewEvidence(firstAct?.evidenceNote ?? "");
    setNewAttachment("");
    setNewFeedback("");
    setNewNextStep("");
    setCreateOpen(true);
  };

  const handleCreateTracking = () => {
    const act = activities.find((a) => a.code === selectedActivityCode);
    if (!act || !newEvidence.trim()) return;
    const today = "1 ธ.ค. 2569";
    const pct = Math.min(100, Math.max(0, newProgress));
    const nextNum = String(items.length + 1).padStart(2, "0");

    const created: IdpTrackingItem = {
      id: `TRK-${Date.now()}`,
      code: `TRK-69-${nextNum}`,
      idpCode: act.idpCode,
      activityCode: act.code,
      employeeName: act.employeeName,
      department: act.department,
      activityTitle: act.title,
      method: act.method,
      dueDate: act.dueDate,
      updatedDate: today,
      progress: pct,
      evidenceNote: newEvidence.trim(),
      evidenceAttachment: newAttachment.trim() || undefined,
      managerName: act.coachOrProvider || "หัวหน้างานผู้ดูแลแผน",
      managerFeedback: newFeedback.trim() || "รับทราบความคืบหน้าและติดตามต่อตามกำหนด",
      nextStep: newNextStep.trim() || undefined,
      status: pct >= 100 ? "completed" : newStatus,
      history: [
        {
          id: `HIS-${Date.now()}`,
          date: today,
          progress: pct,
          status: pct >= 100 ? "completed" : newStatus,
          evidence: newEvidence.trim(),
          feedback: newFeedback.trim() || "รับทราบความคืบหน้าและติดตามต่อตามกำหนด",
          updatedBy: act.coachOrProvider || "หัวหน้างานผู้ดูแลแผน",
        },
      ],
    };

    onChange([created, ...items]);
    onNotify(`เพิ่มรายการติดตามผลของ ${created.employeeName} (${pct}%) เรียบร้อยแล้ว`);
    setCreateOpen(false);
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
            placeholder="ค้นหาพนักงาน, รหัส IDP หรือกิจกรรม..."
            className="w-full sm:w-80"
          />
          <Select
            aria-label="กรองตามสถานะติดตาม"
            value={statusFilter}
            onChange={(v) => {
              setStatusFilter(v as "all" | IdpTrackStatus);
              setPage(1);
            }}
            options={[
              { value: "all", label: "สถานะ: ทั้งหมด" },
              { value: "on-track", label: "ตามแผน (On Track)" },
              { value: "at-risk", label: "ล่าช้ากว่าแผน (At Risk)" },
              { value: "completed", label: "บรรลุผลแล้ว (Completed)" },
            ]}
            className="w-48"
          />
        </div>
        {activities.length > 0 && (
          <Button
            variant="primary"
            leftIcon={<Plus className="h-4 w-4" />}
            onClick={openCreateModal}
          >
            บันทึก Check-in ใหม่
          </Button>
        )}
      </div>

      {/* Main Table */}
      {paged.length === 0 ? (
        <EmptyState
          icon={<FolderOpen className="h-6 w-6" />}
          title="ไม่พบรายการติดตามความคืบหน้า"
          description="ลองปรับคำค้นหาหรือเปลี่ยนตัวกรองสถานะ"
        />
      ) : (
        <TableContainer>
          <Table className="md:table-fixed">
            <TableHeader>
              <TableRow>
                <TableHead className="w-[19%] px-3">พนักงาน / กิจกรรม</TableHead>
                <TableHead className="w-[24%] px-3">หลักฐานความคืบหน้าล่าสุด</TableHead>
                <TableHead className="w-[21%] px-3">ความเห็นและแผนถัดไป</TableHead>
                <TableHead className="w-[12%] px-3">ความคืบหน้า</TableHead>
                <TableHead className="w-[11%] px-3 text-center">สถานะ</TableHead>
                <TableHead className="w-[13%] px-3 text-center">จัดการ</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paged.map((item) => {
                const sMeta = TRACK_STATUS_META[item.status];
                const checkinsCount = item.history?.length ?? 1;

                return (
                  <TableRow key={item.id}>
                    <TableCell>
                      <div className="flex items-center gap-1.5">
                        <span className="inline-block rounded-md bg-[#F1F5F9] px-1.5 py-0.5 font-mono text-[11px] font-semibold text-[#475569]">
                          {item.idpCode ?? item.code}
                        </span>
                        <span className="font-semibold text-[#1E293B]">{item.employeeName}</span>
                      </div>
                      <div className="mt-1 text-xs font-medium text-[#334155] line-clamp-1">
                        {item.activityTitle}
                      </div>
                      <div className="mt-0.5 flex items-center gap-2 text-[11px] text-[#94A3B8]">
                        <span>อัปเดต {item.updatedDate}</span>
                        {item.method && <span>• {METHOD_SHORT[item.method]}</span>}
                      </div>
                    </TableCell>

                    <TableCell>
                      <div className="text-xs text-[#334155] leading-relaxed">{item.evidenceNote}</div>
                      {item.evidenceAttachment && (
                        <div className="mt-1 inline-flex items-center gap-1 rounded bg-[#F8FAFC] border border-[#E2E8F0] px-1.5 py-0.5 font-mono text-[10px] text-[#475569]">
                          <FileText className="h-3 w-3 text-[#2563EB]" />
                          <span className="truncate max-w-[200px]">{item.evidenceAttachment}</span>
                        </div>
                      )}
                      {item.status === "at-risk" && item.blockerNote && (
                        <div className="mt-1 flex items-start gap-1 text-[11px] text-rose-600">
                          <AlertTriangle className="h-3 w-3 shrink-0 mt-0.5" />
                          <span className="line-clamp-1">อุปสรรค: {item.blockerNote}</span>
                        </div>
                      )}
                    </TableCell>

                    <TableCell>
                      <div className="text-xs leading-relaxed text-[#475569]">
                        “{item.managerFeedback}”
                      </div>
                      {item.nextStep && (
                        <div className="mt-1 text-[11px] text-[#64748B] line-clamp-1">
                          ขั้นถัดไป: {item.nextStep}
                        </div>
                      )}
                    </TableCell>

                    <TableCell>
                      <Tooltip
                        className="block w-full"
                        content={`ความคืบหน้า ${item.progress}% (Check-in แล้ว ${checkinsCount} รอบ)`}
                      >
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-[11px] text-[#94A3B8]">{checkinsCount} รอบ</span>
                            <span className="font-semibold text-[#1E293B]">{item.progress}%</span>
                          </div>
                          <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#E2E8F0]">
                            <div
                              className={`h-full rounded-full ${
                                item.status === "at-risk"
                                  ? "bg-rose-500"
                                  : item.progress === 100
                                    ? "bg-emerald-500"
                                    : "bg-[#2563EB]"
                              }`}
                              style={{ width: `${item.progress}%` }}
                            />
                          </div>
                        </div>
                      </Tooltip>
                    </TableCell>

                    <TableCell className="text-center">
                      <Badge variant={sMeta.variant} dot>
                        {sMeta.label}
                      </Badge>
                    </TableCell>

                    <TableCell className="px-2.5">
                      <div className="flex items-center justify-center gap-1">
                        <Tooltip content="ดูประวัติการ Check-in ย้อนหลัง (Timeline)">
                          <Button
                            size="sm"
                            variant="ghost"
                            aria-label="ดูประวัติการ Check-in ย้อนหลัง"
                            onClick={() => setDetailTarget(item)}
                            className="h-8 w-8 p-0"
                          >
                            <Eye className="h-3.5 w-3.5 text-[#64748B]" />
                          </Button>
                        </Tooltip>
                        <Tooltip content="บันทึก Check-in ความคืบหน้า หลักฐาน และ Feedback รอบใหม่">
                          <Button
                            size="sm"
                            variant="outline"
                            leftIcon={<MessageSquarePlus className="h-3.5 w-3.5" />}
                            onClick={() => openCheckin(item)}
                            className="h-8 px-2 text-xs"
                          >
                            อัปเดต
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
      {/* Real-World Check-in Update Modal                                 */}
      {/* ---------------------------------------------------------------- */}
      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title="บันทึก Check-in ความคืบหน้า & Feedback"
        description={
          selected
            ? `${selected.employeeName} (${selected.idpCode ?? selected.code}) — ${selected.activityTitle}`
            : undefined
        }
        size="lg"
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setSelected(null)}>
              ยกเลิก
            </Button>
            <Button
              variant="primary"
              leftIcon={<CheckCircle2 className="h-4 w-4" />}
              onClick={handleSaveCheckin}
              disabled={!formEvidence.trim()}
            >
              บันทึกความคืบหน้า ({formProgress}%)
            </Button>
          </div>
        }
      >
        {selected && (
          <div className="space-y-4 text-xs">
            {/* Context strip */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 rounded-xl border border-[#EEF2F6] bg-[#F8FAFC] p-3">
              <div>
                <span className="text-[#64748B]">แผนก</span>
                <div className="mt-0.5 font-medium text-[#1E293B]">{selected.department}</div>
              </div>
              <div>
                <span className="text-[#64748B]">กำหนดแล้วเสร็จ</span>
                <div className="mt-0.5 font-medium text-[#1E293B]">{selected.dueDate ?? "—"}</div>
              </div>
              <div>
                <span className="text-[#64748B]">หัวหน้าผู้ดูแล</span>
                <div className="mt-0.5 font-medium text-[#1E293B]">
                  {selected.managerName ?? "หัวหน้างาน"}
                </div>
              </div>
            </div>

            {/* Progress Slider & Quick Select */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="font-semibold text-[#334155]">
                    เปอร์เซ็นต์ความคืบหน้า <span className="text-[#DC2626]">*</span>
                  </label>
                  <span className="text-sm font-bold text-[#2563EB]">{formProgress}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={formProgress}
                  onChange={(e) => handleProgressChange(Number(e.target.value))}
                  className="w-full accent-[#2563EB]"
                />
                <div className="flex gap-1.5">
                  {[0, 25, 50, 75, 100].map((pct) => (
                    <button
                      key={pct}
                      type="button"
                      onClick={() => handleProgressChange(pct)}
                      className={`flex-1 rounded-lg border py-1 text-[11px] font-medium transition-colors ${
                        formProgress === pct
                          ? "border-[#2563EB] bg-[#EFF6FF] text-[#1D4ED8]"
                          : "border-[#E2E8F0] bg-white text-[#64748B] hover:bg-[#F8FAFC]"
                      }`}
                    >
                      {pct}%
                    </button>
                  ))}
                </div>
              </div>

              {/* Explicit Status Assessment */}
              <div className="space-y-1.5">
                <label className="block font-semibold text-[#334155]">
                  ประเมินสถานะเทียบกับกำหนดเวลา *
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  {(["on-track", "at-risk", "completed"] as IdpTrackStatus[]).map((st) => {
                    const active = formStatus === st;
                    return (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setFormStatus(st)}
                        className={`rounded-xl border px-2 py-2.5 text-center font-medium transition-colors ${
                          active
                            ? st === "at-risk"
                              ? "border-rose-500 bg-rose-50 text-rose-700"
                              : st === "completed"
                                ? "border-emerald-500 bg-emerald-50 text-emerald-700"
                                : "border-[#2563EB] bg-[#EFF6FF] text-[#1D4ED8]"
                            : "border-[#E2E8F0] bg-white text-[#475569] hover:bg-[#F8FAFC]"
                        }`}
                      >
                        {TRACK_STATUS_META[st].label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Evidence & Attachment */}
            <div className="space-y-1.5">
              <label className="block font-semibold text-[#334155]">
                หลักฐานความคืบหน้า / ผลลัพธ์ที่ทำได้ในรอบนี้ (Evidence & Progress Note) *
              </label>
              <textarea
                rows={2}
                value={formEvidence}
                onChange={(e) => setFormEvidence(e.target.value)}
                placeholder="ระบุงานที่ส่งมอบแล้ว ผลสอบ หรือสิ่งที่ได้เรียนรู้จากการปฏิบัติงานจริง..."
                className="w-full rounded-xl border border-[#E2E8F0] p-3 text-xs text-[#1E293B] focus:border-[#2563EB] focus:outline-hidden"
              />
            </div>

            <Input
              label="ชื่อไฟล์แนบ / ลิงก์เอกสารหลักฐานอ้างอิง (ถ้ามี)"
              placeholder="เช่น Auth_Phase2_Report.pdf หรือ https://..."
              value={formAttachment}
              onChange={(e) => setFormAttachment(e.target.value)}
            />

            {/* Blocker Section (Highlighted when at-risk) */}
            {(formStatus === "at-risk" || formBlocker.trim().length > 0) && (
              <div className="rounded-xl border border-rose-200 bg-rose-50/50 p-3 space-y-1.5">
                <label className="flex items-center gap-1.5 font-semibold text-rose-800">
                  <AlertTriangle className="h-3.5 w-3.5" />
                  <span>อุปสรรคที่พบ และสิ่งที่ต้องการให้หัวหน้างาน/HR สนับสนุน (Blocker)</span>
                </label>
                <textarea
                  rows={2}
                  value={formBlocker}
                  onChange={(e) => setFormBlocker(e.target.value)}
                  placeholder="ระบุสาเหตุที่ล่าช้า เช่น งานประจำหนาแน่น หรือรอสิทธิ์เข้าถึงระบบ..."
                  className="w-full rounded-lg border border-rose-200 bg-white p-2.5 text-xs text-[#1E293B] focus:border-rose-400 focus:outline-hidden"
                />
              </div>
            )}

            {/* Manager Feedback & Next Step */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="block font-semibold text-[#334155]">
                  ความเห็น / ข้อเสนอแนะจากหัวหน้างาน (Manager Feedback)
                </label>
                <textarea
                  rows={2}
                  value={formFeedback}
                  onChange={(e) => setFormFeedback(e.target.value)}
                  placeholder="ให้คำแนะนำและจุดที่ควรปรับปรุงเพิ่มเติม..."
                  className="w-full rounded-xl border border-[#E2E8F0] p-3 text-xs text-[#1E293B] focus:border-[#2563EB] focus:outline-hidden"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block font-semibold text-[#334155]">
                  แผนดำเนินการในรอบถัดไป (Next Action)
                </label>
                <textarea
                  rows={2}
                  value={formNextStep}
                  onChange={(e) => setFormNextStep(e.target.value)}
                  placeholder="ระบุเป้าหมายย่อยที่จะทำก่อนการ Check-in รอบหน้า..."
                  className="w-full rounded-xl border border-[#E2E8F0] p-3 text-xs text-[#1E293B] focus:border-[#2563EB] focus:outline-hidden"
                />
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* ---------------------------------------------------------------- */}
      {/* New Check-in from Activity Modal                                 */}
      {/* ---------------------------------------------------------------- */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="บันทึกรอบติดตามความคืบหน้าใหม่ (New Check-in)"
        description="เลือกกิจกรรมจากแผน 70-20-10 เพื่อเริ่มติดตามความคืบหน้าและเก็บหลักฐานเป็นระยะ"
        size="md"
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setCreateOpen(false)}>
              ยกเลิก
            </Button>
            <Button
              variant="primary"
              leftIcon={<CheckCircle2 className="h-4 w-4" />}
              onClick={handleCreateTracking}
              disabled={!selectedActivityCode || !newEvidence.trim()}
            >
              บันทึกรอบติดตาม
            </Button>
          </div>
        }
      >
        <div className="space-y-4 text-xs">
          <Select
            label="เลือกกิจกรรมพัฒนา (70-20-10)"
            required
            searchable
            searchPlaceholder="ค้นหาพนักงาน หรือชื่อกิจกรรม..."
            value={selectedActivityCode}
            onChange={(code) => {
              setSelectedActivityCode(code);
              const act = activities.find((a) => a.code === code);
              if (act) {
                setNewProgress(act.progress);
                setNewEvidence(act.evidenceNote ?? "");
              }
            }}
            options={trackableActivities.map((a) => ({
              value: a.code,
              label: `${a.idpCode} • ${a.employeeName} — ${a.title}`,
            }))}
          />

          <div className="grid grid-cols-2 gap-3">
            <Input
              label="ความคืบหน้าปัจจุบัน (%)"
              type="number"
              min={0}
              max={100}
              value={String(newProgress)}
              onChange={(e) => setNewProgress(Math.min(100, Math.max(0, Number(e.target.value) || 0)))}
            />
            <Select
              label="สถานะ"
              value={newStatus}
              onChange={(v) => setNewStatus(v as IdpTrackStatus)}
              options={[
                { value: "on-track", label: "ตามแผน" },
                { value: "at-risk", label: "ล่าช้ากว่าแผน (At Risk)" },
                { value: "completed", label: "บรรลุผลแล้ว" },
              ]}
            />
          </div>

          <div className="space-y-1.5">
            <label className="block font-semibold text-[#334155]">
              หลักฐานความคืบหน้า / ผลการดำเนินงาน *
            </label>
            <textarea
              rows={2}
              value={newEvidence}
              onChange={(e) => setNewEvidence(e.target.value)}
              placeholder="ระบุความคืบหน้าหรือผลลัพธ์เบื้องต้น..."
              className="w-full rounded-xl border border-[#E2E8F0] p-3 text-xs text-[#1E293B] focus:border-[#2563EB] focus:outline-hidden"
            />
          </div>

          <Input
            label="ไฟล์แนบ / ลิงก์อ้างอิง (ถ้ามี)"
            placeholder="เช่น Document_v1.pdf"
            value={newAttachment}
            onChange={(e) => setNewAttachment(e.target.value)}
          />

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Input
              label="ความเห็นหัวหน้างาน"
              placeholder="ข้อเสนอแนะเพิ่มเติม..."
              value={newFeedback}
              onChange={(e) => setNewFeedback(e.target.value)}
            />
            <Input
              label="แผนขั้นถัดไป"
              placeholder="สิ่งที่จะทำในรอบหน้า..."
              value={newNextStep}
              onChange={(e) => setNewNextStep(e.target.value)}
            />
          </div>
        </div>
      </Modal>

      {/* ---------------------------------------------------------------- */}
      {/* Check-in Timeline & Detail Modal                                 */}
      {/* ---------------------------------------------------------------- */}
      <Modal
        open={Boolean(detailTarget)}
        onClose={() => setDetailTarget(null)}
        title={detailTarget ? `ประวัติการติดตามผล — ${detailTarget.code}` : "ประวัติการติดตามผล"}
        description={
          detailTarget
            ? `${detailTarget.employeeName} (${detailTarget.department}) • ${detailTarget.activityTitle}`
            : undefined
        }
        size="lg"
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setDetailTarget(null)}>
              ปิดหน้าต่าง
            </Button>
            {detailTarget && (
              <Button
                variant="primary"
                leftIcon={<MessageSquarePlus className="h-3.5 w-3.5" />}
                onClick={() => {
                  const target = detailTarget;
                  setDetailTarget(null);
                  openCheckin(target);
                }}
              >
                บันทึก Check-in รอบใหม่
              </Button>
            )}
          </div>
        }
      >
        {detailTarget && (
          <div className="space-y-4 text-xs">
            {/* Latest summary */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 rounded-xl border border-[#EEF2F6] bg-[#F8FAFC] p-3.5">
              <div>
                <div className="text-[#64748B]">สถานะปัจจุบัน</div>
                <div className="mt-1">
                  <Badge variant={TRACK_STATUS_META[detailTarget.status].variant} dot>
                    {TRACK_STATUS_META[detailTarget.status].label}
                  </Badge>
                </div>
              </div>
              <div>
                <div className="text-[#64748B]">ความคืบหน้า</div>
                <div className="mt-1 font-bold text-sm text-[#1E293B]">{detailTarget.progress}%</div>
              </div>
              <div>
                <div className="text-[#64748B]">กำหนดแล้วเสร็จ</div>
                <div className="mt-1 flex items-center gap-1 font-medium text-[#1E293B]">
                  <Calendar className="h-3.5 w-3.5 text-[#94A3B8]" />
                  <span>{detailTarget.dueDate ?? "—"}</span>
                </div>
              </div>
              <div>
                <div className="text-[#64748B]">อัปเดตล่าสุด</div>
                <div className="mt-1 font-medium text-[#1E293B]">{detailTarget.updatedDate}</div>
              </div>
            </div>

            {detailTarget.blockerNote && (
              <div className="rounded-xl border border-rose-200 bg-rose-50/60 p-3 text-rose-800">
                <div className="font-semibold">อุปสรรคที่รายงาน (Blocker):</div>
                <p className="mt-0.5">{detailTarget.blockerNote}</p>
              </div>
            )}

            {detailTarget.nextStep && (
              <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3">
                <span className="font-semibold text-[#1E293B]">แผนดำเนินการขั้นถัดไป: </span>
                <span className="text-[#334155]">{detailTarget.nextStep}</span>
              </div>
            )}

            {/* Check-in Timeline */}
            <div className="space-y-2.5">
              <div className="flex items-center gap-1.5 font-semibold text-[#1E293B]">
                <History className="h-4 w-4 text-[#2563EB]" />
                <span>ประวัติการ Check-in รายรอบ ({detailTarget.history?.length ?? 1} ครั้ง)</span>
              </div>

              <div className="space-y-2.5 border-l-2 border-[#E2E8F0] pl-4 ml-1.5">
                {(detailTarget.history && detailTarget.history.length > 0
                  ? [...detailTarget.history].reverse()
                  : [
                      {
                        id: "current",
                        date: detailTarget.updatedDate,
                        progress: detailTarget.progress,
                        status: detailTarget.status,
                        evidence: detailTarget.evidenceNote,
                        feedback: detailTarget.managerFeedback,
                        updatedBy: detailTarget.managerName ?? "หัวหน้างาน",
                      },
                    ]
                ).map((entry) => (
                  <div
                    key={entry.id}
                    className="relative rounded-xl border border-[#E2E8F0] bg-white p-3 space-y-1.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-[#1E293B]">{entry.date}</span>
                        <Badge variant={TRACK_STATUS_META[entry.status].variant}>
                          {TRACK_STATUS_META[entry.status].label}
                        </Badge>
                      </div>
                      <span className="font-bold text-[#2563EB]">{entry.progress}%</span>
                    </div>
                    <div className="text-[#334155]">
                      <span className="font-semibold text-[#64748B]">หลักฐาน: </span>
                      {entry.evidence}
                    </div>
                    <div className="text-[#475569]">
                      <span className="font-semibold text-[#64748B]">คำแนะนำ ({entry.updatedBy}): </span>
                      “{entry.feedback}”
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
