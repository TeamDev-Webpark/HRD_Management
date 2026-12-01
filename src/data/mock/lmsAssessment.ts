export type QuestionDifficulty = "easy" | "medium" | "hard";
export type QuestionType = "Multiple Choice" | "True/False" | "Scenario";

export interface QuestionBankItem {
  id: string;
  code: string;
  question: string;
  courseTitle: string;
  category: string;
  type: QuestionType;
  difficulty: QuestionDifficulty;
  choices?: string[];
  answerIndex?: number;
  correctAnswer: string;
  explanation?: string;
  points?: number;
  scenarioContext?: string;
  active: boolean;
}

export interface OnlineAssessmentItem {
  id: string;
  code: string;
  title: string;
  courseTitle: string;
  category?: string;
  questionIds?: string[];
  questionCount: number;
  timeLimitMin: number;
  passingScore: number;
  attemptsCount: number;
  passRate: number;
  active: boolean;
}

export type LearningProgressStatus = "completed" | "in-progress" | "overdue";

export interface LearningProgressItem {
  id: string;
  employeeCode: string;
  employeeName: string;
  department: string;
  courseTitle: string;
  completedLessons: number;
  totalLessons: number;
  progressPct: number;
  examScore: number | null;
  lastActive: string;
  status: LearningProgressStatus;
}

export type CertificateStatus = "valid" | "expiring" | "expired";

export interface LmsCertificateItem {
  id: string;
  certCode: string;
  employeeCode: string;
  employeeName: string;
  department: string;
  position: string;
  courseTitle: string;
  score: number;
  issuedDate: string;
  expiryDate: string;
  status: CertificateStatus;
}

export const KNOWLEDGE_CATEGORIES = [
  "Digital & AI",
  "Leadership",
  "Compliance",
  "Data & Analytics",
  "Performance",
  "Communication & Soft Skills",
] as const;

export const COURSE_DEFAULT_CATEGORY: Record<string, string> = {
  "Generative AI Essentials for Everyday Work": "Digital & AI",
  "Leadership & Coaching for First-Time Managers": "Leadership",
  "PDPA & Information Security Compliance 2569": "Compliance",
  "HR & Business Data Storytelling with Power BI": "Data & Analytics",
  "OKR & Goal Alignment Mastery": "Performance",
  "Strategic Business Communication": "Communication & Soft Skills",
};

