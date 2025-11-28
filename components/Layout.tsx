
import React, { useRef, useState } from 'react';
import { AppRoute, UserProfile, UserRole } from '../types';
import { BookOpen, Gamepad2, Users, Library, LogOut, Menu, X, Bell, UserCircle, CalendarDays, Briefcase, Video, Edit3, LayoutDashboard, ClipboardList, ChevronDown, GraduationCap, School } from 'lucide-react';
import { AIAssistant } from './AIAssistant';

interface LayoutProps {
  currentRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
  user: UserProfile;
  onLogout: () => void;
  onRoleChange: (role: UserRole) => void;
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ currentRoute, onNavigate, user, onLogout, onRoleChange, children }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);
  const [isRoleMenuOpen, setIsRoleMenuOpen] = useState(false);
  const avatarInputRef = useRef<HTMLInputElement>(null);

  const handleAvatarClick = () => {
    avatarInputRef.current?.click();
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
          const reader = new FileReader();
          reader.onloadend = () => {
              const base64String = reader.result as string;
              const storedUser = localStorage.getItem('tm_auth_user');
              if(storedUser) {
                  const parsed = JSON.parse(storedUser);
                  parsed.avatar = base64String;
                  localStorage.setItem('tm_auth_user', JSON.stringify(parsed));
                  window.location.reload(); 
              }
          };
          reader.readAsDataURL(file);
      }
  };

  const getNavItems = () => {
    // Common item
    const menuItems = [
        { id: AppRoute.DASHBOARD, label: 'Tổng quan', icon: <LayoutDashboard className="w-5 h-5" />, color: 'text-indigo-600', activeGradient: 'from-indigo-600 to-blue-600' }
    ];

    if (user.role === UserRole.TEACHER) {
      menuItems.push(
        { id: AppRoute.SCHEDULE, label: 'Lịch báo giảng', icon: <CalendarDays className="w-5 h-5" />, color: 'text-rose-600', activeGradient: 'from-rose-500 to-red-600' },
        { id: AppRoute.LESSON_PLANNER, label: 'Soạn Giảng AI', icon: <BookOpen className="w-5 h-5" />, color: 'text-blue-600', activeGradient: 'from-blue-600 to-indigo-600' },
        { id: AppRoute.PROFESSIONAL_PLAN, label: 'Kế hoạch chuyên môn', icon: <Briefcase className="w-5 h-5" />, color: 'text-cyan-600', activeGradient: 'from-cyan-500 to-blue-500' },
        { id: AppRoute.RUBRICS, label: 'Rubrics Đánh giá', icon: <ClipboardList className="w-5 h-5" />, color: 'text-teal-600', activeGradient: 'from-teal-500 to-emerald-500' },
        { id: AppRoute.VIDEO_LIBRARY, label: 'Video bài giảng', icon: <Video className="w-5 h-5" />, color: 'text-pink-600', activeGradient: 'from-pink-500 to-rose-500' },
        { id: AppRoute.GAME_CREATOR, label: 'Tạo Game', icon: <Gamepad2 className="w-5 h-5" />, color: 'text-purple-600', activeGradient: 'from-purple-600 to-violet-600' },
        { id: AppRoute.GRADE_MANAGER, label: 'Quản Lý Điểm', icon: <Users className="w-5 h-5" />, color: 'text-emerald-600', activeGradient: 'from-emerald-500 to-green-600' },
        { id: AppRoute.RESOURCE_HUB, label: 'Kho Tài Nguyên', icon: <Library className="w-5 h-5" />, color: 'text-amber-600', activeGradient: 'from-amber-500 to-orange-500' },
      );
    } 
    else if (user.role === UserRole.STUDENT) {
        menuItems.push(
            { id: AppRoute.VIDEO_LIBRARY, label: 'Video bài học', icon: <Video className="w-5 h-5" />, color: 'text-pink-600', activeGradient: 'from-pink-500 to-rose-500' },
            { id: AppRoute.GAME_CREATOR, label: 'Trò chơi ôn tập', icon: <Gamepad2 className="w-5 h-5" />, color: 'text-purple-600', activeGradient: 'from-purple-600 to-violet-600' },
            { id: AppRoute.GRADE_MANAGER, label: 'Xem điểm số', icon: <Users className="w-5 h-5" />, color: 'text-emerald-600', activeGradient: 'from-emerald-500 to-green-600' },
            { id: AppRoute.RESOURCE_HUB, label: 'Thư viện tài liệu', icon: <Library className="w-5 h-5" />, color: 'text-amber-600', activeGradient: 'from-amber-500 to-orange-500' },
        );
    }
    else if (user.role === UserRole.PARENT) {
        menuItems.push(
            { id: AppRoute.SCHEDULE, label: 'Lịch học tập', icon: <CalendarDays className="w-5 h-5" />, color: 'text-rose-600', activeGradient: 'from-rose-500 to-red-600' },
            { id: AppRoute.GRADE_MANAGER, label: 'Sổ liên lạc', icon: <Users className="w-5 h-5" />, color: 'text-emerald-600', activeGradient: 'from-emerald-500 to-green-600' },
            { id: AppRoute.VIDEO_LIBRARY, label: 'Video bài giảng', icon: <Video className="w-5 h-5" />, color: 'text-pink-600', activeGradient: 'from-pink-500 to-rose-500' },
        );
    }

    return menuItems;
  };

  const navItems = getNavItems();

  const getRoleLabel = () => {
      switch(user.role) {
          case UserRole.TEACHER: return "Giáo viên";
          case UserRole.STUDENT: return "Học sinh";
          case UserRole.PARENT: return "Phụ huynh";
          default: return "Người dùng";
      }
  }

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden font-sans">
      {/* Sidebar - Desktop with Professional Darker Gray Theme (Slate-200) */}
      <aside className="w-72 bg-slate-200 hidden md:flex flex-col shadow-xl z-20 border-r border-slate-300 relative">
        
        {/* User Profile Section */}
        <div className="p-6 border-b border-slate-300 flex flex-col items-center justify-center bg-slate-200/50 backdrop-blur-sm relative z-20">
            <input 
                type="file" 
                ref={avatarInputRef} 
                className="hidden" 
                accept="image/*"
                onChange={handleAvatarChange}
            />
            <div className="relative group cursor-pointer" onClick={handleAvatarClick} title="Nhấn để tải ảnh Avatar mới">
                <div className="w-20 h-20 rounded-full p-1 bg-white shadow-lg border border-slate-300 ring-2 ring-indigo-500/10">
                    {user.avatar ? (
                        <img src={user.avatar} alt={user.name} className="w-full h-full rounded-full object-cover" />
                    ) : (
                        <UserCircle className="w-full h-full text-slate-400" />
                    )}
                </div>
                <div className="absolute bottom-0 right-0 bg-blue-600 text-white rounded-full p-1.5 shadow-md border-2 border-white group-hover:scale-110 transition-transform">
                    <Edit3 className="w-3 h-3"/>
                </div>
            </div>
            <h3 className="mt-3 font-extrabold text-slate-800 text-lg tracking-tight text-center">{user.name}</h3>
            
            {/* Role Switcher Dropdown */}
            <div className="relative mt-2">
                <button 
                    onClick={() => setIsRoleMenuOpen(!isRoleMenuOpen)}
                    className="text-xs flex items-center gap-1 text-indigo-700 font-bold bg-indigo-100 px-3 py-1 rounded-full border border-indigo-200 uppercase tracking-wider hover:bg-indigo-200 transition-colors"
                >
                    {getRoleLabel()} <ChevronDown className="w-3 h-3"/>
                </button>
                
                {isRoleMenuOpen && (
                    <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 w-48 bg-white rounded-xl shadow-xl border border-slate-200 p-1 z-50 animate-fade-in-up">
                        <div className="text-[10px] uppercase font-bold text-slate-400 px-3 py-2 border-b border-slate-50">Chuyển chế độ xem</div>
                        <button onClick={() => {onRoleChange(UserRole.TEACHER); setIsRoleMenuOpen(false)}} className="w-full text-left px-3 py-2 text-sm font-bold text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 rounded-lg flex items-center gap-2 transition-colors">
                            <GraduationCap className="w-4 h-4"/> Giáo viên
                        </button>
                        <button onClick={() => {onRoleChange(UserRole.STUDENT); setIsRoleMenuOpen(false)}} className="w-full text-left px-3 py-2 text-sm font-bold text-slate-700 hover:bg-emerald-50 hover:text-emerald-700 rounded-lg flex items-center gap-2 transition-colors">
                            <School className="w-4 h-4"/> Học sinh
                        </button>
                        <button onClick={() => {onRoleChange(UserRole.PARENT); setIsRoleMenuOpen(false)}} className="w-full text-left px-3 py-2 text-sm font-bold text-slate-700 hover:bg-amber-50 hover:text-amber-700 rounded-lg flex items-center gap-2 transition-colors">
                            <Users className="w-4 h-4"/> Phụ huynh
                        </button>
                    </div>
                )}
            </div>

            {/* Click outside overlay for dropdown */}
            {isRoleMenuOpen && <div className="fixed inset-0 z-40" onClick={() => setIsRoleMenuOpen(false)}></div>}
        </div>

        <nav className="flex-1 p-4 space-y-2 overflow-y-auto custom-scrollbar bg-slate-200">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-300 group relative overflow-hidden border ${
                currentRoute === item.id
                  ? 'bg-white border-slate-300 shadow-md translate-y-[-1px] text-slate-900'
                  : 'bg-transparent border-transparent hover:bg-slate-300 hover:border-slate-300/50 text-slate-600 hover:text-slate-900'
              }`}
            >
              {currentRoute === item.id && (
                  <div className={`absolute left-0 top-2 bottom-2 w-1 bg-gradient-to-b ${item.activeGradient} rounded-r-full`}></div>
              )}

              {/* Special Logo Handling for Dashboard */}
              {item.id === AppRoute.DASHBOARD ? (
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-black text-sm shadow-sm transition-colors border ${currentRoute === item.id ? 'bg-indigo-600 text-white border-indigo-700' : 'bg-slate-300 text-slate-600 border-slate-400 group-hover:bg-slate-400 group-hover:text-white'}`}>
                      TM
                  </div>
              ) : (
                  <div className={`relative z-10 transition-transform group-hover:scale-110 duration-300 ${currentRoute === item.id ? item.color : 'text-slate-500 group-hover:text-slate-700'}`}>
                    {item.icon}
                  </div>
              )}
              
              <span className={`relative z-10 font-bold tracking-wide ${currentRoute === item.id ? 'text-slate-800' : ''}`}>
                {item.id === AppRoute.DASHBOARD ? (
                    <span className="text-xl tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-indigo-700 to-blue-700 font-black">TeacherMate</span>
                ) : (
                    item.label
                )}
              </span>
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-300 bg-slate-200">
          <button 
            onClick={onLogout}
            className="flex items-center justify-center space-x-2 w-full px-4 py-3 text-slate-600 hover:text-red-600 hover:bg-white border border-transparent hover:border-red-200 rounded-xl transition-all shadow-sm hover:shadow-md font-bold group"
          >
            <LogOut className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            <span>Đăng xuất</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-full overflow-hidden relative bg-slate-100">
        {/* Header - Glassmorphism */}
        <header className="h-16 bg-white/80 backdrop-blur-md border-b border-white/50 flex justify-between items-center px-6 z-10 shadow-sm sticky top-0">
           <div className="flex items-center gap-4">
              <button 
                className="md:hidden p-2 text-slate-500 hover:bg-white rounded-lg shadow-sm border border-transparent hover:border-slate-200"
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              >
                {isMobileMenuOpen ? <X className="w-6 h-6"/> : <Menu className="w-6 h-6"/>}
              </button>
              <h2 className="text-xl font-black text-slate-800 hidden md:flex items-center gap-2">
                 <span className="text-slate-400">TeacherMate</span> 
                 <span className="text-slate-300">/</span>
                 <span className={`${
                     currentRoute === AppRoute.DASHBOARD ? 'text-indigo-600' : 
                     currentRoute === AppRoute.GRADE_MANAGER ? 'text-emerald-600' : 'text-slate-700'
                 }`}>
                     {navItems.find(n => n.id === currentRoute)?.label}
                 </span>
              </h2>
           </div>

           <div className="flex items-center gap-4">
             <button className="w-10 h-10 bg-white rounded-full flex items-center justify-center text-slate-400 hover:text-indigo-600 hover:shadow-md transition-all border border-slate-200 relative group">
               <Bell className="w-5 h-5 group-hover:rotate-12 transition-transform" />
               <span className="absolute top-0 right-0 w-3 h-3 bg-red-500 rounded-full border-2 border-white shadow-sm"></span>
             </button>
           </div>
        </header>
        
        {/* Mobile Menu Overlay */}
        {isMobileMenuOpen && (
           <div className="absolute inset-0 bg-slate-900/60 z-30 md:hidden backdrop-blur-sm" onClick={() => setIsMobileMenuOpen(false)}>
              <div className="absolute left-0 top-0 bottom-0 w-72 bg-white p-4 shadow-2xl border-r border-slate-200" onClick={e => e.stopPropagation()}>
                 <div className="mb-8 mt-4 px-2 flex items-center gap-3 border-b border-slate-100 pb-4">
                    <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-bold text-lg shadow-lg shadow-indigo-200">TM</div>
                    <span className="text-2xl font-black text-slate-800 tracking-tight">TeacherMate</span>
                 </div>
                 <nav className="space-y-2">
                  {navItems.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => { onNavigate(item.id); setIsMobileMenuOpen(false); }}
                      className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl font-bold border ${
                        currentRoute === item.id ? 'bg-indigo-50 border-indigo-100 text-indigo-700 shadow-sm' : 'text-slate-500 border-transparent hover:bg-slate-50'
                      }`}
                    >
                      {item.icon}
                      <span>{item.id === AppRoute.DASHBOARD ? 'Tổng quan' : item.label}</span>
                    </button>
                  ))}
                </nav>
              </div>
           </div>
        )}

        <div className="flex-1 overflow-y-auto p-4 md:p-8 custom-scrollbar relative">
           {/* Decorative Background Elements for Depth - Updated for Light Theme */}
           <div className="absolute top-0 left-0 w-full h-96 bg-gradient-to-b from-white/60 to-transparent pointer-events-none"></div>
           
           <div className="max-w-7xl mx-auto h-full relative z-10">
             {children}
           </div>
        </div>

        {/* AI Assistant Widget */}
        <AIAssistant />
      </main>
    </div>
  );
};
