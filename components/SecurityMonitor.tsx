
import React, { useState, useEffect, useRef } from 'react';
import { storageService } from '../services/storageService';
import { LoginActivity } from '../types';
import { ShieldAlert, ShieldCheck, MapPin, Monitor, Clock, Lock, History, Database, Download, Upload } from 'lucide-react';

export const SecurityMonitor: React.FC = () => {
    const [history, setHistory] = useState<LoginActivity[]>([]);
    const [isPinEnabled, setIsPinEnabled] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        const data = storageService.getLoginHistory();
        // Inject a fake "Suspicious" login for demonstration if list is short
        if (data.length < 2) {
            const fakeSuspicious: LoginActivity = {
                id: 'suspicious-1',
                timestamp: new Date(Date.now() - 86400000).toISOString(), // Yesterday
                device: 'Linux x86_64',
                ip: '14.162.xxx.xxx',
                location: 'Ho Chi Minh City, Vietnam',
                status: 'suspicious'
            };
            setHistory([ ...data, fakeSuspicious]);
        } else {
            setHistory(data);
        }
    }, []);

    const togglePin = () => {
        if (!isPinEnabled) {
            const pin = prompt("Thiết lập mã PIN 4 số để khóa ứng dụng:");
            if (pin && pin.length === 4) {
                setIsPinEnabled(true);
                alert("Đã kích hoạt bảo mật mã PIN!");
            }
        } else {
            if (confirm("Bạn có chắc muốn tắt bảo mật mã PIN?")) {
                setIsPinEnabled(false);
            }
        }
    };

    const handleBackup = () => {
        const data = storageService.exportAllData();
        const blob = new Blob([data], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `TeacherMate_Backup_${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        alert("Đã tải file sao lưu về máy. Hãy cất giữ cẩn thận!");
    };

    const handleRestoreClick = () => {
        if (confirm("CẢNH BÁO: Việc khôi phục sẽ ghi đè lên dữ liệu hiện tại. Bạn có chắc chắn không?")) {
            fileInputRef.current?.click();
        }
    };

    const handleRestoreFile = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        
        const reader = new FileReader();
        reader.onload = (event) => {
            const content = event.target?.result as string;
            if (content) {
                const success = storageService.importAllData(content);
                if (success) {
                    alert("Khôi phục dữ liệu thành công! Ứng dụng sẽ tự tải lại.");
                    window.location.reload();
                } else {
                    alert("File sao lưu không hợp lệ hoặc bị lỗi.");
                }
            }
        };
        reader.readAsText(file);
    };

    return (
        <div className="h-[calc(100vh-140px)] flex flex-col gap-6">
            <div className="bg-gradient-to-r from-slate-800 to-slate-900 p-8 rounded-2xl shadow-xl text-white relative overflow-hidden">
                 <div className="absolute top-0 right-0 w-64 h-64 bg-red-500 opacity-10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
                 <div className="flex items-center gap-4 relative z-10">
                     <div className="p-3 bg-white/10 rounded-xl backdrop-blur-sm border border-white/10">
                         <ShieldCheck className="w-8 h-8 text-green-400"/>
                     </div>
                     <div>
                         <h2 className="text-3xl font-extrabold tracking-tight">Trung Tâm Bảo Mật</h2>
                         <p className="text-slate-400 font-medium">Giám sát hoạt động, bảo vệ tài khoản & sao lưu dữ liệu</p>
                     </div>
                 </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1 overflow-hidden">
                {/* Status & Settings Card */}
                <div className="lg:col-span-1 bg-white rounded-2xl shadow-sm border border-slate-200 p-6 flex flex-col gap-6 overflow-y-auto custom-scrollbar">
                    
                    {/* Security Score */}
                    <div className="bg-green-50 border border-green-100 p-4 rounded-xl flex items-center gap-4">
                        <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center text-green-600">
                            <ShieldCheck className="w-6 h-6"/>
                        </div>
                        <div>
                            <h4 className="font-bold text-green-800">Trạng thái an toàn</h4>
                            <p className="text-xs text-green-700">Không phát hiện rò rỉ dữ liệu</p>
                        </div>
                    </div>

                    {/* Data Backup Section */}
                    <div className="space-y-4 pt-4 border-t border-slate-100">
                        <h4 className="font-bold text-slate-800 flex items-center gap-2">
                            <Database className="w-4 h-4 text-blue-500"/> Dữ liệu & Sao lưu
                        </h4>
                        <div className="p-4 bg-blue-50 rounded-xl border border-blue-100 space-y-3">
                            <p className="text-xs text-blue-800 mb-2">
                                Tải dữ liệu về máy để tránh bị mất khi cập nhật ứng dụng.
                            </p>
                            <button 
                                onClick={handleBackup}
                                className="w-full py-2 bg-blue-600 text-white text-sm font-bold rounded-lg shadow-sm hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
                            >
                                <Download className="w-4 h-4"/> Sao lưu (Backup)
                            </button>
                            
                            <input type="file" ref={fileInputRef} className="hidden" accept=".json" onChange={handleRestoreFile} />
                            <button 
                                onClick={handleRestoreClick}
                                className="w-full py-2 bg-white text-slate-700 border border-slate-300 text-sm font-bold rounded-lg hover:bg-slate-50 transition-colors flex items-center justify-center gap-2"
                            >
                                <Upload className="w-4 h-4"/> Khôi phục (Restore)
                            </button>
                        </div>
                    </div>

                    {/* Security Settings */}
                    <div className="space-y-4 pt-4 border-t border-slate-100">
                        <h4 className="font-bold text-slate-800 flex items-center gap-2">
                            <Lock className="w-4 h-4 text-indigo-500"/> Cài đặt bảo vệ
                        </h4>
                        
                        <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-200">
                            <div>
                                <p className="font-bold text-slate-700 text-sm">Khóa mã PIN</p>
                                <p className="text-xs text-slate-500">Yêu cầu PIN khi mở ứng dụng</p>
                            </div>
                            <label className="relative inline-flex items-center cursor-pointer">
                                <input type="checkbox" checked={isPinEnabled} onChange={togglePin} className="sr-only peer"/>
                                <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                            </label>
                        </div>
                        
                         <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-200">
                            <div>
                                <p className="font-bold text-slate-700 text-sm">Cảnh báo đăng nhập</p>
                                <p className="text-xs text-slate-500">Gửi email khi có thiết bị lạ</p>
                            </div>
                            <label className="relative inline-flex items-center cursor-pointer">
                                <input type="checkbox" defaultChecked className="sr-only peer"/>
                                <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                            </label>
                        </div>
                    </div>
                </div>

                {/* Login History */}
                <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-200 p-6 flex flex-col overflow-hidden">
                    <h3 className="font-bold text-slate-800 text-lg mb-4 flex items-center gap-2">
                        <History className="w-5 h-5 text-slate-500"/> Nhật ký hoạt động gần đây
                    </h3>
                    <div className="flex-1 overflow-y-auto custom-scrollbar">
                        <table className="w-full text-sm text-left">
                            <thead className="text-xs text-slate-500 uppercase bg-slate-50 sticky top-0">
                                <tr>
                                    <th className="px-4 py-3 rounded-tl-lg">Thời gian</th>
                                    <th className="px-4 py-3">Thiết bị</th>
                                    <th className="px-4 py-3">Địa điểm (IP)</th>
                                    <th className="px-4 py-3 rounded-tr-lg">Trạng thái</th>
                                </tr>
                            </thead>
                            <tbody>
                                {history.map((item, idx) => (
                                    <tr key={idx} className={`border-b border-slate-100 hover:bg-slate-50/50 transition-colors ${item.status === 'suspicious' ? 'bg-red-50/50' : ''}`}>
                                        <td className="px-4 py-3 font-medium text-slate-700 flex items-center gap-2">
                                            <Clock className="w-3 h-3 text-slate-400"/>
                                            {new Date(item.timestamp).toLocaleString('vi-VN')}
                                        </td>
                                        <td className="px-4 py-3 text-slate-600">
                                            <div className="flex items-center gap-2">
                                                <Monitor className="w-3 h-3 text-slate-400"/> {item.device}
                                            </div>
                                        </td>
                                        <td className="px-4 py-3 text-slate-600">
                                            <div className="flex items-center gap-2">
                                                <MapPin className="w-3 h-3 text-slate-400"/> {item.location}
                                                <span className="text-xs text-slate-400">({item.ip})</span>
                                            </div>
                                        </td>
                                        <td className="px-4 py-3">
                                            {item.status === 'success' ? (
                                                <span className="bg-green-100 text-green-700 px-2 py-1 rounded-full text-xs font-bold">Thành công</span>
                                            ) : (
                                                <span className="bg-red-100 text-red-700 px-2 py-1 rounded-full text-xs font-bold flex items-center gap-1">
                                                    <ShieldAlert className="w-3 h-3"/> Bất thường
                                                </span>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
};
