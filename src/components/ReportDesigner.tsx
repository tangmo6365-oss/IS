import React, { useState } from 'react';
import { Finding, Category } from '../types';
import { 
  Printer, 
  Settings, 
  FileText, 
  Users, 
  Sliders, 
  HelpCircle, 
  Check, 
  CheckCircle2, 
  Calendar, 
  Layers, 
  FileSpreadsheet,
  Building,
  Briefcase,
  Paperclip,
  CheckCircle,
  Eye
} from 'lucide-react';

interface ReportDesignerProps {
  findings: Finding[];
  categories: Category[];
  onTriggerPrint: () => void;
}

export default function ReportDesigner({ findings, categories, onTriggerPrint }: ReportDesignerProps) {
  // Configurable states for printing
  const [reportType, setReportType] = useState<'detailed' | 'executive' | 'flat-table' | 'unresolved-only'>('detailed');
  const [hospitalName, setHospitalName] = useState('โรงพยาบาลสมเด็จพระยุพราชเดชอุดม');
  const [departmentName, setDepartmentName] = useState('กลุ่มงานเทคนิคการแพทย์และพยาธิวิทยาคลินิก');
  const [leadAuditor, setLeadAuditor] = useState('นางขวัญใจ วังคะฮาต');
  const [auditDate, setAuditDate] = useState('25 พฤษภาคม 2026');
  const [dueDate, setDueDate] = useState('24 มิถุนายน 2026');
  
  // Toggle sections
  const [includeStats, setIncludeStats] = useState(true);
  const [includeSignatures, setIncludeSignatures] = useState(true);
  const [includePdfEvidence, setIncludePdfEvidence] = useState(true);
  
  // Custom filter for printing
  const [severityFilter, setSeverityFilter] = useState<'all' | 'NC' | 'O' | 'C' | 'NC_O'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'unresolved' | 'resolved'>('all');

  // Filter findings based on selected print filters
  const printFindings = findings.filter(f => {
    // Severity Filter
    if (severityFilter === 'NC' && f.code !== 'NC') return false;
    if (severityFilter === 'O' && f.code !== 'O') return false;
    if (severityFilter === 'C' && f.code !== 'C') return false;
    if (severityFilter === 'NC_O' && f.code === 'C') return false;

    // Status Filter
    if (statusFilter === 'unresolved' && f.status === 'resolved') return false;
    if (statusFilter === 'resolved' && f.status !== 'resolved') return false;

    return true;
  });

  const ncCount = printFindings.filter(f => f.code === 'NC').length;
  const oCount = printFindings.filter(f => f.code === 'O').length;
  const cCount = printFindings.filter(f => f.code === 'C').length;
  const resolvedCount = printFindings.filter(f => f.status === 'resolved').length;
  const progressCount = printFindings.filter(f => f.status === 'progress').length;
  const pendingCount = printFindings.filter(f => f.status === 'pending').length;

  const handlePrintAction = () => {
    onTriggerPrint();
  };

  return (
    <div className="space-y-6">
      {/* 1. INTERACTIVE CONTROL PANEL (Hidden on Print) */}
      <div className="bg-white rounded-2xl border border-[#DCE6E5] shadow-xs overflow-hidden print:hidden">
        <div className="p-4 bg-gradient-to-r from-[#0C4E4B] to-[#12706D] text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Settings className="w-5 h-5 text-amber-400 animate-spin-slow" />
            <div>
              <h2 className="text-sm font-bold tracking-wide">ตัวปรับแต่ง & ออกแบบรายงานพิมพ์สรุป (Dynamic Report Designer)</h2>
              <p className="text-[11px] text-teal-100/90 mt-0.5">ออกแบบรูปแบบเนื้อหา หัวข้อ และข้อมูลผู้ลงนามสำหรับการพิมพ์ออกทางเครื่องพิมพ์หรือบันทึกเป็น PDF</p>
            </div>
          </div>
          <button
            onClick={handlePrintAction}
            className="px-4 py-2 bg-amber-500 hover:bg-amber-600 active:bg-amber-700 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 shadow-md transition-all cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>พิมพ์รายงานตามที่เลือก</span>
          </button>
        </div>

        <div className="p-5 bg-slate-50/40 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 border-t border-[#DCE6E5]">
          
          {/* Format / Report Type Selector */}
          <div className="bg-white p-4 rounded-xl border border-[#DCE6E5] space-y-2.5">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
              <FileText className="w-3.5 h-3.5 text-[#0E5E5C]" />
              รูปแบบฟอร์มรายงาน (Report Layouts)
            </span>
            <div className="space-y-1.5">
              {[
                { id: 'detailed', title: '1. รายงานละเอียดสมบูรณ์', desc: 'มีสถิติภาพรวม + รายละเอียด CAR/CAPA ครบถ้วนรายข้อ' },
                { id: 'executive', title: '2. รายงานสรุปผู้บริหาร', desc: 'เน้นสถิติและตัวเลขภาพรวม + ตารางหมวดหมู่ + ข้อบกพร่องวิกฤต' },
                { id: 'flat-table', title: '3. สรุปตารางดรรชนี (Compact)', desc: 'ตารางกระชับแถวเดียว ประหยัดพื้นที่ เหมาะสำหรับตรวจสอบรายการ' },
                { id: 'unresolved-only', title: '4. รายงานประเด็นค้างส่ง (Pending)', desc: 'คัดกรองเฉพาะหัวข้อที่ยังไม่แก้ไขเสร็จสิ้น เพื่อติดตามเร่งรัด' }
              ].map((layout) => (
                <button
                  key={layout.id}
                  onClick={() => {
                    setReportType(layout.id as any);
                    if (layout.id === 'unresolved-only') {
                      setStatusFilter('unresolved');
                    } else {
                      setStatusFilter('all');
                    }
                  }}
                  className={`w-full text-left p-2 rounded-lg text-xs transition-all border ${
                    reportType === layout.id 
                      ? 'bg-[#EEF5F4] text-[#0E5E5C] border-[#0E5E5C]/40 font-bold' 
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <p>{layout.title}</p>
                  <p className="text-[10px] text-slate-400 font-normal mt-0.5 leading-snug">{layout.desc}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Filtering Print Content */}
          <div className="bg-white p-4 rounded-xl border border-[#DCE6E5] space-y-3">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
              <Sliders className="w-3.5 h-3.5 text-[#0E5E5C]" />
              การกรองคัดแยกเนื้อหา
            </span>
            
            {/* Severity Filter */}
            <div className="space-y-1">
              <label className="text-[10.5px] font-bold text-slate-600">ความรุนแรงในเล่มรายงาน:</label>
              <select
                value={severityFilter}
                onChange={(e) => setSeverityFilter(e.target.value as any)}
                className="w-full text-xs px-2 py-1.5 border border-slate-200 rounded-lg bg-slate-50 focus:outline-hidden text-slate-700 font-medium"
              >
                <option value="all">ทุกระดับความรุนแรง (NC + O + C)</option>
                <option value="NC_O">เฉพาะความรุนแรงสูง (NC + O)</option>
                <option value="NC">เฉพาะไม่สอดคล้องตามเกณฑ์ (NC)</option>
                <option value="O">เฉพาะข้อสังเกตเท่านั้น (O)</option>
                <option value="C">เฉพาะข้อแนะนำคอมเมนต์ (C)</option>
              </select>
            </div>

            {/* Status Filter */}
            <div className="space-y-1">
              <label className="text-[10.5px] font-bold text-slate-600">สถานะดำเนินการแก้ไข:</label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as any)}
                disabled={reportType === 'unresolved-only'}
                className="w-full text-xs px-2 py-1.5 border border-slate-200 rounded-lg bg-slate-50 focus:outline-hidden text-slate-700 font-medium disabled:opacity-50"
              >
                <option value="all">ทุกสถานะดำเนินงาน</option>
                <option value="unresolved">เฉพาะที่ยังแก้ไขไม่เสร็จ (Pending/In Progress)</option>
                <option value="resolved">เฉพาะประเด็นที่ปิดสมบูรณ์แล้ว (Resolved)</option>
              </select>
            </div>

            {/* Toggles */}
            <div className="pt-2 space-y-2 border-t border-slate-100">
              <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-slate-600">
                <input
                  type="checkbox"
                  checked={includeStats}
                  onChange={(e) => setIncludeStats(e.target.checked)}
                  className="rounded text-[#0E5E5C] focus:ring-[#0E5E5C]"
                />
                <span>รวมสรุปตารางสถิติร้อยละ</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-slate-600">
                <input
                  type="checkbox"
                  checked={includePdfEvidence}
                  onChange={(e) => setIncludePdfEvidence(e.target.checked)}
                  className="rounded text-[#0E5E5C] focus:ring-[#0E5E5C]"
                />
                <span>รวมรายชื่อเอกสารหลักฐาน (SOP)</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-slate-600">
                <input
                  type="checkbox"
                  checked={includeSignatures}
                  onChange={(e) => setIncludeSignatures(e.target.checked)}
                  className="rounded text-[#0E5E5C] focus:ring-[#0E5E5C]"
                />
                <span>พิมพ์บล็อกลงนามด้านล่าง</span>
              </label>
            </div>
          </div>

          {/* Metadata Customization (Org / Auditor) */}
          <div className="bg-white p-4 rounded-xl border border-[#DCE6E5] space-y-2 lg:col-span-2">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1 mb-1">
              <Building className="w-3.5 h-3.5 text-[#0E5E5C]" />
              ปรับเปลี่ยนข้อมูลหัวเอกสาร & ผู้ลงนามทางการ
            </span>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              <div>
                <label className="text-[10px] font-bold text-slate-400">ชื่อโรงพยาบาล/หน่วยงานหลัก:</label>
                <input
                  type="text"
                  value={hospitalName}
                  onChange={(e) => setHospitalName(e.target.value)}
                  className="w-full text-xs px-2.5 py-1.5 border border-slate-200 rounded-lg bg-slate-50 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-400">ชื่อแผนก/กลุ่มงานย่อย:</label>
                <input
                  type="text"
                  value={departmentName}
                  onChange={(e) => setDepartmentName(e.target.value)}
                  className="w-full text-xs px-2.5 py-1.5 border border-slate-200 rounded-lg bg-slate-50 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-400">ชื่อผู้ตรวจติดตามหลัก (Lead Auditor):</label>
                <input
                  type="text"
                  value={leadAuditor}
                  onChange={(e) => setLeadAuditor(e.target.value)}
                  className="w-full text-xs px-2.5 py-1.5 border border-slate-200 rounded-lg bg-slate-50 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-400">ช่วงวันที่ประเมินผล:</label>
                <input
                  type="text"
                  value={auditDate}
                  onChange={(e) => setAuditDate(e.target.value)}
                  className="w-full text-xs px-2.5 py-1.5 border border-slate-200 rounded-lg bg-slate-50 focus:outline-hidden"
                />
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-slate-500">
              <span className="flex items-center gap-1 text-[11px]">
                <CheckCircle className="w-3.5 h-3.5 text-[#0E5E5C]" />
                กรองเหลือ <span className="font-bold text-slate-800">{printFindings.length}</span> จากทั้งหมด <span className="font-bold text-slate-800">{findings.length}</span> ข้อบกพร่อง
              </span>
              <span className="text-[10px] text-slate-400 font-normal italic">
                *การตั้งค่าทั้งหมดจะมีผลเฉพาะตอนพิมพ์ (Print) เท่านั้น
              </span>
            </div>
          </div>

        </div>
      </div>

      {/* 2. LIVE DOCUMENT VIEW (Acts as preview in web dashboard, and is the MAIN print layout when printing) */}
      <div className="bg-white border-2 border-slate-300 shadow-xl rounded-2xl overflow-hidden font-sans print:border-0 print:shadow-none print:rounded-none">
        
        {/* Decorative print-only label on screen */}
        <div className="bg-slate-100 px-4 py-2 border-b border-slate-200 text-xs font-bold text-slate-500 flex items-center justify-between print:hidden">
          <span className="flex items-center gap-1.5">
            <Eye className="w-4 h-4 text-[#0E5E5C]" />
            ตัวอย่างหน้าเอกสารจริง (Live Print Preview Container - ขนาดกระดาษ A4)
          </span>
          <span className="text-[10.5px] text-[#0E5E5C] bg-[#EEF5F4] px-2 py-0.5 rounded-full font-bold">
            รูปแบบ: {reportType === 'detailed' ? 'รายงานละเอียด' : reportType === 'executive' ? 'สรุปผู้บริหาร' : reportType === 'flat-table' ? 'ตารางดัชนี' : 'หัวข้อรอแก้ไขค้างส่ง'}
          </span>
        </div>

        {/* PRINT CONTENT SECTION */}
        <div className="p-8 md:p-12 bg-white text-black min-h-[842px] relative space-y-6">
          
          {/* Header Layout */}
          <div className="text-center space-y-2 border-b-2 border-slate-900 pb-5">
            <h1 className="text-lg md:text-xl font-bold tracking-tight">รายงานสรุปผลการตรวจติดตามภายใน (Internal Audit Quality Report)</h1>
            <h2 className="text-sm md:text-md font-bold text-slate-800">{departmentName} {hospitalName}</h2>
            <p className="text-xs text-slate-500 font-medium">
              อ้างอิงเกณฑ์ประเมินด้านเทคนิควิชาการตามมาตรฐานสากล ISO 15189:2022 และความปลอดภัย ISO 15190:2020
            </p>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2 pt-2 text-[11px] text-slate-600 font-semibold border-t border-slate-100 mt-2">
              <div className="text-left md:text-center">
                <span>ผู้ตรวจประเมินหลัก: <span className="font-bold text-black">{leadAuditor}</span></span>
              </div>
              <div className="text-left md:text-center">
                <span>วันที่ตรวจประเมิน: <span className="font-bold text-black">{auditDate}</span></span>
              </div>
              <div className="text-left md:text-center">
                <span>กำหนดส่งเล่มแผน CAPA: <span className="font-bold text-rose-700">{dueDate}</span></span>
              </div>
              <div className="text-left md:text-center">
                <span>ประเด็นที่มีสิทธิรายงาน: <span className="font-bold text-black">{printFindings.length} ข้อ</span></span>
              </div>
            </div>
          </div>

          {/* Statistical summary layout (If checked) */}
          {includeStats && (
            <div className="space-y-2 bg-slate-50 p-4 rounded-xl border border-slate-200">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#0C4E4B] flex items-center gap-1.5 border-b border-slate-200 pb-1.5 mb-2">
                <Sliders className="w-3.5 h-3.5" />
                บทวิเคราะห์สถิติตามหมวดหมู่และระดับความรุนแรง (Executive Quality Analytics)
              </h3>
              
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                <div className="bg-white p-2.5 rounded-lg border border-slate-200">
                  <p className="text-[10px] font-bold text-slate-500">ประเด็นกรองทั้งหมด</p>
                  <p className="text-xl font-black text-slate-800">{printFindings.length} ข้อ</p>
                </div>
                <div className="bg-white p-2.5 rounded-lg border border-slate-200">
                  <p className="text-[10px] font-bold text-rose-700">ไม่สอดคล้อง (NC)</p>
                  <p className="text-xl font-black text-rose-700">{ncCount} ข้อ</p>
                </div>
                <div className="bg-white p-2.5 rounded-lg border border-slate-200">
                  <p className="text-[10px] font-bold text-amber-800">ข้อสังเกตตรวจพบ (O)</p>
                  <p className="text-xl font-black text-amber-800">{oCount} ข้อ</p>
                </div>
                <div className="bg-white p-2.5 rounded-lg border border-slate-200">
                  <p className="text-[10px] font-bold text-emerald-800">แก้ไขปิดประเด็นแล้ว</p>
                  <p className="text-xl font-black text-emerald-700">
                    {resolvedCount} ข้อ ({printFindings.length > 0 ? Math.round((resolvedCount / printFindings.length) * 100) : 0}%)
                  </p>
                </div>
              </div>

              {/* Progress Bar indicator for Printout */}
              <div className="mt-2.5 space-y-1">
                <div className="flex justify-between text-[10px] font-bold text-slate-500">
                  <span>ความก้าวหน้าการขับเคลื่อนแผนปรับปรุงงาน (Total Progress):</span>
                  <span>
                    ปิดสมบูรณ์แล้ว {resolvedCount} ข้อ | กำลังแก้ไข {progressCount} ข้อ | ยังไม่ดำเนินงาน {pendingCount} ข้อ
                  </span>
                </div>
                <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden flex">
                  <div className="bg-emerald-600" style={{ width: `${printFindings.length > 0 ? (resolvedCount / printFindings.length) * 100 : 0}%` }}></div>
                  <div className="bg-amber-500" style={{ width: `${printFindings.length > 0 ? (progressCount / printFindings.length) * 100 : 0}%` }}></div>
                  <div className="bg-rose-500" style={{ width: `${printFindings.length > 0 ? (pendingCount / printFindings.length) * 100 : 0}%` }}></div>
                </div>
              </div>
            </div>
          )}

          {/* REPORT RENDER: 1. COMPREHENSIVE DETAILED VIEW */}
          {(reportType === 'detailed' || reportType === 'unresolved-only') && (
            <div className="space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider border-b border-slate-900 pb-1 text-slate-800 flex justify-between items-center">
                <span>ตารางรายละเอียดข้อบกพร่องและการดำเนินงาน CAR/CAPA รายข้อ</span>
                <span className="text-[10px] text-slate-400 font-sans italic font-normal">เรียงลำดับตามข้อกำหนดมาตรฐาน</span>
              </h3>

              {printFindings.length > 0 ? (
                <div className="space-y-4">
                  {printFindings.map((f, idx) => {
                    const cat = categories.find(c => c.id === f.cat);
                    return (
                      <div key={f.id} className="p-4 border border-slate-300 rounded-xl text-xs space-y-2 break-inside-avoid shadow-2xs hover:border-[#0E5E5C]/30 transition-all">
                        {/* Title of finding row */}
                        <div className="flex justify-between items-center bg-slate-100 p-2 rounded-lg border border-slate-200">
                          <span className="font-bold text-[#0C4E4B]">
                            ข้อ {idx + 1}. [ระดับ {f.code}] {f.std} · ข้อกำหนด {f.clause}
                          </span>
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            f.status === 'resolved' 
                              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' 
                              : f.status === 'progress'
                                ? 'bg-amber-50 text-amber-800 border border-amber-200'
                                : 'bg-rose-50 text-rose-800 border border-rose-100'
                          }`}>
                            สถานะ: {f.status === 'resolved' ? 'แก้ไขเสร็จสิ้นแล้ว' : f.status === 'progress' ? 'กำลังดำเนินการ' : 'รอดำเนินการ'}
                          </span>
                        </div>

                        {/* Text of finding */}
                        <p className="font-medium text-slate-800 leading-relaxed pl-1">
                          <strong className="text-slate-500">ข้อเท็จจริงที่พบ (Findings): </strong> {f.text}
                        </p>

                        {/* Location, Responsible & Due Date */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-2 pl-1 text-[10.5px] text-slate-500 border-t border-dashed border-slate-200 pt-2">
                          <span><strong>สถานที่เกิดประเด็น:</strong> {f.loc}</span>
                          <span><strong>ผู้รับผิดชอบหลัก:</strong> {f.responsible || 'ไม่ได้ระบุ'}</span>
                          <span><strong>เดดไลน์ส่งหลักฐาน:</strong> {f.dueDate || '24 มิ.ย. 2569'}</span>
                        </div>

                        {/* CAPA Plan details if available */}
                        {f.actionPlan ? (
                          <div className="mt-2.5 p-3 bg-teal-50/20 border border-teal-600/10 rounded-lg text-[11px] space-y-1">
                            <strong className="text-[#0E5E5C] flex items-center gap-1">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              แผนงานป้องกัน & ปฏิบัติการแก้ไข (CAPA Action Plan)
                            </strong>
                            <p className="mt-1 leading-relaxed whitespace-pre-line text-slate-700 bg-white p-2 rounded border border-slate-100 font-sans">
                              {f.actionPlan}
                            </p>
                          </div>
                        ) : (
                          <div className="mt-1.5 p-2 bg-rose-50/30 border border-dashed border-rose-200 rounded text-center text-[10px] text-rose-700">
                            * ยังไม่มีการกรอกข้อมูลแผนการแก้ไขป้องกัน (CAPA) ในส่วนงานนี้ *
                          </div>
                        )}

                        {/* Notes if available */}
                        {f.notes && (
                          <p className="text-[10px] text-slate-400 italic pl-1">
                            หมายเหตุเพิ่มเติม: {f.notes}
                          </p>
                        )}

                        {/* PDF Evidence Attachments for Printout */}
                        {includePdfEvidence && f.pdfEvidence && f.pdfEvidence.length > 0 && (
                          <div className="mt-2 pl-1 flex items-center gap-2 border-t border-slate-100 pt-2 text-[10px]">
                            <strong className="text-slate-500">เอกสารแนบเชิงประจักษ์:</strong>
                            <div className="flex flex-wrap gap-1.5">
                              {f.pdfEvidence.map((pdf, idx) => (
                                <span 
                                  key={pdf.filename || idx} 
                                  className="inline-flex items-center gap-1 px-2 py-0.5 bg-slate-50 border border-slate-200 rounded text-[9.5px] font-mono text-slate-600"
                                >
                                  📄 {pdf.name} ({pdf.size})
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="py-12 text-center text-slate-400 border border-dashed border-slate-300 rounded-xl">
                  ไม่พบรายการข้อบกพร่องตามการตั้งค่าตัวกรองความรุนแรงหรือสถานะดังกล่าว
                </div>
              )}
            </div>
          )}

          {/* REPORT RENDER: 2. EXECUTIVE SUMMARY (Compact categorized layout) */}
          {reportType === 'executive' && (
            <div className="space-y-5">
              <h3 className="text-xs font-bold uppercase tracking-wider border-b border-slate-900 pb-1 text-slate-800">
                สรุปประเด็นควบคุมแยกตามหมวดหมู่โครงสร้าง (Categorized Quality Matrix)
              </h3>
              
              <div className="space-y-4">
                {categories.map(cat => {
                  const catFindings = printFindings.filter(f => f.cat === cat.id);
                  if (catFindings.length === 0) return null;
                  
                  return (
                    <div key={cat.id} className="p-3 border border-slate-200 rounded-xl space-y-2 break-inside-avoid bg-white">
                      <div className="flex justify-between items-center font-bold text-xs text-slate-800 border-b border-slate-100 pb-1">
                        <span>{cat.icon} {cat.name} ({catFindings.length} ข้อบกพร่อง)</span>
                        <span className="text-[10.5px] text-slate-400 font-normal">{cat.sub}</span>
                      </div>
                      
                      <div className="space-y-1.5 pl-1.5">
                        {catFindings.map((f, i) => (
                          <div key={f.id} className="text-xs flex items-start gap-2 py-1 border-b border-dashed border-slate-100 last:border-0">
                            <span className={`font-mono text-[9.5px] font-bold px-1 rounded flex-shrink-0 ${
                              f.code === 'NC' ? 'bg-red-100 text-red-800' : f.code === 'O' ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-600'
                            }`}>
                              {f.code}
                            </span>
                            <div className="space-y-0.5">
                              <p className="font-semibold text-slate-800">
                                ข้อกำหนด {f.clause} ({f.std}) · <span className="text-slate-400 italic">ตรวจพบที่ {f.loc}</span>
                              </p>
                              <p className="text-slate-600 font-light leading-relaxed text-[11px]">{f.text}</p>
                              {f.actionPlan && (
                                <p className="text-[10px] text-emerald-700 italic">
                                  <strong>แผนงานแก้ไข:</strong> {f.actionPlan} (ผู้ดูแล: {f.responsible || 'ไม่ได้ระบุ'})
                                </p>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* REPORT RENDER: 3. COMPACT FLAT INDEX TABLE */}
          {reportType === 'flat-table' && (
            <div className="space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider border-b border-slate-900 pb-1 text-slate-800">
                ดรรชนีตารางสารบบข้อบกพร่องและสถานะ CAPA คุณภาพร่วมกัน
              </h3>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-[10.5px] border-collapse border border-slate-300">
                  <thead>
                    <tr className="bg-slate-100 text-slate-700 font-bold uppercase border-b border-slate-300">
                      <th className="p-2 border border-slate-300 w-12 text-center">ลำดับ</th>
                      <th className="p-2 border border-slate-300 w-12 text-center">ระดับ</th>
                      <th className="p-2 border border-slate-300 w-28">มาตรฐาน</th>
                      <th className="p-2 border border-slate-300 w-20">ข้อกำหนด</th>
                      <th className="p-2 border border-slate-300">สารัตถะพฤติกรรม / ข้อบกพร่องที่พบ</th>
                      <th className="p-2 border border-slate-300 w-28">สถานที่ตรวจ</th>
                      <th className="p-2 border border-slate-300 w-24">ผู้รับผิดชอบ</th>
                      <th className="p-2 border border-slate-300 w-20 text-center">สถานะแก้ไข</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {printFindings.map((f, index) => (
                      <tr key={f.id} className="hover:bg-slate-50">
                        <td className="p-2 border border-slate-300 text-center font-mono">{index + 1}</td>
                        <td className="p-2 border border-slate-300 text-center">
                          <span className={`px-1 py-0.2 rounded font-bold text-[9px] ${
                            f.code === 'NC' ? 'bg-red-100 text-rose-800' : f.code === 'O' ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-500'
                          }`}>
                            {f.code}
                          </span>
                        </td>
                        <td className="p-2 border border-slate-300 font-semibold">{f.std}</td>
                        <td className="p-2 border border-slate-300 font-mono text-center font-bold text-[#0E5E5C]">{f.clause}</td>
                        <td className="p-2 border border-slate-300 leading-snug">
                          <p className="text-slate-800">{f.text}</p>
                          {f.actionPlan && (
                            <p className="text-[9.5px] text-emerald-700 italic mt-0.5">CAPA: {f.actionPlan}</p>
                          )}
                        </td>
                        <td className="p-2 border border-slate-300 text-slate-500">{f.loc}</td>
                        <td className="p-2 border border-slate-300 text-slate-600 font-medium">{f.responsible || 'ไม่ได้ระบุ'}</td>
                        <td className="p-2 border border-slate-300 text-center font-bold text-[10px]">
                          <span className={
                            f.status === 'resolved' ? 'text-emerald-700' : f.status === 'progress' ? 'text-amber-600' : 'text-rose-600'
                          }>
                            {f.status === 'resolved' ? 'ปิดแล้ว' : f.status === 'progress' ? 'กำลังแก้' : 'รอดำเนินการ'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Master Signatures block (If checked) */}
          {includeSignatures && (
            <div className="grid grid-cols-2 gap-12 pt-14 text-center text-xs break-inside-avoid font-sans">
              <div className="space-y-12">
                <p>
                  ลงชื่อ..............................................................<br />
                  ( <span className="font-bold">{leadAuditor}</span> )<br />
                  <span className="text-slate-500 text-[10.5px]">ผู้ตรวจติดตามหลัก (Lead Auditor) / ผู้ส่งรายงาน</span>
                </p>
              </div>
              <div className="space-y-12">
                <p>
                  ลงชื่อ..............................................................<br />
                  ( .............................................................. )<br />
                  <span className="text-slate-500 text-[10.5px]">ผู้รับการตรวจ / หัวหน้ากลุ่มงานเทคนิคการแพทย์และพยาธิวิทยาคลินิก</span>
                </p>
              </div>
            </div>
          )}

          {/* Footer of print block */}
          <div className="border-t border-slate-200 pt-3 text-center text-[9.5px] text-slate-400 mt-8 break-inside-avoid">
            <p>รายงานสรุปนี้จัดพิมพ์อัตโนมัติด้วยระบบตรวจติดตามคุณภาพภายใน โรงพยาบาลสมเด็จพระยุพราชเดชอุดม จังหวัดอุบลราชธานี</p>
            <p className="font-mono mt-0.5">วันที่พิมพ์: {new Date().toLocaleDateString('th-TH', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })} น.</p>
          </div>

        </div>

      </div>
    </div>
  );
}
