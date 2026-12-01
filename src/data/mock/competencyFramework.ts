export type CompetencyType = "Core" | "Managerial" | "Functional";

export interface CompetencyLevelDefinition {
  level: number;
  title: string;
  behavior: string;
}

export interface CompetencyDictItem {
  id: string;
  code: string;
  name: string;
  nameEn: string;
  type: CompetencyType;
  jobFamily?: string;
  maxLevel: number;
  mappedPositions: number;
  description: string;
  levels?: CompetencyLevelDefinition[];
  mappedCourses?: string[];
  negativeIndicators?: string;
  active: boolean;
}

export const JOB_FAMILIES = [
  "ทุกสายงาน (Core / All Employees)",
  "บริหารและผู้นำ (Management & Leadership)",
  "เทคโนโลยีและวิศวกรรม (IT & Software Engineering)",
  "ทรัพยากรบุคคล (Human Resources)",
  "ขายและการตลาด (Sales & Marketing)",
  "การเงินและบัญชี (Finance & Accounting)",
  "ปฏิบัติการและซัพพลายเชน (Operations & Logistics)",
] as const;

export interface PositionCompetencyItem {
  id: string;
  positionId: string;
  positionTitle: string;
  department: string;
  jobGrade: string;
  competencyCode: string;
  competencyName: string;
  type: CompetencyType;
  targetLevel: number;
  weightPct?: number;
  critical: boolean;
  evaluationMethod?: "manager" | "assessment" | "portfolio";
  notes?: string;
}

export type AssessmentStatus = "assessed" | "pending";

export interface CompetencyAssessmentItem {
  id: string;
  code: string;
  employeeCode: string;
  employeeName: string;
  department: string;
  position: string;
  competencyCode?: string;
  competencyName: string;
  type: CompetencyType;
  targetLevel: number;
  actualLevel: number | null;
  selfLevel?: number;
  assessorName: string;
  assessedDate: string;
  status: AssessmentStatus;
  evaluationMethod?: "manager" | "assessment" | "portfolio";
  evidence?: string;
  feedback?: string;
  idpStatus?: "none" | "routed";
  recommendedCourses?: string[];
}

export const POSITION_OPTIONS = [
  { value: "POS-01", label: "Senior Software Engineer (JG-06)" },
  { value: "POS-02", label: "Engineering Team Lead (JG-07)" },
  { value: "POS-03", label: "HR Business Partner (JG-06)" },
  { value: "POS-04", label: "Key Account Manager (JG-06)" },
  { value: "POS-05", label: "Operations Supervisor (JG-05)" },
];

