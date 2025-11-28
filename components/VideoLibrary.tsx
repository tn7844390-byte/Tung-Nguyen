
import React, { useState, useRef, useEffect } from 'react';
import { Play, Clock, MoreVertical, Plus, Loader2, Filter } from 'lucide-react';
import { VideoItem } from '../types';
import { storageService } from '../services/storageService';

export const VideoLibrary: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Filter States - Defaulting to user's main subject
  const [block, setBlock] = useState('Khối 6');
  const [className, setClassName] = useState('6.1');
  const [subject, setSubject] = useState('Giáo dục công dân');

  const [videos, setVideos] = useState<VideoItem[]>([]);

  // Initial Mock Data (only used if storage is empty)
  const INITIAL_VIDEOS: VideoItem[] = [
      { id: '1', title: "Bài 4: Tôn trọng sự thật - GDCD 6", duration: "12:30", views: "1.2k", block: "Khối 6", className: "6.1", subject: "GDCD", thumbnail: "https://source.unsplash.com/400x225/?classroom" },
      { id: '2', title: "Bài 1: Tự hào truyền thống - GDCD 6", duration: "08:45", views: "850", block: "Khối 6", className: "6.2", subject: "GDCD", thumbnail: "https://source.unsplash.com/400x225/?student" },
      { id: '3', title: "Toán 6: Tập hợp số tự nhiên", duration: "45:00", views: "2.1k", block: "Khối 6", className: "6.1", subject: "Toán", thumbnail: "https://source.unsplash.com/400x225/?math" },
      { id: '4', title: "Lịch sử 7: Đại Cồ Việt", duration: "15:20", views: "300", block: "Khối 7", className: "7.1", subject: "Lịch Sử", thumbnail: "https://source.unsplash.com/400x225/?history" },
  ];

  useEffect(() => {
      const saved = storageService.getVideos();
      if (saved.length > 0) {
          setVideos(saved);
      } else {
          setVideos(INITIAL_VIDEOS);
          storageService.saveVideos(INITIAL_VIDEOS);
      }
  }, []);

  // Filter Logic
  const filteredVideos = videos.filter(v => {
      return v.block === block && v.subject === subject;
  });

  const handleUploadClick = () => {
      fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if(file) {
          setLoading(true);
          setTimeout(() => {
              const newVideo: VideoItem = {
                  id: Date.now().toString(),
                  title: file.name.replace(/\.[^/.]+$/, ""),
                  duration: "00:00",
                  views: "0",
                  block: block,
                  className: className,
                  subject: subject,
                  thumbnail: "https://source.unsplash.com/400x225/?video"
              };
              const updated = [newVideo, ...videos];
              setVideos(updated);
              storageService.saveVideos(updated);
              setLoading(false);
              alert(`Đã thêm video vào: ${block} - ${subject} và lưu lại!`);
              if(fileInputRef.current) fileInputRef.current.value = '';
          }, 1500);
      }
  };

  return (
    <div className="h-[calc(100vh-140px)] flex flex-col gap-4">
       <div className="flex justify-between items-end">
           <div>
               <h2 className="text-3xl font-bold text-slate-800">Kho Video Bài Giảng</h2>
               <p className="text-slate-500">Lưu trữ và chia sẻ video bài giảng chất lượng cao</p>
           </div>
           
           <input type="file" ref={fileInputRef} accept="video/*" className="hidden" onChange={handleFileChange} />
           <button 
                onClick={handleUploadClick}
                disabled={loading}
                className="px-6 py-3 bg-pink-600 text-white font-bold rounded-xl shadow-lg hover:bg-pink-700 transition-colors flex items-center gap-2 disabled:opacity-70"
           >
               {loading ? <Loader2 className="w-5 h-5 animate-spin"/> : <Plus className="w-5 h-5"/>}
               {loading ? 'Đang tải...' : 'Tải video mới'}
           </button>
       </div>

       {/* Filters */}
       <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 flex flex-wrap gap-4 items-center">
            <div className="flex items-center gap-2 text-slate-600 font-semibold">
                <Filter className="w-4 h-4"/> Bộ lọc:
            </div>
            <select value={block} onChange={e => setBlock(e.target.value)} className="p-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-pink-500 outline-none">
                <option>Khối 6</option>
                <option>Khối 7</option>
                <option>Khối 8</option>
                <option>Khối 9</option>
            </select>
            <select value={className} onChange={e => setClassName(e.target.value)} className="p-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-pink-500 outline-none">
                <option>6.1</option><option>6.2</option><option>6.3</option>
                <option>7.1</option><option>7.2</option>
                <option>8.1</option><option>8.2</option>
                <option>9.1</option><option>9.2</option>
            </select>
            <select value={subject} onChange={e => setSubject(e.target.value)} className="p-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-pink-500 outline-none">
                <option>Giáo dục công dân</option>
                <option>Toán</option>
                <option>Ngữ Văn</option>
                <option>Lịch Sử</option>
                <option>Địa Lý</option>
                <option>KHTN</option>
                <option>Giáo dục địa phương</option>
            </select>
       </div>

       <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 overflow-y-auto pb-4 custom-scrollbar flex-1">
           {filteredVideos.length > 0 ? filteredVideos.map((v) => (
               <div key={v.id} className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden group cursor-pointer hover:shadow-xl hover:-translate-y-1 transition-all duration-300 animate-fade-in h-fit">
                   <div className="aspect-video relative">
                       <img src={v.thumbnail} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" alt={v.title} />
                       <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors flex items-center justify-center">
                           <div className="w-12 h-12 bg-white/90 rounded-full flex items-center justify-center text-slate-900 opacity-0 group-hover:opacity-100 transition-opacity transform scale-50 group-hover:scale-100">
                               <Play className="w-5 h-5 fill-current ml-1"/>
                           </div>
                       </div>
                       <div className="absolute bottom-2 right-2 bg-black/70 text-white text-xs px-2 py-1 rounded flex items-center gap-1">
                           <Clock className="w-3 h-3"/> {v.duration}
                       </div>
                   </div>
                   <div className="p-4">
                       <div className="flex gap-2 mb-2">
                            <span className="text-[10px] uppercase font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded">{v.block}</span>
                            <span className="text-[10px] uppercase font-bold text-pink-600 bg-pink-50 px-2 py-0.5 rounded">{v.subject}</span>
                       </div>
                       <h3 className="font-bold text-slate-800 line-clamp-2 mb-2 group-hover:text-pink-600 transition-colors">{v.title}</h3>
                       <div className="flex justify-between items-center text-xs text-slate-500">
                           <span>{v.views} lượt xem</span>
                           <button className="p-1 hover:bg-slate-100 rounded-full"><MoreVertical className="w-4 h-4"/></button>
                       </div>
                   </div>
               </div>
           )) : (
               <div className="col-span-full flex flex-col items-center justify-center text-slate-400 py-10">
                   <p>Chưa có video nào cho {block} - {subject}</p>
                   <button onClick={handleUploadClick} className="mt-2 text-pink-600 hover:underline">Tải lên ngay</button>
               </div>
           )}
       </div>
    </div>
  );
};
