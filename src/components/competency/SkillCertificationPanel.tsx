"use client";

import { useMemo, useState } from "react";
import { formatCurrentThaiDate } from "@/utils/thaiDate";
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  Clock,
  ExternalLink,
  Eye,
  FileText,
  FolderOpen,
  Pencil,
  Plus,
  RefreshCw,
  ShieldCheck,
  Trash2,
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
  CertStatus,
  SkillCertificationItem,
  VerificationStatus,
} from "@/data/mock/skillAnalytics";
import type { CompetencyDictItem } from "@/data/mock/competencyFramework";
import { HRM_EMPLOYEES_REF } from "@/data/mock/hrmReference";

interface SkillCertificationPanelProps {
  items: SkillCertificationItem[];
  dictionary?: CompetencyDictItem[];
  onChange: (items: SkillCertificationItem[]) => void;
  onNotify: (message: string) => void;
}

const PAGE_SIZE = 6;

const CERT_STATUS_META: Record<CertStatus, { label: string; variant: "success" | "warning" | "danger" }> = {
  valid: { label: "ใช้งานได้", variant: "success" },
  expiring: { label: "ใกล้หมดอายุ", variant: "warning" },
  expired: { label: "หมดอายุแล้ว", variant: "danger" },
};

const VERIFY_STATUS_META: Record<VerificationStatus, { label: string; variant: "success" | "warning" | "danger" }> = {
  verified: { label: "ตรวจสอบแล้ว", variant: "success" },
  pending: { label: "รอตรวจสอบ", variant: "warning" },
  rejected: { label: "ไม่ผ่าน", variant: "danger" },
};

const SKILL_CATEGORIES = [
  "Cloud & Cyber Security",
  "Data Analytics & AI Literacy",
  "People Leadership & Coaching",
  "Agile & Project Delivery",
  "Customer & Business Consulting",
];

const CERT_TYPE_OPTIONS = [
  { value: "Professional", label: "Professional (ระดับผู้เชี่ยวชาญ)" },
  { value: "Associate", label: "Associate (ระดับมาตรฐาน)" },
  { value: "Specialty", label: "Specialty (เฉพาะทางเทคนิค)" },
  { value: "Compliance", label: "Compliance (ใบอนุญาตตามกฎหมาย)" },
];

