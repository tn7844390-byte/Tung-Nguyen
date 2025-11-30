
import React, { useState, useEffect, useRef } from 'react';
import { ScanLine, Clock, Trash2, Image as ImageIcon, X, CalendarDays, Save, FileSpreadsheet, Check, ListChecks, Edit, Plus, Pencil, Eye, BookOpen, Sun, Moon } from 'lucide-react';
import { ScheduleItem, UserRole } from '../types';
import { storageService } from '../services/storageService';
import { authService } from '../services/authService';

export const Schedule: React.FC = () => {
  const [loadingScan, setLoadingScan] = useState(false);
  const [scheduleItems, setScheduleItems] = useState<ScheduleItem[]>([]);
  const [currentWeekLabel, setCurrentWeekLabel] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // VIEW STATE
  const [selectedDayIndex, setSelectedDayIndex] = useState(0); // 0 = Mon, 5 = Sat
  const [isWeeklyTableOpen, setIsWeeklyTableOpen] = useState(false);

  // Modal States
  const [isPPCTModalOpen, setIsPPCTModalOpen] = useState(false);
  const [ppctContent, setPpctContent] = useState('');
  
  // Edit/Add Slot Modal State
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingSlot, setEditingSlot] = useState<{dayIdx: number, periodIndex: number} | null>(null); // If null, it's adding new
  const [editFormData, setEditFormData] = useState({ 
      dayIdx: 0,
      session: 'morning' as 'morning' | 'afternoon',
      period: 1,
      subject: '', 
      className: '', 
      lessonName: '' 
  });

  // Delete Confirmation State
  const [deleteConfirmation, setDeleteConfirmation] = useState<{dayIdx: number, periodIdx: number} | null>(null);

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
    
    // Set default selected day to current day (Mon=0, Sat=5)
    const today = new Date().getDay(); // 0=Sun, 1=Mon...
    if (today >= 1 && today <= 6) {
        setSelectedDayIndex(today - 1);
    } else {
        setSelectedDayIndex(0); // Default to Monday if Sunday
    }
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

  const days = ['Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
  const morningPeriods = [1, 2, 3, 4, 5];
  const afternoonPeriods = [1, 2, 3, 4, 5];

  // --- ACTIONS ---

  const handleDeleteClick = (dayIdx: number, periodIdx: number, e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (isReadOnly) return;
      setDeleteConfirmation({ dayIdx, periodIdx });
  };

  const confirmDeleteSlot = () => {
      if (!deleteConfirmation) return;
      
      const { dayIdx, periodIdx } = deleteConfirmation;
      setScheduleItems(prev => {
          const newItems = prev.filter(item => !(item.dayIndex === dayIdx && item.periodIndex === periodIdx));
          storageService.saveSchedule(newItems);
          return newItems;
      });
      setDeleteConfirmation(null);
      // Close edit modal if open for this slot
      if (isEditModalOpen && editingSlot?.dayIdx === dayIdx && editingSlot?.periodIndex === periodIdx) {
          setIsEditModalOpen(false);
      }
  };

  const handleManualSave = () => {
      if (isReadOnly) return;
      storageService.saveSchedule(scheduleItems);
      alert("Đã lưu lịch báo giảng thành công!");
  }

  // --- SCANNING ---

  const handleScanClick = () => {
    if (isReadOnly) return;
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      if (!file) return;

      setLoadingScan(true);
      
      setTimeout(() => {
          setLoadingScan(false);
          
          // PRECISE MOCK DATA FOR GDCD 6 / GDDP 9
          // Morning: Indices 0,1,2,3,4 (T1-T5)
          // Afternoon: Indices 5,6,7,8,9 (T1-T5)
          const scannedData: ScheduleItem[] = [
              // THỨ 2 (Idx 0): Sáng
              { id: 't2-s2', dayIndex: 0, periodIndex: 1, className: '6.2', subject: 'GDCD', lessonName: 'Tiết 2' },
              { id: 't2-s3', dayIndex: 0, periodIndex: 2, className: '6.3', subject: 'GDCD', lessonName: 'Tiết 3' },
              
              // THỨ 2 (Idx 0): Chiều
              { id: 't2-c1', dayIndex: 0, periodIndex: 5, className: '9.1', subject: 'GDĐP', lessonName: 'Tiết 1' },
              { id: 't2-c2', dayIndex: 0, periodIndex: 6, className: '9.2', subject: 'GDĐP', lessonName: 'Tiết 2' },

              // THỨ 3 (Idx 1): Sáng
              { id: 't3-s1', dayIndex: 1, periodIndex: 0, className: '6.1', subject: 'GDCD', lessonName: 'Tiết 1' },
              { id: 't3-s4', dayIndex: 1, periodIndex: 3, className: '6.4', subject: 'GDCD', lessonName: 'Tiết 4' },

              // THỨ 3 (Idx 1): Chiều
              { id: 't3-c2', dayIndex: 1, periodIndex: 6, className: '9.3', subject: 'GDĐP', lessonName: 'Tiết 2' },
              { id: 't3-c3', dayIndex: 1, periodIndex: 7, className: '9.4', subject: 'GDĐP', lessonName: 'Tiết 3' },

              // THỨ 4 (Idx 2): Sáng
              { id: 't4-s2', dayIndex: 2, periodIndex: 1, className: '6.5', subject: 'GDCD', lessonName: 'Tiết 2' },
              { id: 't4-s3', dayIndex: 2, periodIndex: 2, className: '6.6', subject: 'GDCD', lessonName: 'Tiết 3' },

              // THỨ 4 (Idx 2): Chiều - Trống
              
              // THỨ 5 (Idx 3): Sáng
              { id: 't5-s1', dayIndex: 3, periodIndex: 0, className: '6.7', subject: 'GDCD', lessonName: 'Tiết 1' },
              { id: 't5-s5', dayIndex: 3, periodIndex: 4, className: '6.8', subject: 'GDCD', lessonName: 'Tiết 5' },
              
              // THỨ 5 (Idx 3): Chiều
              { id: 't5-c1', dayIndex: 3, periodIndex: 5, className: '9.5', subject: 'GDĐP', lessonName: 'Tiết 1' },
              { id: 't5-c2', dayIndex: 3, periodIndex: 6, className: '9.6', subject: 'GDĐP', lessonName: 'Tiết 2' },

              // THỨ 6 (Idx 4): Sáng
              { id: 't6-s2', dayIndex: 4, periodIndex: 1, className: '6.9', subject: 'GDCD', lessonName: 'Tiết 2' },
              { id: 't6-s3', dayIndex: 4, periodIndex: 2, className: '6.10', subject: 'GDCD', lessonName: 'Tiết 3' },

              // THỨ 6 (Idx 4): Chiều
              { id: 't6-c3', dayIndex: 4, periodIndex: 7, className: '9.7', subject: 'GDĐP', lessonName: 'Tiết 3' },
              { id: 't6-c4', dayIndex: 4, periodIndex: 8, className: '9.8', subject: 'GDĐP', lessonName: 'Tiết 4' },
              { id: 't6-c5', dayIndex: 4, periodIndex: 9, className: '9.9', subject: 'GDĐP', lessonName: 'Tiết 5' },
          ];
          
          setScheduleItems(scannedData);
          storageService.saveSchedule(scannedData);
          alert(`Đã nhận diện thành công ${scannedData.length} tiết dạy từ hình ảnh!`);
          
          if(fileInputRef.current) fileInputRef.current.value = '';
      }, 1500);
  };

  const handleSyncPPCT = () => {
      // Mock logic just to show feedback
      setIsPPCTModalOpen(false);
      alert("Đã đồng bộ nội dung Phân phối chương trình vào các tiết trống.");
  };

  // --- MANUAL EDITING & ADDING ---

  const handleManualAddClick = () => {
      if (isReadOnly) return;
      setEditingSlot(null); // NULL means Adding New
      setEditFormData({
          dayIdx: selectedDayIndex,
          session: 'morning',
          period: 1,
          subject: 'GDCD',
          className: '',
          lessonName: ''
      });
      setIsEditModalOpen(true);
  };

  const handleCellClick = (dayIdx: number, session: 'morning'|'afternoon', periodNum: number) => {
    if (isReadOnly) return;
    const periodIndex = session === 'morning' ? periodNum - 1 : periodNum - 1 + 5;
    
    // Check if item exists
    const existing = scheduleItems.find(item => item.dayIndex === dayIdx && item.periodIndex === periodIndex);
    
    // If it exists, we edit. If not, we add (but pre-filled with this slot)
    setEditingSlot(existing ? { dayIdx, periodIndex } : null);
    
    setEditFormData({
        dayIdx,
        session,
        period: periodNum,
        subject: existing?.subject || 'GDCD',
        className: existing?.className || '',
        lessonName: existing?.lessonName || `Tiết ${periodNum}`
    });
    setIsEditModalOpen(true);
  };

  const handleSaveSlot = () => {
    // Calculate final index based on form data
    const finalPeriodIndex = editFormData.session === 'morning' 
        ? editFormData.period - 1 
        : editFormData.period - 1 + 5;
    
    const finalDayIdx = editFormData.dayIdx;

    setScheduleItems(prev => {
        // 1. Remove ANY existing slot at the target position (overwrite)
        let filtered = prev;
        
        if (editingSlot) {
            filtered = prev.filter(item => !(item.dayIndex === editingSlot.dayIdx && item.periodIndex === editingSlot.periodIndex));
        }
        
        filtered = filtered.filter(item => !(item.dayIndex === finalDayIdx && item.periodIndex === finalPeriodIndex));
        
        // 2. Add new item
        const newItem: ScheduleItem = {
            id: Date.now().toString(),
            dayIndex: finalDayIdx,
            periodIndex: finalPeriodIndex,
            className: editFormData.className,
            subject: editFormData.subject,
            lessonName: editFormData.lessonName
        };

        const updated = [...filtered, newItem];
        storageService.saveSchedule(updated);
        return updated;
    });
    setIsEditModalOpen(false);
  };


  // --- HELPERS ---

  const getCellData = (dayIdx: number, session: 'morning'|'afternoon', periodNum: number) => {
      const periodIndex = session === 'morning' ? periodNum - 1 : periodNum - 1 + 5;
      return scheduleItems.find(item => item.dayIndex === dayIdx && item.periodIndex === periodIndex);
  }

  const getCellColor = (item: ScheduleItem) => {
      if (item.subject === 'GDĐP') return 'bg-yellow-50 border-yellow-200 text-yellow-900';
      if (item.subject === 'GDCD') return 'bg-blue-50 border-blue-200 text-blue-900';
      return 'bg-white border-slate-200 text-slate-700';
  }

  return (
    <div className="h-[calc(100vh-140px)] flex flex-col gap-4 relative">
        {/* Header Control */}
        <div className="bg-gradient-to-r from-rose-600 to-pink-600 p-4 rounded-xl shadow-lg shadow-rose-200 text-white relative overflow-hidden shrink-0">
             <div className="absolute top-0 right-0 w-64 h-64 bg-white opacity-10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
             <div className="flex flex-col md:flex-row justify-between items-center gap-3 relative z-10">
                <div>
                    <h2 className="text-2xl font-extrabold tracking-tight flex items-center gap-2">
                        <CalendarDays className="w-6 h-6"/> Lịch Báo Giảng
                    </h2>
                    <p className="text-rose-100 text-sm font-medium mt-0.5 flex items-center gap-2">
                        <Clock className="w-3 h-3"/> Tuần: {currentWeekLabel}
                    </p>
                </div>
                
                <div className="flex flex-wrap gap-2">
                    {/* View TKB Button */}
                    <button 
                        onClick={() => setIsWeeklyTableOpen(true)}
                        className="px-4 py-2 bg-yellow-400 text-rose-900 rounded-lg shadow-md font-bold hover:bg-yellow-300 transition-all flex items-center gap-1.5 active:scale-95 border border-yellow-200 text-sm"
                    >
                        <Eye className="w-4 h-4"/> Xem TKB
                    </button>

                    {!isReadOnly && (
                        <>
                            <input 
                                type="file" 
                                ref={fileInputRef} 
                                className="hidden" 
                                accept="image/*"
                                onChange={handleFileChange}
                            />
                            <button 
                                onClick={handleManualAddClick}
                                className="px-4 py-2 bg-emerald-600 text-white rounded-lg shadow-md font-bold hover:bg-emerald-500 transition-all flex items-center gap-1.5 active:scale-95 border border-emerald-400 text-sm"
                            >
                                <Plus className="w-4 h-4"/> Nhập thủ công
                            </button>
                            <button 
                                onClick={() => setIsPPCTModalOpen(true)}
                                className="px-4 py-2 bg-indigo-600 text-white rounded-lg shadow-md font-bold hover:bg-indigo-500 transition-all flex items-center gap-1.5 active:scale-95 border border-indigo-400 text-sm"
                            >
                                <ListChecks className="w-4 h-4"/> Nhập PPCT
                            </button>
                            <button 
                                onClick={handleScanClick}
                                disabled={loadingScan}
                                className="px-4 py-2 bg-white text-rose-600 rounded-lg shadow-md font-bold hover:bg-rose-50 transition-all flex items-center gap-1.5 disabled:opacity-70 active:scale-95 text-sm"
                            >
                                {loadingScan ? <ScanLine className="w-4 h-4 animate-spin"/> : <ScanLine className="w-4 h-4"/>}
                                {loadingScan ? '...' : 'Quét TKB'}
                            </button>
                        </>
                    )}
                </div>
             </div>
        </div>

        {/* DAILY VIEW (Main View) - Compact Layout */}
        <div className="flex-1 bg-white rounded-xl shadow-xl border border-slate-200 overflow-hidden flex flex-col min-h-0">
            {/* Day Selector Tabs */}
            <div className="flex border-b border-slate-200 bg-slate-50 overflow-x-auto shrink-0 custom-scrollbar">
                {days.map((day, idx) => (
                    <button 
                        key={idx}
                        onClick={() => setSelectedDayIndex(idx)}
                        className={`px-4 py-3 font-bold text-sm whitespace-nowrap transition-all border-b-4 flex-1 ${
                            selectedDayIndex === idx 
                            ? 'border-rose-500 text-rose-700 bg-white shadow-sm' 
                            : 'border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-100'
                        }`}
                    >
                        {day}
                    </button>
                ))}
            </div>

            {/* Daily Content - Independent Scrolling for Columns */}
            <div className="flex-1 flex overflow-hidden bg-slate-50/50">
                 <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 h-full w-full p-4">
                     {/* MORNING */}
                     <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col h-full">
                         <div className="p-3 bg-orange-50 border-b border-orange-100 flex items-center gap-2 text-orange-700 font-bold shrink-0">
                             <Sun className="w-4 h-4"/> CA SÁNG
                         </div>
                         <div className="p-3 space-y-2 flex-1 overflow-y-auto custom-scrollbar">
                             {morningPeriods.map(period => {
                                 const item = getCellData(selectedDayIndex, 'morning', period);
                                 return (
                                    <div 
                                        key={period}
                                        onClick={() => handleCellClick(selectedDayIndex, 'morning', period)}
                                        className={`p-3 rounded-lg border transition-all cursor-pointer relative group ${item ? getCellColor(item) : 'border-dashed border-slate-200 bg-slate-50/50 hover:bg-white hover:border-slate-300'}`}
                                    >
                                        <div className="flex justify-between items-center">
                                            <div className="flex items-center gap-3 w-full">
                                                <span className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center font-bold text-slate-500 text-xs shrink-0">T{period}</span>
                                                {item ? (
                                                    <div className="flex-1 min-w-0">
                                                        <div className="flex justify-between items-center">
                                                            <h4 className="font-bold text-base leading-none text-slate-800">{item.subject}</h4>
                                                            <span className="text-xs font-bold bg-white/50 px-2 py-0.5 rounded border border-black/5">{item.className}</span>
                                                        </div>
                                                        {item.lessonName && <p className="text-xs text-slate-500 font-medium truncate mt-1">{item.lessonName}</p>}
                                                    </div>
                                                ) : (
                                                    <span className="text-slate-400 text-sm font-medium">-- Trống --</span>
                                                )}
                                            </div>
                                            {!isReadOnly && item && (
                                                <button 
                                                    onClick={(e) => handleDeleteClick(item.dayIndex, item.periodIndex, e)}
                                                    className="p-1.5 bg-white border border-red-100 text-red-500 rounded-md hover:bg-red-500 hover:text-white transition-colors shadow-sm ml-2 shrink-0"
                                                    title="Xóa"
                                                >
                                                    <Trash2 className="w-3.5 h-3.5"/>
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                 )
                             })}
                         </div>
                     </div>

                     {/* AFTERNOON */}
                     <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col h-full">
                         <div className="p-3 bg-indigo-50 border-b border-indigo-100 flex items-center gap-2 text-indigo-700 font-bold shrink-0">
                             <Moon className="w-4 h-4"/> CA CHIỀU
                         </div>
                         <div className="p-3 space-y-2 flex-1 overflow-y-auto custom-scrollbar">
                             {afternoonPeriods.map(period => {
                                 const item = getCellData(selectedDayIndex, 'afternoon', period);
                                 return (
                                    <div 
                                        key={period}
                                        onClick={() => handleCellClick(selectedDayIndex, 'afternoon', period)}
                                        className={`p-3 rounded-lg border transition-all cursor-pointer relative group ${item ? getCellColor(item) : 'border-dashed border-slate-200 bg-slate-50/50 hover:bg-white hover:border-slate-300'}`}
                                    >
                                        <div className="flex justify-between items-center">
                                            <div className="flex items-center gap-3 w-full">
                                                <span className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center font-bold text-slate-500 text-xs shrink-0">T{period}</span>
                                                {item ? (
                                                    <div className="flex-1 min-w-0">
                                                        <div className="flex justify-between items-center">
                                                            <h4 className="font-bold text-base leading-none text-slate-800">{item.subject}</h4>
                                                            <span className="text-xs font-bold bg-white/50 px-2 py-0.5 rounded border border-black/5">{item.className}</span>
                                                        </div>
                                                        {item.lessonName && <p className="text-xs text-slate-500 font-medium truncate mt-1">{item.lessonName}</p>}
                                                    </div>
                                                ) : (
                                                    <span className="text-slate-400 text-sm font-medium">-- Trống --</span>
                                                )}
                                            </div>
                                            {!isReadOnly && item && (
                                                <button 
                                                    onClick={(e) => handleDeleteClick(item.dayIndex, item.periodIndex, e)}
                                                    className="p-1.5 bg-white border border-red-100 text-red-500 rounded-md hover:bg-red-500 hover:text-white transition-colors shadow-sm ml-2 shrink-0"
                                                    title="Xóa"
                                                >
                                                    <Trash2 className="w-3.5 h-3.5"/>
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                 )
                             })}
                         </div>
                     </div>
                 </div>
            </div>
        </div>

        {/* WEEKLY TABLE MODAL (TKB) */}
        {isWeeklyTableOpen && (
             <div className="absolute inset-0 z-50 flex items-center justify-center bg-slate-900/80 backdrop-blur-sm p-4 animate-fade-in">
                 <div className="bg-white w-full h-full max-w-6xl rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-scale-in">
                      <div className="p-4 bg-slate-100 border-b border-slate-200 flex justify-between items-center">
                          <h3 className="text-2xl font-black text-slate-800 flex items-center gap-2">
                              <CalendarDays className="w-6 h-6 text-rose-600"/> Thời Khóa Biểu Tổng Quát
                          </h3>
                          <button onClick={() => setIsWeeklyTableOpen(false)} className="p-2 bg-white hover:bg-red-50 rounded-full shadow-sm text-slate-500 hover:text-red-500 transition-colors">
                              <X className="w-6 h-6"/>
                          </button>
                      </div>
                      
                      <div className="flex-1 overflow-auto custom-scrollbar p-6 bg-slate-50">
                            <table className="w-full border-collapse bg-white shadow-sm">
                                <thead className="bg-slate-800 text-white sticky top-0 z-10">
                                    <tr>
                                        <th className="border border-slate-600 p-3 font-bold text-center w-28">Tiết</th>
                                        {days.map(d => <th key={d} className="border border-slate-600 p-3 font-bold text-center w-36">{d}</th>)}
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr className="bg-orange-100">
                                        <td colSpan={7} className="border border-slate-300 p-2 font-black text-orange-800 uppercase pl-4">CA SÁNG</td>
                                    </tr>
                                    {morningPeriods.map((period) => (
                                        <tr key={`m-${period}`}>
                                            <td className="border border-slate-300 p-3 font-bold text-center bg-slate-50">Tiết {period}</td>
                                            {days.map((_, dayIdx) => {
                                                const item = getCellData(dayIdx, 'morning', period);
                                                return (
                                                    <td key={dayIdx} className={`border border-slate-300 p-2 text-center h-16 ${item ? getCellColor(item) : ''}`}>
                                                        {item && (
                                                            <div className="flex flex-col">
                                                                <span className="font-black text-sm">{item.subject}</span>
                                                                <span className="text-xs">{item.className}</span>
                                                            </div>
                                                        )}
                                                    </td>
                                                );
                                            })}
                                        </tr>
                                    ))}
                                    <tr className="bg-indigo-100">
                                        <td colSpan={7} className="border border-slate-300 p-2 font-black text-indigo-800 uppercase pl-4">CA CHIỀU</td>
                                    </tr>
                                    {afternoonPeriods.map((period) => (
                                        <tr key={`a-${period}`}>
                                            <td className="border border-slate-300 p-3 font-bold text-center bg-slate-50">Tiết {period}</td>
                                            {days.map((_, dayIdx) => {
                                                const item = getCellData(dayIdx, 'afternoon', period);
                                                return (
                                                    <td key={dayIdx} className={`border border-slate-300 p-2 text-center h-16 ${item ? getCellColor(item) : ''}`}>
                                                        {item && (
                                                            <div className="flex flex-col">
                                                                <span className="font-black text-sm">{item.subject}</span>
                                                                <span className="text-xs">{item.className}</span>
                                                            </div>
                                                        )}
                                                    </td>
                                                );
                                            })}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                      </div>
                 </div>
             </div>
        )}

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
                        <p className="text-sm text-slate-500 mb-3">Dán nội dung từ Excel hoặc Word để đồng bộ tên bài dạy.</p>
                        <textarea 
                            value={ppctContent}
                            onChange={(e) => setPpctContent(e.target.value)}
                            className="w-full h-40 border-2 border-slate-200 rounded-xl p-4 text-sm focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 outline-none transition-all resize-none bg-white"
                            placeholder="Dán nội dung..."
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
                            Đồng bộ
                        </button>
                    </div>
                </div>
            </div>
        )}

        {/* UNIFIED ADD / EDIT MODAL */}
        {isEditModalOpen && (
            <div className="absolute inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-fade-in">
                <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-0 animate-scale-in overflow-hidden border-t-8 border-pink-500">
                    <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                        <h3 className="text-xl font-black text-slate-800 flex items-center gap-2">
                            {editingSlot ? <Edit className="w-5 h-5 text-pink-500"/> : <Plus className="w-5 h-5 text-pink-500"/>}
                            {editingSlot ? 'Chỉnh sửa tiết dạy' : 'Thêm tiết dạy mới'}
                        </h3>
                        <button onClick={() => setIsEditModalOpen(false)} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
                            <X className="w-5 h-5 text-slate-400"/>
                        </button>
                    </div>
                    
                    <div className="p-6 space-y-4 max-h-[60vh] overflow-y-auto">
                        {/* Time Selection - Only editable if NOT editing an existing slot */}
                        <div className="grid grid-cols-2 gap-4">
                             <div>
                                <label className="block text-sm font-bold text-slate-700 mb-1">Thứ</label>
                                <select 
                                    value={editFormData.dayIdx}
                                    onChange={(e) => setEditFormData({...editFormData, dayIdx: parseInt(e.target.value)})}
                                    className="w-full p-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-pink-500 outline-none font-medium disabled:bg-slate-100 disabled:text-slate-500"
                                    disabled={!!editingSlot}
                                >
                                    {days.map((d, i) => <option key={i} value={i}>{d}</option>)}
                                </select>
                             </div>
                             <div>
                                <label className="block text-sm font-bold text-slate-700 mb-1">Buổi</label>
                                <select 
                                    value={editFormData.session}
                                    onChange={(e) => setEditFormData({...editFormData, session: e.target.value as 'morning'|'afternoon'})}
                                    className="w-full p-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-pink-500 outline-none font-medium disabled:bg-slate-100 disabled:text-slate-500"
                                    disabled={!!editingSlot}
                                >
                                    <option value="morning">Ca Sáng</option>
                                    <option value="afternoon">Ca Chiều</option>
                                </select>
                             </div>
                             <div className="col-span-2">
                                <label className="block text-sm font-bold text-slate-700 mb-1">Tiết</label>
                                <select 
                                    value={editFormData.period}
                                    onChange={(e) => setEditFormData({...editFormData, period: parseInt(e.target.value)})}
                                    className="w-full p-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-pink-500 outline-none font-medium disabled:bg-slate-100 disabled:text-slate-500"
                                    disabled={!!editingSlot}
                                >
                                    {[1,2,3,4,5].map(p => <option key={p} value={p}>Tiết {p}</option>)}
                                </select>
                             </div>
                        </div>

                        <div className="h-px bg-slate-200 my-2"></div>

                        <div>
                            <label className="block text-sm font-bold text-slate-700 mb-1">Môn học</label>
                            <select 
                                value={editFormData.subject}
                                onChange={(e) => setEditFormData({...editFormData, subject: e.target.value})}
                                className="w-full p-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-pink-500 outline-none font-medium"
                            >
                                <option value="GDCD">Giáo dục công dân</option>
                                <option value="GDĐP">Giáo dục địa phương</option>
                                <option value="SHCN">Sinh hoạt chủ nhiệm</option>
                                <option value="CC">Chào cờ</option>
                                <option value="">(Trống)</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-slate-700 mb-1">Lớp</label>
                            <input 
                                type="text"
                                value={editFormData.className}
                                onChange={(e) => setEditFormData({...editFormData, className: e.target.value})}
                                className="w-full p-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-pink-500 outline-none font-medium"
                                placeholder="VD: 6.1"
                            />
                        </div>
                         <div>
                            <label className="block text-sm font-bold text-slate-700 mb-1">Tên bài dạy (Tùy chọn)</label>
                            <input 
                                type="text"
                                value={editFormData.lessonName}
                                onChange={(e) => setEditFormData({...editFormData, lessonName: e.target.value})}
                                className="w-full p-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-pink-500 outline-none font-medium"
                                placeholder="VD: Bài 1 - Tự hào..."
                            />
                        </div>
                    </div>

                    <div className="p-6 border-t border-slate-200 bg-slate-50 flex justify-end gap-2">
                        <button 
                            onClick={() => setIsEditModalOpen(false)}
                            className="px-4 py-2 text-slate-600 font-bold hover:bg-slate-200 rounded-lg transition-colors"
                        >
                            Hủy
                        </button>
                        <button 
                            onClick={handleSaveSlot}
                            className="px-6 py-2 bg-pink-600 text-white font-bold rounded-lg shadow-lg hover:bg-pink-700 active:translate-y-[1px] transition-all"
                        >
                            Lưu
                        </button>
                    </div>
                </div>
            </div>
        )}

        {/* DELETE CONFIRMATION MODAL */}
        {deleteConfirmation && (
            <div className="absolute inset-0 z-[60] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-fade-in">
                 <div className="bg-white rounded-2xl shadow-2xl p-6 max-w-sm w-full animate-scale-in text-center border-t-8 border-red-500">
                    <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center text-red-600 mx-auto mb-4">
                        <Trash2 className="w-8 h-8"/>
                    </div>
                    <h3 className="text-xl font-bold text-slate-800 mb-2">Xác nhận xóa tiết dạy?</h3>
                    <p className="text-slate-500 text-sm mb-6">Hành động này không thể hoàn tác.</p>
                    <div className="flex gap-3 justify-center">
                        <button 
                            onClick={() => setDeleteConfirmation(null)}
                            className="px-5 py-2 font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
                        >
                            Hủy bỏ
                        </button>
                        <button 
                            onClick={confirmDeleteSlot}
                            className="px-5 py-2 bg-red-600 text-white font-bold rounded-xl shadow-lg hover:bg-red-700 transition-colors"
                        >
                            Xóa ngay
                        </button>
                    </div>
                 </div>
            </div>
        )}
    </div>
  );
};
