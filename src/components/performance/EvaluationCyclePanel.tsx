"use client";

import { useMemo, useState } from "react";
import { CalendarDays, CheckCircle2, FolderOpen, Info, Pencil, Plus } from "lucide-react";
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
import type { CycleStatus, EvaluationCycleItem } from "@/data/mock/pmsSetup";

interface EvaluationCyclePanelProps {
  items: EvaluationCycleItem[];
  onChange: (items: EvaluationCycleItem[]) => void;
  onNotify: (message: string) => void;
}

const PAGE_SIZE = 5;

const CYCLE_STATUS_META: Record<
  CycleStatus,
  { label: string; variant: "primary" | "warning" | "success"; hint: string }
> = {
  active: { label: "กำลังเปิดประเมิน", variant: "primary", hint: "พนักงานและหัวหน้างานสามารถกรอกแบบประเมินได้ในรอบนี้" },
  upcoming: { label: "รอเปิดรอบ", variant: "warning", hint: "ตั้งค่าโครงสร้างไว้ล่วงหน้า ยังไม่เปิดให้พนักงานเข้าประเมิน" },
  closed: { label: "ปิดรอบแล้ว", variant: "success", hint: "สรุปผล Calibration และล็อกคะแนนประเมินเรียบร้อยแล้ว" },
};

const TYPE_META: Record<
  EvaluationCycleItem["cycleType"],
  { variant: "primary" | "success" | "warning" | "neutral"; hint: string }
> = {
  Annual: { variant: "primary", hint: "รอบประเมินประจำปีเชื่อมโยงการปรับเงินเดือนและโบนัส" },
  "Mid-Year": { variant: "success", hint: "รอบทบทวนผลงานกลางปีเพื่อปรับแผนงานและโค้ชชิ่ง" },
  Probation: { variant: "warning", hint: "ประเมินพนักงานใหม่ครบกำหนดทดลองงาน 119 วัน" },
  Quarterly: { variant: "neutral", hint: "รอบติดตามผล OKR / KPI รายไตรมาส" },
};

const THAI_MONTH_MAP: Record<string, number> = {
  "ม.ค.": 1, "ก.พ.": 2, "มี.ค.": 3, "เม.ย.": 4, "พ.ค.": 5, "มิ.ย.": 6,
  "ก.ค.": 7, "ส.ค.": 8, "ก.ย.": 9, "ต.ค.": 10, "พ.ย.": 11, "ธ.ค.": 12,
};

const THAI_MONTHS_SHORT = [
  "ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.",
  "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค."
];

function formatThaiDateRange(startIso: string, endIso: string): string {
  if (!startIso && !endIso) return "";
  if (startIso && !endIso) {
    const [y, m, d] = startIso.split("-").map(Number);
    return `${d} ${THAI_MONTHS_SHORT[(m || 1) - 1]} ${(y || 2027) + 543}`;
  }
  if (!startIso && endIso) {
    const [y, m, d] = endIso.split("-").map(Number);
    return `ถึง ${d} ${THAI_MONTHS_SHORT[(m || 1) - 1]} ${(y || 2027) + 543}`;
  }

  const [y1, m1, d1] = startIso.split("-").map(Number);
  const [y2, m2, d2] = endIso.split("-").map(Number);
  const thY1 = (y1 || 2027) + 543;
  const thY2 = (y2 || 2027) + 543;

  if (y1 === y2) {
    if (m1 === m2) {
      if (d1 === d2) {
        return `${d1} ${THAI_MONTHS_SHORT[(m1 || 1) - 1]} ${thY1}`;
      }
      return `${d1} – ${d2} ${THAI_MONTHS_SHORT[(m1 || 1) - 1]} ${thY1}`;
    }
    return `${d1} ${THAI_MONTHS_SHORT[(m1 || 1) - 1]} – ${d2} ${THAI_MONTHS_SHORT[(m2 || 1) - 1]} ${thY1}`;
  }
  return `${d1} ${THAI_MONTHS_SHORT[(m1 || 1) - 1]} ${thY1} – ${d2} ${THAI_MONTHS_SHORT[(m2 || 1) - 1]} ${thY2}`;
}

