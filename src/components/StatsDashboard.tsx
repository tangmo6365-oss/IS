import React from 'react';
import { Finding, Category } from '../types';

interface StatsDashboardProps {
  findings: Finding[];
  categories: Category[];
  onSelectCategory: (catId: string | null) => void;
  selectedCategory: string | null;
}

export default function StatsDashboard({
  findings,
  categories,
  onSelectCategory,
  selectedCategory,
}: StatsDashboardProps) {
  // Calculate stats
  const totalCount = findings.length;
  const ncCount = findings.filter(f => f.code === 'NC').length;
  const oCount = findings.filter(f => f.code === 'O').length;
  const cCount = findings.filter(f => f.code === 'C').length;

  const resolvedCount = findings.filter(f => f.status === 'resolved').length;
  const progressCount = findings.filter(f => f.status === 'progress').length;
  const pendingCount = findings.filter(f => f.status === 'pending').length;

  const resolvedPercentage = totalCount > 0 ? Math.round((resolvedCount / totalCount) * 100) : 0;
  const progressPercentage = totalCount > 0 ? Math.round((progressCount / totalCount) * 100) : 0;
  const pendingPercentage = totalCount > 0 ? Math.round((pendingCount / totalCount) * 100) : 0;

  // Findings count by category
  const categoryCounts = categories.map(cat => {
    const catFindings = findings.filter(f => f.cat === cat.id);
    return {
      ...cat,
      total: catFindings.length,
      nc: catFindings.filter(f => f.code === 'NC').length,
      o: catFindings.filter(f => f.code === 'O').length,
      c: catFindings.filter(f => f.code === 'C').length,
    };
  }).sort((a, b) => b.total - a.total); // Sort by highest number of findings first

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8" id="stats-dashboard">
      {/* Visual Progress Card */}
      <div className="bg-white rounded-2xl p-5 border border-[#DCE6E5] shadow-sm flex flex-col justify-between">
        <div>
          <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-3">
            สถานะภาพรวมการแก้ไข CAR/CAPA
          </h3>
          <div className="flex items-baseline gap-2 mb-1">
            <span className="text-4xl font-extrabold font-serif text-[#0E5E5C]">{resolvedPercentage}%</span>
            <span className="text-sm text-slate-500">เสร็จสิ้น ({resolvedCount} จาก {totalCount} ข้อ)</span>
          </div>
          
          {/* Multi-segment Progress Bar */}
          <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden flex my-4">
            <div 
              className="bg-[#0E5E5C] h-full transition-all duration-500" 
              style={{ width: `${resolvedPercentage}%` }}
              title={`แก้ไขแล้ว: ${resolvedPercentage}%`}
            />
            <div 
              className="bg-amber-500 h-full transition-all duration-500" 
              style={{ width: `${progressPercentage}%` }}
              title={`กำลังดำเนินการ: ${progressPercentage}%`}
            />
            <div 
              className="bg-rose-500 h-full transition-all duration-500" 
              style={{ width: `${pendingPercentage}%` }}
              title={`รอดำเนินการ: ${pendingPercentage}%`}
            />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100 text-xs">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#0E5E5C]" />
            <div>
              <p className="font-semibold text-slate-800">{resolvedCount} ข้อ</p>
              <p className="text-slate-500">แก้ไขเสร็จสิ้น</p>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
            <div>
              <p className="font-semibold text-slate-800">{progressCount} ข้อ</p>
              <p className="text-slate-500">กำลังดำเนินการ</p>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
            <div>
              <p className="font-semibold text-slate-800">{pendingCount} ข้อ</p>
              <p className="text-slate-500">รอดำเนินการ</p>
            </div>
          </div>
        </div>
      </div>

      {/* Severity Cards Grid */}
      <div className="grid grid-cols-2 gap-4 lg:col-span-2">
        <div className="bg-white rounded-2xl p-4 border border-[#DCE6E5] border-l-4 border-l-[#B3402B] shadow-sm flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <span className="text-xs font-semibold text-[#B3261E] bg-[#FCE8E6] px-2 py-0.5 rounded-md">NC</span>
            <span className="text-xs text-rose-500 font-medium">ไม่สอดคล้องข้อกำหนด</span>
          </div>
          <div className="mt-4">
            <span className="text-4xl font-black font-serif text-[#B3402B]">{ncCount}</span>
            <p className="text-xs text-slate-500 mt-1">ประเด็นเร่งด่วนที่ต้องมี CAPA และปิดประเด็นตามกำหนดเวลา</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-[#DCE6E5] border-l-4 border-l-[#C98A1D] shadow-sm flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <span className="text-xs font-semibold text-[#B45309] bg-[#FFF4E5] px-2 py-0.5 rounded-md">O</span>
            <span className="text-xs text-amber-500 font-medium">ข้อสังเกต</span>
          </div>
          <div className="mt-4">
            <span className="text-4xl font-black font-serif text-[#C98A1D]">{oCount}</span>
            <p className="text-xs text-slate-500 mt-1">ประเด็นเฝ้าระวังที่อาจกลายเป็น NC ได้ในอนาคต</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-[#DCE6E5] border-l-4 border-l-[#6B7280] shadow-sm flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <span className="text-xs font-semibold text-[#475569] bg-[#F0F4F8] px-2 py-0.5 rounded-md">C</span>
            <span className="text-xs text-slate-500 font-medium">ข้อเสนอแนะ</span>
          </div>
          <div className="mt-4">
            <span className="text-4xl font-black font-serif text-[#6B7280]">{cCount}</span>
            <p className="text-xs text-slate-500 mt-1">แนวทางการพัฒนาเพิ่มเติมเพื่อความสมบูรณ์แบบของระบบ</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-[#DCE6E5] border-l-4 border-l-[#0E5E5C] bg-gradient-to-tr from-teal-50/20 to-white shadow-sm flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <span className="text-xs font-semibold text-[#0E5E5C] bg-[#EEF5F4] px-2 py-0.5 rounded-md">TOTAL</span>
            <span className="text-xs text-[#0E5E5C] font-medium">ประเด็นทั้งหมด</span>
          </div>
          <div className="mt-4">
            <span className="text-4xl font-black font-serif text-[#0E5E5C]">{totalCount}</span>
            <p className="text-xs text-slate-500 mt-1">สรุปการตรวจประเมินคุณภาพห้องปฏิบัติการร่วม 2 มาตรฐาน</p>
          </div>
        </div>
      </div>

      {/* Categories Breakdown Dashboard Widget */}
      <div className="bg-white rounded-2xl p-5 border border-[#DCE6E5] shadow-sm lg:col-span-3">
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2 mb-4">
          <div>
            <h3 className="text-sm font-semibold text-slate-800">สรุปจำนวนข้อบกพร่องตามหมวดหมู่ปฏิบัติงาน</h3>
            <p className="text-xs text-slate-500">คลิกที่หมวดหมู่เพื่อกรองผลลัพธ์ในรายการด้านล่าง</p>
          </div>
          {selectedCategory && (
            <button
              onClick={() => onSelectCategory(null)}
              className="text-xs text-[#0E5E5C] hover:underline font-medium self-start sm:self-center"
            >
              ล้างการกรองหมวดหมู่ (แสดงทั้งหมด)
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-x-6 gap-y-3.5 max-h-[280px] overflow-y-auto pr-2 custom-scrollbar">
          {categoryCounts.map(cat => {
            const isSelected = selectedCategory === cat.id;
            const percentageOfTotal = totalCount > 0 ? (cat.total / totalCount) * 100 : 0;
            
            return (
              <button
                key={cat.id}
                onClick={() => onSelectCategory(isSelected ? null : cat.id)}
                className={`text-left p-2 rounded-xl transition-all border ${
                  isSelected 
                    ? 'bg-[#EEF5F4] border-[#0E5E5C] shadow-sm' 
                    : 'bg-slate-50/50 hover:bg-slate-50 border-transparent hover:border-[#DCE6E5]'
                }`}
              >
                <div className="flex justify-between items-center mb-1 text-xs">
                  <div className="flex items-center gap-1.5 font-medium text-slate-800">
                    <span className="text-sm">{cat.icon}</span>
                    <span className="truncate max-w-[170px]">{cat.name}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="font-bold text-slate-700">{cat.total}</span>
                    <span className="text-slate-400">ข้อ</span>
                  </div>
                </div>

                {/* Progress Bar of Severity breakdown inside category */}
                <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden flex">
                  {cat.total > 0 ? (
                    <>
                      <div 
                        className="bg-[#B3402B] h-full" 
                        style={{ width: `${(cat.nc / cat.total) * 100}%` }}
                      />
                      <div 
                        className="bg-[#C98A1D] h-full" 
                        style={{ width: `${(cat.o / cat.total) * 100}%` }}
                      />
                      <div 
                        className="bg-[#6B7280] h-full" 
                        style={{ width: `${(cat.c / cat.total) * 100}%` }}
                      />
                    </>
                  ) : (
                    <div className="bg-slate-200 w-full h-full" />
                  )}
                </div>

                {/* Badges footer */}
                <div className="flex gap-1.5 mt-1.5 text-[10px]">
                  {cat.nc > 0 && <span className="text-[#B3261E] font-semibold bg-[#FCE8E6] px-1 rounded">NC: {cat.nc}</span>}
                  {cat.o > 0 && <span className="text-[#B45309] font-semibold bg-[#FFF4E5] px-1 rounded">O: {cat.o}</span>}
                  {cat.c > 0 && <span className="text-[#475569] font-semibold bg-[#F0F4F8] px-1 rounded">C: {cat.c}</span>}
                  {cat.total === 0 && <span className="text-slate-400 italic">ไม่มีข้อบกพร่อง</span>}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
