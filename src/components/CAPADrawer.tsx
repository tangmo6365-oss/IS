import React, { useState, useEffect } from 'react';
import { Finding, Category, PdfAttachment } from '../types';
import { 
  X, 
  Sparkles, 
  CheckCircle2, 
  Loader2, 
  User, 
  Calendar, 
  FileText, 
  Activity,
  AlertTriangle,
  ArrowRight,
  UploadCloud,
  Trash2,
  Paperclip,
  Eye
} from 'lucide-react';

interface CAPADrawerProps {
  finding: Finding | null;
  category?: Category;
  isOpen: boolean;
  onClose: () => void;
  onSave: (updatedFinding: Finding) => void;
}

export default function CAPADrawer({
  finding,
  category,
  isOpen,
  onClose,
  onSave,
}: CAPADrawerProps) {
  const [status, setStatus] = useState<'pending' | 'progress' | 'resolved'>('pending');
  const [responsible, setResponsible] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [actionPlan, setActionPlan] = useState('');
  const [notes, setNotes] = useState('');

  // PDF Evidence Attachments State
  const [attachments, setAttachments] = useState<PdfAttachment[]>([]);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  // AI Suggestion State
  const [aiLoading, setAiLoading] = useState(false);
  const [aiSuggestion, setAiSuggestion] = useState<string | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);

  // Sync state with selected finding
  useEffect(() => {
    if (finding) {
      setStatus(finding.status);
      setResponsible(finding.responsible || '');
      setDueDate(finding.dueDate || '');
      setActionPlan(finding.actionPlan || '');
      setNotes(finding.notes || '');
      setAttachments(finding.pdfEvidence || []);
      setUploadError(null);
      setAiSuggestion(null);
      setAiError(null);
    }
  }, [finding]);

  if (!isOpen || !finding) return null;

  // Handler for uploading PDF
  const handlePdfUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      setUploadError('กรุณาเลือกเฉพาะไฟล์ PDF เท่านั้น');
      return;
    }

    setUploading(true);
    setUploadError(null);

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

      const newAttachment: PdfAttachment = {
        name: data.name,
        filename: data.filename,
        url: data.url,
        size: data.size,
        uploadedAt: data.uploadedAt,
      };

      setAttachments((prev) => [...prev, newAttachment]);
    } catch (err: any) {
      console.error(err);
      setUploadError(err.message || 'ไม่สามารถอัปโหลดไฟล์ได้สำเร็จ');
    } finally {
      setUploading(false);
      // Reset input value
      e.target.value = '';
    }
  };

  const handleRemoveAttachment = (filenameToRemove: string) => {
    // Delete file from disk via backend API
    fetch(`/api/pdfs/${filenameToRemove}`, { method: 'DELETE' })
      .then((res) => {
        if (!res.ok) console.warn('Failed to delete file from server disk, but will remove from local list.');
      })
      .catch((err) => console.error('Delete error:', err));

    setAttachments((prev) => prev.filter((att) => att.filename !== filenameToRemove));
  };

  const handleSave = () => {
    const updatedFinding: Finding = {
      ...finding,
      status,
      responsible: responsible.trim() || undefined,
      dueDate: dueDate || undefined,
      actionPlan: actionPlan.trim() || undefined,
      notes: notes.trim() || undefined,
      pdfEvidence: attachments,
    };
    onSave(updatedFinding);
    onClose();
  };

  // Call the server API to generate CAPA suggestion via Gemini
  const generateAISuggestion = async () => {
    setAiLoading(true);
    setAiSuggestion(null);
    setAiError(null);

    try {
      const response = await fetch('/api/gemini/capa', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          findingText: finding.text,
          std: finding.std,
          clause: finding.clause,
          loc: finding.loc,
          code: finding.code,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'ไม่สามารถรับข้อมูลช่วยเหลือจาก AI ได้');
      }

      setAiSuggestion(data.text);
    } catch (err: any) {
      console.error(err);
      setAiError(err.message || 'เกิดข้อผิดพลาดในการรับข้อมูลแนะนำจาก AI');
    } finally {
      setAiLoading(false);
    }
  };

  const applyAiToPlan = () => {
    if (aiSuggestion) {
      // Clean up markdown headers for input field if needed, or use as is
      setActionPlan(aiSuggestion);
    }
  };

  // Quick helper to render AI response beautifully without external heavy Markdown packages
  const renderAiText = (text: string) => {
    return text.split('\n').map((line, idx) => {
      // Headers
      if (line.startsWith('### ')) {
        return <h4 key={idx} className="text-sm font-bold text-slate-800 mt-3 mb-1">{line.replace('### ', '')}</h4>;
      }
      if (line.startsWith('## ')) {
        return <h3 key={idx} className="text-base font-bold text-[#0E5E5C] mt-4 mb-1.5 border-b border-teal-100 pb-0.5">{line.replace('## ', '')}</h3>;
      }
      if (line.startsWith('# ')) {
        return <h2 key={idx} className="text-lg font-black text-[#093F3D] mt-5 mb-2">{line.replace('# ', '')}</h2>;
      }
      // Bold syntax in markdown **text**
      if (line.includes('**')) {
        const parts = line.split('**');
        return (
          <p key={idx} className="text-xs leading-relaxed text-slate-700 my-1 font-sans">
            {parts.map((part, pIdx) => pIdx % 2 === 1 ? <strong key={pIdx} className="font-bold text-slate-900">{part}</strong> : part)}
          </p>
        );
      }
      // Bullet lists
      if (line.startsWith('- ') || line.startsWith('* ')) {
        return (
          <li key={idx} className="ml-4 list-disc text-xs text-slate-600 my-0.5 leading-relaxed font-sans">
            {line.substring(2)}
          </li>
        );
      }
      return <p key={idx} className="text-xs text-slate-600 my-1 leading-relaxed font-sans">{line}</p>;
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-end overflow-hidden" aria-modal="true" role="dialog">
      {/* Background Overlay */}
      <div 
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity" 
        onClick={onClose}
      />

      {/* Sheet panel */}
      <div className="relative w-full max-w-2xl h-full bg-white shadow-2xl flex flex-col justify-between transition-transform duration-300">
        
        {/* Drawer Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#DCE6E5] bg-[#F4F7F5]">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              CAPA / CAR TRACKING & ASSISTANT
            </span>
            <h2 className="text-base font-bold text-slate-800 mt-0.5">
              จัดการแผนแก้ไขและป้องกัน (ข้อกำหนด {finding.clause})
            </h2>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200/60 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Drawer Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5 custom-scrollbar">
          
          {/* Finding Context Summary Box */}
          <div className="p-4 bg-[#EEF5F4]/30 border border-[#DCE6E5] rounded-xl">
            <div className="flex items-center gap-2 mb-2">
              <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                finding.code === 'NC' ? 'bg-[#FCE8E6] text-[#B3261E]' : finding.code === 'O' ? 'bg-[#FFF4E5] text-[#B45309]' : 'bg-[#F0F4F8] text-[#475569]'
              }`}>
                {finding.code}
              </span>
              <span className="text-xs font-semibold text-[#0E5E5C]">{finding.std}</span>
              <span className="text-slate-300">·</span>
              <span className="text-xs text-slate-500 font-medium">{finding.loc}</span>
            </div>
            <p className="text-xs text-slate-700 leading-relaxed font-medium">
              &ldquo;{finding.text}&rdquo;
            </p>
            {category && (
              <p className="text-[10px] text-slate-400 mt-2">
                หมวดหมู่: {category.icon} {category.name}
              </p>
            )}
          </div>

          {/* CAPA Form Fields */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wide text-slate-500 border-b border-[#DCE6E5] pb-1">
              ข้อมูลการปฏิบัติงานแก้ไขของห้องปฏิบัติการ
            </h3>

            {/* Status Segmented Buttons */}
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                สถานะการดําเนินการ
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(['pending', 'progress', 'resolved'] as const).map((s) => {
                  const label = s === 'pending' ? 'รอดำเนินการ' : s === 'progress' ? 'กำลังดำเนินการ' : 'แก้ไขเสร็จสิ้น';
                  const activeClass = 
                    s === 'pending' ? 'bg-[#FCE8E6] border-[#B3261E] text-[#B3261E] shadow-xs' : 
                    s === 'progress' ? 'bg-[#FFF4E5] border-[#B45309] text-[#B45309] shadow-xs' : 
                    'bg-[#EEF5F4] border-[#0E5E5C] text-[#0E5E5C] shadow-xs';
                  
                  return (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setStatus(s)}
                      className={`py-2 px-3 border text-xs font-bold rounded-lg transition-all text-center ${
                        status === s 
                          ? activeClass
                          : 'bg-white border-[#DCE6E5] text-slate-500 hover:bg-slate-50'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Row: Responsible & Target Date */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5 flex items-center gap-1">
                  <User className="w-3.5 h-3.5 text-slate-400" />
                  <span>ผู้รับผิดชอบหลัก (Responsible Person)</span>
                </label>
                <input
                  type="text"
                  value={responsible}
                  onChange={(e) => setResponsible(e.target.value)}
                  placeholder="เช่น ทนพ.หญิง รุ่งนภา, หัวหน้างาน..."
                  className="w-full text-xs px-3 py-2 border border-[#DCE6E5] rounded-lg focus:outline-hidden focus:border-[#0E5E5C] focus:ring-1 focus:ring-[#0E5E5C]/20 bg-slate-50/50"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5 flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  <span>กำหนดเสร็จสิ้น (Target Due Date)</span>
                </label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full text-xs px-3 py-2 border border-[#DCE6E5] rounded-lg focus:outline-hidden focus:border-[#0E5E5C] focus:ring-1 focus:ring-[#0E5E5C]/20 bg-slate-50/50"
                />
              </div>
            </div>

            {/* Action Plan Text Area */}
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5 flex items-center gap-1">
                <FileText className="w-3.5 h-3.5 text-slate-400" />
                <span>แผนการแก้ไขและการป้องกันป้องกันเกิดซ้ำ (CAPA Plan / Action Taken)</span>
              </label>
              <textarea
                rows={5}
                value={actionPlan}
                onChange={(e) => setActionPlan(e.target.value)}
                placeholder="ระบุรายละเอียดแผนการดำเนินงานแก้ไข ป้องกันการเกิดซ้ำ และหลักฐานอ้างอิง..."
                className="w-full text-xs px-3 py-2 border border-[#DCE6E5] rounded-lg focus:outline-hidden focus:border-[#0E5E5C] focus:ring-1 focus:ring-[#0E5E5C]/20 font-sans leading-relaxed bg-slate-50/50"
              />
            </div>

            {/* PDF Evidence Section */}
            <div className="bg-[#EEF5F4]/30 border border-[#DCE6E5] rounded-xl p-4 space-y-3">
              <div className="flex justify-between items-center">
                <label className="block text-xs font-bold text-slate-700 flex items-center gap-1.5">
                  <Paperclip className="w-4 h-4 text-[#0E5E5C]" />
                  <span>หลักฐานเอกสารแนบ PDF (PDF Evidence Attachments)</span>
                </label>
                <span className="text-[10px] text-slate-400 font-medium font-sans">สูงสุด 25MB ต่อไฟล์</span>
              </div>

              {/* Upload area */}
              <div className="flex flex-col gap-2">
                <label className="border-2 border-dashed border-[#DCE6E5] hover:border-[#0E5E5C]/60 rounded-xl p-4 text-center cursor-pointer transition-all bg-white hover:bg-[#EEF5F4]/10 flex flex-col items-center justify-center group relative">
                  <input
                    type="file"
                    accept=".pdf"
                    onChange={handlePdfUpload}
                    disabled={uploading}
                    className="absolute inset-0 opacity-0 cursor-pointer disabled:cursor-not-allowed"
                  />
                  {uploading ? (
                    <div className="flex flex-col items-center gap-1.5">
                      <Loader2 className="w-6 h-6 text-[#0E5E5C] animate-spin" />
                      <p className="text-xs font-bold text-[#0E5E5C]">กำลังอัปโหลดและประมวลผลไฟล์ PDF...</p>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center gap-1.5">
                      <UploadCloud className="w-6 h-6 text-[#0E5E5C] group-hover:scale-110 transition-transform" />
                      <p className="text-xs font-bold text-slate-700">คลิก หรือลากไฟล์ PDF เพื่ออัปโหลดเป็นหลักฐาน</p>
                      <p className="text-[10px] text-slate-400">ไฟล์ที่อัปโหลดจะถูกจัดเก็บในคลังเอกสาร Server</p>
                    </div>
                  )}
                </label>
                
                {uploadError && (
                  <p className="text-xs text-rose-600 font-semibold flex items-center gap-1">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>{uploadError}</span>
                  </p>
                )}
              </div>

              {/* Uploaded attachments list */}
              {attachments.length > 0 ? (
                <div className="space-y-2 pt-1">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">เอกสารที่แนบในแผนแก้ไขแล้ว ({attachments.length}):</p>
                  <div className="max-h-[150px] overflow-y-auto space-y-1.5 pr-1 custom-scrollbar">
                    {attachments.map((att) => (
                      <div key={att.filename} className="flex items-center justify-between p-2.5 bg-white border border-[#DCE6E5] rounded-lg text-xs hover:border-[#0E5E5C]/30 transition-all">
                        <div className="flex items-center gap-2 overflow-hidden mr-2">
                          <div className="p-1 bg-rose-50 text-rose-700 rounded-sm font-mono text-[9px] font-bold">
                            PDF
                          </div>
                          <div className="truncate">
                            <p className="font-semibold text-slate-700 truncate" title={att.name}>{att.name}</p>
                            <p className="text-[10px] text-slate-400 font-mono mt-0.5">{att.size} • อัปโหลดเมื่อ {att.uploadedAt}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <a
                            href={att.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1.5 text-[#0E5E5C] hover:bg-[#EEF5F4] rounded-lg transition-colors cursor-pointer"
                            title="ดูเอกสารแนบ"
                          >
                            <Eye className="w-4 h-4" />
                          </a>
                          <button
                            type="button"
                            onClick={() => handleRemoveAttachment(att.filename)}
                            className="p-1.5 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                            title="ลบเอกสารแนบ"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="text-center py-2 text-[11px] text-slate-400 italic font-sans">
                  ยังไม่มีการอัปโหลดไฟล์เอกสารหลักฐานแนบสำหรับ CAR/CAPA ข้อนี้
                </div>
              )}
            </div>

            {/* Additional Notes */}
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5 flex items-center gap-1">
                <Activity className="w-3.5 h-3.5 text-slate-400" />
                <span>บันทึกติดตามเพิ่มเติม (Follow-up Notes / Auditeer Remarks)</span>
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="บันทึกข้อคิดเห็นของผู้ตรวจทาน หรือความคืบหน้าเพิ่มเติม..."
                className="w-full text-xs px-3 py-2 border border-[#DCE6E5] rounded-lg focus:outline-hidden focus:border-[#0E5E5C] focus:ring-1 focus:ring-[#0E5E5C]/20 font-sans bg-slate-50/50"
              />
            </div>
          </div>

          {/* AI CAPA Assistant Panel */}
          <div className="border border-[#DCE6E5] rounded-2xl overflow-hidden shadow-xs">
            <div className="bg-gradient-to-r from-[#093F3D] to-[#0E5E5C] px-4 py-3 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-300 animate-pulse" />
                <span className="text-xs font-bold">AI แนะนำแนวทางแก้ไขตามมาตรฐานสากล</span>
              </div>
              <button
                type="button"
                onClick={generateAISuggestion}
                disabled={aiLoading}
                className="text-[11px] font-bold bg-white text-[#0E5E5C] hover:bg-teal-50 border-0 px-2.5 py-1.5 rounded-md transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer flex items-center gap-1"
              >
                {aiLoading ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>กำลังวิเคราะห์...</span>
                  </>
                ) : (
                  <>
                    <span>ประมวลผลด้วย AI</span>
                  </>
                )}
              </button>
            </div>

            <div className="p-4 bg-[#F2F7F6]">
              {aiLoading && (
                <div className="py-8 flex flex-col items-center justify-center text-center">
                  <Loader2 className="w-8 h-8 text-[#0E5E5C] animate-spin mb-2" />
                  <p className="text-xs font-semibold text-[#0E5E5C]">ระบบกำลังอ้างอิงข้อกำหนด ISO และสร้างโครงร่าง CAPA ที่เหมาะสม...</p>
                  <p className="text-[10px] text-slate-500 mt-1 font-sans">ใช้เวลาประมาณ 5-10 วินาที</p>
                </div>
              )}

              {aiError && (
                <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-lg flex gap-2 items-start">
                  <AlertTriangle className="w-4 h-4 text-rose-500 flex-shrink-0 mt-0.5" />
                  <div className="text-xs font-sans">
                    <p className="font-bold">เกิดข้อผิดพลาด</p>
                    <p className="mt-0.5">{aiError}</p>
                  </div>
                </div>
              )}

              {aiSuggestion && (
                <div className="space-y-3">
                  <div className="max-h-[350px] overflow-y-auto bg-white border border-[#DCE6E5] rounded-xl p-4 shadow-inner custom-scrollbar space-y-1">
                    {renderAiText(aiSuggestion)}
                  </div>
                  
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={applyAiToPlan}
                      className="text-xs font-bold text-white bg-[#0E5E5C] hover:bg-[#093F3D] px-3.5 py-2 rounded-lg flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer"
                    >
                      <CheckCircle2 className="w-4 h-4 text-emerald-300" />
                      <span>นำข้อเสนอนี้ไปวางในช่องแผนงาน CAPA</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}

              {!aiLoading && !aiSuggestion && !aiError && (
                <div className="text-center py-4 text-slate-500">
                  <p className="text-xs">คลิกปุ่ม <strong className="text-[#0E5E5C]">ประมวลผลด้วย AI</strong> เพื่อให้ Gemini 3.5 Flash เสนอแนวทางแก้ไขด่วน, การวิเคราะห์สาเหตุ (RCA), และวิธีปิดประเด็นตามมาตรฐาน ISO</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Drawer Footer Actions */}
        <div className="px-5 py-4 border-t border-[#DCE6E5] bg-[#F4F7F5] flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800 bg-white border border-[#DCE6E5] rounded-lg hover:bg-slate-50 transition-all cursor-pointer"
          >
            ยกเลิก
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="px-4 py-2 text-xs font-bold text-white bg-[#0E5E5C] hover:bg-[#093F3D] rounded-lg shadow-sm transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <CheckCircle2 className="w-4 h-4 text-teal-200" />
            <span>บันทึกความก้าวหน้า CAPA</span>
          </button>
        </div>
      </div>
    </div>
  );
}
