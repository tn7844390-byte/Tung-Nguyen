import React, { useState } from 'react';
import { generateQuizQuestions } from '../services/geminiService';
import { GameConfig, QuizQuestion } from '../types';
import { Loader2, Plus, Gamepad2, CheckCircle2, XCircle, Play, Settings2, Sparkles } from 'lucide-react';

export const GameCreator: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [config, setConfig] = useState<GameConfig>({
    topic: '',
    grade: '',
    difficulty: 'Trung bình',
    questionCount: 5,
  });

  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [score, setScore] = useState(0);

  const handleGenerate = async () => {
    if (!config.topic) return;
    setLoading(true);
    setScore(0);
    setCurrentQuestionIndex(0);
    setSelectedAnswer(null);
    setShowExplanation(false);
    
    try {
      const result = await generateQuizQuestions(config);
      setQuestions(result);
    } catch (e) {
      alert("Lỗi khi tạo câu hỏi. Vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  };

  const handleAnswerClick = (option: string) => {
    if (showExplanation) return;
    setSelectedAnswer(option);
    setShowExplanation(true);
    if (option === questions[currentQuestionIndex].correctAnswer) {
      setScore(s => s + 1);
    }
  };

  const nextQuestion = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
      setSelectedAnswer(null);
      setShowExplanation(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto h-[calc(100vh-140px)] flex flex-col gap-6">
      
      {/* Controls */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
         <div className="flex flex-col md:flex-row gap-4 items-end">
            <div className="flex-1 w-full">
            <label className="block text-sm font-medium text-slate-700 mb-1">Chủ đề trò chơi</label>
            <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Sparkles className="h-5 w-5 text-purple-400" />
                </div>
                <input
                    type="text"
                    value={config.topic}
                    onChange={(e) => setConfig({ ...config, topic: e.target.value })}
                    className="w-full pl-10 p-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                    placeholder="Ví dụ: Lịch sử Việt Nam, Từ vựng Tiếng Anh..."
                />
            </div>
            </div>
            <div className="w-full md:w-32">
            <label className="block text-sm font-medium text-slate-700 mb-1">Lớp</label>
            <input
                type="text"
                value={config.grade}
                onChange={(e) => setConfig({ ...config, grade: e.target.value })}
                className="w-full p-2.5 border border-slate-300 rounded-xl"
                placeholder="VD: 5"
            />
            </div>
            <div className="w-full md:w-40">
                <label className="block text-sm font-medium text-slate-700 mb-1">Độ khó</label>
                <select 
                    value={config.difficulty}
                    onChange={(e) => setConfig({ ...config, difficulty: e.target.value })}
                    className="w-full p-2.5 border border-slate-300 rounded-xl"
                >
                    <option>Dễ</option>
                    <option>Trung bình</option>
                    <option>Khó</option>
                </select>
            </div>
            <div className="w-full md:w-24">
                <label className="block text-sm font-medium text-slate-700 mb-1">Số câu</label>
                <input
                    type="number"
                    min={1}
                    max={20}
                    value={config.questionCount}
                    onChange={(e) => setConfig({...config, questionCount: parseInt(e.target.value) || 5})}
                    className="w-full p-2.5 border border-slate-300 rounded-xl"
                />
            </div>
            <button
            onClick={handleGenerate}
            disabled={loading || !config.topic}
            className="w-full md:w-auto py-2.5 px-6 bg-purple-600 text-white font-bold rounded-xl hover:bg-purple-700 disabled:opacity-50 flex items-center justify-center space-x-2 shadow-md hover:shadow-lg transition-all"
            >
            {loading ? <Loader2 className="animate-spin w-5 h-5" /> : <Play className="w-5 h-5 fill-current" />}
            <span>Tạo Game</span>
            </button>
         </div>
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-hidden">
        {questions.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 h-full">
            
            {/* List View */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 overflow-y-auto max-h-full custom-scrollbar hidden lg:block">
              <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center">
                 <Settings2 className="w-5 h-5 mr-2 text-slate-500"/> Ngân hàng câu hỏi ({questions.length})
              </h3>
              <div className="space-y-4">
                {questions.map((q, idx) => (
                  <div key={idx} className="p-4 border border-slate-100 rounded-xl bg-slate-50/50 hover:bg-white hover:shadow-sm transition-all">
                    <p className="font-semibold text-slate-800 mb-3 flex gap-2">
                        <span className="bg-purple-100 text-purple-700 w-6 h-6 rounded flex items-center justify-center text-xs shrink-0 mt-0.5">{idx + 1}</span>
                        {q.question}
                    </p>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
                      {q.options.map((opt, i) => (
                        <li key={i} className={`p-2 rounded-lg border ${opt === q.correctAnswer ? 'bg-green-50 text-green-800 border-green-200 font-medium' : 'bg-white border-slate-200'}`}>
                          {opt}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>

            {/* Preview Play */}
            <div className="bg-gradient-to-br from-purple-600 to-indigo-700 p-8 rounded-3xl shadow-xl flex flex-col justify-center items-center relative overflow-hidden">
                {/* Background Decor */}
                <div className="absolute top-0 right-0 w-64 h-64 bg-white opacity-5 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl"></div>
                <div className="absolute bottom-0 left-0 w-64 h-64 bg-purple-400 opacity-10 rounded-full translate-y-1/2 -translate-x-1/2 blur-3xl"></div>

                <div className="absolute top-6 right-6 flex items-center gap-3 z-10">
                    <div className="text-white/80 font-medium bg-white/10 px-3 py-1 rounded-full text-sm backdrop-blur-md">
                         Điểm: {score}/{questions.length}
                    </div>
                    <div className="text-white font-bold bg-white/20 px-3 py-1 rounded-full text-sm backdrop-blur-md shadow-sm border border-white/10">
                        {currentQuestionIndex + 1}/{questions.length}
                    </div>
                </div>
                
                <div className="w-full max-w-lg bg-white p-8 rounded-2xl shadow-2xl z-10 animate-fade-in-up">
                    <h4 className="text-xl md:text-2xl font-bold text-slate-800 mb-8 text-center leading-relaxed">
                        {questions[currentQuestionIndex].question}
                    </h4>
                    
                    <div className="space-y-3">
                        {questions[currentQuestionIndex].options.map((option, idx) => {
                            const isSelected = selectedAnswer === option;
                            const isCorrect = option === questions[currentQuestionIndex].correctAnswer;
                            
                            let btnClass = "w-full p-4 text-left rounded-xl border-2 transition-all duration-200 relative overflow-hidden ";
                            if (showExplanation) {
                                if (isCorrect) btnClass += "bg-green-50 border-green-500 text-green-900";
                                else if (isSelected && !isCorrect) btnClass += "bg-red-50 border-red-500 text-red-900 opacity-60";
                                else btnClass += "bg-slate-50 border-slate-100 text-slate-400";
                            } else {
                                btnClass += "bg-white border-slate-100 hover:border-purple-500 hover:bg-purple-50 text-slate-700 hover:shadow-md transform hover:-translate-y-0.5";
                            }

                            return (
                                <button
                                    key={idx}
                                    onClick={() => handleAnswerClick(option)}
                                    disabled={showExplanation}
                                    className={btnClass}
                                >
                                    <div className="flex justify-between items-center relative z-10">
                                        <span className="font-medium">{option}</span>
                                        {showExplanation && isCorrect && <CheckCircle2 className="w-6 h-6 text-green-600"/>}
                                        {showExplanation && isSelected && !isCorrect && <XCircle className="w-6 h-6 text-red-500"/>}
                                    </div>
                                </button>
                            );
                        })}
                    </div>

                    {showExplanation && (
                        <div className="mt-6 p-4 bg-blue-50 text-blue-800 rounded-xl text-sm border border-blue-100 animate-fade-in">
                            <p className="font-bold mb-1 flex items-center gap-2"><Sparkles className="w-4 h-4"/> Giải thích:</p>
                            {questions[currentQuestionIndex].explanation}
                        </div>
                    )}

                    {showExplanation && (
                        <button 
                            onClick={nextQuestion}
                            className="mt-6 w-full py-4 bg-purple-600 text-white font-bold rounded-xl hover:bg-purple-700 transition-all shadow-lg hover:shadow-purple-200 transform hover:-translate-y-1"
                        >
                            {currentQuestionIndex < questions.length - 1 ? "Câu tiếp theo" : "Hoàn thành trò chơi!"}
                        </button>
                    )}
                </div>
            </div>

          </div>
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-slate-400 bg-white rounded-2xl border-2 border-dashed border-slate-200">
            <div className="w-24 h-24 bg-purple-50 rounded-full flex items-center justify-center mb-6 animate-bounce-slow">
               <Gamepad2 className="w-12 h-12 text-purple-200" />
            </div>
            <p className="text-xl font-medium text-slate-600">Sẵn sàng tạo trò chơi mới?</p>
            <p className="mt-2 text-slate-400">Nhập chủ đề và nhấn nút "Tạo Game" để AI hỗ trợ bạn.</p>
          </div>
        )}
      </div>
    </div>
  );
};