function formatThaiSingleDate(iso: string): string {
  if (!iso) return "";
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return "";
  return `${d} ${THAI_MONTHS_SHORT[(m || 1) - 1]} ${(y || 2027) + 543}`;
}

function parseThaiDateRange(text: string): { start: string; end: string } | null {
  if (!text) return null;
  const m1 = text.match(/(\d{1,2})\s+([^\s]+)\s*[–-]\s*(\d{1,2})\s+([^\s]+)\s+(\d{4})/);
  if (m1) {
    const d1 = parseInt(m1[1]);
    const mo1 = THAI_MONTH_MAP[m1[2]] || 1;
    const d2 = parseInt(m1[3]);
    const mo2 = THAI_MONTH_MAP[m1[4]] || 12;
    const yr = parseInt(m1[5]) - 543;
    return {
      start: `${yr}-${String(mo1).padStart(2, "0")}-${String(d1).padStart(2, "0")}`,
      end: `${yr}-${String(mo2).padStart(2, "0")}-${String(d2).padStart(2, "0")}`,
    };
  }
  const m2 = text.match(/(\d{1,2})\s*[–-]\s*(\d{1,2})\s+([^\s]+)\s+(\d{4})/);
  if (m2) {
    const d1 = parseInt(m2[1]);
    const d2 = parseInt(m2[2]);
    const mo = THAI_MONTH_MAP[m2[3]] || 12;
    const yr = parseInt(m2[4]) - 543;
    return {
      start: `${yr}-${String(mo).padStart(2, "0")}-${String(d1).padStart(2, "0")}`,
      end: `${yr}-${String(mo).padStart(2, "0")}-${String(d2).padStart(2, "0")}`,
    };
  }
  return null;
}

