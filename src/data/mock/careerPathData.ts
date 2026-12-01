export type CareerTrackType = "Management" | "Specialist" | "Dual";
export type CareerReadinessStatus = "ready-now" | "developing" | "exploring";

export interface JobFamilyItem {
  id: string;
  code: string;
  name: string;
  nameEn: string;
  departmentScope: string;
  departmentNames?: string[];
  familyHead?: string;
  gradeRange?: string;
  keyRoles?: string[];
  coreCompetencies?: string[];
  positionsCount: number;
  employeesCount: number;
  description: string;
  active: boolean;
}

export interface CareerPathItem {
  id: string;
  code: string;
  jobFamilyName: string;
  trackName: string;
  trackType: CareerTrackType;
  steps: string[];
  minYearsToTop: number;
  description?: string;
  active: boolean;
}

export interface CareerRequirementItem {
  id: string;
  code: string;
  fromPosition: string;
  toPosition: string;
  jobFamilyName: string;
  minTenureYears: number;
  minPerfGrade: string;
  requiredSkills: string;
  requiredCert: string;
  evaluationProcess?: string;
  notes?: string;
}

export interface CareerReadinessChecklist {
  tenureMet: boolean;
  perfMet: boolean;
  skillsMet: boolean;
  certMet: boolean;
}

export interface EmployeeCareerPlanItem {
  id: string;
  code: string;
  employeeCode: string;
  employeeName: string;
  department: string;
  careerPathCode?: string;
  currentPosition: string;
  targetPosition: string;
  trackType: CareerTrackType;
  timeframe: string;
  readiness: number;
  checklist?: CareerReadinessChecklist;
  gapToTarget?: string;
  mentorName: string;
  mentorNotes?: string;
  linkedIdpCode?: string;
  status: CareerReadinessStatus;
}

