"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { formatCurrentThaiDate } from "@/utils/thaiDate";
import { usePersistentState } from "@/utils/usePersistentState";
import { lmsService } from "@/services/lmsService";
import {
  AlertTriangle,
  Award,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Download,
  FileArchive,
  FileText,
  FolderOpen,
  HelpCircle,
  Layers,
  MonitorPlay,
  PlayCircle,
  TrendingUp,
} from "lucide-react";
import { Card, CardContent, InfoHint, StatCard } from "@/components/ui";
import { useLayout } from "@/context/LayoutContext";
import { INITIAL_ELEARNING_COURSES } from "@/data/mock/elearningCurriculum";
import {
  INITIAL_LEARNING_PROGRESS,
  INITIAL_LMS_CERTIFICATES,
  INITIAL_ONLINE_ASSESSMENTS,
  INITIAL_QUESTION_BANK,
} from "@/data/mock/lmsAssessment";
import {
  INITIAL_LMS_COURSES,
  INITIAL_LMS_LESSONS,
  INITIAL_LMS_MATERIALS,
} from "@/data/mock/lmsCourses";
import { CertificateManagementPanel } from "./CertificateManagementPanel";
import { ElearningClassroomPanel } from "./ElearningClassroomPanel";
import { LearningProgressPanel } from "./LearningProgressPanel";
import { LmsLessonsPanel } from "./LmsLessonsPanel";
import { LmsMaterialsPanel } from "./LmsMaterialsPanel";
import { OnlineAssessmentPanel } from "./OnlineAssessmentPanel";
import { QuestionBankPanel } from "./QuestionBankPanel";
import { UnifiedLmsContentPanel } from "./UnifiedLmsContentPanel";

type LmsTabKey =
  | "content"
  | "courses"
  | "lessons"
  | "materials"
  | "questions"
  | "assessments"
  | "progress"
  | "certificates";

const LMS_TABS: {
  key: LmsTabKey;
  label: string;
  labelEn: string;
  description: string;
}[] = [
  {
    key: "content",
    label: "คลังบทเรียนและสื่อการเรียนรู้",
    labelEn: "Learning Content & Media Hub",
    description:
      "ศูนย์รวมคอร์สออนไลน์ วิดีโอบรรยาย เอกสารคู่มือ สไลด์ และสื่อโต้ตอบ SCORM แยกตามประเภทสื่ออย่างเป็นระบบในจุดเดียว",
  },
  {
    key: "questions",
    label: "คลังข้อสอบ",
    labelEn: "Question Bank",
    description: "รวบรวมและจัดการโจทย์คำถามมาตรฐาน แบ่งตามหมวดหมู่ รูปแบบ และระดับความยากสำหรับสุ่มออกข้อสอบ",
  },
  {
    key: "assessments",
    label: "แบบทดสอบออนไลน์",
    labelEn: "Online Assessment",
    description: "กำหนดชุดข้อสอบ จำนวนข้อ เวลาสอบ เกณฑ์คะแนนผ่าน และติดตามอัตราการสอบผ่านแต่ละหลักสูตร",
  },
  {
    key: "progress",
    label: "ความก้าวหน้าการเรียน",
    labelEn: "Learning Progress",
    description: "ติดตามสถานะการเข้าเรียนรายบุคคล บทเรียนที่เรียนจบ คะแนนสอบ และแจ้งเตือนคอร์สที่เกินกำหนด",
  },
  {
    key: "certificates",
    label: "จัดการใบประกาศนียบัตร",
    labelEn: "Certificate Management",
    description: "ตรวจสอบทะเบียนใบรับรองที่ออกให้พนักงาน วันหมดอายุ ดูตัวอย่าง และออกใบรับรองเพิ่มเติม",
  },
];

