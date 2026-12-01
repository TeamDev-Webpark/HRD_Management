export type IdpPlanStatus = "draft" | "revision" | "approved" | "in-progress" | "completed";
export type IdpPurpose = "skill-gap" | "career-growth" | "performance" | "role-transition";
export type IdpMethod = "70-ojt" | "20-coaching" | "10-training";
export type IdpActivityStatus = "planned" | "in-progress" | "done";
export type IdpTrackStatus = "on-track" | "at-risk" | "completed";
export type IdpEvalResult = "exceed" | "achieved" | "developing" | "pending";

export interface EmployeeIdpItem {
  id: string;
  code: string;
  employeeCode: string;
  employeeName: string;
  position: string;
  department: string;
  cycle: string;
  purpose?: IdpPurpose;
  competencyCode?: string;
  competencyName?: string;
  currentLevel?: number;
  targetLevel?: number;
  focusGoal: string;
  successCriteria?: string;
  startDate?: string;
  endDate?: string;
  budgetEstimate?: number;
  managerName: string;
  mentorName?: string;
  revisionNote?: string;
  activitiesCount: number;
  progress: number;
  status: IdpPlanStatus;
}

export interface IdpActivityItem {
  id: string;
  code: string;
  idpCode: string;
  employeeCode?: string;
  employeeName: string;
  department: string;
  competencyName?: string;
  title: string;
  method: IdpMethod;
  startDate?: string;
  dueDate: string;
  estimatedHours?: number;
  budget?: number;
  coachOrProvider?: string;
  deliverable?: string;
  evidenceNote?: string;
  progress: number;
  status: IdpActivityStatus;
}

export interface IdpCheckinHistory {
  id: string;
  date: string;
  progress: number;
  status: IdpTrackStatus;
  evidence: string;
  feedback: string;
  updatedBy: string;
}

export interface IdpTrackingItem {
  id: string;
  code: string;
  idpCode?: string;
  activityCode?: string;
  employeeName: string;
  department: string;
  activityTitle: string;
  method?: IdpMethod;
  dueDate?: string;
  updatedDate: string;
  progress: number;
  evidenceNote: string;
  evidenceAttachment?: string;
  managerName?: string;
  managerFeedback: string;
  blockerNote?: string;
  nextStep?: string;
  status: IdpTrackStatus;
  history?: IdpCheckinHistory[];
}

export type IdpNextAction = "close-plan" | "career-ready" | "carry-over" | "mentor-role";

export interface IdpEvaluationItem {
  id: string;
  code: string;
  idpCode?: string;
  employeeCode: string;
  employeeName: string;
  position: string;
  department: string;
  competencyCode?: string;
  competencyName?: string;
  focusGoal: string;
  successCriteria?: string;
  beforeLevel: number;
  targetLevel?: number;
  afterLevel: number | null;
  activitiesCompleted?: string;
  impactEvidence?: string;
  evaluatorFeedback?: string;
  nextAction?: IdpNextAction;
  evaluatorName: string;
  evaluatedDate: string;
  result: IdpEvalResult;
}

