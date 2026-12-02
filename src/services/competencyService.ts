import type {
  CompetencyAssessmentItem,
  PositionCompetencyItem,
} from "@/data/mock/competencyFramework";
import {
  INITIAL_EMPLOYEE_IDPS,
  INITIAL_IDP_ACTIVITIES,
  type EmployeeIdpItem,
  type IdpActivityItem,
} from "@/data/mock/idpData";
import { readRepoValue, writeRepoValue } from "@/repositories/localStorageRepo";

/**
 * Competency & Skill Gap Service — bridges Competency Assessment / Skill Gaps
 * directly into Individual Development Plans (IDP) and enforces referential integrity.
 */
export const competencyService = {
  canDeleteCompetency(
    compCode: string,
    compName: string,
    positions: PositionCompetencyItem[],
    assessments: CompetencyAssessmentItem[]
  ): { allowed: boolean; reason?: string } {
    const usedInPos = positions.some(
      (p) =>
        p.competencyCode === compCode ||
        p.competencyName.toLowerCase() === compName.toLowerCase()
    );
    if (usedInPos) {
      return {
        allowed: false,
        reason: `ไม่สามารถลบสมรรถนะ "${compName}" ได้ เนื่องจากผูกอยู่กับตำแหน่งงานใน Position Competency`,
      };
    }
    const usedInAssess = assessments.some(
      (a) =>
        a.competencyCode === compCode ||
        a.competencyName.toLowerCase() === compName.toLowerCase()
    );
    if (usedInAssess) {
      return {
        allowed: false,
        reason: `ไม่สามารถลบสมรรถนะ "${compName}" ได้ เนื่องจากมีประวัติการประเมินอยู่`,
      };
    }
    return { allowed: true };
  },

  routeToIdp(params: {
    employeeCode?: string;
    employeeName: string;
    department: string;
    position?: string;
    competencyName: string;
    recommendedTitle: string;
    currentLevel?: number;
    targetLevel?: number;
  }): { idpCode: string; createdNewPlan: boolean } {
    const plans = readRepoValue<EmployeeIdpItem[]>(
      "hrd_idp_plans_v1",
      INITIAL_EMPLOYEE_IDPS
    );
    const activities = readRepoValue<IdpActivityItem[]>(
      "hrd_idp_acts_v1",
      INITIAL_IDP_ACTIVITIES
    );

    let targetPlan = plans.find(
      (p) =>
        (params.employeeCode && p.employeeCode === params.employeeCode) ||
        p.employeeName.toLowerCase() === params.employeeName.toLowerCase()
    );
    let createdNewPlan = false;

    if (!targetPlan) {
      createdNewPlan = true;
      const nextCode = `IDP-2569-${String(plans.length + 1).padStart(3, "0")}`;
      targetPlan = {
        id: `IDP-${Date.now()}`,
        code: nextCode,
        employeeCode: params.employeeCode || `EMP-${Date.now().toString().slice(-4)}`,
        employeeName: params.employeeName,
        position: params.position || "พนักงาน",
        department: params.department,
        cycle: "2569",
        purpose: "skill-gap",
        competencyName: params.competencyName,
        currentLevel: params.currentLevel,
        targetLevel: params.targetLevel,
        focusGoal: `ปิดช่องว่างทักษะด้าน ${params.competencyName}`,
        managerName: "หัวหน้างานต้นสังกัด",
        activitiesCount: 0,
        progress: 0,
        status: "draft",
      };
    }

    const duplicateAct = activities.some(
      (a) =>
        a.idpCode === targetPlan!.code &&
        a.title.toLowerCase() === params.recommendedTitle.toLowerCase()
    );

    if (!duplicateAct) {
      const newAct: IdpActivityItem = {
        id: `ACT-${Date.now()}`,
        code: `ACT-${String(activities.length + 1).padStart(3, "0")}`,
        idpCode: targetPlan.code,
        employeeCode: targetPlan.employeeCode,
        employeeName: targetPlan.employeeName,
        department: targetPlan.department,
        competencyName: params.competencyName,
        title: params.recommendedTitle,
        method: "10-training",
        dueDate: "31 ธ.ค. 2569",
        estimatedHours: 12,
        progress: 0,
        status: "planned",
      };
      writeRepoValue("hrd_idp_acts_v1", [newAct, ...activities]);

      const nextPlans = createdNewPlan
        ? [{ ...targetPlan, activitiesCount: 1 }, ...plans]
        : plans.map((p) =>
            p.id === targetPlan!.id
              ? { ...p, activitiesCount: p.activitiesCount + 1 }
              : p
          );
      writeRepoValue("hrd_idp_plans_v1", nextPlans);
    } else if (createdNewPlan) {
      writeRepoValue("hrd_idp_plans_v1", [targetPlan, ...plans]);
    }

    return { idpCode: targetPlan.code, createdNewPlan };
  },
};
