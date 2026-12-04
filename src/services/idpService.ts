import {
  INITIAL_COMPETENCY_ASSESSMENTS,
  type CompetencyAssessmentItem,
} from "@/data/mock/competencyFramework";
import { INITIAL_SKILL_GAPS, type SkillGapItem } from "@/data/mock/skillAnalytics";
import type {
  EmployeeIdpItem,
  IdpActivityItem,
  IdpActivityStatus,
  IdpTrackingItem,
} from "@/data/mock/idpData";
import { readRepoValue } from "@/repositories/localStorageRepo";

export interface DetectedEmployeeGap {
  source: string;
  competencyCode: string;
  name: string;
  current: number;
  target: number;
  course?: string;
}

/**
 * IDP Service — centralizes progress roll-up across tracking -> activities -> plans
 * and reads live Competency/Skill Gap data instead of static mock arrays.
 */
export const idpService = {
  rollupPlansFromActivities(
    plans: EmployeeIdpItem[],
    activities: IdpActivityItem[]
  ): EmployeeIdpItem[] {
    return plans.map((p) => {
      const linked = activities.filter((a) => a.idpCode === p.code);
      if (linked.length === 0) return p;
      const avgProg = Math.round(
        linked.reduce((acc, a) => acc + a.progress, 0) / linked.length
      );
      return {
        ...p,
        activitiesCount: linked.length,
        progress: avgProg,
        status: avgProg === 100 ? "completed" : p.status,
      };
    });
  },

  syncActivitiesFromTrackings(
    activities: IdpActivityItem[],
    trackings: IdpTrackingItem[]
  ): IdpActivityItem[] {
    return activities.map((act) => {
      const matched = trackings.find(
        (t) =>
          (t.activityCode && t.activityCode === act.code) ||
          (t.employeeName === act.employeeName && t.activityTitle === act.title)
      );
      if (!matched) return act;
      const status: IdpActivityStatus =
        matched.progress >= 100
          ? "done"
          : matched.progress > 0
            ? "in-progress"
            : "planned";
      return {
        ...act,
        progress: matched.progress,
        evidenceNote: matched.evidenceNote,
        status,
      };
    });
  },

  getLiveEmployeeGaps(
    employeeCode: string,
    useStorage = true
  ): DetectedEmployeeGap[] {
    const assessments = readRepoValue<CompetencyAssessmentItem[]>(
      "hrd_cmp_assess_v1",
      INITIAL_COMPETENCY_ASSESSMENTS,
      useStorage
    );
    const skillGaps = readRepoValue<SkillGapItem[]>(
      "hrd_cmp_gaps_v1",
      INITIAL_SKILL_GAPS,
      useStorage
    );

    const assessGaps: DetectedEmployeeGap[] = assessments
      .filter(
        (a) =>
          a.employeeCode === employeeCode &&
          a.actualLevel !== null &&
          a.actualLevel < a.targetLevel
      )
      .map((a) => ({
        source: "ผลประเมินสมรรถนะ",
        competencyCode: a.competencyCode ?? "",
        name: a.competencyName,
        current: a.actualLevel ?? 2,
        target: a.targetLevel,
        course: a.recommendedCourses?.[0],
      }));

    const analyticsGaps: DetectedEmployeeGap[] = skillGaps
      .filter((g) => g.employeeCode === employeeCode && g.status !== "closed")
      .map((g) => ({
        source: "Skill Gap Analysis",
        competencyCode: "",
        name: g.skillName,
        current: g.actualLevel,
        target: g.targetLevel,
        course: g.recommendedCourse,
      }));

    return [...assessGaps, ...analyticsGaps];
  },
};
