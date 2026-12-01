"use client";

import { useMemo, useState } from "react";
import { formatCurrentThaiDate } from "@/utils/thaiDate";
import { useLayout } from "@/context/LayoutContext";
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Check,
  CheckCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  FileArchive,
  FileDown,
  FileSpreadsheet,
  FileText,
  Filter,
  FolderOpen,
  HelpCircle,
  Info,
  Layers,
  LayoutGrid,
  Link as LinkIcon,
  List,
  Lock,
  Maximize2,
  MonitorPlay,
  Paperclip,
  Pencil,
  PlayCircle,
  Plus,
  Presentation,
  Printer,
  RotateCcw,
  Search,
  Settings,
  Share2,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Trash2,
  Video,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import {
  Badge,
  Button,
  EmptyState,
  Input,
  Modal,
  Pagination,
  SearchBar,
  Select,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableHeader,
  TableRow,
  Tooltip,
} from "@/components/ui";
import { parseVideoSource } from "./videoUtils";
import { INITIAL_ELEARNING_COURSES, type CourseCurriculum } from "@/data/mock/elearningCurriculum";
import { ElearningEditorModal } from "./ElearningEditorModal";

export type UnifiedContentType = "all" | "elearning" | "video" | "document";

export interface UnifiedContentItem {
  id: string;
  code: string;
  title: string;
  courseId: string;
  courseTitle: string;
  category: string;
  type: Exclude<UnifiedContentType, "all">;
  durationOrSize: string;
  description: string;
  contentUrl?: string;
  attachmentName?: string;
  attachmentUrl?: string;
  mandatory?: boolean;
  active: boolean;
  author: string;
  updatedAt: string;
  elearningCourseId?: string;
}

export const INITIAL_UNIFIED_CONTENT: UnifiedContentItem[] = [
  // E-Learning Complete Courses
  {
    id: "U-EL-01",
    code: "LMS-AI-101",
    title: "Generative AI Essentials for Everyday Work",
    courseId: "LMS-01",
    courseTitle: "Generative AI Essentials for Everyday Work",
    category: "Digital & AI",
    type: "elearning",
    durationOrSize: "2 ชม. (3 บทเรียน)",
    description: "หลักการเขียน Prompt แบบมืออาชีพ การใช้ AI ช่วยสรุปประชุม วิเคราะห์ข้อมูล และกรอบการใช้งาน AI อย่างปลอดภัย",
    contentUrl: "https://www.youtube.com/watch?v=G2fqAlgmoPo",
    mandatory: true,
    active: true,
    author: "ดร.ภาณุพงศ์ รัตนชัย",
    updatedAt: "25 พ.ย. 2569",
    elearningCourseId: "LMS-01",
  },
  {
    id: "U-EL-02",
    code: "LMS-CMP-201",
    title: "PDPA & Cyber Security Awareness 2026",
    courseId: "LMS-02",
    courseTitle: "PDPA & Cyber Security Awareness 2026",
    category: "Compliance & Legal",
    type: "elearning",
    durationOrSize: "2.5 ชม. (3 บทเรียน)",
    description: "กฎหมายคุ้มครองข้อมูลส่วนบุคคล การรับมือภัยคุกคามทางไซเบอร์ ฟิชชิ่ง และขั้นตอนรายงานเหตุละเมิดข้อมูล 72 ชม.",
    contentUrl: "https://www.youtube.com/watch?v=inWWhr5tnEA",
    mandatory: true,
    active: true,
    author: "คุณวรเมธ ศรีสวัสดิ์",
    updatedAt: "22 พ.ย. 2569",
    elearningCourseId: "LMS-02",
  },
  {
    id: "U-EL-03",
    code: "LMS-LDR-301",
    title: "Adaptive Leadership & Agile Team Management",
    courseId: "LMS-03",
    courseTitle: "Adaptive Leadership & Agile Team Management",
    category: "Leadership & Management",
    type: "elearning",
    durationOrSize: "3 ชม. (4 บทเรียน)",
    description: "ทฤษฎี Situational Leadership การโค้ชด้วย GROW Model และการประเมินทักษะความพร้อมของทีมงานยุคใหม่",
    contentUrl: "https://www.youtube.com/watch?v=0k_2k3bXo7Y",
    mandatory: false,
    active: true,
    author: "อ.นภาพร วัฒนสินธ์",
    updatedAt: "18 พ.ย. 2569",
    elearningCourseId: "LMS-03",
  },
  {
    id: "U-EL-04",
    code: "LMS-DAT-401",
    title: "Business Analytics & Dashboard with Power BI",
    courseId: "LMS-04",
    courseTitle: "Business Analytics & Dashboard with Power BI",
    category: "Data Analytics",
    type: "elearning",
    durationOrSize: "3 ชม. (4 บทเรียน)",
    description: "เรียนรู้การเชื่อมต่อข้อมูล การสร้าง Data Model คำนวณสูตร DAX และออกแบบ Visual Storytelling แดชบอร์ด",
    contentUrl: "https://www.youtube.com/watch?v=AGrl-H87pRU",
    mandatory: false,
    active: true,
    author: "ดร.ภาณุพงศ์ รัตนชัย",
    updatedAt: "15 พ.ย. 2569",
    elearningCourseId: "LMS-04",
  },
  {
    id: "U-EL-05",
    code: "LMS-COM-501",
    title: "Cross-Functional Communication & Conflict Resolution",
    courseId: "LMS-05",
    courseTitle: "Cross-Functional Communication & Conflict Resolution",
    category: "Communication & Soft Skills",
    type: "elearning",
    durationOrSize: "2 ชม. (3 บทเรียน)",
    description: "จิตวิทยาการสื่อสารเพื่อสร้างความร่วมมือข้ามสายงาน การสรุปแบบ Pyramid Principle และการเจรจาแก้ความขัดแย้ง",
    contentUrl: "https://www.youtube.com/watch?v=4BZuW4gV_mE",
    mandatory: true,
    active: true,
    author: "อ.ปิยะวัฒน์ เกียรติสกุล",
    updatedAt: "10 พ.ย. 2569",
    elearningCourseId: "LMS-05",
  },
  {
    id: "U-EL-06",
    code: "LMS-ML-601",
    title: "Machine Learning Workflow for Business Application",
    courseId: "LMS-06",
    courseTitle: "Machine Learning Workflow for Business Application",
    category: "Digital & AI",
    type: "elearning",
    durationOrSize: "2.5 ชม. (3 บทเรียน)",
    description: "การระบุโจทย์ธุรกิจที่เหมาะสมกับ Machine Learning การประเมิน Model Performance และการนำโมเดลขึ้นใช้งานจริง",
    contentUrl: "https://www.youtube.com/watch?v=ukzFI9rgwfU",
    mandatory: false,
    active: true,
    author: "ดร.ภาณุพงศ์ รัตนชัย",
    updatedAt: "5 พ.ย. 2569",
    elearningCourseId: "LMS-06",
  },

  // Video Lessons
  {
    id: "U-VID-01",
    code: "VID-AI-01",
    title: "วิดีโอบรรยาย: เทคนิคการเขียน Prompt ด้วย Role – Context – Task – Format",
    courseId: "LMS-01",
    courseTitle: "Generative AI Essentials for Everyday Work",
    category: "Digital & AI",
    type: "video",
    durationOrSize: "20 นาที",
    description: "เจาะลึกโครงสร้าง Prompting เพื่อให้ AI ตอบได้ตรงเป้าหมาย รวดเร็ว และนำไปใช้งานในองค์กรได้ทันที",
    contentUrl: "https://www.youtube.com/watch?v=G2fqAlgmoPo",
    mandatory: true,
    active: true,
    author: "ดร.ภาณุพงศ์ รัตนชัย",
    updatedAt: "24 พ.ย. 2569",
  },
  {
    id: "U-VID-02",
    code: "VID-CMP-01",
    title: "วิดีโอบรรยาย: สรุปหลักการ PDPA และสิทธิ 8 ประการของเจ้าของข้อมูล",
    courseId: "LMS-02",
    courseTitle: "PDPA & Cyber Security Awareness 2026",
    category: "Compliance & Legal",
    type: "video",
    durationOrSize: "22 นาที",
    description: "ทำความเข้าใจกฎหมายคุ้มครองข้อมูลส่วนบุคคล ฐานทางกฎหมาย (Legal Basis) และข้อควรระวังในการจัดเก็บข้อมูล",
    contentUrl: "https://www.youtube.com/watch?v=inWWhr5tnEA",
    mandatory: true,
    active: true,
    author: "คุณวรเมธ ศรีสวัสดิ์",
    updatedAt: "20 พ.ย. 2569",
  },
  {
    id: "U-VID-03",
    code: "VID-LDR-01",
    title: "วิดีโอบรรยาย: เทคนิคการโค้ชทีมด้วย GROW Model สำหรับหัวหน้างาน",
    courseId: "LMS-03",
    courseTitle: "Adaptive Leadership & Agile Team Management",
    category: "Leadership & Management",
    type: "video",
    durationOrSize: "20 นาที",
    description: "สาธิตการตั้งคำถามทรงพลัง (Powerful Questions) เพื่อให้ลูกทีมค้นพบทางออกและสร้าง Ownership ในการทำงาน",
    contentUrl: "https://www.youtube.com/watch?v=0k_2k3bXo7Y",
    mandatory: false,
    active: true,
    author: "อ.นภาพร วัฒนสินธ์",
    updatedAt: "17 พ.ย. 2569",
  },
  {
    id: "U-VID-04",
    code: "VID-DAT-01",
    title: "วิดีโอบรรยาย: การเขียนฟังก์ชัน DAX พื้นฐานสำหรับการคำนวณ KPI",
    courseId: "LMS-04",
    courseTitle: "Business Analytics & Dashboard with Power BI",
    category: "Data Analytics",
    type: "video",
    durationOrSize: "30 นาที",
    description: "สอนการใช้สูตร CALCULATE, FILTER, RELATED และ Time Intelligence เพื่อคำนวณยอดขายและประสิทธิภาพเปรียบเทียบ",
    contentUrl: "https://www.youtube.com/watch?v=AGrl-H87pRU",
    mandatory: false,
    active: true,
    author: "ดร.ภาณุพงศ์ รัตนชัย",
    updatedAt: "12 พ.ย. 2569",
  },
  {
    id: "U-VID-05",
    code: "VID-COM-01",
    title: "วิดีโอบรรยาย: จิตวิทยาการสื่อสารเพื่อสร้างความร่วมมือข้ามสายงาน",
    courseId: "LMS-05",
    courseTitle: "Cross-Functional Communication & Conflict Resolution",
    category: "Communication & Soft Skills",
    type: "video",
    durationOrSize: "18 นาที",
    description: "ทำความเข้าใจมุมมองและเป้าหมายของแต่ละฝ่าย เพื่อลดกำแพง Silo Mentality และสร้างความร่วมมือเชิงบวก",
    contentUrl: "https://www.youtube.com/watch?v=4BZuW4gV_mE",
    mandatory: true,
    active: true,
    author: "อ.ปิยะวัฒน์ เกียรติสกุล",
    updatedAt: "9 พ.ย. 2569",
  },

  // Documents, Manuals & Slides (Consolidated into "document")
  {
    id: "U-DOC-01",
    code: "DOC-AI-01",
    title: "คู่มือ: Enterprise Prompt Engineering Playbook 2569",
    courseId: "LMS-01",
    courseTitle: "Generative AI Essentials for Everyday Work",
    category: "Digital & AI",
    type: "document",
    durationOrSize: "4.8 MB (3 หน้าสรุป)",
    description: "คู่มือมาตรฐานรวมคำสั่ง Prompt กว่า 100 แบบสำหรับงาน HR, Marketing, Operations และ Business Analyst",
    contentUrl: "/materials/Enterprise_Prompt_Playbook_2569.pdf",
    attachmentName: "Enterprise_Prompt_Playbook_2569.pdf",
    mandatory: true,
    active: true,
    author: "ดร.ภาณุพงศ์ รัตนชัย",
    updatedAt: "20 พ.ย. 2569",
  },
  {
    id: "U-DOC-02",
    code: "DOC-CMP-01",
    title: "ระเบียบปฏิบัติ: แนวทางการแจ้งเหตุละเมิดข้อมูลส่วนบุคคลภายใน 72 ชม.",
    courseId: "LMS-02",
    courseTitle: "PDPA & Cyber Security Awareness 2026",
    category: "Compliance & Legal",
    type: "document",
    durationOrSize: "2.4 MB (3 หน้าสรุป)",
    description: "SOP ขั้นตอนการรับมือเมื่อเกิด Data Breach การประสานงานคณะกรรมการคุ้มครองข้อมูล และแบบฟอร์มบันทึกเหตุการณ์",
    contentUrl: "/materials/Data_Breach_Incident_Response_SOP.pdf",
    attachmentName: "Data_Breach_Incident_Response_SOP.pdf",
    mandatory: true,
    active: true,
    author: "คุณวรเมธ ศรีสวัสดิ์",
    updatedAt: "19 พ.ย. 2569",
  },
  {
    id: "U-DOC-03",
    code: "DOC-DAT-01",
    title: "ชุดคู่มือและสูตรลัด: Power BI DAX & Data Modeling Cheat Sheet",
    courseId: "LMS-04",
    courseTitle: "Business Analytics & Dashboard with Power BI",
    category: "Data Analytics",
    type: "document",
    durationOrSize: "3.5 MB (3 หน้าสรุป)",
    description: "สูตรลัด DAX ที่ใช้บ่อย เทคนิคการจัด Star Schema และ Checklist ก่อนนำเสนอ Dashboard สู่ระดับผู้บริหาร",
    contentUrl: "/materials/PowerBI_DAX_CheatSheet.pdf",
    attachmentName: "PowerBI_DAX_CheatSheet.pdf",
    mandatory: false,
    active: true,
    author: "ดร.ภาณุพงศ์ รัตนชัย",
    updatedAt: "14 พ.ย. 2569",
  },
  {
    id: "U-DOC-04",
    code: "DOC-COM-01",
    title: "คู่มือการสื่อสาร: Pyramid Principle Handbook & Case Exercises",
    courseId: "LMS-05",
    courseTitle: "Cross-Functional Communication & Conflict Resolution",
    category: "Communication & Soft Skills",
    type: "document",
    durationOrSize: "3.2 MB (3 หน้าสรุป)",
    description: "โครงสร้างการคิดและการนำเสนอแบบ Answer First พร้อมกรณีศึกษาการเขียนอีเมลประสานงานระหว่างฝ่าย",
    contentUrl: "/materials/Pyramid_Principle_Handbook.pdf",
    attachmentName: "Pyramid_Principle_Handbook.pdf",
    mandatory: false,
    active: true,
    author: "อ.ปิยะวัฒน์ เกียรติสกุล",
    updatedAt: "8 พ.ย. 2569",
  },
  {
    id: "U-SLD-01",
    code: "SLD-LDR-01",
    title: "สไลด์นำเสนอ: Situational Leadership & GROW Coaching Canvas",
    courseId: "LMS-03",
    courseTitle: "Adaptive Leadership & Agile Team Management",
    category: "Leadership & Management",
    type: "document",
    durationOrSize: "11.2 MB (4 สไลด์)",
    description: "ชุดสไลด์นำเสนอสรุปโมเดลผู้นำตามสถานการณ์ เวิร์กชีท GROW สำหรับหัวหน้างานนำไปฝึกอบรมในทีม",
    contentUrl: "/materials/Situational_Leadership_Canvas.pptx",
    attachmentName: "Situational_Leadership_Canvas.pptx",
    mandatory: false,
    active: true,
    author: "อ.นภาพร วัฒนสินธ์",
    updatedAt: "16 พ.ย. 2569",
  },
  {
    id: "U-SLD-02",
    code: "SLD-COM-01",
    title: "สไลด์นำเสนอ: Executive Briefing & Data Storytelling Templates",
    courseId: "LMS-05",
    courseTitle: "Cross-Functional Communication & Conflict Resolution",
    category: "Communication & Soft Skills",
    type: "document",
    durationOrSize: "14.5 MB (4 สไลด์)",
    description: "เทมเพลตสไลด์สรุปสถานะโครงการ รายงานปัญหา และแนวทางแก้ไขเพื่อนำเสนอต่อที่ประชุมผู้บริหาร",
    contentUrl: "/materials/Executive_Briefing_Templates.pptx",
    attachmentName: "Executive_Briefing_Templates.pptx",
    mandatory: false,
    active: true,
    author: "อ.ปิยะวัฒน์ เกียรติสกุล",
    updatedAt: "7 พ.ย. 2569",
  },
  {
    id: "U-SCM-01",
    code: "SCM-CMP-01",
    title: "แบบจำลอง: Phishing Attack Simulation & Email Inspection Lab",
    courseId: "LMS-02",
    courseTitle: "PDPA & Cyber Security Awareness 2026",
    category: "Compliance & Legal",
    type: "document",
    durationOrSize: "แบบจำลองโต้ตอบ",
    description: "ชุดแล็บเสมือนจริงให้พนักงานฝึกสังเกตและชี้จุดผิดปกติของอีเมลหลอกลวง ตรวจสอบลิงก์ปลอม และกดรายงานระบบ",
    contentUrl: "/scorm/phishing-simulation-lab",
    attachmentName: "Phishing_Simulation_Lab.pdf",
    mandatory: true,
    active: true,
    author: "ทีม HRD Digital Learning",
    updatedAt: "15 พ.ย. 2569",
  },
  {
    id: "U-SCM-02",
    code: "SCM-DAT-01",
    title: "แบบจำลอง: Interactive Sales Dashboard Simulator with DAX Lab",
    courseId: "LMS-04",
    courseTitle: "Business Analytics & Dashboard with Power BI",
    category: "Data Analytics",
    type: "document",
    durationOrSize: "แบบจำลองโต้ตอบ",
    description: "ชุดฝึกฝนแบบ Hands-on ให้ทดลองคลิก Interactive Chart ทดสอบ Slicer และตรวจสอบผลลัพธ์ของฟังก์ชัน DAX ในเบราว์เซอร์",
    contentUrl: "/scorm/powerbi-interactive-lab",
    attachmentName: "PowerBI_HandsOn_Lab.pdf",
    mandatory: false,
    active: true,
    author: "ทีม HRD Digital Learning",
    updatedAt: "11 พ.ย. 2569",
  },
];

