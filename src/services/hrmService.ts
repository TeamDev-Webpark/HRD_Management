import {
  HRM_DEPARTMENTS_REF,
  HRM_EMPLOYEES_REF,
  HRM_POSITIONS_REF,
  type HrmDepartmentRef,
  type HrmEmployeeRef,
  type HrmPositionRef,
} from "@/data/mock/hrmReference";
import { readRepoValue } from "@/repositories/localStorageRepo";

/**
 * HRM Reference Service — single source of truth for employee, department,
 * and position lookups across all HRD modules.
 */
export const hrmService = {
  getEmployees(live = true): HrmEmployeeRef[] {
    return readRepoValue<HrmEmployeeRef[]>(
      "hrd_hrm_employees_v1",
      HRM_EMPLOYEES_REF,
      live
    );
  },

  getDepartments(): HrmDepartmentRef[] {
    return HRM_DEPARTMENTS_REF;
  },

  getPositions(): HrmPositionRef[] {
    return HRM_POSITIONS_REF;
  },

  getTotalHeadcount(live = true): number {
    const baseHeadcount = HRM_DEPARTMENTS_REF.reduce(
      (sum, d) => sum + d.headcount,
      0
    );
    const addedCount = Math.max(
      0,
      this.getEmployees(live).length - HRM_EMPLOYEES_REF.length
    );
    return baseHeadcount + addedCount;
  },

  findEmployee(query: string): HrmEmployeeRef | undefined {
    const q = query.trim().toLowerCase();
    if (!q) return undefined;
    return this.getEmployees().find(
      (e) =>
        e.id.toLowerCase() === q ||
        e.employeeCode.toLowerCase() === q ||
        e.name.toLowerCase() === q ||
        e.email.toLowerCase() === q
    );
  },

  isEmployeeValid(nameOrCode: string): {
    valid: boolean;
    employee?: HrmEmployeeRef;
    reason?: string;
  } {
    if (!nameOrCode.trim()) {
      return { valid: false, reason: "กรุณาระบุชื่อหรือรหัสพนักงาน" };
    }
    const emp = this.findEmployee(nameOrCode);
    if (!emp) {
      return {
        valid: false,
        reason: `ไม่พบข้อมูลพนักงาน "${nameOrCode}" ในระบบ HRM`,
      };
    }
    return { valid: true, employee: emp };
  },
};
