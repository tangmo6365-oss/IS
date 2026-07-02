import { Finding, Category, AuditMetadata } from './types';

export const DEFAULT_METADATA: AuditMetadata = {
  title: "สรุปผลการตรวจติดตามภายใน (Internal Audit)",
  subtitle: "ระบบคุณภาพห้องปฏิบัติการทางการแพทย์ ตามมาตรฐาน ISO 15189:2022 และ ISO 15190:2020 — โรงพยาบาลสมเด็จพระยุพราชเดชอุดม อ.เดชอุดม จ.อุบลราชธานี",
  leadAuditor: "นางขวัญใจ วังคะฮาต (Lead Auditor)",
  dueDate: "2026-06-24", // 30 days after audit date (25 May 2026)
  targetCompletionDays: 30
};

export const CATEGORIES: Category[] = [
  { id: "env", name: "สิ่งแวดล้อมและอุปกรณ์", icon: "🏠", color: "#0E5E5C", sub: "การควบคุมอุณหภูมิ พื้นที่ปฏิบัติงาน และความเป็นส่วนตัว" },
  { id: "label", name: "การชี้บ่ง ป้ายกำกับ และวันหมดอายุ", icon: "🏷️", color: "#1B6E6B", sub: "ตู้เย็น น้ำยา สารเคมี และวัสดุคงคลัง" },
  { id: "chemsafety", name: "ความปลอดภัยจากสารเคมี", icon: "🧪", color: "#8A4B17", sub: "สารกัดกร่อน ไอระเหย และอุปกรณ์ป้องกันส่วนบุคคล" },
  { id: "biosafety", name: "ความปลอดภัยทางชีวภาพ (Biosafety)", icon: "🧫", color: "#6E4A8A", sub: "ความเสี่ยงจากของมีคม สิ่งส่งตรวจ และการปนเปื้อน" },
  { id: "sopclarity", name: "ความชัดเจนของเอกสาร SOP", icon: "📄", color: "#3A6EA5", sub: "เกณฑ์ตัวเลขและถ้อยคำที่อาจตีความคลาดเคลื่อน" },
  { id: "tat", name: "ระยะเวลาดำเนินการและการส่งต่อ (TAT)", icon: "⏱️", color: "#2D7D6E", sub: "การกำหนดจุดเริ่มนับเวลาและระบบติดตามสถานะ" },
  { id: "unitacc", name: "ความถูกต้องของหน่วยวัดและค่าวิกฤต", icon: "📏", color: "#B3402B", sub: "หน่วยรายงานผลที่ไม่ตรงตามหลักวิชาการ" },
  { id: "refrange", name: "สถิติและค่าอ้างอิง (Reference Interval)", icon: "📊", color: "#7A4E9E", sub: "ขนาดกลุ่มตัวอย่างและวิธีคำนวณค่าอ้างอิง" },
  { id: "qcmaterial", name: "วัสดุควบคุมคุณภาพ (QC Material)", icon: "✅", color: "#1F7A5C", sub: "ความเหมาะสม การจัดเก็บ และอายุการใช้งานของวัสดุ QC" },
  { id: "interference", name: "สิ่งรบกวนการทดสอบ (Interferences)", icon: "⚠️", color: "#C98A1D", sub: "สารหรือภาวะที่ทำให้เกิดผลบวก/ลบปลอม" },
  { id: "methodperf", name: "คุณลักษณะวิธีทดสอบ / MU / ช่วงรายงานผล", icon: "🔬", color: "#B3402B", sub: "Performance characteristics, Measurement Uncertainty, Reportable interval" },
  { id: "reporting", name: "การรายงานผลและการแปลผลทางคลินิก", icon: "📋", color: "#0E5E5C", sub: "อัลกอริทึมการแปลผล การแจ้งเตือน และการสื่อสารผล" },
  { id: "personnel", name: "บุคลากร", icon: "👤", color: "#5B6B6E", sub: "ความเหนื่อยล้าและความพร้อมในการปฏิบัติงาน" }
];

