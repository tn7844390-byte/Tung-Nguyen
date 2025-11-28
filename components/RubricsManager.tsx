
import React, { useState, useEffect } from 'react';
import { generateRubric } from '../services/geminiService';
import { storageService } from '../services/storageService';
import { Loader2, ClipboardList, Sparkles, Download, Copy, History } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { SavedRubric } from '../types';

export const RubricsManager: React.FC = () => {
    const [topic, setTopic] = useState('Thuyết trình nhóm');
    const [grade, setGrade] = useState('Lớp 8');
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState('');
    const [history, setHistory] = useState<SavedRubric[]>([]);

    useEffect(() => {
        const saved = storageService.getRubrics();
        setHistory(saved);
        if(saved.length > 0) {
            setResult(saved[0].content);
            setTopic(saved[0].topic);
            setGrade(saved[0].grade);
        }
    }, []);

    const handleGenerate = async () => {
        if (!topic) return;
        setLoading(true);
        try {
            const text = await generateRubric(topic, grade);
            setResult(text);
            
            const newRubric: SavedRubric = {
                id: Date.now().toString(),
                topic,
                grade,
                content: text,
                createdAt: new Date().toISOString()
            };
            
            storageService.saveRubric(newRubric);
            setHistory([newRubric, ...history]);
            
        } catch (e) {
            alert("Lỗi khi tạo Rubric");
        } finally {
            setLoading(false);
        }
    };

    const handleDownload = () => {
        const blob = new Blob([result], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `Rubric_${topic}.doc`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
    };

    return (
        <div className="h-[calc(100vh-140px)] flex flex-col gap-6">
            <div className="bg-gradient-to-r from-teal-600 to-emerald-600 p-8 rounded-2xl shadow-lg shadow-teal-200 text-white relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-white opacity-10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
                <div className="flex items-center gap-4 mb-2 relative z-10">
                    <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm shadow-inner">
                        <ClipboardList className="w-8 h-8"/>
                    </div>
                    <div>
                        <h2 className="text-3xl font-extrabold tracking-tight">Rubrics Đánh Giá</h2>
                        <p className="text-teal-100 font-medium">Xây dựng tiêu chí đánh giá năng lực học sinh tự động với AI</p>
                    </div>
                </div>
            </div>

            <div className="flex-1 bg-white rounded-2xl shadow-xl border border-slate-200 p-6 flex flex-col gap-6 overflow-hidden">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end bg-slate-50 p-6 rounded-2xl border border-slate-200">
                    <div className="flex-1">
                        <label className="block text-sm font-bold text-slate-700 mb-1">Hoạt động / Chủ đề đánh giá</label>
                        <input 
                            value={topic}
                            onChange={e => setTopic(e.target.value)}
                            className="w-full p-3 border-2 border-slate-200 rounded-xl focus:border-teal-500 outline-none font-medium"
                            placeholder="VD: Làm việc nhóm, Thuyết trình..."
                        />
                    </div>
                    <div className="w-full md:w-48">
                        <label className="block text-sm font-bold text-slate-700 mb-1">Đối tượng</label>
                        <input 
                            value={grade}
                            onChange={e => setGrade(e.target.value)}
                            className="w-full p-3 border-2 border-slate-200 rounded-xl focus:border-teal-500 outline-none font-medium"
                            placeholder="VD: Lớp 6"
                        />
                    </div>
                    <button 
                        onClick={handleGenerate}
                        disabled={loading}
                        className="h-[52px] px-6 bg-teal-600 text-white font-bold rounded-xl shadow-[0_4px_0_#0f766e] active:shadow-none active:translate-y-[4px] hover:bg-teal-500 transition-all flex items-center justify-center gap-2"
                    >
                        {loading ? <Loader2 className="animate-spin w-5 h-5"/> : <Sparkles className="w-5 h-5"/>}
                        Tạo & Lưu Rubric
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto custom-scrollbar border-2 border-slate-100 rounded-xl p-6 bg-white relative">
                    {result ? (
                        <div className="animate-fade-in">
                            <div className="flex justify-between items-center mb-4 sticky top-0 bg-white/90 backdrop-blur-sm py-2 border-b border-slate-100 z-10">
                                <span className="text-sm font-bold text-slate-500">Kết quả (Đã lưu vào lịch sử)</span>
                                <div className="flex gap-3">
                                    <button onClick={() => navigator.clipboard.writeText(result)} className="flex items-center gap-2 text-slate-600 hover:text-teal-600 font-bold text-sm px-3 py-1.5 hover:bg-teal-50 rounded-lg transition-colors">
                                        <Copy className="w-4 h-4"/> Copy
                                    </button>
                                    <button onClick={handleDownload} className="flex items-center gap-2 text-slate-600 hover:text-blue-600 font-bold text-sm px-3 py-1.5 hover:bg-blue-50 rounded-lg transition-colors">
                                        <Download className="w-4 h-4"/> Tải về
                                    </button>
                                </div>
                            </div>
                            <div className="prose prose-slate max-w-none prose-table:border-2 prose-table:border-slate-200 prose-th:bg-teal-50 prose-th:text-teal-800 prose-td:border prose-td:border-slate-200">
                                <ReactMarkdown>{result}</ReactMarkdown>
                            </div>
                        </div>
                    ) : (
                        <div className="h-full flex flex-col items-center justify-center text-slate-400">
                            <ClipboardList className="w-20 h-20 opacity-20 mb-4"/>
                            <p className="font-medium text-lg">Nhập chủ đề để tạo bảng tiêu chí đánh giá.</p>
                            {history.length > 0 && <p className="text-sm mt-2">Đã lưu {history.length} rubric trong lịch sử.</p>}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