export function EvaluationCyclePanel({ items, onChange, onNotify }: EvaluationCyclePanelProps) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | CycleStatus>("all");
  const [page, setPage] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [cycleType, setCycleType] = useState<EvaluationCycleItem["cycleType"]>("Annual");
  const [periodStartDate, setPeriodStartDate] = useState("2027-01-01");
  const [periodEndDate, setPeriodEndDate] = useState("2027-12-31");
  const [reviewStartDate, setReviewStartDate] = useState("2027-12-01");
  const [reviewEndDate, setReviewEndDate] = useState("2027-12-25");
  const [kpiWeight, setKpiWeight] = useState("60");
  const [status, setStatus] = useState<CycleStatus>("upcoming");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      const matchStatus = statusFilter === "all" || item.status === statusFilter;
      const matchQuery =
        !q ||
        item.code.toLowerCase().includes(q) ||
        item.name.toLowerCase().includes(q) ||
        item.cycleType.toLowerCase().includes(q);
      return matchStatus && matchQuery;
    });
  }, [items, search, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paged = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const handleCycleTypeChange = (type: EvaluationCycleItem["cycleType"]) => {
    setCycleType(type);
    if (type === "Annual") {
      if (!name || name.includes("การประเมิน")) setName("การประเมินผลการปฏิบัติงานประจำปี 2570");
      setPeriodStartDate("2027-01-01");
      setPeriodEndDate("2027-12-31");
      setReviewStartDate("2027-12-01");
      setReviewEndDate("2027-12-25");
    } else if (type === "Mid-Year") {
      if (!name || name.includes("การประเมิน")) setName("การประเมินผลงานกลางปี 2570 (Mid-Year Review)");
      setPeriodStartDate("2027-01-01");
      setPeriodEndDate("2027-06-30");
      setReviewStartDate("2027-06-01");
      setReviewEndDate("2027-06-20");
    } else if (type === "Probation") {
      if (!name || name.includes("การประเมิน")) setName("การประเมินทดลองงาน 119 วัน (รอบ Q1/2570)");
      setPeriodStartDate("2027-01-01");
      setPeriodEndDate("2027-04-30");
      setReviewStartDate("2027-04-15");
      setReviewEndDate("2027-04-30");
    } else if (type === "Quarterly") {
      if (!name || name.includes("การประเมิน")) setName("การประเมินผลงานไตรมาส 1/2570 (Q1 OKR Review)");
      setPeriodStartDate("2027-01-01");
      setPeriodEndDate("2027-03-31");
      setReviewStartDate("2027-03-15");
      setReviewEndDate("2027-03-31");
    }
  };

  const openCreate = () => {
    setEditingId(null);
    setName("การประเมินผลการปฏิบัติงานประจำปี 2570");
    setCycleType("Annual");
    setPeriodStartDate("2027-01-01");
    setPeriodEndDate("2027-12-31");
    setReviewStartDate("2027-12-01");
    setReviewEndDate("2027-12-25");
    setKpiWeight("60");
    setStatus("upcoming");
    setModalOpen(true);
  };

  const openEdit = (item: EvaluationCycleItem) => {
    setEditingId(item.id);
    setName(item.name);
    setCycleType(item.cycleType);
    const parsedPeriod = parseThaiDateRange(item.periodLabel);
    setPeriodStartDate(parsedPeriod?.start || "2027-01-01");
    setPeriodEndDate(parsedPeriod?.end || "2027-12-31");
    const parsedReview = parseThaiDateRange(item.reviewWindow);
    setReviewStartDate(parsedReview?.start || "2027-12-01");
    setReviewEndDate(parsedReview?.end || "2027-12-25");
    setKpiWeight(String(item.kpiWeight));
    setStatus(item.status);
    setModalOpen(true);
  };

  const handleSave = () => {
    if (!name.trim()) return;
    const kpi = Math.min(100, Math.max(0, Number(kpiWeight) || 60));
    const comp = 100 - kpi;
    const computedPeriod = formatThaiDateRange(periodStartDate, periodEndDate) || "1 ม.ค. – 31 ธ.ค. 2570";
    const computedReview = formatThaiDateRange(reviewStartDate, reviewEndDate) || "1 – 25 ธ.ค. 2570";

    if (editingId) {
      onChange(
        items.map((item) =>
          item.id === editingId
            ? {
                ...item,
                name: name.trim(),
                cycleType,
                periodLabel: computedPeriod,
                reviewWindow: computedReview,
                kpiWeight: kpi,
                competencyWeight: comp,
                status,
              }
            : item
        )
      );
      onNotify(`อัปเดตรอบการประเมิน "${name.trim()}" เรียบร้อยแล้ว`);
    } else {
      const created: EvaluationCycleItem = {
        id: `CYC-${Date.now()}`,
        code: `PMS-2570-${String(items.length + 1).padStart(2, "0")}`,
        name: name.trim(),
        cycleType,
        periodLabel: computedPeriod,
        reviewWindow: computedReview,
        eligibleEmployees: 482,
        submittedCount: 0,
        kpiWeight: kpi,
        competencyWeight: comp,
        status,
      };
      onChange([created, ...items]);
      setPage(1);
      onNotify(`สร้างรอบการประเมิน "${created.name}" แล้ว`);
    }
    setModalOpen(false);
  };

  const toggleCycleStatus = (item: EvaluationCycleItem) => {
    const nextStatus: CycleStatus = item.status === "active" ? "closed" : "active";
    onChange(items.map((c) => (c.id === item.id ? { ...c, status: nextStatus } : c)));
    onNotify(
      nextStatus === "closed"
        ? `ปิดรอบการประเมิน "${item.code}" เรียบร้อยแล้ว`
        : `เปิดรอบการประเมิน "${item.code}" ให้พนักงานเข้าประเมินแล้ว`
    );
  };

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <SearchBar
            value={search}
            onChange={(v) => {
              setSearch(v);
              setPage(1);
            }}
            placeholder="ค้นหารหัส หรือชื่อรอบการประเมิน..."
            containerClassName="w-full sm:w-72"
          />
          <Select
            value={statusFilter}
            onChange={(v) => {
              setStatusFilter(v as "all" | CycleStatus);
              setPage(1);
            }}
            options={[
              { value: "all", label: "ทุกสถานะรอบประเมิน" },
              { value: "active", label: "กำลังเปิดประเมิน" },
              { value: "upcoming", label: "รอเปิดรอบ" },
              { value: "closed", label: "ปิดรอบแล้ว" },
            ]}
            className="w-full sm:w-48"
          />
        </div>

        <Button leftIcon={<Plus className="h-4 w-4" />} onClick={openCreate}>
          สร้างรอบการประเมินใหม่
        </Button>
      </div>

      {/* Table */}
      {paged.length === 0 ? (
        <EmptyState
          icon={<FolderOpen className="h-6 w-6" />}
          title="ไม่พบรอบการประเมินที่ค้นหา"
          description="ลองปรับคำค้นหาหรือตัวกรองสถานะ"
          action={
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setSearch("");
                setStatusFilter("all");
                setPage(1);
              }}
            >
              ล้างตัวกรอง
            </Button>
          }
        />
      ) : (
        <>
          <TableContainer className="rounded-xl border border-[#EEF2F6]">
            <Table>
              <TableHeader className="bg-[#F8FAFC]">
                <TableRow className="hover:bg-transparent">
                  <TableHead className="pl-5">รหัส / รอบการประเมิน</TableHead>
                  <TableHead className="w-28 text-center">ประเภท</TableHead>
                  <TableHead className="w-40 text-center">สัดส่วนน้ำหนัก</TableHead>
                  <TableHead className="w-48 px-4">ความคืบหน้าการส่ง</TableHead>
                  <TableHead className="w-36 text-center">สถานะ</TableHead>
                  <TableHead className="w-36 pr-5 text-center">จัดการ</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paged.map((item) => {
                  const st = CYCLE_STATUS_META[item.status];
                  const tp = TYPE_META[item.cycleType];
                  const pct = item.eligibleEmployees
                    ? Math.round((item.submittedCount / item.eligibleEmployees) * 100)
                    : 0;
                  return (
                    <TableRow key={item.id}>
                      <TableCell className="py-3.5 pl-5">
                        <span className="rounded-md bg-[#F3F0FF] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#7C6CF6]">
                          {item.code}
                        </span>
                        <p className="mt-1 font-semibold text-[#1E293B]">{item.name}</p>
                        <p className="mt-0.5 inline-flex items-center gap-1.5 text-xs text-[#94A3B8]">
                          <CalendarDays className="h-3.5 w-3.5 text-[#94A3B8]" />
                          รอบผลงาน {item.periodLabel} • ช่วงประเมิน {item.reviewWindow}
                        </p>
                      </TableCell>
                      <TableCell className="py-3.5 text-center">
                        <Tooltip title={item.cycleType} content={tp.hint}>
                          <Badge variant={tp.variant} className="cursor-help">
                            {item.cycleType}
                          </Badge>
                        </Tooltip>
                      </TableCell>
                      <TableCell className="py-3.5 text-center">
                        <Tooltip
                          content={`ค่าน้ำหนัก KPI / เป้าหมาย ${item.kpiWeight}% และสมรรถนะ (Competency) ${item.competencyWeight}%`}
                        >
                          <span className="inline-flex cursor-help items-center gap-1 rounded-lg bg-[#F8FAFC] px-2.5 py-1 text-xs font-medium text-[#334155] ring-1 ring-[#EEF2F6]">
                            KPI {item.kpiWeight}% / Comp {item.competencyWeight}%
                          </span>
                        </Tooltip>
                      </TableCell>
                      <TableCell className="py-3.5 px-4">
                        <Tooltip
                          className="block w-full"
                          content={`ส่งผลประเมินแล้ว ${item.submittedCount} จาก ${item.eligibleEmployees} คน (${pct}%)`}
                        >
                          <div className="w-full cursor-help space-y-1.5">
                            <div className="flex items-center justify-between gap-2 text-xs tabular-nums">
                              <span className="text-[#64748B]">
                                {item.submittedCount}/{item.eligibleEmployees} คน
                              </span>
                              <span className="font-semibold text-[#1E293B]">{pct}%</span>
                            </div>
                            <div className="h-2 w-full overflow-hidden rounded-full bg-[#EEF2F6]">
                              <div
                                className={`h-full rounded-full transition-all ${
                                  pct >= 100 ? "bg-[#22B89A]" : "bg-[#2563EB]"
                                }`}
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        </Tooltip>
                      </TableCell>
                      <TableCell className="py-3.5 text-center">
                        <Tooltip title={`สถานะ: ${st.label}`} content={st.hint}>
                          <Badge variant={st.variant} dot className="cursor-help">
                            {st.label}
                          </Badge>
                        </Tooltip>
                      </TableCell>
                      <TableCell className="py-3.5 pr-5 text-center">
                        <div className="inline-flex items-center gap-1.5">
                          <Tooltip content="แก้ไขรายละเอียดรอบการประเมิน">
                            <button
                              type="button"
                              onClick={() => openEdit(item)}
                              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[#64748B] hover:bg-[#EFF6FF] hover:text-[#2563EB]"
                            >
                              <Pencil className="h-4 w-4" />
                            </button>
                          </Tooltip>
                          {item.status !== "closed" ? (
                            <Tooltip
                              content={
                                item.status === "active"
                                  ? "ปิดรอบการประเมินและล็อกคะแนน"
                                  : "เปิดรอบให้พนักงานเริ่มเข้าประเมิน"
                              }
                            >
                              <button
                                type="button"
                                onClick={() => toggleCycleStatus(item)}
                                className="inline-flex w-[76px] shrink-0 cursor-pointer items-center justify-center gap-1 rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-xs font-medium text-[#334155] transition-colors hover:border-[#22B89A] hover:bg-[#ECFAF5] hover:text-[#1CA388] whitespace-nowrap"
                              >
                                <CheckCircle2 className="h-3.5 w-3.5 text-[#22B89A]" />
                                {item.status === "active" ? "ปิดรอบ" : "เปิดรอบ"}
                              </button>
                            </Tooltip>
                          ) : (
                            <span aria-hidden="true" className="inline-block w-[76px] shrink-0" />
                          )}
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

      {/* Create / Edit Cycle Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        size="xl"
        title={editingId ? "แก้ไขรอบการประเมินผล" : "สร้างรอบการประเมินผลใหม่"}
        footer={
          <>
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              ยกเลิก
            </Button>
            <Button disabled={!name.trim()} onClick={handleSave}>
              {editingId ? "บันทึกการแก้ไข" : "สร้างรอบประเมิน"}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          {/* แม่แบบด่วน (Quick Presets) */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#EEF2F6] bg-[#F8FAFC] px-3.5 py-2.5">
            <span className="text-xs font-semibold text-[#475569]">เลือกแม่แบบด่วน:</span>
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { type: "Annual", label: "ประจำปี 2570" },
                  { type: "Mid-Year", label: "กลางปี H1" },
                  { type: "Quarterly", label: "ไตรมาส Q1" },
                  { type: "Probation", label: "ทดลองงาน" },
                ] as const
              ).map((preset) => (
                <button
                  key={preset.type}
                  type="button"
                  onClick={() => handleCycleTypeChange(preset.type)}
                  className={`cursor-pointer rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                    cycleType === preset.type
                      ? "bg-[#2563EB] text-white shadow-2xs"
                      : "bg-white text-[#475569] ring-1 ring-[#E2E8F0] hover:bg-[#F1F5F9]"
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          {/* ชื่อรอบ + ประเภท + สถานะ */}
          <div className="space-y-3.5">
            <Input
              label="ชื่อรอบการประเมิน"
              placeholder="เช่น การประเมินผลการปฏิบัติงานประจำปี 2570"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onClear={() => setName("")}
              required
            />

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <Select
                label="ประเภทรอบประเมิน"
                value={cycleType}
                onChange={(v) => handleCycleTypeChange(v as EvaluationCycleItem["cycleType"])}
                options={[
                  { value: "Annual", label: "ประจำปี (Annual)" },
                  { value: "Mid-Year", label: "กลางปี (Mid-Year)" },
                  { value: "Probation", label: "ทดลองงาน (Probation)" },
                  { value: "Quarterly", label: "รายไตรมาส (Quarterly)" },
                ]}
              />
              <Select
                label="สถานะเริ่มต้น"
                value={status}
                onChange={(v) => setStatus(v as CycleStatus)}
                options={[
                  { value: "upcoming", label: "รอเปิดรอบ (ยังไม่เปิดกรอก)" },
                  { value: "active", label: "กำลังเปิดประเมิน (กรอกได้ทันที)" },
                  { value: "closed", label: "ปิดรอบแล้ว" },
                ]}
              />
            </div>
          </div>

          {/* ช่วงเวลา 2 การ์ดคู่กัน */}
          <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-2">
            <div className="space-y-3 rounded-xl border border-[#EEF2F6] bg-[#F8FAFC]/70 p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-1">
                <span className="text-xs font-semibold text-[#1E293B]">ช่วงเก็บผลงาน</span>
                <span className="text-[11px] font-medium text-[#2563EB]">
                  {formatThaiSingleDate(periodStartDate)} – {formatThaiSingleDate(periodEndDate)}
                </span>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Input
                  label="วันเริ่มต้น"
                  type="date"
                  value={periodStartDate}
                  onChange={(e) => setPeriodStartDate(e.target.value)}
                  required
                />
                <Input
                  label="วันสิ้นสุด"
                  type="date"
                  value={periodEndDate}
                  min={periodStartDate}
                  onChange={(e) => setPeriodEndDate(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="space-y-3 rounded-xl border border-[#EEF2F6] bg-[#F8FAFC]/70 p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-1">
                <span className="text-xs font-semibold text-[#1E293B]">ช่วงเปิดให้กรอกประเมิน</span>
                <span className="text-[11px] font-medium text-[#1CA388]">
                  {formatThaiSingleDate(reviewStartDate)} – {formatThaiSingleDate(reviewEndDate)}
                </span>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Input
                  label="วันเปิดรับ"
                  type="date"
                  value={reviewStartDate}
                  onChange={(e) => setReviewStartDate(e.target.value)}
                  required
                />
                <Input
                  label="กำหนดส่ง"
                  type="date"
                  value={reviewEndDate}
                  min={reviewStartDate}
                  onChange={(e) => setReviewEndDate(e.target.value)}
                  required
                />
              </div>
            </div>
          </div>

          {/* สัดส่วนคะแนนแบบเลือกด่วน + Slider */}
          <div className="space-y-2.5 rounded-xl border border-[#EEF2F6] bg-white p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#1E293B]">
                สัดส่วนคะแนน (รวม 100%)
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                {[80, 70, 60, 50].map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setKpiWeight(String(val))}
                    className={`cursor-pointer rounded-md px-2 py-0.5 text-[11px] font-semibold transition-colors ${
                      Number(kpiWeight) === val
                        ? "bg-[#EFF6FF] text-[#2563EB] ring-1 ring-[#BFDBFE]"
                        : "bg-[#F8FAFC] text-[#64748B] hover:bg-[#F1F5F9]"
                    }`}
                  >
                    KPI {val}/{100 - val}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-3">
              <input
                type="range"
                min={0}
                max={100}
                step={5}
                value={Math.min(100, Math.max(0, Number(kpiWeight) || 0))}
                onChange={(e) => setKpiWeight(e.target.value)}
                aria-label="สัดส่วนน้ำหนัก KPI"
                className="h-2 flex-1 cursor-pointer accent-[#2563EB]"
              />
              <div className="w-20 shrink-0">
                <Input
                  type="number"
                  min={0}
                  max={100}
                  value={kpiWeight}
                  onChange={(e) => setKpiWeight(e.target.value)}
                  aria-label="น้ำหนัก KPI (%)"
                />
              </div>
            </div>

            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-[#2563EB]">
                KPI: <strong>{Math.min(100, Math.max(0, Number(kpiWeight) || 0))}%</strong>
              </span>
              <span className="font-medium text-[#059669]">
                Competency: <strong>{Math.max(0, 100 - (Number(kpiWeight) || 0))}%</strong>
              </span>
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
}