export const INITIAL_FINDINGS: Finding[] = [
  {
    id: "f-1",
    cat: "env",
    std: "ISO 15189:2022",
    clause: "6.6.2",
    code: "C",
    loc: "ห้องคลังวัสดุวิทยาศาสตร์การแพทย์ 1",
    text: "ห้องคลังวัสดุที่ใช้เก็บคงคลังน้ำยา สารเคมี และวัสดุวิทยาศาสตร์ ไม่สามารถควบคุมอุณหภูมิให้เหมาะสมได้ เนื่องจากเครื่องปรับอากาศเสีย",
    status: "pending",
    dueDate: "2026-06-24"
  },
  {
    id: "f-2",
    cat: "env",
    std: "ISO 15190:2020",
    clause: "ความปลอดภัยจากสิ่งแวดล้อม",
    code: "NC",
    loc: "ห้องเจาะเลือด",
    text: "ด้านหลังห้องปฏิบัติการไม่มิดชิด เป็นกระจกใส เสี่ยงต่อความเป็นส่วนตัวของคนไข้และผู้ปฏิบัติงาน",
    status: "pending",
    dueDate: "2026-06-24"
  },
  {
    id: "f-3",
    cat: "label",
    std: "ISO 15189:2022",
    clause: "6.4.4",
    code: "O",
    loc: "ตู้เย็นเก็บน้ำยาคงคลัง",
    text: "พบการชี้บ่งชื่อตู้เย็นเก็บน้ำยาคงคลังของการตรวจอิมมูโนวิทยาและเคมีคลินิกสลับกัน",
    status: "pending",
    dueDate: "2026-06-24"
  },
  {
    id: "f-4",
    cat: "label",
    std: "ISO 15190:2020",
    clause: "7.5",
    code: "C",
    loc: "ห้องเจาะเลือด อาคาร 5",
    text: "ไม่พบการชี้บ่งวันที่เตรียม/เปิดใช้ และวันหมดอายุของน้ำยาฆ่าเชื้อ 70% Alcohol และพบแอมโมเนียหมดอายุตั้งแต่ 05/2023",
    status: "pending",
    dueDate: "2026-06-24"
  },
  {
    id: "f-5",
    cat: "label",
    std: "ISO 15190:2020",
    clause: "7.8",
    code: "O",
    loc: "ชุด Spill kit ห้องเจาะเลือด อาคาร 5",
    text: "ผงน้ำยาฆ่าเชื้อในชุด Spill kit หมดอายุ 20/04/2026",
    status: "pending",
    dueDate: "2026-06-24"
  },
  {
    id: "f-6",
    cat: "chemsafety",
    std: "ISO 15190:2020",
    clause: "8.2 / 8.4",
    code: "O",
    loc: "SOP-LAB-MIC-004 (KOH preparation)",
    text: "กำหนดให้ใช้ 10% KOH ซึ่งกัดกร่อนรุนแรง แต่หัวข้อความปลอดภัยระบุเพียง Universal Precaution กว้าง ๆ ไม่มีคำเตือนเรื่องสารกัดกร่อน ไม่บังคับสวมแว่นตานิรภัย และไม่ระบุวิธีจัดการเมื่อสารหกใส่",
    status: "pending",
    dueDate: "2026-06-24"
  },
  {
    id: "f-7",
    cat: "chemsafety",
    std: "ISO 15190:2020",
    clause: "7.3",
    code: "O",
    loc: "ห้องจุลชีววิทยา 1",
    text: "พบกลิ่นสีย้อมในห้องปฏิบัติการ ส่งผลให้เจ้าหน้าที่มีความเสี่ยงต่อระบบทางเดินหายใจ",
    status: "pending",
    dueDate: "2026-06-24"
  },
  {
    id: "f-8",
    cat: "biosafety",
    std: "ISO 15190:2020",
    clause: "Clause 17 / Clause 7",
    code: "NC",
    loc: "SOP-LAB-HEM-003 (Hematocrit)",
    text: "ใช้ Capillary tube ปั่นความเร็วสูง 12,000 rpm และระบุความเสี่ยงหลอดร้าว/แตก/บิ่นไว้แล้ว แต่หัวข้อความปลอดภัยยังไม่ครอบคลุมอันตรายทางกายภาพและชีวภาพจากหลอดแตกหรือทิ่มตำ",
    status: "pending",
    dueDate: "2026-06-24"
  },
  {
    id: "f-9",
    cat: "biosafety",
    std: "ISO 15189:2022",
    clause: "Laboratory Safety (15190 Clause 7.6, 18)",
    code: "O",
    loc: "SOP-LAB-MIS-004 (Stool Exam)",
    text: "แนวทางความปลอดภัยกว้าง ๆ ยังไม่ครอบคลุมขั้นตอนจัดการกรณีสิ่งส่งตรวจอุจจาระหกหรือปนเปื้อนในพื้นที่เตรียมตัวอย่าง",
    status: "pending",
    dueDate: "2026-06-24"
  },
  {
    id: "f-10",
    cat: "sopclarity",
    std: "ISO 15189:2022",
    clause: "7.4.1.6",
    code: "O",
    loc: "SOP-LAB-MIC-001 (Gram Stain)",
    text: "เกณฑ์ตัวเลขรายงานจำนวนแบคทีเรียและ PMN (เช่น 30, 75 cell/oil field) ไม่มีเครื่องหมาย “>” ทำให้ช่วงการแปลผลไม่ครอบคลุม อาจเกิดความคลาดเคลื่อนเมื่อพบค่าใกล้เคียงเกณฑ์",
    status: "pending",
    dueDate: "2026-06-24"
  },
  {
    id: "f-11",
    cat: "sopclarity",
    std: "ISO 15189:2022",
    clause: "7.3.3",
    code: "O",
    loc: "SOP-LAB-MIS-001 (รายงานจำนวนแบคทีเรีย)",
    text: "เกณฑ์ “Few = 30% ต่อ HP” และ “Moderate = 30–70% ต่อ HP” มีค่าขอบเขตซ้อนทับกันที่ 30% ทำให้ตีความไม่ตรงกันระหว่างผู้ปฏิบัติงาน",
    status: "pending",
    dueDate: "2026-06-24"
  },
  {
    id: "f-12",
    cat: "tat",
    std: "ISO 15189:2022",
    clause: "6.8.2 ก",
    code: "O",
    loc: "รายการตรวจ NIPT",
    text: "การกำหนดวันเริ่มต้นนับ TAT การส่งต่อไม่ชัดเจน ควรเริ่มนับจากวันที่หน่วยรับส่งต่อมารับตัวอย่าง และควรปรับระบบให้สืบค้นสถานะข้อมูลได้ง่ายขึ้น",
    status: "pending",
    dueDate: "2026-06-24"
  },
  {
    id: "f-13",
    cat: "unitacc",
    std: "ISO 15189:2022",
    clause: "7.4.1.6 / 7.4.1.7",
    code: "NC",
    loc: "SOP-LAB-HEM-001, SOP-LAB-HEM-002 (ค่าวิกฤต Hemoglobin)",
    text: "ระบุเกณฑ์ค่าวิกฤต “Hemoglobin เด็ก ≤ 6%” ซึ่งไม่ถูกต้อง หน่วยรายงาน Hb ที่ถูกต้องคือ g/dL ไม่ใช่ % อาจสับสนกับ Hct หรือ HbA1c",
    status: "pending",
    dueDate: "2026-06-24"
  },
  {
    id: "f-14",
    cat: "refrange",
    std: "ISO 15189:2022",
    clause: "7.3.5",
    code: "NC",
    loc: "SOP-LAB-HEM-013 (Normal Range PT, aPTT)",
    text: "ใช้กลุ่มตัวอย่าง 20–40 ราย ในการ “หาค่า Normal Range” ตามแนวทาง CLSI EP28-A3c แต่จำนวนตัวอย่างเหมาะสมเฉพาะการทวนสอบค่าอ้างอิงเดิม ไม่เพียงพอสำหรับการสร้างค่าอ้างอิงใหม่ (ต้องใช้อย่างน้อย 120 ราย) อาจทำให้เข้าใจคลาดเคลื่อน",
    status: "pending",
    dueDate: "2026-06-24"
  },
  {
    id: "f-15",
    cat: "qcmaterial",
    std: "ISO 15189:2022",
    clause: "7.3.7.2",
    code: "O",
    loc: "SOP-LAB-HEM-009 (Hb E, Hb H ด้วยวิธี DCIP)",
    text: "ใช้เลือด Hb Typing A2A เป็น Control Negative และ EE เป็น Control Positive แต่ไม่ระบุวิธีเตรียม การจัดเก็บ และอายุการใช้งานของเลือดควบคุม ซึ่งเสื่อมสภาพได้ตามเวลาหรือภาวะ Hemolysis",
    status: "pending",
    dueDate: "2026-06-24"
  },
  {
    id: "f-16",
    cat: "qcmaterial",
    std: "ISO 15189:2022",
    clause: "7.3.7.2",
    code: "NC",
    loc: "SOP-LAB-MIS-005 (Occult Blood)",
    text: "ใช้ Standard Cell O1/O2 จากงานธนาคารเลือดเป็น Positive Control ซึ่งไม่ได้ออกแบบมาเพื่อกำหนดระดับฮีโมโกลบินสำหรับชุดทดสอบ Occult Blood โดยเฉพาะ อาจไม่สะท้อนสมรรถนะจริงของชุดทดสอบ",
    status: "pending",
    dueDate: "2026-06-24"
  },
  {
    id: "f-17",
    cat: "interference",
    std: "ISO 15189:2022",
    clause: "7.3.3 p",
    code: "O",
    loc: "SOP-LAB-MIS-003 (Methamphetamine)",
    text: "ยังไม่ระบุรายละเอียดสารหรือยาที่อาจรบกวนการทดสอบและก่อผลบวกปลอม เช่น ยาแก้ไอ ยาลดน้ำมูก ที่อาจเกิด cross-reactivity",
    status: "pending",
    dueDate: "2026-06-24"
  },
  {
    id: "f-18",
    cat: "interference",
    std: "ISO 15189:2022",
    clause: "7.3.6 c",
    code: "NC",
    loc: "SOP งานธนาคารเลือด (BLB-008, BLB-009, BLB-010)",
    text: "หัวข้อสิ่งรบกวนและปฏิกิริยาข้ามเว้นว่างหรือระบุเพียง “-” ทั้งที่มีปัจจัยรบกวนการอ่านผล Agglutination เช่น Rouleaux Formation, Cold Agglutinins, Autoantibodies, Hemolysis",
    status: "pending",
    dueDate: "2026-06-24"
  },
  {
    id: "f-19",
    cat: "methodperf",
    std: "ISO 15189:2022",
    clause: "7.3.6 g / 7.3.3",
    code: "NC",
    loc: "SOP เคมีคลินิก เช่น Glucose, BUN, Total Protein, Cholesterol",
    text: "หัวข้อลักษณะทางประสิทธิภาพของวิธีทดสอบ (Performance Characteristics) เว้นว่างหรือระบุเพียง “-” ไม่มีหลักฐานยืนยันความเหมาะสมของวิธีตรวจกับวัตถุประสงค์ทางคลินิก",
    status: "pending",
    dueDate: "2026-06-24"
  },
  {
    id: "f-20",
    cat: "methodperf",
    std: "ISO 15189:2022",
    clause: "7.3.4 / 7.3.6 n",
    code: "NC",
    loc: "SOP เคมีคลินิก เช่น Glucose, BUN, AST, CRP",
    text: "ไม่มีข้อมูลความไม่แน่นอนของการวัด (Measurement Uncertainty) ทั้งค่าที่ประเมินได้และแนวทางอ้างอิงในเอกสารวิธีตรวจ",
    status: "pending",
    dueDate: "2026-06-24"
  },
  {
    id: "f-21",
    cat: "methodperf",
    std: "ISO 15189:2022",
    clause: "7.3.6 o, p",
    code: "NC",
    loc: "SOP เคมีคลินิก เช่น Total Protein, AST, ALT",
    text: "ไม่ระบุช่วงที่รายงานผลได้ (Reportable Interval) และแนวทางจัดการเมื่อผลเกินช่วงการวัด แม้อ้างอิงคู่มือเครื่อง Alinity c แต่ไม่ระบุหลักเกณฑ์การเจือจางไว้ใน SOP เอง",
    status: "pending",
    dueDate: "2026-06-24"
  },
  {
    id: "f-22",
    cat: "reporting",
    std: "ISO 15189:2022",
    clause: "7.3.6 c / 7.4.1.4",
    code: "NC",
    loc: "SOP-LAB-SER-002 (HIV Ag/Ab Combo)",
    text: "ขั้นตอนแปลผลและรายงานผลยังไม่สอดคล้องกับ Flow Chart แนวทางแห่งชาติปี 2568 ครบถ้วน โดยเฉพาะกรณี CMIA Reactive ร่วมกับ Rapid test 2 วิธี Non-reactive ที่ควรตรวจซ้ำก่อนสรุป Inconclusive",
    status: "pending",
    dueDate: "2026-06-24"
  },
  {
    id: "f-23",
    cat: "reporting",
    std: "ISO 15189:2022",
    clause: "7.3.6 v",
    code: "O",
    loc: "SOP กลุ่ม Hepatitis B Markers (Anti-HBc, HBeAg, Anti-HBs)",
    text: "การแปลผลทางคลินิกยังเน้นอธิบายแยกรายพารามิเตอร์ ยังไม่มีตารางหรือสรุปตัวอย่างการแปลผลร่วมของ Hepatitis B Panel ที่ชัดเจน",
    status: "pending",
    dueDate: "2026-06-24"
  },
  {
    id: "f-24",
    cat: "reporting",
    std: "ISO 15189:2022",
    clause: "การรายงานผล",
    code: "O",
    loc: "การตรวจหมู่โลหิต",
    text: "กรณีผลเป็น Rh negative ควรมีระบบแจ้งเตือน เพื่อให้จัดหาหมู่โลหิตที่ถูกต้องได้รวดเร็ว",
    status: "pending",
    dueDate: "2026-06-24"
  },
  {
    id: "f-25",
    cat: "personnel",
    std: "ISO 15190:2020",
    clause: "5.4.4",
    code: "C",
    loc: "บุคลากรห้องปฏิบัติการ",
    text: "ไม่พบหลักฐานการประเมินความเมื่อยล้า (fatigue) ของบุคลากรห้องปฏิบัติการ",
    status: "pending",
    dueDate: "2026-06-24"
  }
];
