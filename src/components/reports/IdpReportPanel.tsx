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
import type { IdpReportRow } from "@/data/mock/hrdReportsPart2";

interface IdpReportPanelProps {
  rows: IdpReportRow[];
  onNotify: (message: string) => void;
}

export function IdpReportPanel({ rows, onNotify }: IdpReportPanelProps) {
  const [search, setSearch] = useState("");
  const [targetFilter, setTargetFilter] = useState<"all" | "on-track" | "watch">("all");
  const [viewing, setViewing] = useState<IdpReportRow | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((r) => {
      if (targetFilter === "on-track" && r.achievedRate < 85) return false;
      if (targetFilter === "watch" && r.achievedRate >= 85) return false;
      if (!q) return true;
      return (
        r.deptCode.toLowerCase().includes(q) ||
        r.department.toLowerCase().includes(q)
      );
    });
  }, [rows, search, targetFilter]);

  const totals = useMemo(() => {
    const totalPlans = filtered.reduce((s, r) => s + r.totalPlans, 0);
    const inProgressPlans = filtered.reduce((s, r) => s + r.inProgressPlans, 0);
    const completedPlans = filtered.reduce((s, r) => s + r.completedPlans, 0);
    const avgProgress = filtered.length ? Math.round(filtered.reduce((s, r) => s + r.avgProgress, 0) / filtered.length) : 0;
    const achievedRate = filtered.length ? Math.round(filtered.reduce((s, r) => s + r.achievedRate, 0) / filtered.length) : 0;
    return { totalPlans, inProgressPlans, completedPlans, avgProgress, achievedRate };
  }, [filtered]);

  const handleExport = () => {
    downloadCsv(
      "hrd-idp-report-2569.csv",
      ["รหัสแผนก", "แผนก", "แผน IDP ทั้งหมด", "กำลังดำเนินการ", "สำเร็จแล้ว", "ความคืบหน้าเฉลี่ย (%)", "อัตราบรรลุเป้าหมาย (%)"],
      filtered.map((r) => [
        r.deptCode,
        r.department,
        r.totalPlans,
        r.inProgressPlans,
        r.completedPlans,
        r.avgProgress,
        r.achievedRate,
      ])
    );
    onNotify("ส่งออกรายงานความคืบหน้า IDP (CSV) เรียบร้อยแล้ว");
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
            value={targetFilter}
            onChange={(v) => setTargetFilter(v as "all" | "on-track" | "watch")}
            options={[
              { value: "all", label: "เกณฑ์เป้าหมาย: ทั้งหมด" },
              { value: "on-track", label: "บรรลุเกณฑ์ (≥ 85%)" },
              { value: "watch", label: "ต่ำกว่าเกณฑ์ (< 85%)" },
            ]}
            className="w-full sm:w-48"
          />
        </div>
        <Tooltip content="ดาวน์โหลดรายงานความคืบหน้า IDP เป็นไฟล์ CSV">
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
          title="ไม่พบข้อมูลรายงาน IDP"
          description="ลองปรับคำค้นหาใหม่"
        />
      ) : (
        <TableContainer>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[26%]">รหัส / แผนก</TableHead>
                <TableHead className="w-[12%] text-center">แผนทั้งหมด</TableHead>
                <TableHead className="w-[14%] text-center">กำลังพัฒนา</TableHead>
                <TableHead className="w-[14%] text-center">สำเร็จแล้ว</TableHead>
                <TableHead className="w-[18%]">ความคืบหน้าเฉลี่ย</TableHead>
                <TableHead className="w-[12%] text-center">บรรลุเป้าหมาย</TableHead>
                <TableHead className="w-[8%] whitespace-nowrap text-center">เจาะลึก</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((row) => (
                <TableRow key={row.id}>
                  <TableCell>
                    <span className="inline-block rounded-md bg-[#F3F0FF] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#7C6CF6]">
                      {row.deptCode}
                    </span>
                    <div className="mt-1 font-semibold text-[#1E293B]">{row.department}</div>
                  </TableCell>
                  <TableCell className="text-center font-semibold text-[#1E293B]">
                    {row.totalPlans} แผน
                  </TableCell>
                  <TableCell className="text-center">
                    <Badge variant="primary">{row.inProgressPlans} แผน</Badge>
                  </TableCell>
                  <TableCell className="text-center">
                    <Badge variant="success">{row.completedPlans} แผน</Badge>
                  </TableCell>
                  <TableCell>
                    <Tooltip
                      className="block w-full"
                      content={`ความคืบหน้าเฉลี่ยของแผน IDP ในแผนกอยู่ที่ ${row.avgProgress}%`}
                    >
                      <div className="space-y-1.5">
                        <div className="text-right text-xs font-semibold text-[#1E293B]">
                          {row.avgProgress}%
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-[#EEF2F6]">
                          <div
                            className={`h-full rounded-full ${
                              row.avgProgress >= 85 ? "bg-emerald-500" : "bg-[#2563EB]"
                            }`}
                            style={{ width: `${row.avgProgress}%` }}
                          />
                        </div>
                      </div>
                    </Tooltip>
                  </TableCell>
                  <TableCell className="text-center">
                    <Tooltip
                      content={
                        row.achievedRate >= 85
                          ? "บรรลุเป้าหมายการพัฒนาเกินเกณฑ์มาตรฐานองค์กร (≥ 85%)"
                          : "ต่ำกว่าเกณฑ์เป้าหมาย 85% ควรติดตามการโค้ชชิ่งเพิ่มเติม"
                      }
                    >
                      <Badge variant={row.achievedRate >= 85 ? "success" : "warning"}>
                        {row.achievedRate}%
                      </Badge>
                    </Tooltip>
                  </TableCell>
                  <TableCell className="text-center">
                    <Tooltip content="ดูรายละเอียดความคืบหน้า IDP รายแผนก">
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
              ))}
              <TableRow className="bg-[#F8FAFC] font-semibold hover:bg-[#F8FAFC]">
                <TableCell className="text-xs font-bold text-[#1E293B]">
                  รวมทั้งหมด ({filtered.length} แผนก)
                </TableCell>
                <TableCell className="text-center text-xs font-bold text-[#1E293B]">
                  {totals.totalPlans} แผน
                </TableCell>
                <TableCell className="text-center text-xs font-bold text-[#2563EB]">
                  {totals.inProgressPlans} แผน
                </TableCell>
                <TableCell className="text-center text-xs font-bold text-emerald-700">
                  {totals.completedPlans} แผน
                </TableCell>
                <TableCell className="text-right text-xs font-bold text-[#1E293B]">
                  เฉลี่ย {totals.avgProgress}%
                </TableCell>
                <TableCell className="text-center text-xs font-bold text-emerald-700">
                  เฉลี่ย {totals.achievedRate}%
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
        title={`เจาะลึกแผนพัฒนา (IDP) — ${viewing?.department ?? ""}`}
        description={viewing ? `รหัสแผนก ${viewing.deptCode}` : undefined}
        footer={
          <Button variant="outline" onClick={() => setViewing(null)}>
            ปิดหน้าต่าง
          </Button>
        }
      >
        {viewing && (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-[#EEF2F6] bg-[#F8FAFC] p-3 text-center">
              <p className="text-[11px] text-[#64748B]">แผนทั้งหมด</p>
              <p className="mt-1 text-lg font-bold text-[#1E293B]">{viewing.totalPlans}</p>
            </div>
            <div className="rounded-xl border border-[#EEF2F6] bg-[#EFF6FF] p-3 text-center">
              <p className="text-[11px] text-[#2563EB]">กำลังพัฒนา</p>
              <p className="mt-1 text-lg font-bold text-[#2563EB]">{viewing.inProgressPlans}</p>
            </div>
            <div className="rounded-xl border border-[#EEF2F6] bg-[#ECFAF5] p-3 text-center">
              <p className="text-[11px] text-[#1CA388]">สำเร็จแล้ว</p>
              <p className="mt-1 text-lg font-bold text-[#1CA388]">{viewing.completedPlans}</p>
            </div>
            <div className="rounded-xl border border-[#EEF2F6] bg-[#F3F0FF] p-3 text-center">
              <p className="text-[11px] text-[#7C6CF6]">บรรลุเป้าหมาย</p>
              <p className="mt-1 text-lg font-bold text-[#7C6CF6]">{viewing.achievedRate}%</p>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