export const INITIAL_QUESTION_BANK: QuestionBankItem[] = [
  {
    id: "QB-01",
    code: "QB-AI-001",
    question: "องค์ประกอบ 4 ส่วนของ Prompt ที่มีประสิทธิภาพ (Role – Context – Task – Format) ช่วยเรื่องใดมากที่สุด?",
    courseTitle: "Generative AI Essentials for Everyday Work",
    category: "Digital & AI",
    type: "Multiple Choice",
    difficulty: "easy",
    choices: [
      "ลดความกำกวมและได้คำตอบตรงบริบทพร้อมใช้งานทันที",
      "ลดระยะเวลาที่ AI ต้องใช้ในการประมวลผลเซิร์ฟเวอร์",
      "ทำให้ AI ไม่ต้องเชื่อมต่ออินเทอร์เน็ต",
      "บังคับให้ AI ตอบเฉพาะภาษาอังกฤษเท่านั้น",
    ],
    answerIndex: 0,
    correctAnswer: "ลดความกำกวมและได้คำตอบตรงบริบทพร้อมใช้งานทันที",
    explanation: "การกำหนด Role, Context, Task, และ Format อย่างชัดเจน ช่วยบีบกรอบความต้องการ ทำให้โมเดลสร้างผลลัพธ์ที่ตรงจุดและลดอาการตอบนอกเรื่อง",
    points: 1,
    active: true,
  },
  {
    id: "QB-02",
    code: "QB-AI-002",
    question: "ก่อนนำข้อมูลแบบสำรวจพนักงานไปให้ AI ช่วยสรุปแนวโน้ม ต้องลบข้อมูลระบุตัวตน (PII) ออกทั้งหมดเสมอ",
    courseTitle: "Generative AI Essentials for Everyday Work",
    category: "Digital & AI",
    type: "True/False",
    difficulty: "easy",
    choices: [
      "ถูก (True) — ต้องทำ Anonymize ตามนโยบาย AI Governance & PDPA",
      "ผิด (False) — สามารถใส่ข้อมูลชื่อ-นามสกุลจริงได้หากเป็นโมเดลส่วนตัว",
    ],
    answerIndex: 0,
    correctAnswer: "ถูก (True) — ต้องทำ Anonymize ตามนโยบาย AI Governance & PDPA",
    explanation: "ตามมาตรฐานความปลอดภัยข้อมูลและ PDPA ข้อมูลพนักงาน เช่น ชื่อ รหัสพนักงาน เบอร์โทร และเงินเดือน ต้องถูกลบหรือแปลงเป็นนิรนามก่อนป้อนเข้า AI ทุกครั้ง",
    points: 1,
    active: true,
  },
  {
    id: "QB-03",
    code: "QB-LDR-001",
    question: "ลูกทีมส่งงานล่าช้าติดต่อกัน 2 สัปดาห์ หัวหน้างานควรใช้แนวทาง GROW Model ขั้นตอนใดเป็นอันดับแรกในการคุย 1-on-1?",
    courseTitle: "Leadership & Coaching for First-Time Managers",
    category: "Leadership",
    type: "Scenario",
    scenarioContext: "สมมติว่าคุณเป็นผู้จัดการฝ่าย และพบว่าวิศวกรคนเก่งเริ่มส่งรายงานประจำสัปดาห์ช้ากว่ากำหนดมา 2 ครั้งติด โดยปกติไม่เคยเกิดปัญหานี้มาก่อน",
    difficulty: "medium",
    choices: [
      "ตั้งเป้าหมายร่วมกัน (Goal) และรับฟังสถานการณ์จริง (Reality) อย่างเปิดใจ",
      "ออกหนังสือตักเตือนทันทีเพื่อรักษามาตรฐานวินัยของทีม",
      "สั่งให้เพื่อนร่วมทีมคนอื่นทำงานแทนทันทีโดยไม่ต้องถาม",
      "ข้ามไปกำหนดทางเลือกแก้ไข (Way Forward) โดยไม่ต้องถามสาเหตุ",
    ],
    answerIndex: 0,
    correctAnswer: "ตั้งเป้าหมายร่วมกัน (Goal) และรับฟังสถานการณ์จริง (Reality) อย่างเปิดใจ",
    explanation: "การเริ่มต้นด้วยการตกลงเป้าหมายที่คาดหวัง (Goal) และเปิดใจรับฟังข้อเท็จจริง/อุปสรรคที่เกิดขึ้นจริง (Reality) ช่วยสร้างความไว้วางใจและหาทางแก้ไขที่แท้จริงได้",
    points: 2,
    active: true,
  },
  {
    id: "QB-04",
    code: "QB-CMP-001",
    question: "หากพบเหตุข้อมูลส่วนบุคคลรั่วไหล องค์กรต้องประเมินและแจ้งสำนักงานคณะกรรมการคุ้มครองข้อมูลส่วนบุคคล (สคส.) ภายในกี่ชั่วโมง?",
    courseTitle: "PDPA & Information Security Compliance 2569",
    category: "Compliance",
    type: "Multiple Choice",
    difficulty: "medium",
    choices: [
      "ภายใน 24 ชั่วโมง",
      "ภายใน 48 ชั่วโมง",
      "ภายใน 72 ชั่วโมงนับแต่ทราบเหตุ",
      "ภายใน 7 วันทำการ",
    ],
    answerIndex: 2,
    correctAnswer: "ภายใน 72 ชั่วโมงนับแต่ทราบเหตุ",
    explanation: "พ.ร.บ. คุ้มครองข้อมูลส่วนบุคคล พ.ศ. 2562 กำหนดให้ผู้ควบคุมข้อมูลต้องแจ้งเหตุการละเมิดแก่ สคส. โดยไม่ชักช้าและหากทำได้ภายใน 72 ชั่วโมงนับแต่ทราบเหตุ",
    points: 1,
    active: true,
  },
  {
    id: "QB-05",
    code: "QB-DAT-001",
    question: "เมื่อต้องนำเสนอแนวโน้มชั่วโมงฝึกอบรมรายเดือนตลอด 12 เดือน ควรเลือกกราฟชนิดใดเพื่อให้ผู้บริหารเข้าใจเร็วที่สุด?",
    courseTitle: "HR & Business Data Storytelling with Power BI",
    category: "Data & Analytics",
    type: "Multiple Choice",
    difficulty: "hard",
    choices: [
      "กราฟแท่งหรือกราฟเส้น (Bar / Line Chart) เรียงตามแกนเวลาพร้อมเส้นเป้าหมาย",
      "แผนภูมิวงกลม (Pie Chart) 12 เสี้ยวแสดงสัดส่วนแต่ละเดือน",
      "กราฟ Radar Chart แบบใยแมงมุม",
      "ตารางตัวเลขดิบ 12 คอลัมน์โดยไม่ใส่กราฟิกใดๆ",
    ],
    answerIndex: 0,
    correctAnswer: "กราฟแท่งหรือกราฟเส้น (Bar / Line Chart) เรียงตามแกนเวลาพร้อมเส้นเป้าหมาย",
    explanation: "ข้อมูลเชิงอนุกรมเวลา (Time-series) ควรใช้ Line หรือ Bar Chart เพราะสายตามนุษย์ตรวจจับแนวโน้มความชันและการเปรียบเทียบกับเป้าหมายได้รวดเร็วที่สุด หลีกเลี่ยง Pie Chart ที่มีหลายส่วนเกินไป",
    points: 2,
    active: true,
  },
  {
    id: "QB-06",
    code: "QB-PMS-001",
    question: "ข้อใดคือความแตกต่างสำคัญระหว่าง Output และ Outcome ในการตั้ง Key Results (OKR)?",
    courseTitle: "OKR & Goal Alignment Mastery",
    category: "Performance",
    type: "Scenario",
    scenarioContext: "ทีม HR กำลังเขียน OKR ประจำไตรมาสสำหรับโครงการ Upskill พนักงาน มีข้อเสนอสองข้อคือ 'จัดอบรม 5 หลักสูตร' กับ 'พนักงานนำทักษะใหม่ไปใช้แก้ปัญหาจนลดเวลางานได้ 20%'",
    difficulty: "hard",
    choices: [
      "Output คือกิจกรรมที่ทำเสร็จ ส่วน Outcome คือผลลัพธ์เชิงธุรกิจที่วัดค่าได้จริง",
      "Output มีความสำคัญมากกว่า Outcome เสมอ",
      "Outcome คือปริมาณงานที่ทำ ส่วน Output คือความพึงพอใจ",
      "ทั้งสองคำมีความหมายเหมือนกันทุกประการในการประเมินผล",
    ],
    answerIndex: 0,
    correctAnswer: "Output คือกิจกรรมที่ทำเสร็จ ส่วน Outcome คือผลลัพธ์เชิงธุรกิจที่วัดค่าได้จริง",
    explanation: "Output คือสิ่งที่เราทำเสร็จ เช่น จัดอบรมครบ 5 คลาส แต่ Outcome คือผลลัพธ์หรือคุณค่าที่เกิดขึ้นต่อธุรกิจจริง เช่น ประสิทธิภาพงานเพิ่มขึ้นหรือยอดขายโตขึ้น",
    points: 2,
    active: true,
  },
  {
    id: "QB-07",
    code: "QB-AI-003",
    question: "เทคนิค Retrieval-Augmented Generation (RAG) ช่วยแก้ปัญหาใดของ Large Language Model (LLM) ได้ดีที่สุด?",
    courseTitle: "Generative AI Essentials for Everyday Work",
    category: "Digital & AI",
    type: "Multiple Choice",
    difficulty: "medium",
    choices: [
      "ลดอาการหลอนข้อมูล (Hallucination) โดยดึงข้อมูลจากเอกสารภายในองค์กรมาอ้างอิง",
      "เพิ่มความเร็วในการพิมพ์คีย์บอร์ดของผู้ใช้งาน",
      "ทำให้ไม่ต้องเสียค่าลิขสิทธิ์ซอฟต์แวร์ใดๆ",
      "แปลงไฟล์เสียงเป็นตัวอักษรได้โดยตรงไม่ต้องใช้โมเดล",
    ],
    answerIndex: 0,
    correctAnswer: "ลดอาการหลอนข้อมูล (Hallucination) โดยดึงข้อมูลจากเอกสารภายในองค์กรมาอ้างอิง",
    explanation: "RAG ช่วยค้นคืนเอกสารที่เกี่ยวข้องในคลังข้อมูลภายในมาเป็นบริบทเสริมก่อนที่โมเดลจะสังเคราะห์คำตอบ จึงลดการคาดเดาและให้ข้อมูลที่ถูกต้องตรงตามความจริงของบริษัท",
    points: 2,
    active: true,
  },
  {
    id: "QB-08",
    code: "QB-AI-004",
    question: "ข้อใดคือความเสี่ยงด้านความมั่นคงปลอดภัยสูงสุดเมื่อพนักงานป้อนสัญญาทางธุรกิจเข้าสู่ Public AI Model?",
    courseTitle: "Generative AI Essentials for Everyday Work",
    category: "Digital & AI",
    type: "Multiple Choice",
    difficulty: "hard",
    choices: [
      "ความลับทางการค้าและข้อมูลคู่ค้ารั่วไหลไปเป็นข้อมูลฝึกโมเดลสาธารณะ (Data Leakage)",
      "โมเดลจะคิดเงินค่าบริการเพิ่มขึ้น 10 เท่า",
      "เอกสารจะถูกแปลงเป็นภาษาอังกฤษทั้งหมด",
      "ไฟล์เอกสารต้นฉบับในเครื่องจะถูกลบทันที",
    ],
    answerIndex: 0,
    correctAnswer: "ความลับทางการค้าและข้อมูลคู่ค้ารั่วไหลไปเป็นข้อมูลฝึกโมเดลสาธารณะ (Data Leakage)",
    explanation: "การใช้ Public LLM โดยไม่มี Enterprise Privacy Agreement อาจทำให้ข้อมูลความลับหรือสัญญาธุรกิจถูกนำไปใช้ Retrain โมเดล จนอาจหลุดไปสู่บุคคลภายนอกได้",
    points: 2,
    active: true,
  },
  {
    id: "QB-09",
    code: "QB-LDR-002",
    question: "การฟังแบบ Active Listening ของผู้จัดการในระหว่างการประเมินผล มีลักษณะเด่นอย่างไร?",
    courseTitle: "Leadership & Coaching for First-Time Managers",
    category: "Leadership",
    type: "Multiple Choice",
    difficulty: "easy",
    choices: [
      "ฟังเพื่อจับประเด็น ทวนความเข้าใจ และสังเกตอารมณ์ความรู้สึกโดยไม่ด่วนตัดสิน",
      "รอจังหวะเพื่อแทรกคำแนะนำของตนเองให้เร็วที่สุด",
      "จดบันทึกทุกคำพูดโดยไม่ต้องสบตาหรือสังเกตภาษากาย",
      "พยักหน้าเห็นด้วยกับทุกเรื่องแม้ขัดกับนโยบายบริษัท",
    ],
    answerIndex: 0,
    correctAnswer: "ฟังเพื่อจับประเด็น ทวนความเข้าใจ และสังเกตอารมณ์ความรู้สึกโดยไม่ด่วนตัดสิน",
    explanation: "Active Listening ต้องอาศัยสมาธิเต็มที่ ฟังทั้งเนื้อหา อารมณ์ และสะท้อนความเข้าใจ (Paraphrasing) เพื่อให้คู่สนทนารู้สึกได้รับการรับฟังอย่างแท้จริง",
    points: 1,
    active: true,
  },
  {
    id: "QB-10",
    code: "QB-LDR-003",
    question: "ลูกทีมมี 'ความสามารถสูงแต่ความมั่นใจหรือแรงจูงใจตก' (D3) หัวหน้าควรใช้สไตล์การนำแบบใดตาม Situational Leadership?",
    courseTitle: "Leadership & Coaching for First-Time Managers",
    category: "Leadership",
    type: "Scenario",
    scenarioContext: "พนักงานระดับ Senior มีผลงานยอดเยี่ยมมาตลอด แต่ช่วงนี้ได้รับมอบหมายโปรเจกต์ใหม่ข้ามสายงานแล้วแสดงความกังวล ไม่มั่นใจ และขอคำปรึกษาบ่อยครั้ง",
    difficulty: "medium",
    choices: [
      "สไตล์สนับสนุน (Supporting / S3) — ร่วมตัดสินใจ ให้กำลังใจ และเปิดโอกาสให้แสดงความคิดเห็น",
      "สไตล์สั่งการเข้มงวด (Directing / S1) — กำหนดขั้นตอนแบบ Micro-manage ละเอียดยิบ",
      "สไตล์ปล่อยวางเต็มที่ (Delegating / S4) — ไม่ต้องติดตามงาน ให้จัดการเองทั้งหมด",
      "ย้ายพนักงานออกจากโปรเจกต์ทันทีเพื่อลดความเครียด",
    ],
    answerIndex: 0,
    correctAnswer: "สไตล์สนับสนุน (Supporting / S3) — ร่วมตัดสินใจ ให้กำลังใจ และเปิดโอกาสให้แสดงความคิดเห็น",
    explanation: "เมื่อผู้ตามมีความสามารถแล้วแต่ขาดความมั่นใจ หัวหน้าควรใช้ S3 (Supporting) เน้นการสร้างความมั่นใจ แลกเปลี่ยนมุมมอง และเป็นพี่เลี้ยงสนับสนุน",
    points: 2,
    active: true,
  },
  {
    id: "QB-11",
    code: "QB-CMP-002",
    question: "ตามหลัก Data Minimization ในกฎหมายคุ้มครองข้อมูลส่วนบุคคล (PDPA) ข้อใดถูกต้องที่สุด?",
    courseTitle: "PDPA & Information Security Compliance 2569",
    category: "Compliance",
    type: "Multiple Choice",
    difficulty: "medium",
    choices: [
      "เก็บรวบรวมข้อมูลส่วนบุคคลเท่าที่จำเป็นตามวัตถุประสงค์อันชอบด้วยกฎหมายเท่านั้น",
      "เก็บข้อมูลพนักงานให้ได้มากที่สุดเท่าที่จะทำได้เผื่อไว้ใช้ในอนาคต",
      "เก็บข้อมูลได้ไม่จำกัดตราบใดที่พนักงานเซ็นยินยอมครั้งแรกตอนสมัครงาน",
      "ห้ามเก็บข้อมูลใดๆ ของพนักงานเลยแม้กระทั่งชื่อและเลขบัตรประชาชน",
    ],
    answerIndex: 0,
    correctAnswer: "เก็บรวบรวมข้อมูลส่วนบุคคลเท่าที่จำเป็นตามวัตถุประสงค์อันชอบด้วยกฎหมายเท่านั้น",
    explanation: "Data Minimization คือหลักการพื้นฐานที่ต้องเก็บเฉพาะข้อมูลที่จำเป็นต่อการบรรลุวัตถุประสงค์ของการประมวลผลเท่านั้น",
    points: 1,
    active: true,
  },
  {
    id: "QB-12",
    code: "QB-CMP-003",
    question: "เมื่อพนักงานลาออกและขอลบข้อมูลประวัติการฝึกอบรมทั้งหมด บริษัทจำเป็นต้องลบทันทีหรือไม่?",
    courseTitle: "PDPA & Information Security Compliance 2569",
    category: "Compliance",
    type: "Scenario",
    scenarioContext: "อดีตพนักงานยื่นคำร้องขอใช้สิทธิลบข้อมูลส่วนบุคคล (Right to Erasure) รวมถึงประวัติอบรมความปลอดภัยที่กฎหมายแรงงานกำหนดให้ต้องเก็บรักษาไว้ตรวจสอบ",
    difficulty: "hard",
    choices: [
      "ไม่ต้องลบในส่วนที่กฎหมายกำหนดให้ต้องเก็บรักษาไว้เป็นหลักฐานตามระยะเวลาที่กฎหมายระบุ",
      "ต้องลบข้อมูลทุกอย่างออกจากฐานข้อมูลทันทีภายใน 24 ชั่วโมง",
      "ต้องจ่ายค่าชดเชยให้พนักงานหากไม่ยอมลบข้อมูล",
      "แจ้งพนักงานว่าบริษัทไม่มีระบบลบข้อมูลส่วนบุคคล",
    ],
    answerIndex: 0,
    correctAnswer: "ไม่ต้องลบในส่วนที่กฎหมายกำหนดให้ต้องเก็บรักษาไว้เป็นหลักฐานตามระยะเวลาที่กฎหมายระบุ",
    explanation: "สิทธิในการขอลบข้อมูลมีข้อยกเว้นหากการเก็บรักษานั้นเป็นไปเพื่อปฏิบัติตามกฎหมาย (Legal Obligation) หรือการก่อตั้งสิทธิเรียกร้องตามกฎหมาย",
    points: 2,
    active: true,
  },
  {
    id: "QB-13",
    code: "QB-DAT-002",
    question: "ในการเตรียมข้อมูล HR Analytics ข้อใดคือขั้นตอนแรกที่สำคัญที่สุดก่อนสร้าง Dashboard?",
    courseTitle: "HR & Business Data Storytelling with Power BI",
    category: "Data & Analytics",
    type: "Multiple Choice",
    difficulty: "medium",
    choices: [
      "ตรวจสอบความถูกต้อง ทำความสะอาดข้อมูล (Data Cleansing) และจัดการค่าที่สูญหาย (Missing Values)",
      "เลือกชุดสีและฟอนต์ที่สวยงามที่สุดสำหรับกราฟ",
      "ส่งต่อข้อมูลดิบให้ผู้บริหารตัดสินใจทันที",
      "ลบข้อมูลที่มีค่าน้อยทิ้งทั้งหมดเพื่อประหยัดพื้นที่",
    ],
    answerIndex: 0,
    correctAnswer: "ตรวจสอบความถูกต้อง ทำความสะอาดข้อมูล (Data Cleansing) และจัดการค่าที่สูญหาย (Missing Values)",
    explanation: "Garbage In, Garbage Out — ความถูกต้องน่าเชื่อถือของ Dashboard ขึ้นอยู่กับคุณภาพข้อมูล การ Cleanse และ Validate ข้อมูลจึงเป็นขั้นตอนสำคัญอันดับแรก",
    points: 1,
    active: true,
  },
  {
    id: "QB-14",
    code: "QB-PMS-002",
    question: "การจัดทำ Continuous Check-in ระหว่างหัวหน้ากับพนักงานอย่างสม่ำเสมอมีข้อดีเหนือกว่า Annual Review ข้อใด?",
    courseTitle: "OKR & Goal Alignment Mastery",
    category: "Performance",
    type: "Multiple Choice",
    difficulty: "medium",
    choices: [
      "ช่วยสะท้อนผลลัพธ์และปลดล็อกอุปสรรคได้ทันทีโดยไม่ต้องรอถึงสิ้นปี",
      "ยกเลิกการตั้ง KPI ประจำปีทั้งหมดได้",
      "ทำให้หัวหน้าไม่ต้องประเมินผลคะแนนอีกต่อไป",
      "ลดจำนวนพนักงานในทีมลงได้",
    ],
    answerIndex: 0,
    correctAnswer: "ช่วยสะท้อนผลลัพธ์และปลดล็อกอุปสรรคได้ทันทีโดยไม่ต้องรอถึงสิ้นปี",
    explanation: "Continuous Check-in ช่วยให้เกิด Feedback Loop แบบเรียลไทม์ สามารถปรับกลยุทธ์และแก้ไขอุปสรรคก่อนที่เป้าหมายจะหลุดลอยไป",
    points: 1,
    active: true,
  },
];

