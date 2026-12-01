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
import type { TalentSuccessionReportRow } from "@/data/mock/hrdReportsPart2";

interface TalentSuccessionReportPanelProps {
  rows: TalentSuccessionReportRow[];
  onNotify: (message: string) => void;
}

export function TalentSuccessionReportPanel({
  rows,
  onNotify,
}: TalentSuccessionReportPanelProps) {
  const [search, setSearch] = useState("");
  const [covFilter, setCovFilter] = useState<"all" | "strong" | "need-support">("all");
  const [viewing, setViewing] = useState<TalentSuccessionReportRow | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((r) => {
      const covPct = Math.round((r.coveredPositions / r.keyPositions) * 100);
      if (covFilter === "strong" && covPct < 80) return false;
      if (covFilter === "need-support" && covPct >= 80) return false;
      if (!q) return true;
      return (
        r.deptCode.toLowerCase().includes(q) ||
        r.department.toLowerCase().includes(q)
      );
    });
  }, [rows, search, covFilter]);

  const totals = useMemo(() => {
    const talentCount = filtered.reduce((s, r) => s + r.talentCount, 0);
    const hipoCount = filtered.reduce((s, r) => s + r.hipoCount, 0);
    const keyPositions = filtered.reduce((s, r) => s + r.keyPositions, 0);
    const coveredPositions = filtered.reduce((s, r) => s + r.coveredPositions, 0);
    const readyNowSuccessors = filtered.reduce((s, r) => s + r.readyNowSuccessors, 0);
    const highFlightRisk = filtered.reduce((s, r) => s + r.highFlightRisk, 0);
    const covPct = keyPositions > 0 ? Math.round((coveredPositions / keyPositions) * 100) : 0;
    return { talentCount, hipoCount, keyPositions, coveredPositions, readyNowSuccessors, highFlightRisk, covPct };
  }, [filtered]);

  const handleExport = () => {
    downloadCsv(
      "hrd-talent-succession-report-2569.csv",
      ["รหัสแผนก", "แผนก", "Talent Pool", "กลุ่ม HiPo", "ตำแหน่งสำคัญ", "มีผู้สืบทอดครบ", "พร้อมรับตำแหน่งทันที", "เสี่ยงลาออกสูง"],
      filtered.map((r) => [
        r.deptCode,
        r.department,
        r.talentCount,
        r.hipoCount,
        r.keyPositions,
        r.coveredPositions,
        r.readyNowSuccessors,
        r.highFlightRisk,
      ])
    );
    onNotify("ส่งออกรายงาน Talent & Succession (CSV) เรียบร้อยแล้ว");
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
            value={covFilter}
            onChange={(v) => setCovFilter(v as "all" | "strong" | "need-support")}
            options={[
              { value: "all", label: "ภาพรวมความพร้อม: ทั้งหมด" },
              { value: "strong", label: "แข็งแกร่ง (≥ 80%)" },
              { value: "need-support", label: "ต้องเสริมผู้สืบทอด (< 80%)" },
            ]}
            className="w-full sm:w-56"
          />
        </div>
        <Tooltip content="ดาวน์โหลดรายงาน Talent & Succession Coverage เป็นไฟล์ CSV">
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
          title="ไม่พบข้อมูลรายงาน Talent & Succession"
          description="ลองปรับคำค้นหาใหม่"
        />
      ) : (
        <TableContainer>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[24%]">รหัส / แผนก</TableHead>
                <TableHead className="w-[14%] text-center">
                  <Tooltip
                    title="Talent Pool / HiPo"
                    content="จำนวนบุคลากรใน Talent Pool ทั้งหมดของแผนก และกลุ่ม HiPo (High Potential — ศักยภาพและผลงานสูงสุด)"
                  >
                    <span className="cursor-help border-b border-dashed border-[#CBD5E1]">
                      Talent / HiPo
                    </span>
                  </Tooltip>
                </TableHead>
                <TableHead className="w-[22%]">ความครอบคลุมตำแหน่งสำคัญ</TableHead>
                <TableHead className="w-[14%] text-center">พร้อมทันที</TableHead>
                <TableHead className="w-[14%] text-center">เสี่ยงลาออกสูง</TableHead>
                <TableHead className="w-[12%] text-center">สถานะภาพรวม</TableHead>
                <TableHead className="w-[8%] whitespace-nowrap text-center">เจาะลึก</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((row) => {
                const covPct = Math.round((row.coveredPositions / row.keyPositions) * 100);
                return (
                  <TableRow key={row.id}>
                    <TableCell>
                      <span className="inline-block rounded-md bg-[#F3F0FF] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#7C6CF6]">
                        {row.deptCode}
                      </span>
                      <div className="mt-1 font-semibold text-[#1E293B]">{row.department}</div>
                    </TableCell>
                    <TableCell className="text-center">
                      <Tooltip
                        title={`Talent Pool ${row.talentCount} คน`}
                        content={`ในจำนวนนี้เป็นกลุ่ม HiPo (High Potential ระดับสูงสุด) จำนวน ${row.hipoCount} คน (${Math.round((row.hipoCount / row.talentCount) * 100)}%)`}
                      >
                        <div className="inline-block cursor-help">
                          <div className="font-semibold text-[#1E293B]">{row.talentCount} คน</div>
                          <div className="text-xs text-[#2563EB]">HiPo {row.hipoCount} คน</div>
                        </div>
                      </Tooltip>
                    </TableCell>
                    <TableCell>
                      <Tooltip
                        className="block w-full"
                        content={`มีผู้สืบทอดครบ ${row.coveredPositions} จาก ${row.keyPositions} ตำแหน่งสำคัญ (${covPct}%)`}
                      >
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-[#64748B]">
                              {row.coveredPositions}/{row.keyPositions} ตำแหน่ง
                            </span>
                            <span className="font-semibold text-[#1E293B]">{covPct}%</span>
                          </div>
                          <div className="h-2 w-full overflow-hidden rounded-full bg-[#EEF2F6]">
                            <div
                              className={`h-full rounded-full ${
                                covPct === 100
                                  ? "bg-emerald-500"
                                  : covPct >= 75
                                    ? "bg-[#2563EB]"
                                    : "bg-amber-500"
                              }`}
                              style={{ width: `${covPct}%` }}
                            />
                          </div>
                        </div>
                      </Tooltip>
                    </TableCell>
                    <TableCell className="text-center">
                      <Tooltip content="จำนวนผู้สืบทอดที่มีความพร้อมระดับ Ready Now (รับตำแหน่งได้ทันที)">
                        <Badge variant="success">{row.readyNowSuccessors} คน</Badge>
                      </Tooltip>
                    </TableCell>
                    <TableCell className="text-center">
                      <Tooltip
                        content={
                          row.highFlightRisk >= 2
                            ? "มีกลุ่ม Talent เสี่ยงลาออกสูงหลายราย ควรเร่งวางแผน Retention"
                            : "ระดับความเสี่ยงการลาออกอยู่ในเกณฑ์ที่ควบคุมได้"
                        }
                      >
                        <Badge variant={row.highFlightRisk >= 2 ? "danger" : "neutral"}>
                          {row.highFlightRisk} คน
                        </Badge>
                      </Tooltip>
                    </TableCell>
                    <TableCell className="text-center">
                      <Tooltip
                        content={
                          covPct >= 80
                            ? "ความครอบคลุมผู้สืบทอดตำแหน่งสำคัญ ≥ 80% อยู่ในเกณฑ์แข็งแกร่ง"
                            : "ความครอบคลุมผู้สืบทอดต่ำกว่า 80% ควรพัฒนาหรือสรรหาผู้สืบทอดเพิ่ม"
                        }
                      >
                        <Badge variant={covPct >= 80 ? "success" : "warning"} dot>
                          {covPct >= 80 ? "แข็งแกร่ง" : "ต้องเสริม"}
                        </Badge>
                      </Tooltip>
                    </TableCell>
                    <TableCell className="text-center">
                      <Tooltip content="ดูรายละเอียด Talent & Succession รายแผนก">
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
                <TableCell className="text-center text-xs font-bold text-[#1E293B]">
                  {totals.talentCount} / HiPo {totals.hipoCount}
                </TableCell>
                <TableCell className="text-xs font-bold text-[#2563EB]">
                  {totals.coveredPositions}/{totals.keyPositions} ({totals.covPct}%)
                </TableCell>
                <TableCell className="text-center text-xs font-bold text-emerald-700">
                  {totals.readyNowSuccessors} คน
                </TableCell>
                <TableCell className="text-center text-xs font-bold text-[#DC2626]">
                  {totals.highFlightRisk} คน
                </TableCell>
                <TableCell colSpan={2} />
              </TableRow>
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <Modal
        open={Boolean(viewing)}
        onClose={() => setViewing(null)}
        title={`เจาะลึก Talent & Succession — ${viewing?.department ?? ""}`}
        description={viewing ? `รหัสแผนก ${viewing.deptCode}` : undefined}
        footer={
          <Button variant="outline" onClick={() => setViewing(null)}>
            ปิดหน้าต่าง
          </Button>
        }
      >
        {viewing && (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-[#EEF2F6] bg-[#EFF6FF] p-3 text-center">
              <p className="text-[11px] text-[#2563EB]">Talent / HiPo</p>
              <p className="mt-1 text-lg font-bold text-[#2563EB]">{viewing.talentCount} / {viewing.hipoCount}</p>
            </div>
            <div className="rounded-xl border border-[#EEF2F6] bg-[#F8FAFC] p-3 text-center">
              <p className="text-[11px] text-[#64748B]">ตำแหน่งสำคัญมีทายาท</p>
              <p className="mt-1 text-lg font-bold text-[#1E293B]">{viewing.coveredPositions}/{viewing.keyPositions}</p>
            </div>
            <div className="rounded-xl border border-[#EEF2F6] bg-[#ECFAF5] p-3 text-center">
              <p className="text-[11px] text-[#1CA388]">พร้อมทันที</p>
              <p className="mt-1 text-lg font-bold text-[#1CA388]">{viewing.readyNowSuccessors} คน</p>
            </div>
            <div className="rounded-xl border border-[#EEF2F6] bg-[#FEF2F2] p-3 text-center">
              <p className="text-[11px] text-[#DC2626]">เสี่ยงลาออกสูง</p>
              <p className="mt-1 text-lg font-bold text-[#DC2626]">{viewing.highFlightRisk} คน</p>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
