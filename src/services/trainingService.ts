import type {
  AttendanceRecord,
  EnrollmentItem,
  TrainingResultItem,
  TrainingSessionItem,
} from "@/data/mock/trainingOperations";
import type {
  AnnualPlanItem,
  CourseCatalogItem,
} from "@/data/mock/trainingPlanning";
import type { TrainingBudgetItem } from "@/data/mock/trainingResources";

export interface EnrollmentValidationResult {
  valid: boolean;
  reason?: string;
  session?: TrainingSessionItem;
}

/**
 * Training Business Logic Service — centralizes enrollment validation,
 * capacity checks, budget updates, and referential integrity.
 */
export const trainingService = {
  validateEnrollment(
    item: EnrollmentItem,
    sessions: TrainingSessionItem[],
    enrollments: EnrollmentItem[]
  ): EnrollmentValidationResult {
    const sess = sessions.find(
      (s) => s.code === item.sessionCode || s.courseTitle === item.courseTitle
    );
    if (!sess) {
      return {
        valid: false,
        reason: `ไม่พบรอบการอบรม "${item.sessionCode}" ในระบบ`,
      };
    }
    if (sess.status === "cancelled" || sess.status === "completed") {
      return {
        valid: false,
        reason: `รอบอบรม ${sess.code} ปิดรับหรือถูกยกเลิกแล้ว (${sess.status})`,
      };
    }
    if (sess.enrolled >= sess.capacity) {
      return {
        valid: false,
        reason: `รอบอบรม ${sess.code} มีผู้ลงทะเบียนเต็มแล้ว (${sess.enrolled}/${sess.capacity} คน)`,
      };
    }
    const duplicate = enrollments.some(
      (e) =>
        e.id !== item.id &&
        e.sessionCode === item.sessionCode &&
        e.employeeCode === item.employeeCode &&
        e.status === "approved"
    );
    if (duplicate) {
      return {
        valid: false,
        reason: `${item.employeeName} ได้รับการอนุมัติในรอบ ${item.sessionCode} แล้ว`,
      };
    }
    return { valid: true, session: sess };
  },

  approveEnrollment(
    item: EnrollmentItem,
    sessions: TrainingSessionItem[],
    enrollments: EnrollmentItem[],
    attendance: AttendanceRecord[],
    courses: CourseCatalogItem[],
    budgets: TrainingBudgetItem[]
  ): {
    ok: boolean;
    error?: string;
    sessions: TrainingSessionItem[];
    attendance: AttendanceRecord[];
    budgets: TrainingBudgetItem[];
  } {
    const validation = this.validateEnrollment(item, sessions, enrollments);
    if (!validation.valid || !validation.session) {
      return {
        ok: false,
        error: validation.reason,
        sessions,
        attendance,
        budgets,
      };
    }

    const sess = validation.session;
    const nextSessions = sessions.map((s) =>
      s.id === sess.id ? { ...s, enrolled: s.enrolled + 1 } : s
    );

    const existsAtt = attendance.some(
      (a) => a.sessionId === sess.id && a.employeeCode === item.employeeCode
    );
    const nextAttendance = existsAtt
      ? attendance
      : [
          {
            id: `ATT-${Date.now()}`,
            sessionId: sess.id,
            employeeCode: item.employeeCode,
            employeeName: item.employeeName,
            department: item.department,
            position: item.position,
            status: "present" as const,
            checkInTime: "08:55 น.",
            note: "อนุมัติสิทธิ์เข้าอบรมและยืนยันที่นั่งแล้ว",
          },
          ...attendance,
        ];

    // Update department budget reserved/spent estimate per participant
    const matchedCourse = courses.find(
      (c) => c.title.toLowerCase() === item.courseTitle.toLowerCase()
    );
    const perSeatCost = matchedCourse
      ? Math.round(matchedCourse.costPerSession / Math.max(1, sess.capacity))
      : 0;

    const nextBudgets =
      perSeatCost > 0
        ? budgets.map((b) =>
            b.department === item.department
              ? {
                  ...b,
                  committed: Math.max(0, b.committed + perSeatCost),
                }
              : b
          )
        : budgets;

    return {
      ok: true,
      sessions: nextSessions,
      attendance: nextAttendance,
      budgets: nextBudgets,
    };
  },

  canDeleteCourse(
    courseTitle: string,
    sessions: TrainingSessionItem[],
    plans: AnnualPlanItem[],
    results: TrainingResultItem[]
  ): { allowed: boolean; reason?: string } {
    const lower = courseTitle.toLowerCase();
    if (sessions.some((s) => s.courseTitle.toLowerCase() === lower)) {
      return {
        allowed: false,
        reason: `ไม่สามารถลบหลักสูตร "${courseTitle}" ได้ เนื่องจากมีรอบการอบรมอ้างอิงอยู่`,
      };
    }
    if (plans.some((p) => p.courseTitle.toLowerCase() === lower)) {
      return {
        allowed: false,
        reason: `ไม่สามารถลบหลักสูตร "${courseTitle}" ได้ เนื่องจากอยู่ในแผนอบรมประจำปี`,
      };
    }
    if (results.some((r) => r.courseTitle.toLowerCase() === lower)) {
      return {
        allowed: false,
        reason: `ไม่สามารถลบหลักสูตร "${courseTitle}" ได้ เนื่องจากมีประวัติผลการอบรมบันทึกไว้แล้ว`,
      };
    }
    return { allowed: true };
  },

  handleSessionStatusCascade(
    prevSessions: TrainingSessionItem[],
    nextSessions: TrainingSessionItem[],
    enrollments: EnrollmentItem[],
    courses: CourseCatalogItem[],
    budgets: TrainingBudgetItem[]
  ): {
    cancelledCodes: string[];
    sessions: TrainingSessionItem[];
    enrollments: EnrollmentItem[];
    budgets: TrainingBudgetItem[];
  } {
    const newlyCancelled = nextSessions.filter((nextSess) => {
      if (nextSess.status !== "cancelled") return false;
      const prevSess = prevSessions.find((p) => p.id === nextSess.id);
      return prevSess && prevSess.status !== "cancelled";
    });

    if (newlyCancelled.length === 0) {
      return {
        cancelledCodes: [],
        sessions: nextSessions,
        enrollments,
        budgets,
      };
    }

    const cancelledCodes = newlyCancelled.map((s) => s.code);
    let nextBudgets = [...budgets];

    const nextEnrollments = enrollments.map((enr) => {
      const matchedSess = newlyCancelled.find(
        (s) => s.code === enr.sessionCode || s.courseTitle === enr.courseTitle
      );
      if (!matchedSess || enr.status === "rejected") return enr;

      if (enr.status === "approved") {
        const matchedCourse = courses.find(
          (c) => c.title.toLowerCase() === enr.courseTitle.toLowerCase()
        );
        const perSeatCost = matchedCourse
          ? Math.round(matchedCourse.costPerSession / Math.max(1, matchedSess.capacity))
          : 0;
        if (perSeatCost > 0) {
          nextBudgets = nextBudgets.map((b) =>
            b.department === enr.department
              ? { ...b, committed: Math.max(0, b.committed - perSeatCost) }
              : b
          );
        }
      }
      return { ...enr, status: "rejected" as const };
    });

    const syncedSessions = nextSessions.map((s) =>
      cancelledCodes.includes(s.code) ? { ...s, enrolled: 0 } : s
    );

    return {
      cancelledCodes,
      sessions: syncedSessions,
      enrollments: nextEnrollments,
      budgets: nextBudgets,
    };
  },
};
