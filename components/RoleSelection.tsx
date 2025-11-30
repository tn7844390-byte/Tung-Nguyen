
import React, { useState } from 'react';
import { UserProfile, UserRole } from '../types';
import { dbService } from '../services/dbService';
import { GraduationCap, School, Users, CheckCircle2, Loader2, ArrowRight } from 'lucide-react';

interface RoleSelectionProps {
  onRoleSelected: (role: UserRole) => void;
  tempUser: UserProfile; // Passed from Auth flow
}

export const RoleSelection: React.FC<RoleSelectionProps> = ({ onRoleSelected, tempUser }) => {
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);
  const [loading, setLoading] = useState(false);

  const handleConfirm = async () => {
    if (!selectedRole) return;
    setLoading(true);
    try {
      // Create User in Firestore
      await dbService.createUser(tempUser, selectedRole);
      onRoleSelected(selectedRole);
    } catch (error) {
      console.error("Error creating user role", error);
      alert("Có lỗi xảy ra khi khởi tạo tài khoản. Vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  };

  const roles = [
    {
      id: UserRole.TEACHER,
      title: 'Giáo viên',
      description: 'Soạn bài, quản lý lớp học và tạo tài nguyên.',
      icon: <GraduationCap className="w-8 h-8" />,
      color: 'bg-blue-50 border-blue-200 text-blue-600',
      activeBorder: 'border-blue-600 ring-2 ring-blue-100'
    },
    {
      id: UserRole.STUDENT,
      title: 'Học sinh',
      description: 'Làm bài tập, chơi game và xem tài liệu.',
      icon: <School className="w-8 h-8" />,
      color: 'bg-emerald-50 border-emerald-200 text-emerald-600',
      activeBorder: 'border-emerald-600 ring-2 ring-emerald-100'
    },
    {
      id: UserRole.PARENT,
      title: 'Phụ huynh',
      description: 'Theo dõi điểm số và quá trình học tập.',
      icon: <Users className="w-8 h-8" />,
      color: 'bg-amber-50 border-amber-200 text-amber-600',
      activeBorder: 'border-amber-600 ring-2 ring-amber-100'
    }
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center items-center p-4">
      <div className="max-w-4xl w-full">
        <div className="text-center mb-10">
           <h1 className="text-3xl font-bold text-slate-800 mb-3">Chào mừng {tempUser.name}!</h1>
           <p className="text-slate-600 text-lg">Vui lòng chọn vai trò của bạn để chúng tôi thiết lập hệ thống.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {roles.map((role) => (
            <button
              key={role.id}
              onClick={() => setSelectedRole(role.id)}
              className={`relative p-6 rounded-2xl border-2 text-left transition-all duration-200 hover:-translate-y-1 hover:shadow-lg bg-white ${
                selectedRole === role.id ? role.activeBorder : 'border-slate-100 hover:border-slate-300'
              }`}
            >
              <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-6 ${role.color}`}>
                {role.icon}
              </div>
              <h3 className="text-xl font-bold text-slate-800 mb-2">{role.title}</h3>
              <p className="text-slate-500 text-sm">{role.description}</p>
              
              {selectedRole === role.id && (
                <div className="absolute top-4 right-4 text-blue-600">
                  <CheckCircle2 className="w-6 h-6 fill-blue-50" />
                </div>
              )}
            </button>
          ))}
        </div>

        <div className="mt-10 flex justify-center">
          <button
            onClick={handleConfirm}
            disabled={!selectedRole || loading}
            className="px-10 py-4 bg-slate-900 text-white font-bold rounded-xl shadow-lg hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center gap-3 text-lg"
          >
            {loading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <>
                <span>Hoàn tất đăng ký</span>
                <ArrowRight className="w-5 h-5" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
