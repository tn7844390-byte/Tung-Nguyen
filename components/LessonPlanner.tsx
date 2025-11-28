
import React, { useState } from 'react';
import { generate5512Lesson, generateSlides, generateTestMatrix } from '../services/geminiService';
import { LessonPlanConfig, SlidePage } from '../types';
import { Loader2, Download, RefreshCw, FileText, MonitorPlay, CheckSquare, Image as ImageIcon, Copy, FileDown, Sparkles, Mic, ArrowRight, Plus, Code, X } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

type TabType = '5512' | 'SLIDE' | 'MATRIX';

export const LessonPlanner: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabType>('5512');
  const [loading, setLoading] = useState(false);
  const [result5512, setResult5512] = useState<string>('');
  const [resultSlides, setResultSlides] = useState<SlidePage[]>([]);
  const [resultMatrix, setResultMatrix] = useState<string>('');
  
  const [slideMode, setSlideMode] = useState<'design' | 'image' | 'docs' | 'code'>('design');
  const [isTemplateModalOpen, setIsTemplateModalOpen] = useState(false);

  // Updated Default Config for GDCD 6 Teacher
  const [config, setConfig] = useState<LessonPlanConfig>({
    topic: 'Tự hào truyền thống gia đình dòng họ',
    grade: 'Lớp 6',
    duration: '45 phút',
    objectives: 'Giúp học sinh hiểu và tự hào về truyền thống tốt đẹp của gia đình.'
  });

  const templates = [
      { id: 'modern', name: 'Hiện đại', img: 'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?w=500&q=80' },
      { id: 'playful', name: 'Vui nhộn', img: 'https://images.unsplash.com/photo-1502086223501-681a6a300552?w=500&q=80' },
      { id: 'minimal', name: 'Tối giản', img: 'https://images.unsplash.com/photo-1494438639946-1ebd1d20bf85?w=500&q=80' },
      { id: 'nature', name: 'Thiên nhiên', img: 'https://images.unsplash.com/photo-1472214103451-9374bd1c798e?w=500&q=80' },
      { id: 'tech', name: 'Công nghệ', img: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=500&q=80' },
      { id: 'history', name: 'Lịch sử', img: 'https://images.unsplash.com/photo-1461360370896-922624d12aa1?w=500&q=80' },
      { id: 'science', name: 'Khoa học', img: 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=500&q=80' },
      { id: 'creative', name: 'Sáng tạo', img: 'https://images.unsplash.com/photo-1501618669935-18b6ecb13d6d?w=500&q=80' },
      { id: 'math', name: 'Toán học', img: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=500&q=80' },
      { id: 'geo', name: 'Địa lý', img: 'https://images.unsplash.com/photo-1524661135-423995f22d0b?w=500&q=80' },
      { id: 'literature', name: 'Văn học', img: 'https://images.unsplash.com/photo-1457369804613-52c61a468e7d?w=500&q=80' },
      { id: 'professional', name: 'Chuyên nghiệp', img: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=500&q=80' }
  ];

  const handleGenerate = async () => {
    if (!config.topic) return;
    setLoading(true);
    try {
      if (activeTab === '5512') {
        const res = await generate5512Lesson(config);
        setResult5512(res);
      } else if (activeTab === 'SLIDE') {
        const res = await generateSlides(config);
        setResultSlides(res);
      } else {
        const res = await generateTestMatrix(config);
        setResultMatrix(res);
      }
    } catch (e) {
      alert("Lỗi kết nối AI");
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = (content: string, filename: string) => {
      const blob = new Blob([content], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
  };

  const tabs = [
    { id: '5512', label: 'KHBD (5512)', icon: <FileText className="w-5 h-5"/>, color: 'text-blue-700', activeBg: 'bg-white', borderColor: 'border-blue-600' },
    { id: 'SLIDE', label: 'Bài giảng (PPT)', icon: <MonitorPlay className="w-5 h-5"/>, color: 'text-purple-700', activeBg: 'bg-white', borderColor: 'border-purple-600' },
    { id: 'MATRIX', label: 'Đề kiểm tra (7991)', icon: <CheckSquare className="w-5 h-5"/>, color: 'text-rose-700', activeBg: 'bg-white', borderColor: 'border-rose-600' }
  ];

  const getSlidePlaceholder = () => {
      switch(slideMode) {
          case 'image': return "Mô tả hình ảnh bạn muốn tạo...";
          case 'docs': return "Mô tả tài liệu bạn muốn soạn thảo...";
          case 'code': return "Mô tả đoạn mã bạn muốn viết...";
          default: return "Mô tả ý tưởng của bạn để tôi hiện thực hóa (VD: Bài giảng GDCD 6 - Yêu thương con người)";
      }
  }

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] relative">
      
      {/* 3D Folder Tabs */}
      <div className="flex px-4 pt-4 gap-2 items-end">
        {tabs.map(t => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id as TabType)}
            className={`
                relative px-6 py-3 font-bold text-sm transition-all rounded-t-xl border-t-2 border-x-2 
                ${activeTab === t.id 
                    ? `bg-white ${t.borderColor} ${t.color} border-b-0 translate-y-[2px] z-10 shadow-[0_-4px_10px_rgba(0,0,0,0.05)]` 
                    : 'bg-slate-200 border-transparent text-slate-500 hover:bg-slate-100 hover:text-slate-700 z-0'
                }
            `}
          >
            <div className="flex items-center gap-2">
                {t.icon} {t.label}
            </div>
            {/* Hiding the bottom border line for active tab to merge with content */}
            {activeTab === t.id && <div className="absolute -bottom-[2px] left-0 right-0 h-[4px] bg-white z-20"></div>}
          </button>
        ))}
      </div>

      {/* Content Area */}
      <div className="flex-1 bg-white p-8 rounded-b-2xl rounded-tr-2xl shadow-xl border-2 border-t-0 border-slate-200 overflow-y-auto custom-scrollbar relative z-0">
        
        {/* 1. KHBD 5512 VIEW */}
        {activeTab === '5512' && (
          <div className="animate-fade-in space-y-8">
             <div className="bg-slate-50 p-6 rounded-2xl border-2 border-slate-200 shadow-inner">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                   <div className="md:col-span-1">
                     <label className="text-xs font-extrabold text-slate-500 uppercase tracking-wider mb-1 block">Chủ đề bài dạy</label>
                     <input value={config.topic} onChange={e => setConfig({...config, topic: e.target.value})} className="w-full p-3 border-2 border-slate-200 rounded-xl focus:border-blue-500 focus:ring-0 font-semibold text-slate-700 shadow-sm" />
                   </div>
                   <div>
                     <label className="text-xs font-extrabold text-slate-500 uppercase tracking-wider mb-1 block">Lớp</label>
                     <input value={config.grade} onChange={e => setConfig({...config, grade: e.target.value})} className="w-full p-3 border-2 border-slate-200 rounded-xl focus:border-blue-500 focus:ring-0 font-semibold text-slate-700 shadow-sm" />
                   </div>
                   <div>
                     <label className="text-xs font-extrabold text-slate-500 uppercase tracking-wider mb-1 block">Thời lượng</label>
                     <input value={config.duration} onChange={e => setConfig({...config, duration: e.target.value})} className="w-full p-3 border-2 border-slate-200 rounded-xl focus:border-blue-500 focus:ring-0 font-semibold text-slate-700 shadow-sm" />
                   </div>
                   <div className="flex items-end">
                     <button onClick={handleGenerate} disabled={loading} className="w-full py-3 bg-blue-600 text-white font-bold rounded-xl shadow-[0_4px_0_rgb(29,78,216)] active:shadow-none active:translate-y-[4px] hover:bg-blue-500 transition-all flex items-center justify-center gap-2">
                        {loading ? <Loader2 className="animate-spin"/> : <RefreshCw/>}
                        Tạo Giáo Án
                     </button>
                   </div>
                </div>
                <div className="mt-4">
                    <label className="text-xs font-extrabold text-slate-500 uppercase tracking-wider mb-1 block">Mục tiêu</label>
                    <input value={config.objectives} onChange={e => setConfig({...config, objectives: e.target.value})} className="w-full p-3 border-2 border-slate-200 rounded-xl focus:border-blue-500 focus:ring-0 font-medium text-slate-700 shadow-sm" placeholder="Nhập mục tiêu..." />
                </div>
             </div>

             <div className="flex justify-between items-center border-b-2 border-slate-100 pb-4">
                <h3 className="text-2xl font-black text-slate-800">Kết quả</h3>
                <div className="flex gap-3">
                    <button 
                         onClick={() => {navigator.clipboard.writeText(result5512); alert("Đã sao chép!")}}
                         disabled={!result5512}
                         className="flex items-center gap-2 px-4 py-2 bg-white border-2 border-slate-200 text-slate-700 rounded-lg font-bold hover:bg-slate-50 disabled:opacity-50 shadow-sm active:translate-y-[2px]"
                    >
                        <Copy className="w-4 h-4"/> Copy
                    </button>
                    <button 
                        onClick={() => handleDownload(result5512, `KHBD_${config.topic}.doc`)}
                        disabled={!result5512}
                        className="flex items-center gap-2 px-4 py-2 bg-blue-50 border-2 border-blue-200 text-blue-700 rounded-lg font-bold hover:bg-blue-100 disabled:opacity-50 shadow-sm active:translate-y-[2px]"
                    >
                        <FileDown className="w-4 h-4"/> Xuất Word
                    </button>
                </div>
             </div>
             {result5512 ? (
                <div className="prose prose-slate max-w-none prose-headings:text-blue-800 bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                    <ReactMarkdown>{result5512}</ReactMarkdown>
                </div>
             ) : (
                <EmptyState icon={<FileText className="w-20 h-20 text-slate-200"/>} text="Nhập thông tin và nhấn nút Tạo Giáo Án để bắt đầu."/>
             )}
          </div>
        )}

        {/* 2. SLIDES VIEW */}
        {activeTab === 'SLIDE' && (
            <div className="animate-fade-in h-full flex flex-col">
                <div className="mb-8 relative z-10">
                   {/* Top Mode Selectors */}
                   <div className="flex justify-center mb-6 gap-4">
                       {['design', 'image', 'docs', 'code'].map((m) => (
                           <button 
                             key={m}
                             onClick={() => setSlideMode(m as any)}
                             className={`px-6 py-2 rounded-full text-sm font-bold flex items-center gap-2 transition-all border-2 
                             ${slideMode === m 
                                ? 'bg-purple-100 text-purple-700 border-purple-300 shadow-inner' 
                                : 'bg-white text-slate-500 border-slate-200 hover:border-purple-200 hover:text-purple-600 shadow-sm'}`}
                           >
                               {m === 'design' && <Sparkles className="w-4 h-4"/>}
                               {m === 'image' && <ImageIcon className="w-4 h-4"/>}
                               {m === 'docs' && <FileText className="w-4 h-4"/>}
                               {m === 'code' && <Code className="w-4 h-4"/>}
                               <span className="capitalize">{m}</span>
                           </button>
                       ))}
                       <button 
                           onClick={() => setIsTemplateModalOpen(true)}
                           className="px-5 py-2 rounded-full bg-gradient-to-r from-pink-500 to-purple-600 text-white text-sm font-bold flex items-center gap-2 shadow-lg shadow-purple-200 transform hover:scale-105 transition-transform cursor-pointer border-2 border-white"
                       >
                           <Sparkles className="w-4 h-4"/> Canva AI
                       </button>
                   </div>

                   {/* Magic Input Bar */}
                   <div className="max-w-4xl mx-auto relative group">
                        <div className="absolute -inset-1 bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 rounded-2xl blur opacity-30 group-hover:opacity-60 transition duration-500"></div>
                        <div className="relative bg-white rounded-2xl shadow-2xl p-2 flex items-center gap-3 border border-slate-100">
                            <button className="p-3 bg-slate-50 rounded-xl hover:bg-slate-100 text-slate-500 transition-colors">
                                <Plus className="w-6 h-6"/>
                            </button>
                            <input 
                                type="text" 
                                value={config.topic}
                                onChange={(e) => setConfig({...config, topic: e.target.value})}
                                placeholder={getSlidePlaceholder()}
                                className="flex-1 bg-transparent border-none outline-none text-xl text-slate-800 placeholder:text-slate-400 font-medium px-2 h-12"
                            />
                            <div className="flex items-center gap-2 border-l-2 border-slate-100 pl-3">
                                <button className="p-3 text-slate-400 hover:text-purple-600 rounded-xl hover:bg-purple-50 transition-colors">
                                    <Mic className="w-6 h-6"/>
                                </button>
                                <button 
                                    onClick={handleGenerate}
                                    disabled={loading}
                                    className="px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl font-bold shadow-lg hover:shadow-xl hover:scale-105 transition-all disabled:opacity-50 flex items-center gap-2"
                                >
                                    {loading ? <Loader2 className="w-5 h-5 animate-spin"/> : <ArrowRight className="w-5 h-5"/>}
                                    <span>Tạo</span>
                                </button>
                            </div>
                        </div>
                   </div>
                </div>

                {/* Results Grid */}
                <div className="flex-1 overflow-y-auto mt-4 custom-scrollbar">
                    {resultSlides.length > 0 ? (
                        <div>
                             <div className="flex justify-between items-center mb-6">
                                <h3 className="font-bold text-slate-700 text-lg">Kết quả thiết kế ({resultSlides.length} slides)</h3>
                                <button 
                                    onClick={() => handleDownload(JSON.stringify(resultSlides, null, 2), "baigiang.json")}
                                    className="text-sm flex items-center gap-2 text-white font-bold bg-purple-600 hover:bg-purple-700 px-4 py-2 rounded-lg shadow-md shadow-purple-200 transition-all"
                                >
                                    <Download className="w-4 h-4"/> Tải xuống PPTX
                                </button>
                             </div>
                             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 pb-10">
                                {resultSlides.map((slide, idx) => (
                                    <div key={idx} className="bg-white rounded-2xl shadow-xl border-2 border-slate-100 overflow-hidden flex flex-col group hover:-translate-y-2 transition-transform duration-300">
                                        <div className="h-44 bg-slate-100 relative overflow-hidden border-b border-slate-100">
                                            <img 
                                                src={`https://source.unsplash.com/800x600/?${slide.imageKeyword || 'education'}`} 
                                                alt="Slide visual" 
                                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                                                onError={(e) => (e.currentTarget.src = 'https://via.placeholder.com/800x600?text=TeacherMate+AI')}
                                            />
                                            <div className="absolute top-3 left-3 bg-white/90 text-slate-800 text-xs font-bold px-3 py-1.5 rounded-full shadow-sm">Slide {idx+1}</div>
                                        </div>
                                        <div className="p-5 flex-1 flex flex-col">
                                            <h4 className="font-bold text-xl text-slate-800 mb-3 leading-tight">{slide.title}</h4>
                                            <div className="text-sm text-slate-500 line-clamp-4 leading-relaxed mb-4 flex-1">{slide.content}</div>
                                            <button className="w-full py-2 border-2 border-slate-100 rounded-lg text-sm font-bold text-slate-600 hover:border-purple-200 hover:bg-purple-50 hover:text-purple-700 transition-colors flex items-center justify-center gap-2">
                                                <ImageIcon className="w-4 h-4"/> Tạo ảnh minh họa AI
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center h-60 text-slate-400 mt-10 border-2 border-dashed border-slate-200 rounded-3xl bg-slate-50/50">
                            <Sparkles className="w-12 h-12 mb-4 text-purple-300"/>
                            <p className="font-medium text-lg">Không gian sáng tạo trống.</p>
                            <p className="text-sm">Hãy nhập ý tưởng để AI bắt đầu thiết kế.</p>
                        </div>
                    )}
                </div>
            </div>
        )}

        {/* 3. TEST MATRIX VIEW */}
        {activeTab === 'MATRIX' && (
            <div className="animate-fade-in space-y-8">
                <div className="bg-rose-50/50 p-6 rounded-2xl border-2 border-rose-100 shadow-inner">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                        <div className="md:col-span-1">
                            <label className="text-xs font-extrabold text-rose-500 uppercase tracking-wider mb-1 block">Chủ đề kiểm tra</label>
                            <input value={config.topic} onChange={e => setConfig({...config, topic: e.target.value})} className="w-full p-3 border-2 border-rose-200 rounded-xl focus:border-rose-500 focus:ring-0 font-semibold text-slate-700 bg-white" />
                        </div>
                        <div>
                            <label className="text-xs font-extrabold text-rose-500 uppercase tracking-wider mb-1 block">Lớp</label>
                            <input value={config.grade} onChange={e => setConfig({...config, grade: e.target.value})} className="w-full p-3 border-2 border-rose-200 rounded-xl focus:border-rose-500 focus:ring-0 font-semibold text-slate-700 bg-white" />
                        </div>
                        <div>
                            <label className="text-xs font-extrabold text-rose-500 uppercase tracking-wider mb-1 block">Thời gian</label>
                            <input value={config.duration} onChange={e => setConfig({...config, duration: e.target.value})} className="w-full p-3 border-2 border-rose-200 rounded-xl focus:border-rose-500 focus:ring-0 font-semibold text-slate-700 bg-white" />
                        </div>
                        <div className="flex items-end">
                            <button onClick={handleGenerate} disabled={loading} className="w-full py-3 bg-rose-600 text-white font-bold rounded-xl shadow-[0_4px_0_rgb(190,18,60)] active:shadow-none active:translate-y-[4px] hover:bg-rose-500 transition-all flex items-center justify-center gap-2">
                                {loading ? <Loader2 className="animate-spin"/> : <RefreshCw/>}
                                Tạo Ma Trận
                            </button>
                        </div>
                    </div>
                </div>

                <div className="flex justify-between items-center border-b-2 border-slate-100 pb-4">
                    <h3 className="text-2xl font-black text-rose-800">Kết quả</h3>
                    <button 
                        onClick={() => handleDownload(resultMatrix, `MaTran_${config.topic}.doc`)}
                        disabled={!resultMatrix}
                        className="flex items-center gap-2 px-5 py-2 bg-white border-2 border-rose-200 text-rose-700 rounded-xl font-bold hover:bg-rose-50 disabled:opacity-50 shadow-sm active:translate-y-[2px] transition-all"
                    >
                        <Download className="w-4 h-4"/> Xuất Word
                    </button>
                </div>
                {resultMatrix ? (
                    <div className="prose prose-slate max-w-none prose-table:border prose-th:bg-rose-50 prose-th:text-rose-800 bg-white p-8 rounded-2xl shadow-sm border border-slate-100">
                        <ReactMarkdown>{resultMatrix}</ReactMarkdown>
                    </div>
                ) : (
                    <EmptyState icon={<CheckSquare className="w-20 h-20 text-rose-200"/>} text="Hệ thống sẽ xây dựng ma trận và đề kiểm tra theo định hướng phát triển năng lực."/>
                )}
            </div>
        )}
      </div>

      {/* TEMPLATE GALLERY MODAL */}
      {isTemplateModalOpen && (
          <div className="absolute inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-fade-in">
              <div className="bg-white w-full max-w-4xl rounded-3xl shadow-2xl overflow-hidden animate-scale-in flex flex-col max-h-[90vh]">
                  <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-white sticky top-0 z-10">
                      <div>
                          <h3 className="text-2xl font-black text-slate-800">Kho Giao Diện Mẫu</h3>
                          <p className="text-slate-500">Chọn phong cách để AI thiết kế bài giảng cho bạn</p>
                      </div>
                      <button onClick={() => setIsTemplateModalOpen(false)} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
                          <X className="w-6 h-6 text-slate-400"/>
                      </button>
                  </div>
                  <div className="p-8 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 overflow-y-auto custom-scrollbar">
                      {templates.map(t => (
                          <div 
                              key={t.id} 
                              onClick={() => { setIsTemplateModalOpen(false); alert(`Đã áp dụng mẫu: ${t.name}`); }}
                              className="group cursor-pointer rounded-2xl overflow-hidden border-2 border-transparent hover:border-purple-500 shadow-sm hover:shadow-xl transition-all relative"
                          >
                              <div className="aspect-video relative bg-slate-100">
                                  <img src={t.img} alt={t.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"/>
                                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors"></div>
                              </div>
                              <div className="p-3 text-center font-bold text-slate-700 group-hover:bg-purple-50 group-hover:text-purple-700 transition-colors">
                                  {t.name}
                              </div>
                              <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 bg-purple-600 text-white p-1 rounded-full shadow-lg transition-opacity">
                                  <Sparkles className="w-4 h-4"/>
                              </div>
                          </div>
                      ))}
                  </div>
              </div>
          </div>
      )}

    </div>
  );
};

const EmptyState = ({icon, text}: {icon: React.ReactNode, text: string}) => (
    <div className="h-full flex flex-col items-center justify-center text-slate-400 min-h-[300px]">
        <div className="w-32 h-32 bg-slate-50 rounded-full flex items-center justify-center mb-6 shadow-inner border border-slate-100">
            {icon}
        </div>
        <p className="text-xl font-bold text-slate-600 max-w-md text-center">{text}</p>
    </div>
);
