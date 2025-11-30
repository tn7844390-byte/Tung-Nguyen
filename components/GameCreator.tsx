
import React, { useState, useEffect } from 'react';
import { generateQuizQuestions } from '../services/geminiService';
import { GameConfig, QuizQuestion, UserRole, SavedGame } from '../types';
import { authService } from '../services/authService';
import { storageService } from '../services/storageService';
import { Loader2, Gamepad2, CheckCircle2, XCircle, Play, Settings2, Sparkles, Trophy, BookOpen, Globe, Atom, History, Users, Plus, Library } from 'lucide-react';

export const GameCreator: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [config, setConfig] = useState<GameConfig>({
    topic: 'Pháp luật và đời sống',
    grade: 'Lớp 6',
    difficulty: 'Trung bình',
    questionCount: 5,
  });

  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [score, setScore] = useState(0);
  const [userRole, setUserRole] = useState<UserRole>(UserRole.TEACHER);
  
  // Tab State for Teachers: 'create' | 'library'
  const [activeTab, setActiveTab] = useState<'create' | 'library'>('create');
  
  const [gamesLibrary, setGamesLibrary] = useState<SavedGame[]>([]);

  useEffect(() => {
    const user = authService.getCurrentUser();
    if (user && user.role) {
        setUserRole(user.role);
        if (user.role === UserRole.STUDENT) setActiveTab('library');
    }
    
    // Load games from storage
    const games = storageService.getGames();
    setGamesLibrary(games);
  }, []);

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
      
      // Save newly created game automatically
      const newGame: SavedGame = {
          id: Date.now().toString(),
          ...config,
          questions: result,
          createdAt: new Date().toISOString()
      };
      storageService.saveGame(newGame);
      setGamesLibrary([newGame, ...gamesLibrary]);
      
    } catch (e) {
      alert("Lỗi khi tạo câu hỏi. Vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  };

  const loadPremadeGame = (game: SavedGame) => {
      setQuestions(game.questions);
      setConfig({
          topic: game.topic,
          grade: game.grade,
          difficulty: game.difficulty,
          questionCount: game.questionCount
      });
      setScore(0);
      setCurrentQuestionIndex(0);
      setSelectedAnswer(null);
      setShowExplanation(false);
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

  const resetGame = () => {
      setQuestions([]);
      setScore(0);
      setCurrentQuestionIndex(0);
  }

  const getIconForSubject = (topic: string) => {
      if (topic.includes('GDCD')) return <Users className="w-8 h-8 text-pink-500"/>;
      if (topic.includes('KHTN')) return <Atom className="w-8 h-8 text-blue-500"/>;
      if (topic.includes('Lịch sử')) return <History className="w-8 h-8 text-amber-500"/>;
      if (topic.includes('English') || topic.includes('Tiếng Anh')) return <Globe className="w-8 h-8 text-indigo-500"/>;
      return <BookOpen className="w-8 h-8 text-slate-500"/>;
  }

  return (
    <div className="max-w-6xl mx-auto h-[calc(100vh-140px)] flex flex-col gap-6">
      
      {/* Teacher Tabs - Toggle between Create and Library */}
      {userRole === UserRole.TEACHER && questions.length === 0 && (
          <div className="flex bg-white p-1 rounded-xl shadow-sm w-fit border border-slate-200">
              <button 
                  onClick={() => setActiveTab('create')}
                  className={`px-5 py-2 rounded-lg text-sm font-bold flex items-center gap-2 transition-all ${activeTab === 'create' ? 'bg-purple-600 text-white shadow-md' : 'text-slate-500 hover:bg-slate-50'}`}
              >
                  <Plus className="w-4 h-4"/> Tạo mới
              </button>
              <button 
                  onClick={() => setActiveTab('library')}
                  className={`px-5 py-2 rounded-lg text-sm font-bold flex items-center gap-2 transition-all ${activeTab === 'library' ? 'bg-purple-600 text-white shadow-md' : 'text-slate-500 hover:bg-slate-50'}`}
              >
                  <Library className="w-4 h-4"/> Kho game ({gamesLibrary.length})
              </button>
          </div>
      )}

      {/* Controls - Only visible for Teacher in 'create' mode */}
      {userRole === UserRole.TEACHER && activeTab === 'create' && questions.length === 0 && (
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
                    placeholder="VD: 6"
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
      )}

      {/* GAMES LIBRARY (Visible to Student OR Teacher in 'library' mode) */}
      {(userRole === UserRole.STUDENT || activeTab === 'library') && questions.length === 0 && !loading && (
          <div className="flex-1 overflow-y-auto custom-scrollbar animate-fade-in">
              {userRole === UserRole.STUDENT && (
                  <div className="bg-gradient-to-r from-purple-600 to-indigo-600 p-8 rounded-2xl text-white shadow-lg mb-8 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-white opacity-10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
                    <h2 className="text-3xl font-black mb-2 flex items-center gap-3">
                        <Trophy className="w-8 h-8 text-yellow-300"/> 
                        Thử thách kiến thức
                    </h2>
                    <p className="text-purple-100 text-lg">Chọn một chủ đề bên dưới để bắt đầu chơi ngay!</p>
                  </div>
              )}

              <h3 className="font-bold text-slate-700 text-xl mb-4 flex items-center gap-2">
                  <Gamepad2 className="w-6 h-6 text-purple-600"/> Trò chơi hiện có ({gamesLibrary.length})
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pb-10">
                  {gamesLibrary.map((game, idx) => (
                      <div key={idx} className="bg-white rounded-2xl p-6 border-2 border-slate-100 shadow-sm hover:shadow-xl hover:border-purple-200 hover:-translate-y-1 transition-all duration-300 group flex flex-col h-full">
                          <div className="flex items-start justify-between mb-4">
                              <div className="p-3 bg-slate-50 rounded-xl group-hover:bg-purple-50 transition-colors">
                                  {getIconForSubject(game.topic)}
                              </div>
                              <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                                  game.difficulty === 'Dễ' ? 'bg-green-100 text-green-700' : 
                                  game.difficulty === 'Trung bình' ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'
                              }`}>
                                  {game.difficulty}
                              </span>
                          </div>
                          <h4 className="font-bold text-lg text-slate-800 mb-2 group-hover:text-purple-700 transition-colors line-clamp-2">
                              {game.topic}
                          </h4>
                          <div className="flex items-center gap-4 text-slate-500 text-sm mb-6 mt-auto">
                              <span className="flex items-center gap-1"><BookOpen className="w-4 h-4"/> {game.grade}</span>
                              <span className="flex items-center gap-1"><CheckCircle2 className="w-4 h-4"/> {game.questionCount} câu</span>
                          </div>
                          <button 
                             onClick={() => loadPremadeGame(game)}
                             className="w-full py-3 bg-slate-100 text-slate-700 font-bold rounded-xl group-hover:bg-purple-600 group-hover:text-white transition-all shadow-sm flex items-center justify-center gap-2"
                          >
                              <Play className="w-4 h-4 fill-current"/> {userRole === UserRole.TEACHER ? 'Xem / Chơi thử' : 'Chơi ngay'}
                          </button>
                      </div>
                  ))}
                  {gamesLibrary.length === 0 && (
                      <div className="col-span-full py-10 text-center text-slate-400 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200">
                          <Gamepad2 className="w-12 h-12 mx-auto mb-2 opacity-50"/>
                          <p>Chưa có trò chơi nào. Giáo viên hãy tạo game mới!</p>
                      </div>
                  )}
              </div>
          </div>
      )}

      {/* Content Area (Active Game) */}
      <div className="flex-1 overflow-hidden">
        {questions.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 h-full">
            
            {/* List View - Only Teacher sees the raw list */}
            {userRole === UserRole.TEACHER && (
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 overflow-y-auto max-h-full custom-scrollbar hidden lg:block">
                <div className="flex justify-between items-center mb-4">
                     <h3 className="text-lg font-bold text-slate-800 flex items-center">
                        <Settings2 className="w-5 h-5 mr-2 text-slate-500"/> Ngân hàng câu hỏi ({questions.length})
                     </h3>
                     <button onClick={resetGame} className="text-sm text-red-600 hover:bg-red-50 px-3 py-1 rounded-lg font-bold transition-colors">
                         Đóng
                     </button>
                </div>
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
            )}

            {/* Preview Play - Student sees this mainly */}
            <div className={`bg-gradient-to-br from-purple-600 to-indigo-700 p-8 rounded-3xl shadow-xl flex flex-col justify-center items-center relative overflow-hidden ${userRole === UserRole.STUDENT ? 'col-span-2' : ''}`}>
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
                    <button onClick={resetGame} className="text-white/70 hover:text-white p-1 hover:bg-white/20 rounded-full transition-colors">
                        <XCircle className="w-6 h-6"/>
                    </button>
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
          // Empty State for Teacher (when not in Library mode)
          !loading && userRole === UserRole.TEACHER && activeTab === 'create' && (
            <div className="h-full flex flex-col items-center justify-center text-slate-400 bg-white rounded-2xl border-2 border-dashed border-slate-200">
                <div className="w-24 h-24 bg-purple-50 rounded-full flex items-center justify-center mb-6 animate-bounce-slow">
                <Gamepad2 className="w-12 h-12 text-purple-200" />
                </div>
                <p className="text-xl font-medium text-slate-600">Sẵn sàng tạo trò chơi mới?</p>
                <p className="mt-2 text-slate-400">Nhập chủ đề và nhấn nút "Tạo Game" để AI hỗ trợ bạn.</p>
            </div>
          )
        )}
      </div>
    </div>
  );
};
