
import React, { useState, useEffect, useMemo } from 'react';
import { Student, UserRole } from '../types';
import { storageService } from '../services/storageService';
import { authService } from '../services/authService';
import { Trash2, Save, ClipboardPaste, AlertCircle, X, Check, Filter, Wand2, Sparkles, HelpCircle, Lock } from 'lucide-react';

export const GradeManager: React.FC = () => {
  const [students, setStudents] = useState<Student[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  
  const [isPasteModalOpen, setIsPasteModalOpen] = useState(false);
  const [pasteContent, setPasteContent] = useState('');

  // Initial state setup
  const [filterBlock, setFilterBlock] = useState('Khối 6');
  const [filterClass, setFilterClass] = useState('6.1');
  const [filterSubject, setFilterSubject] = useState('Giáo dục công dân');

  // Role State
  const [isReadOnly, setIsReadOnly] = useState(false);

  // GDPT 2018 Subject List (Updated with Local Education)
  const subjectsList = [
      "Ngữ văn", "Toán", "Tiếng Anh", "Khoa học tự nhiên", 
      "Lịch sử và Địa lí", "Giáo dục công dân", "Tin học", "Công nghệ", 
      "Âm nhạc", "Mĩ thuật", "Giáo dục thể chất", "HĐ trải nghiệm, HN",
      "Giáo dục địa phương"
  ];

  // Load Data AND View State on mount
  useEffect(() => {
    // 1. Check Role
    const user = authService.getCurrentUser();
    if (user && user.role !== UserRole.TEACHER) {
        setIsReadOnly(true);
    }

    // 2. Load Students
    const loadedStudents = storageService.getStudents();
    if (loadedStudents && Array.isArray(loadedStudents)) {
        setStudents(loadedStudents);
    } else {
        setStudents([]); 
    }

    // 3. Load Filters (Restore previous session)
    const savedFilters = storageService.getGradeFilters();
    if (savedFilters) {
        setFilterBlock(savedFilters.block);
        setFilterSubject(savedFilters.subject);
        if(savedFilters.className) {
            setFilterClass(savedFilters.className);
        }
    }
  }, []);

  // SMART LOGIC: Auto-switch Subject based on Grade Block for this specific teacher
  useEffect(() => {
      if (filterBlock === 'Khối 6') {
          setFilterSubject('Giáo dục công dân');
      } else if (filterBlock === 'Khối 9') {
          setFilterSubject('Giáo dục địa phương');
      }
  }, [filterBlock]);

  // Persist View State whenever filters change
  useEffect(() => {
      storageService.saveGradeFilters({
          block: filterBlock,
          className: filterClass,
          subject: filterSubject
      });
  }, [filterBlock, filterClass, filterSubject]);

  // Dynamic Class List Generation based on Block
  const currentClassOptions = useMemo(() => {
      const grade = parseInt(filterBlock.replace('Khối ', ''));
      let count = 10; // Default (7, 8)
      if (grade === 9) count = 9; // 9.1 to 9.9
      if (grade === 6) count = 10; // 6.1 to 6.10

      const list = [];
      for (let i = 1; i <= count; i++) {
          list.push(`${grade}.${i}`);
      }
      return list;
  }, [filterBlock]);

  // Intelligent Class Reset
  useEffect(() => {
      if (currentClassOptions.length > 0) {
          if (!currentClassOptions.includes(filterClass)) {
              setFilterClass(currentClassOptions[0]);
          }
      }
  }, [currentClassOptions, filterClass]);

  const saveDataImmediately = (newStudents: Student[]) => {
      setStudents(newStudents);
      storageService.saveStudents(newStudents);
  };

  const calculateAvg = (s: Student) => {
      return ((s.scores.tx1 + s.scores.tx2 + s.scores.gk*2 + s.scores.ck*3)/7);
  };

  const commentsHigh = [
      "Có tư duy tốt, tích cực phát biểu xây dựng bài.",
      "Chăm ngoan, hoàn thành xuất sắc các nhiệm vụ học tập.",
      "Nắm vững kiến thức, có khả năng vận dụng sáng tạo."
  ];
  const commentsMid = [
      "Có ý thức học tập, cần tích cực phát biểu hơn.",
      "Nắm được kiến thức cơ bản, cần cẩn thận hơn khi làm bài."
  ];
  const commentsLow = [
      "Cần cố gắng nhiều hơn trong học tập.",
      "Chú ý nghe giảng và làm bài tập về nhà đầy đủ hơn."
  ];

  const getRandomComment = (score: number) => {
      let bank = commentsLow;
      if (score >= 8.0) bank = commentsHigh;
      else if (score >= 6.5) bank = commentsMid;
      else if (score >= 5.0) bank = commentsMid; 
      
      return bank[Math.floor(Math.random() * bank.length)];
  };

  // Filter students based on selection
  const filteredStudents = students.filter(s => 
      (s.className === filterClass) // Only show students in selected class
  );

  const handleAutoCommentAll = () => {
      if(isReadOnly) return;
      const updated = students.map(s => {
          if (s.className === filterClass && (!s.comment || s.comment.trim() === '')) {
              const avg = calculateAvg(s);
              return { ...s, comment: getRandomComment(avg) };
          }
          return s;
      });
      saveDataImmediately(updated);
      alert("Đã tạo nhận xét tự động cho các ô trống của lớp " + filterClass);
  };

  const handleAutoCommentOne = (id: string) => {
      if(isReadOnly) return;
      const updated = students.map(s => {
          if (s.id === id) {
              const avg = calculateAvg(s);
              return { ...s, comment: getRandomComment(avg) };
          }
          return s;
      });
      saveDataImmediately(updated);
  };

  const handlePasteClick = async () => {
    if(isReadOnly) return;
    try {
        const text = await navigator.clipboard.readText();
        if (text && text.trim().length > 0) {
            processPasteData(text);
        } else {
            setIsPasteModalOpen(true);
        }
    } catch (err) {
        setIsPasteModalOpen(true);
    }
  };

  const processPasteData = (text: string) => {
    const rows = text.trim().split('\n');
    const newStudents: Student[] = rows.map((row, idx): Student | null => {
        const cleanRow = row.replace(/\r/g, '').trim();
        if (!cleanRow) return null;
        const cols = cleanRow.split('\t');
        
        if (cols.length < 3) return null;
        if (cols[1]?.toLowerCase().includes('mã') || cols[2]?.toLowerCase().includes('tên')) return null;

        const code = cols[1]?.trim();
        const name = cols[2]?.trim();
        
        if (!code && !name) return null; 

        const p = (val: string) => {
            if(!val) return 0;
            const n = parseFloat(val.replace(',', '.'));
            return isNaN(n) ? 0 : n;
        };

        return {
            id: Date.now().toString() + idx + Math.random().toString(36).substr(2, 9),
            code: code || `HS${Date.now()}${idx}`,
            name: name || 'Chưa nhập tên',
            className: filterClass, 
            scores: {
                tx1: p(cols[3]),
                tx2: p(cols[4]),
                gk: p(cols[5]),
                ck: p(cols[6])
            },
            comment: cols[8] || ''
        };
    }).filter((s): s is Student => s !== null);

    if (newStudents.length > 0) {
        const updatedList = [...students, ...newStudents];
        saveDataImmediately(updatedList);
        alert(`Đã thêm thành công ${newStudents.length} học sinh vào lớp ${filterClass}!`);
        setIsPasteModalOpen(false);
        setPasteContent('');
    } else {
        alert("Không nhận diện được dữ liệu. Vui lòng kiểm tra lại cấu trúc cột (Tab-separated): STT | Mã | Tên | ĐĐGtx1 | ĐĐGtx2 | ĐĐGgk | ĐĐGck | ĐTB | Nhận xét");
    }
  };

  const handleManualPasteSubmit = () => {
      if (!pasteContent.trim()) {
          alert("Vui lòng dán dữ liệu vào ô trống.");
          return;
      }
      processPasteData(pasteContent);
  };

  const handleScoreChange = (id: string, field: keyof Student['scores'], value: string) => {
      if(isReadOnly) return;
      const num = parseFloat(value) || 0;
      const updated = students.map(s => s.id === id ? {...s, scores: {...s.scores, [field]: num}} : s);
      saveDataImmediately(updated);
  };

  const handleCommentChange = (id: string, value: string) => {
      if(isReadOnly) return;
      const updated = students.map(s => s.id === id ? {...s, comment: value} : s);
      saveDataImmediately(updated);
  };

  const toggleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.checked) {
          setSelectedIds(filteredStudents.map(s => s.id));
      } else {
          setSelectedIds([]);
      }
  };

  const toggleSelectOne = (id: string) => {
      setSelectedIds(prev => {
          if (prev.includes(id)) {
              return prev.filter(item => item !== id);
          } else {
              return [...prev, id];
          }
      });
  };

  // State for Confirmation Modal
  const [confirmAction, setConfirmAction] = useState<{type: 'delete' | 'save' | null, count?: number}>({type: null});

  const triggerDelete = () => {
      if (isReadOnly || selectedIds.length === 0) return;
      setConfirmAction({type: 'delete', count: selectedIds.length});
  }

  const triggerSave = () => {
      if (isReadOnly) return;
      setConfirmAction({type: 'save'});
  }

  const executeAction = () => {
       if (confirmAction.type === 'delete') {
           const remaining = students.filter(s => !selectedIds.includes(s.id));
           saveDataImmediately(remaining);
           setSelectedIds([]);
           alert("Đã xóa dữ liệu thành công.");
       } else if (confirmAction.type === 'save') {
           storageService.saveStudents(students);
           alert("Đã lưu toàn bộ dữ liệu vào hệ thống an toàn!");
       }
       setConfirmAction({type: null});
  }

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] bg-white rounded-2xl shadow-xl border-2 border-slate-200 overflow-hidden">
      
      {/* 1. Header Filters */}
      <div className="p-5 border-b border-slate-200 bg-slate-50 flex flex-wrap gap-4 items-center">
         <div className="flex items-center gap-3 bg-white px-3 py-1.5 rounded-lg border border-slate-200 shadow-sm">
            <span className="font-bold text-slate-600 text-xs uppercase tracking-wide">Khối</span>
            <select className="bg-transparent font-bold text-slate-800 outline-none cursor-pointer" value={filterBlock} onChange={e=>setFilterBlock(e.target.value)}>
                <option>Khối 6</option><option>Khối 7</option><option>Khối 8</option><option>Khối 9</option>
            </select>
         </div>
         <div className="flex items-center gap-3 bg-white px-3 py-1.5 rounded-lg border border-slate-200 shadow-sm">
            <span className="font-bold text-slate-600 text-xs uppercase tracking-wide">Lớp</span>
            <select className="bg-transparent font-bold text-slate-800 outline-none cursor-pointer min-w-[60px]" value={filterClass} onChange={e=>setFilterClass(e.target.value)}>
                {currentClassOptions.map(c => <option key={c}>{c}</option>)}
            </select>
         </div>
         <div className="flex items-center gap-3 bg-white px-3 py-1.5 rounded-lg border border-slate-200 shadow-sm">
            <span className="font-bold text-slate-600 text-xs uppercase tracking-wide">Môn</span>
            <select className="bg-transparent font-bold text-slate-800 outline-none cursor-pointer min-w-[100px]" value={filterSubject} onChange={e=>setFilterSubject(e.target.value)}>
                {subjectsList.map(s => <option key={s}>{s}</option>)}
            </select>
         </div>
         <div className="flex-1"></div>
         <div className="flex items-center gap-6 text-sm text-slate-600 font-medium bg-slate-100 px-4 py-2 rounded-lg">
            <label className="flex items-center gap-2 cursor-pointer hover:text-blue-600"><input type="checkbox" className="accent-blue-600"/> Ngày sinh</label>
            <div className="h-4 w-px bg-slate-300"></div>
            <label className="flex items-center gap-2 cursor-pointer hover:text-blue-600"><input type="radio" name="jump" className="accent-blue-600"/> Nhảy cột</label>
            <label className="flex items-center gap-2 cursor-pointer hover:text-blue-600"><input type="radio" name="jump" defaultChecked className="accent-blue-600"/> Nhảy dòng</label>
         </div>
      </div>

      {/* 2. Action Bar - HIDDEN IN READ ONLY MODE */}
      {!isReadOnly && (
          <div className="px-6 py-4 bg-white border-b border-slate-200 flex justify-end items-center shadow-sm z-10">
            <div className="flex gap-4">
                <button 
                    onClick={handleAutoCommentAll} 
                    className="flex items-center gap-2 px-5 py-2.5 bg-[#8b5cf6] text-white text-sm font-bold rounded-xl shadow-[0_4px_0_#7c3aed] hover:translate-y-[-2px] hover:shadow-[0_6px_0_#7c3aed] active:translate-y-[2px] active:shadow-none transition-all"
                >
                    <Sparkles className="w-4 h-4 text-yellow-300"/> Nhận xét tự động
                </button>
                <button 
                    onClick={handlePasteClick} 
                    className="flex items-center gap-2 px-5 py-2.5 bg-[#107c41] text-white text-sm font-bold rounded-xl shadow-[0_4px_0_#0b5c30] hover:translate-y-[-2px] hover:shadow-[0_6px_0_#0b5c30] active:translate-y-[2px] active:shadow-none transition-all"
                >
                    <ClipboardPaste className="w-4 h-4"/> Dán Excel
                </button>
                <button 
                    onClick={triggerDelete} 
                    className={`flex items-center gap-2 px-5 py-2.5 bg-[#d83b01] text-white text-sm font-bold rounded-xl shadow-[0_4px_0_#a82b00] hover:translate-y-[-2px] hover:shadow-[0_6px_0_#a82b00] active:translate-y-[2px] active:shadow-none transition-all ${selectedIds.length === 0 ? 'opacity-70 cursor-not-allowed' : ''}`}
                >
                    <Trash2 className="w-4 h-4"/> Xóa ({selectedIds.length})
                </button>
                <button 
                    onClick={triggerSave} 
                    className="flex items-center gap-2 px-5 py-2.5 bg-[#0078d4] text-white text-sm font-bold rounded-xl shadow-[0_4px_0_#005a9e] hover:translate-y-[-2px] hover:shadow-[0_6px_0_#005a9e] active:translate-y-[2px] active:shadow-none transition-all"
                >
                    <Save className="w-4 h-4"/> Lưu lại
                </button>
            </div>
          </div>
      )}

      {/* 3. Table */}
      <div className="flex-1 overflow-auto custom-scrollbar bg-slate-50 relative">
        {isReadOnly && (
            <div className="sticky top-14 left-0 right-0 bg-yellow-100 border-b border-yellow-200 px-4 py-2 text-yellow-800 text-sm font-bold flex items-center justify-center gap-2 z-10">
                <Lock className="w-4 h-4"/> Chế độ xem: Bạn không có quyền chỉnh sửa sổ điểm.
            </div>
        )}
        <table className="w-full border-collapse text-sm">
           <thead className="bg-[#0078d4] text-white sticky top-0 z-20 shadow-md">
              <tr>
                 <th className="border-r border-blue-400/30 p-3 w-12 text-center" rowSpan={2}>
                     {!isReadOnly && (
                        <input 
                            type="checkbox" 
                            onChange={toggleSelectAll} 
                            checked={filteredStudents.length > 0 && selectedIds.length === filteredStudents.length}
                            className="cursor-pointer w-5 h-5 accent-white/20"
                        />
                     )}
                 </th>
                 <th className="border-r border-blue-400/30 p-3 w-14 text-center font-bold" rowSpan={2}>STT</th>
                 <th className="border-r border-blue-400/30 p-3 w-32 text-center font-bold" rowSpan={2}>Mã định danh</th>
                 <th className="border-r border-blue-400/30 p-3 text-left min-w-[200px] font-bold" rowSpan={2}>Họ tên</th>
                 <th className="border-b border-blue-400/30 p-2 text-center font-bold" colSpan={2}>ĐĐGtx</th>
                 <th className="border-r border-blue-400/30 border-l border-blue-400/30 p-3 w-24 text-center font-bold" rowSpan={2}>ĐĐGgk</th>
                 <th className="border-r border-blue-400/30 p-3 w-24 text-center font-bold" rowSpan={2}>ĐĐGck</th>
                 <th className="border-r border-blue-400/30 p-3 w-28 text-center font-bold" rowSpan={2}>ĐTBmhk1</th>
                 <th className="border-r border-blue-400/30 p-3 text-center font-bold" rowSpan={2}>Nhận xét (HK1)</th>
              </tr>
              <tr>
                 <th className="border-r border-blue-400/30 p-2 w-16 text-center font-semibold bg-blue-600/50">1</th>
                 <th className="border-r border-blue-400/30 p-2 w-16 text-center font-semibold bg-blue-600/50">2</th>
              </tr>
           </thead>
           <tbody className="bg-white">
              {filteredStudents.map((s, idx) => {
                  const avgVal = calculateAvg(s);
                  const hasScores = s.scores.tx1 !== 0 || s.scores.tx2 !== 0 || s.scores.gk !== 0 || s.scores.ck !== 0;
                  const avg = hasScores ? avgVal.toFixed(1) : '';
                  
                  const isSelected = selectedIds.includes(s.id);
                  return (
                    <tr key={s.id} className={`group transition-all border-b border-slate-100 ${isSelected ? 'bg-blue-50' : 'hover:bg-slate-50'}`}>
                        <td className="border-r border-slate-100 text-center p-3">
                            {!isReadOnly && <input type="checkbox" checked={isSelected} onChange={() => toggleSelectOne(s.id)} className="cursor-pointer w-4 h-4 accent-blue-600" />}
                        </td>
                        <td className="border-r border-slate-100 text-center p-3 text-slate-500 font-medium">{idx+1}</td>
                        <td className="border-r border-slate-100 text-center p-3 font-mono text-slate-600 bg-slate-50/50">{s.code}</td>
                        <td className="border-r border-slate-100 p-3 font-bold text-slate-700">{s.name}</td>
                        <td className="border-r border-slate-100 p-0">
                            <input readOnly={isReadOnly} type="number" className={`w-full h-full text-center p-3 outline-none bg-transparent focus:bg-blue-50 focus:ring-2 focus:ring-inset focus:ring-blue-500 font-medium ${isReadOnly ? 'cursor-default' : ''}`} value={s.scores.tx1 || ''} onChange={e=>handleScoreChange(s.id, 'tx1', e.target.value)} />
                        </td>
                        <td className="border-r border-slate-100 p-0">
                            <input readOnly={isReadOnly} type="number" className={`w-full h-full text-center p-3 outline-none bg-transparent focus:bg-blue-50 focus:ring-2 focus:ring-inset focus:ring-blue-500 font-medium ${isReadOnly ? 'cursor-default' : ''}`} value={s.scores.tx2 || ''} onChange={e=>handleScoreChange(s.id, 'tx2', e.target.value)} />
                        </td>
                        <td className="border-r border-slate-100 p-0 bg-blue-50/30">
                            <input readOnly={isReadOnly} type="number" className={`w-full h-full text-center p-3 outline-none bg-transparent focus:bg-blue-100 focus:ring-2 focus:ring-inset focus:ring-blue-500 font-bold text-blue-700 ${isReadOnly ? 'cursor-default' : ''}`} value={s.scores.gk || ''} onChange={e=>handleScoreChange(s.id, 'gk', e.target.value)} />
                        </td>
                        <td className="border-r border-slate-100 p-0 bg-red-50/30">
                            <input readOnly={isReadOnly} type="number" className={`w-full h-full text-center p-3 outline-none bg-transparent focus:bg-red-100 focus:ring-2 focus:ring-inset focus:ring-red-500 font-bold text-red-600 ${isReadOnly ? 'cursor-default' : ''}`} value={s.scores.ck || ''} onChange={e=>handleScoreChange(s.id, 'ck', e.target.value)} />
                        </td>
                        <td className="border-r border-slate-100 text-center font-black text-slate-800 bg-slate-100">{avg}</td>
                        <td className="p-0 relative group/cell">
                            <input readOnly={isReadOnly} type="text" className={`w-full h-full p-3 pr-10 outline-none bg-transparent focus:bg-yellow-50 focus:ring-2 focus:ring-inset focus:ring-yellow-400 text-slate-600 text-sm ${isReadOnly ? 'cursor-default' : ''}`} value={s.comment || ''} onChange={e=>handleCommentChange(s.id, e.target.value)} />
                            {!isReadOnly && (
                                <button 
                                    onClick={() => handleAutoCommentOne(s.id)}
                                    className="absolute right-2 top-1/2 -translate-y-1/2 opacity-0 group-hover/cell:opacity-100 p-1.5 hover:bg-purple-100 text-purple-600 rounded-md transition-all"
                                    title="Tạo nhận xét tự động"
                                >
                                    <Wand2 className="w-4 h-4"/>
                                </button>
                            )}
                        </td>
                    </tr>
                  )
              })}
           </tbody>
        </table>
        
        {filteredStudents.length === 0 && (
            <div className="flex flex-col items-center justify-center h-96 text-slate-400">
                <div className="w-24 h-24 bg-slate-100 rounded-full flex items-center justify-center mb-6 shadow-inner">
                    <AlertCircle className="w-10 h-10 opacity-30"/>
                </div>
                <p className="text-xl font-bold text-slate-500">Danh sách lớp {filterClass} trống</p>
                {!isReadOnly && (
                    <div className="mt-4 flex flex-col items-center gap-2">
                        <p className="text-sm">Nhấn nút <strong className="text-[#107c41]">Dán Excel</strong> phía trên để nhập dữ liệu.</p>
                    </div>
                )}
            </div>
        )}
      </div>

      {/* Confirmation Modal */}
      {confirmAction.type && (
          <div className="absolute inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-fade-in">
              <div className="bg-white rounded-2xl shadow-2xl p-6 max-w-sm w-full animate-scale-in text-center border-t-8 border-transparent" 
                   style={{borderColor: confirmAction.type === 'delete' ? '#ef4444' : '#0078d4'}}>
                  
                  <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 ${confirmAction.type === 'delete' ? 'bg-red-100 text-red-600' : 'bg-blue-100 text-blue-600'}`}>
                      {confirmAction.type === 'delete' ? <Trash2 className="w-8 h-8"/> : <Check className="w-8 h-8"/>}
                  </div>
                  
                  <h3 className="text-xl font-bold text-slate-800 mb-2">
                      {confirmAction.type === 'delete' ? 'Xác nhận xóa?' : 'Xác nhận lưu?'}
                  </h3>
                  
                  <div className="flex gap-3 justify-center mt-6">
                      <button onClick={() => setConfirmAction({type: null})} className="px-5 py-2.5 font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors">Hủy bỏ</button>
                      <button 
                        onClick={executeAction} 
                        className={`px-5 py-2.5 text-white font-bold rounded-xl shadow-lg transition-colors ${confirmAction.type === 'delete' ? 'bg-red-600 hover:bg-red-700' : 'bg-[#0078d4] hover:bg-[#005a9e]'}`}
                      >
                        {confirmAction.type === 'delete' ? 'Đồng ý xóa' : 'Đồng ý lưu'}
                      </button>
                  </div>
              </div>
          </div>
      )}

      {/* Paste Modal */}
      {isPasteModalOpen && !isReadOnly && (
          <div className="absolute inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
              <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg p-8 animate-scale-in border-t-8 border-[#107c41]">
                  <div className="flex justify-between items-start mb-6">
                      <div>
                        <h3 className="text-2xl font-black text-slate-800 flex items-center gap-2">
                            <ClipboardPaste className="w-8 h-8 text-[#107c41]"/>
                            Nhập Excel ({filterClass})
                        </h3>
                        <p className="text-slate-500 mt-1">Dán dữ liệu trực tiếp từ bảng tính vào lớp đang chọn</p>
                      </div>
                      <button onClick={() => setIsPasteModalOpen(false)} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
                          <X className="w-6 h-6 text-slate-400"/>
                      </button>
                  </div>
                  
                  <textarea 
                      value={pasteContent}
                      onChange={(e) => setPasteContent(e.target.value)}
                      className="w-full h-48 border-2 border-slate-200 rounded-xl p-4 text-sm font-mono focus:border-[#107c41] focus:ring-4 focus:ring-green-100 outline-none transition-all resize-none bg-slate-50"
                      placeholder={`STT\tMã HS\tHọ và Tên\tTX1\tTX2\tGK\tCK\tĐTB\tNhận xét\n1\tHS01\tNguyễn Văn A\t8\t9\t8.5\t9\t8.8\tTốt...`}
                      autoFocus
                  />
                  
                  <div className="flex justify-end gap-3 mt-6">
                      <button 
                          onClick={() => setIsPasteModalOpen(false)}
                          className="px-6 py-3 text-slate-600 font-bold hover:bg-slate-100 rounded-xl transition-colors"
                      >
                          Hủy bỏ
                      </button>
                      <button 
                          onClick={handleManualPasteSubmit}
                          className="px-8 py-3 bg-[#107c41] text-white font-bold rounded-xl shadow-[0_4px_0_#0b5c30] hover:translate-y-[-2px] hover:shadow-[0_6px_0_#0b5c30] active:translate-y-[2px] active:shadow-none transition-all flex items-center gap-2"
                      >
                          <Check className="w-5 h-5"/>
                          Xác nhận
                      </button>
                  </div>
              </div>
          </div>
      )}
    </div>
  );
};
