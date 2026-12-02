import type { EmployeeCareerPlanItem } from "@/data/mock/careerPathData";
import { INITIAL_CALIBRATION_LIST, type CalibrationItem } from "@/data/mock/pmsReview";
import {
  INITIAL_COMPETENCY_ASSESSMENTS,
  type CompetencyAssessmentItem,
} from "@/data/mock/competencyFramework";
import { readRepoValue } from "@/repositories/localStorageRepo";

/**
 * Career Path Service — computes dynamic promotion readiness from live PMS
 * and Competency Assessment records.
 */
export const careerService = {
  computeEmployeeReadiness(plan: EmployeeCareerPlanItem, live = true): number {
    const calibrations = readRepoValue<CalibrationItem[]>(
      "hrd_pms_cal_v1",
      INITIAL_CALIBRATION_LIST,
      live
    );
    const assessments = readRepoValue<CompetencyAssessmentItem[]>(
      "hrd_cmp_assess_v1",
      INITIAL_COMPETENCY_ASSESSMENTS,
      live
    );

    const empCal = calibrations.find(
      (c) =>
        c.employeeCode === plan.employeeCode ||
        c.employeeName.toLowerCase() === plan.employeeName.toLowerCase()
    );
    const empAssessments = assessments.filter(
      (a) =>
        (a.employeeCode === plan.employeeCode ||
          a.employeeName.toLowerCase() === plan.employeeName.toLowerCase()) &&
        a.actualLevel !== null
    );

    if (!empCal && empAssessments.length === 0) {
      return plan.readiness;
    }

    let score = 0;
    let weightSum = 0;

    if (empCal) {
      const pmsPct = Math.min(100, Math.round((empCal.rawTotal / 5) * 100));
      score += pmsPct * 0.5;
      weightSum += 0.5;
    }

    if (empAssessments.length > 0) {
      const avgRatio =
        empAssessments.reduce(
          (sum, a) => sum + Math.min(1, (a.actualLevel ?? 0) / Math.max(1, a.targetLevel)),
          0
        ) / empAssessments.length;
      score += Math.round(avgRatio * 100) * 0.5;
      weightSum += 0.5;
    }

    return weightSum > 0 ? Math.min(100, Math.round(score / weightSum)) : plan.readiness;
  },
};
