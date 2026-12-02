import type { EvaluationCycleItem } from "@/data/mock/pmsSetup";
import type {
  CalibrationItem,
  FinalGrade,
  PipRecordItem,
} from "@/data/mock/pmsReview";
import { settingsService } from "@/services/settingsService";

const VALID_GRADES: FinalGrade[] = ["A", "B+", "B", "C", "PIP"];

/**
 * PMS Business Logic Service — centralizes scoring grade calculation
 * (from Master Settings), cycle lock checks, and Calibration -> PIP escalation.
 */
export const pmsService = {
  resolveGrade(score: number): FinalGrade {
    const raw = settingsService.calculateGradeFromScore(score) as FinalGrade;
    return VALID_GRADES.includes(raw) ? raw : "B";
  },

  isCycleLocked(cycle?: EvaluationCycleItem): boolean {
    if (!cycle) return false;
    return cycle.status === "closed";
  },

  syncPipFromCalibration(
    calibrations: CalibrationItem[],
    pipRecords: PipRecordItem[]
  ): { nextPipRecords: PipRecordItem[]; addedCount: number } {
    const nextPipRecords = [...pipRecords];
    let addedCount = 0;

    calibrations.forEach((cal) => {
      if (cal.finalGrade !== "PIP") return;
      const exists = nextPipRecords.some(
        (p) => p.employeeCode === cal.employeeCode && p.status === "active"
      );
      if (exists) return;

      addedCount += 1;
      nextPipRecords.unshift({
        id: `PIP-${Date.now()}-${cal.employeeCode}`,
        code: `PIP-69-${String(nextPipRecords.length + 1).padStart(3, "0")}`,
        employeeCode: cal.employeeCode,
        employeeName: cal.employeeName,
        department: cal.department,
        position: cal.position,
        managerName: "หัวหน้างานต้นสังกัด",
        durationDays: 90,
        periodLabel: "รอบติดตาม 90 วัน",
        progressPct: 0,
        focusArea:
          cal.calibrationNote ||
          "ปรับปรุงผลการปฏิบัติงานตามแผนพัฒนาหลัง Calibration (เกรด PIP)",
        status: "active",
      });
    });

    return { nextPipRecords, addedCount };
  },
};
