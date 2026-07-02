import React, { useState, useEffect } from 'react';
import { Finding, Category, AuditMetadata } from './types';
import { CATEGORIES, INITIAL_FINDINGS, DEFAULT_METADATA } from './data';
import StatsDashboard from './components/StatsDashboard';
import FindingCard from './components/FindingCard';
import CAPADrawer from './components/CAPADrawer';
import ReportDesigner from './components/ReportDesigner';
import { 
  FileDown, 
  Plus, 
  RotateCcw, 
  Search, 
  Printer, 
  SlidersHorizontal,
  ChevronDown, 
  ChevronUp, 
  Bookmark, 
  Filter, 
  Info, 
  CheckCircle, 
  ListOrdered,
  Layers,
  Activity,
  Award,
  Calendar,
  User,
  AlertCircle,
  Upload,
  FolderOpen,
  FileCheck,
  Trash2,
  Paperclip,
  Eye,
  UploadCloud,
  Loader2
} from 'lucide-react';

const LOCAL_STORAGE_KEY = 'lab_ia_findings_2026';

export default function App() {
  // --- STATE ---
  const [findings, setFindings] = useState<Finding[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSeverity, setSelectedSeverity] = useState<'all' | 'NC' | 'O' | 'C'>('all');
  const [selectedStandard, setSelectedStandard] = useState<'all' | 'ISO 15189:2022' | 'ISO 15190:2020'>('all');
  const [selectedStatus, setSelectedStatus] = useState<'all' | 'pending' | 'progress' | 'resolved'>('all');
  const [activeTab, setActiveTab] = useState<'category' | 'clause' | 'flat'>('category');

  // Master PDF storage states
  const [allPdfs, setAllPdfs] = useState<any[]>([]);
  const [masterLoading, setMasterLoading] = useState(false);
  const [masterUploading, setMasterUploading] = useState(false);
  const [masterUploadError, setMasterUploadError] = useState<string | null>(null);
  const [showPdfRepository, setShowPdfRepository] = useState(true);
  const [showReportDesigner, setShowReportDesigner] = useState(false);
  
  // Accordion toggle states (Category IDs that are open)
  const [openCategories, setOpenCategories] = useState<Record<string, boolean>>({});
  // Accordion toggle states for standards
  const [openStandards, setOpenStandards] = useState<Record<string, boolean>>({
    'ISO 15189:2022': true,
    'ISO 15190:2020': true,
    'อื่นๆ': true
  });

  // Edit / CAPA drawer state
  const [selectedFinding, setSelectedFinding] = useState<Finding | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  // Add new finding form modal state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newFindingForm, setNewFindingForm] = useState({
    cat: CATEGORIES[0].id,
    std: 'ISO 15189:2022',
    clause: '',
    code: 'O' as 'NC' | 'O' | 'C',
    loc: '',
    text: '',
    responsible: '',
    dueDate: '2026-06-24',
  });

  // --- IMPORT CSV STATES ---
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);
  const [parsedFindings, setParsedFindings] = useState<Finding[]>([]);
  const [importMode, setImportMode] = useState<'append' | 'overwrite'>('overwrite');

  // RFC 4180-compliant robust CSV parser
  const parseCSV = (text: string): string[][] => {
    const result: string[][] = [];
    let row: string[] = [];
    let current = "";
    let inQuotes = false;
    
    for (let i = 0; i < text.length; i++) {
      const char = text[i];
      const nextChar = text[i + 1];
      
      if (char === '"') {
        if (inQuotes && nextChar === '"') {
          current += '"';
          i++; // skip next quote
        } else {
          inQuotes = !inQuotes;
        }
      } else if (char === ',' && !inQuotes) {
        row.push(current);
        current = "";
      } else if ((char === '\r' || char === '\n') && !inQuotes) {
        if (char === '\r' && nextChar === '\n') {
          i++;
        }
        row.push(current);
        result.push(row);
        row = [];
        current = "";
      } else {
        current += char;
      }
    }
    if (current || row.length > 0) {
      row.push(current);
      result.push(row);
    }
    return result.filter(r => r.length > 1 || (r.length === 1 && r[0].trim() !== ""));
  };

  // Rule-based classifier to map findings to category IDs
  const autoDetectCategory = (text: string, clause: string): string => {
    const t = (text + " " + clause).toLowerCase();
    if (t.includes("อุณหภูมิ") || t.includes("แอร์") || t.includes("กระจก") || t.includes("ทางเข้า") || t.includes("สถานที่") || t.includes("สิ่งแวดล้อม")) return "env";
    if (t.includes("ฉลาก") || t.includes("หมดอายุ") || t.includes("ป้าย") || t.includes("ระบุตัวตน") || t.includes("วันผลิต") || t.includes("ขวดน้ำยา") || t.includes("ฉลาก")) return "label";
    if (t.includes("สารเคมี") || t.includes("กรด") || t.includes("ด่าง") || t.includes("spill") || t.includes("หน้ากาก") || t.includes("แว่นตา") || t.includes("ล้างตา")) return "chemsafety";
    if (t.includes("ชีวภาพ") || t.includes("เข็ม") || t.includes("ติดเชื้อ") || t.includes("ขยะติดเชื้อ") || t.includes("ถุงมือ") || t.includes("เสมหะ") || t.includes("สิ่งส่งตรวจ")) return "biosafety";
    if (t.includes("sop") || t.includes("คู่มือ") || t.includes("ขั้นตอน") || t.includes("เอกสาร") || t.includes("ทบทวน")) return "sopclarity";
    if (t.includes("tat") || t.includes("ระยะเวลา") || t.includes("รายงานด่วน") || t.includes("ช้า") || t.includes("ส่งต่อ")) return "tat";
    if (t.includes("หน่วย") || t.includes("วิกฤต") || t.includes("แจ้งค่าวิกฤต") || t.includes("g/dl")) return "unitacc";
    if (t.includes("ค่าอ้างอิง") || t.includes("normal") || t.includes("clsi") || t.includes("reference") || t.includes("ช่วงค่า")) return "refrange";
    if (t.includes("qc") || t.includes("control") || t.includes("คอนโทรล") || t.includes("วัสดุควบคุม") || t.includes("สอบเทียบ")) return "qcmaterial";
    if (t.includes("รบกวน") || t.includes("ผลบวกปลอม") || t.includes("ผลลบปลอม") || t.includes("cross") || t.includes("ยาแก้ไอ")) return "interference";
    if (t.includes("ความไม่แน่นอน") || t.includes("ช่วงการรายงาน") || t.includes("mu") || t.includes("สอบเทียบ") || t.includes("linearity")) return "methodperf";
    if (t.includes("รายงานผล") || t.includes("แปลผล") || t.includes("คลินิก") || t.includes("แพทย์") || t.includes("แจ้งผล")) return "reporting";
    if (t.includes("บุคลากร") || t.includes("เจ้าหน้าที่") || t.includes("คน") || t.includes("อบรม") || t.includes("ประเมิน")) return "personnel";
    
    return "env"; // Default
  };

  const handleCSVImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.toLowerCase().endsWith('.csv')) {
      setImportError('กรุณาเลือกเฉพาะไฟล์ CSV (.csv) เท่านั้น');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        if (!text) {
          setImportError('ไม่พบข้อมูลในไฟล์ หรือไฟล์ว่างเปล่า');
          return;
        }

        const rows = parseCSV(text);
        if (rows.length < 2) {
          setImportError('ไฟล์ CSV ต้องมีหัวตาราง (Header) และข้อมูลอย่างน้อย 1 แถว');
          return;
        }

        const headers = rows[0].map(h => h.trim().toLowerCase());
        
        // Find indices for mapping
        const codeIdx = headers.findIndex(h => h.includes('ระดับ') || h.includes('code') || h.includes('severity'));
        const stdIdx = headers.findIndex(h => h.includes('มาตรฐาน') || h.includes('std') || h.includes('standard'));
        const clauseIdx = headers.findIndex(h => h.includes('ข้อกำหนด') || h.includes('clause'));
        const locIdx = headers.findIndex(h => h.includes('สถานที่') || h.includes('loc') || h.includes('location'));
        const textIdx = headers.findIndex(h => h.includes('รายละเอียด') || h.includes('บกพร่อง') || h.includes('text') || h.includes('finding'));
        const statusIdx = headers.findIndex(h => h.includes('สถานะ') || h.includes('status'));
        const respIdx = headers.findIndex(h => h.includes('ผู้รับผิดชอบ') || h.includes('responsible'));
        const dueIdx = headers.findIndex(h => h.includes('เดดไลน์') || h.includes('กำหนดส่ง') || h.includes('due'));
        const capaIdx = headers.findIndex(h => h.includes('แผน') || h.includes('capa') || h.includes('action'));
        const catIdx = headers.findIndex(h => h.includes('หมวดหมู่') || h.includes('cat'));

        if (textIdx === -1 || clauseIdx === -1) {
          setImportError('ไม่พบหลักฐานหัวตารางที่จำเป็น เช่น "ข้อกำหนด" และ "รายละเอียดข้อบกพร่อง" กรุณาตรวจสอบรูปแบบไฟล์');
          return;
        }

        const newFindings: Finding[] = [];
        for (let i = 1; i < rows.length; i++) {
          const row = rows[i];
          if (row.length < Math.max(textIdx, clauseIdx) + 1) continue; // skip incomplete rows

          const rawText = row[textIdx]?.trim() || '';
          if (!rawText) continue; // skip empty text rows

          const rawClause = row[clauseIdx]?.trim() || '';
          const rawStd = stdIdx !== -1 && row[stdIdx] ? row[stdIdx].trim() : 'ISO 15189:2022';
          
          let rawCode: 'NC' | 'O' | 'C' = 'O';
          if (codeIdx !== -1 && row[codeIdx]) {
            const val = row[codeIdx].trim().toUpperCase();
            if (val === 'NC' || val === 'O' || val === 'C') {
              rawCode = val;
            }
          }

          let rawStatus: 'pending' | 'progress' | 'resolved' = 'pending';
          if (statusIdx !== -1 && row[statusIdx]) {
            const val = row[statusIdx].trim();
            if (val.includes('เสร็จ') || val.includes('ปิด') || val.includes('resolved') || val.includes('success')) {
              rawStatus = 'resolved';
            } else if (val.includes('กำลัง') || val.includes('progress') || val.includes('doing')) {
              rawStatus = 'progress';
            }
          }

          const rawLoc = locIdx !== -1 && row[locIdx] ? row[locIdx].trim() : 'ไม่ได้ระบุสถานที่';
          const rawResp = respIdx !== -1 && row[respIdx] ? row[respIdx].trim() : '';
          const rawDue = dueIdx !== -1 && row[dueIdx] ? row[dueIdx].trim() : '2026-06-24';
          const rawCapa = capaIdx !== -1 && row[capaIdx] ? row[capaIdx].trim() : '';
          
          // Determine Category
          let matchedCat = catIdx !== -1 && row[catIdx] ? row[catIdx].trim() : '';
          if (!CATEGORIES.some(c => c.id === matchedCat)) {
            matchedCat = autoDetectCategory(rawText, rawClause);
          }

          newFindings.push({
            id: `f-imported-${Date.now()}-${i}`,
            cat: matchedCat,
            std: rawStd,
            clause: rawClause,
            code: rawCode,
            loc: rawLoc,
            text: rawText,
            status: rawStatus,
            responsible: rawResp,
            dueDate: rawDue,
            actionPlan: rawCapa,
          });
        }

        if (newFindings.length === 0) {
          setImportError('ไม่พบข้อมูลข้อบกพร่องที่สามารถจัดทำโครงสร้างได้ในไฟล์ CSV นี้');
        } else {
          setParsedFindings(newFindings);
          setImportError(null);
        }
      } catch (err: any) {
        setImportError(`เกิดข้อผิดพลาดขณะวิเคราะห์ไฟล์: ${err.message}`);
      }
    };

    reader.readAsText(file, 'UTF-8');
  };

  const handleConfirmImport = () => {
    if (parsedFindings.length === 0) return;

    let updatedList: Finding[] = [];
    if (importMode === 'overwrite') {
      updatedList = [...parsedFindings];
    } else {
      updatedList = [...findings, ...parsedFindings];
    }

    saveFindingsToStorage(updatedList);
    setIsImportModalOpen(false);
    setParsedFindings([]);
    alert(`นำเข้าข้อมูลเรียบร้อยแล้ว จำนวน ${parsedFindings.length} รายการ!`);
  };

  const handleDownloadTemplate = () => {
    let csvContent = "\ufeff"; // BOM for Thai Excel compatibility
    csvContent += "ระดับความรุนแรง,มาตรฐาน,ข้อกำหนด,สถานที่ตรวจพบ,รายละเอียดข้อบกพร่อง,สถานะการดำเนินการ,ผู้รับผิดชอบ,เดดไลน์,แผน CAPA\n";
    csvContent += 'NC,ISO 15189:2022,6.6.2,ห้องทดสอบเคมี,"เครื่องปรับอากาศเสียอุณหภูมิเกินเกณฑ์ที่กำหนด",รอดำเนินการ,ทนพ.กิตติพงษ์,2027-06-24,"แจ้งฝ่ายช่างเข้าซ่อมด่วนภายใน 3 วัน"\n';
    csvContent += 'O,ISO 15190:2020,7.3,ห้องสปินเหวี่ยง,"พบกลิ่นสีย้อมสารเคมีในตู้ปลอดเชื้อเนื่องจากแผ่นกรองเสื่อมสภาพ",กำลังดำเนินการ,ทนพ.สมศักดิ์,2027-06-24,"อยู่ระหว่างขออนุมัติจัดซื้อแผ่นกรองคาร์บอนใหม่"\n';

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", "ตัวอย่าง_เทมเพลต_นำเข้าข้อมูล_CAPA_ปีหน้า.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // --- INITIALIZATION & PERSISTENCE ---
  useEffect(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (saved) {
      try {
        setFindings(JSON.parse(saved));
      } catch (e) {
        console.error('Failed to parse saved findings', e);
        setFindings(INITIAL_FINDINGS);
      }
    } else {
      setFindings(INITIAL_FINDINGS);
    }

    // Default all categories to open
    const initialOpen: Record<string, boolean> = {};
    CATEGORIES.forEach(cat => {
      initialOpen[cat.id] = true;
    });
    setOpenCategories(initialOpen);
  }, []);

  // Sync master PDF list from backend
  const fetchAllPdfs = async () => {
    try {
      setMasterLoading(true);
      const res = await fetch('/api/pdfs');
      if (res.ok) {
        const data = await res.json();
        setAllPdfs(data);
      }
    } catch (err) {
      console.error('Error fetching master PDFs:', err);
    } finally {
      setMasterLoading(false);
    }
  };

  useEffect(() => {
    fetchAllPdfs();
  }, [findings]);

  const saveFindingsToStorage = (updatedFindings: Finding[]) => {
    setFindings(updatedFindings);
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updatedFindings));
  };

  const handleMasterPdfUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      setMasterUploadError('กรุณาเลือกเฉพาะไฟล์ PDF เท่านั้น');
      return;
    }

    setMasterUploading(true);
    setMasterUploadError(null);

    const formData = new FormData();
    formData.append('pdfFile', file);

    try {
      const res = await fetch('/api/upload-pdf', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'เกิดข้อผิดพลาดในการอัปโหลดไฟล์');
      }

      await fetchAllPdfs();
    } catch (err: any) {
      console.error(err);
      setMasterUploadError(err.message || 'ไม่สามารถอัปโหลดไฟล์ได้สำเร็จ');
    } finally {
      setMasterUploading(false);
      e.target.value = '';
    }
  };

  const handleMasterDelete = async (filename: string) => {
    if (!window.confirm('คุณต้องการลบไฟล์ PDF นี้ออกจากคลังเก็บข้อมูลเครื่องเซิร์ฟเวอร์อย่างถาวรใช่หรือไม่?')) return;
    try {
      const res = await fetch(`/api/pdfs/${filename}`, { method: 'DELETE' });
      if (res.ok) {
        // Also remove from any findings' pdfEvidence list to keep integrity!
        const updatedFindings = findings.map(f => {
          if (f.pdfEvidence) {
            return {
              ...f,
              pdfEvidence: f.pdfEvidence.filter(pdf => pdf.filename !== filename)
            };
          }
          return f;
        });
        saveFindingsToStorage(updatedFindings);
        await fetchAllPdfs();
      } else {
        alert('ลบไฟล์ไม่สำเร็จ');
      }
    } catch (err) {
      console.error('Error deleting PDF:', err);
    }
  };

  // --- HANDLERS ---
  const handleEditCAPA = (finding: Finding) => {
    setSelectedFinding(finding);
    setIsDrawerOpen(true);
  };

  const handleSaveFinding = (updatedFinding: Finding) => {
    const updated = findings.map(f => f.id === updatedFinding.id ? updatedFinding : f);
    saveFindingsToStorage(updated);
  };

  const handleToggleStatusInline = (findingId: string) => {
    const updated = findings.map(f => {
      if (f.id === findingId) {
        let nextStatus: 'pending' | 'progress' | 'resolved' = 'pending';
        if (f.status === 'pending') nextStatus = 'progress';
        else if (f.status === 'progress') nextStatus = 'resolved';
        else nextStatus = 'pending';
        return { ...f, status: nextStatus };
      }
      return f;
    });
    saveFindingsToStorage(updated);
  };

  const handleResetToDefault = () => {
    if (window.confirm('คุณต้องการรีเซ็ตข้อมูลทั้งหมดกลับเป็นค่าเริ่มต้นจากการตรวจติดตามภายใน (25 ข้อบกพร่องหลัก) ใช่หรือไม่? ข้อมูลการแก้ไข CAPA ที่บันทึกไว้จะสูญหาย')) {
      saveFindingsToStorage(INITIAL_FINDINGS);
      setSelectedCategory(null);
      setSearchQuery('');
      setSelectedSeverity('all');
      setSelectedStandard('all');
      setSelectedStatus('all');
    }
  };

  const handleCreateNewFinding = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFindingForm.clause.trim() || !newFindingForm.text.trim() || !newFindingForm.loc.trim()) {
      alert('กรุณากรอกข้อมูล ข้อกำหนด, รายละเอียดข้อบกพร่อง, และสถานที่/หน่วยงานตรวจพบ ให้ครบถ้วน');
      return;
    }

    const newId = `f-custom-${Date.now()}`;
    const newFinding: Finding = {
      id: newId,
      cat: newFindingForm.cat,
      std: newFindingForm.std,
      clause: newFindingForm.clause.trim(),
      code: newFindingForm.code,
      loc: newFindingForm.loc.trim(),
      text: newFindingForm.text.trim(),
      status: 'pending',
      responsible: newFindingForm.responsible.trim() || undefined,
      dueDate: newFindingForm.dueDate || undefined,
    };

    const updated = [newFinding, ...findings];
    saveFindingsToStorage(updated);
    
    // Reset and close
    setNewFindingForm({
      cat: CATEGORIES[0].id,
      std: 'ISO 15189:2022',
      clause: '',
      code: 'O',
      loc: '',
      text: '',
      responsible: '',
      dueDate: '2026-06-24',
    });
    setIsAddModalOpen(false);
  };

  const toggleCategoryAccordion = (catId: string) => {
    setOpenCategories(prev => ({
      ...prev,
      [catId]: !prev[catId]
    }));
  };

  const toggleStandardAccordion = (std: string) => {
    setOpenStandards(prev => ({
      ...prev,
      [std]: !prev[std]
    }));
  };

  const handleExpandAllCategories = () => {
    const updated: Record<string, boolean> = {};
    CATEGORIES.forEach(cat => {
      updated[cat.id] = true;
    });
    setOpenCategories(updated);
  };

  const handleCollapseAllCategories = () => {
    const updated: Record<string, boolean> = {};
    CATEGORIES.forEach(cat => {
      updated[cat.id] = false;
    });
    setOpenCategories(updated);
  };

  // --- FILTERING LOGIC ---
  const filteredFindings = findings.filter(finding => {
    // 1. Category search
    if (selectedCategory && finding.cat !== selectedCategory) return false;

    // 2. Severity (NC/O/C)
    if (selectedSeverity !== 'all' && finding.code !== selectedSeverity) return false;

    // 3. Standard
    if (selectedStandard !== 'all' && finding.std !== selectedStandard) return false;

    // 4. Status
    if (selectedStatus !== 'all' && finding.status !== selectedStatus) return false;

    // 5. Query text search
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const textMatch = finding.text.toLowerCase().includes(q);
      const locMatch = finding.loc.toLowerCase().includes(q);
      const clauseMatch = finding.clause.toLowerCase().includes(q);
      const responsibleMatch = finding.responsible?.toLowerCase().includes(q) || false;
      const stdMatch = finding.std.toLowerCase().includes(q);
      
      if (!textMatch && !locMatch && !clauseMatch && !responsibleMatch && !stdMatch) return false;
    }

    return true;
  });

  // Calculate stats based on filtered findings for small UI highlights
  const totalShown = filteredFindings.length;
  const ncN = filteredFindings.filter(f => f.code === 'NC').length;
  const oN = filteredFindings.filter(f => f.code === 'O').length;
  const cN = filteredFindings.filter(f => f.code === 'C').length;

  // Print view trigger
  const handlePrint = () => {
    window.print();
  };

  // Export report to CSV
  const handleExportCSV = () => {
    try {
      let csvContent = "\ufeff"; // BOM for Thai Excel compatibility
      csvContent += "ID,ระดับความรุนแรง,มาตรฐาน,ข้อกำหนด,สถานที่ตรวจพบ,รายละเอียดข้อบกพร่อง,สถานะการดำเนินการ,ผู้รับผิดชอบ,เดดไลน์,แผน CAPA\n";
      
      findings.forEach(f => {
        const row = [
          f.id,
          f.code,
          f.std,
          `"${f.clause.replace(/"/g, '""')}"`,
          `"${f.loc.replace(/"/g, '""')}"`,
          `"${f.text.replace(/"/g, '""')}"`,
          f.status === 'resolved' ? 'เสร็จสิ้น' : f.status === 'progress' ? 'กำลังดำเนินการ' : 'รอดำเนินการ',
          `"${(f.responsible || '').replace(/"/g, '""')}"`,
          f.dueDate || '',
          `"${(f.actionPlan || '').replace(/"/g, '""')}"`
        ];
        csvContent += row.join(",") + "\n";
      });

      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.setAttribute("href", url);
      link.setAttribute("download", `รายงาน_CAPA_รพร_เดชอุดม_${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (e) {
      alert('เกิดข้อผิดพลาดในการส่งออกไฟล์ CSV');
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F7F5] text-[#1A2E2C] font-sans antialiased flex flex-col justify-between">
      
      {/* HEADER SECTION - Hidden on Print */}
      <header className="bg-gradient-to-r from-[#093F3D] to-[#0E5E5C] text-white py-8 px-6 relative overflow-hidden print:hidden border-b-4 border-amber-500">
        <div className="absolute right-0 top-0 w-96 h-96 bg-radial from-white/10 to-transparent rounded-full -mr-16 -mt-16 pointer-events-none" />
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Award className="w-5 h-5 text-amber-400" />
              <span className="text-[11px] font-bold tracking-widest text-teal-200 uppercase">
                Internal Audit Action Dashboard (IA) 2026
              </span>
            </div>
            <h1 className="text-2xl md:text-3xl font-black font-serif tracking-tight leading-tight">
              ระบบติดตามผลตรวจประเมินภายใน รพร.เดชอุดม
            </h1>
            <p className="text-xs md:text-sm text-teal-100/90 mt-2 max-w-3xl leading-relaxed">
              เครื่องมือวิเคราะห์ ดำเนินการ และปิดประเด็นแผนแก้ไข CAPA คุณภาพห้องปฏิบัติการทางการแพทย์ 
              สอดคล้องตามมาตรฐานหลัก <strong className="text-white">ISO 15189:2022</strong> และ <strong className="text-white">ISO 15190:2020</strong>
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              onClick={() => setIsAddModalOpen(true)}
              className="px-4 py-2 bg-amber-500 hover:bg-amber-600 active:bg-amber-700 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 shadow-md transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>เพิ่มบันทึกตรวจพบใหม่</span>
            </button>
            <button
              onClick={handleExportCSV}
              className="px-4 py-2 bg-white/10 hover:bg-white/15 border border-white/20 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <FileDown className="w-4 h-4 text-emerald-400" />
              <span>ส่งออก CSV</span>
            </button>
            <button
              onClick={() => {
                setImportError(null);
                setParsedFindings([]);
                setIsImportModalOpen(true);
              }}
              className="px-4 py-2 bg-teal-600 hover:bg-teal-700 border border-teal-500 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 shadow-md transition-all cursor-pointer"
            >
              <Upload className="w-4 h-4 text-teal-200" />
              <span>นำเข้า CSV (รอบใหม่ / ปีหน้า)</span>
            </button>
            <button
              onClick={() => {
                setShowReportDesigner(prev => !prev);
                setTimeout(() => {
                  document.getElementById('report-designer-section')?.scrollIntoView({ behavior: 'smooth' });
                }, 150);
              }}
              className={`px-4 py-2 font-bold text-xs rounded-xl flex items-center gap-1.5 shadow-md transition-all cursor-pointer ${
                showReportDesigner 
                  ? 'bg-amber-500 text-white hover:bg-amber-600' 
                  : 'bg-white text-[#0E5E5C] hover:bg-teal-50'
              }`}
            >
              <Printer className="w-4 h-4" />
              <span>พิมพ์และปรับแต่งรายงาน {showReportDesigner ? '(ซ่อนเครื่องมือ)' : ''}</span>
            </button>
          </div>
        </div>

        {/* Auditor Metadata Cards - print friendly headers */}
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-4 mt-6 pt-6 border-t border-teal-800 text-xs">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-teal-800 rounded-lg">
              <User className="w-4 h-4 text-teal-200" />
            </div>
            <div>
              <p className="text-teal-300 font-medium uppercase tracking-wider text-[10px]">ผู้ตรวจประเมินหลัก</p>
              <p className="font-bold text-teal-50 text-sm mt-0.5">{DEFAULT_METADATA.leadAuditor}</p>
            </div>
          </div>
          
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-teal-800 rounded-lg">
              <Calendar className="w-4 h-4 text-teal-200" />
            </div>
            <div>
              <p className="text-teal-300 font-medium uppercase tracking-wider text-[10px]">วันกำหนดแก้ไขเสร็จสิ้น</p>
              <p className="font-bold text-teal-50 text-sm mt-0.5">ภายใน 30 วัน (24 มิ.ย. 2569)</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-teal-800 rounded-lg">
              <Activity className="w-4 h-4 text-teal-200" />
            </div>
            <div>
              <p className="text-teal-300 font-medium uppercase tracking-wider text-[10px]">ฐานข้อมูลประเมินในระบบ</p>
              <p className="font-bold text-teal-50 text-sm mt-0.5">รวมทั้งหมด {findings.length} ข้อบกพร่องคุณภาพ</p>
            </div>
          </div>
        </div>
      </header>

      {/* MAIN CONTAINER */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 space-y-6">
        
        {/* STATS ANALYTICS VIEW - Hidden on Print */}
        <div className="print:hidden">
          <StatsDashboard 
            findings={findings}
            categories={CATEGORIES}
            onSelectCategory={setSelectedCategory}
            selectedCategory={selectedCategory}
          />
        </div>

        {/* MASTER PDF STORAGE AREA */}
        <div className="bg-white rounded-2xl border border-[#DCE6E5] shadow-xs overflow-hidden print:hidden">
          <div 
            onClick={() => setShowPdfRepository(!showPdfRepository)}
            className="p-4 bg-gradient-to-r from-[#093F3D] to-[#0E5E5C] text-white flex items-center justify-between cursor-pointer hover:opacity-95 select-none transition-all"
          >
            <div className="flex items-center gap-2.5">
              <FolderOpen className="w-5 h-5 text-amber-400" />
              <div>
                <h2 className="text-sm font-bold tracking-wide">คลังจัดเก็บและตรวจสอบเอกสาร PDF (PDF Evidence & SOP Library)</h2>
                <p className="text-[11px] text-teal-100/80 mt-0.5">พื้นที่ส่วนกลางบนเซิร์ฟเวอร์สำหรับจัดเก็บเอกสาร SOP, ใบรับรอง และหลักฐานแนบการแก้ไขคุณภาพ</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-[11px] font-bold bg-[#093F3D] text-teal-200 px-2 py-0.5 rounded-full font-mono border border-teal-800">
                {allPdfs.length} ไฟล์ในระบบ
              </span>
              {showPdfRepository ? <ChevronUp className="w-4 h-4 text-teal-200" /> : <ChevronDown className="w-4 h-4 text-teal-200" />}
            </div>
          </div>

          {showPdfRepository && (
            <div className="p-5 bg-slate-50/50 border-t border-[#DCE6E5] grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fadeIn">
              
              {/* Left column: PDF upload form */}
              <div className="bg-white p-4 rounded-xl border border-[#DCE6E5] space-y-3.5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-1.5 mb-2">
                    <Upload className="w-4 h-4 text-[#0E5E5C]" />
                    <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">นำเข้าไฟล์เอกสารใหม่</h3>
                  </div>
                  <p className="text-[11.5px] text-slate-500 leading-relaxed font-sans">
                    คุณสามารถอัปโหลดไฟล์ PDF คุณภาพ (SOP, เอกสารคู่มือ, หรือหลักฐานประกอบ) ขึ้นเซิร์ฟเวอร์โดยตรงเพื่อเก็บบันทึก และเลือกไปอ้างอิงแนบใน CAR แต่ละรายข้อภายหลังได้
                  </p>
                </div>

                <div className="space-y-2">
                  <label className="border-2 border-dashed border-[#DCE6E5] hover:border-[#0E5E5C]/60 rounded-xl p-6 text-center cursor-pointer transition-all bg-slate-50/30 hover:bg-[#EEF5F4]/10 flex flex-col items-center justify-center group relative">
                    <input
                      type="file"
                      accept=".pdf"
                      onChange={handleMasterPdfUpload}
                      disabled={masterUploading}
                      className="absolute inset-0 opacity-0 cursor-pointer disabled:cursor-not-allowed"
                    />
                    {masterUploading ? (
                      <div className="flex flex-col items-center gap-2">
                        <Loader2 className="w-7 h-7 text-[#0E5E5C] animate-spin" />
                        <p className="text-xs font-bold text-[#0E5E5C]">กำลังอัปโหลดไฟล์ PDF...</p>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center gap-2">
                        <UploadCloud className="w-7 h-7 text-[#0E5E5C] group-hover:scale-110 transition-transform" />
                        <p className="text-xs font-bold text-slate-700">อัปโหลดไฟล์เข้าคลัง PDF</p>
                        <p className="text-[10px] text-slate-400">ขนาดสูงสุด 25MB • นามสกุล .pdf</p>
                      </div>
                    )}
                  </label>

                  {masterUploadError && (
                    <p className="text-xs text-rose-600 font-semibold flex items-center gap-1.5">
                      <AlertCircle className="w-3.5 h-3.5" />
                      <span>{masterUploadError}</span>
                    </p>
                  )}
                </div>
              </div>

              {/* Middle and Right columns: PDF files directory */}
              <div className="lg:col-span-2 bg-white p-4 rounded-xl border border-[#DCE6E5] flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-3 border-b border-slate-100 pb-2">
                    <div className="flex items-center gap-1.5">
                      <FileCheck className="w-4 h-4 text-emerald-600" />
                      <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">สารสารบบไฟล์ PDF บนระบบ</h3>
                    </div>
                    <span className="text-[11px] text-slate-400 font-medium">จัดเรียงตามอัปโหลดล่าสุด</span>
                  </div>

                  {masterLoading ? (
                    <div className="py-12 flex flex-col items-center justify-center text-slate-400">
                      <Loader2 className="w-6 h-6 animate-spin mb-2 text-[#0E5E5C]" />
                      <span className="text-xs">กำลังสแกนพื้นที่จัดเก็บไฟล์...</span>
                    </div>
                  ) : allPdfs.length > 0 ? (
                    <div className="max-h-[220px] overflow-y-auto space-y-2 pr-1 custom-scrollbar">
                      {allPdfs.map((pdf) => {
                        // Find if this PDF is linked to any finding
                        const linkedFindings = findings.filter(f => 
                          f.pdfEvidence && f.pdfEvidence.some(p => p.filename === pdf.filename)
                        );
                        return (
                          <div 
                            key={pdf.filename} 
                            className="flex flex-col md:flex-row md:items-center justify-between p-3 bg-slate-50 hover:bg-[#EEF5F4]/20 border border-[#DCE6E5] rounded-xl text-xs transition-all gap-3"
                          >
                            <div className="flex items-start gap-3 overflow-hidden mr-2">
                              <div className="p-2 bg-rose-100 text-rose-700 rounded-lg flex-shrink-0 flex items-center justify-center font-mono font-black text-xs uppercase">
                                PDF
                              </div>
                              <div className="truncate">
                                <p className="font-bold text-slate-700 truncate" title={pdf.name}>{pdf.name}</p>
                                <p className="text-[10px] text-slate-400 font-mono mt-0.5">{pdf.size} • เมื่อ {pdf.uploadedAt}</p>
                                {linkedFindings.length > 0 ? (
                                  <div className="flex flex-wrap items-center gap-1 mt-1.5">
                                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mr-1">อ้างอิงใน:</span>
                                    {linkedFindings.map(lf => (
                                      <span 
                                        key={lf.id} 
                                        className="inline-flex items-center gap-0.5 px-1.5 py-0.2 bg-teal-50 border border-teal-100 rounded text-[9.5px] font-semibold text-[#0E5E5C]"
                                      >
                                        ข้อกำหนด {lf.clause} ({lf.code})
                                      </span>
                                    ))}
                                  </div>
                                ) : (
                                  <span className="inline-block mt-1 text-[9.5px] font-bold text-amber-600 bg-amber-50 border border-amber-100 px-1.5 py-0.2 rounded">
                                    ยังไม่ได้รับการอ้างอิงใน CAR
                                  </span>
                                )}
                              </div>
                            </div>

                            <div className="flex items-center gap-1.5 justify-end flex-shrink-0 border-t md:border-t-0 pt-2 md:pt-0 border-slate-100">
                              <a
                                href={pdf.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="px-2.5 py-1.5 text-xs font-bold text-[#0E5E5C] bg-[#EEF5F4] hover:bg-[#DCE6E5] rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
                                title="เปิดดูเอกสาร"
                              >
                                <Eye className="w-3.5 h-3.5" />
                                <span>เปิดดู</span>
                              </a>
                              <button
                                type="button"
                                onClick={() => handleMasterDelete(pdf.filename)}
                                className="p-1.5 text-rose-500 hover:text-rose-700 hover:bg-rose-50 border border-transparent hover:border-rose-100 rounded-lg transition-all cursor-pointer"
                                title="ลบไฟล์ถาวร"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="py-12 text-center text-slate-400 border border-dashed border-slate-150 rounded-xl bg-slate-50/30">
                      <Info className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                      <p className="text-xs font-bold text-slate-600">ยังไม่มีการนำเข้าไฟล์เอกสาร PDF ในคลังขณะนี้</p>
                      <p className="text-[10px] text-slate-400 mt-0.5">คุณสามารถอัปโหลดไฟล์หลักฐานใบรับรอง แผนแก้ไข หรือ SOP ด้วยแบบฟอร์มด้านซ้าย</p>
                    </div>
                  )}
                </div>
              </div>

            </div>
          )}
        </div>

        {/* REPORT DESIGNER PANEL */}
        <div id="report-designer-section" className={`${showReportDesigner ? "" : "hidden print:block"} animate-fadeIn`}>
          <ReportDesigner 
            findings={findings}
            categories={CATEGORIES}
            onTriggerPrint={handlePrint}
          />
        </div>

        {/* MAIN WORKING BOARD */}
        <div className="bg-white rounded-2xl border border-[#DCE6E5] shadow-xs overflow-hidden print:hidden">
          
          {/* CONTROL STRIP & FILTER BOARD - Hidden on Print */}
          <div className="p-4 bg-slate-50 border-b border-[#DCE6E5] print:hidden space-y-4">
            
            {/* Row 1: Search & Reset */}
            <div className="flex flex-col md:flex-row items-center justify-between gap-3">
              <div className="relative w-full md:max-w-md">
                <Search className="absolute left-3 top-2.5 w-4.5 h-4.5 text-slate-400" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="ค้นหา เช่น SOP, Hemoglobin, ความปลอดภัย, ผู้รับผิดชอบ..."
                  className="w-full pl-10 pr-4 py-2 border border-[#DCE6E5] rounded-xl text-xs bg-white focus:outline-hidden focus:border-[#0E5E5C] focus:ring-1 focus:ring-[#0E5E5C]/15"
                />
              </div>

              {/* View Layout Tabs */}
              <div className="flex items-center bg-slate-200/60 p-1 rounded-xl w-full md:w-auto">
                <button
                  onClick={() => setActiveTab('category')}
                  className={`flex-1 md:flex-none flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                    activeTab === 'category' ? 'bg-white text-[#0E5E5C] shadow-xs' : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>จัดกลุ่มหมวดหมู่</span>
                </button>
                <button
                  onClick={() => setActiveTab('clause')}
                  className={`flex-1 md:flex-none flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                    activeTab === 'clause' ? 'bg-white text-[#0E5E5C] shadow-xs' : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <ListOrdered className="w-3.5 h-3.5" />
                  <span>จัดกลุ่มข้อกำหนด</span>
                </button>
                <button
                  onClick={() => setActiveTab('flat')}
                  className={`flex-1 md:flex-none flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                    activeTab === 'flat' ? 'bg-white text-[#0E5E5C] shadow-xs' : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  <span>ตารางสรุปทั้งหมด</span>
                </button>
              </div>
            </div>

            {/* Row 2: Filtering Controls */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#DCE6E5]">
              
              {/* Left filters: Selects */}
              <div className="flex flex-wrap items-center gap-2.5">
                <div className="flex items-center gap-1.5">
                  <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400" />
                  <span className="text-xs font-bold text-slate-500">ตัวกรอง:</span>
                </div>

                {/* Standard Select */}
                <select
                  value={selectedStandard}
                  onChange={(e) => setSelectedStandard(e.target.value as any)}
                  className="px-2.5 py-1.5 bg-white border border-[#DCE6E5] rounded-lg text-xs font-semibold text-slate-600 focus:outline-hidden focus:border-[#0E5E5C]"
                >
                  <option value="all">ทุกมาตรฐาน (ISO 15189 & 15190)</option>
                  <option value="ISO 15189:2022">ISO 15189:2022</option>
                  <option value="ISO 15190:2020">ISO 15190:2020</option>
                </select>

                {/* Status Select */}
                <select
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value as any)}
                  className="px-2.5 py-1.5 bg-white border border-[#DCE6E5] rounded-lg text-xs font-semibold text-slate-600 focus:outline-hidden focus:border-[#0E5E5C]"
                >
                  <option value="all">ทุกสถานะความคืบหน้า</option>
                  <option value="pending">รอดำเนินการ</option>
                  <option value="progress">กำลังดำเนินการ</option>
                  <option value="resolved">เสร็จสิ้น</option>
                </select>
              </div>

              {/* Right filters: Severity Chips */}
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setSelectedSeverity('all')}
                  className={`px-3 py-1 rounded-full text-xs font-bold border transition-colors cursor-pointer ${
                    selectedSeverity === 'all' 
                      ? 'bg-[#0E5E5C] text-white border-[#0E5E5C]' 
                      : 'bg-white border-[#DCE6E5] text-slate-500 hover:bg-slate-50'
                  }`}
                >
                  ทั้งหมด ({findings.length})
                </button>
                <button
                  onClick={() => setSelectedSeverity('NC')}
                  className={`px-3 py-1 rounded-full text-xs font-bold border transition-colors cursor-pointer ${
                    selectedSeverity === 'NC' 
                      ? 'bg-[#B3402B] text-white border-[#B3402B]' 
                      : 'bg-white border-[#DCE6E5] text-[#B3402B] hover:bg-red-50/40'
                  }`}
                >
                  NC ({findings.filter(f => f.code === 'NC').length})
                </button>
                <button
                  onClick={() => setSelectedSeverity('O')}
                  className={`px-3 py-1 rounded-full text-xs font-bold border transition-colors cursor-pointer ${
                    selectedSeverity === 'O' 
                      ? 'bg-[#C98A1D] text-white border-[#C98A1D]' 
                      : 'bg-white border-[#DCE6E5] text-[#C98A1D] hover:bg-amber-50/40'
                  }`}
                >
                  O ({findings.filter(f => f.code === 'O').length})
                </button>
                <button
                  onClick={() => setSelectedSeverity('C')}
                  className={`px-3 py-1 rounded-full text-xs font-bold border transition-colors cursor-pointer ${
                    selectedSeverity === 'C' 
                      ? 'bg-[#6B7280] text-white border-[#6B7280]' 
                      : 'bg-white border-[#DCE6E5] text-[#6B7280] hover:bg-slate-50'
                  }`}
                >
                  C ({findings.filter(f => f.code === 'C').length})
                </button>

                <div className="h-5 w-px bg-[#DCE6E5] mx-1" />

                {/* Reset Data State button */}
                <button
                  onClick={handleResetToDefault}
                  title="รีเซ็ตสถานะเป็นค่าเริ่มต้นจากการตรวจติดตาม"
                  className="p-1.5 hover:text-rose-600 rounded-lg hover:bg-[#FCE8E6] rounded-lg hover:bg-rose-50 transition-colors cursor-pointer text-slate-400"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Selected category state banner */}
            {selectedCategory && (
              <div className="flex items-center justify-between p-2.5 bg-[#EEF5F4]/40 border border-[#DCE6E5] rounded-xl text-xs">
                <span className="font-semibold text-[#0E5E5C] flex items-center gap-1.5">
                  <Bookmark className="w-4 h-4" />
                  <span>กำลังกรองแสดงเฉพาะหมวดหมู่: {CATEGORIES.find(c => c.id === selectedCategory)?.name}</span>
                </span>
                <button
                  onClick={() => setSelectedCategory(null)}
                  className="text-[11px] text-teal-800 hover:underline font-bold"
                >
                  ยกเลิกการกรอง
                </button>
              </div>
            )}
          </div>

          {/* ACTIVE CONTENT VIEW */}
          <div className="p-5">
            
            {/* Empty state filter fallback */}
            {totalShown === 0 && (
              <div className="py-16 text-center">
                <div className="inline-flex p-4 bg-slate-100 rounded-full text-slate-400 mb-3">
                  <Info className="w-6 h-6" />
                </div>
                <h4 className="text-sm font-bold text-slate-700">ไม่พบข้อบกพร่องตามเงื่อนไขที่กรอง</h4>
                <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">กรุณาลองปรับการค้นหา หรือเปลี่ยนระดับความรุนแรงและข้อกำหนดที่ต้องการตรวจสอบ</p>
                <button
                  onClick={() => {
                    setSelectedCategory(null);
                    setSearchQuery('');
                    setSelectedSeverity('all');
                    setSelectedStandard('all');
                    setSelectedStatus('all');
                  }}
                  className="mt-4 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold text-xs rounded-lg transition-colors cursor-pointer"
                >
                  ล้างตัวกรองทั้งหมด
                </button>
              </div>
            )}

            {/* TAB 1: ACCORDION VIEW GROUPED BY QUALITY CATEGORIES */}
            {activeTab === 'category' && totalShown > 0 && (
              <div className="space-y-4">
                
                {/* Expand / Collapse triggers */}
                <div className="flex justify-end gap-2 text-xs mb-2 print:hidden">
                  <button
                    onClick={handleExpandAllCategories}
                    className="text-slate-500 hover:text-[#0E5E5C]"
                  >
                    ขยายทั้งหมด
                  </button>
                  <span className="text-slate-300">|</span>
                  <button
                    onClick={handleCollapseAllCategories}
                    className="text-slate-500 hover:text-rose-600"
                  >
                    ยุบทั้งหมด
                  </button>
                </div>

                {CATEGORIES.map(cat => {
                  const itemsInCat = filteredFindings.filter(f => f.cat === cat.id);
                  if (itemsInCat.length === 0) return null;

                  const catNC = itemsInCat.filter(i => i.code === 'NC').length;
                  const catO = itemsInCat.filter(i => i.code === 'O').length;
                  const catC = itemsInCat.filter(i => i.code === 'C').length;
                  const isOpen = !!openCategories[cat.id];

                  return (
                    <div 
                      key={cat.id} 
                      className="border border-slate-200/80 rounded-xl overflow-hidden shadow-2xs"
                      id={`category-accordion-${cat.id}`}
                    >
                      {/* Category Header */}
                      <div 
                        onClick={() => toggleCategoryAccordion(cat.id)}
                        className="bg-slate-50/60 hover:bg-slate-50 p-3.5 flex items-center justify-between gap-4 cursor-pointer select-none transition-colors border-b border-slate-200/50"
                      >
                        <div className="flex items-center gap-3">
                          <div 
                            className="w-10 h-10 rounded-xl flex items-center justify-center text-lg text-white shadow-xs" 
                            style={{ backgroundColor: cat.color }}
                          >
                            {cat.icon}
                          </div>
                          <div>
                            <h3 className="font-bold text-sm text-slate-800">{cat.name}</h3>
                            <p className="text-[11.5px] text-slate-400 mt-0.5">{cat.sub}</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          {/* Segmented counts badges */}
                          <div className="flex items-center gap-1.5 text-xs font-bold">
                            {catNC > 0 && <span className="bg-rose-100 text-rose-700 px-2 py-0.5 rounded-md text-[10px]">NC {catNC}</span>}
                            {catO > 0 && <span className="bg-amber-100 text-amber-800 px-2 py-0.5 rounded-md text-[10px]">O {catO}</span>}
                            {catC > 0 && <span className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md text-[10px]">C {catC}</span>}
                          </div>

                          {/* Expand Icon */}
                          <div className="text-slate-400">
                            {isOpen ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                          </div>
                        </div>
                      </div>

                      {/* Accordion Findings List */}
                      {isOpen && (
                        <div className="p-4 bg-white divide-y divide-slate-100 space-y-4 divide-y-0">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {itemsInCat.map(item => (
                              <FindingCard
                                key={item.id}
                                finding={item}
                                category={cat}
                                onEditCAPA={handleEditCAPA}
                                onToggleStatus={handleToggleStatusInline}
                              />
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* TAB 2: ACCORDION GROUPED BY COMPLIANCE STANDARD & CLAUSE */}
            {activeTab === 'clause' && totalShown > 0 && (
              <div className="space-y-6">
                {['ISO 15189:2022', 'ISO 15190:2020'].map(stdGroup => {
                  const itemsInStd = filteredFindings.filter(f => f.std === stdGroup);
                  if (itemsInStd.length === 0) return null;

                  const isExpanded = !!openStandards[stdGroup];

                  return (
                    <div key={stdGroup} className="border border-slate-200 rounded-xl overflow-hidden">
                      
                      {/* Standard section header */}
                      <div 
                        onClick={() => toggleStandardAccordion(stdGroup)}
                        className="p-4 bg-[#0E5E5C] text-white flex items-center justify-between gap-4 cursor-pointer select-none"
                      >
                        <div className="flex items-center gap-2">
                          <Award className="w-5 h-5 text-amber-300" />
                          <h3 className="font-serif font-black tracking-wide text-sm">
                            มาตรฐาาน {stdGroup} ({itemsInStd.length} ข้อบกพร่องที่พบ)
                          </h3>
                        </div>
                        <div>
                          {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                        </div>
                      </div>

                      {/* Content: List sorted by Clause */}
                      {isExpanded && (
                        <div className="p-4 bg-white">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {itemsInStd
                              .sort((a, b) => a.clause.localeCompare(b.clause))
                              .map(item => {
                                const cat = CATEGORIES.find(c => c.id === item.cat);
                                return (
                                  <FindingCard
                                    key={item.id}
                                    finding={item}
                                    category={cat}
                                    onEditCAPA={handleEditCAPA}
                                    onToggleStatus={handleToggleStatusInline}
                                  />
                                );
                              })}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* TAB 3: SUMMARY FLAT TABLE VIEW (Actionable List) */}
            {activeTab === 'flat' && totalShown > 0 && (
              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="bg-slate-50 text-slate-500 font-bold uppercase border-b border-slate-200">
                    <tr>
                      <th className="p-3 w-12">ระดับ</th>
                      <th className="p-3 w-36">มาตรฐาน & ข้อกำหนด</th>
                      <th className="p-3">รายละเอียดข้อบกพร่องตรวจประเมิน</th>
                      <th className="p-3 w-40">สถานที่ตรวจพบ</th>
                      <th className="p-3 w-32">ผู้รับผิดชอบ</th>
                      <th className="p-3 w-28 text-center">สถานะแก้ไข</th>
                      <th className="p-3 w-16 text-center">จัดการ</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 bg-white">
                    {filteredFindings.map((f, idx) => {
                      const cat = CATEGORIES.find(c => c.id === f.cat);
                      
                      return (
                        <tr key={f.id} className="hover:bg-slate-50/50 transition-colors">
                          {/* Severity tag */}
                          <td className="p-3">
                            <span className={`px-1.5 py-0.5 font-bold rounded text-[10px] ${
                              f.code === 'NC' ? 'bg-red-50 text-rose-700' : f.code === 'O' ? 'bg-amber-50 text-amber-800' : 'bg-slate-50 text-slate-500'
                            }`}>
                              {f.code}
                            </span>
                          </td>

                          {/* Standard & Clause */}
                          <td className="p-3 font-semibold text-slate-500">
                            <span className="block text-[10px]">{f.std}</span>
                            <span className="text-[#0E5E5C] text-xs font-bold">ข้อ {f.clause}</span>
                          </td>

                          {/* Text description */}
                          <td className="p-3">
                            <div className="max-w-lg">
                              <p className="text-slate-800 leading-relaxed truncate-2-lines">{f.text}</p>
                              {f.actionPlan && (
                                <p className="text-[10px] text-emerald-700 italic mt-1 font-sans truncate">
                                  CAPA Plan: {f.actionPlan}
                                </p>
                              )}
                            </div>
                          </td>

                          {/* Location */}
                          <td className="p-3 text-slate-500">
                            <span className="block truncate max-w-[140px]" title={f.loc}>{f.loc}</span>
                            {cat && <span className="text-[10px] text-slate-400 block">{cat.icon} {cat.name}</span>}
                          </td>

                          {/* Responsible */}
                          <td className="p-3 text-slate-600 font-medium">
                            {f.responsible ? (
                              <span>{f.responsible}</span>
                            ) : (
                              <span className="text-slate-300 italic">ไม่ได้ระบุ</span>
                            )}
                          </td>

                          {/* Status */}
                          <td className="p-3 text-center">
                            <button
                              onClick={() => handleToggleStatusInline(f.id)}
                              className={`inline-block w-full py-1 px-2 text-[10px] font-bold rounded-full border text-center transition-all cursor-pointer ${
                                f.status === 'resolved' 
                                  ? 'bg-teal-50 border-teal-200 text-[#0E5E5C]' 
                                  : f.status === 'progress' 
                                    ? 'bg-amber-50 border-amber-200 text-amber-700' 
                                    : 'bg-rose-50 border-rose-100 text-rose-700'
                              }`}
                            >
                              {f.status === 'resolved' ? 'เสร็จสิ้น' : f.status === 'progress' ? 'กำลังแก้' : 'รอดำเนินการ'}
                            </button>
                          </td>

                          {/* Edit button */}
                          <td className="p-3 text-center">
                            <button
                              onClick={() => handleEditCAPA(f)}
                              className="px-2 py-1 bg-slate-100 hover:bg-teal-50 hover:text-[#0E5E5C] rounded font-semibold text-[11px] transition-colors"
                            >
                              CAPA
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* FOOTER SECTION - Hidden on Print */}
      <footer className="bg-white py-6 border-t border-slate-200 text-center text-xs text-slate-500 space-y-1.5 print:hidden">
        <p className="font-medium">
          ระบบสารสนเทศสรุปผลการตรวจติดตามคุณภาพภายใน (Internal Audit - IA)
        </p>
        <p className="text-slate-400">
          กลุ่มงานเทคนิคการแพทย์และพยาธิวิทยาคลินิก โรงพยาบาลสมเด็จพระยุพราชเดชอุดม จังหวัดอุบลราชธานี · ประเมินปีงบประมาณ 2569
        </p>
      </footer>

      {/* EDIT CAPA SIDE DRAWER OVERLAY */}
      <CAPADrawer
        finding={selectedFinding}
        category={CATEGORIES.find(c => c.id === selectedFinding?.cat)}
        isOpen={isDrawerOpen}
        onClose={() => {
          setIsDrawerOpen(false);
          setSelectedFinding(null);
        }}
        onSave={handleSaveFinding}
      />

      {/* ADD NEW FINDING MODAL DIALOG - Hidden on Print */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/65 backdrop-blur-xs" onClick={() => setIsAddModalOpen(false)} />
          
          <form 
            onSubmit={handleCreateNewFinding}
            className="bg-white rounded-2xl w-full max-w-xl shadow-2xl relative z-10 overflow-hidden"
          >
            <div className="px-5 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Bookmark className="w-5 h-5 text-[#0E5E5C]" />
                <h3 className="font-bold text-sm text-slate-800">เพิ่มข้อบกพร่องที่ตรวจพบใหม่ (New Audit Finding)</h3>
              </div>
              <button 
                type="button" 
                onClick={() => setIsAddModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 font-bold"
              >
                ย้อนกลับ
              </button>
            </div>

            <div className="p-5 space-y-4 max-h-[450px] overflow-y-auto custom-scrollbar">
              
              {/* Std / Severity Selection */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 mb-1">มาตรฐานห้องปฏิบัติการ</label>
                  <select
                    value={newFindingForm.std}
                    onChange={(e) => setNewFindingForm(prev => ({ ...prev, std: e.target.value }))}
                    className="w-full text-xs px-2.5 py-2 border border-slate-200 rounded-lg bg-slate-50 focus:outline-hidden focus:border-[#0E5E5C]"
                  >
                    <option value="ISO 15189:2022">ISO 15189:2022</option>
                    <option value="ISO 15190:2020">ISO 15190:2020</option>
                    <option value="อื่นๆ">อื่นๆ</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-500 mb-1">ระดับความรุนแรง (Severity)</label>
                  <select
                    value={newFindingForm.code}
                    onChange={(e) => setNewFindingForm(prev => ({ ...prev, code: e.target.value as any }))}
                    className="w-full text-xs px-2.5 py-2 border border-slate-200 rounded-lg bg-slate-50 focus:outline-hidden focus:border-[#0E5E5C]"
                  >
                    <option value="NC">NC — ไม่สอดคล้องตามเกณฑ์</option>
                    <option value="O">O — ข้อสังเกต (Observation)</option>
                    <option value="C">C — ข้อเสนอแนะ (Comment)</option>
                  </select>
                </div>
              </div>

              {/* Clause & Category selection */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 mb-1">ข้อกำหนด / Clause อ้างอิง</label>
                  <input
                    type="text"
                    required
                    placeholder="เช่น 7.3.7.2 หรือ 6.6.2"
                    value={newFindingForm.clause}
                    onChange={(e) => setNewFindingForm(prev => ({ ...prev, clause: e.target.value }))}
                    className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg bg-slate-50 focus:outline-hidden focus:border-[#0E5E5C]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-500 mb-1">จัดหมวดหมู่ระบบงาน</label>
                  <select
                    value={newFindingForm.cat}
                    onChange={(e) => setNewFindingForm(prev => ({ ...prev, cat: e.target.value }))}
                    className="w-full text-xs px-2.5 py-2 border border-slate-200 rounded-lg bg-slate-50 focus:outline-hidden focus:border-[#0E5E5C]"
                  >
                    {CATEGORIES.map(c => (
                      <option key={c.id} value={c.id}>{c.icon} {c.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Loc / Responsible */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 mb-1">สถานที่ตรวจพบ / SOP ที่เกี่ยวข้อง</label>
                  <input
                    type="text"
                    required
                    placeholder="เช่น ห้องธนาคารเลือด หรือ SOP-LAB-HEM-001"
                    value={newFindingForm.loc}
                    onChange={(e) => setNewFindingForm(prev => ({ ...prev, loc: e.target.value }))}
                    className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg bg-slate-50 focus:outline-hidden focus:border-[#0E5E5C]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-500 mb-1">ผู้รับผิดชอบดูแล (ถ้ามี)</label>
                  <input
                    type="text"
                    placeholder="เช่น ทนพ.หญิง วารุณี"
                    value={newFindingForm.responsible}
                    onChange={(e) => setNewFindingForm(prev => ({ ...prev, responsible: e.target.value }))}
                    className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg bg-slate-50 focus:outline-hidden focus:border-[#0E5E5C]"
                  />
                </div>
              </div>

              {/* Finding Description text */}
              <div>
                <label className="block text-[11px] font-bold text-slate-500 mb-1">รายละเอียดข้อบกพร่องที่พบ (Finding Text)</label>
                <textarea
                  rows={4}
                  required
                  placeholder="เขียนอธิบายพฤติกรรม ข้อผิดพลาด อุปกรณ์ชำรุด หรือหัวข้อที่ไม่สมบูรณ์ในระบบคุณภาพอย่างละเอียด..."
                  value={newFindingForm.text}
                  onChange={(e) => setNewFindingForm(prev => ({ ...prev, text: e.target.value }))}
                  className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg font-sans leading-relaxed bg-slate-50 focus:outline-hidden focus:border-[#0E5E5C]"
                />
              </div>
            </div>

            <div className="px-5 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-all cursor-pointer"
              >
                ยกเลิก
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-bold text-white bg-[#0E5E5C] hover:bg-[#093F3D] rounded-lg shadow-md transition-all cursor-pointer"
              >
                บันทึกประเด็นใหม่
              </button>
            </div>
          </form>
        </div>
      )}

      {/* --- CSV IMPORT MODAL --- */}
      {isImportModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-100 max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col">
            
            {/* Header */}
            <div className="px-6 py-4 bg-[#0E5E5C] text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <UploadCloud className="w-5 h-5 text-amber-300" />
                <h3 className="font-serif font-black tracking-wide text-sm md:text-base">
                  นำเข้าประเด็นการตรวจประเมินภายใน (CSV)
                </h3>
              </div>
              <button
                onClick={() => setIsImportModalOpen(false)}
                className="text-white/80 hover:text-white hover:bg-white/10 rounded-lg p-1 transition-all cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Content Body */}
            <div className="p-6 overflow-y-auto space-y-5 flex-1">
              
              {/* Introduction & Template Download */}
              <div className="p-4 bg-teal-50/65 rounded-xl border border-teal-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <h4 className="text-xs font-bold text-[#0E5E5C]">ต้องการตรวจสอบรูปแบบไฟล์ CSV?</h4>
                  <p className="text-[11px] text-slate-600 leading-relaxed">
                    คุณสามารถดาวน์โหลดตัวอย่างไฟล์ที่มีหัวตารางและข้อมูลตัวอย่างภาษาไทยที่ระบบรองรับไปปรับแต่งสำหรับการตรวจประเมินรอบปีหน้าได้ทันที
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleDownloadTemplate}
                  className="px-3.5 py-2 whitespace-nowrap bg-white text-[#0E5E5C] hover:bg-teal-50 border border-teal-200 font-bold text-xs rounded-lg flex items-center gap-1.5 shadow-xs transition-all cursor-pointer"
                >
                  <FileDown className="w-3.5 h-3.5 text-[#0E5E5C]" />
                  <span>ดาวน์โหลดเทมเพลต</span>
                </button>
              </div>

              {/* Import Options (Mode) */}
              <div className="space-y-2">
                <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wide">
                  โหมดการนำเข้าข้อมูล
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className={`p-3.5 border rounded-xl flex items-start gap-3 cursor-pointer transition-all ${
                    importMode === 'overwrite' 
                      ? 'border-amber-500 bg-amber-50/40 text-amber-900' 
                      : 'border-slate-200 bg-white hover:bg-slate-50/50 text-slate-700'
                  }`}>
                    <input
                      type="radio"
                      name="importMode"
                      value="overwrite"
                      checked={importMode === 'overwrite'}
                      onChange={() => setImportMode('overwrite')}
                      className="mt-1 text-amber-500 focus:ring-amber-400"
                    />
                    <div>
                      <span className="text-xs font-bold block">แทนที่ข้อมูลเดิมทั้งหมด (แนะนำสำหรับขึ้นปีใหม่)</span>
                      <span className="text-[10px] text-slate-500 mt-0.5 block leading-normal">
                        ล้างข้อมูลเดิมในระบบทั้งหมด แล้วแทนที่ด้วยข้อมูลจากไฟล์ CSV ใหม่นี้ทั้งหมด เหมาะอย่างยิ่งสำหรับการเริ่มประเมินรอบถัดไป
                      </span>
                    </div>
                  </label>

                  <label className={`p-3.5 border rounded-xl flex items-start gap-3 cursor-pointer transition-all ${
                    importMode === 'append' 
                      ? 'border-[#0E5E5C] bg-teal-50/40 text-teal-900' 
                      : 'border-slate-200 bg-white hover:bg-slate-50/50 text-slate-700'
                  }`}>
                    <input
                      type="radio"
                      name="importMode"
                      value="append"
                      checked={importMode === 'append'}
                      onChange={() => setImportMode('append')}
                      className="mt-1 text-[#0E5E5C] focus:ring-teal-500"
                    />
                    <div>
                      <span className="text-xs font-bold block">นำเข้าเพิ่มต่อท้ายข้อมูลเดิม</span>
                      <span className="text-[10px] text-slate-500 mt-0.5 block leading-normal">
                        นำเข้าข้อมูลใหม่เพิ่มเติมและต่อท้ายรายการที่มีอยู่เดิม โดยไม่สูญเสียข้อมูลและแผน CAPA ที่ดำเนินการไปแล้ว
                      </span>
                    </div>
                  </label>
                </div>
              </div>

              {/* File Upload Selector */}
              <div className="space-y-2">
                <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wide">
                  อัปโหลดไฟล์ CSV (.csv)
                </label>
                <div className="border-2 border-dashed border-slate-300 hover:border-[#0E5E5C] rounded-xl p-6 text-center transition-all bg-slate-50/50 hover:bg-teal-50/20 relative">
                  <input
                    type="file"
                    accept=".csv"
                    onChange={handleCSVImport}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                  <div className="flex flex-col items-center justify-center gap-2">
                    <div className="p-3 bg-white rounded-full shadow-xs border border-slate-100">
                      <UploadCloud className="w-6 h-6 text-[#0E5E5C]" />
                    </div>
                    <div className="space-y-1">
                      <p className="text-xs font-bold text-slate-700">คลิกที่นี่ หรือ ลากไฟล์ CSV มาวางเพื่ออัปโหลด</p>
                      <p className="text-[10px] text-slate-400">รองรับไฟล์ CSV ที่เข้ารหัสแบบ UTF-8</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Error Alert */}
              {importError && (
                <div className="p-3 bg-rose-50 border border-rose-100 text-rose-800 text-xs rounded-xl flex items-start gap-2 animate-shake">
                  <AlertCircle className="w-4 h-4 text-rose-600 mt-0.5 shrink-0" />
                  <span className="leading-relaxed">{importError}</span>
                </div>
              )}

              {/* Parsed Preview Section */}
              {parsedFindings.length > 0 && (
                <div className="space-y-3 animate-fadeIn">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-1.5">
                    <h4 className="text-[11px] font-bold text-slate-500 uppercase tracking-wide">
                      ตัวอย่างประเด็นตรวจพบที่พร้อมนำเข้า ({parsedFindings.length} รายการ)
                    </h4>
                    <span className="text-[10px] font-semibold px-2 py-0.5 bg-emerald-50 text-emerald-800 border border-emerald-100 rounded-full">
                      ผ่านการตรวจวิเคราะห์โครงสร้างแล้ว
                    </span>
                  </div>

                  {/* Quick Stats Grid */}
                  <div className="grid grid-cols-3 gap-2 text-center text-xs">
                    <div className="p-2 bg-red-50/60 border border-red-100/50 rounded-lg">
                      <p className="text-[10px] font-bold text-rose-600">ไม่สอดคล้อง (NC)</p>
                      <p className="text-sm font-black text-rose-700">{parsedFindings.filter(f => f.code === 'NC').length} ข้อ</p>
                    </div>
                    <div className="p-2 bg-amber-50/60 border border-amber-100/50 rounded-lg">
                      <p className="text-[10px] font-bold text-amber-700">ข้อสังเกต (O)</p>
                      <p className="text-sm font-black text-amber-800">{parsedFindings.filter(f => f.code === 'O').length} ข้อ</p>
                    </div>
                    <div className="p-2 bg-slate-50/80 border border-slate-100 rounded-lg">
                      <p className="text-[10px] font-bold text-slate-600">ข้อแนะนำ (C)</p>
                      <p className="text-sm font-black text-slate-700">{parsedFindings.filter(f => f.code === 'C').length} ข้อ</p>
                    </div>
                  </div>

                  {/* Scrollable List Preview (Max 3 rows for reference) */}
                  <div className="border border-slate-200 rounded-xl overflow-hidden max-h-40 overflow-y-auto divide-y divide-slate-100 text-[10px] bg-slate-50/30">
                    {parsedFindings.slice(0, 5).map((pf, idx) => (
                      <div key={idx} className="p-2.5 space-y-1">
                        <div className="flex justify-between items-center font-bold">
                          <span className="text-slate-800">
                            #{idx + 1}. [{pf.std}] ข้อกำหนด {pf.clause || 'ไม่ระบุ'}
                          </span>
                          <span className={`px-1 rounded text-[8px] ${
                            pf.code === 'NC' ? 'bg-rose-100 text-rose-800' : pf.code === 'O' ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-700'
                          }`}>
                            {pf.code}
                          </span>
                        </div>
                        <p className="text-slate-600 line-clamp-1">{pf.text}</p>
                        <div className="flex gap-4 text-slate-400 text-[9px]">
                          <span>สถานที่: {pf.loc}</span>
                          {pf.responsible && <span>ผู้รับผิดชอบ: {pf.responsible}</span>}
                          <span>หมวดหมู่ตรวจพบ: {CATEGORIES.find(c => c.id === pf.cat)?.name || pf.cat}</span>
                        </div>
                      </div>
                    ))}
                    {parsedFindings.length > 5 && (
                      <div className="p-2 bg-slate-50 text-center text-slate-400 font-medium text-[9px] border-t border-dashed">
                        และอีก {parsedFindings.length - 5} รายการถัดไป...
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Footer Buttons */}
            <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-3 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setIsImportModalOpen(false);
                  setParsedFindings([]);
                  setImportError(null);
                }}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-all cursor-pointer"
              >
                ยกเลิก
              </button>
              
              <button
                type="button"
                disabled={parsedFindings.length === 0}
                onClick={handleConfirmImport}
                className={`px-4 py-2 text-xs font-bold rounded-lg shadow-md transition-all flex items-center gap-1.5 ${
                  parsedFindings.length === 0 
                    ? 'bg-slate-300 text-slate-500 cursor-not-allowed' 
                    : importMode === 'overwrite'
                      ? 'bg-amber-500 hover:bg-amber-600 active:bg-amber-700 text-white cursor-pointer'
                      : 'bg-[#0E5E5C] hover:bg-[#093F3D] active:bg-teal-900 text-white cursor-pointer'
                }`}
              >
                <FileCheck className="w-4 h-4" />
                <span>
                  {importMode === 'overwrite' ? 'ยืนยันแทนที่ข้อมูลเดิม' : 'ยืนยันนำเข้าเพิ่มเติม'} ({parsedFindings.length} รายการ)
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
