import type {
  PotentialAssessmentItem,
  TalentPoolItem,
} from "@/data/mock/talentManagement";
import type {
  ReadinessAssessmentItem,
  SuccessorItem,
} from "@/data/mock/successionData";

/**
 * Talent & Succession Service — centralizes potential-to-pool and
 * readiness-to-successor synchronization rules.
 */
export const talentService = {
  syncPoolFromPotentials(
    pool: TalentPoolItem[],
    potentials: PotentialAssessmentItem[]
  ): TalentPoolItem[] {
    return pool.map((t) => {
      const matched = potentials.find(
        (p) => p.employeeCode === t.employeeCode && p.status === "assessed"
      );
      if (!matched) return t;
      const avg =
        (matched.learningAgility +
          matched.leadershipDrive +
          matched.strategicThinking) /
        3;
      const nextPotScore: 1 | 2 | 3 = avg >= 4.2 ? 3 : avg >= 3.5 ? 2 : 1;
      return { ...t, potential: nextPotScore };
    });
  },

  syncSuccessorsFromReadiness(
    successors: SuccessorItem[],
    readinessList: ReadinessAssessmentItem[]
  ): SuccessorItem[] {
    return successors.map((s) => {
      const matched = readinessList.find(
        (r) =>
          r.candidateName === s.candidateName &&
          r.targetKeyPosition === s.targetKeyPosition
      );
      if (!matched) return s;
      const avg = Math.round(
        (matched.leadershipScore +
          matched.experienceScore +
          matched.skillMatchScore) /
          3
      );
      return {
        ...s,
        readiness: matched.readiness,
        readinessScore: avg,
      };
    });
  },
};
