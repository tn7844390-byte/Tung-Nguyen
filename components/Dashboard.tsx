
import React, { useEffect, useState } from 'react';
import { BookOpen, Gamepad2, Users, Library, ArrowRight, Clock, CalendarDays, Briefcase, Video, ClipboardList, ShieldCheck, MapPin, Sun, Moon, Bell, GraduationCap, Link as LinkIcon, Plus } from 'lucide-react';
import { AppRoute, UserRole, ScheduleItem } from '../types';
import { storageService } from '../services/storageService';
import { authService } from '../services/authService';
import { dbService } from '../services/dbService';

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
  const [todaySchedule, setTodaySchedule] = useState<ScheduleItem[]>([]);
  const [currentDayLabel, setCurrentDayLabel] = useState('');
  
  // Parent Specific State
  const [linkChildId, setLinkChildId] = useState('');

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

    // Load Today's Schedule
    const allSchedule = storageService.getSchedule();
    const todayDate = new Date();
    const dayOfWeek = todayDate.getDay(); 
    const appDayIdx = dayOfWeek === 0 ? 6 : dayOfWeek - 1; 

    const todayItems = allSchedule.filter(item => item.dayIndex === appDayIdx);
    todayItems.sort((a, b) => a.periodIndex - b.periodIndex);
    
    setTodaySchedule(todayItems);
    setCurrentDayLabel(todayDate.toLocaleDateString('vi-VN', { weekday: 'long', day: 'numeric', month: 'numeric' }));

  }, []);

  const handleLinkChild = async () => {
      if (!linkChildId) return;
      const user = authService.getCurrentUser();
      if (!user) return;

      try {
          await dbService.linkChild(user.id, linkChildId);
          alert("Đã gửi yêu cầu liên kết thành công!");
          setLinkChildId('');
      } catch (error) {
          alert("Lỗi liên kết: " + error);
      }
  };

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
      roles: [UserRole.TEACHER]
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
      title: userRole === UserRole.STUDENT ? 'Trò chơi ôn tập' : 'Game Giáo Dục',
      description: userRole === UserRole.STUDENT ? 'Chơi game để luyện tập.' : 'Tạo game & Ngân hàng câu hỏi.',
      icon: <Gamepad2 className="w-7 h-7 text-white" />,
      bgClass: 'bg-gradient-to-br from-violet-600 to-purple-700',
      borderClass: 'border-purple-800',
      shadowColor: 'shadow-purple-900/20',
      roles: [UserRole.TEACHER, UserRole.STUDENT]
    },
    {
      id: AppRoute.GRADE_MANAGER,
      title: userRole === UserRole.TEACHER ? 'Sổ Điểm Điện Tử' : 'Xem Điểm Số',
      description: userRole === UserRole.TEACHER ? 'Nhập điểm, thống kê.' : 'Theo dõi kết quả học tập.',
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
      
      {/* HEADER SECTION */}
      <div className="flex flex-col md:flex-row justify-between items-end gap-4">
        <div>
          <h1 className="text-4xl font-black text-slate-800 drop-shadow-sm">
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-500 to-yellow-600">Xin chào,</span> {authService.getCurrentUser()?.name || 'Bạn'}!
          </h1>
          <p className="text-slate-500 font-semibold mt-2 text-lg">
              {userRole === UserRole.TEACHER && "Chúc thầy/cô một ngày giảng dạy hiệu quả."}
              {userRole === UserRole.STUDENT && "Chúc em có một buổi học thật vui."}
              {userRole === UserRole.PARENT && "Theo dõi hành trình học tập của con."}
          </p>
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

      {/* DASHBOARD CARDS */}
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

      {/* ROLE SPECIFIC SECTIONS */}
      
      {/* 1. TEACHER VIEW */}
      {userRole === UserRole.TEACHER && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 bg-white p-6 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 flex flex-col">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="font-extrabold text-slate-800 text-xl flex items-center gap-2">
                        <span className="w-2 h-8 bg-rose-500 rounded-full"></span>
                        Lịch dạy hôm nay
                    </h3>
                    <span className="text-sm font-bold text-slate-500 bg-slate-100 px-3 py-1 rounded-full">{currentDayLabel}</span>
                </div>
                
                {todaySchedule.length > 0 ? (
                <div className="space-y-3 overflow-y-auto custom-scrollbar max-h-[300px] pr-2">
                    {todaySchedule.map((item, i) => {
                        const isMorning = item.periodIndex < 5;
                        const periodNum = isMorning ? item.periodIndex + 1 : item.periodIndex - 4;
                        return (
                            <div key={i} className="flex items-center p-4 bg-white rounded-2xl border-2 border-slate-100 hover:border-rose-200 hover:shadow-md transition-all group">
                                <div className={`w-14 h-14 rounded-xl flex flex-col items-center justify-center text-white shadow-md mr-4 ${isMorning ? 'bg-gradient-to-br from-orange-400 to-orange-600' : 'bg-gradient-to-br from-indigo-500 to-indigo-700'}`}>
                                    {isMorning ? <Sun className="w-5 h-5"/> : <Moon className="w-5 h-5"/>}
                                    <span className="text-xs font-bold mt-0.5">Tiết {periodNum}</span>
                                </div>
                                <div className="flex-1">
                                    <div className="flex justify-between items-start">
                                        <h4 className="text-lg font-bold text-slate-800">{item.subject}</h4>
                                        <span className="px-3 py-1 bg-slate-100 text-slate-600 rounded-lg text-xs font-bold border border-slate-200">
                                            {item.className}
                                        </span>
                                    </div>
                                    <p className="text-slate-500 text-sm flex items-center gap-1 mt-1">
                                        <MapPin className="w-3 h-3"/> {item.lessonName || 'Chưa cập nhật tên bài'}
                                    </p>
                                </div>
                            </div>
                        );
                    })}
                </div>
                ) : (
                <div className="flex-1 flex flex-col items-center justify-center py-10 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200 text-center">
                    <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-4">
                        <CalendarDays className="w-8 h-8 text-slate-300"/>
                    </div>
                    <p className="text-slate-600 font-bold text-lg">Hôm nay không có lịch dạy</p>
                    <p className="text-slate-400 text-sm">Hãy tận hưởng thời gian nghỉ ngơi.</p>
                </div>
                )}
            </div>

            <div className="flex flex-col gap-6">
                 <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200 flex-1">
                     <h4 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                         <ShieldCheck className="w-4 h-4 text-green-500"/> Trạng thái hệ thống
                     </h4>
                     <div className="space-y-4">
                         <div className="flex justify-between items-center p-3 bg-slate-50 rounded-xl">
                             <span className="text-slate-500 text-sm font-medium">Giáo án đã soạn</span>
                             <span className="font-bold text-slate-800 bg-white px-3 py-1 rounded-lg shadow-sm">{stats.lessons}</span>
                         </div>
                         <div className="flex justify-between items-center p-3 bg-slate-50 rounded-xl">
                             <span className="text-slate-500 text-sm font-medium">Game đã tạo</span>
                             <span className="font-bold text-slate-800 bg-white px-3 py-1 rounded-lg shadow-sm">{stats.games}</span>
                         </div>
                         <div className="flex justify-between items-center p-3 bg-slate-50 rounded-xl">
                             <span className="text-slate-500 text-sm font-medium">Học sinh</span>
                             <span className="font-bold text-slate-800 bg-white px-3 py-1 rounded-lg shadow-sm">{stats.students}</span>
                         </div>
                     </div>
                 </div>
            </div>
        </div>
      )}

      {/* 2. STUDENT VIEW */}
      {userRole === UserRole.STUDENT && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-gradient-to-br from-indigo-600 to-purple-700 p-8 rounded-3xl text-white shadow-xl relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-48 h-48 bg-white opacity-10 rounded-full blur-3xl translate-x-10 -translate-y-10"></div>
                  <h3 className="text-2xl font-bold mb-4 flex items-center gap-2"><GraduationCap/> Thông tin lớp học</h3>
                  <div className="space-y-4">
                      <div className="bg-white/10 p-4 rounded-xl backdrop-blur-sm border border-white/10">
                          <p className="text-indigo-200 text-xs font-bold uppercase mb-1">Lớp hiện tại</p>
                          <p className="text-2xl font-black">6.1</p>
                      </div>
                      <div className="flex gap-3">
                          <div className="flex-1 bg-white/10 p-4 rounded-xl backdrop-blur-sm border border-white/10">
                              <p className="text-indigo-200 text-xs font-bold uppercase mb-1">Điểm TB</p>
                              <p className="text-xl font-bold">8.5</p>
                          </div>
                          <div className="flex-1 bg-white/10 p-4 rounded-xl backdrop-blur-sm border border-white/10">
                              <p className="text-indigo-200 text-xs font-bold uppercase mb-1">Xếp loại</p>
                              <p className="text-xl font-bold">Giỏi</p>
                          </div>
                      </div>
                  </div>
              </div>

              <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200">
                  <h3 className="font-bold text-slate-800 text-lg mb-4 flex items-center gap-2">
                      <Bell className="w-5 h-5 text-rose-500"/> Thông báo mới
                  </h3>
                  <div className="space-y-3">
                      <div className="p-4 bg-orange-50 border border-orange-100 rounded-xl">
                          <p className="text-sm font-bold text-orange-800 mb-1">Kiểm tra 15 phút GDCD</p>
                          <p className="text-xs text-orange-600">Thứ 3, Tiết 2 - Nhớ ôn bài nhé!</p>
                      </div>
                      <div className="p-4 bg-blue-50 border border-blue-100 rounded-xl">
                          <p className="text-sm font-bold text-blue-800 mb-1">Bài tập về nhà mới</p>
                          <p className="text-xs text-blue-600">Hoàn thành bài tập trong SGK trang 45.</p>
                      </div>
                  </div>
              </div>
          </div>
      )}

      {/* 3. PARENT VIEW */}
      {userRole === UserRole.PARENT && (
          <div className="grid grid-cols-1 gap-6">
              <div className="bg-white p-8 rounded-3xl shadow-md border border-slate-200">
                  <div className="flex justify-between items-center mb-6">
                      <h3 className="font-bold text-slate-800 text-xl flex items-center gap-2">
                          <Users className="w-6 h-6 text-emerald-600"/> Danh sách con
                      </h3>
                      <div className="flex gap-2">
                          <input 
                            value={linkChildId}
                            onChange={(e) => setLinkChildId(e.target.value)}
                            placeholder="Nhập mã học sinh..."
                            className="px-4 py-2 border border-slate-300 rounded-xl text-sm outline-none focus:ring-2 focus:ring-emerald-500"
                          />
                          <button 
                            onClick={handleLinkChild}
                            className="px-4 py-2 bg-emerald-600 text-white font-bold rounded-xl text-sm hover:bg-emerald-700 transition-colors flex items-center gap-2"
                          >
                              <Plus className="w-4 h-4"/> Thêm
                          </button>
                      </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {/* Mock Child Card - Real data would come from dbService.loadUserContext */}
                      <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 flex flex-col items-center text-center hover:shadow-lg transition-shadow cursor-pointer">
                          <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mb-4 text-3xl">👶</div>
                          <h4 className="text-lg font-bold text-slate-800">Nguyễn Văn An</h4>
                          <p className="text-slate-500 text-sm mb-4">Lớp 6.1 - Trường THCS A</p>
                          <div className="w-full bg-white p-3 rounded-xl border border-slate-100 mb-4">
                              <div className="flex justify-between text-sm mb-1">
                                  <span className="text-slate-500">Điểm TB</span>
                                  <span className="font-bold text-slate-800">8.2</span>
                              </div>
                              <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                                  <div className="bg-emerald-500 h-full w-[82%]"></div>
                              </div>
                          </div>
                          <button className="text-sm font-bold text-emerald-600 hover:bg-emerald-50 px-4 py-2 rounded-lg transition-colors w-full">
                              Xem chi tiết
                          </button>
                      </div>
                  </div>
              </div>
          </div>
      )}

    </div>
  );
};
