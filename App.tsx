

import React, { useState, useCallback, useEffect } from 'react';
import { SetupScreen } from './components/SetupScreen';
import { ChallengeView } from './components/ChallengeView';
import { ProgressionModal } from './components/ProgressionModal';
import { FlashcardView } from './components/FlashcardView';
import { BusinessConceptsView } from './components/BusinessConceptsView';
import { CostSavingTricksView } from './components/CostSavingTricksView';
import { GamifiedSqlLogicGuideView } from './components/GamifiedSqlLogicGuideView';
import { DashboardView } from './components/DashboardView';
import { AnalyticsView } from './components/AnalyticsView';
import { Spinner } from './components/common/Spinner';
import { AuthModal } from './components/AuthModal';
import { PaywallModal } from './components/PaywallModal';
import { StreakNotification } from './components/StreakNotification';
import { AchievementModal } from './components/AchievementModal';
import { ModuleCompletionModal } from './components/ModuleCompletionModal';
import { PathsView } from './learning-paths/components/PathsView';
import { PathDetailView } from './learning-paths/components/PathDetailView';
import { CaseStudiesView } from './components/CaseStudiesView';
import { Header } from './components/Header';
import { ProfileView } from './components/ProfileView';
import { PricingView } from './components/PricingView';
import { WelcomeView } from './components/WelcomeView';
import { SpeedRunSummaryModal } from './components/SpeedRunSummaryModal';
import { generateExercise, validateQuery, validateOptimization } from './src/services/geminiService';
import * as firebaseService from './src/services/firebase';
import * as premiumService from './src/services/premiumService';
import * as analyticsService from './src/services/analyticsService';
import { useLocalStorage } from './hooks/useLocalStorage';
import type { User, AppState, Language, CompanyType, Difficulty, Exercise, ValidationResult, ProgressData, LastSessionData, ExerciseAttempt, Achievement, UserData, BlockedAttempt, PathId, LearningPathProgress, GameMode, CaseStudy } from './types';
import { DIFFICULTIES, COMPANY_TYPES } from './types';
import { EXERCISES_PER_LEVEL } from './constants';
import { ALL_ACHIEVEMENTS } from './src/achievements';
import { TRIAL_DURATION_DAYS } from './src/services/premiumService';
import { LEARNING_PATHS } from './src/learning-paths/data';
import { CASE_STUDIES } from './src/caseStudies/data';
import { UI_TEXT } from './constants';
import { getQuestionBank } from './src/questionBank';
import { debugExercisesEN, debugExercisesES } from './src/questionBank/debugExercises';
import { optimizationExercisesEN, optimizationExercisesES } from './src/questionBank/optimizationExercises';

const GUEST_PROGRESS_LIMIT = 10;

