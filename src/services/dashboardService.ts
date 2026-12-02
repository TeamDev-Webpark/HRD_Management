import {
  BRANCH_SHARE,
  DASHBOARD_KPI_BY_DEPARTMENT,
  DASHBOARD_PERIOD_PRESETS,
} from "@/data/mock/dashboardKpi";
import {
  MONTHLY_TRAINING_BARS,
  PERFORMANCE_DONUT_SLICES,
  QUARTERLY_TRAINING_BARS,
} from "@/data/mock/dashboardCharts";
import { INITIAL_CALIBRATION_LIST, type CalibrationItem } from "@/data/mock/pmsReview";
import { INITIAL_IDP_PLANS_FALLBACK, getLiveIdpStats } from "@/services/reportService";
import { INITIAL_TRAINING_RESULTS, type TrainingResultItem } from "@/data/mock/trainingOperations";
import { INITIAL_BUDGET_ALLOCATIONS, type TrainingBudgetItem } from "@/data/mock/trainingResources";
import { INITIAL_LEARNING_PROGRESS, type LearningProgressItem } from "@/data/mock/lmsAssessment";
import { readRepoValue } from "@/repositories/localStorageRepo";
import { hrmService } from "@/services/hrmService";

/**
 * Dashboard Aggregation Service — computes KPIs from HRM Reference and
 * live module repositories (Training, Budget, LMS, IDP) instead of pure hardcodes.
 */
