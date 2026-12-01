export interface MssTeamMember {
  id: string;
  employeeCode: string;
  name: string;
  position: string;
  jobGrade: string;
  kpiProgress: number;
  selfScore: number;
  managerScore: number | null;
  skillReadiness: number;
  idpProgress: number;
  idpStatus: "pending" | "approved" | "completed";
  lmsProgress: number;
  trainingHours: number;
  talentNominated: boolean;
  managerFeedback?: string;
  strengths?: string;
  developmentAreas?: string;
  oneOnOneCompleted?: boolean;
  oneOnOneDate?: string;
}

export interface MssTrainingApprovalItem {
  id: string;
  code: string;
  employeeCode: string;
  employeeName: string;
  courseName: string;
  dateRange: string;
  cost: number;
  reason: string;
  status: "pending" | "approved" | "rejected";
}

export const MSS_MANAGER_PROFILE = {
  name: "ธนกร ศิริสวัสดิ์",
  position: "Engineering Team Lead",
  department: "ฝ่ายวิศวกรรมซอฟต์แวร์",
  teamName: "Core Platform Engineering",
};

export const INITIAL_MSS_TEAM: MssTeamMember[] = [
  {
    id: "TM-01",
    employeeCode: "EMP-1024",
    name: "ณัฐพล เจริญสุข",
    position: "Senior Software Engineer",
    jobGrade: "JG-06",
    kpiProgress: 88,
    selfScore: 4.6,
    managerScore: 4.5,
    skillReadiness: 92,
    idpProgress: 80,
    idpStatus: "approved",
    lmsProgress: 85,
    trainingHours: 24,
    talentNominated: true,
    managerFeedback: "ผลงานโดดเด่นมาก โดยเฉพาะการปรับปรุงประสิทธิภาพระบบ Core API และความเป็นผู้นำในงานโปรเจกต์ Auth",
    strengths: "System Architecture, Problem Solving, Code Quality",
    developmentAreas: "People Management และการมอบหมายงานให้ Junior เพิ่มขึ้น",
    oneOnOneCompleted: true,
    oneOnOneDate: "28 พ.ย. 2569",
  },
  {
    id: "TM-02",
    employeeCode: "EMP-1052",
    name: "ภูมิพัฒน์ อินทรักษา",
    position: "Tech Lead",
    jobGrade: "JG-07",
    kpiProgress: 92,
    selfScore: 4.7,
    managerScore: null,
    skillReadiness: 88,
    idpProgress: 35,
    idpStatus: "pending",
    lmsProgress: 100,
    trainingHours: 32,
    talentNominated: true,
    oneOnOneCompleted: false,
  },
  {
    id: "TM-03",
    employeeCode: "EMP-1104",
    name: "กิตติพงศ์ วัฒนชัย",
    position: "Backend Developer",
    jobGrade: "JG-05",
    kpiProgress: 74,
    selfScore: 4.0,
    managerScore: null,
    skillReadiness: 75,
    idpProgress: 50,
    idpStatus: "pending",
    lmsProgress: 60,
    trainingHours: 18,
    talentNominated: false,
  },
  {
    id: "TM-04",
    employeeCode: "EMP-1119",
    name: "นภัสสร พงษ์เจริญ",
    position: "Frontend Developer",
    jobGrade: "JG-05",
    kpiProgress: 85,
    selfScore: 4.3,
    managerScore: 4.4,
    skillReadiness: 85,
    idpProgress: 100,
    idpStatus: "completed",
    lmsProgress: 95,
    trainingHours: 30,
    talentNominated: false,
  },
  {
    id: "TM-05",
    employeeCode: "EMP-1064",
    name: "วีรยุทธ พิทักษ์กุล",
    position: "Senior DevOps Specialist",
    jobGrade: "JG-06",
    kpiProgress: 90,
    selfScore: 4.5,
    managerScore: 4.6,
    skillReadiness: 94,
    idpProgress: 85,
    idpStatus: "approved",
    lmsProgress: 100,
    trainingHours: 34,
    talentNominated: true,
  },
  {
    id: "TM-06",
    employeeCode: "EMP-1128",
    name: "ธนัชชา ศรีสุวรรณ",
    position: "QA Automation Engineer",
    jobGrade: "JG-05",
    kpiProgress: 78,
    selfScore: 4.1,
    managerScore: null,
    skillReadiness: 80,
    idpProgress: 65,
    idpStatus: "pending",
    lmsProgress: 70,
    trainingHours: 22,
    talentNominated: false,
  },
];

export const INITIAL_MSS_APPROVALS: MssTrainingApprovalItem[] = [
  {
    id: "APR-01",
    code: "REQ-TRN-01",
    employeeCode: "EMP-1024",
    employeeName: "ณัฐพล เจริญสุข",
    courseName: "Leadership for New Managers & Coaching (รุ่นที่ 3)",
    dateRange: "10–11 ธ.ค. 2569",
    cost: 12000,
    reason: "ปิด Gap ทักษะ Leadership ตามแผน IDP เตรียมขึ้น Tech Lead",
    status: "pending",
  },
  {
    id: "APR-02",
    code: "REQ-TRN-02",
    employeeCode: "EMP-1104",
    employeeName: "กิตติพงศ์ วัฒนชัย",
    courseName: "Cloud Security & Microservices Architecture",
    dateRange: "18–19 ธ.ค. 2569",
    cost: 15000,
    reason: "เพิ่มทักษะความปลอดภัยระบบ Backend สำหรับโปรเจกต์ Q1/2570",
    status: "pending",
  },
  {
    id: "APR-03",
    code: "REQ-TRN-03",
    employeeCode: "EMP-1119",
    employeeName: "นภัสสร พงษ์เจริญ",
    courseName: "Practical Generative AI for Engineering Teams",
    dateRange: "16 ธ.ค. 2569",
    cost: 8500,
    reason: "ประยุกต์ใช้ AI ช่วยเพิ่มความเร็วในการพัฒนา Frontend",
    status: "approved",
  },
  {
    id: "APR-04",
    code: "REQ-TRN-04",
    employeeCode: "EMP-1128",
    employeeName: "ธนัชชา ศรีสุวรรณ",
    courseName: "Automated Testing & CI/CD Quality Engineering",
    dateRange: "20–21 ธ.ค. 2569",
    cost: 11000,
    reason: "ยกระดับการทดสอบอัตโนมัติใน Pipeline ของทีม Core Platform",
    status: "pending",
  },
];
