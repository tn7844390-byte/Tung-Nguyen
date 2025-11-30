
import React, { useState } from 'react';
import { generateEducationalResources } from '../services/geminiService';
import { Loader2, Search, Library, ExternalLink, Sparkles, Link as LinkIcon, BookOpen } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

export const ResourceHub: React.FC = () => {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string>('');

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    setLoading(true);
    try {
      const data = await generateEducationalResources(query);
      setResult(data);
    } catch (e) {
      setResult("Không thể tìm thấy tài nguyên vào lúc này.");
    } finally {
      setLoading(false);
    }
  };

  const usefulLinks = [
      { name: "Thư viện Violet", url: "https://violet.vn", desc: "Cộng đồng giáo viên lớn nhất VN" },
      { name: "Hocmai.vn", url: "https://hocmai.vn", desc: "Nền tảng học trực tuyến" },
      { name: "Olm.vn", url: "https://olm.vn", desc: "Học liệu và thi trực tuyến" },
      { name: "Hành trang số", url: "https://hanhtrangso.nxbgd.vn", desc: "Sách giáo khoa điện tử" },
      { name: "VietJack", url: "https://vietjack.com", desc: "Giải bài tập & giáo án" },
  ];

  return (
    <div className="h-[calc(100vh-140px)] flex gap-6">
      
      {/* Main Search Area */}
      <div className="flex-1 flex flex-col">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 mb-6">
            <h2 className="text-2xl font-bold text-slate-800 mb-4 flex items-center gap-2">
                <Library className="w-6 h-6 text-amber-500"/>
                Kho Tài Nguyên & Trợ lý AI
            </h2>
            <form onSubmit={handleSearch} className="flex gap-2">
            <div className="flex-1 relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400"/>
                <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Nhập chủ đề cần tìm tài liệu... (VD: Chiến thắng Bạch Đằng, Định lý Pitago...)"
                    className="w-full pl-12 pr-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none transition-all"
                />
            </div>
            <button
                type="submit"
                disabled={loading || !query.trim()}
                className="px-6 py-3 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-xl transition-all shadow-md flex items-center gap-2 disabled:opacity-50"
            >
                {loading ? <Loader2 className="animate-spin w-5 h-5" /> : <Sparkles className="w-5 h-5" />}
                Tìm kiếm
            </button>
            </form>
        </div>

        <div className="flex-1 bg-white p-8 rounded-2xl shadow-sm border border-slate-200 overflow-y-auto custom-scrollbar relative">
            {result ? (
            <div className="animate-fade-in">
                <div className="flex items-center gap-2 text-amber-600 font-semibold mb-6 pb-4 border-b border-slate-100">
                    <Sparkles className="w-5 h-5"/>
                    <span>Kết quả tìm kiếm từ AI & Web</span>
                </div>
                <div className="prose prose-lg prose-slate prose-amber max-w-none prose-a:text-blue-600 prose-a:no-underline hover:prose-a:underline prose-li:marker:text-amber-500">
                <ReactMarkdown 
                    components={{
                    a: ({node, ...props}) => <a {...props} className="inline-flex items-center gap-1 font-medium bg-blue-50 text-blue-700 px-2 py-0.5 rounded hover:bg-blue-100 transition-colors border border-blue-100" target="_blank" rel="noreferrer"><ExternalLink className="w-3 h-3"/> {props.children}</a>,
                    }}
                >
                    {result}
                </ReactMarkdown>
                </div>
            </div>
            ) : (
            <div className="h-full flex flex-col items-center justify-center text-slate-400">
                <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mb-4">
                    <BookOpen className="w-10 h-10 opacity-20" />
                </div>
                <p className="text-lg font-medium">Nhập từ khóa để AI tổng hợp tài liệu, giáo án và video liên quan.</p>
            </div>
            )}
        </div>
      </div>

      {/* Sidebar Links (RESTORED) */}
      <div className="w-80 hidden lg:flex flex-col gap-4">
          <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
              <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                  <LinkIcon className="w-4 h-4"/> Trang web hữu ích
              </h3>
              <div className="space-y-3">
                  {usefulLinks.map((link, idx) => (
                      <a 
                        key={idx} 
                        href={link.url} 
                        target="_blank" 
                        rel="noreferrer"
                        className="block p-3 rounded-xl bg-slate-50 hover:bg-blue-50 border border-slate-100 hover:border-blue-200 transition-all group"
                      >
                          <div className="flex items-center justify-between mb-1">
                              <span className="font-bold text-slate-700 group-hover:text-blue-700">{link.name}</span>
                              <ExternalLink className="w-3 h-3 text-slate-400 group-hover:text-blue-500"/>
                          </div>
                          <p className="text-xs text-slate-500">{link.desc}</p>
                      </a>
                  ))}
              </div>
          </div>
          
          <div className="bg-gradient-to-br from-amber-500 to-orange-600 p-6 rounded-2xl text-white shadow-lg">
               <h3 className="font-bold text-lg mb-2">Bạn cần thêm tài liệu?</h3>
               <p className="text-amber-100 text-sm mb-4">
                   Hãy yêu cầu AI tạo phiếu bài tập hoặc đề cương ôn tập cụ thể cho từng bài học.
               </p>
               <button className="w-full py-2 bg-white/20 hover:bg-white/30 rounded-lg text-sm font-bold backdrop-blur-sm border border-white/30 transition-colors">
                   Tạo phiếu bài tập ngay
               </button>
          </div>
      </div>

    </div>
  );
};