export const dashboardService = {
  computeKpiStats(params: {
    department: string;
    branch: string;
    period: string;
    live?: boolean;
  }) {
    const { department, branch, period, live = true } = params;
    const base =
      DASHBOARD_KPI_BY_DEPARTMENT[department] ?? DASHBOARD_KPI_BY_DEPARTMENT.all;
    const preset =
      DASHBOARD_PERIOD_PRESETS.find((p) => p.value === period) ??
      DASHBOARD_PERIOD_PRESETS[0];
    const branchShare = BRANCH_SHARE[branch] ?? 1;
    const periodMultiplier = preset.multiplier;

    // 1. Total Employees from HRM Reference when viewing all departments
    const hrmTotal =
      department === "all"
        ? hrmService.getTotalHeadcount(live)
        : base.totalEmployees;
    const totalEmployees = Math.max(8, Math.round(hrmTotal * branchShare));

    // 2. Live Training Results & Budget Delta
    const liveResults = readRepoValue<TrainingResultItem[]>(
      "hrd_trn_results_v1",
      INITIAL_TRAINING_RESULTS,
      live
    );
    const liveBudgets = readRepoValue<TrainingBudgetItem[]>(
      "hrd_trn_budgets_v1",
      INITIAL_BUDGET_ALLOCATIONS,
      live
    );
    const liveLms = readRepoValue<LearningProgressItem[]>(
      "hrd_lms_progress_v1",
      INITIAL_LEARNING_PROGRESS,
      live
    );

    const extraTrainingHours = Math.max(
      0,
      liveResults.reduce((s, r) => s + r.trainingHours, 0) -
        INITIAL_TRAINING_RESULTS.reduce((s, r) => s + r.trainingHours, 0)
    );

    const liveBudgetAllocated = liveBudgets.reduce((s, b) => s + b.allocated, 0);
    const initialBudgetAllocated = INITIAL_BUDGET_ALLOCATIONS.reduce(
      (s, b) => s + b.allocated,
      0
    );
    const liveBudgetSpent = liveBudgets.reduce(
      (s, b) => s + b.spent + b.committed,
      0
    );
    const initialBudgetSpent = INITIAL_BUDGET_ALLOCATIONS.reduce(
      (s, b) => s + b.spent + b.committed,
      0
    );

    const budgetAllocDelta =
      department === "all" ? liveBudgetAllocated - initialBudgetAllocated : 0;
    const budgetUsedDelta =
      department === "all" ? liveBudgetSpent - initialBudgetSpent : 0;

    const hours = Math.max(
      60,
      Math.round((base.totalTrainingHours + extraTrainingHours) * branchShare * periodMultiplier)
    );
    const avgHours = Number((hours / totalEmployees).toFixed(1));
    const budgetUsed = Math.max(
      0,
      Math.round((base.budgetUsed + budgetUsedDelta) * branchShare * periodMultiplier)
    );
    const budgetAllocated = Math.max(
      1,
      Math.round((base.budgetAllocated + budgetAllocDelta) * branchShare * periodMultiplier)
    );
    const budgetPercent = Math.round((budgetUsed / budgetAllocated) * 1000) / 10;

    // 3. Completion Rate incorporates live LMS completion shifts
    const lmsCompleted = liveLms.filter((p) => p.status === "completed").length;
    const initialLmsCompleted = INITIAL_LEARNING_PROGRESS.filter(
      (p) => p.status === "completed"
    ).length;
    const lmsShift = (lmsCompleted - initialLmsCompleted) * 0.5;

    const completionAdjust =
      (branch === "hq" ? 1.4 : branch === "cnx" ? -1.1 : branch === "ryg" ? -0.6 : 0) +
      lmsShift;

    const trainingCompletionRate = Number(
      Math.min(99, Math.max(65, base.trainingCompletionRate + completionAdjust)).toFixed(1)
    );

    const idpStats = getLiveIdpStats(live);
    const idpFallbackCount = INITIAL_IDP_PLANS_FALLBACK.length;

    return {
      ...base,
      totalEmployees,
      hours,
      avgHours,
      budgetUsed,
      budgetAllocated,
      budgetPercent,
      trainingCompletionRate,
      liveIdpCount: idpStats.totalPlans || idpFallbackCount,
      liveIdpAvgProgress: idpStats.avgProgress,
    };
  },

  computeTrainingBars(range: "monthly" | "quarterly", scale: number, live = true) {
    const raw = range === "monthly" ? MONTHLY_TRAINING_BARS : QUARTERLY_TRAINING_BARS;
    const liveResults = readRepoValue<TrainingResultItem[]>(
      "hrd_trn_results_v1",
      INITIAL_TRAINING_RESULTS,
      live
    );
    const extraLmsHours = Math.max(
      0,
      liveResults
        .filter((r) => r.sessionCode === "E-LEARNING")
        .reduce((s, r) => s + r.trainingHours, 0) -
        INITIAL_TRAINING_RESULTS.filter((r) => r.sessionCode === "E-LEARNING").reduce(
          (s, r) => s + r.trainingHours,
          0
        )
    );

    const barData = raw.map((point, idx) => ({
      label: point.label,
      classroomHours: Math.max(20, Math.round(point.classroomHours * scale)),
      lmsHours:
        Math.max(15, Math.round(point.lmsHours * scale)) +
        (idx === raw.length - 1 ? extraLmsHours : 0),
    }));

    const baseMax = range === "monthly" ? 3000 : 5600;
    const baseTarget = range === "monthly" ? 2400 : 4500;
    const maxTotal = Math.max(200, Math.round((baseMax * scale) / 50) * 50);
    const targetValue = Math.max(150, Math.round((baseTarget * scale) / 50) * 50);
    const yTicks = [maxTotal, Math.round(maxTotal * 0.66), Math.round(maxTotal * 0.33)];

    return { barData, maxTotal, targetValue, yTicks };
  },

  computePerformanceDonut(scale: number, live = true) {
    const liveCals = readRepoValue<CalibrationItem[]>(
      "hrd_pms_cal_v1",
      INITIAL_CALIBRATION_LIST,
      live
    );
    const gradeDelta = (grade: string) =>
      liveCals.filter((c) => c.finalGrade === grade).length -
      INITIAL_CALIBRATION_LIST.filter((c) => c.finalGrade === grade).length;

    return PERFORMANCE_DONUT_SLICES.map((slice) => ({
      ...slice,
      count: Math.max(1, Math.round(slice.count * scale) + gradeDelta(slice.grade)),
    }));
  },
};
