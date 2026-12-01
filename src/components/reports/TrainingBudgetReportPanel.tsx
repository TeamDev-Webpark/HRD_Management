"use client";

import { useMemo, useState } from "react";
import { Download, Eye, FolderOpen } from "lucide-react";
import {
  Badge,
  Button,
  EmptyState,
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
import {
  downloadCsv,
  type TrainingBudgetReportRow,
} from "@/data/mock/hrdReportsPart1";

interface TrainingBudgetReportPanelProps {
  rows: TrainingBudgetReportRow[];
  onNotify: (message: string) => void;
}

const fmtBaht = (n: number) => `฿${n.toLocaleString("th-TH")}`;

export function TrainingBudgetReportPanel({
  rows,
  onNotify,
}: TrainingBudgetReportPanelProps) {
  const [search, setSearch] = useState("");
  const [utilFilter, setUtilFilter] = useState<"all" | "high" | "normal">("all");
  const [viewing, setViewing] = useState<TrainingBudgetReportRow | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((r) => {
      const utilPct = Math.round(((r.spent + r.reserved) / r.allocated) * 100);
      if (utilFilter === "high" && utilPct < 90) return false;
      if (utilFilter === "normal" && utilPct >= 90) return false;
      if (!q) return true;
      return (
        r.deptCode.toLowerCase().includes(q) ||
        r.department.toLowerCase().includes(q)
      );
    });
  }, [rows, search, utilFilter]);

  const totals = useMemo(() => {
    const allocated = filtered.reduce((s, r) => s + r.allocated, 0);
    const spent = filtered.reduce((s, r) => s + r.spent, 0);
    const reserved = filtered.reduce((s, r) => s + r.reserved, 0);
    const remaining = allocated - spent - reserved;
    const utilPct = allocated > 0 ? Math.round(((spent + reserved) / allocated) * 100) : 0;
    return { allocated, spent, reserved, remaining, utilPct };
  }, [filtered]);

  const handleExport = () => {
    downloadCsv(
      "hrd-training-budget-2569.csv",
      ["รหัสแผนก", "แผนก", "งบจัดสรร (บาท)", "ใช้จ่ายจริง (บาท)", "จองงบไว้รอจัดอบรม (บาท)", "งบคงเหลือ (บาท)", "อัตราเบิกจ่าย (%)"],
      filtered.map((r) => {
        const remaining = r.allocated - r.spent - r.reserved;
        const util = Math.round(((r.spent + r.reserved) / r.allocated) * 100);
        return [r.deptCode, r.department, r.allocated, r.spent, r.reserved, remaining, util];
      })
    );
    onNotify("ส่งออกรายงานงบประมาณฝึกอบรม (CSV) เรียบร้อยแล้ว");
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-wrap items-center gap-2.5">
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="ค้นหาชื่อแผนก หรือรหัสแผนก..."
            className="w-full sm:w-72"
          />
          <Select
            value={utilFilter}
            onChange={(v) => setUtilFilter(v as "all" | "high" | "normal")}
            options={[
              { value: "all", label: "การใช้งบ: ทั้งหมด" },
              { value: "high", label: "ใช้งบสูง (≥ 90%)" },
              { value: "normal", label: "ใช้งบปกติ (< 90%)" },
            ]}
            className="w-full sm:w-48"
          />
        </div>
        <Tooltip content="ดาวน์โหลดรายงานการใช้งบประมาณฝึกอบรมเป็นไฟล์ CSV">
          <Button
            variant="outline"
            leftIcon={<Download className="h-4 w-4" />}
            onClick={handleExport}
          >
            ส่งออก CSV
          </Button>
        </Tooltip>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<FolderOpen className="h-6 w-6" />}
          title="ไม่พบข้อมูลรายงานงบประมาณ"
          description="ลองปรับคำค้นหาใหม่"
        />
      ) : (
        <TableContainer>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[24%]">รหัส / แผนก</TableHead>
                <TableHead className="w-[14%] text-right">งบจัดสรร</TableHead>
                <TableHead className="w-[14%] text-right">ใช้จ่ายจริง</TableHead>
                <TableHead className="w-[16%] text-right">
                  <Tooltip
                    title="จองงบไว้รอจัดอบรม"
                    content="งบประมาณที่อนุมัติแผน/รุ่นอบรมแล้วและกันวงเงินไว้รอเบิกจ่ายจริง"
                  >
                    <span className="cursor-help border-b border-dashed border-[#CBD5E1]">
                      จองงบไว้รอจัดอบรม
                    </span>
                  </Tooltip>
                </TableHead>
                <TableHead className="w-[14%] text-right">คงเหลือ</TableHead>
                <TableHead className="w-[16%]">อัตราการใช้งบ</TableHead>
                <TableHead className="w-[8%] whitespace-nowrap text-center">เจาะลึก</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((row) => {
                const remaining = row.allocated - row.spent - row.reserved;
                const utilPct = Math.round(((row.spent + row.reserved) / row.allocated) * 100);
                const perHead = Math.round(row.spent / row.headcount);
                return (
                  <TableRow key={row.id}>
                    <TableCell>
                      <span className="inline-block rounded-md bg-[#F3F0FF] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#7C6CF6]">
                        {row.deptCode}
                      </span>
                      <div className="mt-1 font-semibold text-[#1E293B]">{row.department}</div>
                      <div className="text-xs text-[#64748B]">
                        เฉลี่ย {fmtBaht(perHead)}/คน ({row.headcount} คน)
                      </div>
                    </TableCell>
                    <TableCell className="text-right font-semibold text-[#1E293B]">
                      {fmtBaht(row.allocated)}
                    </TableCell>
                    <TableCell className="text-right font-semibold text-[#2563EB]">
                      {fmtBaht(row.spent)}
                    </TableCell>
                    <TableCell className="text-right font-medium text-amber-700">
                      {fmtBaht(row.reserved)}
                    </TableCell>
                    <TableCell className="text-right font-semibold text-emerald-700">
                      {fmtBaht(remaining)}
                    </TableCell>
                    <TableCell>
                      <Tooltip
                        className="block w-full"
                        content={`ใช้จ่ายจริง + จองงบไว้รอจัดอบรม คิดเป็น ${utilPct}% ของงบจัดสรร`}
                      >
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between text-xs">
                            <Badge variant={utilPct >= 90 ? "warning" : "primary"}>
                              {utilPct}%
                            </Badge>
                            <span className="text-[11px] text-[#94A3B8]">
                              เหลือ {100 - utilPct}%
                            </span>
                          </div>
                          <div className="h-2 w-full overflow-hidden rounded-full bg-[#EEF2F6]">
                            <div
                              className={`h-full rounded-full ${
                                utilPct >= 90 ? "bg-amber-500" : "bg-[#2563EB]"
                              }`}
                              style={{ width: `${Math.min(100, utilPct)}%` }}
                            />
                          </div>
                        </div>
                      </Tooltip>
                    </TableCell>
                    <TableCell className="text-center">
                      <Tooltip content="ดูรายละเอียดงบประมาณรายแผนก">
                        <button
                          type="button"
                          onClick={() => setViewing(row)}
                          className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[#64748B] hover:bg-[#EFF6FF] hover:text-[#2563EB]"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                );
              })}
              <TableRow className="bg-[#F8FAFC] font-semibold hover:bg-[#F8FAFC]">
                <TableCell className="text-xs font-bold text-[#1E293B]">
                  รวมทั้งหมด ({filtered.length} แผนก)
                </TableCell>
                <TableCell className="text-right text-xs font-bold text-[#1E293B]">
                  {fmtBaht(totals.allocated)}
                </TableCell>
                <TableCell className="text-right text-xs font-bold text-[#2563EB]">
                  {fmtBaht(totals.spent)}
                </TableCell>
                <TableCell className="text-right text-xs font-bold text-amber-700">
                  {fmtBaht(totals.reserved)}
                </TableCell>
                <TableCell className="text-right text-xs font-bold text-emerald-700">
                  {fmtBaht(totals.remaining)}
                </TableCell>
                <TableCell className="text-xs font-bold text-[#1E293B]">
                  เฉลี่ย {totals.utilPct}%
                </TableCell>
                <TableCell />
              </TableRow>
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <Modal
        open={Boolean(viewing)}
        onClose={() => setViewing(null)}
        title={`สรุปงบประมาณ — ${viewing?.department ?? ""}`}
        description={viewing ? `${viewing.deptCode} • จำนวนพนักงาน ${viewing.headcount} คน` : undefined}
        footer={
          <Button variant="outline" onClick={() => setViewing(null)}>
            ปิดหน้าต่าง
          </Button>
        }
      >
        {viewing && (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-[#EEF2F6] bg-[#F8FAFC] p-3 text-center">
              <p className="text-[11px] text-[#64748B]">งบจัดสรร</p>
              <p className="mt-1 text-base font-bold text-[#1E293B]">{fmtBaht(viewing.allocated)}</p>
            </div>
            <div className="rounded-xl border border-[#EEF2F6] bg-[#EFF6FF] p-3 text-center">
              <p className="text-[11px] text-[#2563EB]">ใช้จ่ายจริง</p>
              <p className="mt-1 text-base font-bold text-[#2563EB]">{fmtBaht(viewing.spent)}</p>
            </div>
            <div className="rounded-xl border border-[#EEF2F6] bg-[#FEF9EC] p-3 text-center">
              <p className="text-[11px] text-[#C68A12]">จองงบไว้</p>
              <p className="mt-1 text-base font-bold text-[#C68A12]">{fmtBaht(viewing.reserved)}</p>
            </div>
            <div className="rounded-xl border border-[#EEF2F6] bg-[#ECFAF5] p-3 text-center">
              <p className="text-[11px] text-[#1CA388]">คงเหลือสุทธิ</p>
              <p className="mt-1 text-base font-bold text-[#1CA388]">
                {fmtBaht(viewing.allocated - viewing.spent - viewing.reserved)}
              </p>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
