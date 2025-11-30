
import React from 'react';
import { ArrowRight, BookOpen, ShieldCheck, Users } from 'lucide-react';

interface LandingPageProps {
  onContinue: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onContinue }) => {
  return (
    <div className="min-h-screen bg-slate-50 font-sans flex flex-col">
      {/* Navbar */}
      <nav className="p-6 flex justify-between items-center max-w-7xl mx-auto w-full z-10">
        <div className="flex items-center gap-2">
           <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-bold text-lg shadow-lg">TM</div>
           <span className="text-2xl font-black text-slate-800">TeacherMate</span>
        </div>
        <button 
          onClick={onContinue}
          className="px-6 py-2.5 bg-white text-slate-700 font-bold rounded-xl border border-slate-200 hover:bg-slate-50 transition-all shadow-sm active:scale-95"
        >
          Đăng nhập
        </button>
      </nav>

      {/* Hero */}
      <main className="flex-1 flex flex-col items-center justify-center text-center p-6 relative overflow-hidden">
         {/* Background Decoration */}
         <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[800px] bg-indigo-100 rounded-full blur-3xl opacity-50 -z-10"></div>
         <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-purple-100 rounded-full blur-3xl opacity-50 -z-10"></div>
         
         <h1 className="text-5xl md:text-7xl font-black text-slate-900 mb-6 tracking-tight animate-fade-in-up">
            Hệ thống <br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600">Quản lý Lớp học</span>
         </h1>
         
         <p className="text-xl text-slate-600 max-w-2xl mb-10 leading-relaxed animate-fade-in-up delay-100">
            Nền tảng giáo dục toàn diện kết nối Giáo viên, Học sinh và Phụ huynh. 
            Soạn giảng AI, quản lý điểm số và theo dõi tiến độ học tập trong một ứng dụng duy nhất.
         </p>

         <button 
            onClick={onContinue}
            className="group relative px-10 py-5 bg-slate-900 text-white text-xl font-bold rounded-2xl shadow-2xl hover:bg-slate-800 transition-all active:scale-95 flex items-center gap-3 animate-bounce-slow"
         >
            Tiếp tục
            <ArrowRight className="w-6 h-6 group-hover:translate-x-1 transition-transform"/>
         </button>

         {/* Features Grid */}
         <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-20 max-w-6xl w-full text-left px-4 animate-fade-in delay-200">
             <div className="bg-white p-8 rounded-3xl shadow-xl border border-slate-100 hover:border-blue-200 transition-colors">
                 <div className="w-14 h-14 bg-blue-100 rounded-2xl flex items-center justify-center text-blue-600 mb-6">
                     <BookOpen className="w-7 h-7"/>
                 </div>
                 <h3 className="text-2xl font-bold text-slate-800 mb-3">Giáo viên</h3>
                 <p className="text-slate-500 leading-relaxed">Soạn giáo án 5512 tự động, tạo game trắc nghiệm tương tác và quản lý sổ điểm điện tử chuyên nghiệp.</p>
             </div>
             <div className="bg-white p-8 rounded-3xl shadow-xl border border-slate-100 hover:border-purple-200 transition-colors">
                 <div className="w-14 h-14 bg-purple-100 rounded-2xl flex items-center justify-center text-purple-600 mb-6">
                     <Users className="w-7 h-7"/>
                 </div>
                 <h3 className="text-2xl font-bold text-slate-800 mb-3">Học sinh</h3>
                 <p className="text-slate-500 leading-relaxed">Xem thời khóa biểu, theo dõi điểm số, ôn tập qua các trò chơi và truy cập kho tài liệu học tập.</p>
             </div>
             <div className="bg-white p-8 rounded-3xl shadow-xl border border-slate-100 hover:border-green-200 transition-colors">
                 <div className="w-14 h-14 bg-green-100 rounded-2xl flex items-center justify-center text-green-600 mb-6">
                     <ShieldCheck className="w-7 h-7"/>
                 </div>
                 <h3 className="text-2xl font-bold text-slate-800 mb-3">Phụ huynh</h3>
                 <p className="text-slate-500 leading-relaxed">Liên kết tài khoản con, nhận thông báo tức thời và theo dõi sát sao kết quả rèn luyện.</p>
             </div>
         </div>
      </main>

      <footer className="p-8 text-center text-slate-400 text-sm bg-white border-t border-slate-100">
          <p>© 2024 TeacherMate AI. Nền tảng hỗ trợ chuyển đổi số trong giáo dục.</p>
      </footer>
    </div>
  );
};
