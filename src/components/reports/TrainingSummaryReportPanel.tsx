"use client";

import { useMemo, useState } from "react";
import { Download, Eye, FolderOpen, Star } from "lucide-react";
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
  type TrainingSummaryReportRow,
} from "@/data/mock/hrdReportsPart1";

interface TrainingSummaryReportPanelProps {
  rows: TrainingSummaryReportRow[];
  onNotify: (message: string) => void;
}

export function TrainingSummaryReportPanel({
  rows,
  onNotify,
}: TrainingSummaryReportPanelProps) {
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState("all");
  const [viewing, setViewing] = useState<TrainingSummaryReportRow | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((r) => {
      if (catFilter !== "all" && r.category !== catFilter) return false;
      if (!q) return true;
      return (
        r.courseCode.toLowerCase().includes(q) ||
        r.courseName.toLowerCase().includes(q) ||
        r.category.toLowerCase().includes(q)
      );
    });
  }, [rows, search, catFilter]);

  const totals = useMemo(() => {
    const sessionsCount = filtered.reduce((s, r) => s + r.sessionsCount, 0);
    const enrolled = filtered.reduce((s, r) => s + r.enrolled, 0);
    const completed = filtered.reduce((s, r) => s + r.completed, 0);
    const avgPass = filtered.length ? Math.round(filtered.reduce((s, r) => s + r.passRate, 0) / filtered.length) : 0;
    const avgSat = filtered.length ? filtered.reduce((s, r) => s + r.avgSatisfaction, 0) / filtered.length : 0;
    return { sessionsCount, enrolled, completed, avgPass, avgSat };
  }, [filtered]);

  const handleExport = () => {
    downloadCsv(
      "hrd-training-summary-2569.csv",
      ["รหัสหลักสูตร", "ชื่อหลักสูตร", "หมวดหมู่", "จำนวนรุ่น", "ลงทะเบียน", "เรียนจบ", "อัตราผ่าน (%)", "ความพึงพอใจ"],
      filtered.map((r) => [
        r.courseCode,
        r.courseName,
        r.category,
        r.sessionsCount,
        r.enrolled,
        r.completed,
        r.passRate,
        r.avgSatisfaction.toFixed(1),
      ])
    );
    onNotify("ส่งออกรายงานสรุปการฝึกอบรม (CSV) เรียบร้อยแล้ว");
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-wrap items-center gap-2.5">
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="ค้นหารหัสหลักสูตร หรือชื่อหลักสูตร..."
            className="w-full sm:w-80"
          />
          <Select
            aria-label="กรองตามหมวดหลักสูตร"
            value={catFilter}
            onChange={setCatFilter}
            options={[
              { value: "all", label: "หมวดหมู่: ทั้งหมด" },
              { value: "Leadership", label: "Leadership" },
              { value: "Digital & AI", label: "Digital & AI" },
              { value: "Technical", label: "Technical" },
              { value: "Soft Skills", label: "Soft Skills" },
            ]}
            className="w-full sm:w-44"
          />
        </div>
        <Tooltip content="ดาวน์โหลดรายงานสรุปการฝึกอบรมเป็นไฟล์ CSV">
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
          title="ไม่พบข้อมูลรายงานการฝึกอบรม"
          description="ลองปรับคำค้นหาหรือเปลี่ยนหมวดหมู่หลักสูตร"
        />
      ) : (
        <TableContainer>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[32%]">รหัส / ชื่อหลักสูตร</TableHead>
                <TableHead className="w-[14%] text-center">หมวดหมู่</TableHead>
                <TableHead className="w-[10%] text-center">จำนวนรุ่น</TableHead>
                <TableHead className="w-[18%]">ผู้เรียนจบ / ลงทะเบียน</TableHead>
                <TableHead className="w-[12%] text-center">อัตราผ่าน</TableHead>
                <TableHead className="w-[12%] text-center">ความพึงพอใจ</TableHead>
                <TableHead className="w-[8%] whitespace-nowrap text-center">เจาะลึก</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((row) => {
                const completionPct = Math.round((row.completed / row.enrolled) * 100);
                return (
                  <TableRow key={row.id}>
                    <TableCell>
                      <span className="inline-block rounded-md bg-[#F3F0FF] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#7C6CF6]">
                        {row.courseCode}
                      </span>
                      <div className="mt-1 font-semibold text-[#1E293B]">{row.courseName}</div>
                    </TableCell>
                    <TableCell className="text-center">
                      <Badge variant="primary">{row.category}</Badge>
                    </TableCell>
                    <TableCell className="text-center font-semibold text-[#334155]">
                      {row.sessionsCount} รุ่น
                    </TableCell>
                    <TableCell>
                      <Tooltip
                        className="block w-full"
                        content={`เรียนจบ ${row.completed} จากผู้ลงทะเบียน ${row.enrolled} คน (${completionPct}%)`}
                      >
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-[#64748B]">
                              {row.completed}/{row.enrolled} คน
                            </span>
                            <span className="font-semibold text-[#1E293B]">{completionPct}%</span>
                          </div>
                          <div className="h-2 w-full overflow-hidden rounded-full bg-[#EEF2F6]">
                            <div
                              className="h-full rounded-full bg-[#2563EB]"
                              style={{ width: `${completionPct}%` }}
                            />
                          </div>
                        </div>
                      </Tooltip>
                    </TableCell>
                    <TableCell className="text-center">
                      <Tooltip
                        content={
                          row.passRate >= 90
                            ? "อัตราผ่านเกณฑ์ดีเยี่ยม (≥ 90%)"
                            : "อัตราผ่านเกณฑ์ต่ำกว่า 90% ควรทบทวนเนื้อหาหรือแบบทดสอบ"
                        }
                      >
                        <Badge variant={row.passRate >= 90 ? "success" : "warning"}>
                          {row.passRate}%
                        </Badge>
                      </Tooltip>
                    </TableCell>
                    <TableCell className="text-center">
                      <Tooltip content={`คะแนนความพึงพอใจเฉลี่ย ${row.avgSatisfaction.toFixed(1)} จากเต็ม 5.0`}>
                        <span className="inline-flex cursor-help items-center gap-1 rounded-lg bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-700">
                          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                          {row.avgSatisfaction.toFixed(1)}
                          <span className="font-normal text-amber-600/70">/5.0</span>
                        </span>
                      </Tooltip>
                    </TableCell>
                    <TableCell className="text-center">
                      <Tooltip content="ดูรายละเอียดผลการจัดอบรมหลักสูตร">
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
                  รวมทั้งหมด ({filtered.length} หลักสูตร)
                </TableCell>
                <TableCell className="text-center text-xs font-bold text-[#1E293B]">
                  {totals.sessionsCount} รุ่น
                </TableCell>
                <TableCell className="text-xs font-bold text-[#2563EB]">
                  {totals.completed}/{totals.enrolled} คน ({totals.enrolled ? Math.round((totals.completed / totals.enrolled) * 100) : 0}%)
                </TableCell>
                <TableCell className="text-center text-xs font-bold text-emerald-700">
                  เฉลี่ย {totals.avgPass}%
                </TableCell>
                <TableCell className="text-center text-xs font-bold text-amber-700">
                  {totals.avgSat.toFixed(1)} / 5.0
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
        title={`รายละเอียดหลักสูตร — ${viewing?.courseName ?? ""}`}
        description={viewing ? `${viewing.courseCode} • หมวด ${viewing.category}` : undefined}
        footer={
          <Button variant="outline" onClick={() => setViewing(null)}>
            ปิดหน้าต่าง
          </Button>
        }
      >
        {viewing && (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-[#EEF2F6] bg-[#F8FAFC] p-3 text-center">
              <p className="text-[11px] text-[#64748B]">จำนวนรุ่น</p>
              <p className="mt-1 text-lg font-bold text-[#1E293B]">{viewing.sessionsCount} รุ่น</p>
            </div>
            <div className="rounded-xl border border-[#EEF2F6] bg-[#EFF6FF] p-3 text-center">
              <p className="text-[11px] text-[#2563EB]">เรียนจบ / ลงทะเบียน</p>
              <p className="mt-1 text-lg font-bold text-[#2563EB]">{viewing.completed}/{viewing.enrolled}</p>
            </div>
            <div className="rounded-xl border border-[#EEF2F6] bg-[#ECFAF5] p-3 text-center">
              <p className="text-[11px] text-[#1CA388]">อัตราผ่าน</p>
              <p className="mt-1 text-lg font-bold text-[#1CA388]">{viewing.passRate}%</p>
            </div>
            <div className="rounded-xl border border-[#EEF2F6] bg-[#FEF9EC] p-3 text-center">
              <p className="text-[11px] text-[#C68A12]">ความพึงพอใจ</p>
              <p className="mt-1 text-lg font-bold text-[#C68A12]">{viewing.avgSatisfaction.toFixed(1)}/5.0</p>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
