import React from 'react';
import { Finding, Category } from '../types';
import { 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  Edit3, 
  Sparkles, 
  MapPin, 
  BookOpen, 
  User, 
  Calendar 
} from 'lucide-react';

interface FindingCardProps {
  key?: string;
  finding: Finding;
  category?: Category;
  onEditCAPA: (finding: Finding) => void;
  onToggleStatus: (findingId: string) => void;
}

export default function FindingCard({
  finding,
  category,
  onEditCAPA,
  onToggleStatus,
}: FindingCardProps) {
  
  // Custom styling depending on severity code
  const codeConfig = {
    NC: {
      bg: 'bg-[#FCE8E6] border-[#FCE8E6] text-[#B3261E]',
      badgeBg: 'bg-[#B3261E] text-white',
      badgeBorder: 'border-[#B3261E]',
      text: 'NC — ไม่สอดคล้อง',
    },
    O: {
      bg: 'bg-[#FFF4E5] border-[#FFF4E5] text-[#B45309]',
      badgeBg: 'bg-[#B45309] text-white',
      badgeBorder: 'border-[#B45309]',
      text: 'O — ข้อสังเกต',
    },
    C: {
      bg: 'bg-[#F0F4F8] border-[#F0F4F8] text-[#475569]',
      badgeBg: 'bg-[#475569] text-white',
      badgeBorder: 'border-[#475569]',
      text: 'C — ข้อแนะนำ/Comment',
    },
  };

  const statusConfig = {
    pending: {
      bg: 'bg-rose-50 text-rose-700 border-rose-200',
      icon: <AlertCircle className="w-4 h-4 text-rose-500" />,
      label: 'รอดำเนินการ',
    },
    progress: {
      bg: 'bg-amber-50 text-amber-700 border-amber-200',
      icon: <Clock className="w-4 h-4 text-amber-500 animate-pulse" />,
      label: 'กำลังดำเนินการ',
    },
    resolved: {
      bg: 'bg-teal-50 text-teal-800 border-teal-200',
      icon: <CheckCircle2 className="w-4 h-4 text-[#0E5E5C]" />,
      label: 'แก้ไขเสร็จสิ้น',
    }
  };

  const config = codeConfig[finding.code];
  const currentStatus = statusConfig[finding.status];

  // Simple formatting helper for date
  const formatDate = (dateStr?: string) => {
    if (!dateStr) return '';
    try {
      const parts = dateStr.split('-');
      if (parts.length === 3) {
        const monthsThai = [
          'ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.',
          'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'
        ];
        const yearThai = parseInt(parts[0]) + 543;
        const monthThai = monthsThai[parseInt(parts[1]) - 1];
        return `${parseInt(parts[2])} ${monthThai} ${yearThai}`;
      }
      return dateStr;
    } catch {
      return dateStr;
    }
  };

  return (
    <div 
      className={`group bg-white rounded-xl border border-[#DCE6E5] hover:border-[#0E5E5C]/40 transition-all duration-200 hover:shadow-md p-4 md:p-5 flex flex-col justify-between ${
        finding.status === 'resolved' ? 'bg-slate-50/40 opacity-85' : ''
      }`}
      id={`finding-card-${finding.id}`}
    >
      <div>
        {/* Header Metadata Section */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            {/* Severity tag */}
            <span className={`text-[11px] font-bold px-2 py-0.5 rounded-md border ${config.bg}`}>
              {finding.code}
            </span>
            
            {/* Standard and Clause */}
            <span className="flex items-center gap-1 text-[11px] font-semibold text-slate-500">
              <BookOpen className="w-3.5 h-3.5 text-slate-400" />
              <span>{finding.std}</span>
              <span className="text-slate-300">·</span>
              <span className="text-[#0E5E5C] font-mono font-bold bg-[#EEF5F4] px-1.5 py-0.2 rounded">
                ข้อกำหนด {finding.clause}
              </span>
            </span>
          </div>

          {/* Quick status Toggle */}
          <button
            onClick={() => onToggleStatus(finding.id)}
            title="คลิกเพื่อสลับสถานะอย่างรวดเร็ว"
            className={`flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-full border transition-all cursor-pointer ${currentStatus.bg}`}
          >
            {currentStatus.icon}
            <span>{currentStatus.label}</span>
          </button>
        </div>

        {/* Audit Finding Description */}
        <div className="py-3.5">
          <p className="text-sm font-medium text-slate-800 leading-relaxed font-sans">
            {finding.text}
          </p>
        </div>
      </div>

      {/* Footer Details Section */}
      <div className="pt-3 border-t border-slate-100/75 mt-auto text-xs">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          {/* Location details */}
          <div className="flex flex-col gap-1 text-slate-500 max-w-full sm:max-w-[70%]">
            <div className="flex items-center gap-1.5 text-slate-600 font-medium">
              <MapPin className="w-3.5 h-3.5 text-rose-500 flex-shrink-0" />
              <span className="truncate">{finding.loc}</span>
            </div>
            {category && (
              <span className="text-[10.5px] text-slate-400 pl-5">
                หมวดหมู่: {category.icon} {category.name}
              </span>
            )}
          </div>

          {/* CAPA Progress Indicator summary */}
          <div className="flex items-center gap-2 w-full sm:w-auto justify-between sm:justify-end">
            <div className="flex flex-col items-end text-right text-[11px]">
              {finding.responsible ? (
                <div className="flex items-center gap-1 text-slate-600 font-medium">
                  <User className="w-3 h-3 text-[#0E5E5C]" />
                  <span>{finding.responsible}</span>
                </div>
              ) : (
                <span className="text-slate-400 italic">ไม่ได้ระบุผู้รับผิดชอบ</span>
              )}

              {finding.dueDate && (
                <div className="flex items-center gap-1 text-slate-400 mt-0.5">
                  <Calendar className="w-3 h-3" />
                  <span>เดดไลน์: {formatDate(finding.dueDate)}</span>
                </div>
              )}
            </div>

            {/* Edit / View CAPA button */}
            <button
              onClick={() => onEditCAPA(finding)}
              className="flex items-center justify-center gap-1 px-3 py-1.5 bg-slate-100 hover:bg-[#EEF5F4] hover:text-[#0E5E5C] rounded-lg text-slate-600 font-medium transition-colors"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>CAPA</span>
            </button>
          </div>
        </div>

        {/* Action plan summary if exists */}
        {finding.actionPlan && (
          <div className="mt-3 p-2 bg-emerald-50/50 border border-emerald-100 rounded-lg text-[11px] text-slate-600">
            <p className="font-semibold text-emerald-800 flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3 text-emerald-600" />
              แผนงานปฏิบัติการแก้ไข (CAPA Plan)
            </p>
            <p className="mt-0.5 line-clamp-2 italic">{finding.actionPlan}</p>
          </div>
        )}

        {/* PDF attachments list if exists */}
        {finding.pdfEvidence && finding.pdfEvidence.length > 0 && (
          <div className="mt-2.5 flex flex-wrap gap-1.5 items-center">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-0.5 mr-0.5">
              <span className="inline-block w-1.5 h-1.5 bg-[#B3261E] rounded-full"></span>
              หลักฐานเอกสาร ({finding.pdfEvidence.length}):
            </span>
            {finding.pdfEvidence.map((pdf, idx) => (
              <a
                key={pdf.filename || idx}
                href={pdf.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()} // Prevent drawer from opening when clicking attachment
                className="inline-flex items-center gap-1 px-2 py-0.5 bg-slate-50 border border-[#DCE6E5] hover:border-[#0E5E5C]/40 rounded text-[10.5px] text-[#0E5E5C] hover:bg-[#EEF5F4] transition-all font-medium font-sans max-w-[150px]"
                title={pdf.name}
              >
                <span className="text-[9px] font-bold bg-[#FCE8E6] text-[#B3261E] px-1 rounded-xs">PDF</span>
                <span className="truncate">{pdf.name}</span>
              </a>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
