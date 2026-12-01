"use client";

import { useMemo, useState } from "react";
import { Download, FolderOpen, ShieldAlert } from "lucide-react";
import {
  Badge,
  Button,
  EmptyState,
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
import type { AuditActionType, RbacAuditLogItem } from "@/data/mock/rbacData";
import { downloadCsv } from "@/data/mock/hrdReportsPart1";

interface RbacAuditLogPanelProps {
  logs: RbacAuditLogItem[];
}

const ACTION_META: Record<
  AuditActionType,
  { label: string; variant: "primary" | "success" | "warning" | "neutral" }
> = {
  ROLE_CREATED: { label: "สร้างบทบาทใหม่", variant: "success" },
  ROLE_COPIED: { label: "คัดลอกบทบาท", variant: "primary" },
  ROLE_UPDATED: { label: "แก้ไขบทบาท", variant: "neutral" },
  ROLE_TOGGLED: { label: "เปิด/ปิดบทบาท", variant: "warning" },
  PERMISSION_CHANGED: { label: "แก้ไข Permission Matrix", variant: "primary" },
  USER_ASSIGNED: { label: "เปลี่ยน Role ผู้ใช้", variant: "warning" },
};

export function RbacAuditLogPanel({ logs }: RbacAuditLogPanelProps) {
  const [search, setSearch] = useState("");
  const [actionFilter, setActionFilter] = useState<"all" | AuditActionType>("all");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return logs.filter((l) => {
      if (actionFilter !== "all" && l.actionType !== actionFilter) return false;
      if (!q) return true;
      return (
        l.actorName.toLowerCase().includes(q) ||
        l.target.toLowerCase().includes(q) ||
        l.detail.toLowerCase().includes(q)
      );
    });
  }, [logs, search, actionFilter]);

  const handleExport = () => {
    downloadCsv(
      "hrd-rbac-audit-log.csv",
      ["วัน-เวลา", "ผู้ดำเนินการ", "ประเภทเหตุการณ์", "เป้าหมาย", "รายละเอียด"],
      filtered.map((l) => [
        l.timestamp,
        l.actorName,
        ACTION_META[l.actionType].label,
        l.target,
        l.detail,
      ])
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-wrap items-center gap-2.5">
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="ค้นหาผู้ดำเนินการ, เป้าหมาย หรือรายละเอียดการเปลี่ยนแปลง..."
            className="w-full sm:w-72"
          />
          <Select
            value={actionFilter}
            onChange={(v) => setActionFilter(v as "all" | AuditActionType)}
            options={[
              { value: "all", label: "เหตุการณ์: ทั้งหมด" },
              ...Object.entries(ACTION_META).map(([k, v]) => ({ value: k, label: v.label })),
            ]}
            className="w-full sm:w-52"
          />
        </div>
        <div className="flex items-center gap-3">
          <Tooltip content="บันทึกประวัติการเปลี่ยนแปลงสิทธิ์แบบ Append-Only ไม่สามารถแก้ไขหรือลบย้อนหลังได้">
            <span className="inline-flex cursor-help items-center gap-1.5 text-xs font-medium text-[#64748B]">
              <ShieldAlert className="h-4 w-4 text-[#2563EB]" />
              {filtered.length}/{logs.length} รายการ
            </span>
          </Tooltip>
          <Button
            variant="outline"
            size="sm"
            leftIcon={<Download className="h-4 w-4" />}
            onClick={handleExport}
          >
            ส่งออก CSV
          </Button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<FolderOpen className="h-6 w-6" />}
          title="ไม่พบประวัติ Audit Log"
          description="ลองปรับคำค้นหาใหม่"
        />
      ) : (
        <>
          <div className="space-y-3 md:hidden">
            {filtered.map((log) => {
              const aMeta = ACTION_META[log.actionType];
              return (
                <div
                  key={log.id}
                  className="space-y-2 rounded-xl border border-[#EEF2F6] bg-white p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Badge variant={aMeta.variant}>{aMeta.label}</Badge>
                    <span className="font-mono text-[11px] text-[#64748B]">{log.timestamp}</span>
                  </div>
                  <div className="text-sm font-semibold text-[#2563EB]">{log.target}</div>
                  <p className="text-xs leading-relaxed text-[#475569]">{log.detail}</p>
                  <div className="border-t border-[#F1F5F9] pt-2 text-xs text-[#64748B]">
                    ผู้ดำเนินการ: <span className="font-semibold text-[#1E293B]">{log.actorName}</span>
                  </div>
                </div>
              );
            })}
          </div>

          <TableContainer className="hidden md:block">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[18%]">วัน-เวลา</TableHead>
                  <TableHead className="w-[18%]">ผู้ดำเนินการ</TableHead>
                  <TableHead className="w-[18%] text-center">ประเภทเหตุการณ์</TableHead>
                  <TableHead className="w-[20%]">เป้าหมาย</TableHead>
                  <TableHead className="w-[26%]">รายละเอียดการเปลี่ยนแปลง</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((log) => {
                  const aMeta = ACTION_META[log.actionType];
                  return (
                    <TableRow key={log.id}>
                      <TableCell className="font-mono text-xs text-[#475569]">
                        {log.timestamp}
                      </TableCell>
                      <TableCell className="font-semibold text-[#1E293B]">
                        {log.actorName}
                      </TableCell>
                      <TableCell className="text-center">
                        <Badge variant={aMeta.variant}>{aMeta.label}</Badge>
                      </TableCell>
                      <TableCell className="font-medium text-[#2563EB]">{log.target}</TableCell>
                      <TableCell className="text-xs leading-relaxed text-[#475569]">
                        {log.detail}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
        </>
      )}
    </div>
  );
}
