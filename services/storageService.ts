
import { Student, SavedLessonPlan, SavedGame, ScheduleItem, PlanDocument, VideoItem, SavedRubric, LoginActivity, UserProfile } from '../types';
import { firebaseService } from './firebaseService';
import { authService } from './authService';

const STORAGE_KEYS = {
  STUDENTS: 'tm_students',
  LESSONS: 'tm_lessons',
  GAMES: 'tm_games',
  SCHEDULE: 'tm_schedule',
  PLANS: 'tm_professional_plans',
  VIDEOS: 'tm_video_library',
  RUBRICS: 'tm_rubrics',
  GRADE_FILTERS: 'tm_grade_filters',
  LOGIN_HISTORY: 'tm_login_history',
  HAS_INITIALIZED: 'tm_has_initialized_v2' // Incremented version to force re-seed
};

// --- HELPER TO SYNC ---
const syncToCloud = (key: string, data: any) => {
    const user = authService.getCurrentUser();
    if (user && user.id && firebaseService.isConfigured()) {
        firebaseService.saveData(user.id, key, data);
    }
};

export const storageService = {
  // --- CLOUD SYNC INITIALIZATION ---
  // Called after Login
  syncFromCloud: async (user: UserProfile) => {
      if (!firebaseService.isConfigured()) {
          storageService.initializeData(); // Fallback to local seed if no cloud
          return;
      }

      console.log("Starting Cloud Sync...");
      const keys = [
          STORAGE_KEYS.STUDENTS, STORAGE_KEYS.LESSONS, STORAGE_KEYS.GAMES, 
          STORAGE_KEYS.SCHEDULE, STORAGE_KEYS.PLANS, STORAGE_KEYS.VIDEOS, 
          STORAGE_KEYS.RUBRICS
      ];

      for (const key of keys) {
          const cloudData = await firebaseService.loadData(user.id, key);
          if (cloudData) {
              localStorage.setItem(key, JSON.stringify(cloudData));
              console.log(`Synced ${key} from cloud.`);
          }
      }
      
      // Mark initialized to prevent re-seeding mock data
      localStorage.setItem(STORAGE_KEYS.HAS_INITIALIZED, 'true');
  },

  // --- INITIALIZATION (Fallback / First Run) ---
  initializeData: () => {
      // Only seed if NOT initialized AND data is missing
      const hasInit = localStorage.getItem(STORAGE_KEYS.HAS_INITIALIZED);
      
      if (!hasInit) {
          // Seed Plans
          if(!localStorage.getItem(STORAGE_KEYS.PLANS)) {
             const INITIAL_PLANS: PlanDocument[] = [
                { 
                    id: '1', name: "Ke_hoach_nam_hoc_2024_2025.doc", date: "10/09/2024", size: "12 KB", categoryIdx: 0, type: 'doc',
                    content: "CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM\nĐộc lập - Tự do - Hạnh phúc\n\nKẾ HOẠCH NĂM HỌC 2024 - 2025"
                }
             ];
             localStorage.setItem(STORAGE_KEYS.PLANS, JSON.stringify(INITIAL_PLANS));
          }
          
          // Seed Videos
          if(!localStorage.getItem(STORAGE_KEYS.VIDEOS)) {
              const INITIAL_VIDEOS: VideoItem[] = [
                { id: '1', title: "Bài 4: Tôn trọng sự thật - GDCD 6", duration: "12:30", views: "1.2k", block: "Khối 6", className: "6.1", subject: "Giáo dục công dân", thumbnail: "https://source.unsplash.com/400x225/?classroom" }
              ];
              localStorage.setItem(STORAGE_KEYS.VIDEOS, JSON.stringify(INITIAL_VIDEOS));
          }

          // Seed Games (New)
          if(!localStorage.getItem(STORAGE_KEYS.GAMES)) {
              const INITIAL_GAMES: SavedGame[] = [
                  {
                      id: 'game-gdcd-6',
                      topic: 'GDCD 6: Yêu thương con người',
                      grade: 'Lớp 6',
                      difficulty: 'Dễ',
                      questionCount: 5,
                      createdAt: new Date().toISOString(),
                      questions: [
                          {
                              question: "Hành vi nào dưới đây thể hiện tình yêu thương con người?",
                              options: ["Thờ ơ trước nỗi đau của người khác", "Giúp đỡ người gặp khó khăn hoạn nạn", "Chỉ quan tâm đến lợi ích bản thân", "Cười đùa khi bạn bị ngã"],
                              correctAnswer: "Giúp đỡ người gặp khó khăn hoạn nạn",
                              explanation: "Yêu thương con người là quan tâm, giúp đỡ, làm những điều tốt đẹp cho người khác."
                          },
                          {
                              question: "Câu tục ngữ nào sau đây nói về tình yêu thương con người?",
                              options: ["Có công mài sắt, có ngày nên kim", "Lá lành đùm lá rách", "Uống nước nhớ nguồn", "Siêng năng cần cù"],
                              correctAnswer: "Lá lành đùm lá rách",
                              explanation: "Câu tục ngữ 'Lá lành đùm lá rách' khuyên chúng ta phải biết cưu mang, giúp đỡ lẫn nhau."
                          }
                      ]
                  },
                  {
                      id: 'game-khtn-6',
                      topic: 'KHTN 6: Các thể của chất',
                      grade: 'Lớp 6',
                      difficulty: 'Trung bình',
                      questionCount: 4,
                      createdAt: new Date().toISOString(),
                      questions: [
                          {
                              question: "Chất ở thể nào có hình dạng và thể tích xác định?",
                              options: ["Thể rắn", "Thể lỏng", "Thể khí", "Cả 3 thể"],
                              correctAnswer: "Thể rắn",
                              explanation: "Các hạt trong chất rắn liên kết chặt chẽ nên có hình dạng và thể tích xác định."
                          }
                      ]
                  },
                  {
                      id: 'game-hist-7',
                      topic: 'Lịch sử 7: Nước Đại Cồ Việt',
                      grade: 'Lớp 7',
                      difficulty: 'Khó',
                      questionCount: 4,
                      createdAt: new Date().toISOString(),
                      questions: [
                          {
                              question: "Ai là người dẹp loạn 12 sứ quân, thống nhất đất nước?",
                              options: ["Ngô Quyền", "Đinh Bộ Lĩnh", "Lê Hoàn", "Lý Công Uẩn"],
                              correctAnswer: "Đinh Bộ Lĩnh",
                              explanation: "Đinh Bộ Lĩnh đã có công dẹp loạn 12 sứ quân, lên ngôi hoàng đế năm 968."
                          }
                      ]
                  }
              ];
              localStorage.setItem(STORAGE_KEYS.GAMES, JSON.stringify(INITIAL_GAMES));
          }

          localStorage.setItem(STORAGE_KEYS.HAS_INITIALIZED, 'true');
      }
  },

  // Students
  getStudents: (): Student[] => {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.STUDENTS);
      return data ? JSON.parse(data) : [];
    } catch { return []; }
  },
  saveStudents: (students: Student[]) => {
    localStorage.setItem(STORAGE_KEYS.STUDENTS, JSON.stringify(students));
    syncToCloud(STORAGE_KEYS.STUDENTS, students);
  },

  // Grade Filters
  getGradeFilters: () => {
      try {
          const data = localStorage.getItem(STORAGE_KEYS.GRADE_FILTERS);
          return data ? JSON.parse(data) : null;
      } catch { return null; }
  },
  saveGradeFilters: (filters: any) => {
      localStorage.setItem(STORAGE_KEYS.GRADE_FILTERS, JSON.stringify(filters));
  },

  // Lessons
  getLessons: (): SavedLessonPlan[] => {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.LESSONS);
      return data ? JSON.parse(data) : [];
    } catch { return []; }
  },
  saveLesson: (lesson: SavedLessonPlan) => {
    const lessons = storageService.getLessons();
    const newLessons = [lesson, ...lessons];
    localStorage.setItem(STORAGE_KEYS.LESSONS, JSON.stringify(newLessons));
    syncToCloud(STORAGE_KEYS.LESSONS, newLessons);
  },
  deleteLesson: (id: string) => {
    const lessons = storageService.getLessons().filter(l => l.id !== id);
    localStorage.setItem(STORAGE_KEYS.LESSONS, JSON.stringify(lessons));
    syncToCloud(STORAGE_KEYS.LESSONS, lessons);
  },

  // Games
  getGames: (): SavedGame[] => {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.GAMES);
      return data ? JSON.parse(data) : [];
    } catch { return []; }
  },
  saveGame: (game: SavedGame) => {
    const games = storageService.getGames();
    const newGames = [game, ...games];
    localStorage.setItem(STORAGE_KEYS.GAMES, JSON.stringify(newGames));
    syncToCloud(STORAGE_KEYS.GAMES, newGames);
  },
  deleteGame: (id: string) => {
    const games = storageService.getGames().filter(g => g.id !== id);
    localStorage.setItem(STORAGE_KEYS.GAMES, JSON.stringify(games));
    syncToCloud(STORAGE_KEYS.GAMES, games);
  },

  // Schedule
  getSchedule: (): ScheduleItem[] => {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.SCHEDULE);
      return data ? JSON.parse(data) : [];
    } catch { return []; }
  },
  saveSchedule: (items: ScheduleItem[]) => {
    localStorage.setItem(STORAGE_KEYS.SCHEDULE, JSON.stringify(items));
    syncToCloud(STORAGE_KEYS.SCHEDULE, items);
  },

  // Professional Plans
  getPlans: (): PlanDocument[] => {
      try {
          const data = localStorage.getItem(STORAGE_KEYS.PLANS);
          return data ? JSON.parse(data) : [];
      } catch { return []; }
  },
  savePlans: (items: PlanDocument[]) => {
      localStorage.setItem(STORAGE_KEYS.PLANS, JSON.stringify(items));
      syncToCloud(STORAGE_KEYS.PLANS, items);
  },

  // Videos
  getVideos: (): VideoItem[] => {
      try {
          const data = localStorage.getItem(STORAGE_KEYS.VIDEOS);
          return data ? JSON.parse(data) : [];
      } catch { return []; }
  },
  saveVideos: (items: VideoItem[]) => {
      localStorage.setItem(STORAGE_KEYS.VIDEOS, JSON.stringify(items));
      syncToCloud(STORAGE_KEYS.VIDEOS, items);
  },

  // Rubrics
  getRubrics: (): SavedRubric[] => {
      try {
          const data = localStorage.getItem(STORAGE_KEYS.RUBRICS);
          return data ? JSON.parse(data) : [];
      } catch { return []; }
  },
  saveRubric: (item: SavedRubric) => {
      const list = storageService.getRubrics();
      const newList = [item, ...list];
      localStorage.setItem(STORAGE_KEYS.RUBRICS, JSON.stringify(newList));
      syncToCloud(STORAGE_KEYS.RUBRICS, newList);
  },

  // Login History
  getLoginHistory: (): LoginActivity[] => {
      try {
          const data = localStorage.getItem(STORAGE_KEYS.LOGIN_HISTORY);
          return data ? JSON.parse(data) : [];
      } catch { return []; }
  },
  saveLoginHistory: (item: LoginActivity) => {
      const list = storageService.getLoginHistory();
      const newList = [item, ...list].slice(0, 20);
      localStorage.setItem(STORAGE_KEYS.LOGIN_HISTORY, JSON.stringify(newList));
      syncToCloud(STORAGE_KEYS.LOGIN_HISTORY, newList);
  },

  // --- BACKUP & RESTORE SYSTEM (Local) ---
  exportAllData: (): string => {
      const backup: Record<string, any> = {};
      Object.values(STORAGE_KEYS).forEach(key => {
          const data = localStorage.getItem(key);
          if (data) {
              backup[key] = JSON.parse(data);
          }
      });
      return JSON.stringify(backup, null, 2);
  },

  importAllData: (jsonString: string): boolean => {
      try {
          const backup = JSON.parse(jsonString);
          Object.keys(backup).forEach(key => {
             localStorage.setItem(key, JSON.stringify(backup[key]));
             syncToCloud(key, backup[key]);
          });
          return true;
      } catch (e) {
          console.error("Import failed", e);
          return false;
      }
  }
};