export const INITIAL_JOB_FAMILIES: JobFamilyItem[] = [
  {
    id: "JF-01",
    code: "JF-TECH",
    name: "เทคโนโลยีและวิศวกรรมซอฟต์แวร์",
    nameEn: "Technology & Software Engineering",
    departmentScope: "ฝ่ายวิศวกรรมซอฟต์แวร์, ฝ่ายโครงสร้างพื้นฐานไอที",
    departmentNames: ["ฝ่ายวิศวกรรมซอฟต์แวร์"],
    familyHead: "ธนกร ศิริสวัสดิ์ (VP Engineering)",
    gradeRange: "JG-04 – JG-09",
    keyRoles: ["Software Engineer", "Senior Software Engineer", "Tech Lead", "Engineering Manager", "Principal Architect"],
    coreCompetencies: ["FC-01", "FC-02", "MC-02"],
    positionsCount: 12,
    employeesCount: 118,
    description: "ครอบคลุมสายงานพัฒนาซอฟต์แวร์ สถาปัตยกรรมระบบ Cloud และความปลอดภัยไซเบอร์",
    active: true,
  },
  {
    id: "JF-02",
    code: "JF-HR",
    name: "บริหารและพัฒนาทรัพยากรบุคคล",
    nameEn: "People & Organization (HR)",
    departmentScope: "ฝ่ายพัฒนาทรัพยากรบุคคล (HRD)",
    departmentNames: ["ฝ่ายพัฒนาทรัพยากรบุคคล (HRD)"],
    familyHead: "พิมพ์ชนก วัฒนากูล (HRD Manager)",
    gradeRange: "JG-04 – JG-08",
    keyRoles: ["HR Officer", "HR Business Partner", "HRD Specialist", "HRD Manager"],
    coreCompetencies: ["CC-01", "CC-02", "FC-02"],
    positionsCount: 7,
    employeesCount: 34,
    description: "สายงาน HRM, HRBP, การพัฒนาบุคลากร (HRD) และ People Analytics",
    active: true,
  },
  {
    id: "JF-03",
    code: "JF-COM",
    name: "การขายและการตลาดเชิงพาณิชย์",
    nameEn: "Commercial & Key Accounts",
    departmentScope: "ฝ่ายขายและการตลาด",
    departmentNames: ["ฝ่ายขายและการตลาด"],
    familyHead: "วราภรณ์ สุขสวัสดิ์ (Head of Enterprise Sales)",
    gradeRange: "JG-04 – JG-09",
    keyRoles: ["Account Executive", "Key Account Manager", "Sales Manager", "Head of Enterprise Sales"],
    coreCompetencies: ["CC-01", "CC-02", "MC-01"],
    positionsCount: 9,
    employeesCount: 96,
    description: "สายงานบริหารลูกค้ารายใหญ่ พัฒนาธุรกิจ และการตลาดดิจิทัล",
    active: true,
  },
  {
    id: "JF-04",
    code: "JF-OPS",
    name: "ปฏิบัติการและส่งมอบบริการ",
    nameEn: "Operations & Service Delivery",
    departmentScope: "ฝ่ายปฏิบัติการและบริการ",
    departmentNames: ["ฝ่ายปฏิบัติการและบริการ"],
    familyHead: "สุรชัย มั่นคง (Operations Manager)",
    gradeRange: "JG-03 – JG-08",
    keyRoles: ["Operations Officer", "Operations Supervisor", "Operations Manager", "Head of Operations"],
    coreCompetencies: ["CC-01", "MC-01"],
    positionsCount: 10,
    employeesCount: 142,
    description: "สายงานบริหารการส่งมอบบริการ ศูนย์ปฏิบัติการ และควบคุมมาตรฐาน SLA",
    active: true,
  },
  {
    id: "JF-05",
    code: "JF-DATA",
    name: "ข้อมูลและปัญญาประดิษฐ์",
    nameEn: "Data & AI Analytics",
    departmentScope: "ฝ่ายวิศวกรรมข้อมูลและกลยุทธ์",
    departmentNames: ["ฝ่ายวิศวกรรมข้อมูลและกลยุทธ์"],
    familyHead: "อภิชาติ ธรรมาภิบาล",
    gradeRange: "JG-05 – JG-09",
    keyRoles: ["Data Analyst", "Data Engineer", "Senior Data Scientist", "Head of Data"],
    coreCompetencies: ["FC-02", "MC-02"],
    positionsCount: 6,
    employeesCount: 28,
    description: "สายงานวิเคราะห์ข้อมูลธุรกิจ Data Engineering และประยุกต์ใช้ AI",
    active: true,
  },
  {
    id: "JF-06",
    code: "JF-UX",
    name: "ออกแบบผลิตภัณฑ์และประสบการณ์ผู้ใช้",
    nameEn: "Product Design & UX",
    departmentScope: "ฝ่ายออกแบบผลิตภัณฑ์และ UX",
    departmentNames: ["ฝ่ายออกแบบผลิตภัณฑ์และ UX"],
    familyHead: "อภิชาติ ธรรมาภิบาล",
    gradeRange: "JG-04 – JG-08",
    keyRoles: ["UX/UI Designer", "Senior Product Designer", "Design Lead"],
    coreCompetencies: ["CC-01", "CC-02"],
    positionsCount: 5,
    employeesCount: 24,
    description: "สายงาน UX Research, UI Design, Design System และ Product Strategy",
    active: true,
  },
  {
    id: "JF-07",
    code: "JF-FIN",
    name: "การเงิน บัญชี และวิเคราะห์ธุรกิจ",
    nameEn: "Finance & Accounting",
    departmentScope: "ฝ่ายการเงินและบัญชี",
    departmentNames: ["ฝ่ายการเงินและบัญชี"],
    familyHead: "รัตนาภรณ์ กิจเจริญ",
    gradeRange: "JG-04 – JG-08",
    keyRoles: ["Accountant", "Financial Analyst", "Senior Financial Analyst", "Finance Manager"],
    coreCompetencies: ["FC-02", "MC-02"],
    positionsCount: 7,
    employeesCount: 40,
    description: "สายงานบัญชีบริหาร ควบคุมงบประมาณ FP&A และการวิเคราะห์การลงทุน",
    active: true,
  },
];

