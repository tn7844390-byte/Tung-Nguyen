
import { Student, SavedLessonPlan, SavedGame, ScheduleItem, PlanDocument, VideoItem, SavedRubric } from '../types';

const STORAGE_KEYS = {
  STUDENTS: 'tm_students',
  LESSONS: 'tm_lessons',
  GAMES: 'tm_games',
  SCHEDULE: 'tm_schedule',
  PLANS: 'tm_professional_plans',
  VIDEOS: 'tm_video_library',
  RUBRICS: 'tm_rubrics',
  GRADE_FILTERS: 'tm_grade_filters' // New key for view state
};

export const storageService = {
  // Students
  getStudents: (): Student[] => {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.STUDENTS);
      return data ? JSON.parse(data) : [];
    } catch { return []; }
  },
  saveStudents: (students: Student[]) => {
    localStorage.setItem(STORAGE_KEYS.STUDENTS, JSON.stringify(students));
  },

  // Grade Filters (View State Persistence)
  getGradeFilters: () => {
      try {
          const data = localStorage.getItem(STORAGE_KEYS.GRADE_FILTERS);
          return data ? JSON.parse(data) : null;
      } catch { return null; }
  },
  saveGradeFilters: (filters: {block: string, className: string, subject: string}) => {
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
  },
  deleteLesson: (id: string) => {
    const lessons = storageService.getLessons().filter(l => l.id !== id);
    localStorage.setItem(STORAGE_KEYS.LESSONS, JSON.stringify(lessons));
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
  },
  deleteGame: (id: string) => {
    const games = storageService.getGames().filter(g => g.id !== id);
    localStorage.setItem(STORAGE_KEYS.GAMES, JSON.stringify(games));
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
      localStorage.setItem(STORAGE_KEYS.RUBRICS, JSON.stringify([item, ...list]));
  }
};
