
import React, { useEffect, useState } from 'react';
import { BookOpen, Gamepad2, Users, Library, ArrowRight, Clock, CalendarDays, Briefcase, Video, ClipboardList, ShieldCheck } from 'lucide-react';
import { AppRoute, UserRole } from '../types';
import { storageService } from '../services/storageService';
import { authService } from '../services/authService';

interface DashboardProps {
  onNavigate: (route: AppRoute) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ onNavigate }) => {
  const [stats, setStats] = useState({
    students: 0,
    lessons: 0,
    games: 0
  });
  const [userRole, setUserRole] = useState<UserRole>(UserRole.TEACHER);

  useEffect(() => {
    setStats({
      students: storageService.getStudents().length,
      lessons: storageService.getLessons().length,
      games: storageService.getGames().length
    });
    
    const user = authService.getCurrentUser();
    if (user && user.role) {
        setUserRole(user.role);
    }
  }, []);

  // 3D Style Gradients
  const allFeatures = [
    {
      id: AppRoute.SCHEDULE,
      title: 'Lịch báo giảng',
      description: 'Quản lý TKB & Lịch dạy.',
      icon: <CalendarDays className="w-7 h-7 text-white" />,
      bgClass: 'bg-gradient-to-br from-rose-500 to-red-600',
      borderClass: 'border-rose-700',
      shadowColor: 'shadow-rose-900/20',
      roles: [UserRole.TEACHER, UserRole.PARENT]
    },
    {
      id: AppRoute.LESSON_PLANNER,
      title: 'Soạn Giảng AI',
      description: '5512, Slide, Ma trận.',
      icon: <BookOpen className="w-7 h-7 text-white" />,
      bgClass: 'bg-gradient-to-br from-blue-600 to-indigo-700',
      borderClass: 'border-blue-800',
      shadowColor: 'shadow-blue-900/20',
      roles: [UserRole.TEACHER]
    },
    {
        id: AppRoute.PROFESSIONAL_PLAN,
        title: 'Hồ sơ chuyên môn',
        description: 'Kế hoạch cá nhân.',
        icon: <Briefcase className="w-7 h-7 text-white" />,
        bgClass: 'bg-gradient-to-br from-cyan-500 to-teal-600',
        borderClass: 'border-cyan-700',
        shadowColor: 'shadow-cyan-900/20',
        roles: [UserRole.TEACHER]
    },
    {
        id: AppRoute.RUBRICS,
        title: 'Rubrics Đánh giá',
        description: 'Tạo tiêu chí chấm điểm.',
        icon: <ClipboardList className="w-7 h-7 text-white" />,
        bgClass: 'bg-gradient-to-br from-teal-500 to-emerald-600',
        borderClass: 'border-teal-700',
        shadowColor: 'shadow-teal-900/20',
        roles: [UserRole.TEACHER]
    },
    {
      id: AppRoute.GAME_CREATOR,
      title: 'Game Giáo Dục',
      description: userRole === UserRole.STUDENT ? 'Chơi game ôn tập.' : 'Tạo game & Ngân hàng câu hỏi.',
      icon: <Gamepad2 className="w-7 h-7 text-white" />,
      bgClass: 'bg-gradient-to-br from-violet-600 to-purple-700',
      borderClass: 'border-purple-800',
      shadowColor: 'shadow-purple-900/20',
      roles: [UserRole.TEACHER, UserRole.STUDENT]
    },
    {
      id: AppRoute.GRADE_MANAGER,
      title: 'Sổ Điểm Điện Tử',
      description: userRole === UserRole.TEACHER ? 'Nhập điểm, thống kê.' : 'Xem điểm số chi tiết.',
      icon: <Users className="w-7 h-7 text-white" />,
      bgClass: 'bg-gradient-to-br from-emerald-500 to-green-700',
      borderClass: 'border-emerald-800',
      shadowColor: 'shadow-emerald-900/20',
      roles: [UserRole.TEACHER, UserRole.STUDENT, UserRole.PARENT]
    },
    {
        id: AppRoute.VIDEO_LIBRARY,
        title: 'Video Bài Giảng',
        description: 'Kho lưu trữ media.',
        icon: <Video className="w-7 h-7 text-white" />,
        bgClass: 'bg-gradient-to-br from-fuchsia-600 to-pink-700',
        borderClass: 'border-pink-800',
        shadowColor: 'shadow-pink-900/20',
        roles: [UserRole.TEACHER, UserRole.STUDENT, UserRole.PARENT]
    },
    {
      id: AppRoute.RESOURCE_HUB,
      title: 'Kho Tài Nguyên',
      description: 'Sách, tư liệu dạy học.',
      icon: <Library className="w-7 h-7 text-white" />,
      bgClass: 'bg-gradient-to-br from-amber-500 to-orange-600',
      borderClass: 'border-orange-700',
      shadowColor: 'shadow-orange-900/20',
      roles: [UserRole.TEACHER, UserRole.STUDENT]
    },
  ];

  const features = allFeatures.filter(f => f.roles.includes(userRole));

  return (
    <div className="space-y-8 animate-fade-in pb-10">
      <div className="flex flex-col md:flex-row justify-between items-end gap-4">
        <div>
          <h1 className="text-4xl font-black text-slate-800 drop-shadow-sm">
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-500 to-yellow-600">Xin chào,</span> {authService.getCurrentUser()?.name || 'Thầy Cô'}!
          </h1>
          <p className="text-slate-500 font-semibold mt-2 text-lg">Chúc bạn một ngày làm việc hiệu quả.</p>
        </div>
        <div className="flex items-center gap-3">
             {userRole === UserRole.TEACHER && (
                <button 
                    onClick={() => onNavigate(AppRoute.SECURITY)}
                    className="flex items-center gap-2 bg-slate-800 text-white px-5 py-2.5 rounded-2xl shadow-lg border-b-4 border-slate-950 active:translate-y-[2px] active:border-b-0 active:mb-[4px] transition-all"
                >
                    <ShieldCheck className="w-5 h-5 text-green-400"/>
                    <span className="font-bold">Bảo mật</span>
                </button>
             )}
             <div className="flex items-center gap-2 bg-white px-5 py-2.5 rounded-2xl shadow-lg border-b-4 border-slate-200">
                <Clock className="w-5 h-5 text-indigo-500"/>
                <span className="font-bold text-slate-700">
                    {new Date().toLocaleDateString('vi-VN', { weekday: 'long', year: 'numeric', month: 'numeric', day: 'numeric' })}
                </span>
            </div>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        {features.map((feature) => (
          <button
            key={feature.id}
            onClick={() => onNavigate(feature.id)}
            className={`
                relative p-6 rounded-3xl text-left flex flex-col h-full group transition-all duration-300
                ${feature.bgClass} 
                text-white shadow-xl ${feature.shadowColor}
                border-b-[6px] ${feature.borderClass}
                hover:translate-y-[-4px] hover:shadow-2xl active:translate-y-[2px] active:border-b-[2px] active:mb-[4px]
            `}
          >
             {/* Decorative Elements */}
             <div className="absolute top-0 right-0 w-32 h-32 bg-white opacity-10 rounded-full -translate-y-1/2 translate-x-1/2 blur-2xl group-hover:opacity-20 transition-opacity"></div>
             <div className="absolute bottom-0 left-0 w-20 h-20 bg-black opacity-10 rounded-full translate-y-1/3 -translate-x-1/3 blur-xl"></div>

            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-4 bg-white/20 backdrop-blur-md shadow-inner border border-white/20 group-hover:scale-110 transition-transform`}>
              {feature.icon}
            </div>
            
            <h3 className="text-xl font-extrabold mb-1 drop-shadow-md">{feature.title}</h3>
            <p className="text-sm text-white/80 mb-6 font-medium leading-relaxed">{feature.description}</p>
            
            <div className={`mt-auto flex items-center text-sm font-bold bg-white/20 w-fit px-3 py-1.5 rounded-lg backdrop-blur-sm group-hover:bg-white group-hover:text-slate-900 transition-colors`}>
               <span>Truy cập</span>
               <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform"/>
            </div>
          </button>
        ))}
      </div>

      {/* Stats & Quick Actions (Only for Teachers) */}
      {userRole === UserRole.TEACHER && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Activity Feed */}
            <div className="lg:col-span-2 bg-white p-6 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100">
                <h3 className="font-extrabold text-slate-800 mb-4 text-xl flex items-center gap-2">
                    <span className="w-2 h-8 bg-indigo-500 rounded-full"></span>
                    Hoạt động gần đây
                </h3>
                {stats.lessons > 0 ? (
                <div className="space-y-3">
                    {storageService.getLessons().slice(0, 3).map((lesson, i) => (
                        <div key={i} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100 hover:border-indigo-200 hover:bg-indigo-50/50 transition-all cursor-pointer group">
                        <div className="flex items-center gap-4">
                            <div className="w-10 h-10 rounded-full bg-white border-2 border-indigo-100 flex items-center justify-center text-indigo-600 shadow-sm group-hover:scale-110 transition-transform">
                                <BookOpen className="w-5 h-5"/>
                            </div>
                            <div>
                                <p className="text-base font-bold text-slate-800 group-hover:text-indigo-700 transition-colors">{lesson.topic}</p>
                                <p className="text-xs font-semibold text-slate-500">{lesson.grade} • {new Date(lesson.createdAt).toLocaleDateString()}</p>
                            </div>
                        </div>
                        <button onClick={() => onNavigate(AppRoute.LESSON_PLANNER)} className="px-4 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-600 hover:bg-indigo-600 hover:text-white hover:border-indigo-600 transition-all shadow-sm">
                            Chi tiết
                        </button>
                        </div>
                    ))}
                </div>
                ) : (
                <div className="text-center py-10 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200">
                    <p className="text-slate-400 font-medium">Chưa có hoạt động nào được ghi nhận.</p>
                </div>
                )}
            </div>

            {/* Pro Tip Card */}
            <div className="bg-gradient-to-b from-slate-800 to-slate-900 p-8 rounded-3xl shadow-2xl text-white relative overflow-hidden flex flex-col justify-between border-b-[6px] border-slate-950">
                <div className="absolute top-0 right-0 w-48 h-48 bg-indigo-500 rounded-full blur-[60px] opacity-20"></div>
                <div className="absolute bottom-0 left-0 w-32 h-32 bg-cyan-500 rounded-full blur-[50px] opacity-20"></div>
                
                <div className="relative z-10">
                    <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center mb-4 backdrop-blur-sm border border-white/10">
                        <Library className="w-6 h-6 text-cyan-300"/>
                    </div>
                    <h3 className="font-bold text-2xl mb-2">Mẹo sư phạm</h3>
                    <p className="text-slate-300 text-sm leading-relaxed font-medium">
                    "Việc kết hợp trò chơi hóa (Gamification) vào bài giảng có thể tăng mức độ tương tác của học sinh lên đến 40%."
                    </p>
                </div>
                
                <button 
                onClick={() => onNavigate(AppRoute.RESOURCE_HUB)}
                className="mt-6 w-full py-3 bg-white text-slate-900 rounded-xl font-bold hover:bg-cyan-50 transition-colors shadow-lg active:scale-95 transform"
                >
                Khám phá kho tài nguyên
                </button>
            </div>
        </div>
      )}
    </div>
  );
};