export const INITIAL_ONLINE_ASSESSMENTS: OnlineAssessmentItem[] = [
  {
    id: "ASM-01",
    code: "EXAM-AI-101",
    title: "แบบทดสอบวัดผลปลายภาค: Generative AI Essentials",
    courseTitle: "Generative AI Essentials for Everyday Work",
    category: "Digital & AI",
    questionIds: ["QB-01", "QB-02", "QB-07", "QB-08"],
    questionCount: 4,
    timeLimitMin: 30,
    passingScore: 80,
    attemptsCount: 214,
    passRate: 88,
    active: true,
  },
  {
    id: "ASM-02",
    code: "EXAM-CMP-201",
    title: "แบบทดสอบภาคบังคับ: PDPA & Cybersecurity 2569",
    courseTitle: "PDPA & Information Security Compliance 2569",
    category: "Compliance",
    questionIds: ["QB-04", "QB-11", "QB-12"],
    questionCount: 3,
    timeLimitMin: 35,
    passingScore: 80,
    attemptsCount: 468,
    passRate: 94,
    active: true,
  },
  {
    id: "ASM-03",
    code: "EXAM-LDR-301",
    title: "ประเมินทักษะการโค้ชชิ่งและ SBI Feedback",
    courseTitle: "Leadership & Coaching for First-Time Managers",
    category: "Leadership",
    questionIds: ["QB-03", "QB-09", "QB-10"],
    questionCount: 3,
    timeLimitMin: 25,
    passingScore: 80,
    attemptsCount: 86,
    passRate: 79,
    active: true,
  },
  {
    id: "ASM-04",
    code: "EXAM-DAT-204",
    title: "ทดสอบการออกแบบแดชบอร์ดและ Data Storytelling",
    courseTitle: "HR & Business Data Storytelling with Power BI",
    category: "Data & Analytics",
    questionIds: ["QB-05", "QB-13"],
    questionCount: 2,
    timeLimitMin: 40,
    passingScore: 75,
    attemptsCount: 112,
    passRate: 82,
    active: true,
  },
  {
    id: "ASM-05",
    code: "EXAM-PMS-102",
    title: "แบบทดสอบความเข้าใจ OKR & Goal Alignment",
    courseTitle: "OKR & Goal Alignment Mastery",
    category: "Performance",
    questionIds: ["QB-06", "QB-14"],
    questionCount: 2,
    timeLimitMin: 20,
    passingScore: 80,
    attemptsCount: 64,
    passRate: 91,
    active: true,
  },
];