export const INITIAL_CAREER_PATHS: CareerPathItem[] = [
  {
    id: "CP-01",
    code: "CP-TECH-M",
    jobFamilyName: "เทคโนโลยีและวิศวกรรมซอฟต์แวร์",
    trackName: "Engineering Management Track",
    trackType: "Management",
    steps: [
      "Software Engineer (JG-05)",
      "Senior Software Engineer (JG-06)",
      "Engineering Team Lead (JG-07)",
      "Engineering Manager (JG-08)",
      "VP of Engineering (JG-10)",
    ],
    minYearsToTop: 8,
    active: true,
  },
  {
    id: "CP-02",
    code: "CP-TECH-S",
    jobFamilyName: "เทคโนโลยีและวิศวกรรมซอฟต์แวร์",
    trackName: "Principal & Architecture Specialist Track",
    trackType: "Specialist",
    steps: [
      "Software Engineer (JG-05)",
      "Senior Software Engineer (JG-06)",
      "Staff Engineer (JG-07)",
      "Principal Architect (JG-08)",
    ],
    minYearsToTop: 7,
    active: true,
  },
  {
    id: "CP-03",
    code: "CP-HR-D",
    jobFamilyName: "บริหารและพัฒนาทรัพยากรบุคคล",
    trackName: "HR Business Partner & HRD Leadership",
    trackType: "Dual",
    steps: [
      "HR Officer (JG-04)",
      "Senior HR Specialist (JG-05)",
      "HR Business Partner (JG-06)",
      "HRD Manager (JG-08)",
      "People Director (JG-09)",
    ],
    minYearsToTop: 7,
    active: true,
  },
  {
    id: "CP-04",
    code: "CP-COM-M",
    jobFamilyName: "การขายและการตลาดเชิงพาณิชย์",
    trackName: "Enterprise Sales Leadership",
    trackType: "Management",
    steps: [
      "Account Executive (JG-05)",
      "Key Account Manager (JG-06)",
      "Sales Team Lead (JG-07)",
      "Head of Enterprise Sales (JG-09)",
    ],
    minYearsToTop: 6,
    active: true,
  },
  {
    id: "CP-05",
    code: "CP-DATA-S",
    jobFamilyName: "ข้อมูลและปัญญาประดิษฐ์",
    trackName: "Data Science & AI Specialist Track",
    trackType: "Specialist",
    steps: [
      "Data Analyst (JG-05)",
      "Senior Data Analyst (JG-06)",
      "Lead Data Scientist (JG-07)",
      "Principal AI Scientist (JG-08)",
    ],
    minYearsToTop: 7,
    active: true,
  },
  {
    id: "CP-06",
    code: "CP-UX-D",
    jobFamilyName: "ออกแบบผลิตภัณฑ์และประสบการณ์ผู้ใช้",
    trackName: "Product Design & UX Leadership",
    trackType: "Dual",
    steps: [
      "Product Designer (JG-05)",
      "Senior Product Designer (JG-06)",
      "Design Lead (JG-07)",
      "Head of Product Design (JG-09)",
    ],
    minYearsToTop: 7,
    active: true,
  },
  {
    id: "CP-07",
    code: "CP-FIN-M",
    jobFamilyName: "การเงิน บัญชี และวิเคราะห์ธุรกิจ",
    trackName: "Corporate Finance & FP&A Management",
    trackType: "Management",
    steps: [
      "Financial Analyst (JG-05)",
      "Senior Financial Analyst (JG-06)",
      "Finance Manager (JG-08)",
      "Finance Director (JG-09)",
    ],
    minYearsToTop: 8,
    active: true,
  },
];