export function SkillCertificationPanel({
  items,
  dictionary = [],
  onChange,
  onNotify,
}: SkillCertificationPanelProps) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | CertStatus>("all");
  const [verifyFilter, setVerifyFilter] = useState<"all" | VerificationStatus>("all");
  const [skillFilter, setSkillFilter] = useState<string>("all");
  const [page, setPage] = useState(1);

  // Add / Edit Modal state
  const [modalMode, setModalMode] = useState<"create" | "edit">("create");
  const [activeCert, setActiveCert] = useState<SkillCertificationItem | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  // Form Fields
  const [formEmpCode, setFormEmpCode] = useState(HRM_EMPLOYEES_REF[0].employeeCode);
  const [formEmpName, setFormEmpName] = useState(HRM_EMPLOYEES_REF[0].name);
  const [formDept, setFormDept] = useState(HRM_EMPLOYEES_REF[0].department);
  const [formCertName, setFormCertName] = useState("");
  const [formIssuer, setFormIssuer] = useState("");
  const [formCertType, setFormCertType] = useState<"Professional" | "Specialty" | "Associate" | "Compliance">("Associate");
  const [formSkillTag, setFormSkillTag] = useState(SKILL_CATEGORIES[0]);
  const [formMappedCompetency, setFormMappedCompetency] = useState("");
  const [formCredentialNo, setFormCredentialNo] = useState("");
  const [formCredentialUrl, setFormCredentialUrl] = useState("");
  const [formAttachmentName, setFormAttachmentName] = useState("");
  const [formIssueDate, setFormIssueDate] = useState(() => formatCurrentThaiDate());
  const [formIsLifetime, setFormIsLifetime] = useState(false);
  const [formExpiryDate, setFormExpiryDate] = useState(() => formatCurrentThaiDate(3));

  // Renewal Modal state
  const [renewTarget, setRenewTarget] = useState<SkillCertificationItem | null>(null);
  const [renewCredentialNo, setRenewCredentialNo] = useState("");
  const [renewIssueDate, setRenewIssueDate] = useState(() => formatCurrentThaiDate());
  const [renewExpiryDate, setRenewExpiryDate] = useState(() => formatCurrentThaiDate(3));
  const [renewNotes, setRenewNotes] = useState("");

  // Detail View Modal state
  const [detailTarget, setDetailTarget] = useState<SkillCertificationItem | null>(null);

  // Delete Confirmation state
  const [deleteTarget, setDeleteTarget] = useState<SkillCertificationItem | null>(null);
  const [showOptionalFields, setShowOptionalFields] = useState(false);

  // Filtered Items
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (statusFilter !== "all" && item.status !== statusFilter) return false;
      if (verifyFilter !== "all" && (item.verificationStatus ?? "verified") !== verifyFilter) return false;
      if (skillFilter !== "all" && item.skillTag !== skillFilter) return false;
      if (!q) return true;
      return (
        item.code.toLowerCase().includes(q) ||
        item.employeeName.toLowerCase().includes(q) ||
        item.employeeCode.toLowerCase().includes(q) ||
        item.certName.toLowerCase().includes(q) ||
        item.issuer.toLowerCase().includes(q) ||
        item.credentialNo.toLowerCase().includes(q) ||
        item.department.toLowerCase().includes(q)
      );
    });
  }, [items, search, statusFilter, verifyFilter, skillFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paged = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  // Open Create Modal
  const openCreateModal = () => {
    setModalMode("create");
    setActiveCert(null);
    setFormEmpCode(HRM_EMPLOYEES_REF[0].employeeCode);
    setFormEmpName(HRM_EMPLOYEES_REF[0].name);
    setFormDept(HRM_EMPLOYEES_REF[0].department);
    setFormCertName("");
    setFormIssuer("");
    setFormCertType("Associate");
    setFormSkillTag(SKILL_CATEGORIES[0]);
    setFormMappedCompetency(dictionary[0] ? `${dictionary[0].code} — ${dictionary[0].name}` : "");
    setFormCredentialNo("");
    setFormCredentialUrl("");
    setFormAttachmentName("");
    setFormIssueDate(formatCurrentThaiDate());
    setFormIsLifetime(false);
    setFormExpiryDate(formatCurrentThaiDate(3));
    setModalOpen(true);
  };

  // Open Edit Modal
  const openEditModal = (item: SkillCertificationItem) => {
    setModalMode("edit");
    setActiveCert(item);
    setFormEmpCode(item.employeeCode);
    setFormEmpName(item.employeeName);
    setFormDept(item.department);
    setFormCertName(item.certName);
    setFormIssuer(item.issuer);
    setFormCertType(item.certType ?? "Associate");
    setFormSkillTag(item.skillTag);
    setFormMappedCompetency(item.mappedCompetency ?? "");
    setFormCredentialNo(item.credentialNo);
    setFormCredentialUrl(item.credentialUrl ?? "");
    setFormAttachmentName(item.attachmentName ?? "");
    setFormIssueDate(item.issueDate);
    setFormIsLifetime(Boolean(item.isLifetime));
    setFormExpiryDate(item.expiryDate);
    setModalOpen(true);
  };

  // Save (Create or Update)
  const handleSaveCert = () => {
    if (!formCertName.trim() || !formIssuer.trim()) return;
    const finalExpiry = formIsLifetime ? "ตลอดชีพ (No Expiration)" : formExpiryDate.trim() || "ไม่ระบุ";

    if (modalMode === "create") {
      const emp = HRM_EMPLOYEES_REF.find((e) => e.employeeCode === formEmpCode) || HRM_EMPLOYEES_REF[0];
      const nextNum = String(items.length + 1).padStart(2, "0");
      const created: SkillCertificationItem = {
        id: `SC-${Date.now()}`,
        code: `CRT-69-${nextNum}`,
        employeeCode: emp.employeeCode,
        employeeName: emp.name,
        department: emp.department,
        certName: formCertName.trim(),
        issuer: formIssuer.trim(),
        skillTag: formSkillTag,
        certType: formCertType,
        issueDate: formIssueDate.trim() || formatCurrentThaiDate(),
        expiryDate: finalExpiry,
        isLifetime: formIsLifetime,
        credentialNo: formCredentialNo.trim() || `CERT-69-${String(items.length + 1).padStart(4, "0")}`,
        credentialUrl: formCredentialUrl.trim(),
        attachmentName: formAttachmentName.trim() || `${formCertName.trim().replace(/\s+/g, "_")}.pdf`,
        verificationStatus: "verified",
        verifiedBy: "พิมพ์ชนก วัฒนากูล (HR)",
        verifiedDate: formatCurrentThaiDate(),
        mappedCompetency: formMappedCompetency,
        status: formIsLifetime ? "valid" : "valid",
      };
      onChange([created, ...items]);
      onNotify(`บันทึกใบรับรอง "${created.certName}" ของ ${created.employeeName} เรียบร้อยแล้ว`);
    } else if (modalMode === "edit" && activeCert) {
      onChange(
        items.map((row) =>
          row.id === activeCert.id
            ? {
                ...row,
                certName: formCertName.trim(),
                issuer: formIssuer.trim(),
                skillTag: formSkillTag,
                certType: formCertType,
                issueDate: formIssueDate.trim(),
                expiryDate: finalExpiry,
                isLifetime: formIsLifetime,
                credentialNo: formCredentialNo.trim(),
                credentialUrl: formCredentialUrl.trim(),
                attachmentName: formAttachmentName.trim(),
                mappedCompetency: formMappedCompetency,
              }
            : row
        )
      );
      onNotify(`แก้ไขข้อมูลใบรับรอง "${formCertName}" เรียบร้อยแล้ว`);
    }
    setModalOpen(false);
  };

  // Open Renewal Modal
  const openRenewModal = (item: SkillCertificationItem) => {
    setRenewTarget(item);
    setRenewCredentialNo(item.credentialNo);
    setRenewIssueDate(formatCurrentThaiDate());
    setRenewExpiryDate(formatCurrentThaiDate(3));
    setRenewNotes("สอบผ่านการต่ออายุ Recertification หรือสะสม PDU/CPE ครบตามเกณฑ์");
  };

  // Confirm Renewal
  const handleConfirmRenew = () => {
    if (!renewTarget) return;
    onChange(
      items.map((row) =>
        row.id === renewTarget.id
          ? {
              ...row,
              credentialNo: renewCredentialNo.trim() || row.credentialNo,
              issueDate: renewIssueDate.trim(),
              expiryDate: renewExpiryDate.trim(),
              status: "valid",
              renewalNotes: renewNotes.trim(),
              verifiedBy: "พิมพ์ชนก วัฒนากูล (HR)",
              verifiedDate: formatCurrentThaiDate(),
            }
          : row
      )
    );
    onNotify(`ต่ออายุใบรับรอง "${renewTarget.certName}" ของ ${renewTarget.employeeName} สำเร็จ (มีผลถึง ${renewExpiryDate})`);
    setRenewTarget(null);
  };

  // Quick Verify Toggle
  const handleToggleVerify = (item: SkillCertificationItem) => {
    const nextStatus: VerificationStatus = item.verificationStatus === "verified" ? "pending" : "verified";
    onChange(
      items.map((row) =>
        row.id === item.id
          ? {
              ...row,
              verificationStatus: nextStatus,
              verifiedBy: nextStatus === "verified" ? "พิมพ์ชนก วัฒนากูล (HR)" : "รอตรวจสอบ",
              verifiedDate: nextStatus === "verified" ? formatCurrentThaiDate() : "—",
            }
          : row
      )
    );
    onNotify(
      nextStatus === "verified"
        ? `ยืนยันความถูกต้องของใบรับรอง "${item.certName}" เรียบร้อยแล้ว`
        : `เปลี่ยนสถานะใบรับรอง "${item.certName}" เป็นรอตรวจสอบ`
    );
  };

  // Confirm Delete
  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    onChange(items.filter((row) => row.id !== deleteTarget.id));
    onNotify(`ลบรายการใบรับรอง "${deleteTarget.certName}" เรียบร้อยแล้ว`);
    setDeleteTarget(null);
  };

  return (
    <div className="space-y-4">
      {/* Search and Filters Header */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-1 flex-wrap items-center gap-2.5">
          <SearchBar
            value={search}
            onChange={(v) => {
              setSearch(v);
              setPage(1);
            }}
            placeholder="ค้นหาพนักงาน, ชื่อใบรับรอง, สถาบัน หรือเลขที่ Credential..."
            className="w-full sm:w-72"
          />
          <Select
            aria-label="กรองตามสถานะใบรับรอง"
            value={statusFilter}
            onChange={(v) => {
              setStatusFilter(v as "all" | CertStatus);
              setPage(1);
            }}
            options={[
              { value: "all", label: "อายุใบรับรอง: ทั้งหมด" },
              { value: "valid", label: "ใช้งานได้ (Valid)" },
              { value: "expiring", label: "ใกล้หมดอายุ (Expiring)" },
              { value: "expired", label: "หมดอายุแล้ว (Expired)" },
            ]}
            className="w-44"
          />
          <Select
            aria-label="กรองตามการตรวจสอบ"
            value={verifyFilter}
            onChange={(v) => {
              setVerifyFilter(v as "all" | VerificationStatus);
              setPage(1);
            }}
            options={[
              { value: "all", label: "การตรวจสอบ: ทั้งหมด" },
              { value: "verified", label: "ตรวจสอบแล้ว (Verified)" },
              { value: "pending", label: "รอตรวจสอบ (Pending)" },
            ]}
            className="w-44"
          />
          <Select
            aria-label="กรองตามหมวดทักษะ"
            value={skillFilter}
            onChange={(v) => {
              setSkillFilter(v);
              setPage(1);
            }}
            options={[
              { value: "all", label: "หมวดทักษะ: ทั้งหมด" },
              ...SKILL_CATEGORIES.map((c) => ({ value: c, label: c })),
            ]}
            className="w-48"
          />
        </div>
        <Button
          variant="primary"
          leftIcon={<Plus className="h-4 w-4" />}
          onClick={openCreateModal}
        >
          บันทึกใบรับรองใหม่
        </Button>
      </div>

      {/* Main Table */}
      {paged.length === 0 ? (
        <EmptyState
          icon={<FolderOpen className="h-6 w-6" />}
          title="ไม่พบประวัติใบรับรองทักษะ"
          description="ลองปรับคำค้นหาหรือเพิ่มประวัติใบรับรองวิชาชีพใหม่"
        />
      ) : (
        <TableContainer>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[20%]">พนักงาน / แผนก</TableHead>
                <TableHead className="w-[26%]">ใบรับรองวิชาชีพ / สถาบัน</TableHead>
                <TableHead className="w-[18%]">หมวดทักษะ & สมรรถนะ</TableHead>
                <TableHead className="w-[13%] text-center">วันหมดอายุ</TableHead>
                <TableHead className="w-[10%] text-center">สถานะอายุ</TableHead>
                <TableHead className="w-[13%] text-center">จัดการ</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paged.map((item) => {
                const sMeta = CERT_STATUS_META[item.status];
                const vStatus = item.verificationStatus ?? "verified";
                const vMeta = VERIFY_STATUS_META[vStatus];

                return (
                  <TableRow key={item.id}>
                    {/* Employee Info */}
                    <TableCell>
                      <div className="flex items-center gap-1.5">
                        <span className="inline-block rounded-md bg-[#F1F5F9] px-1.5 py-0.5 font-mono text-[11px] font-semibold text-[#475569]">
                          {item.employeeCode}
                        </span>
                        <span className="font-semibold text-[#1E293B]">{item.employeeName}</span>
                      </div>
                      <div className="mt-1 text-xs text-[#64748B]">{item.department}</div>
                      <div className="mt-0.5 flex items-center gap-1">
                        <Tooltip content={`สถานะการตรวจสอบโดย HR: ${vMeta.label}`}>
                          <button
                            type="button"
                            onClick={() => handleToggleVerify(item)}
                            className="inline-flex items-center gap-1 text-[11px] font-medium text-[#64748B] hover:text-[#1E293B]"
                          >
                            <ShieldCheck
                              className={`h-3 w-3 ${
                                vStatus === "verified" ? "text-emerald-600" : "text-amber-500"
                              }`}
                            />
                            <span>{vMeta.label}</span>
                          </button>
                        </Tooltip>
                      </div>
                    </TableCell>

                    {/* Certification Info */}
                    <TableCell>
                      <div className="flex items-start gap-2">
                        <div className="rounded-md bg-[#EFF6FF] p-1.5 text-[#2563EB] shrink-0 mt-0.5">
                          <Award className="h-4 w-4" />
                        </div>
                        <div className="min-w-0">
                          <div className="font-semibold text-[#1E293B] leading-snug">{item.certName}</div>
                          <div className="mt-0.5 text-xs text-[#64748B]">
                            {item.issuer}
                            {item.certType && (
                              <span className="ml-1.5 inline-block rounded bg-[#F8FAFC] border border-[#E2E8F0] px-1.5 py-0.2 text-[10px] text-[#475569]">
                                {item.certType}
                              </span>
                            )}
                          </div>
                          <div className="mt-0.5 flex items-center gap-1.5 font-mono text-[11px] text-[#94A3B8]">
                            <span>ID: {item.credentialNo}</span>
                            {item.credentialUrl && (
                              <a
                                href={item.credentialUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center text-[#2563EB] hover:underline"
                                title="เปิดลิงก์ตรวจสอบ Credential ออนไลน์"
                              >
                                <ExternalLink className="h-3 w-3" />
                              </a>
                            )}
                          </div>
                        </div>
                      </div>
                    </TableCell>

                    {/* Skill Tag & Linked Competency */}
                    <TableCell>
                      <Badge variant="primary">{item.skillTag}</Badge>
                      {item.mappedCompetency && (
                        <div className="mt-1 text-[11px] text-[#64748B] line-clamp-1" title={item.mappedCompetency}>
                          {item.mappedCompetency}
                        </div>
                      )}
                    </TableCell>

                    {/* Expiry Date */}
                    <TableCell className="text-center">
                      <div className="text-xs font-semibold text-[#1E293B]">
                        {item.isLifetime ? "ตลอดชีพ" : item.expiryDate}
                      </div>
                      <div className="text-[11px] text-[#94A3B8]">
                        ออกเมื่อ {item.issueDate}
                      </div>
                    </TableCell>

                    {/* Status Badge */}
                    <TableCell className="text-center">
                      <Tooltip
                        content={
                          item.isLifetime
                            ? "ใบรับรองไม่มีวันหมดอายุ (Lifetime Certification)"
                            : item.status === "valid"
                              ? `ใบรับรองใช้งานได้ปกติ ถึงวันที่ ${item.expiryDate}`
                              : item.status === "expiring"
                                ? `ใกล้หมดอายุ (${item.expiryDate}) ควรวางแผนต่ออายุล่วงหน้า`
                                : `หมดอายุแล้วตั้งแต่ ${item.expiryDate} กรุณาดำเนินการต่ออายุ`
                        }
                      >
                        <Badge variant={sMeta.variant} dot>
                          {sMeta.label}
                        </Badge>
                      </Tooltip>
                    </TableCell>

                    {/* Actions */}
                    <TableCell>
                      <div className="flex items-center justify-center gap-1">
                        <Tooltip content="ดูรายละเอียดใบรับรองฉบับเต็ม">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => setDetailTarget(item)}
                            className="h-8 w-8 p-0"
                          >
                            <Eye className="h-3.5 w-3.5 text-[#64748B]" />
                          </Button>
                        </Tooltip>

                        {item.status !== "valid" ? (
                          <Tooltip content="บันทึกการต่ออายุใบรับรอง (Recertification)">
                            <Button
                              size="sm"
                              variant="outline"
                              leftIcon={<RefreshCw className="h-3 w-3" />}
                              onClick={() => openRenewModal(item)}
                              className="h-8 px-2 text-xs font-semibold text-[#2563EB] border-[#2563EB]/30 hover:bg-[#EFF6FF]"
                            >
                              ต่ออายุ
                            </Button>
                          </Tooltip>
                        ) : (
                          <Tooltip content="แก้ไขข้อมูลใบรับรอง">
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => openEditModal(item)}
                              className="h-8 w-8 p-0"
                            >
                              <Pencil className="h-3.5 w-3.5 text-[#64748B]" />
                            </Button>
                          </Tooltip>
                        )}

                        <Tooltip content="ลบรายการใบรับรอง">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => setDeleteTarget(item)}
                            className="h-8 w-8 p-0 text-rose-500 hover:text-rose-600 hover:bg-rose-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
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

      {/* Pagination */}
      {totalPages > 1 && (
        <Pagination
          currentPage={safePage}
          onPageChange={setPage}
          totalItems={filtered.length}
          pageSize={PAGE_SIZE}
        />
      )}

      {/* ------------------------------------------------------------- */}
      {/* Add / Edit Certification Modal                                */}
      {/* ------------------------------------------------------------- */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={modalMode === "create" ? "บันทึกประวัติใบรับรองทักษะใหม่" : "แก้ไขข้อมูลใบรับรองทักษะ"}
        description="บันทึกใบรับรองวิชาชีพ ทักษะเฉพาะทาง หรือใบอนุญาตปฏิบัติงานเพื่อใช้เป็นหลักฐานยืนยันสมรรถนะ"
        size="lg"
        footer={
          <div className="flex w-full items-center justify-between">
            <span className="text-xs text-[#64748B]">
              * ระบุข้อมูลและหลักฐานให้ครบถ้วนเพื่อใช้ในการประเมินและเลื่อนระดับ
            </span>
            <div className="flex items-center gap-2">
              <Button variant="outline" onClick={() => setModalOpen(false)}>
                ยกเลิก
              </Button>
              <Button
                variant="primary"
                leftIcon={<CheckCircle2 className="h-4 w-4" />}
                onClick={handleSaveCert}
                disabled={!formCertName.trim() || !formIssuer.trim()}
              >
                {modalMode === "create" ? "บันทึกใบรับรอง" : "บันทึกการแก้ไข"}
              </Button>
            </div>
          </div>
        }
      >
        <div className="space-y-4 text-xs">
          {/* Employee Selection */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Select
              label="เลือกพนักงาน (Employee)"
              required
              searchable
              searchPlaceholder="ค้นหาชื่อ หรือรหัส..."
              value={formEmpCode}
              onChange={(code) => {
                setFormEmpCode(code);
                const emp = HRM_EMPLOYEES_REF.find((e) => e.employeeCode === code);
                if (emp) {
                  setFormEmpName(emp.name);
                  setFormDept(emp.department);
                }
              }}
              options={HRM_EMPLOYEES_REF.map((e) => ({
                value: e.employeeCode,
                label: `${e.name} (${e.employeeCode})`,
              }))}
            />
            <Input
              label="แผนกสังกัด (ดึงอัตโนมัติจากฐานข้อมูล HRM)"
              value={formDept}
              disabled
            />
          </div>

          {/* Certificate Name & Issuer */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <Input
                label="ชื่อใบรับรองวิชาชีพ (Certification Name)"
                required
                placeholder="เช่น AWS Certified Solutions Architect – Associate"
                value={formCertName}
                onChange={(e) => setFormCertName(e.target.value)}
              />
            </div>
            <div>
              <Input
                label="สถาบันผู้ออกใบรับรอง"
                required
                placeholder="เช่น Amazon Web Services / PMI"
                value={formIssuer}
                onChange={(e) => setFormIssuer(e.target.value)}
              />
            </div>
          </div>

          {/* Type & Skill Category */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Select
              label="ระดับ / ประเภทใบรับรอง"
              value={formCertType}
              onChange={(v) => setFormCertType(v as "Professional" | "Specialty" | "Associate" | "Compliance")}
              options={CERT_TYPE_OPTIONS}
            />
            <Select
              label="หมวดทักษะหลัก (Skill Domain)"
              value={formSkillTag}
              onChange={setFormSkillTag}
              options={SKILL_CATEGORIES.map((c) => ({ value: c, label: c }))}
            />
          </div>

          {/* Issue Date & Expiry Date */}
          <div className="rounded-xl border border-[#EEF2F6] bg-[#F8FAFC] p-3.5 space-y-3">
            <div className="font-semibold text-[#1E293B]">กำหนดอายุการใช้งานของใบรับรอง</div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Input
                label="วันที่ออกใบรับรอง (Issue Date)"
                placeholder="เช่น 15 มี.ค. 2568"
                value={formIssueDate}
                onChange={(e) => setFormIssueDate(e.target.value)}
              />
              <div>
                <Input
                  label="วันหมดอายุ (Expiry Date)"
                  placeholder="เช่น 15 มี.ค. 2571"
                  value={formExpiryDate}
                  onChange={(e) => setFormExpiryDate(e.target.value)}
                  disabled={formIsLifetime}
                />
              </div>
            </div>

            <label className="flex items-center gap-2 cursor-pointer font-medium text-[#334155]">
              <input
                type="checkbox"
                checked={formIsLifetime}
                onChange={(e) => setFormIsLifetime(e.target.checked)}
                className="rounded border-[#CBD5E1] text-[#2563EB] focus:ring-0"
              />
              <span>ใบรับรองนี้ไม่มีวันหมดอายุ (ตลอดชีพ / Lifetime Certification)</span>
            </label>
          </div>

          {/* Progressive Disclosure for Optional Evidence Fields */}
          <div className="rounded-xl border border-[#E2E8F0] bg-white">
            <button
              type="button"
              onClick={() => setShowOptionalFields((prev) => !prev)}
              className="flex w-full items-center justify-between px-3.5 py-2.5 text-left text-xs font-semibold text-[#334155] hover:bg-[#F8FAFC]"
            >
              <span>ข้อมูลเพิ่มเติม (เลขที่ใบรับรอง / ลิงก์ตรวจสอบ / สมรรถนะ / ไฟล์แนบ)</span>
              <span className="text-[#2563EB]">
                {showOptionalFields ? "ซ่อน" : "+ แสดงเพิ่มเติม"}
              </span>
            </button>
            {showOptionalFields && (
              <div className="space-y-3 border-t border-[#E2E8F0] p-3.5">
                <Select
                  label="สมรรถนะที่เชื่อมโยง (Mapped Competency from Dictionary)"
                  value={formMappedCompetency}
                  onChange={setFormMappedCompetency}
                  options={[
                    { value: "", label: "— ไม่ระบุสมรรถนะที่เชื่อมโยง —" },
                    ...dictionary.map((d) => ({
                      value: `${d.code} — ${d.name}`,
                      label: `[${d.type}] ${d.code} — ${d.name}`,
                    })),
                  ]}
                />
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <Input
                    label="เลขที่ใบรับรอง (Credential ID / Badge No.)"
                    placeholder="เช่น AWS-SAA-882419"
                    value={formCredentialNo}
                    onChange={(e) => setFormCredentialNo(e.target.value)}
                  />
                  <Input
                    label="ลิงก์ตรวจสอบออนไลน์ (Verification URL)"
                    placeholder="https://www.credly.com/badges/..."
                    value={formCredentialUrl}
                    onChange={(e) => setFormCredentialUrl(e.target.value)}
                  />
                </div>
                <Input
                  label="ชื่อไฟล์แนบหลักฐาน (Attachment File)"
                  placeholder="เช่น AWS_Certificate_Natthapon.pdf"
                  value={formAttachmentName}
                  onChange={(e) => setFormAttachmentName(e.target.value)}
                />
              </div>
            )}
          </div>
        </div>
      </Modal>

      {/* ------------------------------------------------------------- */}
      {/* Renewal Modal                                                 */}
      {/* ------------------------------------------------------------- */}
      <Modal
        open={Boolean(renewTarget)}
        onClose={() => setRenewTarget(null)}
        title="บันทึกการต่ออายุใบรับรอง (Recertification)"
        description={
          renewTarget
            ? `${renewTarget.employeeName} — ${renewTarget.certName} (${renewTarget.issuer})`
            : undefined
        }
        size="md"
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setRenewTarget(null)}>
              ยกเลิก
            </Button>
            <Button
              variant="primary"
              leftIcon={<CheckCircle2 className="h-4 w-4" />}
              onClick={handleConfirmRenew}
            >
              ยืนยันการต่ออายุ
            </Button>
          </div>
        }
      >
        {renewTarget && (
          <div className="space-y-4 text-xs">
            <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-3 text-amber-900">
              <div className="font-semibold">ข้อมูลรอบเดิม:</div>
              <div className="mt-1">
                วันหมดอายุเดิม: <strong>{renewTarget.expiryDate}</strong> | เลขที่ Credential:{" "}
                <span className="font-mono">{renewTarget.credentialNo}</span>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Input
                label="วันที่ต่ออายุรอบใหม่"
                value={renewIssueDate}
                onChange={(e) => setRenewIssueDate(e.target.value)}
              />
              <Input
                label="วันหมดอายุรอบใหม่ (+3 ปี)"
                value={renewExpiryDate}
                onChange={(e) => setRenewExpiryDate(e.target.value)}
              />
            </div>

            <Input
              label="เลขที่ใบรับรองรอบใหม่ (หากมีการเปลี่ยนแปลง)"
              value={renewCredentialNo}
              onChange={(e) => setRenewCredentialNo(e.target.value)}
            />

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#334155]">
                หมายเหตุการต่ออายุ / เกณฑ์ที่ผ่าน
              </label>
              <textarea
                rows={2}
                value={renewNotes}
                onChange={(e) => setRenewNotes(e.target.value)}
                placeholder="เช่น ผ่านการสอบ Recertification คะแนน 85% หรือสะสม PDU/CPE ครบถ้วน..."
                className="w-full rounded-xl border border-[#E2E8F0] p-3 text-xs text-[#1E293B] focus:border-[#2563EB] focus:outline-hidden"
              />
            </div>
          </div>
        )}
      </Modal>

      {/* ------------------------------------------------------------- */}
      {/* Detail View Modal                                             */}
      {/* ------------------------------------------------------------- */}
      <Modal
        open={Boolean(detailTarget)}
        onClose={() => setDetailTarget(null)}
        title="รายละเอียดใบรับรองวิชาชีพ"
        description={
          detailTarget
            ? `${detailTarget.employeeName} (${detailTarget.employeeCode}) — ${detailTarget.department}`
            : undefined
        }
        size="md"
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setDetailTarget(null)}>
              ปิดหน้าต่าง
            </Button>
            {detailTarget && (
              <Button
                variant="primary"
                leftIcon={<Pencil className="h-3.5 w-3.5" />}
                onClick={() => {
                  const item = detailTarget;
                  setDetailTarget(null);
                  openEditModal(item);
                }}
              >
                แก้ไขข้อมูล
              </Button>
            )}
          </div>
        }
      >
        {detailTarget && (
          <div className="space-y-4 text-xs">
            {/* Header info */}
            <div className="rounded-xl border border-[#EEF2F6] bg-[#F8FAFC] p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-[#1E293B] text-sm">
                  {detailTarget.certName}
                </span>
                <Badge variant={CERT_STATUS_META[detailTarget.status].variant}>
                  {CERT_STATUS_META[detailTarget.status].label}
                </Badge>
              </div>
              <div className="text-[#64748B]">
                สถาบันผู้ออก: <strong className="text-[#1E293B]">{detailTarget.issuer}</strong>
                {detailTarget.certType && ` (${detailTarget.certType})`}
              </div>
            </div>

            {/* Grid properties */}
            <div className="rounded-xl border border-[#E2E8F0] p-4 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <span className="text-[#64748B] block">หมวดทักษะ:</span>
                  <div className="font-semibold text-[#1E293B] mt-0.5">{detailTarget.skillTag}</div>
                </div>
                <div>
                  <span className="text-[#64748B] block">สมรรถนะที่เชื่อมโยง:</span>
                  <div className="font-semibold text-[#2563EB] mt-0.5">
                    {detailTarget.mappedCompetency || "ไม่ได้ระบุ"}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2 border-t border-[#EEF2F6]">
                <div>
                  <span className="text-[#64748B] block">วันที่ออกใบรับรอง:</span>
                  <div className="font-medium text-[#1E293B] mt-0.5">{detailTarget.issueDate}</div>
                </div>
                <div>
                  <span className="text-[#64748B] block">วันหมดอายุ:</span>
                  <div className="font-semibold text-[#1E293B] mt-0.5">
                    {detailTarget.isLifetime ? "ตลอดชีพ" : detailTarget.expiryDate}
                  </div>
                </div>
              </div>

              <div className="pt-2 border-t border-[#EEF2F6]">
                <span className="text-[#64748B] block">เลขที่ใบรับรอง (Credential ID):</span>
                <div className="font-mono font-semibold text-[#1E293B] mt-0.5">
                  {detailTarget.credentialNo}
                </div>
              </div>

              {detailTarget.credentialUrl && (
                <div className="pt-2 border-t border-[#EEF2F6]">
                  <span className="text-[#64748B] block">ลิงก์ตรวจสอบออนไลน์:</span>
                  <a
                    href={detailTarget.credentialUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[#2563EB] font-medium hover:underline mt-0.5"
                  >
                    <span>{detailTarget.credentialUrl}</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              )}

              {detailTarget.attachmentName && (
                <div className="pt-2 border-t border-[#EEF2F6]">
                  <span className="text-[#64748B] block">ไฟล์แนบหลักฐาน:</span>
                  <div className="mt-1 inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1.5 font-mono text-[11px] text-[#475569]">
                    <FileText className="h-3.5 w-3.5 text-[#2563EB]" />
                    <span>{detailTarget.attachmentName}</span>
                  </div>
                </div>
              )}

              <div className="pt-2 border-t border-[#EEF2F6] flex items-center justify-between text-[#64748B]">
                <span>
                  ตรวจสอบโดย: <strong>{detailTarget.verifiedBy ?? "เจ้าหน้าที่ HR"}</strong>
                </span>
                <span>{detailTarget.verifiedDate ? `เมื่อ ${detailTarget.verifiedDate}` : ""}</span>
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* ------------------------------------------------------------- */}
      {/* Delete Confirmation Modal                                     */}
      {/* ------------------------------------------------------------- */}
      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="ยืนยันการลบประวัติใบรับรอง"
        size="sm"
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>
              ยกเลิก
            </Button>
            <Button variant="danger" onClick={handleConfirmDelete}>
              ยืนยันการลบ
            </Button>
          </div>
        }
      >
        {deleteTarget && (
          <div className="space-y-2 text-xs text-[#475569]">
            <p>
              คุณต้องการลบรายการใบรับรอง <strong>{deleteTarget.certName}</strong> ของ{" "}
              <strong>{deleteTarget.employeeName}</strong> ใช่หรือไม่?
            </p>
            <p className="text-[#94A3B8]">
              การลบรายการนี้จะมีผลต่อประวัติหลักฐานทักษะและคะแนนการประเมินสมรรถนะที่เชื่อมโยง
            </p>
          </div>
        )}
      </Modal>
    </div>
  );
}