/* =========================================================================
   MOCK RICH DOCUMENT READER PAGES (In-App PDF Reader)
   ========================================================================= */
const MOCK_DOC_PAGES: Record<
  string,
  {
    totalPages: number;
    pages: {
      pageNumber: number;
      chapterTitle: string;
      subtitle: string;
      sections: {
        title: string;
        body: string;
        bullets?: string[];
        code?: string;
        callout?: { tone: "info" | "warning" | "success"; text: string };
      }[];
    }[];
  }
> = {
  "U-DOC-01": {
    totalPages: 3,
    pages: [
      {
        pageNumber: 1,
        chapterTitle: "บทที่ 1: โครงสร้าง Prompt ระดับองค์กร (RCTF Framework)",
        subtitle: "สูตรมาตรฐาน Role – Context – Task – Format เพื่อผลลัพธ์ที่แม่นยำสูงสุด",
        sections: [
          {
            title: "1.1 ทำไมต้องใช้ RCTF Framework?",
            body: "การสั่งงานโมเดลภาษาขนาดใหญ่ (LLM) ในบริบทธุรกิจ ไม่สามารถใช้คำสั่งสั้นๆ เพียงไม่กี่คำได้ เพราะจะทำให้ AI คาดเดาบริบทเองและเกิดอาการ Hallucination โครงสร้าง RCTF ช่วยล็อกขอบเขตคำตอบให้ตรงกับสิ่งที่ผู้บริหารและทีมงานต้องการทันที",
            bullets: [
              "Role (บทบาท): ระบุความเชี่ยวชาญเฉพาะด้านของ AI เช่น Senior HR Analyst หรือ Corporate Legal Counsel",
              "Context (บริบท): ให้ข้อมูลแวดล้อมที่จำเป็น เช่น ประเภทธุรกิจ ขนาดองค์กร กลุ่มเป้าหมาย",
              "Task (ภารกิจ): คำสั่งที่ต้องทำอย่างชัดเจน เช่น 'วิเคราะห์จุดเสี่ยงของอัตราการลาออกในแผนกไอที'",
              "Format (รูปแบบผลลัพธ์): ระบุหน้าตาของผลลัพธ์ เช่น ตาราง 3 คอลัมน์ หรือ Executive Summary 5 ข้อ",
            ],
            callout: {
              tone: "info",
              text: "ข้อควรจำ: การระบุ Format ชัดเจนช่วยประหยัดเวลาแก้ไขข้อความซ้ำซ้อนได้มากกว่า 60%",
            },
          },
          {
            title: "1.2 ตัวอย่าง Master Prompt สำหรับงานสรุปรายงาน",
            body: "คัดลอกเทมเพลตด้านล่างนี้ไปปรับใช้ในงานสรุปเอกสารหรือประชุมผู้บริหาร:",
            code: "Role: คุณคือ Executive Assistant มืออาชีพ\nContext: บริษัทดำเนินธุรกิจ Logistics 5,000 คน กำลังขยายสาขาภูมิภาค\nTask: สรุปบันทึกการประชุมความยาว 10 หน้าให้เหลือ 1 หน้า A4\nFormat: แยกเป็น 3 หัวข้อ (1) มติที่เห็นชอบ (2) งานที่ต้องส่งมอบพร้อมชื่อผู้รับผิดชอบ (3) จุดเสี่ยงที่ต้องติดตาม",
          },
        ],
      },
      {
        pageNumber: 2,
        chapterTitle: "บทที่ 2: เทคนิค Few-Shot Prompting & Guardrails",
        subtitle: "การสอนผ่านตัวอย่างจริง และการตั้งกฎเหล็กป้องกันความผิดพลาด",
        sections: [
          {
            title: "2.1 หลักการ Few-Shot Prompting",
            body: "Few-Shot Prompting คือการแนบตัวอย่าง Input และ Output ในอดีตจำนวน 2–3 ตัวอย่าง เพื่อให้ AI เลียนแบบสำนวน โทนภาษา และสไตล์การตอบได้อย่างแม่นยำ",
            bullets: [
              "Zero-Shot: สั่งทันทีโดยไม่ให้ตัวอย่าง (เหมาะกับงานทั่วไป)",
              "Few-Shot: ใส่ตัวอย่าง 2–3 คู่ เช่น ตัวอย่างอีเมลปฏิเสธลูกค้าแบบสุภาพ (เหมาะกับงานองค์กร)",
            ],
            callout: {
              tone: "success",
              text: "ผลการทดสอบ: Few-Shot ช่วยลดความเบี่ยงเบนของโทนการสื่อสารในองค์กรลง 75%",
            },
          },
          {
            title: "2.2 การกำหนด Guardrails (ข้อห้าม)",
            body: "อย่าลืมระบุประโยคข้อห้ามชัดเจนท้าย Prompt เสมอ เช่น 'ห้ามสมมติตัวเลขทางการเงินที่ไม่มีระบุในบริบทเด็ดขาด' และ 'หากไม่แน่ใจให้ตอบว่าข้อมูลไม่เพียงพอ'",
          },
        ],
      },
      {
        pageNumber: 3,
        chapterTitle: "บทที่ 3: Data Governance & ข้อควรระวังความปลอดภัย",
        subtitle: "แนวปฏิบัติการใช้ AI อย่างถูกต้อง ไม่ละเมิด PDPA และข้อมูลความลับองค์กร",
        sections: [
          {
            title: "3.1 รายการข้อมูล 5 ประเภทที่ห้ามป้อนเข้าสู่ Public AI",
            body: "พนักงานทุกคนต้องตรวจสอบก่อนกดส่งข้อมูลทุกครั้ง หากพบข้อมูลต่อไปนี้ ห้ามป้อนเด็ดขาด:",
            bullets: [
              "1. รหัสผ่าน คีย์เข้าถึงระบบ Token หรือ Source Code ลิขสิทธิ์เฉพาะของบริษัท",
              "2. ข้อมูลส่วนบุคคลของลูกค้าหรือพนักงาน (ชื่อ-นามสกุล, บัตร ปชช., เงินเดือน, ข้อมูลสุขภาพ)",
              "3. แผนกลยุทธ์ทางธุรกิจ แผนการควบรวมกิจการ หรืองบการเงินที่ยังไม่เผยแพร่ต่อตลาดหลักทรัพย์",
              "4. ข้อมูลลูกค้าภายใต้สัญญาการรักษาความลับ (NDA)",
              "5. ข้อมูลทางกฎหมายและคดีความที่อยู่ระหว่างการไต่สวน",
            ],
            callout: {
              tone: "warning",
              text: "คำเตือน: การป้อนข้อมูลความลับลงใน Public AI ถือเป็นความผิดวินัยร้ายแรงและอาจผิด พ.ร.บ. คุ้มครองข้อมูลส่วนบุคคล",
            },
          },
        ],
      },
    ],
  },
  "U-DOC-02": {
    totalPages: 3,
    pages: [
      {
        pageNumber: 1,
        chapterTitle: "ส่วนที่ 1: การจำแนกเหตุละเมิดข้อมูลส่วนบุคคล (Data Breach)",
        subtitle: "นิยาม ระดับความรุนแรง และตัวอย่างสถานการณ์ตามมาตรฐาน PDPA",
        sections: [
          {
            title: "1.1 นิยามของเหตุละเมิดตามมาตรา 37(4)",
            body: "การละเมิดความมั่นคงปลอดภัยที่ส่งผลให้เกิดการสูญหาย เข้าถึง ทำลาย ลบ เปลี่ยนแปลง หรือเปิดเผยข้อมูลส่วนบุคคลโดยมิชอบ ไม่ว่าจะเกิดจากความจงใจ ความประมาท หรืออุบัติเหตุทางเทคนิค",
            bullets: [
              "Confidentiality Breach: ข้อมูลถูกเปิดเผยแก่ผู้ไม่มีสิทธิเข้าถึง",
              "Integrity Breach: ข้อมูลถูกดัดแปลงแก้ไขโดยไม่ได้รับอนุญาต",
              "Availability Breach: ระบบล่มหรือถูกเข้ารหัส (Ransomware) ทำให้เข้าถึงข้อมูลไม่ได้",
            ],
          },
        ],
      },
      {
        pageNumber: 2,
        chapterTitle: "ส่วนที่ 2: แผนผังปฏิบัติการ 4C เมื่อเกิดเหตุละเมิด",
        subtitle: "ขั้นตอนการควบคุมเหตุ ประเมินความเสี่ยง และประสานงานภายในองค์กร",
        sections: [
          {
            title: "2.1 กระบวนการ 4C (Contain, Check, Communicate, Correct)",
            body: "ทันทีที่ตรวจพบเหตุการณ์ ต้องดำเนินการตามขั้นตอนต่อไปนี้ทันทีโดยไม่มีการรอช้า:",
            bullets: [
              "C1: Contain (สกัดกั้นทันที): ตัดการเชื่อมต่อระบบ ดึงสายแลน รีเซ็ตรหัสผ่าน ป้องกันการแพร่กระจาย",
              "C2: Check (ตรวจสอบผลกระทบ): นับจำนวน Record และดูว่ามี Sensitive Data (สุขภาพ/ประวัติ) หรือไม่",
              "C3: Communicate (รายงาน DPO): แจ้งเจ้าหน้าที่คุ้มครองข้อมูลส่วนบุคคลภายใน 4 ชั่วโมงแรก",
              "C4: Correct (แก้ไขเชิงป้องกัน): วิเคราะห์ Root Cause และอุดช่องโหว่ความปลอดภัย",
            ],
            callout: {
              tone: "info",
              text: "Hotline แจ้งเหตุฉุกเฉินภายใน: IT Security Ext. 1999 หรือ dpo-team@company.internal",
            },
          },
        ],
      },
      {
        pageNumber: 3,
        chapterTitle: "ส่วนที่ 3: เกณฑ์และเอกสารรายงานต่อ สคส. ภายใน 72 ชั่วโมง",
        subtitle: "ข้อกำหนดทางกฎหมายเมื่อมีเหตุเสี่ยงสูงที่จะกระทบต่อสิทธิเสรีภาพ",
        sections: [
          {
            title: "3.1 กำหนดเวลา 72 ชั่วโมง",
            body: "หากการประเมินพบว่าเหตุละเมิดมีความเสี่ยงต่อสิทธิและเสรีภาพของบุคคล ต้องแจ้งสำนักงานคณะกรรมการคุ้มครองข้อมูลส่วนบุคคล (สคส.) ภายใน 72 ชั่วโมงนับแต่ทราบเหตุ",
            callout: {
              tone: "warning",
              text: "การไม่รายงานภายใน 72 ชม. โดยไม่มีเหตุผลอันสมควร มีโทษปรับทางปกครองสูงสุด 3,000,000 บาท",
            },
          },
        ],
      },
    ],
  },
  "U-DOC-03": {
    totalPages: 3,
    pages: [
      {
        pageNumber: 1,
        chapterTitle: "Part 1: สถาปัตยกรรม Star Schema สำหรับ Power BI",
        subtitle: "การวางโมเดลข้อมูลเพื่อประสิทธิภาพความเร็วและความถูกต้องของรายงาน",
        sections: [
          {
            title: "1.1 Fact Table vs Dimension Table",
            body: "หลักการสำคัญที่สุดของ Power BI คือการแยกตารางธุรกรรม (Fact) ออกจากตารางมิติอ้างอิง (Dimension) เสมอ หลีกเลี่ยงการรวมทุกอย่างไว้ในตารางแบน (Flat Table) ขนาดใหญ่เพียงตารางเดียว",
            bullets: [
              "Fact Table: เก็บตัวเลข Transaction เช่น Sales, Orders, Training_Attendance",
              "Dimension Table: เก็บคำอธิบาย เช่น Dim_Employee, Dim_Course, Dim_Date",
              "Cardinality: เชื่อมความสัมพันธ์แบบ One-to-Many (1:*) เสมอ",
            ],
          },
        ],
      },
      {
        pageNumber: 2,
        chapterTitle: "Part 2: 8 สูตรลัดฟังก์ชัน DAX ที่ใช้บ่อยที่สุด",
        subtitle: "สูตรมาตรฐานสำหรับคำนวณ KPI และเปรียบเทียบช่วงเวลา Time Intelligence",
        sections: [
          {
            title: "2.1 รายการสูตร DAX สำเร็จรูป",
            body: "คัดลอก Measure ด้านล่างนี้ไปวางในโมเดลของคุณได้ทันที:",
            code: "// คำนวณยอดสะสม YTD\nTotal_Sales_YTD = TOTALYTD(SUM(Sales[Amount]), 'Dim_Date'[Date])\n\n// คำนวณเปรียบเทียบปีก่อนหน้า (YoY Growth)\nSales_YoY% = \nVAR CurrentSales = SUM(Sales[Amount])\nVAR PrevSales = CALCULATE(SUM(Sales[Amount]), SAMEPERIODLASTYEAR('Dim_Date'[Date]))\nRETURN DIVIDE(CurrentSales - PrevSales, PrevSales, 0)",
          },
        ],
      },
      {
        pageNumber: 3,
        chapterTitle: "Part 3: Checklist การตรวจสอบแดชบอร์ดก่อนส่งมอบ",
        subtitle: "มาตรฐานความถูกต้องและความสวยงามของ Visual Storytelling",
        sections: [
          {
            title: "3.1 Dashboard Quality Checklist",
            body: "ตรวจสอบให้ครบทุกข้อก่อน Publish รายงานขึ้น Power BI Service:",
            bullets: [
              "✓ ตัวเลขยอดรวมใน Card Visual ตรงกับรายงานทางการเงินที่ผ่านการ Verify แล้ว",
              "✓ ไม่ใช้สีเกิน 3–4 สีหลักในหนึ่งหน้า (ใช้สีเด่นเฉพาะตัวเลขที่ต้องการเน้น)",
              "✓ มี Slicer กรองตามปี/ไตรมาส/ฝ่ายงาน และมีปุ่ม Clear Filter ทุกหน้า",
              "✓ มี Tooltip อธิบายสูตรการคำนวณกำกับไว้ในจุดที่ผู้บริหารอาจมีข้อสงสัย",
            ],
          },
        ],
      },
    ],
  },
  "U-DOC-04": {
    totalPages: 3,
    pages: [
      {
        pageNumber: 1,
        chapterTitle: "หลักการที่ 1: Bottom-Line First / Answer-First Communication",
        subtitle: "เทคนิคการสื่อสารแบบ Pyramid Principle ของ Barbara Minto",
        sections: [
          {
            title: "1.1 ทำไมต้องเริ่มต้นด้วยคำตอบ?",
            body: "คนทำงานส่วนใหญ่ชินกับการเล่าเรื่องแบบสืบสวน (เกริ่นนำ -> ปัญหา -> ข้อมูลสนับสนุน -> ข้อสรุป) แต่ในโลกธุรกิจ ผู้บริหารต้องการทราบ 'คำตอบ/ข้อสรุป' ภายใน 30 วินาทีแรก แล้วจึงค่อยลงรายละเอียดตามความจำเป็น",
            bullets: [
              "Answer-First: 'ผมขอเสนอปรับหลักสูตร Q3 เป็นแบบออนไลน์เพื่อประหยัดงบ 20%'",
              "Background-Later: อธิบายเหตุผลสนับสนุน 3 ข้อตามลำดับความสำคัญ",
            ],
          },
        ],
      },
      {
        pageNumber: 2,
        chapterTitle: "หลักการที่ 2: MECE Framework (ไม่ซ้ำซ้อนและครอบคลุม)",
        subtitle: "Mutually Exclusive, Collectively Exhaustive สำหรับการจัดหมวดหมู่ความคิด",
        sections: [
          {
            title: "2.1 กฎของ MECE",
            body: "เมื่อแตกประเด็นหรือนำเสนอทางเลือก ให้ตรวจสอบ 2 มิติเสมอ: (1) แต่ละข้อไม่ทับซ้อนกัน และ (2) ผลรวมของทุกข้อครอบคลุมภาพรวมทั้งหมดอย่างครบถ้วน",
          },
        ],
      },
      {
        pageNumber: 3,
        chapterTitle: "หลักการที่ 3: เทมเพลตการเขียนอีเมลประสานงานระหว่างฝ่าย",
        subtitle: "โครงสร้างอีเมลแบบกระชับ ตรงประเด็น และมี Next Action ชัดเจน",
        sections: [
          {
            title: "3.1 โครงสร้าง 3 ตอนสำหรับอีเมลธุรกิจ",
            body: "ใช้รูปแบบนี้ในการเขียนอีเมลประสานงาน:",
            code: "หัวข้อ: [เพื่ออนุมัติ] ขยายเวลารับสมัครคอร์ส Data Analytics ถึง 15 ธ.ค.\n\nเรียน คุณสิริพร,\n\n[ข้อสรุป]: ฝ่าย HRD ขออนุมัติขยายเวลารับสมัครออกไปอีก 5 วันทำการ\n[เหตุผลสนับสนุน]:\n1. มีผู้สมัครแล้ว 85% ขาดเพียง 3 ที่นั่งจะเต็มเป้าหมาย\n2. ฝ่ายบัญชีกำลังเคลียร์งบประมาณปลายปีเพื่อส่งพนักงานเข้าอบรม\n[Next Step]: รบกวนกดอนุมัติกลับภายในวันพรุ่งนี้เวลา 17:00 น. ครับ",
          },
        ],
      },
    ],
  },
};