export const INITIAL_CAREER_REQUIREMENTS: CareerRequirementItem[] = [
  {
    id: "CR-01",
    code: "REQ-01",
    fromPosition: "Senior Software Engineer (JG-06)",
    toPosition: "Engineering Team Lead (JG-07)",
    jobFamilyName: "เทคโนโลยีและวิศวกรรมซอฟต์แวร์",
    minTenureYears: 2,
    minPerfGrade: "เกรด B+ ขึ้นไป (2 รอบติด)",
    requiredSkills: "System Architecture Lv.4, People Leadership Lv.3",
    requiredCert: "AWS Solutions Architect หรือเทียบเท่า",
  },
  {
    id: "CR-02",
    code: "REQ-02",
    fromPosition: "HR Business Partner (JG-06)",
    toPosition: "HRD Manager (JG-08)",
    jobFamilyName: "บริหารและพัฒนาทรัพยากรบุคคล",
    minTenureYears: 3,
    minPerfGrade: "เกรด A / B+ ต่อเนื่อง",
    requiredSkills: "Data & AI Literacy Lv.4, Strategic Decision Lv.4",
    requiredCert: "SHRM-CP หรือ HR Analytics Certificate",
  },
  {
    id: "CR-03",
    code: "REQ-03",
    fromPosition: "Key Account Manager (JG-06)",
    toPosition: "Sales Team Lead (JG-07)",
    jobFamilyName: "การขายและการตลาดเชิงพาณิชย์",
    minTenureYears: 2,
    minPerfGrade: "บรรลุเป้ายอดขาย ≥ 105%",
    requiredSkills: "Customer Focus Lv.4, People Leadership Lv.3",
    requiredCert: "ผ่านหลักสูตร Leadership for New Managers",
  },
  {
    id: "CR-04",
    code: "REQ-04",
    fromPosition: "Operations Supervisor (JG-05)",
    toPosition: "Operations Manager (JG-07)",
    jobFamilyName: "ปฏิบัติการและส่งมอบบริการ",
    minTenureYears: 2,
    minPerfGrade: "เกรด B+ ขึ้นไป",
    requiredSkills: "Agile Delivery Lv.3, Coaching Lv.3",
    requiredCert: "PMP หรือ Lean Six Sigma Green Belt",
  },
];

