"use client";

import { useState } from "react";
import { Pencil, Plus, RotateCcw } from "lucide-react";
import {
  Badge,
  Button,
  Input,
  Modal,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableHeader,
  TableRow,
  Tooltip,
} from "@/components/ui";
import type { ScoringCriterion } from "@/data/mock/hrdSettings";

interface ScoringCriteriaPanelProps {
  items: ScoringCriterion[];
  onChange: (items: ScoringCriterion[]) => void;
  onNotify: (message: string) => void;
}

export function ScoringCriteriaPanel({ items, onChange, onNotify }: ScoringCriteriaPanelProps) {
  const [initialSnapshot] = useState<ScoringCriterion[]>(() => items);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ScoringCriterion | null>(null);
  const [grade, setGrade] = useState("");
  const [label, setLabel] = useState("");
  const [minScore, setMinScore] = useState("");
  const [maxScore, setMaxScore] = useState("");
  const [desc, setDesc] = useState("");
  const [color, setColor] = useState("#2563EB");
  const [formError, setFormError] = useState("");

  const openCreate = () => {
    setEditing(null);
    setGrade("");
    setLabel("");
    setMinScore("0.00");
    setMaxScore("1.99");
    setDesc("");
    setColor("#64748B");
    setFormError("");
    setModalOpen(true);
  };

  const openEdit = (item: ScoringCriterion) => {
    setEditing(item);
    setGrade(item.grade);
    setLabel(item.label);
    setMinScore(String(item.minScore));
    setMaxScore(String(item.maxScore));
    setDesc(item.description);
    setColor(item.color);
    setFormError("");
    setModalOpen(true);
  };

  const handleSave = () => {
    const min = Number(minScore);
    const max = Number(maxScore);
    if (!grade.trim() || !label.trim()) {
      setFormError("กรุณากรอกรหัสเกรดและชื่อระดับผลงานให้ครบถ้วน");
      return;
    }
    if (Number.isNaN(min) || Number.isNaN(max) || min < 0 || max > 5 || min >= max) {
      setFormError("ช่วงคะแนนต้องอยู่ระหว่าง 0.00 ถึง 5.00 และคะแนนต่ำสุดต้องน้อยกว่าคะแนนสูงสุด");
      return;
    }

    if (editing) {
      onChange(
        items.map((item) =>
          item.id === editing.id
            ? {
                ...item,
                grade: grade.trim(),
                label: label.trim(),
                minScore: min,
                maxScore: max,
                description: desc.trim(),
                color,
              }
            : item
        )
      );
      onNotify(`อัปเดตเกณฑ์เกรด ${grade.trim()} เรียบร้อยแล้ว`);
    } else {
      const created: ScoringCriterion = {
        id: `SC-${Date.now()}`,
        grade: grade.trim(),
        label: label.trim(),
        minScore: min,
        maxScore: max,
        description: desc.trim() || "เกณฑ์การประเมินเพิ่มเติม",
        color,
        active: true,
      };
      onChange([...items, created]);
      onNotify(`เพิ่มเกณฑ์เกรด ${created.grade} เรียบร้อยแล้ว`);
    }
    setModalOpen(false);
  };

  const handleReset = () => {
    onChange(initialSnapshot);
    onNotify("คืนค่าเกณฑ์การให้คะแนนเป็นค่ามาตรฐานเรียบร้อยแล้ว");
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-base font-bold text-[#1E293B]">
            เกณฑ์การให้คะแนนผลการปฏิบัติงาน (Scoring Criteria)
          </h3>
          <p className="mt-0.5 text-xs text-[#94A3B8]">
            กำหนดช่วงคะแนนมาตรฐาน (เต็ม 5.00) สำหรับคำนวณเกรดและเชื่อมโยงกับ Calibration / 9-Box Grid
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
            onClick={handleReset}
          >
            คืนค่ามาตรฐาน
          </Button>
          <Button
            size="sm"
            leftIcon={<Plus className="h-4 w-4" />}
            onClick={openCreate}
          >
            เพิ่มเกณฑ์คะแนน
          </Button>
        </div>
      </div>

      <TableContainer className="rounded-xl border border-[#EEF2F6]">
        <Table>
          <TableHeader className="bg-[#F8FAFC]">
            <TableRow className="hover:bg-transparent">
              <TableHead className="w-24 pl-5 text-center">เกรด</TableHead>
              <TableHead className="w-56">ระดับผลงาน</TableHead>
              <TableHead className="w-40 text-center">ช่วงคะแนน</TableHead>
              <TableHead className="hidden md:table-cell">คำอธิบายเกณฑ์</TableHead>
              <TableHead className="w-24 pr-5 text-center">แก้ไข</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map((item) => (
              <TableRow key={item.id}>
                <TableCell className="py-3.5 pl-5 text-center">
                  <span
                    className="inline-flex h-8 min-w-11 items-center justify-center rounded-lg px-2.5 text-xs font-bold text-white shadow-2xs"
                    style={{ backgroundColor: item.color }}
                  >
                    {item.grade}
                  </span>
                </TableCell>
                <TableCell className="py-3.5 font-semibold text-[#1E293B]">{item.label}</TableCell>
                <TableCell className="py-3.5 text-center whitespace-nowrap">
                  <Badge variant="neutral" className="tabular-nums font-semibold text-[#1E293B]">
                    {item.minScore.toFixed(2)} – {item.maxScore.toFixed(2)}
                  </Badge>
                </TableCell>
                <TableCell className="hidden max-w-md py-3.5 text-xs text-[#64748B] md:table-cell">
                  {item.description}
                </TableCell>
                <TableCell className="py-3.5 pr-5 text-center">
                  <Tooltip content="ปรับเกณฑ์คะแนน">
                    <button
                      type="button"
                      onClick={() => openEdit(item)}
                      aria-label={`แก้ไขเกรด ${item.grade}`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#64748B] hover:bg-[#EFF6FF] hover:text-[#2563EB] cursor-pointer"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                  </Tooltip>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `แก้ไขเกณฑ์คะแนน — เกรด ${editing.grade}` : "เพิ่มเกณฑ์คะแนนใหม่"}
        footer={
          <>
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              ยกเลิก
            </Button>
            <Button onClick={handleSave}>บันทึกเกณฑ์คะแนน</Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="รหัสเกรด"
              required
              placeholder="เช่น S, A+, D"
              value={grade}
              onChange={(e) => setGrade(e.target.value)}
            />
            <Input
              label="ชื่อระดับผลงาน"
              required
              placeholder="เช่น ดีเยี่ยม"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="คะแนนต่ำสุด"
              required
              type="number"
              step="0.01"
              min={0}
              max={5}
              value={minScore}
              onChange={(e) => setMinScore(e.target.value)}
            />
            <Input
              label="คะแนนสูงสุด"
              required
              type="number"
              step="0.01"
              min={0}
              max={5}
              value={maxScore}
              onChange={(e) => setMaxScore(e.target.value)}
            />
          </div>
          <Input
            label="คำอธิบายเกณฑ์"
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
          />
          {formError && (
            <p className="rounded-lg bg-[#FEF2F2] px-3 py-2 text-xs font-medium text-[#DC2626]">
              {formError}
            </p>
          )}
        </div>
      </Modal>
    </div>
  );
}
