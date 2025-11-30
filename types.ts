
export interface Student {
  id: string;
  code: string; // Mã định danh
  name: string;
  className?: string; // Lớp
  scores: {
    tx1: number;
    tx2: number;
    gk: number;
    ck: number;
  };
  comment: string;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
}

export enum AppRoute {
  DASHBOARD = 'dashboard',
  LESSON_PLANNER = 'lesson-planner',
  GAME_CREATOR = 'game-creator',
  GRADE_MANAGER = 'grade-manager',
  RESOURCE_HUB = 'resource-hub',
  SCHEDULE = 'schedule',
  PROFESSIONAL_PLAN = 'professional-plan',
  VIDEO_LIBRARY = 'video-library',
  RUBRICS = 'rubrics-manager',
  SECURITY = 'security-monitor'
}

export interface LessonPlanConfig {
  topic: string;
  grade: string;
  duration: string;
  objectives: string;
}

export interface SavedLessonPlan extends LessonPlanConfig {
  id: string;
  type: '5512' | 'SLIDE' | 'MATRIX';
  content: string | any; // Text for 5512, JSON for Slides/Matrix
  createdAt: string;
}

export interface SlidePage {
  activity: string; // "Hoạt động 1: Khởi động", "Hoạt động 2: ...", etc.
  type: 'content' | 'interaction';
  title: string;
  content: string[]; // Array of bullet points
  imageKeyword: string;
  imageUrl?: string; // AI Generated Image URL
  interactionData?: {
      question: string;
      options: string[];
      correctAnswer: string;
  };
}

export interface GameConfig {
  topic: string;
  grade: string;
  difficulty: string;
  questionCount: number;
}

export interface SavedGame extends GameConfig {
  id: string;
  questions: QuizQuestion[];
  createdAt: string;
}

export interface ScheduleItem {
  id: string;
  dayIndex: number; // 0 (Mon) to 6 (Sun)
  periodIndex: number; // 0 to 4 (Morning), 5 to 9 (Afternoon)
  className: string;
  subject: string;
  lessonName: string;
}

// New Types for Persistence
export interface PlanDocument {
    id: string;
    name: string;
    date: string;
    size: string;
    content: string;
    categoryIdx: number;
    type: 'doc' | 'xls' | 'pdf';
}

export interface VideoItem {
    id: string;
    title: string;
    duration: string;
    views: string;
    block: string;
    className: string;
    subject: string;
    thumbnail: string;
}

export interface SavedRubric {
    id: string;
    topic: string;
    grade: string;
    content: string;
    createdAt: string;
}

// Security Types
export interface LoginActivity {
    id: string;
    timestamp: string;
    device: string;
    ip: string;
    location: string;
    status: 'success' | 'suspicious' | 'failed';
}

// Auth Types
export enum UserRole {
  TEACHER = 'TEACHER',
  STUDENT = 'STUDENT',
  PARENT = 'PARENT'
}

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  avatar: string;
  role?: UserRole;
}

export interface FirebaseConfig {
    apiKey: string;
    authDomain: string;
    projectId: string;
    storageBucket: string;
    messagingSenderId: string;
    appId: string;
}