export const INITIAL_EMPLOYEE_CAREER_PLANS: EmployeeCareerPlanItem[] = [
  {
    id: "ECP-01",
    code: "CPL-69-01",
    employeeCode: "EMP-1024",
    employeeName: "ณัฐพล เจริญสุข",
    department: "ฝ่ายวิศวกรรมซอฟต์แวร์",
    careerPathCode: "CP-TECH-M",
    currentPosition: "Senior Software Engineer (JG-06)",
    targetPosition: "Engineering Team Lead (JG-07)",
    trackType: "Management",
    timeframe: "ภายใน 12 เดือน",
    readiness: 82,
    checklist: { tenureMet: true, perfMet: true, skillsMet: false, certMet: true },
    gapToTarget: "อยู่ระหว่างยกระดับ People Leadership Lv.3 ผ่านโปรเจกต์ย้ายระบบ Auth ข้าม 3 ทีม",
    mentorName: "ธนกร ศิริสวัสดิ์",
    mentorNotes: "ทักษะ Technical และ Architecture พร้อมแล้ว เหลือเก็บประสบการณ์บริหารทีมข้ามสายงาน",
    linkedIdpCode: "IDP-69-01",
    status: "developing",
  },
  {
    id: "ECP-02",
    code: "CPL-69-02",
    employeeCode: "EMP-1045",
    employeeName: "ปวีณา เลิศศิริ",
    department: "ฝ่ายทรัพยากรบุคคล",
    careerPathCode: "CP-HR-D",
    currentPosition: "HR Business Partner (JG-06)",
    targetPosition: "HRD Manager (JG-08)",
    trackType: "Dual",
    timeframe: "ภายใน 18 เดือน",
    readiness: 90,
    checklist: { tenureMet: true, perfMet: true, skillsMet: true, certMet: true },
    gapToTarget: "ผ่านเกณฑ์ครบทั้ง 4 ด้าน พร้อมเสนอชื่อต่อคณะกรรมการเลื่อนระดับรอบถัดไป",
    mentorName: "พิมพ์ชนก วัฒนากูล",
    mentorNotes: "ผลงาน People Analytics โดดเด่นมาก สามารถบริหารโครงการระดับองค์กรได้",
    linkedIdpCode: "IDP-69-02",
    status: "ready-now",
  },
  {
    id: "ECP-03",
    code: "CPL-69-03",
    employeeCode: "EMP-1088",
    employeeName: "ศิริพร รัตนวงศ์",
    department: "ฝ่ายขายและการตลาด",
    careerPathCode: "CP-COM-M",
    currentPosition: "Key Account Manager (JG-06)",
    targetPosition: "Sales Team Lead (JG-07)",
    trackType: "Management",
    timeframe: "ภายใน 6 เดือน",
    readiness: 95,
    checklist: { tenureMet: true, perfMet: true, skillsMet: true, certMet: true },
    gapToTarget: "พร้อมเลื่อนระดับทันที (Ready Now)",
    mentorName: "วราภรณ์ สุขสวัสดิ์",
    mentorNotes: "รักษา Retention ลูกค้ารายใหญ่ได้ดีเยี่ยม และช่วยโค้ชน้องในทีมขายได้แล้ว",
    linkedIdpCode: "IDP-69-04",
    status: "ready-now",
  },
  {
    id: "ECP-04",
    code: "CPL-69-04",
    employeeCode: "EMP-1071",
    employeeName: "อรรถพล แสงทอง",
    department: "ฝ่ายปฏิบัติการและบริการ",
    careerPathCode: "CP-OPS-M",
    currentPosition: "Operations Supervisor (JG-05)",
    targetPosition: "Operations Manager (JG-07)",
    trackType: "Management",
    timeframe: "ภายใน 24 เดือน",
    readiness: 55,
    checklist: { tenureMet: true, perfMet: true, skillsMet: false, certMet: false },
    gapToTarget: "ต้องพัฒนาทักษะ Coaching Lv.3 และเตรียมสอบต่ออายุใบรับรอง PMP",
    mentorName: "สุรชัย มั่นคง",
    mentorNotes: "เน้นการโค้ชชิ่ง 1-on-1 ให้สม่ำเสมอและลดการสั่งการโดยตรง",
    linkedIdpCode: "IDP-69-03",
    status: "exploring",
  },
  {
    id: "ECP-05",
    code: "CPL-69-05",
    employeeCode: "EMP-1052",
    employeeName: "ภูมิพัฒน์ อินทรักษา",
    department: "ฝ่ายวิศวกรรมซอฟต์แวร์",
    careerPathCode: "CP-TECH-S",
    currentPosition: "Tech Lead (JG-07)",
    targetPosition: "Principal Architect (JG-08)",
    trackType: "Specialist",
    timeframe: "ภายใน 12 เดือน",
    readiness: 78,
    checklist: { tenureMet: true, perfMet: true, skillsMet: false, certMet: true },
    gapToTarget: "พัฒนาการคิดเชิงกลยุทธ์ระดับองค์กรและจัดทำ Tech Roadmap 2570",
    mentorName: "ธนกร ศิริสวัสดิ์",
    mentorNotes: "อยู่ระหว่าง Executive Mentoring กับ CTO เดือนละ 1 ครั้ง",
    linkedIdpCode: "IDP-69-05",
    status: "developing",
  },
];
