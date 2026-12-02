import {
  INITIAL_CERTIFICATE_CONFIG,
  INITIAL_COMPETENCY_LEVELS,
  INITIAL_COURSE_TYPES,
  INITIAL_DEVELOPMENT_TYPES,
  INITIAL_HRD_CATEGORIES,
  INITIAL_SCORING_CRITERIA,
  INITIAL_SKILL_LEVELS,
  INITIAL_WORKFLOW_RULES,
  type CertificateConfig,
  type MasterItem,
  type ScoringCriterion,
  type WorkflowRule,
} from "@/data/mock/hrdSettings";
import { readRepoValue } from "@/repositories/localStorageRepo";
import { INITIAL_COURSE_CATALOG, type CourseCatalogItem } from "@/data/mock/trainingPlanning";
import { INITIAL_COMPETENCY_DICTIONARY, type CompetencyDictItem } from "@/data/mock/competencyFramework";
import { INITIAL_IDP_ACTIVITIES, type IdpActivityItem } from "@/data/mock/idpData";

/**
 * HRD Master Settings Service — exposes active master data, scoring criteria,
 * certificate config, and workflow rules to all HRD modules.
 */
export const settingsService = {
  getCategories(): MasterItem[] {
    return readRepoValue("hrd_set_categories_v1", INITIAL_HRD_CATEGORIES).filter(
      (c) => c.active
    );
  },

  getCourseTypes(): MasterItem[] {
    return readRepoValue("hrd_set_course_types_v1", INITIAL_COURSE_TYPES).filter(
      (t) => t.active
    );
  },

  getCompetencyLevels(): MasterItem[] {
    return readRepoValue("hrd_set_comp_levels_v1", INITIAL_COMPETENCY_LEVELS).filter(
      (l) => l.active
    );
  },

  getSkillLevels(): MasterItem[] {
    return readRepoValue("hrd_set_skill_levels_v1", INITIAL_SKILL_LEVELS).filter(
      (l) => l.active
    );
  },

  getDevelopmentTypes(): MasterItem[] {
    return readRepoValue("hrd_set_dev_types_v1", INITIAL_DEVELOPMENT_TYPES).filter(
      (d) => d.active
    );
  },

  getScoringCriteria(): ScoringCriterion[] {
    return readRepoValue("hrd_set_scoring_v1", INITIAL_SCORING_CRITERIA).filter(
      (s) => s.active
    );
  },

  calculateGradeFromScore(score: number): string {
    const criteria = this.getScoringCriteria().sort((a, b) => b.minScore - a.minScore);
    const matched = criteria.find((c) => score >= c.minScore && score <= c.maxScore);
    if (matched) return matched.grade;
    if (score >= 4.5) return "A";
    if (score >= 3.75) return "B+";
    if (score >= 3.0) return "B";
    if (score >= 2.25) return "C";
    return "PIP";
  },

  getCertificateConfig(): CertificateConfig {
    return readRepoValue("hrd_set_cert_v1", INITIAL_CERTIFICATE_CONFIG);
  },

  getWorkflowRules(): WorkflowRule[] {
    return readRepoValue("hrd_set_workflows_v1", INITIAL_WORKFLOW_RULES).filter(
      (w) => w.active
    );
  },

  /**
   * Referential Integrity check before deleting a Master Item.
   */
  canDeleteMasterItem(
    group: "categories" | "course-types" | "development-types",
    itemName: string
  ): { allowed: boolean; reason?: string } {
    const normalized = itemName.trim().toLowerCase();
    if (group === "categories") {
      const courses = readRepoValue<CourseCatalogItem[]>("hrd_trn_courses_v1", INITIAL_COURSE_CATALOG);
      const usedInCourses = courses.some((c) => c.category.toLowerCase() === normalized);
      if (usedInCourses) {
        return { allowed: false, reason: `หมวดหมู่ "${itemName}" ถูกใช้งานอยู่ในคลังหลักสูตร Training` };
      }
      const comps = readRepoValue<CompetencyDictItem[]>("hrd_cmp_dict_v1", INITIAL_COMPETENCY_DICTIONARY);
      const usedInComp = comps.some((c) => (c.jobFamily ?? c.type).toLowerCase() === normalized);
      if (usedInComp) {
        return { allowed: false, reason: `หมวดหมู่ "${itemName}" ถูกใช้งานอยู่ในคลังสมรรถนะ` };
      }
    }
    if (group === "course-types") {
      const courses = readRepoValue<CourseCatalogItem[]>("hrd_trn_courses_v1", INITIAL_COURSE_CATALOG);
      if (courses.some((c) => c.courseType.toLowerCase() === normalized)) {
        return { allowed: false, reason: `ประเภทหลักสูตร "${itemName}" ถูกใช้งานอยู่ในคลังหลักสูตร` };
      }
    }
    if (group === "development-types") {
      const acts = readRepoValue<IdpActivityItem[]>("hrd_idp_acts_v1", INITIAL_IDP_ACTIVITIES);
      if (acts.some((a) => a.method.toLowerCase().includes(normalized))) {
        return { allowed: false, reason: `ประเภทการพัฒนา "${itemName}" ถูกใช้งานอยู่ในกิจกรรม IDP` };
      }
    }
    return { allowed: true };
  },
};