export function LmsWorkspace() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { role, currentUser } = useLayout();
  const rawTab = searchParams.get("tab");
  const normalizedKey: LmsTabKey =
    rawTab === "courses" || rawTab === "lessons" || rawTab === "materials" || !rawTab
      ? "content"
      : (rawTab as LmsTabKey);

  const requestedMeta = LMS_TABS.find((t) => t.key === normalizedKey) ?? LMS_TABS[0];
  const activeMeta = role === "employee" ? LMS_TABS[0] : requestedMeta;
  const activeTab: LmsTabKey = activeMeta.key;

  const [toast, setToast] = useState<string | null>(null);
  const [elearningCourses, setElearningCourses] = usePersistentState("hrd_lms_elearning_v1", INITIAL_ELEARNING_COURSES);
  const [catalogCourses] = usePersistentState("hrd_lms_catalog_v1", INITIAL_LMS_COURSES);
  const [lessons, setLessons] = usePersistentState("hrd_lms_lessons_v1", INITIAL_LMS_LESSONS);
  const [materials, setMaterials] = usePersistentState("hrd_lms_materials_v1", INITIAL_LMS_MATERIALS);
  const [questions, setQuestions] = usePersistentState("hrd_lms_questions_v1", INITIAL_QUESTION_BANK);
  const [assessments, setAssessments] = usePersistentState("hrd_lms_assessments_v1", INITIAL_ONLINE_ASSESSMENTS);
  const [progressList, setProgressList] = usePersistentState("hrd_lms_progress_v1", INITIAL_LEARNING_PROGRESS);
  const [certificates, setCertificates] = usePersistentState("hrd_lms_certs_v1", INITIAL_LMS_CERTIFICATES);
  const [classroomCourseId, setClassroomCourseId] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  const handleCompleteExam = (
    assessment: (typeof assessments)[0],
    score: number,
    passed: boolean
  ) => {
    // 1. Update Assessment Statistics
    setAssessments((prev) =>
      prev.map((a) => {
        if (a.id !== assessment.id) return a;
        const nextAttempts = a.attemptsCount + 1;
        const currentPassedCount = Math.round((a.passRate / 100) * a.attemptsCount);
        const nextPassedCount = currentPassedCount + (passed ? 1 : 0);
        const nextPassRate = Math.round((nextPassedCount / nextAttempts) * 100);
        return {
          ...a,
          attemptsCount: nextAttempts,
          passRate: nextPassRate,
        };
      })
    );

    // 2. Update Learning Progress
    setProgressList((prev) => {
      const exists = prev.find((p) => p.courseTitle === assessment.courseTitle);
      if (exists) {
        return prev.map((p) =>
          p.courseTitle === assessment.courseTitle
            ? {
                ...p,
                progressPct: passed ? 100 : Math.max(p.progressPct, 80),
                completedLessons: passed ? p.totalLessons : p.completedLessons,
                examScore: score,
                status: passed ? "completed" : "in-progress",
                lastActive: "เมื่อสักครู่",
              }
            : p
        );
      }
      return [
        {
          id: `PROG-${Date.now()}`,
          employeeCode: currentUser?.employeeCode || "EMP-1002",
          employeeName: currentUser?.name || "สมชาย ประเสริฐ",
          department: currentUser?.department || "Digital Marketing",
          courseTitle: assessment.courseTitle,
          completedLessons: passed ? 6 : 5,
          totalLessons: 6,
          progressPct: passed ? 100 : 80,
          examScore: score,
          lastActive: "เมื่อสักครู่",
          status: passed ? "completed" : "in-progress",
        },
        ...prev,
      ];
    });

    // 3. Issue Certificate if passed & sync to Training History
    if (passed) {
      lmsService.syncCompletionToTrainingHistory({
        employeeCode: currentUser?.employeeCode || "EMP-1002",
        employeeName: currentUser?.name || "สมชาย ประเสริฐ",
        department: currentUser?.department || "Digital Marketing",
        courseTitle: assessment.courseTitle,
        score,
        passed,
      });

      const newCertId = `CRT-${Date.now()}`;
      const newCertCode = lmsService.buildCertificateCode(certificates.length);
      setCertificates((prev) => [
        {
          id: newCertId,
          certCode: newCertCode,
          employeeCode: currentUser?.employeeCode || "EMP-1002",
          employeeName: currentUser?.name || "สมชาย ประเสริฐ",
          department: currentUser?.department || "Digital Marketing",
          position: "Senior Specialist",
          courseTitle: assessment.courseTitle,
          score,
          issuedDate: formatCurrentThaiDate(),
          expiryDate: formatCurrentThaiDate(1),
          status: "valid",
        },
        ...prev,
      ]);
      showToast(`ยินดีด้วย! คุณสอบผ่าน "${assessment.title}" (${score}%) และได้รับใบประกาศนียบัตรแล้ว`);
    } else {
      showToast(`บันทึกผลการทำแบบทดสอบ "${assessment.title}" (${score}%) แล้ว`);
    }
  };

  const handleCompleteCourseExam = (courseTitle: string, score: number) => {
    // Update progress
    setProgressList((prev) =>
      prev.map((p) =>
        p.courseTitle === courseTitle
          ? {
              ...p,
              progressPct: 100,
              completedLessons: p.totalLessons,
              examScore: score,
              status: "completed",
              lastActive: "เมื่อสักครู่",
            }
          : p
      )
    );

    lmsService.syncCompletionToTrainingHistory({
      employeeCode: currentUser?.employeeCode || "EMP-1002",
      employeeName: currentUser?.name || "สมชาย ประเสริฐ",
      department: currentUser?.department || "Digital Marketing",
      courseTitle,
      score,
      passed: true,
    });

    // Issue certificate
    const newCertId = `CRT-${Date.now()}`;
    const newCertCode = lmsService.buildCertificateCode(certificates.length);
    setCertificates((prev) => [
      {
        id: newCertId,
        certCode: newCertCode,
        employeeCode: currentUser?.employeeCode || "EMP-1002",
        employeeName: currentUser?.name || "สมชาย ประเสริฐ",
        department: currentUser?.department || "Digital Marketing",
        position: "Senior Specialist",
        courseTitle,
        score,
        issuedDate: formatCurrentThaiDate(),
        expiryDate: formatCurrentThaiDate(1),
        status: "valid",
      },
      ...prev,
    ]);
    showToast(`ยินดีด้วย! คุณเรียนจบหลักสูตร "${courseTitle}" และได้รับใบประกาศนียบัตรแล้ว`);
  };

  const renderContextualKpis = () => {
    if (
      activeTab === "content" ||
      activeTab === "courses" ||
      activeTab === "lessons" ||
      activeTab === "materials"
    ) {
      const elearningCount = elearningCourses.length;
      const totalHours = elearningCourses.reduce((s, c) => s + c.durationHours, 0);

      return (
        <>
          <StatCard
            tone="blue"
            title="สื่อและบทเรียนทั้งหมด"
            tooltip="จำนวนสื่อการเรียนรู้ คอร์ส วิดีโอ เอกสาร และสื่อโต้ตอบทั้งหมดในคลัง"
            value="19"
            unit="รายการ"
            icon={<FolderOpen className="h-5 w-5" />}
            footnote={`ครอบคลุมทั้ง 6 หลักสูตรองค์กร`}
          />
          <StatCard
            tone="purple"
            title="คอร์ส E-Learning พร้อมสอบ"
            tooltip="คอร์สออนไลน์เต็มรูปแบบพร้อมจุดถามคำถามระหว่างคลิปและสอบรับใบรับรอง"
            value={`${elearningCount}`}
            unit="หลักสูตร"
            icon={<MonitorPlay className="h-5 w-5" />}
            footnote={`เวลารวม ${totalHours} ชม. พร้อมใบรับรอง`}
          />
          <StatCard
            tone="green"
            title="วิดีโอบทเรียน On-Demand"
            tooltip="คลิปวิดีโอบรรยายเฉพาะหัวข้อความยาว 15-30 นาที เปิดดูได้ทันที"
            value="5"
            unit="คลิป"
            icon={<PlayCircle className="h-5 w-5" />}
            footnote="รองรับทั้ง YouTube และ MP4"
          />
          <StatCard
            tone="yellow"
            title="เอกสาร & สื่อโต้ตอบ (PDF/SCORM)"
            tooltip="คู่มือปฏิบัติงาน PDF สไลด์นำเสนอ PPTX และชุดแล็บเสมือนจริง SCORM"
            value="8"
            unit="ชุดไฟล์"
            icon={<FileText className="h-5 w-5" />}
            footnote="พร้อมเปิดอ่านและดาวน์โหลด"
          />
        </>
      );
    }

    if (activeTab === "questions") {
      const activeQ = questions.filter((q) => q.active).length;
      const scenarioCount = questions.filter((q) => q.type === "Scenario").length;
      const hardCount = questions.filter((q) => q.difficulty === "hard").length;
      return (
        <>
          <StatCard
            tone="blue"
            title="คำถามในคลังทั้งหมด"
            tooltip="จำนวนข้อสอบมาตรฐานที่พร้อมดึงไปสุ่มสร้างแบบทดสอบออนไลน์"
            value={`${questions.length}`}
            unit="ข้อ"
            icon={<HelpCircle className="h-5 w-5" />}
            footnote={`เปิดใช้งาน ${activeQ} ข้อ`}
          />
          <StatCard
            tone="green"
            title="พร้อมสุ่มออกข้อสอบ"
            tooltip="สัดส่วนคำถามที่เปิดใช้งานอยู่ในปัจจุบัน"
            value={`${activeQ}/${questions.length}`}
            unit="ข้อ"
            icon={<CheckCircle2 className="h-5 w-5" />}
            progress={{
              percent: questions.length ? Math.round((activeQ / questions.length) * 100) : 0,
              label: "สถานะเปิดใช้งาน",
            }}
            footnote={`${questions.length ? Math.round((activeQ / questions.length) * 100) : 0}%`}
          />
          <StatCard
            tone="purple"
            title="ข้อสอบกรณีศึกษา (Scenario)"
            tooltip="คำถามเชิงสถานการณ์จริงเพื่อวัดการประยุกต์ใช้ในงาน"
            value={`${scenarioCount}`}
            unit="ข้อ"
            icon={<BookOpen className="h-5 w-5" />}
            footnote="เน้นการวิเคราะห์แก้ปัญหา"
          />
          <StatCard
            tone="yellow"
            title="คำถามระดับยาก"
            tooltip="จำนวนข้อสอบระดับสูงสำหรับหลักสูตรเฉพาะทางและหัวหน้างาน"
            value={`${hardCount}`}
            unit="ข้อ"
            icon={<AlertTriangle className="h-5 w-5" />}
            footnote="ช่วยคัดกรองระดับความเชี่ยวชาญ"
          />
        </>
      );
    }

    if (activeTab === "assessments") {
      const activeExams = assessments.filter((a) => a.active).length;
      const totalAttempts = assessments.reduce((s, a) => s + a.attemptsCount, 0);
      const avgPassRate = assessments.length
        ? Math.round(assessments.reduce((s, a) => s + a.passRate, 0) / assessments.length)
        : 0;
      return (
        <>
          <StatCard
            tone="blue"
            title="ชุดแบบทดสอบทั้งหมด"
            tooltip="จำนวนแบบทดสอบวัดผลออนไลน์ที่สร้างไว้ในระบบ LMS"
            value={`${assessments.length}`}
            unit="ชุด"
            icon={<ClipboardCheck className="h-5 w-5" />}
            footnote={`เปิดให้เข้าสอบ ${activeExams} ชุด`}
          />
          <StatCard
            tone="purple"
            title="จำนวนการเข้าสอบสะสม"
            tooltip="ยอดการทำแบบทดสอบทั้งหมดของพนักงานทุกหลักสูตร"
            value={totalAttempts.toLocaleString()}
            unit="ครั้ง"
            icon={<TrendingUp className="h-5 w-5" />}
            footnote="ตรวจคะแนนอัตโนมัติทันที"
          />
          <StatCard
            tone="green"
            title="อัตราการสอบผ่านเฉลี่ย"
            tooltip="เปอร์เซ็นต์ผู้เข้าสอบที่ผ่านเกณฑ์คะแนนมาตรฐานเฉลี่ยทุกชุด"
            value={`${avgPassRate}%`}
            icon={<CheckCircle2 className="h-5 w-5" />}
            progress={{ percent: avgPassRate, label: "อัตราผ่านเกณฑ์" }}
            footnote={`${avgPassRate}%`}
          />
          <StatCard
            tone="yellow"
            title="เกณฑ์ผ่านมาตรฐาน"
            tooltip="คะแนนขั้นต่ำที่ใช้เป็นมาตรฐานกลางในการออกใบรับรอง"
            value="80%"
            icon={<Award className="h-5 w-5" />}
            footnote="ปรับเกณฑ์แยกแต่ละชุดได้"
          />
        </>
      );
    }

    if (activeTab === "progress") {
      const completed = progressList.filter((p) => p.status === "completed").length;
      const inProgress = progressList.filter((p) => p.status === "in-progress").length;
      const overdue = progressList.filter((p) => p.status === "overdue").length;
      const avgPct = progressList.length
        ? Math.round(progressList.reduce((s, p) => s + p.progressPct, 0) / progressList.length)
        : 0;
      return (
        <>
          <StatCard
            tone="blue"
            title="ความคืบหน้าเฉลี่ยรวม"
            tooltip="เปอร์เซ็นต์การเรียนจบบทเรียนเฉลี่ยของพนักงานทั้งหมดในรายการ"
            value={`${avgPct}%`}
            icon={<TrendingUp className="h-5 w-5" />}
            progress={{ percent: avgPct, label: "ความคืบหน้ารวม" }}
            footnote={`${progressList.length} รายการ`}
          />
          <StatCard
            tone="green"
            title="เรียนจบและสอบผ่าน"
            tooltip="พนักงานที่เรียนครบทุกบทและผ่านแบบทดสอบเรียบร้อยแล้ว"
            value={`${completed}`}
            unit="รายการ"
            icon={<CheckCircle2 className="h-5 w-5" />}
            footnote="บันทึกเข้าประวัติ HRD แล้ว"
          />
          <StatCard
            tone="purple"
            title="กำลังเรียนอยู่"
            tooltip="พนักงานที่อยู่ระหว่างการศึกษาบทเรียนตามกำหนด"
            value={`${inProgress}`}
            unit="รายการ"
            icon={<Clock className="h-5 w-5" />}
            footnote="เข้าเรียนต่อเนื่องตามแผน"
          />
          <StatCard
            tone="yellow"
            title="เกินกำหนดเวลา"
            tooltip="คอร์สบังคับที่เลยกำหนดเรียนครบ ควรส่งแจ้งเตือนติดตาม"
            value={`${overdue}`}
            unit="รายการ"
            icon={<AlertTriangle className="h-5 w-5" />}
            footnote="กดปุ่มเตือนเรียนในตารางได้ทันที"
          />
        </>
      );
    }

    // certificates
    const validCount = certificates.filter((c) => c.status === "valid").length;
    const expiringCount = certificates.filter((c) => c.status === "expiring").length;
    const expiredCount = certificates.filter((c) => c.status === "expired").length;
    return (
      <>
        <StatCard
          tone="blue"
          title="ใบประกาศนียบัตรทั้งหมด"
          tooltip="จำนวนใบประกาศนียบัตรทั้งหมดที่ออกผ่านระบบ LMS"
          value={`${certificates.length}`}
          unit="ใบ"
          icon={<Award className="h-5 w-5" />}
          footnote="พร้อมรหัสตรวจสอบและพิมพ์ PDF"
        />
        <StatCard
          tone="green"
          title="ยังใช้งานได้ (Valid)"
          tooltip="ใบรับรองที่ยังมีผลบังคับใช้ตามอายุที่กำหนด"
          value={`${validCount}`}
          unit="ใบ"
          icon={<CheckCircle2 className="h-5 w-5" />}
          footnote={`คิดเป็น ${certificates.length ? Math.round((validCount / certificates.length) * 100) : 0}%`}
        />
        <StatCard
          tone="yellow"
          title="ใกล้หมดอายุ (≤ 30 วัน)"
          tooltip="ใบรับรองที่ใกล้ครบกำหนดต่ออายุ ควรแจ้งเตือนพนักงานล่วงหน้า"
          value={`${expiringCount}`}
          unit="ใบ"
          icon={<Clock className="h-5 w-5" />}
          footnote="ระบบแจ้งเตือนอัตโนมัติ"
        />
        <StatCard
          tone="purple"
          title="หมดอายุแล้ว"
          tooltip="ใบรับรองที่ครบกำหนดอายุแล้ว ต้องลงทะเบียนสอบทบทวนใหม่"
          value={`${expiredCount}`}
          unit="ใบ"
          icon={<AlertTriangle className="h-5 w-5" />}
          footnote="ส่งลิงก์สอบต่ออายุได้ทันที"
        />
      </>
    );
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-bold text-[#1E293B]">{activeMeta.label}</h2>
            <InfoHint title={activeMeta.labelEn} content={activeMeta.description} />
          </div>
          <p className="text-xs text-[#94A3B8]">{activeMeta.description}</p>
        </div>

        {toast && (
          <div className="inline-flex items-center gap-2 rounded-xl bg-[#ECFAF5] px-3.5 py-2 text-xs font-medium text-[#1CA388] ring-1 ring-emerald-200/80">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            {toast}
          </div>
        )}
      </div>

      {/* Row 1: 4 Context-Aware KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {renderContextualKpis()}
      </div>

      {/* Row 2: Active Content */}
      {activeTab === "content" ||
      activeTab === "courses" ||
      activeTab === "lessons" ||
      activeTab === "materials" ? (
        classroomCourseId ? (
          <div className="space-y-4">
            <ElearningClassroomPanel
              courses={elearningCourses}
              onChange={setElearningCourses}
              onNotify={showToast}
              initialActiveCourseId={classroomCourseId}
              onBack={() => setClassroomCourseId(null)}
              onPassCourseExam={handleCompleteCourseExam}
            />
          </div>
        ) : (
          <UnifiedLmsContentPanel
            onEnterElearningCourse={(courseId) => setClassroomCourseId(courseId)}
            onNotify={showToast}
          />
        )
      ) : (
        <Card className="overflow-hidden">
          <CardContent className="p-5 sm:p-6">
            {activeTab === "questions" && (
              <QuestionBankPanel items={questions} onChange={setQuestions} onNotify={showToast} />
            )}
            {activeTab === "assessments" && (
              <OnlineAssessmentPanel
                items={assessments}
                onChange={setAssessments}
                onNotify={showToast}
                questions={questions}
                onCompleteExam={handleCompleteExam}
                onViewCertificates={() => router.push("/lms?tab=certificates")}
              />
            )}
            {activeTab === "progress" && (
              <LearningProgressPanel items={progressList} onNotify={showToast} />
            )}
            {activeTab === "certificates" && (
              <CertificateManagementPanel
                items={certificates}
                onChange={setCertificates}
                onNotify={showToast}
              />
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