export const INITIAL_COMPETENCY_DICTIONARY: CompetencyDictItem[] = [
  {
    id: "CMP-01",
    code: "CC-01",
    name: "การมุ่งเน้นลูกค้าและคุณภาพงาน",
    nameEn: "Customer & Quality Focus",
    type: "Core",
    jobFamily: "ทุกสายงาน (Core / All Employees)",
    maxLevel: 5,
    mappedPositions: 24,
    description: "เข้าใจความต้องการของลูกค้าทั้งภายในและภายนอก ส่งมอบผลงานที่ได้มาตรฐาน และแสวงหาแนวทางปรับปรุงคุณภาพอย่างต่อเนื่อง",
    negativeIndicators: "ปัดความรับผิดชอบ ไม่ติดตามแก้ไขปัญหาให้ลูกค้าจนเสร็จสิ้น หรือทำงานเฉพาะส่วนของตนโดยไม่คำนึงถึงผู้รับมอบงานขั้นต่อไป",
    mappedCourses: [
      "Strategic Business Communication",
      "OKR & Goal Alignment Mastery",
    ],
    levels: [
      {
        level: 1,
        title: "ระดับ 1: พื้นฐาน (Basic)",
        behavior: "ให้บริการและตอบสนองความต้องการของลูกค้าด้วยความสุภาพ รวดเร็ว และส่งมอบงานตรงตามขั้นตอนมาตรฐานของบริษัท",
      },
      {
        level: 2,
        title: "ระดับ 2: ปฏิบัติการ (Intermediate)",
        behavior: "สื่อสารทำความเข้าใจปัญหาที่แท้จริงของลูกค้า ติดตามงานจนเสร็จสมบูรณ์ และสามารถแก้ไขข้อร้องเรียนเฉพาะหน้าได้ด้วยตนเองอย่างมีประสิทธิภาพ",
      },
      {
        level: 3,
        title: "ระดับ 3: ชำนาญการ (Advanced)",
        behavior: "คาดการณ์ความต้องการหรือปัญหาของลูกค้าล่วงหน้า ให้คำแนะนำเชิงรุก และปรับปรุงขั้นตอนการทำงานเพื่อยกระดับความพึงพอใจของลูกค้า",
      },
      {
        level: 4,
        title: "ระดับ 4: เชี่ยวชาญ (Expert)",
        behavior: "กำหนด Service SLA และมาตรฐานคุณภาพงานของฝ่าย นำเสียงสะท้อนจากลูกค้า (VoC) มาปรับปรุงกระบวนการทำงานระดับสายงาน",
      },
      {
        level: 5,
        title: "ระดับ 5: ยุทธศาสตร์ (Mastery)",
        behavior: "กำหนดวิสัยทัศน์ Customer-Centric ทั่วทั้งองค์กร สร้างวัฒนธรรมการมุ่งเน้นคุณภาพ และสร้างพันธมิตรเชิงกลยุทธ์ระยะยาวกับลูกค้าคนสำคัญ",
      },
    ],
    active: true,
  },
  {
    id: "CMP-02",
    code: "CC-02",
    name: "การสื่อสารและการทำงานร่วมกันข้ามสายงาน",
    nameEn: "Cross-Functional Collaboration",
    type: "Core",
    jobFamily: "ทุกสายงาน (Core / All Employees)",
    maxLevel: 5,
    mappedPositions: 24,
    description: "สื่อสารอย่างมีประสิทธิภาพ ถ่ายทอดประเด็นชัดเจน รับฟังความเห็นต่าง และประสานความร่วมมือกับทีมอื่นเพื่อเป้าหมายขององค์กร",
    negativeIndicators: "ทำงานแบบไซโล (Silo Mindset) กักข้อมูล ไม่ให้ความร่วมมือกับแผนกอื่น หรือใช้คำพูดที่ก่อให้เกิดความขัดแย้งในทีม",
    mappedCourses: [
      "Strategic Business Communication",
      "Leadership & Coaching for First-Time Managers",
    ],
    levels: [
      {
        level: 1,
        title: "ระดับ 1: พื้นฐาน (Basic)",
        behavior: "สื่อสารข้อมูลงานของตนเองได้อย่างถูกต้อง ชัดเจน และรับฟังคำแนะนำหรือข้อเสนอแนะจากเพื่อนร่วมทีมด้วยความเต็มใจ",
      },
      {
        level: 2,
        title: "ระดับ 2: ปฏิบัติการ (Intermediate)",
        behavior: "ประสานงานกับเพื่อนร่วมงานต่างแผนกได้อย่างราบรื่น แลกเปลี่ยนข้อมูลที่จำเป็น และร่วมมือแก้ไขปัญหาขัดแย้งเฉพาะหน้าได้อย่างสร้างสรรค์",
      },
      {
        level: 3,
        title: "ระดับ 3: ชำนาญการ (Advanced)",
        behavior: "เป็นตัวกลางเชื่อมประสานการทำงานระหว่างทีมที่เกี่ยวข้อง ช่วยลดช่องว่างความเข้าใจ และผลักดันให้เกิดข้อตกลงร่วมกัน",
      },
      {
        level: 4,
        title: "ระดับ 4: เชี่ยวชาญ (Expert)",
        behavior: "บริหารจัดการโปรเจกต์ที่มีหลายฝ่ายร่วมรับผิดชอบ (Cross-functional Project) สลายอุปสรรคการทำงาน และสร้างวัฒนธรรมความร่วมมือ",
      },
      {
        level: 5,
        title: "ระดับ 5: ยุทธศาสตร์ (Mastery)",
        behavior: "สร้างเครือข่ายความร่วมมือเชิงกลยุทธ์ทั้งภายในและภายนอกองค์กร ขับเคลื่อนเป้าหมายองค์กรในภาพใหญ่ และแก้ปัญหาความขัดแย้งระดับนโยบาย",
      },
    ],
    active: true,
  },
  {
    id: "CMP-03",
    code: "MC-01",
    name: "ภาวะผู้นำและการโค้ชชิ่งทีมงาน",
    nameEn: "People Leadership & Coaching",
    type: "Managerial",
    jobFamily: "บริหารและผู้นำ (Management & Leadership)",
    maxLevel: 5,
    mappedPositions: 10,
    description: "สร้างแรงบันดาลใจ ให้คำปรึกษาและ Feedback เชิงสร้างสรรค์ และวางแผนพัฒนาศักยภาพลูกทีมให้เติบโตตามเป้าหมายขององค์กร",
    negativeIndicators: "บริหารแบบ Micro-manage ทุกรายละเอียด หรือละเลยการพัฒนาทีมงาน ไม่เคยให้ Feedback หรือให้ Feedback เชิงลบแบบทำลายขวัญกำลังใจ",
    mappedCourses: [
      "Leadership & Coaching for First-Time Managers",
      "OKR & Goal Alignment Mastery",
    ],
    levels: [
      {
        level: 1,
        title: "ระดับ 1: พื้นฐาน (Basic)",
        behavior: "เป็นแบบอย่างที่ดีในการปฏิบัติตามกฎระเบียบ สื่อสารเป้าหมายงานให้ทีมรับทราบ และช่วยให้คำแนะนำเบื้องต้นแก่พนักงานใหม่ได้",
      },
      {
        level: 2,
        title: "ระดับ 2: ปฏิบัติการ (Intermediate)",
        behavior: "มอบหมายงานอย่างเหมาะสมตามความสามารถ ติดตามความคืบหน้า และให้ Feedback ปรับปรุงงานอย่างทันท่วงที",
      },
      {
        level: 3,
        title: "ระดับ 3: ชำนาญการ (Advanced)",
        behavior: "ใช้ทักษะการโค้ชชิ่ง (GROW Model) ช่วยให้ลูกทีมค้นพบแนวทางแก้ปัญหาด้วยตนเอง และร่วมจัดทำแผนพัฒนารายบุคคล (IDP)",
      },
      {
        level: 4,
        title: "ระดับ 4: เชี่ยวชาญ (Expert)",
        behavior: "สร้างและพัฒนาผู้นำรุ่นใหม่ (Successor) สร้างแรงบันดาลใจให้ทีมบรรลุเป้าหมายที่ท้าทาย และบริหารจัดการทีมที่มีความหลากหลาย",
      },
      {
        level: 5,
        title: "ระดับ 5: ยุทธศาสตร์ (Mastery)",
        behavior: "กำหนดทิศทางการพัฒนาทุนมนุษย์ระดับองค์กร สร้างวัฒนธรรมการเป็น Coaching Organization และดึงดูด/รักษา Talent ชั้นนำ",
      },
    ],
    active: true,
  },
  {
    id: "CMP-04",
    code: "MC-02",
    name: "การคิดเชิงกลยุทธ์และการตัดสินใจด้วยข้อมูล",
    nameEn: "Strategic & Data-Driven Decision",
    type: "Managerial",
    jobFamily: "บริหารและผู้นำ (Management & Leadership)",
    maxLevel: 5,
    mappedPositions: 8,
    description: "วิเคราะห์สภาพแวดล้อมธุรกิจ แนวโน้มเทคโนโลยี และข้อมูลเชิงลึก เพื่อกำหนดทิศทาง วางแผน และตัดสินใจได้อย่างรอบด้านและทันท่วงที",
    negativeIndicators: "ตัดสินใจตามอารมณ์หรือสัญชาตญาณโดยปราศจากข้อมูลรองรับ มองเฉพาะปัญหาระยะสั้นหน้างานโดยไม่คำนึงถึงผลกระทบเชิงกลยุทธ์",
    mappedCourses: [
      "HR & Business Data Storytelling with Power BI",
      "OKR & Goal Alignment Mastery",
    ],
    levels: [
      {
        level: 1,
        title: "ระดับ 1: พื้นฐาน (Basic)",
        behavior: "เข้าใจเป้าหมายและทิศทางของหน่วยงาน รวบรวมข้อมูลประกอบการตัดสินใจเรื่องประจำวันได้อย่างถูกต้อง",
      },
      {
        level: 2,
        title: "ระดับ 2: ปฏิบัติการ (Intermediate)",
        behavior: "วิเคราะห์ข้อมูลและเปรียบเทียบทางเลือกเพื่อตัดสินใจแก้ปัญหาของฝ่ายงาน พร้อมประเมินข้อดีข้อเสียเบื้องต้น",
      },
      {
        level: 3,
        title: "ระดับ 3: ชำนาญการ (Advanced)",
        behavior: "เชื่อมโยงแผนงานของทีมให้สอดรับกับเป้าหมายธุรกิจขององค์กร ใช้ Data Analytics ประกอบการวางแผนและปรับกลยุทธ์เชิงรุก",
      },
      {
        level: 4,
        title: "ระดับ 4: เชี่ยวชาญ (Expert)",
        behavior: "คาดการณ์แนวโน้มธุรกิจล่วงหน้า ประเมินความเสี่ยงเชิงกลยุทธ์ และตัดสินใจในสถานการณ์ที่มีความไม่แน่นอนสูงได้อย่างแม่นยำ",
      },
      {
        level: 5,
        title: "ระดับ 5: ยุทธศาสตร์ (Mastery)",
        behavior: "กำหนดวิสัยทัศน์และโมเดลธุรกิจใหม่ขององค์กร ขับเคลื่อนกลยุทธ์ข้ามสายงาน และสร้างความได้เปรียบทางการแข่งขันอย่างยั่งยืน",
      },
    ],
    active: true,
  },
  {
    id: "CMP-05",
    code: "FC-01",
    name: "สถาปัตยกรรมระบบและความปลอดภัยไซเบอร์",
    nameEn: "System Architecture & Cloud Security",
    type: "Functional",
    jobFamily: "เทคโนโลยีและวิศวกรรม (IT & Software Engineering)",
    maxLevel: 5,
    mappedPositions: 6,
    description: "ออกแบบ พัฒนา และดูแลระบบสารสนเทศ คลาวด์ และโครงสร้างพื้นฐานให้มีความมั่นคงปลอดภัย มีเสถียรภาพ และสอดคล้องกับมาตรฐานสากล",
    negativeIndicators: "ละเลยนโยบายความปลอดภัยไซเบอร์ เก็บข้อมูลสำคัญโดยไม่เข้ารหัส หรือออกแบบระบบโดยไม่คำนึงถึง Scalability และ Disaster Recovery",
    mappedCourses: [
      "PDPA & Information Security Compliance 2569",
      "Generative AI Essentials for Everyday Work",
    ],
    levels: [
      {
        level: 1,
        title: "ระดับ 1: พื้นฐาน (Basic)",
        behavior: "ปฏิบัติตามมาตรฐานความปลอดภัยไซเบอร์ ติดตั้งและดูแลระบบพื้นฐานตามคู่มือปฏิบัติการอย่างเคร่งครัด",
      },
      {
        level: 2,
        title: "ระดับ 2: ปฏิบัติการ (Intermediate)",
        behavior: "แก้ไขปัญหาทางเทคนิคและช่องโหว่ความปลอดภัยระดับทั่วไป ตรวจสอบ Log และดูแลการสำรองข้อมูล (Backup) ประจำงวด",
      },
      {
        level: 3,
        title: "ระดับ 3: ชำนาญการ (Advanced)",
        behavior: "ออกแบบสถาปัตยกรรมคลาวด์และโมดูลระบบย่อย กำหนดมาตรการความปลอดภัย Access Control และประเมินช่องโหว่ (Vulnerability Assessment)",
      },
      {
        level: 4,
        title: "ระดับ 4: เชี่ยวชาญ (Expert)",
        behavior: "วางผังสถาปัตยกรรมระบบองค์กร (Enterprise Architecture) ออกแบบระบบรองรับ High-Availability และแผนฟื้นฟูภัยพิบัติ (BCP/DR)",
      },
      {
        level: 5,
        title: "ระดับ 5: ยุทธศาสตร์ (Mastery)",
        behavior: "กำหนดแผนแม่บทด้านเทคโนโลยีและความปลอดภัยสารสนเทศขององค์กร ขับเคลื่อน Cloud Transformation และกำกับดูแล Cyber Governance",
      },
    ],
    active: true,
  },
  {
    id: "CMP-06",
    code: "FC-02",
    name: "การวิเคราะห์ข้อมูลและ AI Literacy",
    nameEn: "Data Analytics & AI Literacy",
    type: "Functional",
    jobFamily: "เทคโนโลยีและวิศวกรรม (IT & Software Engineering)",
    maxLevel: 5,
    mappedPositions: 15,
    description: "รวบรวม ตรวจสอบ ทำความสะอาด และวิเคราะห์ข้อมูลธุรกิจด้วยเครื่องมือ BI รวมถึงการประยุกต์ใช้ Generative AI ในการทำงานอย่างชาญฉลาด",
    negativeIndicators: "นำข้อมูลดิบที่ยังไม่ได้ Cleanse ไปใช้งานจนเกิดความผิดพลาด หรือป้อนข้อมูลความลับพนักงานเข้า Public AI โดยไม่ได้รับอนุญาต",
    mappedCourses: [
      "HR & Business Data Storytelling with Power BI",
      "Generative AI Essentials for Everyday Work",
    ],
    levels: [
      {
        level: 1,
        title: "ระดับ 1: พื้นฐาน (Basic)",
        behavior: "เข้าใจความหมายของข้อมูล จัดระเบียบชุดข้อมูล และใช้งาน Prompt พื้นฐานกับ AI เพื่อช่วยงานประจำวันได้ถูกต้องตามนโยบาย",
      },
      {
        level: 2,
        title: "ระดับ 2: ปฏิบัติการ (Intermediate)",
        behavior: "ทำความสะอาดข้อมูล (Data Cleansing) จัดทำ Pivot Table และสร้างกราฟสรุปผลเบื้องต้นเพื่อตอบโจทย์ทางธุรกิจได้",
      },
      {
        level: 3,
        title: "ระดับ 3: ชำนาญการ (Advanced)",
        behavior: "สร้างแบบจำลองข้อมูล (Data Model) และ Dashboard บน Power BI พร้อมผสาน AI Workflow เพื่อลดเวลาการประมวลผลงาน",
      },
      {
        level: 4,
        title: "ระดับ 4: เชี่ยวชาญ (Expert)",
        behavior: "วิเคราะห์ข้อมูลเชิงลึกขั้นสูง (Predictive/Prescriptive Analytics) ออกแบบมาตรฐาน Data Pipeline และฝึกอบรมการใช้ AI ให้คนในฝ่าย",
      },
      {
        level: 5,
        title: "ระดับ 5: ยุทธศาสตร์ (Mastery)",
        behavior: "กำหนดกลยุทธ์การใช้ข้อมูลและปัญญาประดิษฐ์ (Enterprise Data & AI Strategy) สร้างผลกระทบเชิงธุรกิจ และกำกับดูแล AI Ethics",
      },
    ],
    active: true,
  },
];

