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
  type PerformanceReportRow,
} from "@/data/mock/hrdReportsPart1";
import { HRM_EMPLOYEES_REF } from "@/data/mock/hrmReference";

interface PerformanceReportPanelProps {
  rows: PerformanceReportRow[];
  onNotify: (message: string) => void;
}

type PerfFilter = "all" | "incomplete" | "has-pip" | "complete";

export function PerformanceReportPanel({ rows, onNotify }: PerformanceReportPanelProps) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<PerfFilter>("all");
  const [viewing, setViewing] = useState<PerformanceReportRow | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((r) => {
      const matchFilter =
        filter === "all" ||
        (filter === "incomplete" && r.evaluatedCount < r.headcount) ||
        (filter === "has-pip" && r.pipCount > 0) ||
        (filter === "complete" && r.evaluatedCount >= r.headcount);
      const matchQuery =
        !q ||
        r.deptCode.toLowerCase().includes(q) ||
        r.department.toLowerCase().includes(q);
      return matchFilter && matchQuery;
    });
  }, [rows, search, filter]);

  const totals = useMemo(() => {
    const headcount = filtered.reduce((s, r) => s + r.headcount, 0);
    const evaluatedCount = filtered.reduce((s, r) => s + r.evaluatedCount, 0);
    const weightedScore = filtered.reduce((s, r) => s + r.avgScore * r.evaluatedCount, 0);
    const avgScore = evaluatedCount > 0 ? weightedScore / evaluatedCount : 0;
    const gradeA = filtered.reduce((s, r) => s + r.gradeA, 0);
    const gradeB = filtered.reduce((s, r) => s + r.gradeB, 0);
    const gradeC = filtered.reduce((s, r) => s + r.gradeC, 0);
    const pipCount = filtered.reduce((s, r) => s + r.pipCount, 0);
    const rate = headcount > 0 ? Math.round((evaluatedCount / headcount) * 100) : 0;
    return { headcount, evaluatedCount, avgScore, gradeA, gradeB, gradeC, pipCount, rate };
  }, [filtered]);

  const handleExport = () => {
    downloadCsv(
      "hrd-performance-report-2569.csv",
      ["รหัสแผนก", "แผนก", "พนักงานทั้งหมด", "ประเมินแล้ว", "คะแนนเฉลี่ย", "เกรด A", "เกรด B", "เกรด C", "เข้าแผน PIP"],
      filtered.map((r) => [
        r.deptCode,
        r.department,
        r.headcount,
        r.evaluatedCount,
        r.avgScore.toFixed(2),
        r.gradeA,
        r.gradeB,
        r.gradeC,
        r.pipCount,
      ])
    );
    onNotify("ส่งออกรายงานผลประเมินผลงาน (CSV) เรียบร้อยแล้ว");
  };

  const deptEmployees = useMemo(() => {
    if (!viewing) return [];
    const matched = HRM_EMPLOYEES_REF.filter((e) => e.department === viewing.department);
    return matched.length > 0 ? matched : HRM_EMPLOYEES_REF.slice(0, 3);
  }, [viewing]);

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2.5">
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="ค้นหาชื่อแผนก หรือรหัสแผนก..."
            className="w-full sm:w-72"
          />
          <Select
            value={filter}
            onChange={(v) => setFilter(v as PerfFilter)}
            options={[
              { value: "all", label: "สถานะ: ทั้งหมด" },
              { value: "incomplete", label: "ประเมินยังไม่ครบ 100%" },
              { value: "has-pip", label: "มีพนักงานเข้าแผน PIP" },
              { value: "complete", label: "ประเมินครบแล้ว 100%" },
            ]}
            className="w-full sm:w-52"
          />
        </div>
        <Tooltip content="ดาวน์โหลดตารางสรุปผลประเมินเป็นไฟล์ CSV (เปิดด้วย Excel ภาษาไทยได้ทันที)">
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
          title="ไม่พบข้อมูลรายงานผลประเมิน"
          description="ลองปรับคำค้นหาใหม่"
        />
      ) : (
        <TableContainer>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[26%]">รหัส / แผนก</TableHead>
                <TableHead className="w-[18%]">ความครบถ้วนการประเมิน</TableHead>
                <TableHead className="w-[12%] text-center">คะแนนเฉลี่ย (เต็ม 5.0)</TableHead>
                <TableHead className="w-[11%] text-center">เกรด A</TableHead>
                <TableHead className="w-[11%] text-center">เกรด B</TableHead>
                <TableHead className="w-[11%] text-center">เกรด C</TableHead>
                <TableHead className="w-[10%] text-center">เข้า PIP</TableHead>
                <TableHead className="w-[8%] whitespace-nowrap text-center">เจาะลึก</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((row) => {
                const rate = Math.round((row.evaluatedCount / row.headcount) * 100);
                return (
                  <TableRow key={row.id}>
                    <TableCell>
                      <span className="inline-block rounded-md bg-[#F3F0FF] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#7C6CF6]">
                        {row.deptCode}
                      </span>
                      <div className="mt-1 font-semibold text-[#1E293B]">{row.department}</div>
                      <div className="text-xs text-[#64748B]">{row.cycle}</div>
                    </TableCell>
                    <TableCell>
                      <Tooltip
                        className="block w-full"
                        content={`ประเมินแล้ว ${row.evaluatedCount} จาก ${row.headcount} คน (${rate}%)`}
                      >
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-[#64748B]">
                              {row.evaluatedCount}/{row.headcount} คน
                            </span>
                            <span className="font-semibold text-[#1E293B]">{rate}%</span>
                          </div>
                          <div className="h-2 w-full overflow-hidden rounded-full bg-[#EEF2F6]">
                            <div
                              className={`h-full rounded-full ${
                                rate === 100 ? "bg-emerald-500" : "bg-[#2563EB]"
                              }`}
                              style={{ width: `${rate}%` }}
                            />
                          </div>
                        </div>
                      </Tooltip>
                    </TableCell>
                    <TableCell className="text-center">
                      <span className="text-sm font-bold text-[#2563EB]">
                        {row.avgScore.toFixed(2)}
                      </span>
                      <span className="text-xs font-normal text-[#94A3B8]"> / 5.0</span>
                    </TableCell>
                    <TableCell className="text-center">
                      <Tooltip content={`พนักงานเกรด A (ผลงานยอดเยี่ยม) คิดเป็น ${Math.round((row.gradeA / row.evaluatedCount) * 100)}% ของผู้ประเมิน`}>
                        <Badge variant="success">{row.gradeA} คน</Badge>
                      </Tooltip>
                    </TableCell>
                    <TableCell className="text-center">
                      <Tooltip content={`พนักงานเกรด B (ผลงานดีตามมาตรฐาน) คิดเป็น ${Math.round((row.gradeB / row.evaluatedCount) * 100)}% ของผู้ประเมิน`}>
                        <Badge variant="primary">{row.gradeB} คน</Badge>
                      </Tooltip>
                    </TableCell>
                    <TableCell className="text-center">
                      <Tooltip content={`พนักงานเกรด C (ต้องพัฒนาเพิ่มเติม) คิดเป็น ${Math.round((row.gradeC / row.evaluatedCount) * 100)}% ของผู้ประเมิน`}>
                        <Badge variant="neutral">{row.gradeC} คน</Badge>
                      </Tooltip>
                    </TableCell>
                    <TableCell className="text-center">
                      <Tooltip
                        content={
                          row.pipCount > 0
                            ? `มีพนักงานเข้าแผนปรับปรุงผลงาน (PIP) จำนวน ${row.pipCount} คน`
                            : "ไม่มีพนักงานที่ต้องเข้าแผน PIP ในรอบนี้"
                        }
                      >
                        <Badge variant={row.pipCount > 0 ? "danger" : "neutral"}>
                          {row.pipCount} คน
                        </Badge>
                      </Tooltip>
                    </TableCell>
                    <TableCell className="text-center">
                      <Tooltip content="ดูรายละเอียดผลประเมินรายแผนก">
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
                <TableCell>
                  <span className="text-xs font-bold text-[#1E293B]">
                    รวมทั้งหมด ({filtered.length} แผนก)
                  </span>
                </TableCell>
                <TableCell>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#475569]">
                      {totals.evaluatedCount}/{totals.headcount} คน
                    </span>
                    <span className="font-bold text-[#2563EB]">{totals.rate}%</span>
                  </div>
                </TableCell>
                <TableCell className="text-center font-bold text-[#2563EB]">
                  {totals.avgScore.toFixed(2)}
                </TableCell>
                <TableCell className="text-center text-xs font-bold text-emerald-700">
                  {totals.gradeA} คน
                </TableCell>
                <TableCell className="text-center text-xs font-bold text-[#2563EB]">
                  {totals.gradeB} คน
                </TableCell>
                <TableCell className="text-center text-xs font-bold text-[#475569]">
                  {totals.gradeC} คน
                </TableCell>
                <TableCell className="text-center text-xs font-bold text-[#DC2626]">
                  {totals.pipCount} คน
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
        title={`เจาะลึกผลประเมิน — ${viewing?.department ?? ""}`}
        description={viewing ? `${viewing.deptCode} • ${viewing.cycle}` : undefined}
        footer={
          <Button variant="outline" onClick={() => setViewing(null)}>
            ปิดหน้าต่าง
          </Button>
        }
      >
        {viewing && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-xl border border-[#EEF2F6] bg-[#F8FAFC] p-3 text-center">
                <p className="text-[11px] text-[#64748B]">คะแนนเฉลี่ย</p>
                <p className="mt-1 text-lg font-bold text-[#2563EB]">{viewing.avgScore.toFixed(2)}</p>
              </div>
              <div className="rounded-xl border border-[#EEF2F6] bg-[#ECFAF5] p-3 text-center">
                <p className="text-[11px] text-[#1CA388]">เกรด A</p>
                <p className="mt-1 text-lg font-bold text-[#1CA388]">{viewing.gradeA} คน</p>
              </div>
              <div className="rounded-xl border border-[#EEF2F6] bg-[#EFF6FF] p-3 text-center">
                <p className="text-[11px] text-[#2563EB]">เกรด B / C</p>
                <p className="mt-1 text-lg font-bold text-[#2563EB]">{viewing.gradeB + viewing.gradeC} คน</p>
              </div>
              <div className="rounded-xl border border-[#EEF2F6] bg-[#FEF2F2] p-3 text-center">
                <p className="text-[11px] text-[#DC2626]">เข้าแผน PIP</p>
                <p className="mt-1 text-lg font-bold text-[#DC2626]">{viewing.pipCount} คน</p>
              </div>
            </div>
            <div>
              <p className="mb-2 text-xs font-semibold text-[#1E293B]">
                รายชื่อพนักงานในสังกัด ({deptEmployees.length} ตัวอย่างจากฐานข้อมูล HRM)
              </p>
              <div className="space-y-2">
                {deptEmployees.map((emp) => (
                  <div
                    key={emp.employeeCode}
                    className="flex items-center justify-between rounded-xl border border-[#EEF2F6] px-3.5 py-2.5 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-[#1E293B]">{emp.name}</p>
                      <p className="text-[11px] text-[#64748B]">
                        {emp.employeeCode} • {emp.position}
                      </p>
                    </div>
                    <Badge variant="neutral">หัวหน้า: {emp.managerName || "ผู้บริหาร"}</Badge>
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