export const INITIAL_EMPLOYEE_IDPS: EmployeeIdpItem[] = [
  {
    id: "IDP-01",
    code: "IDP-69-01",
    employeeCode: "EMP-1024",
    employeeName: "ณัฐพล เจริญสุข",
    position: "Senior Software Engineer",
    department: "ฝ่ายวิศวกรรมซอฟต์แวร์",
    cycle: "IDP 2569",
    purpose: "career-growth",
    competencyCode: "MC-01",
    competencyName: "ภาวะผู้นำและการโค้ชชิ่งทีมงาน",
    currentLevel: 2,
    targetLevel: 3,
    focusGoal: "ยกระดับภาวะผู้นำและทักษะการสื่อสารข้ามทีมเพื่อเตรียมขึ้น Tech Lead",
    successCriteria: "เป็น Project Lead ส่งมอบระบบ Auth ข้าม 3 ทีมสำเร็จตาม SLA และผ่านผลประเมินสมรรถนะ MC-01 ระดับ 3",
    startDate: "2026-01-15",
    endDate: "2026-12-30",
    budgetEstimate: 15000,
    managerName: "ธนกร ศิริสวัสดิ์",
    mentorName: "ธนกร ศิริสวัสดิ์ (VP Engineering)",
    activitiesCount: 4,
    progress: 75,
    status: "in-progress",
  },
  {
    id: "IDP-02",
    code: "IDP-69-02",
    employeeCode: "EMP-1045",
    employeeName: "ปวีณา เลิศศิริ",
    position: "HR Business Partner",
    department: "ฝ่ายทรัพยากรบุคคล",
    cycle: "IDP 2569",
    purpose: "skill-gap",
    competencyCode: "FC-02",
    competencyName: "การวิเคราะห์ข้อมูลและ AI Literacy",
    currentLevel: 3,
    targetLevel: 4,
    focusGoal: "พัฒนาทักษะ People Analytics & Generative AI สำหรับวิเคราะห์ข้อมูล HR",
    successCriteria: "สร้าง Automated Power BI Dashboard วิเคราะห์ Turnover และทำ Predictive Model ใช้งานจริงในฝ่าย HR",
    startDate: "2026-02-01",
    endDate: "2026-11-30",
    budgetEstimate: 18500,
    managerName: "พิมพ์ชนก วัฒนากูล",
    mentorName: "ศุภชัย ดาต้าเอ็นจิเนียร์ (Data Lead)",
    activitiesCount: 3,
    progress: 85,
    status: "in-progress",
  },
  {
    id: "IDP-03",
    code: "IDP-69-03",
    employeeCode: "EMP-1071",
    employeeName: "อรรถพล แสงทอง",
    position: "Operations Supervisor",
    department: "ฝ่ายปฏิบัติการและบริการ",
    cycle: "IDP 2569",
    purpose: "skill-gap",
    competencyCode: "MC-01",
    competencyName: "ภาวะผู้นำและการโค้ชชิ่งทีมงาน",
    currentLevel: 2,
    targetLevel: 3,
    focusGoal: "เสริมทักษะ People Leadership & Coaching สำหรับหัวหน้างานระดับต้น",
    successCriteria: "จัดทำ 1-on-1 Coaching ให้สมาชิกในทีมครบทุกคนอย่างน้อยเดือนละ 1 ครั้ง และคะแนนความพึงพอใจทีมเพิ่มเป็น ≥ 4.2/5",
    startDate: "2026-03-01",
    endDate: "2026-12-20",
    budgetEstimate: 12000,
    managerName: "สุรชัย มั่นคง",
    mentorName: "สุรชัย มั่นคง (Operations Manager)",
    activitiesCount: 3,
    progress: 40,
    status: "approved",
  },
  {
    id: "IDP-04",
    code: "IDP-69-04",
    employeeCode: "EMP-1088",
    employeeName: "ศิริพร รัตนวงศ์",
    position: "Key Account Manager",
    department: "ฝ่ายขายและการตลาด",
    cycle: "IDP 2569",
    purpose: "performance",
    competencyCode: "CC-02",
    competencyName: "การสื่อสารและการทำงานร่วมกันข้ามสายงาน",
    currentLevel: 3,
    targetLevel: 4,
    focusGoal: "ประยุกต์ใช้ Agile Project Delivery เพื่อบริหารโครงการลูกค้าองค์กร",
    successCriteria: "นำร่อง Sprint Review กับลูกค้า Enterprise 3 ราย คะแนนส่งมอบ ≥ 4.5/5 และลดข้อผิดพลาดการสื่อสารข้ามทีมลง 30%",
    startDate: "2026-01-10",
    endDate: "2026-11-10",
    budgetEstimate: 9500,
    managerName: "วราภรณ์ สุขสวัสดิ์",
    mentorName: "วราภรณ์ สุขสวัสดิ์",
    activitiesCount: 3,
    progress: 100,
    status: "completed",
  },
  {
    id: "IDP-05",
    code: "IDP-69-05",
    employeeCode: "EMP-1052",
    employeeName: "ภูมิพัฒน์ อินทรักษา",
    position: "Tech Lead",
    department: "ฝ่ายวิศวกรรมซอฟต์แวร์",
    cycle: "IDP 2569",
    purpose: "career-growth",
    competencyCode: "MC-02",
    competencyName: "การคิดเชิงกลยุทธ์และการตัดสินใจด้วยข้อมูล",
    currentLevel: 3,
    targetLevel: 4,
    focusGoal: "วางแผนกลยุทธ์เทคโนโลยีและการตัดสินใจด้วยข้อมูลระดับผู้จัดการ",
    successCriteria: "จัดทำแผน Tech Roadmap ประจำปี 2570 พร้อมวิเคราะห์ ROI และผ่านการอนุมัติจาก CTO",
    startDate: "2026-06-01",
    endDate: "2027-01-31",
    budgetEstimate: 25000,
    managerName: "ธนกร ศิริสวัสดิ์",
    mentorName: "CTO (Executive Mentor)",
    activitiesCount: 2,
    progress: 20,
    status: "draft",
  },
];