export const INITIAL_LEARNING_PROGRESS: LearningProgressItem[] = [
  {
    id: "PRG-01",
    employeeCode: "EMP-1024",
    employeeName: "ณัฐพล เจริญสุข",
    department: "ฝ่ายวิศวกรรมซอฟต์แวร์",
    courseTitle: "PDPA & Information Security Compliance 2569",
    completedLessons: 6,
    totalLessons: 6,
    progressPct: 100,
    examScore: 96,
    lastActive: "18 พ.ย. 2569",
    status: "completed",
  },
  {
    id: "PRG-02",
    employeeCode: "EMP-1088",
    employeeName: "ศิริพร รัตนวงศ์",
    department: "ฝ่ายขายและการตลาด",
    courseTitle: "Generative AI Essentials for Everyday Work",
    completedLessons: 6,
    totalLessons: 8,
    progressPct: 75,
    examScore: null,
    lastActive: "26 พ.ย. 2569",
    status: "in-progress",
  },
  {
    id: "PRG-03",
    employeeCode: "EMP-1045",
    employeeName: "ปวีณา เลิศศิริ",
    department: "ฝ่ายทรัพยากรบุคคล",
    courseTitle: "HR & Business Data Storytelling with Power BI",
    completedLessons: 12,
    totalLessons: 12,
    progressPct: 100,
    examScore: 92,
    lastActive: "22 พ.ย. 2569",
    status: "completed",
  },
  {
    id: "PRG-04",
    employeeCode: "EMP-1071",
    employeeName: "อรรถพล แสงทอง",
    department: "ฝ่ายปฏิบัติการและบริการ",
    courseTitle: "PDPA & Information Security Compliance 2569",
    completedLessons: 2,
    totalLessons: 6,
    progressPct: 33,
    examScore: null,
    lastActive: "10 พ.ย. 2569",
    status: "overdue",
  },
  {
    id: "PRG-05",
    employeeCode: "EMP-1052",
    employeeName: "ภูมิพัฒน์ อินทรักษา",
    department: "ฝ่ายวิศวกรรมซอฟต์แวร์",
    courseTitle: "Leadership & Coaching for First-Time Managers",
    completedLessons: 7,
    totalLessons: 10,
    progressPct: 70,
    examScore: null,
    lastActive: "25 พ.ย. 2569",
    status: "in-progress",
  },
  {
    id: "PRG-06",
    employeeCode: "EMP-1033",
    employeeName: "มนัสนันท์ พงษ์ไพศาล",
    department: "ฝ่ายขายและการตลาด",
    courseTitle: "OKR & Goal Alignment Mastery",
    completedLessons: 5,
    totalLessons: 5,
    progressPct: 100,
    examScore: 88,
    lastActive: "21 พ.ย. 2569",
    status: "completed",
  },
];