export const INITIAL_POSITION_COMPETENCIES: PositionCompetencyItem[] = [
  {
    id: "PC-01",
    positionId: "POS-01",
    positionTitle: "Senior Software Engineer",
    department: "ฝ่ายวิศวกรรมซอฟต์แวร์",
    jobGrade: "JG-06",
    competencyCode: "FC-01",
    competencyName: "สถาปัตยกรรมระบบและความปลอดภัยไซเบอร์",
    type: "Functional",
    targetLevel: 4,
    weightPct: 40,
    critical: true,
    evaluationMethod: "portfolio",
    notes: "ต้องผ่านเกณฑ์เพื่อรับรองการออกแบบสถาปัตยกรรมระดับ Production",
  },
  {
    id: "PC-02",
    positionId: "POS-01",
    positionTitle: "Senior Software Engineer",
    department: "ฝ่ายวิศวกรรมซอฟต์แวร์",
    jobGrade: "JG-06",
    competencyCode: "FC-02",
    competencyName: "การวิเคราะห์ข้อมูลและ AI Literacy",
    type: "Functional",
    targetLevel: 3,
    weightPct: 35,
    critical: true,
    evaluationMethod: "assessment",
    notes: "ประเมินผ่านข้อสอบวัดผล LMS AI Assessment",
  },
  {
    id: "PC-03",
    positionId: "POS-01",
    positionTitle: "Senior Software Engineer",
    department: "ฝ่ายวิศวกรรมซอฟต์แวร์",
    jobGrade: "JG-06",
    competencyCode: "CC-02",
    competencyName: "การสื่อสารและการทำงานร่วมกันข้ามสายงาน",
    type: "Core",
    targetLevel: 3,
    weightPct: 25,
    critical: false,
    evaluationMethod: "manager",
    notes: "ประเมินผ่าน 360-Degree Feedback กับทีม Product & QA",
  },
  {
    id: "PC-04",
    positionId: "POS-02",
    positionTitle: "Engineering Team Lead",
    department: "ฝ่ายวิศวกรรมซอฟต์แวร์",
    jobGrade: "JG-07",
    competencyCode: "MC-01",
    competencyName: "ภาวะผู้นำและการโค้ชชิ่งทีมงาน",
    type: "Managerial",
    targetLevel: 4,
    weightPct: 45,
    critical: true,
    evaluationMethod: "manager",
    notes: "เกณฑ์บังคับในการดำรงตำแหน่งหัวหน้าทีม (People Manager Gate)",
  },
  {
    id: "PC-05",
    positionId: "POS-02",
    positionTitle: "Engineering Team Lead",
    department: "ฝ่ายวิศวกรรมซอฟต์แวร์",
    jobGrade: "JG-07",
    competencyCode: "FC-01",
    competencyName: "สถาปัตยกรรมระบบและความปลอดภัยไซเบอร์",
    type: "Functional",
    targetLevel: 4,
    weightPct: 40,
    critical: true,
    evaluationMethod: "portfolio",
    notes: "กำกับดูแล Code Review และ Technical Standards ของทีม",
  },
  {
    id: "PC-06",
    positionId: "POS-03",
    positionTitle: "HR Business Partner",
    department: "ฝ่ายทรัพยากรบุคคล",
    jobGrade: "JG-06",
    competencyCode: "FC-02",
    competencyName: "การวิเคราะห์ข้อมูลและ AI Literacy",
    type: "Functional",
    targetLevel: 4,
    weightPct: 50,
    critical: true,
    evaluationMethod: "assessment",
    notes: "ใช้ Power BI ในการวิเคราะห์ Workforce Analytics & Attrition Risk",
  },
  {
    id: "PC-07",
    positionId: "POS-04",
    positionTitle: "Key Account Manager",
    department: "ฝ่ายขายและการตลาด",
    jobGrade: "JG-06",
    competencyCode: "CC-01",
    competencyName: "การมุ่งเน้นลูกค้าและคุณภาพงาน",
    type: "Core",
    targetLevel: 4,
    weightPct: 55,
    critical: true,
    evaluationMethod: "manager",
    notes: "เกณฑ์บังคับสำหรับการบริหารลูกค้าระดับ Strategic Enterprise",
  },
  {
    id: "PC-08",
    positionId: "POS-05",
    positionTitle: "Operations Supervisor",
    department: "ฝ่ายปฏิบัติการและบริการ",
    jobGrade: "JG-05",
    competencyCode: "MC-01",
    competencyName: "ภาวะผู้นำและการโค้ชชิ่งทีมงาน",
    type: "Managerial",
    targetLevel: 3,
    weightPct: 50,
    critical: true,
    evaluationMethod: "manager",
    notes: "ดูแลกะการปฏิบัติงานและแก้ไขปัญหาข้อขัดแย้งของทีมงานบริการ",
  },
];