export const INITIAL_IDP_ACTIVITIES: IdpActivityItem[] = [
  {
    id: "ACT-01",
    code: "ACT-69-01",
    idpCode: "IDP-69-01",
    employeeCode: "EMP-1024",
    employeeName: "ณัฐพล เจริญสุข",
    department: "ฝ่ายวิศวกรรมซอฟต์แวร์",
    competencyName: "ภาวะผู้นำและการโค้ชชิ่งทีมงาน",
    title: "เป็น Project Lead ดูแลโปรเจกต์ย้ายระบบ Auth ข้าม 3 ทีม",
    method: "70-ojt",
    startDate: "2026-06-01",
    dueDate: "30 ธ.ค. 2569",
    estimatedHours: 60,
    budget: 0,
    coachOrProvider: "ธนกร ศิริสวัสดิ์ (Project Sponsor)",
    deliverable: "เอกสาร Architecture Migration Plan และส่งมอบระบบ Production ข้าม 3 ทีมโดย Zero Downtime",
    evidenceNote: "ส่งมอบ Phase 1 สำเร็จตามกำหนดและจัด Sprint Retrospective ครบ 4 รอบ",
    progress: 80,
    status: "in-progress",
  },
  {
    id: "ACT-02",
    code: "ACT-69-02",
    idpCode: "IDP-69-02",
    employeeCode: "EMP-1045",
    employeeName: "ปวีณา เลิศศิริ",
    department: "ฝ่ายทรัพยากรบุคคล",
    competencyName: "การวิเคราะห์ข้อมูลและ AI Literacy",
    title: "อบรมหลักสูตร HR & Business Data Storytelling with Power BI",
    method: "10-training",
    startDate: "2026-10-01",
    dueDate: "15 พ.ย. 2569",
    estimatedHours: 18,
    budget: 9500,
    coachOrProvider: "LMS องค์กร / DataRockie Academy",
    deliverable: "ใบรับรองการจบหลักสูตร (คะแนน ≥ 80%) และ HR Turnover Dashboard 1 ชุด",
    evidenceNote: "สอบผ่าน 92% และสร้าง Dashboard วิเคราะห์ Turnover ของฝ่าย HR ใช้งานจริงแล้ว",
    progress: 100,
    status: "done",
  },
  {
    id: "ACT-03",
    code: "ACT-69-03",
    idpCode: "IDP-69-03",
    employeeCode: "EMP-1071",
    employeeName: "อรรถพล แสงทอง",
    department: "ฝ่ายปฏิบัติการและบริการ",
    competencyName: "ภาวะผู้นำและการโค้ชชิ่งทีมงาน",
    title: "Shadowing & 1-on-1 Coaching การบริหารทีมกับผู้จัดการฝ่าย",
    method: "20-coaching",
    startDate: "2026-07-01",
    dueDate: "20 ธ.ค. 2569",
    estimatedHours: 12,
    budget: 0,
    coachOrProvider: "สุรชัย มั่นคง (Operations Manager — 6 ครั้ง)",
    deliverable: "บันทึก Coaching Log ครบ 6 ครั้ง และแผนพัฒนาสมาชิกทีมรายบุคคล",
    evidenceNote: "เข้าพบ Coach ไปแล้ว 2 จาก 6 ครั้ง เนื่องจากติดช่วงงานปฏิบัติการหนาแน่น",
    progress: 45,
    status: "in-progress",
  },
  {
    id: "ACT-04",
    code: "ACT-69-04",
    idpCode: "IDP-69-04",
    employeeCode: "EMP-1088",
    employeeName: "ศิริพร รัตนวงศ์",
    department: "ฝ่ายขายและการตลาด",
    competencyName: "การสื่อสารและการทำงานร่วมกันข้ามสายงาน",
    title: "นำ Sprint Review มาใช้ในการติดตามส่งมอบงานลูกค้า Enterprise",
    method: "70-ojt",
    startDate: "2026-05-01",
    dueDate: "10 พ.ย. 2569",
    estimatedHours: 40,
    budget: 0,
    coachOrProvider: "วราภรณ์ สุขสวัสดิ์ (หัวหน้าฝ่ายขาย)",
    deliverable: "รายงานสรุปผล Sprint Review ลูกค้า Enterprise 3 ราย และคะแนนความพึงพอใจ ≥ 4.5/5",
    evidenceNote: "นำร่องกับลูกค้า 3 ราย คะแนนความพึงพอใจการส่งมอบเพิ่มเป็น 4.8/5",
    progress: 100,
    status: "done",
  },
  {
    id: "ACT-05",
    code: "ACT-69-05",
    idpCode: "IDP-69-05",
    employeeCode: "EMP-1052",
    employeeName: "ภูมิพัฒน์ อินทรักษา",
    department: "ฝ่ายวิศวกรรมซอฟต์แวร์",
    competencyName: "การคิดเชิงกลยุทธ์และการตัดสินใจด้วยข้อมูล",
    title: "Executive Mentoring ด้าน Tech Strategy กับ CTO เดือนละ 1 ครั้ง",
    method: "20-coaching",
    startDate: "2026-09-01",
    dueDate: "31 ม.ค. 2570",
    estimatedHours: 10,
    budget: 0,
    coachOrProvider: "CTO (Executive Mentor — 5 ครั้ง)",
    deliverable: "เอกสาร Tech Strategy Roadmap 2570 และข้อสรุปการประเมิน ROI ระบบหลัก",
    evidenceNote: "เริ่มนัดหมายรอบแรกและจัดเตรียมเอกสาร Baseline แล้ว",
    progress: 15,
    status: "planned",
  },
];

