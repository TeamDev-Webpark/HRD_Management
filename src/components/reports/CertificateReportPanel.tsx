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
import type { CertificateReportRow } from "@/data/mock/hrdReportsPart2";

interface CertificateReportPanelProps {
  rows: CertificateReportRow[];
  onNotify: (message: string) => void;
}

export function CertificateReportPanel({ rows, onNotify }: CertificateReportPanelProps) {
  const [search, setSearch] = useState("");
  const [alertFilter, setAlertFilter] = useState<"all" | "expiring" | "expired">("all");
  const [viewing, setViewing] = useState<CertificateReportRow | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((r) => {
      if (alertFilter === "expiring" && r.expiringCount <= 0) return false;
      if (alertFilter === "expired" && r.expiredCount <= 0) return false;
      if (!q) return true;
      return (
        r.certCode.toLowerCase().includes(q) ||
        r.categoryName.toLowerCase().includes(q) ||
        r.source.toLowerCase().includes(q)
      );
    });
  }, [rows, search, alertFilter]);

  const totals = useMemo(() => {
    return {
      issuedCount: filtered.reduce((s, r) => s + r.issuedCount, 0),
      validCount: filtered.reduce((s, r) => s + r.validCount, 0),
      expiringCount: filtered.reduce((s, r) => s + r.expiringCount, 0),
      expiredCount: filtered.reduce((s, r) => s + r.expiredCount, 0),
    };
  }, [filtered]);

  const handleExport = () => {
    downloadCsv(
      "hrd-certificate-report-2569.csv",
      ["รหัสหมวด", "กลุ่มใบประกาศนียบัตร/ใบรับรอง", "แหล่งที่มา", "ออกแล้วทั้งหมด", "ใช้งานได้", "ใกล้หมดอายุ", "หมดอายุแล้ว"],
      filtered.map((r) => [
        r.certCode,
        r.categoryName,
        r.source,
        r.issuedCount,
        r.validCount,
        r.expiringCount,
        r.expiredCount,
      ])
    );
    onNotify("ส่งออกรายงานใบประกาศนียบัตรและใบรับรอง (CSV) เรียบร้อยแล้ว");
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-wrap items-center gap-2.5">
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="ค้นหาชื่อกลุ่มใบประกาศนียบัตร หรือแหล่งที่มา..."
            className="w-full sm:w-72"
          />
          <Select
            value={alertFilter}
            onChange={(v) => setAlertFilter(v as "all" | "expiring" | "expired")}
            options={[
              { value: "all", label: "สถานะอายุ: ทั้งหมด" },
              { value: "expiring", label: "มีรายการใกล้หมดอายุ" },
              { value: "expired", label: "มีรายการหมดอายุแล้ว" },
            ]}
            className="w-full sm:w-48"
          />
        </div>
        <Tooltip content="ดาวน์โหลดรายงานสรุปใบประกาศนียบัตรและใบรับรองเป็นไฟล์ CSV">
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
          title="ไม่พบข้อมูลรายงานใบประกาศนียบัตร"
          description="ลองปรับคำค้นหาใหม่"
        />
      ) : (
        <TableContainer>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[34%]">รหัส / กลุ่มใบประกาศนียบัตร</TableHead>
                <TableHead className="w-[18%] text-center">แหล่งที่มา</TableHead>
                <TableHead className="w-[12%] text-center">ออกแล้วทั้งหมด</TableHead>
                <TableHead className="w-[12%] text-center">ใช้งานได้</TableHead>
                <TableHead className="w-[12%] text-center">ใกล้หมดอายุ</TableHead>
                <TableHead className="w-[12%] text-center">หมดอายุแล้ว</TableHead>
                <TableHead className="w-[8%] whitespace-nowrap text-center">เจาะลึก</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((row) => (
                <TableRow key={row.id}>
                  <TableCell>
                    <span className="inline-block rounded-md bg-[#F3F0FF] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#7C6CF6]">
                      {row.certCode}
                    </span>
                    <div className="mt-1 font-semibold text-[#1E293B]">{row.categoryName}</div>
                  </TableCell>
                  <TableCell className="text-center">
                    <Badge
                      variant={row.source === "LMS ภายในองค์กร" ? "primary" : "neutral"}
                    >
                      {row.source}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-center font-semibold text-[#1E293B]">
                    {row.issuedCount} ใบ
                  </TableCell>
                  <TableCell className="text-center">
                    <Tooltip content="ใบรับรองที่ยังมีผลบังคับใช้งานได้ปกติ">
                      <Badge variant="success">{row.validCount} ใบ</Badge>
                    </Tooltip>
                  </TableCell>
                  <TableCell className="text-center">
                    <Tooltip
                      content={
                        row.expiringCount > 0
                          ? "ใบรับรองที่จะหมดอายุภายใน 90 วัน ควรแจ้งเตือนพนักงานต่ออายุ"
                          : "ไม่มีใบรับรองใกล้หมดอายุในกลุ่มนี้"
                      }
                    >
                      <Badge variant={row.expiringCount > 0 ? "warning" : "neutral"}>
                        {row.expiringCount} ใบ
                      </Badge>
                    </Tooltip>
                  </TableCell>
                  <TableCell className="text-center">
                    <Tooltip
                      content={
                        row.expiredCount > 0
                          ? "ใบรับรองหมดอายุแล้ว รอการสอบต่ออายุ (Renewal)"
                          : "ไม่มีใบรับรองหมดอายุในกลุ่มนี้"
                      }
                    >
                      <Badge variant={row.expiredCount > 0 ? "danger" : "neutral"}>
                        {row.expiredCount} ใบ
                      </Badge>
                    </Tooltip>
                  </TableCell>
                  <TableCell className="text-center">
                    <Tooltip content="ดูรายละเอียดกลุ่มใบรับรอง">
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
                <TableCell colSpan={2} className="text-xs font-bold text-[#1E293B]">
                  รวมทั้งหมด ({filtered.length} กลุ่ม)
                </TableCell>
                <TableCell className="text-center text-xs font-bold text-[#1E293B]">
                  {totals.issuedCount} ใบ
                </TableCell>
                <TableCell className="text-center text-xs font-bold text-emerald-700">
                  {totals.validCount} ใบ
                </TableCell>
                <TableCell className="text-center text-xs font-bold text-amber-700">
                  {totals.expiringCount} ใบ
                </TableCell>
                <TableCell className="text-center text-xs font-bold text-[#DC2626]">
                  {totals.expiredCount} ใบ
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
        title={`สรุปใบรับรอง — ${viewing?.categoryName ?? ""}`}
        description={viewing ? `${viewing.certCode} • แหล่งที่มา: ${viewing.source}` : undefined}
        footer={
          <Button variant="outline" onClick={() => setViewing(null)}>
            ปิดหน้าต่าง
          </Button>
        }
      >
        {viewing && (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-[#EEF2F6] bg-[#F8FAFC] p-3 text-center">
              <p className="text-[11px] text-[#64748B]">ออกแล้วทั้งหมด</p>
              <p className="mt-1 text-lg font-bold text-[#1E293B]">{viewing.issuedCount}</p>
            </div>
            <div className="rounded-xl border border-[#EEF2F6] bg-[#ECFAF5] p-3 text-center">
              <p className="text-[11px] text-[#1CA388]">ใช้งานได้</p>
              <p className="mt-1 text-lg font-bold text-[#1CA388]">{viewing.validCount}</p>
            </div>
            <div className="rounded-xl border border-[#EEF2F6] bg-[#FEF9EC] p-3 text-center">
              <p className="text-[11px] text-[#C68A12]">ใกล้หมดอายุ</p>
              <p className="mt-1 text-lg font-bold text-[#C68A12]">{viewing.expiringCount}</p>
            </div>
            <div className="rounded-xl border border-[#EEF2F6] bg-[#FEF2F2] p-3 text-center">
              <p className="text-[11px] text-[#DC2626]">หมดอายุแล้ว</p>
              <p className="mt-1 text-lg font-bold text-[#DC2626]">{viewing.expiredCount}</p>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
