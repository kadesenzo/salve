
export interface UserProfile {
  name: string;
  monthlyGoal: string;
  dailyTime: string;
  skills: string[];
  level: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
  isProfileComplete: boolean;
  points: number;
  currentStep: number;
  consecutiveDays: number;
  lastActiveDate?: string;
  joinDate: string;
  favorites: string[]; 
  activityHistory: { action: string; timestamp: string }[];
  status: 'ACTIVE' | 'IN_PROGRESS' | 'INACTIVE';
}

export interface Task {
  id: string;
  title: string;
  type: 'STUDY' | 'APPLY';
  deadlineDays: number;
  description: string;
  completed: boolean;
  dateAdded: string;
  isNew?: boolean;
}

export interface SalesScript {
  id: string;
  category: 'WHATSAPP' | 'STORY' | 'DIRECT' | 'LIFESTYLE';
  title: string;
  content: string;
}

export interface QuickIdea {
  id: string;
  product: string;
  price: string;
  channel: string;
  description: string;
}

export interface NetworkNotification {
  id: string;
  title: string;
  message: string;
  timestamp: string;
  isNew: boolean;
}

export interface ResultEntry {
  id: string;
  memberName: string;
  attempted: string;
  worked: string;
  failed: string;
  timestamp: Date;
}

export enum AppView {
  DASHBOARD = 'DASHBOARD',
  START_HERE = 'START_HERE',
  AI_CONSULT = 'AI_CONSULT',
  CREATION = 'CREATION', // New: Dedicated Creation Hub
  EXECUTION = 'EXECUTION',
  SALES_HUB = 'SALES_HUB',
  RESULTS = 'RESULTS',
  LIBRARY = 'LIBRARY',
  PROFILE = 'PROFILE',
  ADMIN = 'ADMIN'
}

export interface LibraryItem {
  id: string;
  title: string;
  desc: string;
  url: string;
  category: string;
  type: 'CURSO' | 'PACK' | 'LINK' | 'BÔNUS';
  highlight?: string;
  active: boolean;
}

export interface GeneratedContent {
  id: string;
  type: 'EBOOK' | 'CHECKLIST' | 'COURSE';
  title: string;
  data: any;
  timestamp: string;
}

export interface OperationalPlan {
  product: {
    name: string;
    type: string;
    difficulty: string;
    reasoning: string;
    price: string;
  };
  platform: {
    name: string;
    strategy: string;
  };
  creation: {
    structure: string[];
    checklist: string[];
    deadline: string;
  };
  sales: {
    mainCopy: string;
    whatsappMessage: string;
    instagramBio: string;
    videoScript: string;
  };
}
