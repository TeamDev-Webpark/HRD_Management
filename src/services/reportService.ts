import {
  PERF_REPORT_ROWS,
  TRAINING_BUDGET_ROWS,
  TRAINING_REPORT_ROWS,
} from "@/data/mock/hrdReportsPart1";
import {
  CERTIFICATE_REPORT_ROWS,
  IDP_REPORT_ROWS,
  SKILL_GAP_REPORT_ROWS,
  TALENT_SUCCESSION_REPORT_ROWS,
} from "@/data/mock/hrdReportsPart2";
import { INITIAL_CALIBRATION_LIST, type CalibrationItem } from "@/data/mock/pmsReview";
import { INITIAL_TRAINING_RESULTS, type TrainingResultItem } from "@/data/mock/trainingOperations";
import { INITIAL_BUDGET_ALLOCATIONS, type TrainingBudgetItem } from "@/data/mock/trainingResources";
import { INITIAL_SKILL_GAPS, type SkillGapItem } from "@/data/mock/skillAnalytics";
import { INITIAL_EMPLOYEE_IDPS, type EmployeeIdpItem } from "@/data/mock/idpData";
import { INITIAL_KEY_POSITIONS, type KeyPositionItem } from "@/data/mock/successionData";
import { INITIAL_LMS_CERTIFICATES, type LmsCertificateItem } from "@/data/mock/lmsAssessment";
import { readRepoValue } from "@/repositories/localStorageRepo";

export const INITIAL_IDP_PLANS_FALLBACK = INITIAL_EMPLOYEE_IDPS;

export function getLiveIdpStats(live = true) {
  const plans = readRepoValue<EmployeeIdpItem[]>(
    "hrd_idp_plans_v1",
    INITIAL_EMPLOYEE_IDPS,
    live
  );
  const avgProgress =
    plans.length > 0
      ? Math.round(plans.reduce((s, p) => s + p.progress, 0) / plans.length)
      : 0;
  return { totalPlans: plans.length, avgProgress };
}

/**
 * Report Aggregation Service — single source of truth so KPI Cards,
 * Report Tables, and Executive Summary Export Preview always match 100%.
 */