export const INITIAL_IDP_TRACKINGS: IdpTrackingItem[] = [
  {
    id: "TRK-01",
    code: "TRK-69-01",
    idpCode: "IDP-69-01",
    activityCode: "ACT-69-01",
    employeeName: "ณัฐพล เจริญสุข",
    department: "ฝ่ายวิศวกรรมซอฟต์แวร์",
    activityTitle: "เป็น Project Lead ดูแลโปรเจกต์ย้ายระบบ Auth ข้าม 3 ทีม",
    method: "70-ojt",
    dueDate: "30 ธ.ค. 2569",
    updatedDate: "22 พ.ย. 2569",
    progress: 80,
    evidenceNote: "ส่งมอบ Phase 1 สำเร็จตามกำหนดและจัด Sprint Retrospective ครบ 4 รอบ",
    evidenceAttachment: "Auth_Migration_Phase1_SignOff.pdf",
    managerName: "ธนกร ศิริสวัสดิ์",
    managerFeedback: "สื่อสารชัดเจนขึ้นมาก แนะนำเพิ่มการสรุปความเสี่ยงให้ผู้บริหารสั้นกระชับ",
    nextStep: "เตรียม Cutover Phase 2 และสรุปรายงาน Post-Implementation Review",
    status: "on-track",
    history: [
      {
        id: "HIS-01-1",
        date: "15 ก.ย. 2569",
        progress: 40,
        status: "on-track",
        evidence: "วางแผน Architecture Blueprint และแบ่ง Sprint ข้าม 3 ทีมเรียบร้อย",
        feedback: "โครงสร้างแผนงานดีมาก ให้ติดตามความคืบหน้ากับทีม QA อย่างใกล้ชิด",
        updatedBy: "ธนกร ศิริสวัสดิ์",
      },
      {
        id: "HIS-01-2",
        date: "22 พ.ย. 2569",
        progress: 80,
        status: "on-track",
        evidence: "ส่งมอบ Phase 1 สำเร็จตามกำหนดและจัด Sprint Retrospective ครบ 4 รอบ",
        feedback: "สื่อสารชัดเจนขึ้นมาก แนะนำเพิ่มการสรุปความเสี่ยงให้ผู้บริหารสั้นกระชับ",
        updatedBy: "ธนกร ศิริสวัสดิ์",
      },
    ],
  },
  {
    id: "TRK-02",
    code: "TRK-69-02",
    idpCode: "IDP-69-02",
    activityCode: "ACT-69-02",
    employeeName: "ปวีณา เลิศศิริ",
    department: "ฝ่ายทรัพยากรบุคคล",
    activityTitle: "อบรมหลักสูตร HR & Business Data Storytelling with Power BI",
    method: "10-training",
    dueDate: "15 พ.ย. 2569",
    updatedDate: "18 พ.ย. 2569",
    progress: 100,
    evidenceNote: "สอบผ่าน 92% และสร้าง Dashboard วิเคราะห์ Turnover ของฝ่าย HR ใช้งานจริงแล้ว",
    evidenceAttachment: "PowerBI_Turnover_Dashboard_v1.pbix",
    managerName: "พิมพ์ชนก วัฒนากูล",
    managerFeedback: "นำความรู้มาประยุกต์ใช้กับงานจริงได้รวดเร็วและมีคุณภาพสูง",
    nextStep: "นำเสนอ Dashboard ในที่ประชุม HR ประจำเดือน",
    status: "completed",
    history: [
      {
        id: "HIS-02-1",
        date: "18 พ.ย. 2569",
        progress: 100,
        status: "completed",
        evidence: "สอบผ่าน 92% และสร้าง Dashboard วิเคราะห์ Turnover ของฝ่าย HR ใช้งานจริงแล้ว",
        feedback: "นำความรู้มาประยุกต์ใช้กับงานจริงได้รวดเร็วและมีคุณภาพสูง",
        updatedBy: "พิมพ์ชนก วัฒนากูล",
      },
    ],
  },
  {
    id: "TRK-03",
    code: "TRK-69-03",
    idpCode: "IDP-69-03",
    activityCode: "ACT-69-03",
    employeeName: "อรรถพล แสงทอง",
    department: "ฝ่ายปฏิบัติการและบริการ",
    activityTitle: "Shadowing & 1-on-1 Coaching การบริหารทีมกับผู้จัดการฝ่าย",
    method: "20-coaching",
    dueDate: "20 ธ.ค. 2569",
    updatedDate: "15 พ.ย. 2569",
    progress: 45,
    evidenceNote: "เข้าพบ Coach ไปแล้ว 2 จาก 6 ครั้ง เนื่องจากติดช่วงงานปฏิบัติการหนาแน่น",
    evidenceAttachment: "Coaching_Log_Session1-2.docx",
    managerName: "สุรชัย มั่นคง",
    managerFeedback: "ควรจัดตารางเวลาล่วงหน้าให้แน่นอนเพื่อไม่ให้ล่าช้ากว่าแผน Q4",
    blockerNote: "ช่วงปลายเดือนมีปริมาณงานหน้างานสูง ทำให้ต้องเลื่อนเวลา 1-on-1 ออกไป 2 สัปดาห์",
    nextStep: "ล็อกตาราง Coaching รอบที่ 3-6 ทุกวันพฤหัสบดี 14:00 น. ล่วงหน้า 1 เดือน",
    status: "at-risk",
    history: [
      {
        id: "HIS-03-1",
        date: "15 พ.ย. 2569",
        progress: 45,
        status: "at-risk",
        evidence: "เข้าพบ Coach ไปแล้ว 2 จาก 6 ครั้ง เนื่องจากติดช่วงงานปฏิบัติการหนาแน่น",
        feedback: "ควรจัดตารางเวลาล่วงหน้าให้แน่นอนเพื่อไม่ให้ล่าช้ากว่าแผน Q4",
        updatedBy: "สุรชัย มั่นคง",
      },
    ],
  },
  {
    id: "TRK-04",
    code: "TRK-69-04",
    idpCode: "IDP-69-04",
    employeeName: "ศิริพร รัตนวงศ์",
    department: "ฝ่ายขายและการตลาด",
    activityTitle: "นำ Sprint Review มาใช้ในการติดตามส่งมอบงานลูกค้า Enterprise",
    method: "70-ojt",
    dueDate: "10 พ.ย. 2569",
    updatedDate: "12 พ.ย. 2569",
    progress: 100,
    evidenceNote: "นำร่องกับลูกค้า 3 ราย คะแนนความพึงพอใจการส่งมอบเพิ่มเป็น 4.8/5",
    evidenceAttachment: "Enterprise_Sprint_Review_Summary.pdf",
    managerName: "วราภรณ์ สุขสวัสดิ์",
    managerFeedback: "เป็นตัวอย่างที่ดีมาก สามารถขยายผลให้ทีมขายอื่นนำไปใช้ต่อได้",
    nextStep: "สรุป Playbook สำหรับทีม Key Account",
    status: "completed",
  },
];

