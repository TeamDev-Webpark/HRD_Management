import {
  INITIAL_TRAINING_RESULTS,
  type TrainingResultItem,
} from "@/data/mock/trainingOperations";
import { INITIAL_ELEARNING_COURSES, type ElearningCourseCardItem } from "@/data/mock/elearningCurriculum";
import {
  INITIAL_EMPLOYEE_IDPS,
  INITIAL_IDP_ACTIVITIES,
  type EmployeeIdpItem,
  type IdpActivityItem,
} from "@/data/mock/idpData";
import { readRepoValue, writeRepoValue } from "@/repositories/localStorageRepo";
import { settingsService } from "@/services/settingsService";
import { formatCurrentThaiDate } from "@/utils/thaiDate";

/**
 * LMS Business Logic Service — bridges E-Learning completion & certificates
 * with HRD Training History / Results and Master Certificate Settings.
 */
export const lmsService = {
  buildCertificateCode(existingCount: number): string {
    const cfg = settingsService.getCertificateConfig();
    const prefix = cfg.prefix?.trim() || "CERT-2569";
    return `${prefix}-${String(490 + existingCount).padStart(4, "0")}`;
  },

  shouldAutoIssueCertificate(score: number): boolean {
    const cfg = settingsService.getCertificateConfig();
    return cfg.autoIssue && score >= cfg.minPassScore;
  },

  syncCompletionToTrainingHistory(params: {
    employeeCode: string;
    employeeName: string;
    department: string;
    courseTitle: string;
    score: number;
    passed: boolean;
  }): void {
    if (!params.passed) return;

    const elearningCourses = readRepoValue<ElearningCourseCardItem[]>(
      "hrd_lms_elearning_v1",
      INITIAL_ELEARNING_COURSES
    );
    const matchedCourse = elearningCourses.find(
      (c) => c.name.toLowerCase() === params.courseTitle.toLowerCase()
    );
    const durationHours = matchedCourse?.durationHours ?? 4;

    const currentResults = readRepoValue<TrainingResultItem[]>(
      "hrd_trn_results_v1",
      INITIAL_TRAINING_RESULTS
    );

    const alreadyRecorded = currentResults.some(
      (r) =>
        r.employeeCode === params.employeeCode &&
        r.courseTitle.toLowerCase() === params.courseTitle.toLowerCase()
    );
    if (alreadyRecorded) return;

    const newResult: TrainingResultItem = {
      id: `RES-LMS-${Date.now()}`,
      code: `LMS-${String(currentResults.length + 1).padStart(3, "0")}`,
      employeeCode: params.employeeCode,
      employeeName: params.employeeName,
      department: params.department,
      courseTitle: params.courseTitle,
      sessionCode: "E-LEARNING",
      completedDate: formatCurrentThaiDate(),
      trainingHours: durationHours,
      preTestScore: Math.max(50, params.score - 15),
      postTestScore: params.score,
      satisfaction: 4.8,
      certificateIssued: this.shouldAutoIssueCertificate(params.score),
      status: "passed",
    };

    writeRepoValue("hrd_trn_results_v1", [newResult, ...currentResults]);

    // Sync matching IDP Activity to done and recalculate IDP plan progress
    const activities = readRepoValue<IdpActivityItem[]>(
      "hrd_idp_acts_v1",
      INITIAL_IDP_ACTIVITIES
    );
    let idpUpdated = false;
    const nextActivities = activities.map((act) => {
      const sameEmp =
        !act.employeeCode || act.employeeCode === params.employeeCode;
      const sameCourse =
        act.title.toLowerCase().includes(params.courseTitle.toLowerCase()) ||
        params.courseTitle.toLowerCase().includes(act.title.toLowerCase());
      if (sameEmp && sameCourse && act.status !== "done") {
        idpUpdated = true;
        return {
          ...act,
          progress: 100,
          status: "done" as const,
          evidenceNote: `สอบผ่านใน LMS (${params.score}%)`,
        };
      }
      return act;
    });

    if (idpUpdated) {
      writeRepoValue("hrd_idp_acts_v1", nextActivities);
      const plans = readRepoValue<EmployeeIdpItem[]>(
        "hrd_idp_plans_v1",
        INITIAL_EMPLOYEE_IDPS
      );
      const nextPlans = plans.map((plan) => {
        const planActs = nextActivities.filter((a) => a.idpCode === plan.code);
        if (planActs.length === 0) return plan;
        const avgProgress = Math.round(
          planActs.reduce((s, a) => s + a.progress, 0) / planActs.length
        );
        return {
          ...plan,
          progress: avgProgress,
          status: avgProgress >= 100 ? ("completed" as const) : plan.status,
        };
      });
      writeRepoValue("hrd_idp_plans_v1", nextPlans);
    }
  },
};