export const INITIAL_LMS_CERTIFICATES: LmsCertificateItem[] = [
  {
    id: "CRT-01",
    certCode: "CERT-2569-0482",
    employeeCode: "EMP-1024",
    employeeName: "ณัฐพล เจริญสุข",
    department: "ฝ่ายวิศวกรรมซอฟต์แวร์",
    position: "Senior Software Engineer",
    courseTitle: "PDPA & Information Security Compliance 2569",
    score: 96,
    issuedDate: "18 พ.ย. 2569",
    expiryDate: "18 พ.ย. 2570",
    status: "valid",
  },
  {
    id: "CRT-02",
    certCode: "CERT-2569-0479",
    employeeCode: "EMP-1045",
    employeeName: "ปวีณา เลิศศิริ",
    department: "ฝ่ายทรัพยากรบุคคล",
    position: "HR Business Partner",
    courseTitle: "HR & Business Data Storytelling with Power BI",
    score: 92,
    issuedDate: "22 พ.ย. 2569",
    expiryDate: "22 พ.ย. 2571",
    status: "valid",
  },
  {
    id: "CRT-03",
    certCode: "CERT-2569-0465",
    employeeCode: "EMP-1033",
    employeeName: "มนัสนันท์ พงษ์ไพศาล",
    department: "ฝ่ายขายและการตลาด",
    position: "Team Lead — Digital Sales",
    courseTitle: "OKR & Goal Alignment Mastery",
    score: 88,
    issuedDate: "21 พ.ย. 2569",
    expiryDate: "21 พ.ย. 2570",
    status: "valid",
  },
  {
    id: "CRT-04",
    certCode: "CERT-2568-0311",
    employeeCode: "EMP-1088",
    employeeName: "ศิริพร รัตนวงศ์",
    department: "ฝ่ายขายและการตลาด",
    position: "Key Account Manager",
    courseTitle: "PDPA & Information Security Compliance 2568",
    score: 90,
    issuedDate: "15 ธ.ค. 2568",
    expiryDate: "15 ธ.ค. 2569",
    status: "expiring",
  },
  {
    id: "CRT-05",
    certCode: "CERT-2568-0198",
    employeeCode: "EMP-1071",
    employeeName: "อรรถพล แสงทอง",
    department: "ฝ่ายปฏิบัติการและบริการ",
    position: "Operations Supervisor",
    courseTitle: "Workplace Safety & Compliance 2568",
    score: 84,
    issuedDate: "10 ต.ค. 2568",
    expiryDate: "10 ต.ค. 2569",
    status: "expired",
  },
];