export const INITIAL_IDP_EVALUATIONS: IdpEvaluationItem[] = [
  {
    id: "EVL-01",
    code: "EVL-69-01",
    idpCode: "IDP-69-04",
    employeeCode: "EMP-1088",
    employeeName: "ศิริพร รัตนวงศ์",
    position: "Key Account Manager",
    department: "ฝ่ายขายและการตลาด",
    competencyCode: "CC-02",
    competencyName: "การสื่อสารและการทำงานร่วมกันข้ามสายงาน",
    focusGoal: "ประยุกต์ใช้ Agile Project Delivery เพื่อบริหารโครงการลูกค้าองค์กร",
    successCriteria: "นำร่อง Sprint Review กับลูกค้า Enterprise 3 ราย คะแนนส่งมอบ ≥ 4.5/5 และลดข้อผิดพลาดการสื่อสารข้ามทีมลง 30%",
    beforeLevel: 2,
    targetLevel: 3,
    afterLevel: 4,
    activitiesCompleted: "3/3 กิจกรรม (100%)",
    impactEvidence: "ส่งมอบงานลูกค้า Enterprise 3 รายด้วย Sprint Review คะแนนความพึงพอใจเฉลี่ย 4.8/5 ลด Defect การสื่อสารได้ 42%",
    evaluatorFeedback: "เรียนรู้และปรับตัวเร็วมาก สามารถประยุกต์ Agile กับบริบทงานขายได้อย่างยอดเยี่ยม",
    nextAction: "mentor-role",
    evaluatorName: "วราภรณ์ สุขสวัสดิ์",
    evaluatedDate: "20 พ.ย. 2569",
    result: "exceed",
  },
  {
    id: "EVL-02",
    code: "EVL-69-02",
    idpCode: "IDP-69-02",
    employeeCode: "EMP-1045",
    employeeName: "ปวีณา เลิศศิริ",
    position: "HR Business Partner",
    department: "ฝ่ายทรัพยากรบุคคล",
    competencyCode: "FC-02",
    competencyName: "การวิเคราะห์ข้อมูลและ AI Literacy",
    focusGoal: "พัฒนาทักษะ People Analytics & Generative AI สำหรับวิเคราะห์ข้อมูล HR",
    successCriteria: "สร้าง Automated Power BI Dashboard วิเคราะห์ Turnover และทำ Predictive Model ใช้งานจริงในฝ่าย HR",
    beforeLevel: 3,
    targetLevel: 4,
    afterLevel: 4,
    activitiesCompleted: "3/3 กิจกรรม (85%)",
    impactEvidence: "สร้าง HR Turnover Dashboard ใช้งานจริงในที่ประชุมผู้บริหารประจำเดือน และลดเวลาทำรายงานลง 60%",
    evaluatorFeedback: "บรรลุเป้าหมายชัดเจน แนะนำให้ต่อยอดเรื่อง Predictive Modeling ในปีถัดไป",
    nextAction: "career-ready",
    evaluatorName: "พิมพ์ชนก วัฒนากูล",
    evaluatedDate: "21 พ.ย. 2569",
    result: "achieved",
  },
  {
    id: "EVL-03",
    code: "EVL-69-03",
    idpCode: "IDP-69-01",
    employeeCode: "EMP-1024",
    employeeName: "ณัฐพล เจริญสุข",
    position: "Senior Software Engineer",
    department: "ฝ่ายวิศวกรรมซอฟต์แวร์",
    competencyCode: "MC-01",
    competencyName: "ภาวะผู้นำและการโค้ชชิ่งทีมงาน",
    focusGoal: "ยกระดับภาวะผู้นำและทักษะการสื่อสารข้ามทีมเพื่อเตรียมขึ้น Tech Lead",
    successCriteria: "เป็น Project Lead ส่งมอบระบบ Auth ข้าม 3 ทีมสำเร็จตาม SLA และผ่านผลประเมินสมรรถนะ MC-01 ระดับ 3",
    beforeLevel: 2,
    targetLevel: 3,
    afterLevel: null,
    activitiesCompleted: "อยู่ระหว่าง Phase 2 (75%)",
    evaluatorName: "ธนกร ศิริสวัสดิ์",
    evaluatedDate: "รอประเมินปลายรอบ",
    result: "pending",
  },
  {
    id: "EVL-04",
    code: "EVL-69-04",
    idpCode: "IDP-69-03",
    employeeCode: "EMP-1071",
    employeeName: "อรรถพล แสงทอง",
    position: "Operations Supervisor",
    department: "ฝ่ายปฏิบัติการและบริการ",
    competencyCode: "MC-01",
    competencyName: "ภาวะผู้นำและการโค้ชชิ่งทีมงาน",
    focusGoal: "เสริมทักษะ People Leadership & Coaching สำหรับหัวหน้างานระดับต้น",
    successCriteria: "จัดทำ 1-on-1 Coaching ให้สมาชิกในทีมครบทุกคนอย่างน้อยเดือนละ 1 ครั้ง และคะแนนความพึงพอใจทีมเพิ่มเป็น ≥ 4.2/5",
    beforeLevel: 2,
    targetLevel: 3,
    afterLevel: 2,
    activitiesCompleted: "2/6 รอบ Coaching (45%)",
    impactEvidence: "ยังติดภารกิจงานหน้างานช่วง Peak จึงทำ 1-on-1 Coaching ได้เพียง 2 รอบ ยังไม่เห็นผลลัพธ์ระดับทีมชัดเจน",
    evaluatorFeedback: "มีความตั้งใจดีแต่ต้องจัดสรรเวลาให้สม่ำเสมอ แนะนำให้โอนต่อแผนนี้ไปยังรอบ H1/2570",
    nextAction: "carry-over",
    evaluatorName: "สุรชัย มั่นคง",
    evaluatedDate: "19 พ.ย. 2569",
    result: "developing",
  },
];