/* =========================================================================
   MOCK SLIDE DECKS (In-App Presentation Slides)
   ========================================================================= */
const MOCK_SLIDE_DECKS: Record<
  string,
  {
    totalSlides: number;
    slides: {
      slideNumber: number;
      title: string;
      subtitle: string;
      bullets: string[];
      highlightBox?: string;
      speakerNotes: string;
    }[];
  }
> = {
  "U-SLD-01": {
    totalSlides: 4,
    slides: [
      {
        slideNumber: 1,
        title: "Situational Leadership & GROW Coaching Canvas",
        subtitle: "โมเดลการบริหารและโค้ชทีมตามระดับความพร้อม (Ken Blanchard)",
        bullets: [
          "เป้าหมาย: เพื่อปรับบทบาทผู้นำให้เข้ากับระดับความสามารถ (Competence) และความมุ่งมั่น (Commitment)",
          "ไม่มีสไตล์ผู้นำแบบใดที่ดีที่สุดในทุกสถานการณ์ ความยืดหยุ่นคือหัวใจสำคัญ",
          "เชื่อมโยงกับกรอบทักษะการโค้ชด้วย GROW Model",
        ],
        highlightBox: "หลักการสำคัญ: นำด้วยสไตล์ที่เหมาะกับลูกทีมแต่ละคนในแต่ละช่วงเวลา",
        speakerNotes: "เกริ่นนำกับผู้เข้าอบรมว่า ทฤษฎีนี้ช่วยให้ผู้จัดการไม่ต้องเหนื่อยไมโครแมเนจตลอดเวลา แต่รู้ว่าเมื่อไหร่ควรสั่งการ และเมื่อไหร่ควรปล่อยมือ",
      },
      {
        slideNumber: 2,
        title: "4 สไตล์ของผู้นำตามสถานการณ์ (S1 - S4)",
        subtitle: "จับคู่ระหว่างการชี้นำงาน (Directing) และการสนับสนุนทางอารมณ์ (Supporting)",
        bullets: [
          "S1: Directing (บอกและสั่งการ) — เหมาะกับน้องใหม่ที่กระตือรือร้นแต่งานยังไม่เป็น (D1)",
          "S2: Coaching (สอนและรับฟัง) — เหมาะกับคนที่เริ่มเจออุปสรรคและไฟเริ่มตก (D2)",
          "S3: Supporting (สนับสนุนและให้กำลังใจ) — เหมาะกับคนทำงานเป็นแล้วแต่ยังไม่มั่นใจ (D3)",
          "S4: Delegating (มอบหมายเบ็ดเสร็จ) — เหมาะกับมือโปรที่ทำได้เองและมีความรับผิดชอบสูง (D4)",
        ],
        highlightBox: "ข้อผิดพลาดที่พบบ่อย: ใช้สไตล์ S4 มอบหมายงานแก่คนที่ยังอยู่ระดับ D1 จนงานล้มเหลว",
        speakerNotes: "ชี้ให้เห็นว่าลูกทีมหนึ่งคน อาจอยู่ระดับ D1 ในโปรเจกต์ใหม่ แต่เป็น D4 ในงานประจำวัน",
      },
      {
        slideNumber: 3,
        title: "GROW Coaching Model Framework",
        subtitle: "4 ขั้นตอนสู่การสนทนาเพื่อพัฒนาศักยภาพทีมงานอย่างยั่งยืน",
        bullets: [
          "G (Goal) เป้าหมาย: 'ผลลัพธ์ที่ดีที่สุดที่คุณต้องการให้เกิดขึ้นในโปรเจกต์นี้คืออะไร?'",
          "R (Reality) ความจริงในปัจจุบัน: 'ตอนนี้สถานการณ์เป็นอย่างไร อะไรคืออุปสรรคที่แท้จริง?'",
          "O (Options) ทางเลือก: 'ถ้าไม่มีข้อจำกัดเรื่องงบหรือเวลา คุณจะแก้ปัญหานี้ด้วยวิธีใดบ้าง?'",
          "W (Will / Way Forward) ความมุ่งมั่น: 'ก้าวแรกที่คุณจะลงมือทำในวันพรุ่งนี้คืออะไร?'",
        ],
        highlightBox: "หัวใจของการโค้ช: ถามเพื่อให้เขาคิด ไม่ใช่รีบตอบเพื่อให้เขาทำตาม",
        speakerNotes: "เน้นย้ำเรื่อง Active Listening และการทนต่อความเงียบเพื่อให้ลูกทีมได้ตกผลึกความคิด",
      },
      {
        slideNumber: 4,
        title: "Coaching Checklist & Action Plan",
        subtitle: "ข้อควรปฏิบัติในการทำ 1-on-1 Coaching Session ประจำเดือน",
        bullets: [
          "จัดสรรเวลาอย่างน้อย 45 นาทีในพื้นที่ส่วนตัว ปราศจากการรบกวน",
          "เปิดบทสนทนาด้วยการชื่นชมความสำเร็จเล็กๆ (Celebrate Small Wins)",
          "ให้ลูกทีมพูดอย่างน้อย 70% ของเวลา และหัวหน้าฟัง 70% ของเวลา",
          "สรุป Action Items ที่ตกลงร่วมกัน พร้อมกำหนดเวลาติดตามผลในครั้งถัดไป",
        ],
        highlightBox: "ผลลัพธ์ที่คาดหวัง: เพิ่ม Employee Engagement และอัตราความสำเร็จของงาน 35%",
        speakerNotes: "แจกแบบฟอร์มบันทึกการโค้ช (1-on-1 Canvas) ให้ผู้จัดการนำไปใช้กับทีมในสัปดาห์ถัดไป",
      },
    ],
  },
  "U-SLD-02": {
    totalSlides: 4,
    slides: [
      {
        slideNumber: 1,
        title: "Executive Briefing & Data Storytelling",
        subtitle: "เทคนิคการนำเสนอข้อมูลเพื่อการตัดสินใจระดับคณะกรรมการบริหาร",
        bullets: [
          "กฎเหล็กอันดับหนึ่ง: 1 Slide = 1 Core Strategic Message",
          "ผู้บริหารมีเวลาอ่านสไลด์เฉลี่ยเพียง 3–5 วินาทีต่อหน้า ต้องเข้าใจประเด็นทันที",
          "เปลี่ยนจาก 'การรายงานข้อมูลดิบ' เป็น 'ข้อเสนอแนะเชิงกลยุทธ์'",
        ],
        highlightBox: "Data + Context + Narrative = การตัดสินใจที่รวดเร็วและถูกต้อง",
        speakerNotes: "เตือนผู้บรรยายว่าอย่าใส่ตาราง Excel เต็มหน้าสไลด์เด็ดขาด ให้ดึงเฉพาะตัวเลข Impact ออกมา",
      },
      {
        slideNumber: 2,
        title: "โครงสร้างเรื่องเล่าเชิงธุรกิจแบบ SCQA",
        subtitle: "ลำดับการเล่าเรื่องที่ทำให้ผู้บริหารคล้อยตามและเห็นความสำคัญ",
        bullets: [
          "S (Situation): บริบทสถานการณ์ปัจจุบันที่ทุกคนเห็นพ้องต้องกัน",
          "C (Complication): ปัญหาหรือความท้าทายใหม่ที่เกิดขึ้นและส่งผลกระทบ",
          "Q (Question): คำถามสำคัญที่เราต้องตอบหรือตัดสินใจร่วมกันในวันนี้",
          "A (Answer): คำตอบหรือข้อเสนอแนะเชิงกลยุทธ์ที่ฝ่ายงานเสนอเพื่อแก้ไขปัญหา",
        ],
        highlightBox: "สูตรลับ: จบด้วย Call-to-Action ที่ชัดเจนเสมอ (ใครทำอะไร ภายในเมื่อไหร่)",
        speakerNotes: "ยกตัวอย่างโปรเจกต์เปลี่ยนระบบ HR System จาก On-prem สู่ Cloud โดยใช้โครงสร้าง SCQA",
      },
      {
        slideNumber: 3,
        title: "การเลือกชาร์ตให้ทรงพลังและไม่ทำให้สับสน",
        subtitle: "Visual Hierarchy: จับคู่รูปแบบกราฟให้ตรงกับวัตถุประสงค์ของการเปรียบเทียบ",
        bullets: [
          "แสดงแนวโน้มข้ามเวลา (Trend) ➔ ใช้ Line Chart หรือ Area Chart",
          "เปรียบเทียบระหว่างหมวดหมู่ (Comparison) ➔ ใช้ Bar Chart หรือ Column Chart",
          "แสดงสัดส่วนองค์ประกอบ (Composition) ➔ ใช้ Waterfall หรือ 100% Stacked Bar (หลีกเลี่ยง Pie Chart ที่มีเกิน 4 ชิ้น)",
          "แสดงความสัมพันธ์ของ 2 ตัวแปร (Correlation) ➔ ใช้ Scatter Plot พร้อม Trendline",
        ],
        highlightBox: "คำแนะนำ: ใส่ Callout Box วงกลมเน้นจุดที่เป็น Key Finding หรือจุดที่ตัวเลขตกหล่น",
        speakerNotes: "สาธิตการใช้สีเทาสำหรับข้อมูลทั่วไป และใช้สีเด่น (เช่น สีน้ำเงินหรือแดง) เฉพาะจุดสำคัญ",
      },
      {
        slideNumber: 4,
        title: "Checklist 10 นาทีก่อนก้าวเข้าห้องประชุมบอร์ด",
        subtitle: "การเตรียมพร้อมรับมือกับคำถามยากและสร้างความน่าเชื่อถือ",
        bullets: [
          "เตรียมภาคผนวก (Appendix) สำหรับที่มาของสูตรและแหล่งข้อมูลอ้างอิง",
          "ซักซ้อมคำตอบสำหรับคำถาม 'แล้วถ้าไม่ทำ จะเกิดผลเสียอะไรต่อธุรกิจ?'",
          "ทดสอบเทคโนโลยีการฉายภาพ และตั้งสติในการเริ่มด้วยข้อสรุปใน 30 วินาทีแรก",
        ],
        highlightBox: "ความมั่นใจเกิดจากการรู้ข้อมูลเชิงลึกมากกว่าสิ่งที่แสดงบนสไลด์ 10 เท่า",
        speakerNotes: "ให้ผู้เข้าร่วมทำแบบฝึกหัด Pitching สรุปสไลด์ของตนเองภายใน 60 วินาที",
      },
    ],
  },
};

const TYPE_CONFIG: Record<
  Exclude<UnifiedContentType, "all">,
  {
    label: string;
    labelEn: string;
    icon: typeof Video;
    badgeVariant: "primary" | "info" | "danger";
    colorClass: string;
    bgClass: string;
    borderClass: string;
  }
> = {
  elearning: {
    label: "คอร์สออนไลน์ (E-Learning)",
    labelEn: "Online Course",
    icon: MonitorPlay,
    badgeVariant: "primary",
    colorClass: "text-[#4F46E5]",
    bgClass: "bg-[#EEF2FF]",
    borderClass: "border-[#E0E7FF]",
  },
  video: {
    label: "วิดีโอบทเรียน (Video)",
    labelEn: "Video Lesson",
    icon: Video,
    badgeVariant: "info",
    colorClass: "text-[#2563EB]",
    bgClass: "bg-[#EFF6FF]",
    borderClass: "border-[#BFDBFE]",
  },
  document: {
    label: "เอกสารและคู่มือ (Documents & PDF)",
    labelEn: "Documents & Manuals",
    icon: FileText,
    badgeVariant: "danger",
    colorClass: "text-[#E11D48]",
    bgClass: "bg-[#FFF1F2]",
    borderClass: "border-[#FECDD3]",
  },
};

/* =========================================================================
   REAL BROWSER FILE DOWNLOADER HELPER
   ========================================================================= */
function triggerRealDownload(item: UnifiedContentItem, onNotify: (msg: string) => void) {
  const extension = item.type === "document" && MOCK_SLIDE_DECKS[item.id] ? "pptx" : item.type === "document" ? "pdf" : "txt";
  const filename = item.attachmentName || `${item.code}_${item.title.replace(/[\s/\\:]+/g, "_")}.${extension}`;

  const header =
    `========================================================================\n` +
    `องค์กร: HRD Enterprise Digital Learning Hub\n` +
    `รหัสเอกสาร / สื่อการเรียนรู้: ${item.code}\n` +
    `ชื่อสื่อ: ${item.title}\n` +
    `หลักสูตรที่สังกัด: ${item.courseTitle} (${item.category})\n` +
    `ผู้จัดทำ / วิทยากร: ${item.author} | วันที่ปรับปรุง: ${item.updatedAt}\n` +
    `ประเภทสื่อ: ${item.type.toUpperCase()} | ความยาว/ขนาด: ${item.durationOrSize}\n` +
    `========================================================================\n\n` +
    `วัตถุประสงค์และภาพรวม:\n${item.description}\n\n`;

  let body = "";
  if (item.type === "document") {
    const docData = MOCK_DOC_PAGES[item.id];
    const deckData = MOCK_SLIDE_DECKS[item.id];
    if (docData) {
      body = docData.pages
        .map(
          (p) =>
            `------------------------------------------------------------------------\n` +
            `หน้า ${p.pageNumber}: ${p.chapterTitle}\n` +
            `คำอธิบาย: ${p.subtitle}\n\n` +
            p.sections
              .map(
                (s) =>
                  `[ ${s.title} ]\n` +
                  `${s.body}\n` +
                  (s.bullets ? s.bullets.map((b) => `  * ${b}`).join("\n") + "\n" : "") +
                  (s.code ? `\n>>> CODE / PROMPT EXAMPLE:\n${s.code}\n` : "") +
                  (s.callout ? `\n[NOTE (${s.callout.tone.toUpperCase()})]: ${s.callout.text}\n` : "")
              )
              .join("\n")
        )
        .join("\n\n");
    } else if (deckData) {
      body = deckData.slides
        .map(
          (s) =>
            `------------------------------------------------------------------------\n` +
            `[Slide ${s.slideNumber}] ${s.title}\n` +
            `หัวข้อย่อย: ${s.subtitle}\n` +
            s.bullets.map((b) => `  • ${b}`).join("\n") +
            (s.highlightBox ? `\n  [KEY TAKEAWAY]: ${s.highlightBox}\n` : "") +
            `\n  [SPEAKER NOTES]: ${s.speakerNotes}\n`
        )
        .join("\n\n");
    } else {
      body = `สาระสำคัญของเอกสารคู่มือ:\n1. กรอบแนวปฏิบัติมาตรฐานระดับสากล\n2. เทคนิคและการประยุกต์ใช้งานในองค์กร\n3. Checklist การตรวจสอบความถูกต้องก่อนส่งมอบ\n`;
    }
  } else {
    body = `ข้อมูลและคำแนะนำการใช้งานสื่อการเรียนรู้:\n- ลิงก์เข้าถึง: ${item.contentUrl || "ระบบภายใน LMS"}\n- คำแนะนำ: สามารถเข้าศึกษาและทำแบบทดสอบเพื่อสะสมหน่วยชั่วโมงการเรียนรู้\n`;
  }

  const fullContent = header + body;
  const blob = new Blob([fullContent], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);

  onNotify(`ดาวน์โหลดไฟล์ "${filename}" สำเร็จแล้ว`);
}

