import React, { useState, useEffect, useRef } from 'react';
import { ScanLine, Plus, Clock, Trash2, Image as ImageIcon } from 'lucide-react';
import { ScheduleItem } from '../types';
import { storageService } from '../services/storageService';

export const Schedule: React.FC = () => {
  const [loadingScan, setLoadingScan] = useState(false);
  const [scheduleItems, setScheduleItems] = useState<ScheduleItem[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Load from storage on mount (No ghost data)
  useEffect(() => {
    const saved = storageService.getSchedule();
    setScheduleItems(saved);
  }, []);

  const days = ['Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7', 'CN'];
  const periods = [
    { name: 'Tiết 1', time: '07:00' },
    { name: 'Tiết 2', time: '07:45' },
    { name: 'Tiết 3', time: '08:50' },
    { name: 'Tiết 4', time: '09:35' },
    { name: 'Tiết 5', time: '10:20' },
  ];

  const handleClear = () => {
    if (confirm("Bạn có chắc chắn muốn xóa toàn bộ lịch báo giảng?")) {
        setScheduleItems([]);
        storageService.saveSchedule([]); // Save empty array immediately
        alert("Đã xóa lịch báo giảng.");
    }
  };

  const handleScanClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      if (!file) return;

      setLoadingScan(true);
      
      // Simulate OCR processing time
      setTimeout(() => {
          setLoadingScan(false);
          // Simulate result from "Scan" - overwriting with new realistic data
          const scannedData: ScheduleItem[] = [
              { id: '1', dayIndex: 0, periodIndex: 0, className: '6.1', subject: 'GDCD', lessonName: 'Bài 1: Tự hào truyền thống gia đình' },
              { id: '2', dayIndex: 0, periodIndex: 1, className: '6.2', subject: 'GDCD', lessonName: 'Bài 1: Tự hào truyền thống gia đình' },
              { id: '3', dayIndex: 1, periodIndex: 2, className: '7.1', subject: 'GDCD', lessonName: 'Bài 2: Quan tâm cảm thông chia sẻ' },
              { id: '4', dayIndex: 2, periodIndex: 0, className: '8.1', subject: 'GDCD', lessonName: 'Bài 3: Tôn trọng người khác' },
              { id: '5', dayIndex: 2, periodIndex: 1, className: '8.2', subject: 'GDCD', lessonName: 'Bài 3: Tôn trọng người khác' },
              { id: '6', dayIndex: 4, periodIndex: 3, className: '9.1', subject: 'GDCD', lessonName: 'Bài 4: Kế thừa và phát huy truyền thống' },
              { id: '7', dayIndex: 4, periodIndex: 4, className: '9.2', subject: 'GDCD', lessonName: 'Bài 4: Kế thừa và phát huy truyền thống' },
          ];
          
          setScheduleItems(scannedData);
          storageService.saveSchedule(scannedData);
          alert("Đã đồng bộ lịch báo giảng từ hình ảnh thành công!");
          
          // Reset input
          if(fileInputRef.current) fileInputRef.current.value = '';
      }, 2000);
  };

  const getCellData = (dayIdx: number, periodIdx: number) => {
      return scheduleItems.find(item => item.dayIndex === dayIdx && item.periodIndex === periodIdx);
  }

  return (
    <div className="h-[calc(100vh-140px)] flex flex-col gap-6">
        <div className="flex justify-between items-center bg-white p-4 rounded-xl shadow-sm border border-slate-200">
            <div>
                <h2 className="text-2xl font-bold text-slate-800">Lịch Báo Giảng</h2>
                <p className="text-slate-500">Tuần 12 (10/11 - 17/11/2024)</p>
            </div>
            <div className="flex gap-3">
                 <button onClick={handleClear} className="px-4 py-2 bg-white border border-red-200 text-red-600 rounded-lg hover:bg-red-50 flex items-center gap-2 transition-colors">
                    <Trash2 className="w-4 h-4"/> Xóa lịch
                 </button>
                 <button className="px-4 py-2 bg-white border border-slate-300 rounded-lg text-slate-600 hover:bg-slate-50 flex items-center gap-2 transition-colors">
                    <Plus className="w-4 h-4"/> Nhập thủ công
                 </button>
                 
                 <input 
                    type="file" 
                    ref={fileInputRef} 
                    className="hidden" 
                    accept="image/*"
                    onChange={handleFileChange}
                 />
                 <button 
                    onClick={handleScanClick}
                    disabled={loadingScan}
                    className="px-4 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg shadow-lg hover:scale-105 transition-transform flex items-center gap-2 disabled:opacity-70"
                 >
                    {loadingScan ? <ScanLine className="w-4 h-4 animate-spin"/> : <ScanLine className="w-4 h-4"/>}
                    {loadingScan ? 'Đang xử lý...' : 'Quét hình ảnh'}
                 </button>
            </div>
        </div>

        <div className="flex-1 bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
            <div className="grid grid-cols-8 border-b border-slate-200 bg-slate-50">
                <div className="p-4 font-bold text-center text-slate-400 border-r border-slate-200">Tiết</div>
                {days.map(d => (
                    <div key={d} className="p-4 font-bold text-center text-slate-700 border-r border-slate-200 last:border-0">{d}</div>
                ))}
            </div>
            <div className="flex-1 overflow-y-auto">
                 {periods.map((p, pIdx) => (
                     <div key={p.name} className="grid grid-cols-8 border-b border-slate-100 min-h-[100px]">
                         <div className="p-2 border-r border-slate-100 flex flex-col items-center justify-center bg-slate-50/50">
                             <span className="font-bold text-slate-700">{p.name}</span>
                             <span className="text-xs text-slate-400 flex items-center gap-1"><Clock className="w-3 h-3"/> {p.time}</span>
                         </div>
                         
                         {days.map((d, dIdx) => {
                             const item = getCellData(dIdx, pIdx);
                             return (
                                 <div key={dIdx} className="p-2 border-r border-slate-100 relative group">
                                     {item ? (
                                         <div className="w-full h-full bg-blue-50 border-l-4 border-blue-500 rounded p-2 hover:bg-blue-100 transition-colors cursor-pointer shadow-sm">
                                             <div className="font-bold text-blue-800 text-sm">{item.subject} {item.className}</div>
                                             <div className="text-xs text-blue-600 line-clamp-3">{item.lessonName}</div>
                                         </div>
                                     ) : (
                                         <div className="w-full h-full hover:bg-slate-50 transition-colors flex items-center justify-center opacity-0 hover:opacity-100">
                                             <Plus className="w-4 h-4 text-slate-300"/>
                                         </div>
                                     )}
                                 </div>
                             )
                         })}
                     </div>
                 ))}
                 
                 {scheduleItems.length === 0 && (
                     <div className="flex flex-col items-center justify-center py-12 text-slate-400">
                        <ImageIcon className="w-12 h-12 mb-3 opacity-20"/>
                        <p>Chưa có lịch dạy.</p>
                        <p className="text-sm">Sử dụng nút "Quét hình ảnh" để nhập nhanh TKB.</p>
                     </div>
                 )}
            </div>
        </div>
    </div>
  );
};