export const reportService = {
  getPerformanceReportRows(live = true) {
    const liveCals = readRepoValue<CalibrationItem[]>(
      "hrd_pms_cal_v1",
      INITIAL_CALIBRATION_LIST,
      live
    );
    return PERF_REPORT_ROWS.map((row) => {
      const deptCals = liveCals.filter((c) => c.department === row.department);
      if (deptCals.length === 0) return row;
      const initDeptCals = INITIAL_CALIBRATION_LIST.filter(
        (c) => c.department === row.department
      );
      const liveAvg = deptCals.reduce((s, c) => s + c.rawTotal, 0) / deptCals.length;
      const initAvg =
        initDeptCals.length > 0
          ? initDeptCals.reduce((s, c) => s + c.rawTotal, 0) / initDeptCals.length
          : liveAvg;
      const delta = liveAvg - initAvg;
      if (Math.abs(delta) < 0.001) return row;
      return {
        ...row,
        avgScore: Number(Math.min(5, Math.max(1, row.avgScore + delta)).toFixed(2)),
      };
    });
  },

  getBudgetReportRows(live = true) {
    const liveBudgets = readRepoValue<TrainingBudgetItem[]>(
      "hrd_trn_budgets_v1",
      INITIAL_BUDGET_ALLOCATIONS,
      live
    );
    return TRAINING_BUDGET_ROWS.map((row) => {
      const liveRow = liveBudgets.find((b) => b.department === row.department);
      if (!liveRow) return row;
      const init = INITIAL_BUDGET_ALLOCATIONS.find(
        (b) => b.department === row.department
      );
      const allocDelta = init ? liveRow.allocated - init.allocated : 0;
      const committedDelta = init ? liveRow.committed - init.committed : 0;
      const spentDelta = init ? liveRow.spent - init.spent : 0;
      return {
        ...row,
        allocated: Math.max(0, row.allocated + allocDelta),
        reserved: Math.max(0, row.reserved + committedDelta),
        spent: Math.max(0, row.spent + spentDelta),
      };
    });
  },

  getSkillGapReportRows(live = true) {
    const liveGaps = readRepoValue<SkillGapItem[]>(
      "hrd_cmp_gaps_v1",
      INITIAL_SKILL_GAPS,
      live
    );
    return SKILL_GAP_REPORT_ROWS.map((row) => {
      const deptGaps = liveGaps.filter((g) => g.department === row.department);
      const initDeptGaps = INITIAL_SKILL_GAPS.filter(
        (g) => g.department === row.department
      );
      const extraClosed =
        deptGaps.filter((g) => g.status === "closed").length -
        initDeptGaps.filter((g) => g.status === "closed").length;
      if (extraClosed === 0) return row;
      return {
        ...row,
        closedGaps: Math.max(0, Math.min(row.totalGaps, row.closedGaps + extraClosed)),
      };
    });
  },

  getIdpReportRows(live = true) {
    const liveIdps = readRepoValue<EmployeeIdpItem[]>(
      "hrd_idp_plans_v1",
      INITIAL_EMPLOYEE_IDPS,
      live
    );
    return IDP_REPORT_ROWS.map((row) => {
      const deptPlans = liveIdps.filter((p) => p.department === row.department);
      const initDeptPlans = INITIAL_EMPLOYEE_IDPS.filter(
        (p) => p.department === row.department
      );
      if (deptPlans.length === 0 || initDeptPlans.length === 0) return row;
      const liveAvg =
        deptPlans.reduce((s, p) => s + p.progress, 0) / deptPlans.length;
      const initAvg =
        initDeptPlans.reduce((s, p) => s + p.progress, 0) / initDeptPlans.length;
      const delta = Math.round(liveAvg - initAvg);
      if (delta === 0) return row;
      return {
        ...row,
        avgProgress: Math.min(100, Math.max(0, row.avgProgress + delta)),
      };
    });
  },

  getCertificateReportRows(live = true) {
    const liveCerts = readRepoValue<LmsCertificateItem[]>(
      "hrd_lms_certs_v1",
      INITIAL_LMS_CERTIFICATES,
      live
    );
    const extraValid = Math.max(
      0,
      liveCerts.filter((c) => c.status === "valid").length -
        INITIAL_LMS_CERTIFICATES.filter((c) => c.status === "valid").length
    );
    if (extraValid === 0) return CERTIFICATE_REPORT_ROWS;
    return CERTIFICATE_REPORT_ROWS.map((row, idx) =>
      idx === 0
        ? {
            ...row,
            issuedCount: row.issuedCount + extraValid,
            validCount: row.validCount + extraValid,
          }
        : row
    );
  },

  getExecutiveSummaryRows(exportDept: string, live = true) {
    const filterByDept = <T extends { department?: string }>(list: T[]) =>
      exportDept === "all" ? list : list.filter((r) => r.department === exportDept);

    // 1. Performance (exact same weighted formula as PerformanceReportPanel & KPI Cards)
    const perfList = filterByDept(this.getPerformanceReportRows(live));
    const totalHC = perfList.reduce((a, r) => a + r.headcount, 0);
    const totalEval = perfList.reduce((a, r) => a + r.evaluatedCount, 0);
    const perfRate = totalHC > 0 ? Math.round((totalEval / totalHC) * 100) : 0;
    const weightedPerfScore = perfList.reduce(
      (a, r) => a + r.avgScore * r.evaluatedCount,
      0
    );
    const avgPerfScore =
      totalEval > 0 ? (weightedPerfScore / totalEval).toFixed(2) : "0.00";

    // 2. Training
    const liveResults = readRepoValue<TrainingResultItem[]>(
      "hrd_trn_results_v1",
      INITIAL_TRAINING_RESULTS,
      live
    );
    const extraPassed = Math.max(
      0,
      liveResults.filter((r) => r.status === "passed").length -
        INITIAL_TRAINING_RESULTS.filter((r) => r.status === "passed").length
    );
    const trainCompleted =
      TRAINING_REPORT_ROWS.reduce((a, r) => a + r.completed, 0) + extraPassed;

    // 3. Budget (exact same rows as TrainingBudgetReportPanel & KPI Cards)
    const budgetList = filterByDept(this.getBudgetReportRows(live));
    const budgetAlloc = budgetList.reduce((a, r) => a + r.allocated, 0);
    const budgetSpent = budgetList.reduce((a, r) => a + r.spent, 0);

    // 4. Skill Gap
    const gapList = filterByDept(this.getSkillGapReportRows(live));
    const totalGaps = gapList.reduce((a, r) => a + r.totalGaps, 0);
    const closedGaps = gapList.reduce((a, r) => a + r.closedGaps, 0);
    const gapCloseRate =
      totalGaps > 0 ? Math.min(100, Math.round((closedGaps / totalGaps) * 100)) : 0;

    // 5. IDP (exact same rows & formula as IdpReportPanel & KPI Cards)
    const idpList = filterByDept(this.getIdpReportRows(live));
    const avgIdp =
      idpList.length > 0
        ? Math.round(
            idpList.reduce((a, r) => a + r.avgProgress, 0) / idpList.length
          )
        : 0;

    // 6. Talent & Succession
    const talentList = filterByDept(TALENT_SUCCESSION_REPORT_ROWS);
    const liveKeyPos = filterByDept(
      readRepoValue<KeyPositionItem[]>(
        "hrd_tal_keypos_v1",
        INITIAL_KEY_POSITIONS,
        live
      )
    );
    const keyPos =
      talentList.reduce((a, r) => a + r.keyPositions, 0) +
      Math.max(0, liveKeyPos.length - filterByDept(INITIAL_KEY_POSITIONS).length);
    const coveredPos = talentList.reduce((a, r) => a + r.coveredPositions, 0);
    const coverageRate =
      keyPos > 0 ? Math.min(100, Math.round((coveredPos / keyPos) * 100)) : 0;

    // 7. Certificates
    const certValid = this.getCertificateReportRows(live).reduce(
      (a, r) => a + r.validCount,
      0
    );

    return [
      {
        key: "performance" as const,
        label: "Performance",
        metric: "อัตราประเมินครบถ้วน / คะแนนเฉลี่ย",
        value: `${perfRate}% (${avgPerfScore}/5.0)`,
      },
      {
        key: "training" as const,
        label: "Training",
        metric: "ผู้เรียนจบหลักสูตรรวม",
        value: `${trainCompleted.toLocaleString("th-TH")} คน`,
      },
      {
        key: "budget" as const,
        label: "Training Budget",
        metric: "งบจัดสรร / ใช้จ่ายจริง",
        value: `${budgetAlloc.toLocaleString("th-TH")} / ${budgetSpent.toLocaleString("th-TH")} บาท`,
      },
      {
        key: "skill-gap" as const,
        label: "Skill Gap",
        metric: "อัตราการปิดช่องว่างทักษะ",
        value: `${gapCloseRate}% (${closedGaps}/${totalGaps})`,
      },
      {
        key: "idp" as const,
        label: "IDP",
        metric: "ความคืบหน้าแผน IDP เฉลี่ย",
        value: `${avgIdp}%`,
      },
      {
        key: "talent-succession" as const,
        label: "Talent & Succession",
        metric: "ความครอบคลุมตำแหน่งสำคัญ",
        value: `${coverageRate}% (${coveredPos}/${keyPos})`,
      },
      {
        key: "certificates" as const,
        label: "Certificates",
        metric: "ใบรับรองที่ใช้งานได้ทั้งหมด",
        value: `${certValid.toLocaleString("th-TH")} ใบ`,
      },
    ];
  },
};
