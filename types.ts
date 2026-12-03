
import React from 'react';

export type Language = 'en' | 'es';

export const COMPANY_TYPES = ['Ecommerce', 'Services', 'Logistics', 'Finance', 'Education', 'Technology', 'Government', 'Entertainment', 'Construction'] as const;
export type CompanyType = typeof COMPANY_TYPES[number];

export const DIFFICULTIES = ['Beginner', 'Intermediate', 'Advanced'] as const;
export type Difficulty = typeof DIFFICULTIES[number];

export type AppState = 'welcome' | 'setup' | 'solving' | 'flashcards' | 'business-concepts' | 'awaiting-auth' | 'dashboard' | 'analytics' | 'paths-view' | 'path-detail-view' | 'profile-view' | 'pricing-view' | 'cost-saving-tricks' | 'gamified-sql-logic-guide' | 'case-studies-view';

export type GameMode = 'standard' | 'debug' | 'speed-run' | 'optimization' | 'case-study';

export type User = {
  uid: string;
  displayName: string | null;
  isPremium?: boolean; // Added for premium access
};

export interface TableData {
  [tableName: string]: Record<string, string | number | null>[];
}

export interface Exercise {
  title: string;
  description: string;
  utility: string;
  tables: TableData;
  hints: string[];
  solution_query: string;
  explanation: string;
  // Added for future-proofing and easier API filtering
  language: Language;
  companyType: CompanyType;
  difficulty: Difficulty;
  // New field for Debug Mode
  broken_query?: string;
  // New field for Optimization Mode
  inefficient_query?: string;
}

export interface CaseStudy {
  id: string;
  title: Record<Language, string>;
  description: Record<Language, string>;
  difficulty: Difficulty;
  icon: React.FC<{ className?: string }>;
  exercises: Record<Language, Exercise[]>;
}

export interface ValidationResult {
  validation: 'correct' | 'incorrect';
  feedback: string;
  rateLimited?: boolean; // Add this flag for gracefully degraded responses
  userQueryExplanation?: string; // Add this for personalized explanations
  isOptimized?: boolean; // Specific for optimization mode
  isOffline?: boolean; // Indicates if validation was done locally
}

export type ProgressData = {
  [key in CompanyType]?: {
    [key in Difficulty]?: number;
  };
};

export type LastSessionData = {
  companyType: CompanyType;
  difficulty: Difficulty;
  exercise: Exercise;
};

export interface ExerciseAttempt {
  exerciseTitle: string;
  difficulty: Difficulty;
  timestamp: number; // Unix timestamp
  isCorrect: boolean;
  timeSpentSeconds: number;
  userQuery: string;
  feedback: string;
}

export interface BlockedAttempt {
  timestamp: number;
  difficulty: Difficulty;
  companyType: CompanyType;
}

export type LearningPathProgress = {
    [pathId in PathId]?: {
        [moduleId: string]: number; // Store number of completed exercises
    };
};

export type UserData = {
  progress: ProgressData;
  completedExercises: string[];
  lastSession: LastSessionData | null;
  exerciseAttempts: ExerciseAttempt[];
  unlockedAchievements: string[];
  learningPathProgress: LearningPathProgress;
  blockedAttempts: BlockedAttempt[];
  // Premium access fields
  isPremium?: boolean;
  trialStartDate?: number;
  trialEndDate?: number;
  // Analytics fields
  registrationTimestamp?: number;
  firstInteractionTimestamp?: number;
  guestAttemptsBeforeRegistration?: number;
}

export interface Flashcard {
  question: string;
  answer: string;
}

export type FlashcardBank = Record<Language, Partial<Record<Difficulty, Flashcard[]>>>;

export interface Concept {
    question: string;
    answer: string;
}

export type BusinessConceptsBank = Record<Language, Partial<Record<Difficulty, Concept[]>>>;

export type CostSavingTricksBank = Record<Language, Partial<Record<Difficulty, Concept[]>>>;


export type QuestionBank = Record<Language, Partial<Record<CompanyType | 'SpeedRun', Partial<Record<Difficulty, Exercise[]>>>>>;

export interface Achievement {
  id: string;
  name: { [key in Language]: string };
  description: { [key in Language]: string };
  icon: React.FC<{ className?: string }>;
  condition: (data: { attempts: ExerciseAttempt[], completedExercises: string[] }) => boolean;
}

// --- Learning Path Types ---
export type PathId = 'data-analyst' | 'business-analyst' | 'backend-engineer' | 'data-scientist';

export type LearningModule = {
  id: string;
  title: Record<Language, string>;
  description: Record<Language, string>;
  exerciseTitles: Record<Language, string>[];
};

export type LearningPath = {
  id: PathId;
  title: { [key in Language]: string };
  description: { [key in Language]: string };
  icon: React.FC<{ className?: string }>;
  modules: LearningModule[];
};
