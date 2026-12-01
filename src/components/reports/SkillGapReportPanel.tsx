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
import { downloadCsv } from "@/data/mock/hrdReportsPart1";
import type { SkillGapReportRow } from "@/data/mock/hrdReportsPart2";

interface SkillGapReportPanelProps {
  rows: SkillGapReportRow[];
  onNotify: (message: string) => void;
}

export function SkillGapReportPanel({ rows, onNotify }: SkillGapReportPanelProps) {
  const [search, setSearch] = useState("");
  const [riskFilter, setRiskFilter] = useState<"all" | "critical" | "normal">("all");
  const [viewing, setViewing] = useState<SkillGapReportRow | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((r) => {
      if (riskFilter === "critical" && r.criticalGaps < 8) return false;
      if (riskFilter === "normal" && r.criticalGaps >= 8) return false;
      if (!q) return true;
      return (
        r.deptCode.toLowerCase().includes(q) ||
        r.department.toLowerCase().includes(q) ||
        r.topGapSkill.toLowerCase().includes(q)
      );
    });
  }, [rows, search, riskFilter]);

  const totals = useMemo(() => {
    const totalGaps = filtered.reduce((s, r) => s + r.totalGaps, 0);
    const criticalGaps = filtered.reduce((s, r) => s + r.criticalGaps, 0);
    const closedGaps = filtered.reduce((s, r) => s + r.closedGaps, 0);
    const closePct = totalGaps > 0 ? Math.round((closedGaps / totalGaps) * 100) : 0;
    return { totalGaps, criticalGaps, closedGaps, closePct };
  }, [filtered]);

  const handleExport = () => {
    downloadCsv(
      "hrd-skill-gap-report-2569.csv",
      ["รหัสแผนก", "แผนก", "พนักงานที่ประเมิน", "Gap ทั้งหมด", "Gap เร่งด่วน", "ปิด Gap แล้ว", "ทักษะที่ขาดมากที่สุด"],
      filtered.map((r) => [
        r.deptCode,
        r.department,
        r.assessedEmployees,
        r.totalGaps,
        r.criticalGaps,
        r.closedGaps,
        r.topGapSkill,
      ])
    );
    onNotify("ส่งออกรายงานช่องว่างทักษะ (CSV) เรียบร้อยแล้ว");
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-wrap items-center gap-2.5">
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="ค้นหาแผนก หรือทักษะที่มี Gap สูงสุด..."
            className="w-full sm:w-72"
          />
          <Select
            value={riskFilter}
            onChange={(v) => setRiskFilter(v as "all" | "critical" | "normal")}
            options={[
              { value: "all", label: "ระดับ Gap: ทั้งหมด" },
              { value: "critical", label: "มี Gap เร่งด่วนสูง (≥ 8)" },
              { value: "normal", label: "ระดับปกติ (< 8)" },
            ]}
            className="w-full sm:w-52"
          />
        </div>
        <Tooltip content="ดาวน์โหลดรายงานสรุป Skill Gap เป็นไฟล์ CSV">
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
          title="ไม่พบข้อมูลรายงานช่องว่างทักษะ"
          description="ลองปรับคำค้นหาใหม่"
        />
      ) : (
        <TableContainer>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[24%]">รหัส / แผนก</TableHead>
                <TableHead className="w-[24%]">ทักษะที่พบ Gap สูงสุด</TableHead>
                <TableHead className="w-[12%] text-center">Gap ทั้งหมด</TableHead>
                <TableHead className="w-[12%] text-center">Gap เร่งด่วน</TableHead>
                <TableHead className="w-[24%]">อัตราการปิดช่องว่างทักษะ</TableHead>
                <TableHead className="w-[8%] whitespace-nowrap text-center">เจาะลึก</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((row) => {
                const closePct = Math.round((row.closedGaps / row.totalGaps) * 100);
                return (
                  <TableRow key={row.id}>
                    <TableCell>
                      <span className="inline-block rounded-md bg-[#F3F0FF] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#7C6CF6]">
                        {row.deptCode}
                      </span>
                      <div className="mt-1 font-semibold text-[#1E293B]">{row.department}</div>
                      <div className="text-xs text-[#64748B]">ประเมินแล้ว {row.assessedEmployees} คน</div>
                    </TableCell>
                    <TableCell className="font-medium text-[#1E293B]">
                      {row.topGapSkill}
                    </TableCell>
                    <TableCell className="text-center font-semibold text-[#334155]">
                      {row.totalGaps} รายการ
                    </TableCell>
                    <TableCell className="text-center">
                      <Tooltip content="ช่องว่างทักษะระดับวิกฤตที่กระทบงานหลักโดยตรง ควรเร่งปิด Gap ก่อน">
                        <Badge variant={row.criticalGaps >= 8 ? "danger" : "warning"}>
                          {row.criticalGaps} รายการ
                        </Badge>
                      </Tooltip>
                    </TableCell>
                    <TableCell>
                      <Tooltip
                        className="block w-full"
                        content={`ปิดช่องว่างทักษะแล้ว ${row.closedGaps} จาก ${row.totalGaps} รายการ (${closePct}%)`}
                      >
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-[#64748B]">
                              ปิดแล้ว {row.closedGaps}/{row.totalGaps}
                            </span>
                            <span className="font-semibold text-[#1E293B]">{closePct}%</span>
                          </div>
                          <div className="h-2 w-full overflow-hidden rounded-full bg-[#EEF2F6]">
                            <div
                              className={`h-full rounded-full ${
                                closePct >= 70 ? "bg-emerald-500" : "bg-[#2563EB]"
                              }`}
                              style={{ width: `${closePct}%` }}
                            />
                          </div>
                        </div>
                      </Tooltip>
                    </TableCell>
                    <TableCell className="text-center">
                      <Tooltip content="ดูรายละเอียดช่องว่างทักษะรายแผนก">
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
                <TableCell colSpan={2} className="text-xs font-bold text-[#1E293B]">
                  รวมทั้งหมด ({filtered.length} แผนก)
                </TableCell>
                <TableCell className="text-center text-xs font-bold text-[#1E293B]">
                  {totals.totalGaps} รายการ
                </TableCell>
                <TableCell className="text-center text-xs font-bold text-[#DC2626]">
                  {totals.criticalGaps} รายการ
                </TableCell>
                <TableCell className="text-xs font-bold text-emerald-700">
                  ปิดแล้ว {totals.closedGaps}/{totals.totalGaps} ({totals.closePct}%)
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
        title={`เจาะลึก Skill Gap — ${viewing?.department ?? ""}`}
        description={viewing ? `${viewing.deptCode} • ประเมินแล้ว ${viewing.assessedEmployees} คน` : undefined}
        footer={
          <Button variant="outline" onClick={() => setViewing(null)}>
            ปิดหน้าต่าง
          </Button>
        }
      >
        {viewing && (
          <div className="space-y-3">
            <div className="rounded-xl border border-[#DBEAFE] bg-[#EFF6FF]/60 p-3.5 text-xs">
              <p className="font-bold text-[#2563EB]">ทักษะที่พบช่องว่างสูงสุด (Top Skill Gap)</p>
              <p className="mt-1 text-sm font-semibold text-[#1E293B]">{viewing.topGapSkill}</p>
            </div>
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="rounded-xl border border-[#EEF2F6] bg-[#F8FAFC] p-3">
                <p className="text-[11px] text-[#64748B]">Gap ทั้งหมด</p>
                <p className="mt-1 text-lg font-bold text-[#1E293B]">{viewing.totalGaps}</p>
              </div>
              <div className="rounded-xl border border-[#EEF2F6] bg-[#FEF2F2] p-3">
                <p className="text-[11px] text-[#DC2626]">Gap เร่งด่วน</p>
                <p className="mt-1 text-lg font-bold text-[#DC2626]">{viewing.criticalGaps}</p>
              </div>
              <div className="rounded-xl border border-[#EEF2F6] bg-[#ECFAF5] p-3">
                <p className="text-[11px] text-[#1CA388]">ปิด Gap แล้ว</p>
                <p className="mt-1 text-lg font-bold text-[#1CA388]">{viewing.closedGaps}</p>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
