
import React, { useState, useRef, useEffect } from 'react';
import { Briefcase, FileText, Download, Upload, FolderOpen, Loader2, X, Save, Edit3, FileSpreadsheet } from 'lucide-react';
import { PlanDocument } from '../types';
import { storageService } from '../services/storageService';

export const ProfessionalPlan: React.FC = () => {
  const [activeTab, setActiveTab] = useState(0);
  const [loadingUpload, setLoadingUpload] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<PlanDocument[]>([]);

  // Editor Modal State
  const [editingDoc, setEditingDoc] = useState<PlanDocument | null>(null);
  const [editorContent, setEditorContent] = useState('');
  const [editorTitle, setEditorTitle] = useState('');

  // Initial Data (Only if storage is empty)
  const INITIAL_DOCS: PlanDocument[] = [
      { 
          id: '1', 
          name: "Ke_hoach_nam_hoc_2024_2025.doc", 
          date: "10/09/2024", 
          size: "12 KB", 
          categoryIdx: 0,
          type: 'doc',
          content: "CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM\nĐộc lập - Tự do - Hạnh phúc\n\nKẾ HOẠCH NĂM HỌC 2024 - 2025\n\nI. ĐẶC ĐIỂM TÌNH HÌNH\n1. Thuận lợi: ...\n2. Khó khăn: ...\n\nII. MỤC TIÊU CHUNG\n- Nâng cao chất lượng giáo dục toàn diện.\n- Đẩy mạnh ứng dụng CNTT trong dạy học."
      },
      { 
          id: '2', 
          name: "Phan_cong_chuyen_mon_HK1.xls", 
          date: "15/09/2024", 
          size: "8 KB", 
          categoryIdx: 4,
          type: 'xls',
          content: "STT\tHọ tên\tChuyên môn\tLớp dạy\n1\tNguyễn Thanh Tùng\tGDCD\t6.1, 6.2, 7.1\n2\tTrần Thị Mai\tToán\t8.1, 9.2"
      },
      {
          id: '4',
          name: "Cong_van_huong_dan_nhiem_vu_nam_hoc.doc",
          date: "05/09/2024",
          size: "25 KB",
          categoryIdx: 5, 
          type: 'doc',
          content: "BỘ GIÁO DỤC VÀ ĐÀO TẠO\n\nCÔNG VĂN\nV/v Hướng dẫn thực hiện nhiệm vụ năm học..."
      }
  ];

  // Load from Storage
  useEffect(() => {
      const saved = storageService.getPlans();
      if (saved.length > 0) {
          setFiles(saved);
      } else {
          setFiles(INITIAL_DOCS);
          storageService.savePlans(INITIAL_DOCS);
      }
  }, []);

  const tabs = [
      "Kế hoạch nhà trường",
      "Kế hoạch tổ chuyên môn",
      "Kế hoạch giáo dục cá nhân",
      "Phân phối chương trình",
      "Phân công chuyên môn",
      "Văn bản - Công văn"
  ];

  const updateFilesAndSave = (newFiles: PlanDocument[]) => {
      setFiles(newFiles);
      storageService.savePlans(newFiles);
  };

  const handleUploadClick = () => {
      fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
          setLoadingUpload(true);
          setTimeout(() => {
              const newFile: PlanDocument = {
                  id: Date.now().toString(),
                  name: file.name,
                  date: new Date().toLocaleDateString('vi-VN'),
                  size: (file.size / 1024).toFixed(1) + " KB",
                  content: "Nội dung tài liệu tải lên...",
                  categoryIdx: activeTab,
                  type: file.name.endsWith('xls') || file.name.endsWith('xlsx') ? 'xls' : 'doc'
              };
              const updated = [newFile, ...files];
              updateFilesAndSave(updated);
              setLoadingUpload(false);
              alert("Tải lên thành công và đã lưu!");
              if(fileInputRef.current) fileInputRef.current.value = '';
          }, 1000);
      }
  };

  const openEditor = (doc: PlanDocument) => {
      setEditingDoc(doc);
      setEditorTitle(doc.name);
      setEditorContent(doc.content);
  };

  const closeEditor = () => {
      setEditingDoc(null);
  };

  const saveContent = () => {
      if (!editingDoc) return;
      
      const updatedFiles = files.map(f => {
          if (f.id === editingDoc.id) {
              return { ...f, name: editorTitle, content: editorContent };
          }
          return f;
      });
      
      updateFilesAndSave(updatedFiles);
      setEditingDoc(null);
      alert("Đã lưu nội dung cập nhật vào hệ thống!");
  };

  const downloadFile = (doc: PlanDocument) => {
      const blob = new Blob([doc.content], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = doc.name;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
  };

  const filteredFiles = files.filter(f => f.categoryIdx === activeTab);

  const getIcon = (type: string) => {
      if (type === 'xls') return <FileSpreadsheet className="w-6 h-6 text-green-600"/>;
      return <FileText className="w-6 h-6 text-blue-600"/>;
  };

  return (
    <div className="h-[calc(100vh-140px)] flex flex-col gap-6 relative">
       {/* Header Card 3D */}
       <div className="bg-gradient-to-r from-cyan-600 to-blue-600 p-8 rounded-2xl shadow-lg shadow-cyan-200 text-white relative overflow-hidden transform transition-transform hover:scale-[1.005]">
           <div className="absolute top-0 right-0 w-64 h-64 bg-white opacity-10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
           <div className="flex items-center gap-4 mb-2 relative z-10">
                <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm shadow-inner">
                    <Briefcase className="w-8 h-8"/>
                </div>
                <div>
                    <h2 className="text-3xl font-extrabold tracking-tight">Kế Hoạch Chuyên Môn</h2>
                    <p className="text-cyan-100 font-medium">Quản lý hồ sơ, sổ sách điện tử & chỉnh sửa trực tuyến</p>
                </div>
           </div>
       </div>

       {/* Main Content Area */}
       <div className="flex-1 bg-white rounded-2xl shadow-xl shadow-slate-200 border border-slate-200 flex flex-col overflow-hidden">
            {/* Folder Tabs */}
            <div className="flex border-b border-slate-200 overflow-x-auto bg-slate-50">
                {tabs.map((t, i) => (
                    <button 
                        key={i}
                        onClick={() => setActiveTab(i)}
                        className={`px-6 py-4 font-bold text-sm whitespace-nowrap transition-all border-b-4 ${
                            activeTab === i 
                            ? 'border-cyan-500 text-cyan-700 bg-white shadow-sm' 
                            : 'border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-100'
                        }`}
                    >
                        {t}
                    </button>
                ))}
            </div>

            <div className="p-6 flex-1 flex flex-col bg-slate-50/30">
                <div className="flex justify-between mb-6">
                    <h3 className="font-bold text-lg text-slate-700 flex items-center gap-2">
                        <FolderOpen className="w-5 h-5 text-amber-500"/> Danh sách tài liệu ({filteredFiles.length})
                    </h3>
                    <div className="flex gap-2">
                        <input type="file" ref={fileInputRef} className="hidden" onChange={handleFileChange} />
                        <button 
                            onClick={handleUploadClick} 
                            disabled={loadingUpload}
                            className="px-4 py-2 bg-white text-slate-700 border border-slate-200 rounded-lg hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200 flex items-center gap-2 font-bold shadow-sm active:translate-y-0.5 transition-all disabled:opacity-50"
                        >
                            {loadingUpload ? <Loader2 className="w-4 h-4 animate-spin"/> : <Upload className="w-4 h-4"/>}
                            {loadingUpload ? 'Đang tải...' : 'Tải tài liệu lên'}
                        </button>
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-4 overflow-y-auto custom-scrollbar pr-2 pb-2">
                    {filteredFiles.length > 0 ? filteredFiles.map((f) => (
                        <div key={f.id} className="flex items-center justify-between p-4 border border-slate-200 rounded-xl bg-white shadow-sm hover:shadow-md hover:border-cyan-200 transition-all group animate-fade-in">
                             <div className="flex items-center gap-4">
                                 <div className="w-12 h-12 bg-slate-50 rounded-lg flex items-center justify-center border border-slate-100 group-hover:bg-cyan-50 group-hover:scale-110 transition-transform">
                                     {getIcon(f.type)}
                                 </div>
                                 <div>
                                     <p className="font-bold text-slate-800 text-lg group-hover:text-cyan-700 transition-colors cursor-pointer" onClick={() => openEditor(f)}>{f.name}</p>
                                     <p className="text-xs text-slate-500 font-medium">{f.date} • {f.size}</p>
                                 </div>
                             </div>
                             <div className="flex items-center gap-2">
                                 <button onClick={() => openEditor(f)} className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors" title="Xem & Sửa">
                                     <Edit3 className="w-5 h-5"/>
                                 </button>
                                 <button onClick={() => downloadFile(f)} className="p-2 text-slate-400 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors" title="Tải xuống">
                                     <Download className="w-5 h-5"/>
                                 </button>
                             </div>
                        </div>
                    )) : (
                        <div 
                            onClick={handleUploadClick}
                            className="border-2 border-dashed border-slate-300 rounded-xl p-12 flex flex-col items-center justify-center text-slate-400 cursor-pointer hover:bg-white hover:border-cyan-400 hover:text-cyan-600 transition-all"
                        >
                            <Upload className="w-12 h-12 mb-3 opacity-50"/>
                            <p className="font-medium">Thư mục trống</p>
                            <p className="text-sm opacity-70">Nhấn để tải tài liệu lên</p>
                        </div>
                    )}
                </div>
            </div>
       </div>

       {/* EDITOR MODAL */}
       {editingDoc && (
           <div className="absolute inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-fade-in">
               <div className="bg-white w-full h-full max-w-4xl max-h-[90%] rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-scale-in">
                   {/* Modal Header */}
                   <div className="flex items-center justify-between p-4 border-b border-slate-200 bg-slate-50">
                       <div className="flex items-center gap-3 flex-1">
                           <div className="p-2 bg-blue-100 rounded-lg text-blue-600">
                               <FileText className="w-6 h-6"/>
                           </div>
                           <input 
                               type="text" 
                               value={editorTitle}
                               onChange={(e) => setEditorTitle(e.target.value)}
                               className="font-bold text-lg text-slate-800 bg-transparent border-b border-transparent hover:border-slate-300 focus:border-blue-500 outline-none px-1 w-full"
                           />
                       </div>
                       <button onClick={closeEditor} className="p-2 hover:bg-red-50 hover:text-red-500 rounded-full transition-colors">
                           <X className="w-6 h-6"/>
                       </button>
                   </div>

                   {/* Toolbar */}
                   <div className="flex items-center gap-2 p-2 border-b border-slate-200 bg-white">
                       <div className="flex gap-1 border-r border-slate-200 pr-2">
                           <button className="p-1.5 hover:bg-slate-100 rounded text-slate-600 font-bold">B</button>
                           <button className="p-1.5 hover:bg-slate-100 rounded text-slate-600 italic">I</button>
                           <button className="p-1.5 hover:bg-slate-100 rounded text-slate-600 underline">U</button>
                       </div>
                       <select className="text-sm border-none outline-none text-slate-600 bg-transparent">
                           <option>Normal Text</option>
                           <option>Heading 1</option>
                           <option>Heading 2</option>
                       </select>
                   </div>

                   {/* Editor Area */}
                   <textarea 
                       value={editorContent}
                       onChange={(e) => setEditorContent(e.target.value)}
                       className="flex-1 p-6 outline-none resize-none font-mono text-slate-700 text-sm leading-relaxed"
                       placeholder="Nhập nội dung tài liệu..."
                   />

                   {/* Modal Footer */}
                   <div className="p-4 border-t border-slate-200 bg-slate-50 flex justify-end gap-3">
                       <button 
                           onClick={closeEditor}
                           className="px-5 py-2.5 text-slate-600 font-bold hover:bg-slate-200 rounded-xl transition-colors"
                       >
                           Đóng
                       </button>
                       <button 
                           onClick={() => downloadFile({...editingDoc, content: editorContent, name: editorTitle})}
                           className="px-5 py-2.5 bg-white border border-slate-300 text-slate-700 font-bold rounded-xl hover:bg-slate-50 transition-colors flex items-center gap-2"
                       >
                           <Download className="w-4 h-4"/> Tải xuống
                       </button>
                       <button 
                           onClick={saveContent}
                           className="px-6 py-2.5 bg-cyan-600 text-white font-bold rounded-xl shadow-lg shadow-cyan-200 hover:bg-cyan-700 hover:translate-y-[-1px] transition-all flex items-center gap-2"
                       >
                           <Save className="w-4 h-4"/> Lưu thay đổi
                       </button>
                   </div>
               </div>
           </div>
       )}
    </div>
  );
};