export const INITIAL_COMPETENCY_ASSESSMENTS: CompetencyAssessmentItem[] = [
  {
    id: "CA-01",
    code: "CAS-69-01",
    employeeCode: "EMP-1024",
    employeeName: "ณัฐพล เจริญสุข",
    department: "ฝ่ายวิศวกรรมซอฟต์แวร์",
    position: "Senior Software Engineer",
    competencyCode: "FC-01",
    competencyName: "สถาปัตยกรรมระบบและความปลอดภัยไซเบอร์",
    type: "Functional",
    targetLevel: 4,
    actualLevel: 4,
    selfLevel: 4,
    assessorName: "ธนกร ศิริสวัสดิ์",
    assessedDate: "20 พ.ย. 2569",
    status: "assessed",
    evaluationMethod: "portfolio",
    evidence: "ผ่านการ Review สถาปัตยกรรม Microservices ระบบ Core Payment และจัดทำ Security Hardening Checklist ครบถ้วน",
    feedback: "ความรู้ด้านสถาปัตยกรรมและ Security ดีเยี่ยม สามารถเป็น Lead ในการวางโครงสร้างระบบโปรเจกต์ใหม่ได้",
    idpStatus: "none",
    recommendedCourses: [
      "Cloud Security & DevSecOps Architecture",
      "System Scalability & Performance Tuning",
    ],
  },
  {
    id: "CA-02",
    code: "CAS-69-02",
    employeeCode: "EMP-1045",
    employeeName: "ปวีณา เลิศศิริ",
    department: "ฝ่ายทรัพยากรบุคคล",
    position: "HR Business Partner",
    competencyCode: "FC-02",
    competencyName: "การวิเคราะห์ข้อมูลและ AI Literacy",
    type: "Functional",
    targetLevel: 4,
    actualLevel: 3,
    selfLevel: 3,
    assessorName: "พิมพ์ชนก วัฒนากูล",
    assessedDate: "19 พ.ย. 2569",
    status: "assessed",
    evaluationMethod: "manager",
    evidence: "จัดทำ Power BI HR Dashboard รายงาน Turn-over rate ได้ดี แต่ยังต้องพัฒนาเรื่อง Automated ETL และ Predictive Modeling",
    feedback: "ควรเข้าคอร์สอบรม Data Storytelling และ AI เพื่อยกระดับการวิเคราะห์ข้อมูลเชิงลึกปิด Gap สู่ระดับ 4",
    idpStatus: "routed",
    recommendedCourses: [
      "HR & Business Data Storytelling with Power BI",
      "Generative AI Essentials for Everyday Work",
    ],
  },
  {
    id: "CA-03",
    code: "CAS-69-03",
    employeeCode: "EMP-1088",
    employeeName: "ศิริพร รัตนวงศ์",
    department: "ฝ่ายขายและการตลาด",
    position: "Key Account Manager",
    competencyCode: "CC-01",
    competencyName: "การมุ่งเน้นลูกค้าและคุณภาพงาน",
    type: "Core",
    targetLevel: 4,
    actualLevel: 5,
    selfLevel: 4,
    assessorName: "วราภรณ์ สุขสวัสดิ์",
    assessedDate: "18 พ.ย. 2569",
    status: "assessed",
    evaluationMethod: "manager",
    evidence: "รักษาฐานลูกค้ารายใหญ่ Retention Rate 98% และเป็นตัวแทนเจรจา Strategic Partnership สำเร็จ",
    feedback: "ผลงานโดดเด่นเกินความคาดหมาย สามารถเป็น Role Model หรือเป็นวิทยากรแบ่งปันเทคนิคให้ฝ่ายขายได้",
    idpStatus: "none",
    recommendedCourses: [
      "Strategic Business Communication",
      "OKR & Goal Alignment Mastery",
    ],
  },
  {
    id: "CA-04",
    code: "CAS-69-04",
    employeeCode: "EMP-1071",
    employeeName: "อรรถพล แสงทอง",
    department: "ฝ่ายปฏิบัติการและบริการ",
    position: "Operations Supervisor",
    competencyCode: "MC-01",
    competencyName: "ภาวะผู้นำและการโค้ชชิ่งทีมงาน",
    type: "Managerial",
    targetLevel: 3,
    actualLevel: 2,
    selfLevel: 3,
    assessorName: "สุรชัย มั่นคง",
    assessedDate: "17 พ.ย. 2569",
    status: "assessed",
    evaluationMethod: "manager",
    evidence: "บริหารกะงานได้ตามแผนงาน แต่เมื่อเกิดปัญหาขัดแย้งในทีมยังใช้การสั่งการมากกว่าการโค้ชชิ่ง 1-on-1",
    feedback: "จำเป็นต้องฝึกอบรมการรับฟังเชิงรุก (Active Listening) และ GROW Coaching Model เพื่อพัฒนาลูกน้อง",
    idpStatus: "none",
    recommendedCourses: [
      "Transformational Leadership & Coaching",
      "High-Impact Feedback & 1-on-1 Conversations",
    ],
  },
  {
    id: "CA-05",
    code: "CAS-69-05",
    employeeCode: "EMP-1052",
    employeeName: "ภูมิพัฒน์ อินทรักษา",
    department: "ฝ่ายวิศวกรรมซอฟต์แวร์",
    position: "Tech Lead",
    competencyCode: "MC-02",
    competencyName: "การคิดเชิงกลยุทธ์และการตัดสินใจด้วยข้อมูล",
    type: "Managerial",
    targetLevel: 4,
    actualLevel: null,
    selfLevel: 3,
    assessorName: "ธนกร ศิริสวัสดิ์",
    assessedDate: "รอประเมิน",
    status: "pending",
    evaluationMethod: "portfolio",
    evidence: "เตรียมเอกสาร Architecture Decision Records (ADR) และบันทึกการประชุมสรุปผลประกอบการทางเทคนิค",
    feedback: "",
    idpStatus: "none",
    recommendedCourses: [
      "Data-Driven Strategic Problem Solving",
      "Agile Tech Leadership in Practice",
    ],
  },
];
