"use client";

import { useEffect, useMemo, useState } from "react";
import { usePersistentState } from "@/utils/usePersistentState";
import { useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FileText,
  Layers,
  ListChecks,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { Card, InfoHint, Tooltip } from "@/components/ui";
import {
  INITIAL_EMPLOYEE_IDPS,
  INITIAL_IDP_ACTIVITIES,
  INITIAL_IDP_EVALUATIONS,
  INITIAL_IDP_TRACKINGS,
  type EmployeeIdpItem,
  type IdpActivityItem,
  type IdpEvaluationItem,
  type IdpTrackingItem,
} from "@/data/mock/idpData";
import { EmployeeIdpPanel } from "./EmployeeIdpPanel";
import { IdpActivitiesPanel } from "./IdpActivitiesPanel";
import { IdpProgressPanel } from "./IdpProgressPanel";
import { IdpEvaluationPanel } from "./IdpEvaluationPanel";

type IdpTabKey = "plans" | "activities" | "tracking";
const VALID_TABS: IdpTabKey[] = ["plans", "activities", "tracking"];

const TAB_META: Record<IdpTabKey, { title: string; subtitle: string; hint: string; isConsolidated?: boolean }> = {
  plans: {
    title: "แผนพัฒนารายบุคคล (Employee IDP)",
    subtitle: "กำหนดและอนุมัติแผนพัฒนาทักษะรายบุคคลประจำปี เชื่อมโยงจากผลประเมินและช่องว่างทักษะ (Skill Gap)",
    hint: "หัวหน้างานสามารถตรวจสอบเป้าหมายการพัฒนาและกดอนุมัติแผน IDP ได้จากหน้านี้",
  },
  activities: {
    title: "กิจกรรมการพัฒนา (70-20-10 Activities)",
    subtitle: "บริหารจัดการกิจกรรมการเรียนรู้ตามหลัก 70% On-the-Job, 20% Coaching/Mentoring และ 10% Training",
    hint: "สัดส่วน 70-20-10 ช่วยให้การพัฒนาพนักงานเกิดขึ้นได้จริงจากการปฏิบัติงานและมีพี่เลี้ยงดูแล",
  },
  tracking: {
    title: "ติดตามและประเมินผลแผน IDP",
    subtitle: "ติดตามหลักฐานความคืบหน้า คำแนะนำหัวหน้างาน และสรุปผลลัพธ์ก่อน-หลังการพัฒนาในที่เดียว",
    hint: "รวมแท็บติดตามความคืบหน้าและประเมินผลแผน IDP เข้าด้วยกัน",
    isConsolidated: true,
  },
};

export function IdpWorkspace() {
  const searchParams = useSearchParams();
  const rawTab = searchParams.get("tab");
  const normalizedTab = rawTab === "evaluation" ? "tracking" : rawTab;
  const activeTab: IdpTabKey =
    normalizedTab && VALID_TABS.includes(normalizedTab as IdpTabKey)
      ? (normalizedTab as IdpTabKey)
      : "plans";
  const [trackingView, setTrackingView] = useState<"tracking" | "evaluation">(
    rawTab === "evaluation" ? "evaluation" : "tracking"
  );

  useEffect(() => {
    if (rawTab === "evaluation") setTrackingView("evaluation");
    else if (rawTab === "tracking") setTrackingView("tracking");
  }, [rawTab]);

  const [plans, setPlans] = usePersistentState<EmployeeIdpItem[]>("hrd_idp_plans_v1", INITIAL_EMPLOYEE_IDPS);
  const [activities, setActivities] = usePersistentState<IdpActivityItem[]>("hrd_idp_acts_v1", INITIAL_IDP_ACTIVITIES);
  const [trackings, setTrackings] = usePersistentState<IdpTrackingItem[]>("hrd_idp_track_v1", INITIAL_IDP_TRACKINGS);
  const [evaluations, setEvaluations] = usePersistentState<IdpEvaluationItem[]>("hrd_idp_eval_v1", INITIAL_IDP_EVALUATIONS);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const notify = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3200);
  };

  const kpiCards = useMemo(() => {
    if (activeTab === "activities") {
      const doneCount = activities.filter((a) => a.status === "done").length;
      const ojtCount = activities.filter((a) => a.method === "70-ojt").length;
      const coachingCount = activities.filter((a) => a.method === "20-coaching").length;
      const trainingCount = activities.filter((a) => a.method === "10-training").length;
      return [
        {
          label: "กิจกรรมพัฒนาทั้งหมด",
          value: `${activities.length} รายการ`,
          sub: `ดำเนินการเสร็จแล้ว ${doneCount} รายการ`,
          icon: <ListChecks className="h-5 w-5" />,
          color: "bg-[#EEF4FF] text-[#2563EB]",
        },
        {
          label: "70% On-the-Job",
          value: `${ojtCount} รายการ`,
          sub: "การเรียนรู้จากหน้างานและโปรเจกต์จริง",
          icon: <Layers className="h-5 w-5" />,
          color: "bg-[#DCFCE7] text-[#16A34A]",
        },
        {
          label: "20% Coaching / Mentoring",
          value: `${coachingCount} รายการ`,
          sub: "การโค้ชชิ่งและพี่เลี้ยงโดยผู้เชี่ยวชาญ",
          icon: <Sparkles className="h-5 w-5" />,
          color: "bg-[#FEF3C7] text-[#D97706]",
        },
        {
          label: "10% Formal Training",
          value: `${trainingCount} รายการ`,
          sub: "คอร์สอบรมและบทเรียนออนไลน์ (LMS)",
          icon: <Award className="h-5 w-5" />,
          color: "bg-[#F3E8FF] text-[#7C3AED]",
        },
      ];
    }

    if (activeTab === "tracking" && trackingView === "tracking") {
      const onTrack = trackings.filter((t) => t.status === "on-track").length;
      const atRisk = trackings.filter((t) => t.status === "at-risk").length;
      const completed = trackings.filter((t) => t.status === "completed").length;
      const avgPct =
        trackings.length > 0
          ? Math.round(trackings.reduce((acc, t) => acc + t.progress, 0) / trackings.length)
          : 0;
      return [
        {
          label: "ความคืบหน้าเฉลี่ย",
          value: `${avgPct}%`,
          sub: `จากรายการติดตามทั้งหมด ${trackings.length} รายการ`,
          icon: <TrendingUp className="h-5 w-5" />,
          color: "bg-[#EEF4FF] text-[#2563EB]",
        },
        {
          label: "บรรลุผลแล้ว",
          value: `${completed} รายการ`,
          sub: "ส่งหลักฐานและรับรองผลครบถ้วน",
          icon: <CheckCircle2 className="h-5 w-5" />,
          color: "bg-[#DCFCE7] text-[#16A34A]",
        },
        {
          label: "ตามแผนที่วางไว้",
          value: `${onTrack} รายการ`,
          sub: "อยู่ระหว่างดำเนินการตามกำหนด",
          icon: <Clock className="h-5 w-5" />,
          color: "bg-[#F3E8FF] text-[#7C3AED]",
        },
        {
          label: "ล่าช้ากว่าแผน (At Risk)",
          value: `${atRisk} รายการ`,
          sub: "ควรเข้าช่วยโค้ชหรือปรับตารางเวลา",
          icon: <AlertTriangle className="h-5 w-5" />,
          color: "bg-[#FEF3C7] text-[#D97706]",
        },
      ];
    }

    if (activeTab === "tracking" && trackingView === "evaluation") {
      const evaluated = evaluations.filter((e) => e.result !== "pending");
      const achieved = evaluations.filter(
        (e) => e.result === "achieved" || e.result === "exceed"
      ).length;
      const pending = evaluations.filter((e) => e.result === "pending").length;
      const avgGrowthNum =
        evaluated.length > 0
          ? evaluated.reduce(
              (acc, e) => acc + ((e.afterLevel ?? e.beforeLevel) - e.beforeLevel),
              0
            ) / evaluated.length
          : 0;
      const avgGrowthFormatted = `${avgGrowthNum > 0 ? "+" : ""}${avgGrowthNum.toFixed(1)} Lv`;
      return [
        {
          label: "ประเมินผลแล้ว",
          value: `${evaluated.length}/${evaluations.length} คน`,
          sub: `รอประเมินปลายรอบ ${pending} คน`,
          icon: <ClipboardCheck className="h-5 w-5" />,
          color: "bg-[#EEF4FF] text-[#2563EB]",
        },
        {
          label: "บรรลุ / สูงกว่าเป้า",
          value: `${achieved} คน`,
          sub: "พัฒนาทักษะได้ตามเป้าหมาย IDP",
          icon: <Award className="h-5 w-5" />,
          color: "bg-[#DCFCE7] text-[#16A34A]",
        },
        {
          label: "ระดับทักษะเพิ่มเฉลี่ย",
          value: avgGrowthFormatted,
          sub: "เทียบก่อนและหลังเข้าแผน IDP",
          icon: <TrendingUp className="h-5 w-5" />,
          color: "bg-[#F3E8FF] text-[#7C3AED]",
        },
        {
          label: "กำลังพัฒนาต่อเนื่อง",
          value: `${evaluations.filter((e) => e.result === "developing").length} คน`,
          sub: "ต่อยอดแผนในรอบถัดไป",
          icon: <Clock className="h-5 w-5" />,
          color: "bg-[#FEF3C7] text-[#D97706]",
        },
      ];
    }

    const completedCount = plans.filter((p) => p.status === "completed").length;
    const draftCount = plans.filter((p) => p.status === "draft").length;
    const avgProgress =
      plans.length > 0
        ? Math.round(plans.reduce((acc, p) => acc + p.progress, 0) / plans.length)
        : 0;
    return [
      {
        label: "แผน IDP ทั้งหมด",
        value: `${plans.length} แผน`,
        sub: "ประจำรอบพัฒนาปี 2569",
        icon: <FileText className="h-5 w-5" />,
        color: "bg-[#EEF4FF] text-[#2563EB]",
      },
      {
        label: "ความคืบหน้าเฉลี่ย",
        value: `${avgProgress}%`,
        sub: "คำนวณจากทุกแผนที่เปิดใช้งาน",
        icon: <TrendingUp className="h-5 w-5" />,
        color: "bg-[#F3E8FF] text-[#7C3AED]",
      },
      {
        label: "สำเร็จตามแผนแล้ว",
        value: `${completedCount} แผน`,
        sub: "ครบทุกกิจกรรม 100%",
        icon: <CheckCircle2 className="h-5 w-5" />,
        color: "bg-[#DCFCE7] text-[#16A34A]",
      },
      {
        label: "รออนุมัติแผน",
        value: `${draftCount} แผน`,
        sub: "รอหัวหน้างานพิจารณาอนุมัติ",
        icon: <Clock className="h-5 w-5" />,
        color: "bg-[#FEF3C7] text-[#D97706]",
      },
    ];
  }, [activeTab, trackingView, plans, activities, trackings, evaluations]);

  const meta = TAB_META[activeTab];

  return (
    <div className="w-full space-y-6">
      <div className="flex flex-col gap-1">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-xl font-bold text-[#1E293B]">{meta.title}</h1>
          <InfoHint content={meta.hint} />
        </div>
        <p className="text-sm text-[#64748B]">{meta.subtitle}</p>
      </div>

      {/* Context-Aware 4 White KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpiCards.map((kpi) => (
          <Tooltip
            key={kpi.label}
            className="block w-full"
            title={kpi.label}
            content={`${kpi.value} — ${kpi.sub}`}
          >
            <Card className="flex items-start justify-between gap-3 p-5 transition-colors hover:border-[#DCE6F5]">
              <div className="min-w-0">
                <div className="text-xs font-medium text-[#64748B]">{kpi.label}</div>
                <div className="mt-1.5 text-2xl font-bold tracking-tight text-[#1E293B]">
                  {kpi.value}
                </div>
                <div className="mt-1 text-xs text-[#94A3B8]">{kpi.sub}</div>
              </div>
              <div
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${kpi.color}`}
              >
                {kpi.icon}
              </div>
            </Card>
          </Tooltip>
        ))}
      </div>

      {toastMessage && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-medium text-emerald-700 shadow-xs">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      <Card className="p-6">
        {activeTab === "plans" && (
          <EmployeeIdpPanel
            items={plans}
            activities={activities}
            onChange={setPlans}
            onAddActivities={(newActs) => setActivities((prev) => [...newActs, ...prev])}
            onNotify={notify}
          />
        )}
        {activeTab === "activities" && (
          <IdpActivitiesPanel
            items={activities}
            plans={plans}
            onChange={(nextActivities) => {
              setActivities(nextActivities);
              setPlans((prevPlans) =>
                prevPlans.map((p) => {
                  const linked = nextActivities.filter((a) => a.idpCode === p.code);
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
                })
              );
            }}
            onNotify={notify}
          />
        )}
        {activeTab === "tracking" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-[#EEF2F6] pb-3.5">
              <div className="flex w-full rounded-xl bg-[#F4F6FA] p-1 sm:inline-flex sm:w-auto">
                <button
                  type="button"
                  onClick={() => setTrackingView("tracking")}
                  className={`flex-1 cursor-pointer rounded-lg px-3.5 py-1.5 text-center text-xs font-semibold transition-all sm:flex-initial ${
                    trackingView === "tracking"
                      ? "bg-white text-[#1E293B] shadow-xs"
                      : "text-[#64748B] hover:text-[#1E293B]"
                  }`}
                >
                  ติดตามความคืบหน้า
                </button>
                <button
                  type="button"
                  onClick={() => setTrackingView("evaluation")}
                  className={`flex-1 cursor-pointer rounded-lg px-3.5 py-1.5 text-center text-xs font-semibold transition-all sm:flex-initial ${
                    trackingView === "evaluation"
                      ? "bg-white text-[#1E293B] shadow-xs"
                      : "text-[#64748B] hover:text-[#1E293B]"
                  }`}
                >
                  ประเมินผลแผน IDP
                </button>
              </div>
            </div>

            {trackingView === "tracking" ? (
              <IdpProgressPanel
                items={trackings}
                activities={activities}
                onChange={(nextTrackings) => {
                  setTrackings(nextTrackings);
                  const nextActivities = activities.map((act) => {
                    const matched = nextTrackings.find(
                      (t) =>
                        (t.activityCode && t.activityCode === act.code) ||
                        (t.employeeName === act.employeeName && t.activityTitle === act.title)
                    );
                    if (!matched) return act;
                    return {
                      ...act,
                      progress: matched.progress,
                      evidenceNote: matched.evidenceNote,
                      status: (matched.progress >= 100
                        ? "done"
                        : matched.progress > 0
                          ? "in-progress"
                          : "planned") as "planned" | "in-progress" | "done",
                    };
                  });
                  setActivities(nextActivities);
                  setPlans((prevPlans) =>
                    prevPlans.map((p) => {
                      const linked = nextActivities.filter((a) => a.idpCode === p.code);
                      if (linked.length === 0) return p;
                      const avgProg = Math.round(
                        linked.reduce((acc, a) => acc + a.progress, 0) / linked.length
                      );
                      return {
                        ...p,
                        progress: avgProg,
                        status: avgProg === 100 ? "completed" : p.status,
                      };
                    })
                  );
                }}
                onNotify={notify}
              />
            ) : (
              <IdpEvaluationPanel
                items={evaluations}
                plans={plans}
                activities={activities}
                onChange={(nextEvaluations) => {
                  setEvaluations(nextEvaluations);
                  setPlans((prevPlans) =>
                    prevPlans.map((p) => {
                      const matched = nextEvaluations.find(
                        (e) =>
                          (e.idpCode && e.idpCode === p.code) ||
                          (e.employeeCode === p.employeeCode && e.focusGoal === p.focusGoal)
                      );
                      if (!matched) return p;
                      if (matched.result === "achieved" || matched.result === "exceed") {
                        return { ...p, status: "completed", progress: 100 };
                      }
                      return p;
                    })
                  );
                }}
                onNotify={notify}
              />
            )}
          </div>
        )}
      </Card>
    </div>
  );
}