interface UnifiedLmsContentPanelProps {
  onEnterElearningCourse?: (courseId: string) => void;
  onNotify: (message: string) => void;
}

const PAGE_SIZE = 8;

export function UnifiedLmsContentPanel({
  onEnterElearningCourse,
  onNotify,
}: UnifiedLmsContentPanelProps) {
  const { role } = useLayout();
  const isEmployee = role === "employee";
  const [items, setItems] = useState<UnifiedContentItem[]>(INITIAL_UNIFIED_CONTENT);
  const [selectedType, setSelectedType] = useState<UnifiedContentType>("all");
  const [selectedCourse, setSelectedCourse] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [viewMode, setViewMode] = useState<"cards" | "table">("cards");
  const [page, setPage] = useState(1);

  // In-App Viewer States
  const [previewItem, setPreviewItem] = useState<UnifiedContentItem | null>(null);
  const [docPage, setDocPage] = useState(1);
  const [slideIndex, setSlideIndex] = useState(0);
  const [docZoom, setDocZoom] = useState(100);
  const [scormInteractiveAnswer, setScormInteractiveAnswer] = useState<string | null>(null);
  const [scormReported, setScormReported] = useState(false);
  const [simQuarter, setSimQuarter] = useState<"Q1" | "Q2" | "Q3" | "Q4">("Q3");

  // Admin Modals
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<UnifiedContentItem | null>(null);
  const [editingCurriculumCourse, setEditingCurriculumCourse] = useState<{
    id: string;
    name: string;
    curriculum: CourseCurriculum;
  } | null>(null);
  const [courseCurriculums, setCourseCurriculums] = useState<Record<string, CourseCurriculum>>(() => {
    const map: Record<string, CourseCurriculum> = {};
    INITIAL_ELEARNING_COURSES.forEach((c) => {
      map[c.id] = c.curriculum;
    });
    return map;
  });

  // Form State
  const [formType, setFormType] = useState<Exclude<UnifiedContentType, "all">>("video");
  const [formTitle, setFormTitle] = useState("");
  const [formCourseTitle, setFormCourseTitle] = useState("Generative AI Essentials for Everyday Work");
  const [formCategory, setFormCategory] = useState("Digital & AI");
  const [formDurationOrSize, setFormDurationOrSize] = useState("");
  const [formDescription, setFormDescription] = useState("");
  const [formContentUrl, setFormContentUrl] = useState("");
  const [formAttachmentName, setFormAttachmentName] = useState("");
  const [formMandatory, setFormMandatory] = useState(false);
  const [formCheckpoints, setFormCheckpoints] = useState<
    Array<{
      id: string;
      timeSec: number;
      question: string;
      choices: string[];
      answerIndex: number;
      explanation?: string;
    }>
  >([]);
  const [formExamQuestions, setFormExamQuestions] = useState<
    Array<{
      question: string;
      choices: string[];
      answerIndex: number;
      explanation: string;
    }>
  >([]);
  const [activeEditTab, setActiveEditTab] = useState<"general" | "checkpoints" | "exam">("general");
  const [showLivePreview, setShowLivePreview] = useState(true);
  const [formPreviewDocPage, setFormPreviewDocPage] = useState(1);

  const courseList = useMemo(() => {
    return Array.from(new Set(items.map((i) => i.courseTitle))).sort();
  }, [items]);

  const counts = useMemo(() => {
    return {
      all: items.length,
      elearning: items.filter((i) => i.type === "elearning").length,
      video: items.filter((i) => i.type === "video").length,
      document: items.filter((i) => i.type === "document").length,
    };
  }, [items]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (selectedType !== "all" && item.type !== selectedType) return false;
      if (selectedCourse !== "all" && item.courseTitle !== selectedCourse) return false;
      if (q) {
        const mTitle = item.title.toLowerCase().includes(q);
        const mCode = item.code.toLowerCase().includes(q);
        const mDesc = item.description.toLowerCase().includes(q);
        const mAuthor = item.author.toLowerCase().includes(q);
        const mCourse = item.courseTitle.toLowerCase().includes(q);
        if (!mTitle && !mCode && !mDesc && !mAuthor && !mCourse) return false;
      }
      return true;
    });
  }, [items, selectedType, selectedCourse, search]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE) || 1;
  const paged = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return filtered.slice(start, start + PAGE_SIZE);
  }, [filtered, page]);

  const handleOpenPreview = (item: UnifiedContentItem) => {
    setPreviewItem(item);
    setDocPage(1);
    setSlideIndex(0);
    setDocZoom(100);
    setScormInteractiveAnswer(null);
    setScormReported(false);
  };

  const openCreate = () => {
    setEditingId(null);
    setFormType("elearning");
    setFormTitle("");
    setFormCourseTitle(courseList[0] || "Generative AI Essentials for Everyday Work");
    setFormCategory("Digital & AI");
    setFormDurationOrSize("20 นาที");
    setFormDescription("");
    setFormContentUrl("");
    setFormAttachmentName("");
    setFormMandatory(false);
    setActiveEditTab("general");
    setShowLivePreview(true);
    setFormPreviewDocPage(1);
    setFormCheckpoints([
      {
        id: `cp-${Date.now()}`,
        timeSec: 10,
        question: "คำถามตรวจสอบความเข้าใจระหว่างดูคลิป",
        choices: ["ตัวเลือกที่ 1 (ถูกต้อง)", "ตัวเลือกที่ 2", "ตัวเลือกที่ 3"],
        answerIndex: 0,
        explanation: "แนวทางและหลักการที่ถูกต้องสำหรับการปฏิบัติงาน",
      },
    ]);
    setFormExamQuestions([
      {
        question: "1. ข้อใดคือเป้าหมายสำคัญที่สุดในการนำความรู้นี้ไปปรับใช้ในการทำงานจริง?",
        choices: [
          "เพิ่มประสิทธิภาพและความถูกต้องของผลลัพธ์ในงานประจำวัน",
          "ลดทอนมาตรฐานความปลอดภัยของข้อมูล",
          "ทำงานคนเดียวโดยไม่ประสานงานทีม",
        ],
        answerIndex: 0,
        explanation: "การนำไปใช้จริงช่วยยกระดับทั้งความเร็วและความถูกต้องของผลงาน",
      },
    ]);
    setModalOpen(true);
  };

  const openEdit = (item: UnifiedContentItem) => {
    setEditingId(item.id);
    setFormType(item.type);
    setFormTitle(item.title);
    setFormCourseTitle(item.courseTitle);
    setFormCategory(item.category);
    setFormDurationOrSize(item.durationOrSize);
    setFormDescription(item.description);
    setFormContentUrl(item.contentUrl || "");
    setFormAttachmentName(item.attachmentName || "");
    setFormMandatory(Boolean(item.mandatory));
    setActiveEditTab("general");
    setShowLivePreview(true);
    setFormPreviewDocPage(1);

    // Load Checkpoints & Exam Questions for E-Learning directly into Edit modal
    const cId = item.elearningCourseId || "LMS-01";
    const cur = courseCurriculums[cId] || INITIAL_ELEARNING_COURSES[0].curriculum;
    const cps = cur.chapters[0]?.videoCheckpoints || [
      {
        id: `cp-${Date.now()}`,
        timeSec: 10,
        question: "คำถามตรวจสอบความเข้าใจระหว่างดูคลิป",
        choices: ["ตัวเลือกที่ 1 (ถูกต้อง)", "ตัวเลือกที่ 2", "ตัวเลือกที่ 3"],
        answerIndex: 0,
        explanation: "คำอธิบายประกอบคำตอบที่ถูกต้อง",
      },
    ];
    setFormCheckpoints(cps);
    setFormExamQuestions(
      cur.questions && cur.questions.length > 0
        ? cur.questions
        : [
            {
              question: "1. ข้อใดคือเป้าหมายสำคัญที่สุดในการนำความรู้นี้ไปปรับใช้ในการทำงานจริง?",
              choices: [
                "เพิ่มประสิทธิภาพและความถูกต้องของผลลัพธ์ในงานประจำวัน",
                "ลดทอนมาตรฐานความปลอดภัยของข้อมูล",
                "ทำงานคนเดียวโดยไม่ประสานงานทีม",
              ],
              answerIndex: 0,
              explanation: "การนำไปใช้จริงช่วยยกระดับทั้งความเร็วและความถูกต้องของผลงาน",
            },
          ]
    );
    setModalOpen(true);
  };

  const handleSave = () => {
    if (!formTitle.trim()) return;

    if (formType === "elearning") {
      const cId = editingId
        ? items.find((i) => i.id === editingId)?.elearningCourseId || "LMS-01"
        : "LMS-01";
      setCourseCurriculums((prev) => {
        const existing = prev[cId] || INITIAL_ELEARNING_COURSES[0].curriculum;
        const updatedChapters = existing.chapters.map((ch, idx) =>
          idx === 0
            ? {
                ...ch,
                videoUrl: formContentUrl.trim() || ch.videoUrl,
                videoCheckpoints: formCheckpoints,
              }
            : ch
        );
        return {
          ...prev,
          [cId]: {
            ...existing,
            chapters: updatedChapters,
            questions: formExamQuestions.map((q) => ({
              ...q,
              explanation: q.explanation || "คำอธิบายประกอบคำตอบที่ถูกต้อง",
            })),
          },
        };
      });
    }

    if (editingId) {
      setItems((prev) =>
        prev.map((item) =>
          item.id === editingId
            ? {
                ...item,
                title: formTitle.trim(),
                type: formType,
                courseTitle: formCourseTitle,
                category: formCategory,
                durationOrSize: formDurationOrSize.trim() || (formType === "video" ? "15 นาที" : "5 MB"),
                description: formDescription.trim(),
                contentUrl: formContentUrl.trim(),
                attachmentName: formAttachmentName.trim(),
                mandatory: formMandatory,
                updatedAt: formatCurrentThaiDate(),
              }
            : item
        )
      );
      onNotify(`อัปเดตสื่อการเรียนรู้ "${formTitle.trim()}" เรียบร้อยแล้ว`);
    } else {
      const newCode = `U-${formType.toUpperCase().slice(0, 3)}-${String(items.length + 1).padStart(2, "0")}`;
      const newItem: UnifiedContentItem = {
        id: `U-NEW-${Date.now()}`,
        code: newCode,
        title: formTitle.trim(),
        courseId: "LMS-01",
        courseTitle: formCourseTitle,
        category: formCategory,
        type: formType,
        durationOrSize: formDurationOrSize.trim() || (formType === "video" ? "15 นาที" : "5 MB"),
        description: formDescription.trim(),
        contentUrl: formContentUrl.trim(),
        attachmentName: formAttachmentName.trim(),
        mandatory: formMandatory,
        active: true,
        author: "ทีม HRD Digital Learning",
        updatedAt: formatCurrentThaiDate(),
        elearningCourseId: formType === "elearning" ? "LMS-01" : undefined,
      };
      setItems((prev) => [newItem, ...prev]);
      onNotify(`เพิ่มสื่อการเรียนรู้ "${newItem.title}" เข้าสู่คลังเรียบร้อยแล้ว`);
    }
    setModalOpen(false);
  };

  const handleDelete = () => {
    if (!deleteTarget) return;
    setItems((prev) => prev.filter((i) => i.id !== deleteTarget.id));
    onNotify(`ลบ "${deleteTarget.title}" ออกจากคลังเรียบร้อยแล้ว`);
    setDeleteTarget(null);
  };

  const handleToggleActive = (id: string) => {
    setItems((prev) =>
      prev.map((i) => {
        if (i.id !== id) return i;
        const next = !i.active;
        onNotify(`${next ? "เปิดใช้งาน" : "ปิดการใช้งาน"} "${i.title}" แล้ว`);
        return { ...i, active: next };
      })
    );
  };

  return (
    <div className="space-y-5">
      {/* Top Banner / Type Selector Tabs */}
      <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-2xs">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between border-b border-[#F1F5F9] pb-3.5">
          <div>
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#2563EB]/10 text-[#2563EB]">
                <FolderOpen className="h-4 w-4" />
              </span>
              <div>
                <h3 className="text-base font-bold text-[#0F172A]">
                  คลังบทเรียนและสื่อการเรียนรู้ (Learning Content Hub)
                </h3>
                <p className="text-xs text-[#64748B]">
                  เปิดอ่านเอกสาร ดูสไลด์โชว์ เล่นวิดีโอ หรือเข้าห้องเรียนได้ทันทีบนเบราว์เซอร์โดยไม่ต้องดาวน์โหลด
                </p>
              </div>
            </div>
          </div>

          {!isEmployee && (
            <div className="flex items-center gap-2 self-end lg:self-auto">
              <Button
                leftIcon={<Plus className="h-4 w-4" />}
                onClick={openCreate}
              >
                เพิ่มสื่อหรือบทเรียนใหม่
              </Button>
            </div>
          )}
        </div>

        {/* Content Type Filter Pills */}
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setSelectedType("all");
              setPage(1);
            }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              selectedType === "all"
                ? "bg-[#0F172A] text-white shadow-xs"
                : "bg-[#F8FAFC] text-[#64748B] hover:bg-[#F1F5F9] border border-[#E2E8F0]"
            }`}
          >
            <span>🌟 ทั้งหมด</span>
            <span
              className={`rounded-full px-1.5 py-0.2 text-[10px] font-bold ${
                selectedType === "all" ? "bg-white/20 text-white" : "bg-[#E2E8F0] text-[#475569]"
              }`}
            >
              {counts.all}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setSelectedType("elearning");
              setPage(1);
            }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              selectedType === "elearning"
                ? "bg-[#4F46E5] text-white shadow-xs"
                : "bg-[#EEF2FF] text-[#4F46E5] hover:bg-[#E0E7FF] border border-[#C7D2FE]"
            }`}
          >
            <MonitorPlay className="h-3.5 w-3.5" />
            <span>E-Learning (คอร์สออนไลน์)</span>
            <span
              className={`rounded-full px-1.5 py-0.2 text-[10px] font-bold ${
                selectedType === "elearning" ? "bg-white/25 text-white" : "bg-white text-[#4F46E5]"
              }`}
            >
              {counts.elearning}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setSelectedType("video");
              setPage(1);
            }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              selectedType === "video"
                ? "bg-[#2563EB] text-white shadow-xs"
                : "bg-[#EFF6FF] text-[#2563EB] hover:bg-[#DBEAFE] border border-[#BFDBFE]"
            }`}
          >
            <Video className="h-3.5 w-3.5" />
            <span>วิดีโอบทเรียน (Video)</span>
            <span
              className={`rounded-full px-1.5 py-0.2 text-[10px] font-bold ${
                selectedType === "video" ? "bg-white/25 text-white" : "bg-white text-[#2563EB]"
              }`}
            >
              {counts.video}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setSelectedType("document");
              setPage(1);
            }}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              selectedType === "document"
                ? "bg-[#E11D48] text-white shadow-xs"
                : "bg-[#FFF1F2] text-[#E11D48] hover:bg-[#FFE4E6] border border-[#FECDD3]"
            }`}
          >
            <FileText className="h-3.5 w-3.5" />
            <span>เอกสารและคู่มือ (Documents & PDF)</span>
            <span
              className={`rounded-full px-1.5 py-0.2 text-[10px] font-bold ${
                selectedType === "document" ? "bg-white/25 text-white" : "bg-white text-[#E11D48]"
              }`}
            >
              {counts.document}
            </span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
          <div className="w-full sm:w-80">
            <SearchBar
              value={search}
              onChange={(val) => {
                setSearch(val);
                setPage(1);
              }}
              placeholder="ค้นหาชื่อสื่อ, รหัส, วิทยากร, หรือคอร์ส..."
            />
          </div>
          <div className="w-full sm:w-72">
            <Select
              value={selectedCourse}
              onChange={(val) => {
                setSelectedCourse(val);
                setPage(1);
              }}
              options={[
                { value: "all", label: "📚 ทุกหลักสูตรที่สังกัด" },
                ...courseList.map((c) => ({ value: c, label: `คอร์ส: ${c}` })),
              ]}
            />
          </div>
        </div>

        {/* View Mode Toggle */}
        <div className="flex items-center gap-2 self-end md:self-auto">
          <span className="text-xs text-[#64748B]">
            แสดง {filtered.length} รายการ
          </span>
          <div className="inline-flex rounded-xl border border-[#E2E8F0] bg-white p-0.5 shadow-2xs">
            <button
              type="button"
              onClick={() => setViewMode("cards")}
              className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors cursor-pointer ${
                viewMode === "cards" ? "bg-[#2563EB] text-white" : "text-[#64748B] hover:text-[#0F172A]"
              }`}
              title="มุมมองแบบการ์ด"
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode("table")}
              className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors cursor-pointer ${
                viewMode === "table" ? "bg-[#2563EB] text-white" : "text-[#64748B] hover:text-[#0F172A]"
              }`}
              title="มุมมองแบบตาราง"
            >
              <List className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Items Rendering */}
      {filtered.length === 0 ? (
        <EmptyState
          title="ไม่พบสื่อการเรียนรู้ตามเงื่อนไขที่เลือก"
          description="ลองเปลี่ยนประเภทสื่อ ล้างคำค้นหา หรือเลือกดูทุกหลักสูตร"
          action={
            <Button
              variant="outline"
              onClick={() => {
                setSelectedType("all");
                setSelectedCourse("all");
                setSearch("");
                setPage(1);
              }}
            >
              ล้างตัวกรองทั้งหมด
            </Button>
          }
        />
      ) : viewMode === "cards" ? (
        /* ================= CARD VIEW ================= */
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {paged.map((item) => {
            const meta = TYPE_CONFIG[item.type];
            const Icon = meta.icon;

            return (
              <div
                key={item.id}
                className="group flex flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-white p-5 transition-all hover:border-[#2563EB] hover:shadow-md"
              >
                <div>
                  {/* Top Badges */}
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-bold ${meta.bgClass} ${meta.borderClass} ${meta.colorClass}`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      <span>{meta.label}</span>
                    </span>

                    <div className="flex items-center gap-1.5">
                      {item.mandatory && (
                        <span className="rounded-md bg-amber-50 border border-amber-200 px-2 py-0.5 text-[10px] font-bold text-amber-700">
                          คอร์สบังคับ
                        </span>
                      )}
                      {!item.active && (
                        <span className="rounded-md bg-red-50 border border-red-200 px-2 py-0.5 text-[10px] font-bold text-red-600">
                          ปิดใช้งาน
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Title & Course */}
                  <h4
                    onClick={() => {
                      if (item.type === "elearning" && onEnterElearningCourse && item.elearningCourseId) {
                        onEnterElearningCourse(item.elearningCourseId);
                      } else {
                        handleOpenPreview(item);
                      }
                    }}
                    className="mt-3 text-base font-bold text-[#0F172A] group-hover:text-[#2563EB] group-hover:underline cursor-pointer transition-colors leading-snug"
                  >
                    {item.title}
                  </h4>

                  <p className="mt-1 text-xs font-medium text-[#2563EB] flex items-center gap-1">
                    <BookOpen className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">{item.courseTitle}</span>
                  </p>

                  <p className="mt-2 line-clamp-2 text-xs text-[#64748B] leading-relaxed">
                    {item.description}
                  </p>
                </div>

                {/* Bottom Details & Actions */}
                <div className="mt-4 space-y-3 border-t border-[#F1F5F9] pt-3.5">
                  <div className="flex items-center justify-between text-xs text-[#64748B]">
                    <span className="inline-flex items-center gap-1 font-semibold text-[#334155]">
                      <Clock className="h-3.5 w-3.5 text-[#2563EB]" />
                      {item.durationOrSize}
                    </span>
                    <span className="font-mono text-[11px] text-[#94A3B8]">
                      {item.code}
                    </span>
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    {/* Primary Action Button */}
                    {item.type === "elearning" ? (
                      <Button
                        size="sm"
                        leftIcon={<MonitorPlay className="h-4 w-4" />}
                        onClick={() => {
                          if (onEnterElearningCourse && item.elearningCourseId) {
                            onEnterElearningCourse(item.elearningCourseId);
                          } else {
                            handleOpenPreview(item);
                          }
                        }}
                      >
                        เข้าห้องเรียนออนไลน์
                      </Button>
                    ) : item.type === "video" ? (
                      <Button
                        size="sm"
                        variant="secondary"
                        leftIcon={<PlayCircle className="h-4 w-4 text-[#2563EB]" />}
                        onClick={() => handleOpenPreview(item)}
                      >
                        ดูวิดีโอบทเรียน
                      </Button>
                    ) : (
                      <Button
                        size="sm"
                        variant="secondary"
                        leftIcon={
                          MOCK_SLIDE_DECKS[item.id] ? (
                            <Presentation className="h-4 w-4 text-[#D97706]" />
                          ) : item.id.includes("SCM") ? (
                            <Layers className="h-4 w-4 text-[#059669]" />
                          ) : (
                            <FileText className="h-4 w-4 text-[#E11D48]" />
                          )
                        }
                        onClick={() => handleOpenPreview(item)}
                      >
                        {MOCK_SLIDE_DECKS[item.id]
                          ? "เปิดดูสไลด์"
                          : item.id.includes("SCM")
                          ? "เปิดสื่อโต้ตอบ"
                          : "เปิดอ่านบนเว็บ"}
                      </Button>
                    )}

                    {/* Secondary Actions */}
                    <div className="flex items-center gap-1">
                      <Tooltip content="ดาวน์โหลดไฟล์ลงเครื่อง">
                        <button
                          type="button"
                          onClick={() => triggerRealDownload(item, onNotify)}
                          className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E2E8F0] bg-white text-[#2563EB] hover:bg-[#EFF6FF] transition-all cursor-pointer shadow-2xs"
                        >
                          <Download className="h-3.5 w-3.5" />
                        </button>
                      </Tooltip>
                      {!isEmployee && (
                        <>
                          <Tooltip content="แก้ไขบทเรียน คั่นเวลา & ข้อสอบ">
                            <button
                              type="button"
                              onClick={() => openEdit(item)}
                              className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E2E8F0] bg-white text-[#64748B] hover:border-[#2563EB] hover:text-[#2563EB] hover:bg-[#EFF6FF] transition-all cursor-pointer shadow-2xs"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                          </Tooltip>
                          <Tooltip content="ลบรายการ">
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(item)}
                              className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E2E8F0] bg-white text-[#64748B] hover:border-red-200 hover:text-red-600 hover:bg-red-50 transition-all cursor-pointer shadow-2xs"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </Tooltip>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* ================= TABLE VIEW ================= */
        <TableContainer className="rounded-2xl border border-[#E2E8F0] bg-white shadow-2xs">
          <Table>
            <TableHeader className="bg-[#F8FAFC]">
              <TableRow className="hover:bg-transparent">
                <TableHead className="pl-5">ประเภท / รหัส</TableHead>
                <TableHead>ชื่อบทเรียนและสื่อการเรียนรู้</TableHead>
                <TableHead>หลักสูตรสังกัด</TableHead>
                <TableHead className="text-center">ความยาว / ขนาด</TableHead>
                <TableHead className="text-center">สถานะ</TableHead>
                <TableHead className="text-center pr-5">จัดการ / ดาวน์โหลด</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paged.map((item) => {
                const meta = TYPE_CONFIG[item.type];
                const Icon = meta.icon;

                return (
                  <TableRow
                    key={item.id}
                    className="group hover:bg-[#F8FAFC] transition-colors cursor-pointer"
                    onClick={() => {
                      if (item.type === "elearning" && onEnterElearningCourse && item.elearningCourseId) {
                        onEnterElearningCourse(item.elearningCourseId);
                      } else {
                        handleOpenPreview(item);
                      }
                    }}
                  >
                    <TableCell className="pl-5 py-4">
                      <div className="flex flex-col gap-1 items-start">
                        <span
                          className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-bold ${meta.bgClass} ${meta.borderClass} ${meta.colorClass}`}
                        >
                          <Icon className="h-3 w-3" />
                          <span>{meta.label}</span>
                        </span>
                        <span className="font-mono text-xs text-[#64748B]">{item.code}</span>
                      </div>
                    </TableCell>

                    <TableCell>
                      <div>
                        <p className="font-bold text-[#0F172A] group-hover:text-[#2563EB] group-hover:underline transition-colors">
                          {item.title}
                        </p>
                        <p className="text-xs text-[#64748B] line-clamp-1 mt-0.5">
                          {item.description}
                        </p>
                      </div>
                    </TableCell>

                    <TableCell>
                      <span className="text-xs font-semibold text-[#334155] bg-[#F1F5F9] px-2.5 py-1 rounded-lg">
                        {item.courseTitle}
                      </span>
                    </TableCell>

                    <TableCell className="text-center text-xs font-semibold text-[#0F172A]">
                      {item.durationOrSize}
                    </TableCell>

                    <TableCell className="text-center" onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        onClick={() => handleToggleActive(item.id)}
                        className={`inline-flex items-center gap-1 whitespace-nowrap rounded-md px-2 py-0.5 text-xs font-bold transition-all cursor-pointer ${
                          item.active
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : "bg-red-50 text-red-600 border border-red-200"
                        }`}
                      >
                        {item.active ? "เปิดใช้งาน" : "ปิดใช้งาน"}
                      </button>
                    </TableCell>

                    <TableCell className="text-center pr-5" onClick={(e) => e.stopPropagation()}>
                      <div className="inline-flex items-center gap-1.5">
                        <Tooltip content="เปิดดูเนื้อหาบนเว็บ">
                          <button
                            type="button"
                            onClick={() => {
                              if (item.type === "elearning" && onEnterElearningCourse && item.elearningCourseId) {
                                onEnterElearningCourse(item.elearningCourseId);
                              } else {
                                handleOpenPreview(item);
                              }
                            }}
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E2E8F0] bg-white text-[#2563EB] hover:bg-[#EFF6FF] transition-all cursor-pointer"
                          >
                            <Eye className="h-3.5 w-3.5" />
                          </button>
                        </Tooltip>
                        <Tooltip content="ดาวน์โหลดไฟล์ลงเครื่อง">
                          <button
                            type="button"
                            onClick={() => triggerRealDownload(item, onNotify)}
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E2E8F0] bg-white text-emerald-600 hover:bg-emerald-50 transition-all cursor-pointer"
                          >
                            <Download className="h-3.5 w-3.5" />
                          </button>
                        </Tooltip>
                        {!isEmployee && (
                          <>
                            <Tooltip content="แก้ไขบทเรียน คั่นเวลา & ข้อสอบ">
                              <button
                                type="button"
                                onClick={() => openEdit(item)}
                                className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E2E8F0] bg-white text-[#64748B] hover:text-[#2563EB] hover:bg-[#EFF6FF] transition-all cursor-pointer"
                              >
                                <Pencil className="h-3.5 w-3.5" />
                              </button>
                            </Tooltip>
                            <Tooltip content="ลบ">
                              <button
                                type="button"
                                onClick={() => setDeleteTarget(item)}
                                className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E2E8F0] bg-white text-[#64748B] hover:text-red-600 hover:bg-red-50 transition-all cursor-pointer"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </Tooltip>
                          </>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {/* Pagination */}
      {filtered.length > PAGE_SIZE && (
        <Pagination
          currentPage={page}
          totalItems={filtered.length}
          pageSize={PAGE_SIZE}
          onPageChange={setPage}
        />
      )}

      {/* ================= IN-APP DOCUMENT READER / SLIDE VIEWER MODAL ================= */}
      <Modal
        open={Boolean(previewItem)}
        onClose={() => setPreviewItem(null)}
        size="xl"
        title={previewItem?.title || "รายละเอียดสื่อการเรียนรู้"}
        description={`${previewItem?.courseTitle || ""} • ${TYPE_CONFIG[previewItem?.type || "video"].label}`}
        footer={
          <div className="flex w-full items-center justify-between">
            <span className="font-mono text-xs text-[#64748B]">
              รหัสสื่อ: {previewItem?.code}
            </span>
            <div className="flex items-center gap-2">
              <Button variant="outline" onClick={() => setPreviewItem(null)}>
                ปิดหน้าต่าง
              </Button>
              {previewItem?.type === "elearning" && onEnterElearningCourse && previewItem.elearningCourseId && (
                <Button
                  leftIcon={<MonitorPlay className="h-4 w-4" />}
                  onClick={() => {
                    const id = previewItem.elearningCourseId!;
                    setPreviewItem(null);
                    onEnterElearningCourse(id);
                  }}
                >
                  เข้าห้องเรียนออนไลน์
                </Button>
              )}
              {previewItem && (
                <Button
                  variant="primary"
                  leftIcon={<Download className="h-4 w-4" />}
                  onClick={() => triggerRealDownload(previewItem, onNotify)}
                >
                  ดาวน์โหลดไฟล์ลงเครื่อง
                </Button>
              )}
            </div>
          </div>
        }
      >
        {previewItem && (
          <div className="space-y-4 py-1">
            {/* E-Learning Classroom Highlight Banner */}
            {previewItem.type === "elearning" && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-blue-200 bg-blue-50/90 p-3.5 text-xs">
                <div className="flex items-center gap-2.5 text-blue-950">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#2563EB] text-white font-bold shrink-0">
                    <MonitorPlay className="h-4 w-4" />
                  </span>
                  <div>
                    <span className="font-bold block text-sm text-[#0F172A]">
                      คอร์สนี้มีระบบช่วงคั่นเพื่อถามคำถาม (Checkpoints) & ข้อสอบวัดผล
                    </span>
                    <span className="text-[#475569]">
                      เมื่อเข้าสู่ห้องเรียน วิดีโอจะหยุดอัตโนมัติที่จุดคั่นเพื่อเด้งคำถามตรวจสอบความเข้าใจ พร้อมช่องถาม-ตอบวิทยากร
                    </span>
                  </div>
                </div>
                {previewItem.elearningCourseId && onEnterElearningCourse && (
                  <Button
                    size="sm"
                    leftIcon={<MonitorPlay className="h-4 w-4" />}
                    onClick={() => {
                      const id = previewItem.elearningCourseId!;
                      setPreviewItem(null);
                      onEnterElearningCourse(id);
                    }}
                  >
                    เข้าห้องเรียนจริง (มีช่วงคั่นเพื่อถาม)
                  </Button>
                )}
              </div>
            )}

            {/* 1. VIDEO VIEWER (YouTube / MP4) */}
            {(previewItem.type === "video" || previewItem.type === "elearning") && previewItem.contentUrl && (
              <div className="space-y-3">
                <div className="rounded-2xl border border-[#CBD5E1] bg-black p-1 shadow-xs">
                  {(() => {
                    const parsed = parseVideoSource(previewItem.contentUrl);
                    if (parsed?.embedUrl) {
                      return (
                        <div className="aspect-video w-full overflow-hidden rounded-xl">
                          <iframe
                            src={parsed.embedUrl}
                            title={previewItem.title}
                            className="h-full w-full border-0"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen
                          />
                        </div>
                      );
                    }
                    if (parsed?.directUrl || previewItem.contentUrl.endsWith(".mp4")) {
                      return (
                        <div className="aspect-video w-full overflow-hidden rounded-xl bg-black">
                          <video controls src={parsed?.directUrl || previewItem.contentUrl} className="h-full w-full" />
                        </div>
                      );
                    }
                    return (
                      <div className="flex aspect-video w-full flex-col items-center justify-center bg-slate-900 text-white p-6 text-center">
                        <Video className="h-12 w-12 text-[#38BDF8] mb-3" />
                        <p className="font-bold text-sm">คลิกลิงก์ด้านล่างเพื่อเปิดดูสื่อวิดีโอ</p>
                        <a
                          href={previewItem.contentUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white hover:bg-blue-600 transition-colors"
                        >
                          <span>เปิดดูบนเบราว์เซอร์</span>
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      </div>
                    );
                  })()}
                </div>
              </div>
            )}

            {/* 2. IN-APP PDF DOCUMENT READER */}
            {previewItem.type === "document" && !MOCK_SLIDE_DECKS[previewItem.id] && !previewItem.id.includes("SCM") && (() => {
              const doc = MOCK_DOC_PAGES[previewItem.id] || MOCK_DOC_PAGES["U-DOC-01"];
              const currentPageData = doc.pages.find((p) => p.pageNumber === docPage) || doc.pages[0];

              return (
                <div className="space-y-3">
                  {/* Reader Control Bar */}
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#CBD5E1] bg-[#F1F5F9] px-4 py-2.5">
                    <div className="flex items-center gap-2">
                      <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-rose-600 text-white font-bold text-xs">
                        PDF
                      </span>
                      <span className="text-xs font-bold text-[#0F172A]">
                        โปรแกรมอ่านเอกสารบนเว็บ (In-Browser Document Reader)
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      {/* Zoom Controls */}
                      <div className="flex items-center gap-1 rounded-lg border border-[#CBD5E1] bg-white px-2 py-1 text-xs">
                        <button
                          type="button"
                          onClick={() => setDocZoom((z) => Math.max(75, z - 15))}
                          className="text-[#64748B] hover:text-[#0F172A] cursor-pointer"
                          title="ย่อขนาด"
                        >
                          <ZoomOut className="h-3.5 w-3.5" />
                        </button>
                        <span className="font-mono text-[11px] font-semibold text-[#0F172A] w-10 text-center">
                          {docZoom}%
                        </span>
                        <button
                          type="button"
                          onClick={() => setDocZoom((z) => Math.min(130, z + 15))}
                          className="text-[#64748B] hover:text-[#0F172A] cursor-pointer"
                          title="ขยายขนาด"
                        >
                          <ZoomIn className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      {/* Page Navigator */}
                      <div className="flex items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-2.5 py-1 text-xs">
                        <button
                          type="button"
                          disabled={docPage <= 1}
                          onClick={() => setDocPage((p) => Math.max(1, p - 1))}
                          className="text-[#64748B] hover:text-[#0F172A] disabled:opacity-30 cursor-pointer"
                          title="หน้าก่อนหน้า"
                        >
                          <ChevronLeft className="h-4 w-4" />
                        </button>
                        <span className="font-semibold text-[#0F172A]">
                          หน้า {docPage} / {doc.totalPages}
                        </span>
                        <button
                          type="button"
                          disabled={docPage >= doc.totalPages}
                          onClick={() => setDocPage((p) => Math.min(doc.totalPages, p + 1))}
                          className="text-[#64748B] hover:text-[#0F172A] disabled:opacity-30 cursor-pointer"
                          title="หน้าถัดไป"
                        >
                          <ChevronRight className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Rendered Document Page (Styled as real white paper sheet) */}
                  <div className="overflow-x-auto rounded-2xl border border-[#CBD5E1] bg-slate-200/80 p-4 sm:p-6 shadow-inner flex justify-center">
                    <div
                      className="w-full max-w-3xl rounded-xl bg-white p-6 sm:p-8 shadow-md border border-[#E2E8F0] space-y-5 transition-all"
                      style={{ transform: `scale(${docZoom / 100})`, transformOrigin: "top center" }}
                    >
                      {/* Page Header */}
                      <div className="border-b border-[#E2E8F0] pb-3 flex items-center justify-between text-xs text-[#64748B]">
                        <span className="font-semibold text-[#2563EB]">{previewItem.courseTitle}</span>
                        <span className="font-mono">หน้าที่ {currentPageData.pageNumber} จาก {doc.totalPages}</span>
                      </div>

                      {/* Chapter Title */}
                      <div>
                        <h3 className="text-lg font-bold text-[#0F172A]">
                          {currentPageData.chapterTitle}
                        </h3>
                        <p className="text-xs text-[#64748B] mt-0.5 font-medium">
                          {currentPageData.subtitle}
                        </p>
                      </div>

                      {/* Sections */}
                      <div className="space-y-4 pt-1">
                        {currentPageData.sections.map((sec, idx) => (
                          <div key={idx} className="space-y-2">
                            <h4 className="text-sm font-bold text-[#1E293B] flex items-center gap-1.5">
                              <span className="h-1.5 w-1.5 rounded-full bg-[#2563EB]" />
                              {sec.title}
                            </h4>
                            <p className="text-xs text-[#334155] leading-relaxed">
                              {sec.body}
                            </p>

                            {sec.bullets && (
                              <ul className="space-y-1.5 pl-4 text-xs text-[#334155]">
                                {sec.bullets.map((b, bIdx) => (
                                  <li key={bIdx} className="list-disc pl-1 leading-relaxed">
                                    {b}
                                  </li>
                                ))}
                              </ul>
                            )}

                            {sec.code && (
                              <div className="rounded-xl border border-[#CBD5E1] bg-[#0F172A] p-3.5 text-xs font-mono text-emerald-400 whitespace-pre-wrap leading-relaxed shadow-inner">
                                {sec.code}
                              </div>
                            )}

                            {sec.callout && (
                              <div
                                className={`rounded-xl border p-3 text-xs leading-relaxed ${
                                  sec.callout.tone === "warning"
                                    ? "bg-amber-50 border-amber-200 text-amber-900"
                                    : sec.callout.tone === "success"
                                    ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                                    : "bg-blue-50 border-blue-200 text-blue-900"
                                }`}
                              >
                                <span className="font-bold mr-1">📌</span>
                                {sec.callout.text}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>

                      {/* Page Footer */}
                      <div className="border-t border-[#F1F5F9] pt-4 flex items-center justify-between text-[11px] text-[#94A3B8]">
                        <span>ผู้จัดทำ: {previewItem.author}</span>
                        <span>เอกสารภายในองค์กร (Internal Training Material)</span>
                      </div>
                    </div>
                  </div>

                  {/* Bottom Navigation Buttons */}
                  <div className="flex items-center justify-between px-2">
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={docPage <= 1}
                      leftIcon={<ChevronLeft className="h-4 w-4" />}
                      onClick={() => setDocPage((p) => Math.max(1, p - 1))}
                    >
                      หน้าก่อนหน้า
                    </Button>
                    <span className="text-xs text-[#64748B] font-semibold">
                      หน้าที่ {docPage} จากทั้งหมด {doc.totalPages} หน้า
                    </span>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={docPage >= doc.totalPages}
                      rightIcon={<ChevronRight className="h-4 w-4" />}
                      onClick={() => setDocPage((p) => Math.min(doc.totalPages, p + 1))}
                    >
                      หน้าถัดไป
                    </Button>
                  </div>
                </div>
              );
            })()}

            {/* 3. IN-APP PRESENTATION SLIDES VIEWER */}
            {previewItem.type === "document" && !!MOCK_SLIDE_DECKS[previewItem.id] && (() => {
              const deck = MOCK_SLIDE_DECKS[previewItem.id] || MOCK_SLIDE_DECKS["U-SLD-01"];
              const currentSlide = deck.slides[slideIndex] || deck.slides[0];

              return (
                <div className="space-y-3">
                  {/* Presentation Controls Bar */}
                  <div className="flex items-center justify-between rounded-xl border border-[#CBD5E1] bg-[#F1F5F9] px-4 py-2.5">
                    <div className="flex items-center gap-2">
                      <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-600 text-white font-bold text-xs">
                        PPT
                      </span>
                      <span className="text-xs font-bold text-[#0F172A]">
                        โปรแกรมแสดงสไลด์บรรยาย (Slide Presentation Viewer)
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-[#0F172A] bg-white px-2.5 py-1 rounded-lg border border-[#CBD5E1]">
                        สไลด์ {slideIndex + 1} / {deck.totalSlides}
                      </span>
                    </div>
                  </div>

                  {/* 16:9 Presentation Slide Canvas */}
                  <div className="relative aspect-video w-full rounded-2xl bg-gradient-to-br from-[#0F172A] via-[#1E293B] to-[#0F172A] p-6 sm:p-10 text-white shadow-xl flex flex-col justify-between border border-slate-700">
                    <div>
                      <div className="flex items-center justify-between text-xs text-slate-400 border-b border-slate-700/80 pb-2.5">
                        <span className="font-semibold text-[#38BDF8]">{previewItem.courseTitle}</span>
                        <span className="font-mono">Slide {currentSlide.slideNumber} of {deck.totalSlides}</span>
                      </div>

                      <h3 className="mt-4 text-xl sm:text-2xl font-black text-white leading-tight">
                        {currentSlide.title}
                      </h3>
                      <p className="mt-1 text-xs sm:text-sm text-slate-300 font-medium">
                        {currentSlide.subtitle}
                      </p>

                      {/* Bullets */}
                      <ul className="mt-5 space-y-2.5 text-xs sm:text-sm text-slate-200">
                        {currentSlide.bullets.map((b, bIdx) => (
                          <li key={bIdx} className="flex items-start gap-2">
                            <span className="text-[#38BDF8] font-bold">▸</span>
                            <span>{b}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Highlight Box */}
                    {currentSlide.highlightBox && (
                      <div className="rounded-xl bg-blue-500/15 border border-blue-400/30 p-3 text-xs sm:text-sm text-sky-200 font-semibold flex items-center gap-2">
                        <span>💡</span>
                        <span>{currentSlide.highlightBox}</span>
                      </div>
                    )}
                  </div>

                  {/* Speaker Notes */}
                  <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 text-xs text-amber-950">
                    <span className="font-bold block mb-0.5">🎙️ คำบรรยายประกอบของวิทยากร (Speaker Notes):</span>
                    <p className="leading-relaxed">{currentSlide.speakerNotes}</p>
                  </div>

                  {/* Slide Navigation Buttons */}
                  <div className="flex items-center justify-between px-2 pt-1">
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={slideIndex <= 0}
                      leftIcon={<ChevronLeft className="h-4 w-4" />}
                      onClick={() => setSlideIndex((i) => Math.max(0, i - 1))}
                    >
                      สไลด์ก่อนหน้า
                    </Button>

                    <div className="flex items-center gap-1.5">
                      {deck.slides.map((_, dotIdx) => (
                        <button
                          key={dotIdx}
                          type="button"
                          onClick={() => setSlideIndex(dotIdx)}
                          className={`h-2.5 rounded-full transition-all cursor-pointer ${
                            slideIndex === dotIdx ? "w-6 bg-[#2563EB]" : "w-2.5 bg-[#CBD5E1]"
                          }`}
                          title={`ไปที่สไลด์ ${dotIdx + 1}`}
                        />
                      ))}
                    </div>

                    <Button
                      size="sm"
                      variant="outline"
                      disabled={slideIndex >= deck.totalSlides - 1}
                      rightIcon={<ChevronRight className="h-4 w-4" />}
                      onClick={() => setSlideIndex((i) => Math.min(deck.totalSlides - 1, i + 1))}
                    >
                      สไลด์ถัดไป
                    </Button>
                  </div>
                </div>
              );
            })()}

            {/* 4. IN-APP INTERACTIVE SIMULATION LAB */}
            {previewItem.type === "document" && previewItem.id.includes("SCM") && (
              <div className="space-y-3">
                <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5">
                  <div className="flex items-center gap-2">
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-600 text-white font-bold text-xs">
                      SCORM
                    </span>
                    <span className="text-xs font-bold text-emerald-950">
                      ชุดฝึกฝนแบบจำลองโต้ตอบเสมือนจริง (Interactive Web Simulation)
                    </span>
                  </div>
                  <Badge variant="success">ออนไลน์ 100%</Badge>
                </div>

                {previewItem.id === "U-SCM-01" ? (
                  /* Phishing Simulation Lab */
                  <div className="rounded-2xl border border-[#CBD5E1] bg-white p-5 space-y-4 shadow-sm">
                    <div className="flex items-center justify-between border-b border-[#F1F5F9] pb-3">
                      <div>
                        <h4 className="text-sm font-bold text-[#0F172A]">
                          แบบจำลอง: ตรวจสอบอีเมลต้องสงสัย (Phishing Inspection Lab)
                        </h4>
                        <p className="text-xs text-[#64748B]">
                          พิจารณาเนื้อหาและผู้ส่ง แล้วเลือกว่าจะดำเนินการอย่างไร
                        </p>
                      </div>
                      {scormReported && (
                        <span className="rounded-lg bg-emerald-100 text-emerald-800 font-bold text-xs px-2.5 py-1">
                          ✓ คะแนน 100/100 (ผ่าน)
                        </span>
                      )}
                    </div>

                    {/* Fake Email Window */}
                    <div className="rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] p-4 text-xs space-y-3 font-sans">
                      <div className="border-b border-[#E2E8F0] pb-2 space-y-1">
                        <div>
                          <strong className="text-[#0F172A]">จาก:</strong> IT Support Center &lt;
                          <span className="text-red-600 font-mono font-bold bg-red-50 px-1 rounded">
                            security-update@mail-internal-verify.com
                          </span>
                          &gt;
                        </div>
                        <div>
                          <strong className="text-[#0F172A]">ถึง:</strong> พนักงานทุกคน (All Staff)
                        </div>
                        <div>
                          <strong className="text-[#0F172A]">หัวข้อ:</strong>{" "}
                          <span className="font-bold text-[#0F172A]">
                            [ด่วนที่สุด] กรุณายืนยันรหัสผ่านบัญชีอีเมลบริษัทภายใน 24 ชม. เพื่อป้องกันบัญชีถูกระงับ
                          </span>
                        </div>
                      </div>

                      <div className="space-y-2 text-[#334155] leading-relaxed">
                        <p>เรียน ผู้ใช้งานระบบทุกท่าน,</p>
                        <p>
                          เนื่องจากระบบอีเมลของบริษัทกำลังได้รับการอัปเกรดความปลอดภัยประจำปี กรุณาคลิกลิงก์ด้านล่างเพื่อยืนยันรหัสผ่านเดิมและตั้งค่าระบบความปลอดภัยใหม่
                        </p>
                        <div className="p-2.5 rounded-lg bg-white border border-[#CBD5E1] font-mono text-blue-600 underline">
                          http://www.login-verify-company-secure.info/auth/login?token=92831
                        </div>
                        <p className="text-red-600 font-bold">
                          *หากไม่ดำเนินการภายใน 24 ชม. บัญชีของคุณจะไม่สามารถส่งอีเมลได้
                        </p>
                      </div>
                    </div>

                    {/* Action Decision */}
                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setScormInteractiveAnswer("wrong");
                            setScormReported(false);
                            onNotify("❌ ไม่ถูกต้อง! ลิงก์ดังกล่าวเป็นเว็บ Phishing หลอกเอาข้อมูล");
                          }}
                          className="px-3 py-1.5 rounded-xl border border-red-300 bg-red-50 text-red-700 text-xs font-bold hover:bg-red-100 cursor-pointer"
                        >
                          กดคลิกลิงก์เพื่อเปลี่ยนรหัสผ่าน
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setScormInteractiveAnswer("correct");
                            setScormReported(true);
                            onNotify("🎉 ถูกต้องยอดเยี่ยม! คุณตรวจพบอีเมล Phishing สำเร็จ (คะแนน 100/100)");
                          }}
                          className="px-4 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 shadow-xs cursor-pointer flex items-center gap-1.5"
                        >
                          <ShieldCheck className="h-4 w-4" />
                          <span>🚩 รายงานอีเมลฟิชชิ่งต่อ IT Security</span>
                        </button>
                      </div>

                      {scormInteractiveAnswer === "correct" && (
                        <div className="text-xs text-emerald-700 font-bold flex items-center gap-1">
                          <CheckCircle2 className="h-4 w-4" />
                          <span>วิเคราะห์ถูกต้อง: โดเมนส่งและ URL เป็นของปลอม</span>
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  /* Power BI Interactive Dashboard Simulator */
                  <div className="rounded-2xl border border-[#CBD5E1] bg-white p-5 space-y-4 shadow-sm">
                    <div className="flex items-center justify-between border-b border-[#F1F5F9] pb-3">
                      <div>
                        <h4 className="text-sm font-bold text-[#0F172A]">
                          แบบจำลอง: ทดสอบการทำงานของ Interactive Slicer & DAX Measure
                        </h4>
                        <p className="text-xs text-[#64748B]">
                          คลิกเลือกไตรมาสเพื่อดูการคำนวณสูตร DAX แบบ Dynamic ในเบราว์เซอร์
                        </p>
                      </div>
                    </div>

                    {/* Slicer Buttons */}
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-[#0F172A]">เลือกไตรมาส (Slicer):</span>
                      {(["Q1", "Q2", "Q3", "Q4"] as const).map((q) => (
                        <button
                          key={q}
                          type="button"
                          onClick={() => setSimQuarter(q)}
                          className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                            simQuarter === q
                              ? "bg-[#2563EB] text-white shadow-xs"
                              : "bg-[#F1F5F9] text-[#64748B] hover:bg-[#E2E8F0]"
                          }`}
                        >
                          {q}/2569
                        </button>
                      ))}
                    </div>

                    {/* Dynamic KPI Cards */}
                    <div className="grid grid-cols-3 gap-3">
                      <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-center">
                        <span className="text-[11px] text-[#64748B] block">ยอดขายจริง (Sales)</span>
                        <span className="text-base font-bold text-[#0F172A]">
                          {simQuarter === "Q1" ? "฿12.4M" : simQuarter === "Q2" ? "฿14.8M" : simQuarter === "Q3" ? "฿16.2M" : "฿19.5M"}
                        </span>
                      </div>
                      <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-center">
                        <span className="text-[11px] text-[#64748B] block">เติบโตเทียบปีก่อน (YoY%)</span>
                        <span className="text-base font-bold text-emerald-600">
                          {simQuarter === "Q1" ? "+8.5%" : simQuarter === "Q2" ? "+12.1%" : simQuarter === "Q3" ? "+15.4%" : "+21.2%"}
                        </span>
                      </div>
                      <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-center">
                        <span className="text-[11px] text-[#64748B] block">อัตราบรรลุเป้า (Target%)</span>
                        <span className="text-base font-bold text-[#2563EB]">
                          {simQuarter === "Q1" ? "98%" : simQuarter === "Q2" ? "104%" : simQuarter === "Q3" ? "108%" : "115%"}
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Description Card */}
            <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
              <h5 className="text-xs font-bold text-[#0F172A] mb-1">
                รายละเอียดและวัตถุประสงค์
              </h5>
              <p className="text-sm text-[#334155] leading-relaxed">
                {previewItem.description}
              </p>
            </div>
          </div>
        )}
      </Modal>

      {/* ================= ADD / EDIT MODAL ================= */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        size="xl"
        title={editingId ? "แก้ไขรายละเอียดสื่อการเรียนรู้ & ช่วงคั่นถาม" : "เพิ่มสื่อหรือบทเรียนใหม่เข้าสู่คลัง"}
        description="กรอกข้อมูล ระบุประเภทสื่อ ลิงก์วิดีโอ และตั้งค่าช่วงคั่นถามคำถามได้ทันทีในหน้าเดียว"
        footer={
          <>
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              ยกเลิก
            </Button>
            <Button disabled={!formTitle.trim()} onClick={handleSave}>
              {editingId ? "บันทึกการแก้ไขทั้งหมด" : "เพิ่มเข้าคลังสื่อ"}
            </Button>
          </>
        }
      >
        <div className="space-y-6 py-1 max-h-[75vh] overflow-y-auto pr-1">
          {/* SECTION 1: GENERAL INFO & VIDEO */}
          <div className="space-y-4 rounded-2xl border border-[#E2E8F0] bg-white p-4 sm:p-5 shadow-xs">
            <div className="flex items-center gap-2 border-b border-[#F1F5F9] pb-2.5">
              <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#2563EB] text-white text-xs font-bold">
                1
              </span>
              <div>
                <h4 className="text-xs font-bold text-[#0F172A] sm:text-sm">
                  ข้อมูลบทเรียนและสื่อวิดีโอ (General Info & Video Source)
                </h4>
                <p className="text-[11px] text-[#64748B]">
                  ระบุชื่อหลักสูตร หมวดหมู่ และลิงก์วิดีโอสำหรับใช้เล่นในระบบ
                </p>
              </div>
            </div>

            {/* Row 1: Type Selection (Only shown during creation; completely hidden during edit) */}
            {!editingId && (
              <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
                <label className="text-xs font-bold text-[#0F172A] block mb-2">
                  เลือกประเภทสื่อการเรียนรู้ (Content Type) *
                </label>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {(["elearning", "video", "document"] as const).map((t) => {
                    const cfg = TYPE_CONFIG[t];
                    const Icon = cfg.icon;
                    const isSelected = formType === t;

                    return (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setFormType(t)}
                        className={`flex flex-col items-center justify-center p-3 rounded-xl border text-center transition-all cursor-pointer ${
                          isSelected
                            ? `${cfg.bgClass} ${cfg.borderClass} ${cfg.colorClass} font-bold ring-2 ring-[#2563EB]/30 shadow-xs`
                            : "bg-white border-[#E2E8F0] text-[#64748B] hover:bg-[#F1F5F9]"
                        }`}
                      >
                        <Icon className="h-5 w-5 mb-1" />
                        <span className="text-xs font-medium">{cfg.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Row 2: Title */}
            <Input
              label="ชื่อบทเรียน / ชื่อสื่อการเรียนรู้"
              placeholder="เช่น วิดีโอบรรยาย: เทคนิคการสร้าง Prompt สำหรับงาน HR"
              value={formTitle}
              onChange={(e) => setFormTitle(e.target.value)}
              required
            />

            {/* Row 3: Course & Category */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Select
                label="หลักสูตรที่สังกัด"
                value={formCourseTitle}
                onChange={setFormCourseTitle}
                options={courseList.map((c) => ({ value: c, label: c }))}
              />
              <Select
                label="หมวดหมู่ความรู้"
                value={formCategory}
                onChange={setFormCategory}
                options={[
                  { value: "Digital & AI", label: "Digital & AI" },
                  { value: "Compliance & Legal", label: "Compliance & Legal" },
                  { value: "Leadership & Management", label: "Leadership & Management" },
                  { value: "Data Analytics", label: "Data Analytics" },
                  { value: "Communication & Soft Skills", label: "Communication & Soft Skills" },
                ]}
              />
            </div>

            {/* Row 4: Duration / Size & URL */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                label="ความยาว หรือ ขนาดไฟล์"
                placeholder={formType === "video" ? "เช่น 20 นาที" : "เช่น 4.5 MB"}
                value={formDurationOrSize}
                onChange={(e) => setFormDurationOrSize(e.target.value)}
                helperText="ระบุเป็นนาทีสำหรับวิดีโอ หรือ MB สำหรับเอกสาร"
              />
              <Input
                label="ลิงก์วิดีโอ หรือ URL เนื้อหา"
                placeholder="https://www.youtube.com/watch?v=..."
                value={formContentUrl}
                onChange={(e) => setFormContentUrl(e.target.value)}
                helperText="รองรับลิงก์ YouTube หรือไฟล์วิดีโอสตรีมมิ่ง MP4"
              />
            </div>

            {/* Row 5: Attachment Name & Mandatory */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                label="ชื่อไฟล์เอกสารประกอบ (ถ้ามี)"
                placeholder="เช่น Prompt_CheatSheet.pdf หรือ Slides.pptx"
                value={formAttachmentName}
                onChange={(e) => setFormAttachmentName(e.target.value)}
              />
              <div className="flex items-center gap-2 pt-6">
                <input
                  type="checkbox"
                  id="formMandatory"
                  checked={formMandatory}
                  onChange={(e) => setFormMandatory(e.target.checked)}
                  className="h-4 w-4 rounded-md border-gray-300 text-[#2563EB] focus:ring-[#2563EB]"
                />
                <label htmlFor="formMandatory" className="text-xs font-semibold text-[#0F172A] cursor-pointer">
                  กำหนดเป็นสื่อ/บทเรียนบังคับ (Mandatory Content)
                </label>
              </div>
            </div>

            {/* Row 6: Description */}
            <div>
              <label className="text-xs font-bold text-[#0F172A] block mb-1">
                คำอธิบายเนื้อหาและสาระสำคัญ
              </label>
              <textarea
                rows={2}
                className="w-full rounded-xl border border-[#CBD5E1] bg-white p-3 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-hidden"
                placeholder="สรุปประเด็นสำคัญของบทเรียนหรือเอกสารชุดนี้..."
                value={formDescription}
                onChange={(e) => setFormDescription(e.target.value)}
              />
            </div>
          </div>

          {/* SECTION 2: LIVE CONTENT PREVIEW (พรีวิวสื่อสด - วิดีโอ หรือ เอกสาร PDF ทันทีในหน้านี้) */}
          <div className="space-y-3 rounded-2xl border-2 border-emerald-200 bg-emerald-50/30 p-4 sm:p-5 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-emerald-200 pb-2.5">
              <div className="flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-emerald-600 text-white text-xs font-bold">
                  2
                </span>
                <div>
                  <h4 className="text-xs font-bold text-[#0F172A] sm:text-sm flex items-center gap-2">
                    <span>พรีวิวเนื้อหาสด (Live Content Preview)</span>
                    <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-800 border border-emerald-300">
                      {formType === "document" ? "📄 เอกสาร PDF" : "🎬 วิดีโอสตรีมมิ่ง"}
                    </span>
                  </h4>
                  <p className="text-[11px] text-[#475569]">
                    {formType === "document"
                      ? "ทดสอบเปิดและพลิกอ่านเนื้อหาเอกสารจริงได้ทันทีก่อนกดบันทึก"
                      : "เล่นวิดีโอสดในหน้านี้เพื่อเช็คจังหวะนาที:วินาที สำหรับนำไปตั้งเป็น 'ช่วงคั่นเพื่อถาม' ด้านล่างได้ทันที"}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowLivePreview(!showLivePreview)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-300 bg-white px-2.5 py-1 text-xs font-semibold text-emerald-700 hover:bg-emerald-50 transition-colors cursor-pointer"
              >
                {showLivePreview ? (
                  <>
                    <EyeOff className="h-3.5 w-3.5" />
                    <span>ซ่อนพรีวิว</span>
                  </>
                ) : (
                  <>
                    <Eye className="h-3.5 w-3.5" />
                    <span>แสดงพรีวิวสด</span>
                  </>
                )}
              </button>
            </div>

            {showLivePreview && (
              <div className="pt-1">
                {(formType === "video" || formType === "elearning") && (
                  <div className="space-y-3">
                    {(() => {
                      const parsed = formContentUrl ? parseVideoSource(formContentUrl) : null;
                      if (parsed?.embedUrl) {
                        return (
                          <div className="aspect-video w-full overflow-hidden rounded-xl border border-slate-700 bg-black shadow-md">
                            <iframe
                              src={parsed.embedUrl}
                              title="พรีวิวคลิปวิดีโอ"
                              className="h-full w-full border-0"
                              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                              allowFullScreen
                            />
                          </div>
                        );
                      }
                      if (parsed?.directUrl || (formContentUrl && formContentUrl.toLowerCase().endsWith(".mp4"))) {
                        return (
                          <div className="aspect-video w-full overflow-hidden rounded-xl border border-slate-700 bg-black shadow-md">
                            <video
                              controls
                              src={parsed?.directUrl || formContentUrl}
                              className="h-full w-full"
                            />
                          </div>
                        );
                      }
                      return (
                        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-emerald-300 bg-white p-6 text-center">
                          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600 mb-2.5">
                            <PlayCircle className="h-6 w-6" />
                          </div>
                          <h5 className="text-xs font-bold text-[#0F172A] sm:text-sm">
                            ยังไม่มีคลิปวิดีโอสำหรับแสดงผล
                          </h5>
                          <p className="mt-1 text-[11px] text-[#64748B] max-w-md">
                            กรอก URL วิดีโอ YouTube หรือไฟล์ MP4 ในช่องด้านบน หรือกดคลิกเลือกคลิปตัวอย่างด้านล่างเพื่อทดสอบระบบได้ทันที:
                          </p>
                          <div className="mt-3 flex flex-wrap justify-center gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                setFormContentUrl("https://www.youtube.com/watch?v=G2fqAlgmoPo")
                              }
                              className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-100 transition-colors cursor-pointer"
                            >
                              <Video className="h-3.5 w-3.5 text-blue-600" />
                              <span>ทดลองใช้วิดีโอ 1: Gen AI Essentials (YouTube)</span>
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setFormContentUrl("https://www.youtube.com/watch?v=inWWhr5tnEA")
                              }
                              className="inline-flex items-center gap-1.5 rounded-lg border border-purple-200 bg-purple-50 px-3 py-1.5 text-xs font-semibold text-purple-700 hover:bg-purple-100 transition-colors cursor-pointer"
                            >
                              <Video className="h-3.5 w-3.5 text-purple-600" />
                              <span>ทดลองใช้วิดีโอ 2: Prompt Engineering (YouTube)</span>
                            </button>
                          </div>
                        </div>
                      );
                    })()}

                    {formContentUrl && (
                      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white border border-emerald-200 p-2.5 text-xs">
                        <div className="flex items-center gap-2 text-emerald-800">
                          <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                          <span className="font-medium text-[11px] truncate max-w-md">
                            กำลังพรีวิว: {formContentUrl}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              setFormContentUrl("https://www.youtube.com/watch?v=G2fqAlgmoPo")
                            }
                            className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-700 hover:bg-slate-200 cursor-pointer"
                          >
                            ตัวอย่าง 1
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setFormContentUrl("https://www.youtube.com/watch?v=inWWhr5tnEA")
                            }
                            className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-700 hover:bg-slate-200 cursor-pointer"
                          >
                            ตัวอย่าง 2
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {formType === "document" && (
                  <div className="space-y-3">
                    {/* Document Header & Navigation */}
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-rose-200 bg-rose-50/70 px-3.5 py-2">
                      <div className="flex items-center gap-2">
                        <span className="flex h-6 w-6 items-center justify-center rounded-md bg-rose-600 text-white font-bold text-[10px]">
                          PDF
                        </span>
                        <div>
                          <span className="text-xs font-bold text-rose-950 block">
                            {formTitle || "เอกสารคู่มือการปฏิบัติงานมาตรฐาน (SOP Manual)"}
                          </span>
                          <span className="text-[10px] text-rose-700">
                            ไฟล์แนบ: {formAttachmentName || "SOP_Standard_Operational_Procedure.pdf"} ({formDurationOrSize || "3.8 MB"})
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={formPreviewDocPage <= 1}
                          onClick={() => setFormPreviewDocPage((p) => Math.max(1, p - 1))}
                          className="flex h-7 items-center gap-1 rounded-md border border-rose-300 bg-white px-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
                        >
                          <ChevronLeft className="h-3.5 w-3.5" />
                          <span>หน้าก่อนหน้า</span>
                        </button>
                        <span className="rounded-md bg-white border border-rose-200 px-2.5 py-1 text-xs font-bold text-rose-900">
                          หน้า {formPreviewDocPage} / 3
                        </span>
                        <button
                          type="button"
                          disabled={formPreviewDocPage >= 3}
                          onClick={() => setFormPreviewDocPage((p) => Math.min(3, p + 1))}
                          className="flex h-7 items-center gap-1 rounded-md border border-rose-300 bg-white px-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
                        >
                          <span>หน้าถัดไป</span>
                          <ChevronRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Document Page Canvas */}
                    <div className="rounded-2xl border-2 border-slate-300 bg-white p-5 sm:p-6 shadow-sm min-h-[220px]">
                      {formPreviewDocPage === 1 && (
                        <div className="space-y-3">
                          <div className="border-b border-slate-200 pb-2.5 flex items-center justify-between">
                            <span className="text-xs font-bold text-slate-800">
                              ส่วนที่ 1: วัตถุประสงค์และขั้นตอนการปฏิบัติงานหลัก (Objectives &amp; Workflows)
                            </span>
                            <span className="text-[10px] text-slate-400 font-mono">PAGE 01</span>
                          </div>
                          <p className="text-xs text-slate-600 leading-relaxed">
                            {formDescription ||
                              "เอกสารฉบับนี้กำหนดมาตรฐานและขั้นตอนการดำเนินงานเพื่อให้ผู้ปฏิบัติงานทุกคนสามารถนำไปปฏิบัติได้อย่างถูกต้อง สอดคล้องตามนโยบายองค์กรและมาตรฐานความปลอดภัยสากล"}
                          </p>
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
                            <div className="rounded-xl border border-blue-200 bg-blue-50/60 p-2.5 text-xs">
                              <span className="font-bold text-blue-900 block mb-0.5">ขั้นตอนที่ 1: เตรียมการ</span>
                              <span className="text-blue-700 text-[11px]">ตรวจสอบความพร้อมของระบบและเครื่องมือก่อนเริ่มงาน</span>
                            </div>
                            <div className="rounded-xl border border-indigo-200 bg-indigo-50/60 p-2.5 text-xs">
                              <span className="font-bold text-indigo-900 block mb-0.5">ขั้นตอนที่ 2: ปฏิบัติงาน</span>
                              <span className="text-indigo-700 text-[11px]">ดำเนินการตาม Checklists และบันทึกผลตามรอบเวลา</span>
                            </div>
                            <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-2.5 text-xs">
                              <span className="font-bold text-emerald-900 block mb-0.5">ขั้นตอนที่ 3: สรุปและส่งมอบ</span>
                              <span className="text-emerald-700 text-[11px]">ทบทวนความถูกต้องและลงนามส่งต่องานแก่หัวหน้างาน</span>
                            </div>
                          </div>
                        </div>
                      )}

                      {formPreviewDocPage === 2 && (
                        <div className="space-y-3">
                          <div className="border-b border-slate-200 pb-2.5 flex items-center justify-between">
                            <span className="text-xs font-bold text-slate-800">
                              ส่วนที่ 2: แนวทางปฏิบัติที่ดีและข้อพึงระวัง (Do&apos;s &amp; Don&apos;ts)
                            </span>
                            <span className="text-[10px] text-slate-400 font-mono">PAGE 02</span>
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-3">
                              <span className="font-bold text-emerald-900 text-xs flex items-center gap-1 mb-1.5">
                                <CheckCircle className="h-3.5 w-3.5 text-emerald-600" />
                                <span>สิ่งที่ควรปฏิบัติ (Do&apos;s)</span>
                              </span>
                              <ul className="list-disc list-inside space-y-1 text-[11px] text-emerald-800">
                                <li>บันทึกประวัติการทำงานทุกครั้งในระบบส่วนกลาง</li>
                                <li>สวมใส่อุปกรณ์ป้องกันและปฏิบัติตามมาตรฐานความปลอดภัย</li>
                                <li>แจ้งหัวหน้างานทันทีเมื่อพบสิ่งผิดปกติหรือค่าเบี่ยงเบน</li>
                              </ul>
                            </div>
                            <div className="rounded-xl border border-rose-200 bg-rose-50/50 p-3">
                              <span className="font-bold text-rose-900 text-xs flex items-center gap-1 mb-1.5">
                                <AlertTriangle className="h-3.5 w-3.5 text-rose-600" />
                                <span>ข้อห้ามเด็ดขาด (Don&apos;ts)</span>
                              </span>
                              <ul className="list-disc list-inside space-y-1 text-[11px] text-rose-800">
                                <li>ห้ามแก้ไขเอกสารหรือผลการทดสอบย้อนหลังโดยไม่ได้รับอนุมัติ</li>
                                <li>ห้ามเผยแพร่ข้อมูลความลับหรือรหัสผ่านแก่บุคคลภายนอก</li>
                                <li>ห้ามข้ามขั้นตอนการตรวจสอบคุณภาพที่ระบุใน SOP</li>
                              </ul>
                            </div>
                          </div>
                        </div>
                      )}

                      {formPreviewDocPage === 3 && (
                        <div className="space-y-3">
                          <div className="border-b border-slate-200 pb-2.5 flex items-center justify-between">
                            <span className="text-xs font-bold text-slate-800">
                              ส่วนที่ 3: เกณฑ์การตรวจรับและการประเมินผล (Quality Checklist &amp; Sign-off)
                            </span>
                            <span className="text-[10px] text-slate-400 font-mono">PAGE 03</span>
                          </div>
                          <div className="rounded-xl border border-slate-200 overflow-hidden text-xs">
                            <table className="w-full text-left">
                              <thead className="bg-slate-100 text-slate-700 text-[11px]">
                                <tr>
                                  <th className="p-2">รายการตรวจสอบ</th>
                                  <th className="p-2">เกณฑ์มาตรฐาน</th>
                                  <th className="p-2 text-center">สถานะ</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-100 text-[11px] text-slate-600">
                                <tr>
                                  <td className="p-2">1. ความถูกต้องครบถ้วนของข้อมูล</td>
                                  <td className="p-2">100% ตรงตาม Template มาตรฐาน</td>
                                  <td className="p-2 text-center text-emerald-600 font-bold">ผ่านเกณฑ์</td>
                                </tr>
                                <tr>
                                  <td className="p-2">2. การลงนามอนุมัติของผู้รับผิดชอบ</td>
                                  <td className="p-2">อนุมัติระดับ Lead หรือ Manager</td>
                                  <td className="p-2 text-center text-emerald-600 font-bold">ผ่านเกณฑ์</td>
                                </tr>
                                <tr>
                                  <td className="p-2">3. การจัดเก็บสำเนาในคลังความรู้</td>
                                  <td className="p-2">เข้าสู่ระบบ LMS กลางทันที</td>
                                  <td className="p-2 text-center text-emerald-600 font-bold">ผ่านเกณฑ์</td>
                                </tr>
                              </tbody>
                            </table>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* SECTION 3: INLINE CHECKPOINTS EDITOR (ตั้งค่าคั่นเวลาวิดีโอ) */}
          {formType === "elearning" && (
            <div className="space-y-4 rounded-2xl border-2 border-blue-200 bg-blue-50/40 p-4 sm:p-5 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-blue-200 pb-2.5">
                <div className="flex items-center gap-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#2563EB] text-white text-xs font-bold">
                    3
                  </span>
                  <div>
                    <h4 className="text-xs font-bold text-[#0F172A] sm:text-sm">
                      ตั้งค่าคั่นเวลาวิดีโอเพื่อถามคำถาม (Video Checkpoints - {formCheckpoints.length} จุด)
                    </h4>
                    <p className="text-[11px] text-[#475569]">
                      เมื่อวิดีโอเล่นถึงเวลาที่กำหนด จะหยุดอัตโนมัติและเด้งคำถามขึ้นมา (เหมือนระบบ QE Tracking)
                    </p>
                  </div>
                </div>
                <Button
                  size="sm"
                  type="button"
                  leftIcon={<Plus className="h-3.5 w-3.5" />}
                  onClick={() => {
                    const nextSec = (formCheckpoints.length + 1) * 15;
                    setFormCheckpoints((prev) => [
                      ...prev,
                      {
                        id: `cp-${Date.now()}`,
                        timeSec: nextSec,
                        question: `คำถามตรวจสอบความเข้าใจจุดที่ ${prev.length + 1}`,
                        choices: ["ตัวเลือกที่ 1 (ถูกต้อง)", "ตัวเลือกที่ 2", "ตัวเลือกที่ 3"],
                        answerIndex: 0,
                        explanation: "คำอธิบายประกอบคำตอบที่ถูกต้อง",
                      },
                    ]);
                  }}
                >
                  + เพิ่มช่วงคั่นถาม
                </Button>
              </div>

              {/* Checkpoint list */}
              {formCheckpoints.length === 0 ? (
                <div className="rounded-xl border border-dashed border-blue-300 bg-white p-6 text-center text-xs text-[#64748B]">
                  ยังไม่มีช่วงคั่นเพื่อถาม — กดปุ่ม <strong className="text-[#2563EB]">+ เพิ่มช่วงคั่นถาม</strong> เพื่อตั้งเวลาเด้งคำถามในวิดีโอ
                </div>
              ) : (
                <div className="space-y-3">
                  {formCheckpoints.map((cp, cpIdx) => {
                    const mins = Math.floor(cp.timeSec / 60);
                    const secs = cp.timeSec % 60;
                    return (
                      <div
                        key={cp.id}
                        className="rounded-xl border border-[#CBD5E1] bg-white p-3.5 space-y-3 shadow-xs"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F1F5F9] pb-2">
                          <div className="flex items-center gap-2">
                            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-amber-500 text-white font-bold text-[10px]">
                              {cpIdx + 1}
                            </span>
                            <span className="text-xs font-bold text-[#0F172A]">
                              ช่วงคั่นที่ {cpIdx + 1}
                            </span>
                          </div>

                          <div className="flex items-center gap-2">
                            {/* Time minute : second inputs */}
                            <div className="flex items-center gap-1 text-xs">
                              <span className="text-[#64748B]">หยุดที่เวลา:</span>
                              <input
                                type="number"
                                min={0}
                                max={59}
                                value={mins}
                                onChange={(e) => {
                                  const m = Math.max(0, parseInt(e.target.value) || 0);
                                  const nextList = [...formCheckpoints];
                                  nextList[cpIdx] = { ...cp, timeSec: m * 60 + secs };
                                  setFormCheckpoints(nextList);
                                }}
                                className="w-12 rounded-lg border border-[#CBD5E1] px-1.5 py-0.5 text-center font-mono text-xs font-bold"
                              />
                              <span className="font-bold">:</span>
                              <input
                                type="number"
                                min={0}
                                max={59}
                                value={secs}
                                onChange={(e) => {
                                  const s = Math.max(0, Math.min(59, parseInt(e.target.value) || 0));
                                  const nextList = [...formCheckpoints];
                                  nextList[cpIdx] = { ...cp, timeSec: mins * 60 + s };
                                  setFormCheckpoints(nextList);
                                }}
                                className="w-12 rounded-lg border border-[#CBD5E1] px-1.5 py-0.5 text-center font-mono text-xs font-bold"
                              />
                              <span className="text-[11px] text-[#64748B]">(นาที:วินาที)</span>
                            </div>

                            <button
                              type="button"
                              onClick={() => {
                                setFormCheckpoints((prev) => prev.filter((_, i) => i !== cpIdx));
                              }}
                              className="text-red-500 hover:text-red-700 p-1 text-xs font-bold cursor-pointer"
                              title="ลบช่วงคั่นนี้"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>

                        {/* Question input */}
                        <Input
                          label="โจทย์คำถามที่จะเด้งถามผู้เรียน *"
                          value={cp.question}
                          onChange={(e) => {
                            const nextList = [...formCheckpoints];
                            nextList[cpIdx] = { ...cp, question: e.target.value };
                            setFormCheckpoints(nextList);
                          }}
                          placeholder="เช่น องค์ประกอบสำคัญของสูตรนี้คือข้อใด?"
                        />

                        {/* Choices */}
                        <div className="space-y-1.5">
                          <label className="text-[11px] font-bold text-[#475569] block">
                            ตัวเลือกคำตอบ (คลิกวงกลมหน้าข้อที่เป็นคำตอบที่ถูกต้อง)
                          </label>
                          {cp.choices.map((ch, chIdx) => (
                            <div key={chIdx} className="flex items-center gap-2">
                              <input
                                type="radio"
                                name={`inline-ans-${cp.id}`}
                                checked={cp.answerIndex === chIdx}
                                onChange={() => {
                                  const nextList = [...formCheckpoints];
                                  nextList[cpIdx] = { ...cp, answerIndex: chIdx };
                                  setFormCheckpoints(nextList);
                                }}
                                className="h-4 w-4 accent-[#2563EB] cursor-pointer shrink-0"
                                title="เลือกเป็นคำตอบที่ถูก"
                              />
                              <input
                                type="text"
                                value={ch}
                                onChange={(e) => {
                                  const nextChoices = [...cp.choices];
                                  nextChoices[chIdx] = e.target.value;
                                  const nextList = [...formCheckpoints];
                                  nextList[cpIdx] = { ...cp, choices: nextChoices };
                                  setFormCheckpoints(nextList);
                                }}
                                className={`flex-1 rounded-lg border px-2.5 py-1 text-xs transition-colors ${
                                  cp.answerIndex === chIdx
                                    ? "border-emerald-400 bg-emerald-50/60 font-semibold text-emerald-950"
                                    : "border-[#CBD5E1] bg-white text-[#0F172A]"
                                }`}
                                placeholder={`ตัวเลือกที่ ${chIdx + 1}`}
                              />
                            </div>
                          ))}
                        </div>

                        {/* Explanation */}
                        <input
                          type="text"
                          value={cp.explanation || ""}
                          onChange={(e) => {
                            const nextList = [...formCheckpoints];
                            nextList[cpIdx] = { ...cp, explanation: e.target.value };
                            setFormCheckpoints(nextList);
                          }}
                          placeholder="คำอธิบายเฉลยเมื่อผู้เรียนตอบ (ไม่บังคับ)"
                          className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1 text-[11px] text-[#475569]"
                        />
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* SECTION 4: EXAM QUESTIONS (จัดการข้อสอบวัดผล) */}
          {formType === "elearning" && (
            <div className="space-y-4 rounded-2xl border-2 border-indigo-200 bg-indigo-50/40 p-4 sm:p-5 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-indigo-200 pb-2.5">
                <div className="flex items-center gap-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-indigo-600 text-white text-xs font-bold">
                    4
                  </span>
                  <div>
                    <h4 className="text-xs font-bold text-[#0F172A] sm:text-sm">
                      จัดการข้อสอบวัดผลของหลักสูตร (Course Exam - {formExamQuestions.length} ข้อ)
                    </h4>
                    <p className="text-[11px] text-[#475569]">
                      ข้อสอบสำหรับให้ผู้เรียนทำหลังเรียนจบเพื่อประเมินผลผ่านเกณฑ์และรับใบประกาศนียบัตร
                    </p>
                  </div>
                </div>
                <Button
                  size="sm"
                  type="button"
                  leftIcon={<Plus className="h-3.5 w-3.5" />}
                  onClick={() => {
                    setFormExamQuestions((prev) => [
                      ...prev,
                      {
                        question: `${prev.length + 1}. คำถามทดสอบวัดผลข้อใหม่`,
                        choices: ["ตัวเลือกที่ 1 (ถูกต้อง)", "ตัวเลือกที่ 2", "ตัวเลือกที่ 3"],
                        answerIndex: 0,
                        explanation: "คำอธิบายประกอบคำตอบที่ถูกต้อง",
                      },
                    ]);
                  }}
                >
                  + เพิ่มข้อสอบ
                </Button>
              </div>

              {/* Exam questions list */}
              {formExamQuestions.length === 0 ? (
                <div className="rounded-xl border border-dashed border-indigo-300 bg-white p-6 text-center text-xs text-[#64748B]">
                  ยังไม่มีข้อสอบ — กดปุ่ม <strong className="text-indigo-600">+ เพิ่มข้อสอบ</strong> เพื่อเพิ่มโจทย์ข้อสอบปลายภาค
                </div>
              ) : (
                <div className="space-y-3">
                  {formExamQuestions.map((q, qIdx) => (
                    <div
                      key={qIdx}
                      className="rounded-xl border border-[#CBD5E1] bg-white p-3.5 space-y-3 shadow-xs"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F1F5F9] pb-2">
                        <div className="flex items-center gap-2">
                          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-indigo-600 text-white font-bold text-[10px]">
                            {qIdx + 1}
                          </span>
                          <span className="text-xs font-bold text-[#0F172A]">
                            ข้อสอบข้อที่ {qIdx + 1}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setFormExamQuestions((prev) => prev.filter((_, i) => i !== qIdx));
                          }}
                          className="text-red-500 hover:text-red-700 p-1 text-xs font-bold cursor-pointer"
                          title="ลบข้อสอบนี้"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      {/* Question input */}
                      <Input
                        label="โจทย์คำถามข้อสอบ *"
                        value={q.question}
                        onChange={(e) => {
                          const nextList = [...formExamQuestions];
                          nextList[qIdx] = { ...q, question: e.target.value };
                          setFormExamQuestions(nextList);
                        }}
                        placeholder="พิมพ์โจทย์คำถามข้อสอบ..."
                      />

                      {/* Choices */}
                      <div className="space-y-1.5">
                        <label className="text-[11px] font-bold text-[#475569] block">
                          ตัวเลือกคำตอบ (คลิกวงกลมหน้าข้อที่เป็นคำตอบที่ถูกต้อง)
                        </label>
                        {q.choices.map((ch, chIdx) => (
                          <div key={chIdx} className="flex items-center gap-2">
                            <input
                              type="radio"
                              name={`exam-ans-${qIdx}`}
                              checked={q.answerIndex === chIdx}
                              onChange={() => {
                                const nextList = [...formExamQuestions];
                                nextList[qIdx] = { ...q, answerIndex: chIdx };
                                setFormExamQuestions(nextList);
                              }}
                              className="h-4 w-4 accent-indigo-600 cursor-pointer shrink-0"
                              title="เลือกเป็นคำตอบที่ถูก"
                            />
                            <input
                              type="text"
                              value={ch}
                              onChange={(e) => {
                                const nextChoices = [...q.choices];
                                nextChoices[chIdx] = e.target.value;
                                const nextList = [...formExamQuestions];
                                nextList[qIdx] = { ...q, choices: nextChoices };
                                setFormExamQuestions(nextList);
                              }}
                              className={`flex-1 rounded-lg border px-2.5 py-1 text-xs transition-colors ${
                                q.answerIndex === chIdx
                                  ? "border-emerald-400 bg-emerald-50/60 font-semibold text-emerald-950"
                                  : "border-[#CBD5E1] bg-white text-[#0F172A]"
                              }`}
                              placeholder={`ตัวเลือกที่ ${chIdx + 1}`}
                            />
                          </div>
                        ))}
                      </div>

                      {/* Explanation */}
                      <input
                        type="text"
                        value={q.explanation || ""}
                        onChange={(e) => {
                          const nextList = [...formExamQuestions];
                          nextList[qIdx] = { ...q, explanation: e.target.value };
                          setFormExamQuestions(nextList);
                        }}
                        placeholder="คำอธิบายเฉลยข้อสอบ (ไม่บังคับ)"
                        className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1 text-[11px] text-[#475569]"
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </Modal>

      {/* ================= DELETE CONFIRMATION ================= */}
      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="ยืนยันการลบสื่อการเรียนรู้"
        description={`คุณแน่ใจหรือไม่ว่าต้องการลบ "${deleteTarget?.title}" ออกจากคลังสื่อ?`}
        footer={
          <>
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>
              ยกเลิก
            </Button>
            <Button variant="danger" onClick={handleDelete}>
              ยืนยันการลบ
            </Button>
          </>
        }
      >
        <div className="rounded-xl bg-red-50 p-4 border border-red-200 text-xs text-red-700 space-y-1">
          <p className="font-bold">⚠️ การลบจะทำให้พนักงานไม่สามารถเข้าถึงสื่อนี้ได้อีก</p>
          <p>หากต้องการระงับชั่วคราว แนะนำให้เปลี่ยนสถานะเป็น &quot;ปิดใช้งาน&quot; แทน</p>
        </div>
      </Modal>

      {/* ================= E-LEARNING CURRICULUM & CHECKPOINTS EDITOR ================= */}
      {editingCurriculumCourse && (
        <ElearningEditorModal
          open={Boolean(editingCurriculumCourse)}
          courseName={editingCurriculumCourse.name}
          initialCurriculum={editingCurriculumCourse.curriculum}
          onClose={() => setEditingCurriculumCourse(null)}
          onSaved={(updated) => {
            setCourseCurriculums((prev) => ({
              ...prev,
              [editingCurriculumCourse.id]: updated,
            }));
            setEditingCurriculumCourse(null);
            onNotify?.(`บันทึกช่วงคั่นเพื่อถามคำถามและข้อสอบของ "${editingCurriculumCourse.name}" เรียบร้อยแล้ว`);
          }}
        />
      )}
    </div>
  );
}
