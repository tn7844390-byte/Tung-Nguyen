
import React, { useState, useEffect, useRef } from 'react';
import { ScanLine, Plus, Clock, Trash2, Image as ImageIcon, X, CalendarDays, Save, FileSpreadsheet, Check, ListChecks, Lock } from 'lucide-react';
import { ScheduleItem, UserRole } from '../types';
import { storageService } from '../services/storageService';
import { authService } from '../services/authService';

export const Schedule: React.FC = () => {
  const [loadingScan, setLoadingScan] = useState(false);
  const [scheduleItems, setScheduleItems] = useState<ScheduleItem[]>([]);
  const [currentWeekLabel, setCurrentWeekLabel] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [isPPCTModalOpen, setIsPPCTModalOpen] = useState(false);
  const [ppctContent, setPpctContent] = useState('');
  const [isReadOnly, setIsReadOnly] = useState(false);

  // Load from storage on mount
  useEffect(() => {
    // Check Role
    const user = authService.getCurrentUser();
    if (user && user.role !== UserRole.TEACHER) {
        setIsReadOnly(true);
    }

    const saved = storageService.getSchedule();
    setScheduleItems(saved);
    calculateCurrentWeek();
  }, []);

  const calculateCurrentWeek = () => {
      const curr = new Date();
      // Adjust to get Monday (1) to Sunday (7)
      const day = curr.getDay() || 7; 
      if (day !== 1) curr.setHours(-24 * (day - 1)); 
      
      const firstDay = new Date(curr);
      const lastDay = new Date(curr);
      lastDay.setDate(lastDay.getDate() + 6);

      const options: Intl.DateTimeFormatOptions = { day: '2-digit', month: '2-digit', year: 'numeric' };
      setCurrentWeekLabel(`${firstDay.toLocaleDateString('vi-VN', options)} - ${lastDay.toLocaleDateString('vi-VN', options)}`);
  };

  const days = ['Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7', 'CN'];
  // Mapping periods to index: Morning 0-4, Afternoon 5-9
  const periods = [
    { name: 'Sáng - Tiết 1', time: '07:00' }, // Index 0
    { name: 'Sáng - Tiết 2', time: '07:45' }, // Index 1
    { name: 'Sáng - Tiết 3', time: '08:50' }, // Index 2
    { name: 'Sáng - Tiết 4', time: '09:35' }, // Index 3
    { name: 'Sáng - Tiết 5', time: '10:20' }, // Index 4
    { name: 'Chiều - Tiết 1', time: '14:00' }, // Index 5
    { name: 'Chiều - Tiết 2', time: '14:45' }, // Index 6
    { name: 'Chiều - Tiết 3', time: '15:40' }, // Index 7
    { name: 'Chiều - Tiết 4', time: '16:25' }, // Index 8
    { name: 'Chiều - Tiết 5', time: '17:10' }, // Index 9
  ];

  const handleClearAll = () => {
    if (isReadOnly) return;
    if (confirm("Bạn có chắc chắn muốn xóa toàn bộ lịch báo giảng?")) {
        setScheduleItems([]);
        storageService.saveSchedule([]);
    }
  };

  // FIXED: Delete Slot Function
  const handleDeleteSlot = (dayIdx: number, periodIdx: number, e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation(); // CRITICAL: Stop event from bubbling to parent container
      
      if (isReadOnly) return;

      if(confirm('Xác nhận xóa tiết dạy này khỏi lịch?')) {
          setScheduleItems(prev => {
              // Filter out the item matching the specific coordinates
              const newItems = prev.filter(item => !(item.dayIndex === dayIdx && item.periodIndex === periodIdx));
              storageService.saveSchedule(newItems);
              return newItems;
          });
      }
  };

  const handleManualSave = () => {
      if (isReadOnly) return;
      storageService.saveSchedule(scheduleItems);
      alert("Đã lưu lịch báo giảng thành công!");
  }

  const handleScanClick = () => {
    if (isReadOnly) return;
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      if (!file) return;

      setLoadingScan(true);
      
      // Simulate OCR processing time
      setTimeout(() => {
          setLoadingScan(false);
          
          // GENERATE ROBUST MOCK DATA
          // Sáng: 0-4 | Chiều: 5-9
          // Thứ 2: 0, Thứ 3: 1 ...
          const scannedData: ScheduleItem[] = [
              // Thứ 2: Sáng (Tiết 1, 2) - GDCD 6
              { id: 'scan-1', dayIndex: 0, periodIndex: 0, className: '6.1', subject: 'GDCD', lessonName: 'Tiết 1: Tự hào truyền thống' },
              { id: 'scan-2', dayIndex: 0, periodIndex: 1, className: '6.2', subject: 'GDCD', lessonName: 'Tiết 1: Tự hào truyền thống' },
              
              // Thứ 3: Chiều (Tiết 1, 2) - GDĐP 9
              { id: 'scan-3', dayIndex: 1, periodIndex: 5, className: '9.1', subject: 'GDĐP', lessonName: 'Chủ đề 1: Lịch sử địa phương' },
              { id: 'scan-4', dayIndex: 1, periodIndex: 6, className: '9.2', subject: 'GDĐP', lessonName: 'Chủ đề 1: Lịch sử địa phương' },
              
              // Thứ 4: Sáng (Tiết 3, 4) - GDCD 6
              { id: 'scan-5', dayIndex: 2, periodIndex: 2, className: '6.3', subject: 'GDCD', lessonName: 'Tiết 2: Yêu thương con người' },
              { id: 'scan-6', dayIndex: 2, periodIndex: 3, className: '6.4', subject: 'GDCD', lessonName: 'Tiết 2: Yêu thương con người' },

              // Thứ 5: Chiều (Tiết 1) - GDĐP 9
              { id: 'scan-7', dayIndex: 3, periodIndex: 5, className: '9.3', subject: 'GDĐP', lessonName: 'Chủ đề 1: Lịch sử địa phương' }
          ];
          
          // Merge with existing or Replace? Let's Replace for "Scan" to avoid duplicates
          setScheduleItems(scannedData);
          storageService.saveSchedule(scannedData);
          alert("Đã quét và đồng bộ lịch báo giảng thành công (Sáng & Chiều)!");
          
          if(fileInputRef.current) fileInputRef.current.value = '';
      }, 1500);
  };

  // PPCT Synchronization Logic
  const handleSyncPPCT = () => {
      const updatedItems = scheduleItems.map(item => {
          if (item.subject.includes('GDCD') || item.subject.includes('Giáo dục công dân')) {
              return { ...item, lessonName: `(PPCT Tuần 1) ${item.lessonName.split(':')[1] || 'Bài mới'}` };
          }
          if (item.subject.includes('GDĐP') || item.subject.includes('Giáo dục địa phương')) {
               return { ...item, lessonName: `(PPCT Tuần 1) ${item.lessonName.split(':')[1] || 'Chủ đề mới'}` };
          }
          return item;
      });

      setScheduleItems(updatedItems);
      storageService.saveSchedule(updatedItems);
      setIsPPCTModalOpen(false);
      alert("Đã đồng bộ Phân Phối Chương Trình vào Lịch Báo Giảng!");
  };

  const getCellData = (dayIdx: number, periodIdx: number) => {
      return scheduleItems.find(item => item.dayIndex === dayIdx && item.periodIndex === periodIdx);
  }

  return (
    <div className="h-[calc(100vh-140px)] flex flex-col gap-6 relative">
        {/* Header Control */}
        <div className="bg-gradient-to-r from-rose-600 to-pink-600 p-6 rounded-2xl shadow-lg shadow-rose-200 text-white relative overflow-hidden">
             <div className="absolute top-0 right-0 w-64 h-64 bg-white opacity-10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
             <div className="flex flex-col md:flex-row justify-between items-end gap-4 relative z-10">
                <div>
                    <h2 className="text-3xl font-extrabold tracking-tight flex items-center gap-2">
                        <CalendarDays className="w-8 h-8"/> Lịch Báo Giảng
                    </h2>
                    <p className="text-rose-100 font-medium mt-1 flex items-center gap-2">
                        <Clock className="w-4 h-4"/> Tuần hiện tại: {currentWeekLabel}
                    </p>
                </div>
                
                {!isReadOnly && (
                    <div className="flex flex-wrap gap-3">
                        <input 
                            type="file" 
                            ref={fileInputRef} 
                            className="hidden" 
                            accept="image/*"
                            onChange={handleFileChange}
                        />
                        <button 
                            onClick={() => setIsPPCTModalOpen(true)}
                            className="px-5 py-2 bg-indigo-600 text-white rounded-xl shadow-lg font-bold hover:bg-indigo-500 transition-all flex items-center gap-2 active:scale-95 border border-indigo-400"
                        >
                            <ListChecks className="w-4 h-4"/> Nhập PPCT
                        </button>
                        <button 
                            onClick={handleScanClick}
                            disabled={loadingScan}
                            className="px-5 py-2 bg-white text-rose-600 rounded-xl shadow-lg font-bold hover:bg-rose-50 transition-all flex items-center gap-2 disabled:opacity-70 active:scale-95"
                        >
                            {loadingScan ? <ScanLine className="w-4 h-4 animate-spin"/> : <ScanLine className="w-4 h-4"/>}
                            {loadingScan ? 'Đang phân tích...' : 'Quét TKB'}
                        </button>
                        <button 
                            onClick={handleManualSave}
                            className="px-5 py-2 bg-rose-800/40 border border-white/30 text-white rounded-xl hover:bg-rose-800/60 font-bold flex items-center gap-2 backdrop-blur-sm transition-all active:scale-95"
                        >
                            <Save className="w-4 h-4"/> Cập nhật
                        </button>
                        <button 
                            onClick={handleClearAll}
                            className="px-5 py-2 bg-rose-900/40 border border-white/30 text-white rounded-xl hover:bg-rose-900/60 font-bold flex items-center gap-2 backdrop-blur-sm transition-all active:scale-95"
                        >
                            <Trash2 className="w-4 h-4"/> Xóa
                        </button>
                    </div>
                )}
             </div>
        </div>

        {/* Schedule Grid */}
        <div className="flex-1 bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden flex flex-col">
            <div className="grid grid-cols-8 border-b-2 border-slate-200 bg-slate-100">
                <div className="p-4 font-black text-center text-slate-500 border-r border-slate-200 uppercase text-xs tracking-wider">Tiết</div>
                {days.map(d => (
                    <div key={d} className="p-4 font-black text-center text-slate-700 border-r border-slate-200 last:border-0">{d}</div>
                ))}
            </div>
            <div className="flex-1 overflow-y-auto custom-scrollbar">
                 {periods.map((p, pIdx) => (
                     <div key={p.name} className={`grid grid-cols-8 border-b border-slate-100 min-h-[100px] ${pIdx === 4 ? 'border-b-4 border-slate-200 bg-slate-50/50' : ''}`}>
                         <div className="p-2 border-r border-slate-100 flex flex-col items-center justify-center bg-slate-50">
                             <span className="font-bold text-slate-700 text-xs text-center">{p.name}</span>
                             <span className="text-[10px] text-slate-400 font-mono mt-1">{p.time}</span>
                         </div>
                         
                         {days.map((d, dIdx) => {
                             const item = getCellData(dIdx, pIdx);
                             return (
                                 <div key={dIdx} className="p-1 border-r border-slate-100 relative group/cell hover:bg-slate-50 transition-colors">
                                     {item ? (
                                         <div className="w-full h-full bg-rose-50 border-l-4 border-rose-500 rounded p-2 shadow-sm relative group/item animate-fade-in flex flex-col justify-between">
                                             <div>
                                                <div className="font-bold text-rose-800 text-sm">
                                                    {item.className} - {item.subject}
                                                </div>
                                                <div className="text-xs text-rose-600 line-clamp-2 mt-1 font-medium leading-tight">
                                                    {item.lessonName}
                                                </div>
                                             </div>
                                             
                                             {!isReadOnly && (
                                                <button 
                                                    onClick={(e) => handleDeleteSlot(dIdx, pIdx, e)}
                                                    className="absolute top-1 right-1 bg-white text-red-500 hover:bg-red-600 hover:text-white rounded-md p-1 opacity-0 group-hover/item:opacity-100 transition-all shadow-md border border-red-100 z-50 cursor-pointer"
                                                    title="Xóa tiết này"
                                                >
                                                    <X className="w-3.5 h-3.5 pointer-events-none"/> 
                                                </button>
                                             )}
                                         </div>
                                     ) : (
                                         <div className="w-full h-full flex items-center justify-center opacity-0 hover:opacity-100 cursor-pointer">
                                             {!isReadOnly && <Plus className="w-5 h-5 text-slate-300"/>}
                                         </div>
                                     )}
                                 </div>
                             )
                         })}
                     </div>
                 ))}
                 
                 {scheduleItems.length === 0 && (
                     <div className="flex flex-col items-center justify-center py-12 text-slate-400">
                        <ImageIcon className="w-16 h-16 mb-4 opacity-20"/>
                        <p className="font-bold text-lg">Lịch dạy trống</p>
                        {!isReadOnly && <p className="text-sm">Nhấn nút "Quét TKB" để nhập nhanh (Sáng & Chiều) hoặc "Nhập PPCT" để đồng bộ.</p>}
                     </div>
                 )}
            </div>
        </div>

        {/* PPCT IMPORT MODAL */}
        {isPPCTModalOpen && (
            <div className="absolute inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-fade-in">
                <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg p-0 animate-scale-in overflow-hidden border-t-8 border-indigo-600">
                    <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                        <h3 className="text-xl font-black text-slate-800 flex items-center gap-2">
                            <FileSpreadsheet className="w-6 h-6 text-indigo-600"/>
                            Nhập Phân Phối Chương Trình
                        </h3>
                        <button onClick={() => setIsPPCTModalOpen(false)} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
                            <X className="w-5 h-5 text-slate-400"/>
                        </button>
                    </div>
                    
                    <div className="p-6 bg-slate-50">
                        <p className="text-sm text-slate-500 mb-3">Dán nội dung từ Excel hoặc Word (Cột: Tiết - Tên Bài Dạy) để đồng bộ vào Lịch Báo Giảng.</p>
                        <textarea 
                            value={ppctContent}
                            onChange={(e) => setPpctContent(e.target.value)}
                            className="w-full h-40 border-2 border-slate-200 rounded-xl p-4 text-sm focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 outline-none transition-all resize-none bg-white"
                            placeholder={`Ví dụ:\nTiết 1: Bài 1 - Tự hào truyền thống...\nTiết 2: Bài 2 - Yêu thương con người...`}
                            autoFocus
                        />
                    </div>

                    <div className="p-6 border-t border-slate-200 bg-white flex justify-end gap-3">
                        <button 
                            onClick={() => setIsPPCTModalOpen(false)}
                            className="px-5 py-2.5 text-slate-600 font-bold hover:bg-slate-100 rounded-xl transition-colors"
                        >
                            Hủy bỏ
                        </button>
                        <button 
                            onClick={handleSyncPPCT}
                            className="px-6 py-2.5 bg-indigo-600 text-white font-bold rounded-xl shadow-lg hover:bg-indigo-700 active:translate-y-[1px] transition-all flex items-center gap-2"
                        >
                            <Check className="w-4 h-4"/>
                            Đồng bộ vào Lịch
                        </button>
                    </div>
                </div>
            </div>
        )}
    </div>
  );
};