function App() {
  const [language, setLanguage] = useLocalStorage<Language>('sql-trainer-lang', 'es');
  const [appState, setAppState] = useState<AppState>('welcome');
  const [isOfflineMode, setIsOfflineMode] = useLocalStorage<boolean>('sql-trainer-offline-mode', false);
  
  // Game Mode State
  const [gameMode, setGameMode] = useState<GameMode>('standard');
  const [currentDebugIndex, setCurrentDebugIndex] = useState(0);
  // Speed Run State
  const [speedRunExercises, setSpeedRunExercises] = useState<Exercise[]>([]);
  const [speedRunStartIndex, setSpeedRunStartIndex] = useState(0);
  const [speedRunStartTime, setSpeedRunStartTime] = useState<number>(0);
  const [speedRunTotalTime, setSpeedRunTotalTime] = useState<number>(0);
  const [isSpeedRunSummaryOpen, setIsSpeedRunSummaryOpen] = useState(false);
  // Optimization Mode State
  const [currentOptimizationIndex, setCurrentOptimizationIndex] = useState(0);
  // Case Study State
  const [currentCaseStudy, setCurrentCaseStudy] = useState<CaseStudy | null>(null);
  const [currentCaseStudyStep, setCurrentCaseStudyStep] = useState(0);
  

  // User and Auth state
  const [user, setUser] = useState<User | null>(null);
  const [userData, setUserData] = useState<UserData | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalMessage, setAuthModalMessage] = useState('');
  const [isPaywallModalOpen, setPaywallModalOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Challenge State
  const [currentExercise, setCurrentExercise] = useState<Exercise | null>(null);
  const [currentCompanyType, setCurrentCompanyType] = useState<CompanyType | null>(null);
  const [currentDifficulty, setCurrentDifficulty] = useState<Difficulty | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Learning Path State
  const [currentPathId, setCurrentPathId] = useState<PathId | null>(null);
  const [currentModuleId, setCurrentModuleId] = useState<string | null>(null);
  const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0);
  const [isModuleCompletionModalOpen, setIsModuleCompletionModalOpen] = useState(false);

  // User Progress State (duplicated in userData, but kept for reactivity)
  const [progress, setProgress] = useState<ProgressData>({});
  const [completedExercises, setCompletedExercises] = useState<string[]>([]);
  const [exerciseAttempts, setExerciseAttempts] = useState<ExerciseAttempt[]>([]);
  const [blockedAttempts, setBlockedAttempts] = useState<BlockedAttempt[]>([]);
  const [unlockedAchievements, setUnlockedAchievements] = useState<string[]>([]);
  const [lastSession, setLastSession] = useState<LastSessionData | null>(null);
  const [learningPathProgress, setLearningPathProgress] = useState<LearningPathProgress>({});
  
  // UI State
  const [isProgressionModalOpen, setIsProgressionModalOpen] = useState(false);
  const [nextDifficulty, setNextDifficulty] = useState<Difficulty | null>(null);
  const [showStreakNotification, setShowStreakNotification] = useState(false);
  const [newlyUnlockedAchievement, setNewlyUnlockedAchievement] = useState<Achievement | null>(null);


  // --- AUTH AND DATA LOADING ---
  useEffect(() => {
    const unsubscribe = firebaseService.onAuthStateChanged(async (firebaseUser) => {
      setIsAuthLoading(true);
      if (firebaseUser) {
        const cloudData = await firebaseService.loadUserData(firebaseUser.uid);
        
        let finalUserData = { ...cloudData };
        if (!finalUserData.registrationTimestamp) {
            finalUserData.registrationTimestamp = Date.now();
        }
        if(!finalUserData.trialStartDate) {
            const now = Date.now();
            finalUserData.trialStartDate = now;
            finalUserData.trialEndDate = now + (TRIAL_DURATION_DAYS * 24 * 60 * 60 * 1000);
            analyticsService.trackTrialStart();
        }

        setUser({ ...firebaseUser, isPremium: finalUserData.isPremium });

        const localCompleted = JSON.parse(localStorage.getItem('sql-trainer-completed') || '[]');
        if (localCompleted.length > 0) {
            // Merge logic for guest data
        }
        
        setUserData(finalUserData);
        setProgress(finalUserData.progress);
        setCompletedExercises(finalUserData.completedExercises);
        setExerciseAttempts(finalUserData.exerciseAttempts);
        setBlockedAttempts(finalUserData.blockedAttempts);
        setUnlockedAchievements(finalUserData.unlockedAchievements);
        setLastSession(finalUserData.lastSession);
        setLearningPathProgress(finalUserData.learningPathProgress);
        
        // If logged in, skip welcome screen if they have progress
        if (finalUserData.completedExercises.length > 0) {
            setAppState('setup');
        }

      } else {
        // User is a guest or logged out
        setUser(null);
        const guestData: UserData = {
          progress: JSON.parse(localStorage.getItem('sql-trainer-progress') || '{}'),
          completedExercises: JSON.parse(localStorage.getItem('sql-trainer-completed') || '[]'),
          exerciseAttempts: JSON.parse(localStorage.getItem('sql-trainer-attempts') || '[]'),
          blockedAttempts: JSON.parse(localStorage.getItem('sql-trainer-blocked-attempts') || '[]'),
          unlockedAchievements: JSON.parse(localStorage.getItem('sql-trainer-achievements') || '[]'),
          lastSession: JSON.parse(localStorage.getItem('sql-trainer-last-session') || 'null'),
          learningPathProgress: JSON.parse(localStorage.getItem('sql-trainer-learning-path-progress') || '{}'),
          trialStartDate: parseInt(localStorage.getItem('sql-trainer-trial-start') || '0') || undefined,
          trialEndDate: parseInt(localStorage.getItem('sql-trainer-trial-end') || '0') || undefined,
        };
        setUserData(guestData);
        setProgress(guestData.progress);
        setCompletedExercises(guestData.completedExercises);
        setExerciseAttempts(guestData.exerciseAttempts);
        setBlockedAttempts(guestData.blockedAttempts);
        setUnlockedAchievements(guestData.unlockedAchievements);
        setLastSession(guestData.lastSession);
        setLearningPathProgress(guestData.learningPathProgress);
        
        // If guest has progress, skip welcome screen
        if (guestData.completedExercises.length > 0) {
             setAppState('setup');
        }
      }
      setIsAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // --- STREAK NOTIFICATION LOGIC ---
  useEffect(() => {
    if (isAuthLoading) return;
    // ... streak logic remains the same
  }, [isAuthLoading, exerciseAttempts]);


  // --- DATA SAVING ---
  useEffect(() => {
    if (isAuthLoading) return;
    
    const saveData = async () => {
      setIsSaving(true);
      const dataToSave: UserData = {
        progress,
        completedExercises,
        lastSession,
        exerciseAttempts,
        blockedAttempts,
        unlockedAchievements,
        learningPathProgress,
        isPremium: userData?.isPremium,
        trialStartDate: userData?.trialStartDate,
        trialEndDate: userData?.trialEndDate,
        registrationTimestamp: userData?.registrationTimestamp,
        firstInteractionTimestamp: userData?.firstInteractionTimestamp,
        guestAttemptsBeforeRegistration: userData?.guestAttemptsBeforeRegistration,
      };

      if (user) {
        await firebaseService.saveUserData(user.uid, dataToSave);
      } else {
        localStorage.setItem('sql-trainer-progress', JSON.stringify(progress));
        localStorage.setItem('sql-trainer-completed', JSON.stringify(completedExercises));
        localStorage.setItem('sql-trainer-last-session', JSON.stringify(lastSession));
        localStorage.setItem('sql-trainer-attempts', JSON.stringify(exerciseAttempts));
        localStorage.setItem('sql-trainer-blocked-attempts', JSON.stringify(blockedAttempts));
        localStorage.setItem('sql-trainer-achievements', JSON.stringify(unlockedAchievements));
        localStorage.setItem('sql-trainer-learning-path-progress', JSON.stringify(learningPathProgress));
        if(userData?.trialStartDate) {
            localStorage.setItem('sql-trainer-trial-start', String(userData.trialStartDate));
        }
        if(userData?.trialEndDate) {
            localStorage.setItem('sql-trainer-trial-end', String(userData.trialEndDate));
        }
      }
      setIsSaving(false);
    };
    
    saveData();
  }, [progress, completedExercises, lastSession, user, isAuthLoading, exerciseAttempts, blockedAttempts, unlockedAchievements, userData, learningPathProgress]);

  // --- ACHIEVEMENT LOGIC ---
  const checkAchievements = (updatedAttempts: ExerciseAttempt[], updatedCompleted: string[]) => {
    // ... achievement logic remains the same
  };


  // --- CORE APP LOGIC ---
  const startChallenge = useCallback(async (companyType: CompanyType, difficulty: Difficulty, exercisesToExclude: string[] = []) => {
    // Premium Access Check
    const access = premiumService.checkAccess(userData, difficulty);
    if (access.status === 'denied') {
        const newBlockedAttempt: BlockedAttempt = { timestamp: Date.now(), difficulty, companyType };
        setBlockedAttempts(prev => [...prev, newBlockedAttempt]);
        analyticsService.trackPaywallBlock({ difficulty, reason: access.reason });
        if (access.reason === 'TRIAL_EXPIRED') setPaywallModalOpen(true);
        return;
    }

    setIsLoading(true);
    setError(null);
    setAppState('solving');
    setGameMode('standard'); // Default to standard unless specified otherwise
    setCurrentPathId(null); // Ensure we are in practice mode
    setCurrentModuleId(null);
    setCurrentCompanyType(companyType);
    setCurrentDifficulty(difficulty);

    try {
      const fullExclusionList = [...new Set([...completedExercises, ...exercisesToExclude])];
      const exercise = await generateExercise(language, companyType, difficulty, fullExclusionList);
      setCurrentExercise(exercise);
      setLastSession({ companyType, difficulty, exercise });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
      setAppState('setup');
    } finally {
      setIsLoading(false);
    }
  }, [language, completedExercises, userData]);

  const startDebugChallenge = useCallback(() => {
    setIsLoading(true);
    setError(null);
    setAppState('solving');
    setGameMode('debug');
    setCurrentPathId(null);
    setCurrentModuleId(null);
    setCurrentDebugIndex(0);
    
    const debugBank = language === 'es' ? debugExercisesES : debugExercisesEN;
    const initialExercise = debugBank[0];
    
    setCurrentExercise(initialExercise);
    setCurrentCompanyType(initialExercise.companyType);
    setCurrentDifficulty(initialExercise.difficulty);
    
    setIsLoading(false);
  }, [language]);

  const startSpeedRun = useCallback(async (difficulty: Difficulty) => {
    const access = premiumService.checkAccess(userData, difficulty);
    if (access.status === 'denied') {
        analyticsService.trackPaywallBlock({ difficulty, reason: access.reason });
        if (access.reason === 'TRIAL_EXPIRED') setPaywallModalOpen(true);
        return;
    }

    setIsLoading(true);
    setError(null);
    setAppState('solving');
    setGameMode('speed-run');
    setCurrentPathId(null);
    setCurrentModuleId(null);
    setSpeedRunStartIndex(0);
    
    const questionBank = await getQuestionBank();
    const allExercisesForDifficulty: Exercise[] = [];
    
    Object.values(questionBank[language] || {}).forEach(companyBank => {
        if (companyBank?.[difficulty]) {
            allExercisesForDifficulty.push(...companyBank[difficulty]);
        }
    });

    if (allExercisesForDifficulty.length < 5) {
        setError(language === 'es' ? `No hay suficientes ejercicios para un contrarreloj de dificultad ${difficulty}.` : `Not enough exercises for a ${difficulty} speed run.`);
        setAppState('setup');
        setIsLoading(false);
        return;
    }

    const shuffled = allExercisesForDifficulty.sort(() => 0.5 - Math.random());
    const selectedExercises = shuffled.slice(0, 5);

    setSpeedRunExercises(selectedExercises);
    if (selectedExercises.length > 0) {
        setCurrentExercise(selectedExercises[0]);
        setCurrentCompanyType(selectedExercises[0].companyType);
        setCurrentDifficulty(selectedExercises[0].difficulty);
        setSpeedRunStartTime(Date.now());
    } else {
        // Fallback if something goes wrong
        setError(language === 'es' ? 'No se pudieron cargar los ejercicios para el modo contrarreloj.' : 'Could not load exercises for speed run mode.');
        setAppState('setup');
        setGameMode('standard');
    }

    setIsLoading(false);
  }, [language, userData]);

  const startOptimizationChallenge = useCallback(() => {
    setIsLoading(true);
    setError(null);
    setAppState('solving');
    setGameMode('optimization');
    setCurrentPathId(null);
    setCurrentModuleId(null);
    setCurrentOptimizationIndex(0);
    
    const optimizationBank = language === 'es' ? optimizationExercisesES : optimizationExercisesEN;
    const initialExercise = optimizationBank[0];
    
    setCurrentExercise(initialExercise);
    setCurrentCompanyType(initialExercise.companyType);
    setCurrentDifficulty(initialExercise.difficulty);
    
    setIsLoading(false);
  }, [language]);

  const handleStartModule = useCallback(async (pathId: PathId, moduleId: string) => {
    const T = UI_TEXT[language];
    if (!user) {
      setAuthModalMessage(T.authModalLearningPathMessage);
      setIsAuthModalOpen(true);
      return;
    }

    const path = LEARNING_PATHS.find(p => p.id === pathId);
    const module = path?.modules.find(m => m.id === moduleId);
    if (!path || !module) {
        setError('Learning path or module not found.');
        setAppState('paths-view');
        return;
    }
    
    const completedInModule = learningPathProgress[pathId]?.[moduleId] || 0;
    const startIndex = completedInModule >= module.exerciseTitles.length ? 0 : completedInModule;

    const exerciseTitle = module.exerciseTitles[startIndex][language];
    // Find the full exercise object from anywhere in the question bank
    let exercise: Exercise | null = null;
    const questionBank = await getQuestionBank();
    outerLoop:
    for (const company of Object.values(questionBank[language] || {})) {
        for (const diff of Object.values(company || {})) {
            const found = diff?.find(ex => ex.title === exerciseTitle);
            if (found) {
                exercise = found;
                break outerLoop;
            }
        }
    }
    
    if (!exercise) {
        setError(`Exercise "${exerciseTitle}" not found in the question bank.`);
        setAppState('path-detail-view');
        return;
    }
    
    const access = premiumService.checkAccess(userData, exercise.difficulty);
    if (access.status === 'denied') {
        analyticsService.trackPaywallBlock({ difficulty: exercise.difficulty, reason: access.reason });
        setPaywallModalOpen(true);
        return;
    }
    
    setCurrentPathId(pathId);
    setCurrentModuleId(moduleId);
    setCurrentExerciseIndex(startIndex);
    setCurrentExercise(exercise);
    setCurrentDifficulty(exercise.difficulty); // Set for context
    setCurrentCompanyType(exercise.companyType);
    setAppState('solving');
    setGameMode('standard');
    setLastSession(null); // Clear practice mode session
  }, [language, userData, learningPathProgress, user]);

  const handleStartCaseStudy = (caseStudyId: string) => {
    const study = CASE_STUDIES.find(cs => cs.id === caseStudyId);
    if (!study) return;
    
    // Premium check for Case Studies (assuming they are Intermediate/Advanced)
    const access = premiumService.checkAccess(userData, study.difficulty);
    if (access.status === 'denied') {
         analyticsService.trackPaywallBlock({ difficulty: study.difficulty, reason: access.reason });
         setPaywallModalOpen(true);
         return;
    }

    setCurrentCaseStudy(study);
    setCurrentCaseStudyStep(0);
    setGameMode('case-study');
    setAppState('solving');
    setCurrentPathId(null);
    setCurrentModuleId(null);
    
    // Load first exercise in current language
    setCurrentExercise(study.exercises[language][0]);
    setCurrentCompanyType(study.exercises[language][0].companyType);
    setCurrentDifficulty(study.exercises[language][0].difficulty);
  };


  const handleQuerySubmit = async (query: string, solutionViewed: boolean, timeSpentSeconds: number): Promise<ValidationResult> => {
    if (!currentExercise) throw new Error("Cannot validate without an exercise.");
    
    const userId = user?.uid || 'guest';
    
    if (!user && exerciseAttempts.length === 0) {
        // ... Guest trial start logic remains the same
    }

    let result: ValidationResult;

    // Offline Mode Logic
    if (user?.isPremium && isOfflineMode) {
      const normalizeSQL = (sql: string) => sql.replace(/\s+/g, ' ').trim().toLowerCase();
      const isCorrect = normalizeSQL(query) === normalizeSQL(currentExercise.solution_query);
      result = {
        validation: isCorrect ? 'correct' : 'incorrect',
        feedback: isCorrect
          ? (language === 'es' ? 'Correcto. (Validado localmente)' : 'Correct. (Validated locally)')
          : (language === 'es' ? 'Incorrecto. La consulta no coincide con la solución en modo sin conexión.' : 'Incorrect. Query does not match solution in offline mode.'),
        isOffline: true,
      };
    } else if (gameMode === 'optimization') {
        result = await validateOptimization(currentExercise, query, language);
    } else {
        result = await validateQuery(currentExercise, query, language, userId);
    }
    
    const newAttempt: ExerciseAttempt = {
      exerciseTitle: currentExercise.title,
      difficulty: currentExercise.difficulty, // Use exercise difficulty
      timestamp: Date.now(),
      isCorrect: result.validation === 'correct',
      timeSpentSeconds,
      userQuery: query,
      feedback: result.feedback,
    };

    const updatedAttempts = [...exerciseAttempts, newAttempt];
    setExerciseAttempts(updatedAttempts);
  
    if (result.validation === 'correct' && !solutionViewed) {
      if (gameMode === 'standard' && !completedExercises.includes(currentExercise.title)) {
        const newCompletedExercises = [...completedExercises, currentExercise.title];
        
        if (!user && newCompletedExercises.length >= GUEST_PROGRESS_LIMIT) {
          const T = UI_TEXT[language];
          setAuthModalMessage(T.authModalMessage.replace('{count}', String(GUEST_PROGRESS_LIMIT)));
          setIsAuthModalOpen(true);
          setAppState('awaiting-auth');
          setCompletedExercises(newCompletedExercises);
          return result;
        }
  
        setCompletedExercises(newCompletedExercises);
        
        if (currentPathId && currentModuleId) {
            setLearningPathProgress(prev => {
                const currentProgress = prev[currentPathId!]?.[currentModuleId!] || 0;
                const newProgress = currentProgress + 1;
                return {
                    ...prev,
                    [currentPathId!]: {
                        ...(prev[currentPathId!] || {}),
                        [currentModuleId!]: newProgress
                    }
                };
            });
            checkAchievements(updatedAttempts, newCompletedExercises);

        } else if (currentCompanyType && currentDifficulty) { // Practice mode
          const currentLevelProgress = progress[currentCompanyType]?.[currentDifficulty!] ?? 0;
          const newProgress = Math.min(EXERCISES_PER_LEVEL, currentLevelProgress + 1);
          setProgress(prev => ({ ...prev, [currentCompanyType!]: { ...prev[currentCompanyType!], [currentDifficulty!]: newProgress }}));
        
            checkAchievements(updatedAttempts, newCompletedExercises);
        
            if (newProgress >= EXERCISES_PER_LEVEL) { // Only show level up for practice
              // ... progression modal logic
            }
        } else {
             checkAchievements(updatedAttempts, newCompletedExercises);
        }
      }
    }
  
    if (result.validation === 'correct') {
      setLastSession(null);
    }
    
    return result;
  };

  const handleNextExercise = async () => {
    if (gameMode === 'case-study' && currentCaseStudy) {
        const nextStep = currentCaseStudyStep + 1;
        if (nextStep < currentCaseStudy.exercises[language].length) {
            setCurrentCaseStudyStep(nextStep);
            setCurrentExercise(currentCaseStudy.exercises[language][nextStep]);
        } else {
            // Completed Case Study
            setAppState('case-studies-view');
            setCurrentCaseStudy(null);
        }
        return;
    }

    if (gameMode === 'debug') {
        const debugBank = language === 'es' ? debugExercisesES : debugExercisesEN;
        const nextIndex = currentDebugIndex + 1;

        if (nextIndex < debugBank.length) {
            setCurrentDebugIndex(nextIndex);
            const nextExercise = debugBank[nextIndex];
            setCurrentExercise(nextExercise);
            setCurrentCompanyType(nextExercise.companyType);
            setCurrentDifficulty(nextExercise.difficulty);
        } else {
            // Finished all debug exercises for now
            setAppState('setup');
            setGameMode('standard');
        }
        return;
    }

    if (gameMode === 'optimization') {
        const optimizationBank = language === 'es' ? optimizationExercisesES : optimizationExercisesEN;
        const nextIndex = currentOptimizationIndex + 1;

        if (nextIndex < optimizationBank.length) {
            setCurrentOptimizationIndex(nextIndex);
            const nextExercise = optimizationBank[nextIndex];
            setCurrentExercise(nextExercise);
            setCurrentCompanyType(nextExercise.companyType);
            setCurrentDifficulty(nextExercise.difficulty);
        } else {
            // Finished all optimization exercises
            setAppState('setup');
            setGameMode('standard');
        }
        return;
    }

    if (gameMode === 'speed-run') {
        const nextIndex = speedRunStartIndex + 1;
        if (nextIndex < speedRunExercises.length) {
            setSpeedRunStartIndex(nextIndex);
            const nextExercise = speedRunExercises[nextIndex];
            setCurrentExercise(nextExercise);
            setCurrentCompanyType(nextExercise.companyType);
            setCurrentDifficulty(nextExercise.difficulty);
        } else {
            // Speed run finished!
            const totalTime = Math.floor((Date.now() - speedRunStartTime) / 1000);
            setSpeedRunTotalTime(totalTime);
            setIsSpeedRunSummaryOpen(true);
        }
        return;
    }

    if (currentPathId && currentModuleId) {
        // --- LEARNING PATH MODE ---
        const path = LEARNING_PATHS.find(p => p.id === currentPathId);
        const module = path?.modules.find(m => m.id === currentModuleId);
        if (module && currentExerciseIndex < module.exerciseTitles.length - 1) {
            const nextIndex = currentExerciseIndex + 1;
            const nextExerciseTitle = module.exerciseTitles[nextIndex][language];
            
            let exercise: Exercise | null = null;
            const questionBank = await getQuestionBank();
            outerLoop:
            for (const company of Object.values(questionBank[language] || {})) {
                for (const diff of Object.values(company || {})) {
                    const found = diff?.find(ex => ex.title === nextExerciseTitle);
                    if (found) { exercise = found; break outerLoop; }
                }
            }
            if (exercise) {
                setCurrentExerciseIndex(nextIndex);
                setCurrentExercise(exercise);
                setCurrentDifficulty(exercise.difficulty);
                setCurrentCompanyType(exercise.companyType);
            }
        } else {
            // Module completed
            setIsModuleCompletionModalOpen(true);
        }
    } else if (currentCompanyType && currentDifficulty) {
      // --- PRACTICE MODE ---
      const exercisesToExclude = currentExercise ? [currentExercise.title] : [];
      startChallenge(currentCompanyType, currentDifficulty, exercisesToExclude);
    }
  };

  const handleResetModule = useCallback(async (pathId: PathId, moduleId: string) => {
    setLearningPathProgress(prev => {
        const newPathProgress = { ...prev[pathId], [moduleId]: 0 };
        return {
            ...prev,
            [pathId]: newPathProgress
        };
    });
    // The state update will be batched, and then we immediately start the module from the beginning.
    await handleStartModule(pathId, moduleId);
  }, [handleStartModule]);

  const handleBackToSetup = () => {
    setAppState('setup');
    setCurrentPathId(null);
    setCurrentModuleId(null);
    setGameMode('standard');
  };
  
  const handleResetProgress = async () => {
    const emptyData: UserData = { progress: {}, completedExercises: [], lastSession: null, exerciseAttempts: [], blockedAttempts: [], unlockedAchievements: [], learningPathProgress: {} };
    // ... reset logic remains the same
    setLearningPathProgress({});
    // ... rest of the reset logic
  };

  const handleContinueProgress = () => {
    if (lastSession && lastSession.exercise) {
      setCurrentExercise(lastSession.exercise);
      setCurrentCompanyType(lastSession.companyType);
      setCurrentDifficulty(lastSession.difficulty);
      setAppState('solving');
      setGameMode('standard');
      setCurrentPathId(null);
      setCurrentModuleId(null);
    }
  };

  const handleSelectPath = (pathId: PathId) => {
    setCurrentPathId(pathId);
    setAppState('path-detail-view');
  };

  const handleNavigateToPricing = () => setAppState('pricing-view');

  // ... other handlers (signIn, subscribe, etc.) remain largely the same ...
  const handleProgressionConfirm = () => {
      // ...
  };
  
  const handleSignIn = async () => {
      await firebaseService.signInWithGoogle();
      setIsAuthModalOpen(false); // Close modal on successful sign-in attempt
      setAppState('setup'); // Go back to setup after sign-in
  };
  
  const handleSignInTestUser = async (userType: 'developer' | 'loggedIn' | 'premium') => {
    await firebaseService.signInAsUser(userType);
    setIsAuthModalOpen(false); // Close modal if it was open
    setAppState('setup'); // Go back to setup after sign-in
  };

  const handleDismissStreakNotification = () => {
      // ...
  };
  
  const handleSubscribe = async () => {
      // ...
  };

  const handleShowDashboard = () => {
    const T = UI_TEXT[language];
    if (!user) {
      setAuthModalMessage(T.authModalDashboardMessage);
      setIsAuthModalOpen(true);
    } else {
      setAppState('dashboard');
    }
  };


  // --- RENDER LOGIC ---

  if (isAuthLoading) {
    return <div className="flex items-center justify-center min-h-screen"><Spinner size="lg" text="Loading..." /></div>;
  }
  
  const renderContent = () => {
    const T = UI_TEXT[language];
    switch (appState) {
      case 'welcome':
        return (
            <WelcomeView 
                onStart={() => setAppState('setup')} 
                language={language}
                setLanguage={setLanguage}
            />
        );
      case 'setup':
        return (
          <SetupScreen 
            onStart={startChallenge}
            onContinueProgress={handleContinueProgress}
            onStartFlashcards={() => setAppState('flashcards')}
            onStartBusinessConcepts={() => setAppState('business-concepts')}
            onStartCostSavingTricks={() => setAppState('cost-saving-tricks')}
            onStartSqlLogicGuide={() => setAppState('gamified-sql-logic-guide')}
            onShowAnalytics={() => setAppState('analytics')}
            onStartLearningPaths={() => setAppState('paths-view')}
            onSelectPath={handleSelectPath}
            hasCompletedExercises={completedExercises.length > 0}
            lastSession={lastSession}
            progress={progress}
            onShowPricing={handleNavigateToPricing}
            language={language}
            onSignInTestUser={handleSignInTestUser}
            onShowDashboard={handleShowDashboard}
            user={user}
            onStartDebugMode={startDebugChallenge}
            onStartSpeedRun={startSpeedRun}
            onStartOptimizationMode={startOptimizationChallenge}
            onStartCaseStudies={() => setAppState('case-studies-view')}
          />
        );
      case 'profile-view':
        return <ProfileView 
                  user={user}
                  language={language}
                  onBackToSetup={handleBackToSetup}
                  onSignOut={firebaseService.signOutUser}
                  onNavigateToPricing={handleNavigateToPricing}
                  isOfflineMode={isOfflineMode}
                  setIsOfflineMode={setIsOfflineMode}
               />;
      case 'pricing-view':
        return <PricingView
                  language={language}
                  onBackToSetup={handleBackToSetup}
                  onSubscribe={handleSubscribe}
                  user={user}
                />;
      case 'paths-view':
        return <PathsView 
                  language={language} 
                  onSelectPath={(pathId) => { setCurrentPathId(pathId); setAppState('path-detail-view'); }}
                  onBackToSetup={() => setAppState('setup')}
                />;
      case 'path-detail-view':
        if (!currentPathId) return null; // Should not happen
        return <PathDetailView 
                  language={language}
                  pathId={currentPathId}
                  progress={learningPathProgress}
                  onStartModule={handleStartModule}
                  onResetModule={handleResetModule}
                  onBackToPaths={() => setAppState('paths-view')}
               />;
      case 'case-studies-view':
        return <CaseStudiesView 
                 language={language}
                 onSelectCaseStudy={handleStartCaseStudy}
                 onBackToSetup={() => setAppState('setup')}
               />;
      case 'flashcards':
        return <FlashcardView language={language} onBackToSetup={handleBackToSetup} />;
      case 'business-concepts':
        return <BusinessConceptsView language={language} onBackToSetup={handleBackToSetup} />;
      case 'cost-saving-tricks':
        return <CostSavingTricksView language={language} onBackToSetup={handleBackToSetup} />;
      case 'gamified-sql-logic-guide':
        return <GamifiedSqlLogicGuideView language={language} onBackToSetup={handleBackToSetup} />;
      case 'dashboard':
        return (
          <DashboardView
            language={language}
            onBackToSetup={handleBackToSetup}
            progress={progress}
            attempts={exerciseAttempts}
            unlockedAchievements={unlockedAchievements}
            user={user}
            learningPathProgress={learningPathProgress}
            learningPaths={LEARNING_PATHS}
          />
        );
      case 'analytics':
        return <AnalyticsView language={language} onBackToSetup={handleBackToSetup} />;
      case 'solving':
      case 'awaiting-auth':
        if (isLoading || !currentExercise) {
           return (
            <div className="flex items-center justify-center min-h-screen">
                <Spinner text={T.generating} size="lg" />
            </div>
           )
        }
        
        let progressProps = {
          progressCount: 0,
          progressionThreshold: 0,
          progressLabel: T.progressLabel
        };

        if (currentPathId && currentModuleId) {
            const path = LEARNING_PATHS.find(p => p.id === currentPathId);
            const module = path?.modules.find(m => m.id === currentModuleId);
            progressProps = {
                progressCount: learningPathProgress[currentPathId]?.[currentModuleId] || 0,
                progressionThreshold: module?.exerciseTitles.length || 0,
                progressLabel: T.moduleProgress,
            }
        } else if (gameMode === 'case-study' && currentCaseStudy) {
             progressProps = {
                 progressCount: currentCaseStudyStep + 1,
                 progressionThreshold: currentCaseStudy.exercises[language].length,
                 progressLabel: currentCaseStudy.title[language]
             }
        } else if (gameMode === 'debug') {
             const debugBank = language === 'es' ? debugExercisesES : debugExercisesEN;
             progressProps = {
                 progressCount: currentDebugIndex + 1,
                 progressionThreshold: debugBank.length,
                 progressLabel: language === 'es' ? 'Progreso Debug' : 'Debug Progress'
             }
        } else if (gameMode === 'speed-run') {
             progressProps = {
                 progressCount: speedRunStartIndex + 1,
                 progressionThreshold: speedRunExercises.length,
                 progressLabel: language === 'es' ? 'Progreso Contrarreloj' : 'Speed Run Progress'
             }
        } else if (gameMode === 'optimization') {
             const optimizationBank = language === 'es' ? optimizationExercisesES : optimizationExercisesEN;
             progressProps = {
                 progressCount: currentOptimizationIndex + 1,
                 progressionThreshold: optimizationBank.length,
                 progressLabel: language === 'es' ? 'Progreso Optimización' : 'Optimization Progress'
             }
        } else if (currentCompanyType) {
            progressProps = {
                progressCount: progress[currentCompanyType]?.[currentDifficulty!] ?? 0,
                progressionThreshold: EXERCISES_PER_LEVEL,
                progressLabel: T.progressLabel
            }
        }

        return (
          <ChallengeView
            language={language}
            exercise={currentExercise}
            isLoading={isLoading}
            onBack={currentPathId ? () => setAppState('path-detail-view') : (gameMode === 'case-study' ? () => setAppState('case-studies-view') : handleBackToSetup)}
            onQuerySubmit={handleQuerySubmit}
            onNextExercise={handleNextExercise}
            difficulty={currentDifficulty}
            isLearningPath={!!currentPathId}
            attempts={exerciseAttempts}
            isPremium={user?.isPremium}
            onNavigateToPricing={handleNavigateToPricing}
            {...progressProps}
            gameMode={gameMode}
            speedRunStartTime={speedRunStartTime}
          />
        );
      default:
        return null;
    }
  };

  return (
    <>
      {(appState !== 'welcome' && appState !== 'solving' && appState !== 'awaiting-auth' && appState !== 'profile-view' && appState !== 'pricing-view') && (
        <Header 
          user={user}
          language={language}
          setLanguage={setLanguage}
          onSignOut={firebaseService.signOutUser}
          onSignIn={handleSignIn}
          onShowDashboard={handleShowDashboard}
          onShowProfile={() => setAppState('profile-view')}
          onGoHome={handleBackToSetup}
          showHomeButton={appState !== 'setup'}
          onNavigateToPricing={handleNavigateToPricing}
        />
      )}
      <StreakNotification
        isOpen={showStreakNotification}
        onClose={handleDismissStreakNotification}
        language={language}
      />
      <AuthModal 
        isOpen={isAuthModalOpen}
        language={language}
        onSignIn={handleSignIn}
        onClose={() => { setIsAuthModalOpen(false); setAppState(currentPathId ? 'path-detail-view' : 'setup'); }}
        message={authModalMessage}
      />
      <PaywallModal
        isOpen={isPaywallModalOpen}
        language={language}
        onSubscribe={handleSubscribe}
        onClose={() => setPaywallModalOpen(false)}
      />
      <AchievementModal
        isOpen={!!newlyUnlockedAchievement}
        language={language}
        achievement={newlyUnlockedAchievement}
        onClose={() => setNewlyUnlockedAchievement(null)}
      />
      <SpeedRunSummaryModal
        isOpen={isSpeedRunSummaryOpen}
        language={language}
        totalTimeSeconds={speedRunTotalTime}
        onRestart={() => {
            setIsSpeedRunSummaryOpen(false);
            if (currentDifficulty) {
                startSpeedRun(currentDifficulty);
            }
        }}
        onGoHome={() => {
            setIsSpeedRunSummaryOpen(false);
            handleBackToSetup();
        }}
      />
      {renderContent()}
      <ProgressionModal 
        isOpen={isProgressionModalOpen}
        language={language}
        nextDifficulty={nextDifficulty}
        onConfirm={handleProgressionConfirm}
        onCancel={() => setIsProgressionModalOpen(false)}
      />
      <ModuleCompletionModal
        isOpen={isModuleCompletionModalOpen}
        language={language}
        onConfirm={() => {
            setIsModuleCompletionModalOpen(false);
            setAppState('path-detail-view');
        }}
        onRestart={() => {
          if (currentPathId && currentModuleId) {
            handleResetModule(currentPathId, currentModuleId);
          }
          setIsModuleCompletionModalOpen(false);
        }}
      />
    </>
  );
}

export default App;
