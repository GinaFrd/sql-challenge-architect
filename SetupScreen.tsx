import React, { useState, useEffect } from 'react';
import { Button } from './common/Button';
import { Card } from './common/Card';
import { GoogleIcon } from './icons/GoogleIcon';
import { ChartIcon } from './icons/ChartIcon';
import { PathIcon } from './icons/PathIcon';
import { CodeIcon } from './icons/CodeIcon';
import { FlashcardIcon } from './icons/FlashcardIcon';
import { BriefcaseIcon } from './icons/BriefcaseIcon';
import { TrendingDownIcon } from './icons/TrendingDownIcon';
import { BrainIcon } from './icons/BrainIcon';
import { HeartIcon } from './icons/HeartIcon';
import { LockIcon } from './icons/LockIcon';
import type { Language, CompanyType, Difficulty, LastSessionData, ProgressData, User, PathId } from '../types';
import { COMPANY_TYPES, DIFFICULTIES } from '../types';
import { UI_TEXT, EXERCISES_PER_LEVEL } from '../constants';
import { LEARNING_PATHS } from '../src/learning-paths/data';
import { UserIcon } from './icons/UserIcon';

interface SetupScreenProps {
  onStart: (companyType: CompanyType, difficulty: Difficulty) => void;
  onContinueProgress: () => void;
  onStartFlashcards: () => void;
  onStartBusinessConcepts: () => void;
  onStartCostSavingTricks: () => void;
  onStartSqlLogicGuide: () => void;
  onShowAnalytics: () => void;
  onShowPricing: () => void;
  onStartLearningPaths: () => void;
  onSelectPath: (pathId: PathId) => void;
  onShowDashboard: () => void;
  hasCompletedExercises: boolean;
  lastSession: LastSessionData | null;
  progress: ProgressData;
  language: Language;
  onSignInTestUser: (userType: 'developer' | 'loggedIn' | 'premium') => void;
  user: User | null;
}

export const SetupScreen: React.FC<SetupScreenProps> = ({ 
  onStart, onContinueProgress, 
  onStartFlashcards, onStartBusinessConcepts, onStartCostSavingTricks, onStartSqlLogicGuide, onShowAnalytics, onShowPricing, onStartLearningPaths, onSelectPath, onShowDashboard,
  hasCompletedExercises, lastSession, progress, language,
  onSignInTestUser, user
}) => {
  const [selectedCompany, setSelectedCompany] = useState<CompanyType>(lastSession?.companyType ?? COMPANY_TYPES[0]);
  const [selectedDifficulty, setSelectedDifficulty] = useState<Difficulty>(lastSession?.difficulty ?? DIFFICULTIES[0]);

  const T = UI_TEXT[language];

  useEffect(() => {
    const beginnerProgress = progress[selectedCompany]?.Beginner ?? 0;
    const intermediateProgress = progress[selectedCompany]?.Intermediate ?? 0;

    if (selectedDifficulty === 'Advanced' && intermediateProgress < EXERCISES_PER_LEVEL) {
        setSelectedDifficulty('Intermediate');
    }
    if (selectedDifficulty === 'Intermediate' && beginnerProgress < EXERCISES_PER_LEVEL) {
        setSelectedDifficulty('Beginner');
    }
  }, [selectedCompany, progress, selectedDifficulty]);

  const beginnerProgress = progress[selectedCompany]?.Beginner ?? 0;
  const intermediateProgress = progress[selectedCompany]?.Intermediate ?? 0;

  const isIntermediateLocked = beginnerProgress < EXERCISES_PER_LEVEL;
  const isAdvancedLocked = intermediateProgress < EXERCISES_PER_LEVEL;

  const getUnlockMessage = (level: 'Intermediate' | 'Advanced') => {
    const requiredLevel = level === 'Intermediate' ? 'Beginner' : 'Intermediate';
    const companyName = T.companyTypes[selectedCompany];
    if (language === 'es') {
      return `Completa ${EXERCISES_PER_LEVEL} ejercicios de nivel ${T.difficulties[requiredLevel]} en ${companyName} para desbloquear.`;
    }
    return `Complete ${EXERCISES_PER_LEVEL} ${T.difficulties[requiredLevel]} exercises in ${companyName} to unlock.`;
  };

  return (
    <div className="flex flex-col items-center min-h-screen">
      <main className="w-full max-w-6xl p-4 sm:p-8 pb-12 flex-grow">
        <div className="text-center mb-8 pt-8">
            <p className="text-lg text-text-secondary">{T.subtitle}</p>
        </div>

        <div className="grid grid-cols-1 gap-8 max-w-4xl mx-auto">
            {/* Learning Paths Card */}
            <Card className="flex flex-col text-center p-8">
                <div>
                    <PathIcon className="w-16 h-16 text-accent mx-auto mb-4" />
                    <h2 className="text-2xl font-semibold mb-2">{T.learningPaths}</h2>
                    <p className="text-text-secondary mb-8">{T.learningPathsSubtitle}</p>
                </div>
                <div className="flex-grow">
                    <div className="mt-6 space-y-4 text-left">
                        {LEARNING_PATHS.map(path => {
                            const Icon = path.icon;
                            return (
                                <button
                                    key={path.id}
                                    onClick={() => onSelectPath(path.id)}
                                    className="flex items-center gap-4 p-3 bg-background rounded-lg border border-slate-700 w-full text-left hover:bg-slate-800 hover:border-slate-600 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-accent"
                                >
                                    <Icon className="w-8 h-8 text-accent flex-shrink-0" />
                                    <div>
                                        <h4 className="font-semibold text-text-primary">{path.title[language]}</h4>
                                        <p className="text-sm text-text-secondary">{path.description[language]}</p>
                                    </div>
                                </button>
                            )
                        })}
                    </div>
                </div>
                <div className="mt-8 flex flex-col gap-3">
                    <Button onClick={onStartLearningPaths} className="w-full text-lg py-3 shadow-lg bg-purple-highlight hover:bg-purple-highlight-hover text-white focus:ring-purple-highlight">
                        {T.explorePaths}
                    </Button>
                </div>
            </Card>

            {/* Practice Sandbox Card */}
            <Card className="p-8 flex flex-col">
                 <div className="text-center mb-6">
                    <CodeIcon className="w-16 h-16 text-accent mx-auto mb-4" />
                    <h2 className="text-2xl font-semibold">{T.practiceSandbox}</h2>
                    <p className="text-text-secondary">{T.practiceSandboxSubtitle}</p>
                </div>

                <div className="space-y-6 flex-grow">
                    <div>
                    <label className="block text-sm font-medium text-text-secondary mb-2">{T.companyType}</label>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                        {COMPANY_TYPES.map(type => (
                        <Button key={type} variant={selectedCompany === type ? 'primary' : 'secondary'} onClick={() => setSelectedCompany(type)}>
                            {T.companyTypes[type]}
                        </Button>
                        ))}
                    </div>
                    </div>

                    <div>
                    <label className="block text-sm font-medium text-text-secondary mb-2">{T.difficulty}</label>
                    <div className="grid grid-cols-3 gap-2">
                        <Button 
                        key='Beginner' 
                        variant={selectedDifficulty === 'Beginner' ? 'primary' : 'secondary'} 
                        onClick={() => setSelectedDifficulty('Beginner')}
                        >
                        {T.difficulties['Beginner']}
                        </Button>
                        <Button 
                        key='Intermediate' 
                        variant={selectedDifficulty === 'Intermediate' ? 'primary' : 'secondary'} 
                        onClick={() => setSelectedDifficulty('Intermediate')}
                        disabled={isIntermediateLocked}
                        title={isIntermediateLocked ? getUnlockMessage('Intermediate') : ''}
                        >
                        {isIntermediateLocked ? <LockIcon className="w-4 h-4 mr-1" /> : ''}{T.difficulties['Intermediate']}
                        </Button>
                        <Button 
                        key='Advanced' 
                        variant={selectedDifficulty === 'Advanced' ? 'primary' : 'secondary'} 
                        onClick={() => setSelectedDifficulty('Advanced')}
                        disabled={isAdvancedLocked}
                        title={isAdvancedLocked ? getUnlockMessage('Advanced') : ''}
                        >
                        {isAdvancedLocked ? <LockIcon className="w-4 h-4 mr-1" /> : ''}{T.difficulties['Advanced']}
                        </Button>
                    </div>
                    </div>
                </div>

                <div className="mt-8 flex flex-col gap-3">
                    {lastSession ? (
                    <div className="flex flex-col gap-3">
                        <Button onClick={onContinueProgress} variant="primary" className="w-full text-lg py-3 shadow-lg">
                        {T.continueProgress}
                        </Button>
                        <Button onClick={() => onStart(selectedCompany, selectedDifficulty)} variant="secondary" className="w-full">
                        {T.startNewChallenge}
                        </Button>
                    </div>
                    ) : (
                    <Button onClick={() => onStart(selectedCompany, selectedDifficulty)} variant="primary" className="w-full text-lg py-3 shadow-lg">
                        {T.start}
                    </Button>
                    )}
                </div>
            </Card>
        </div>

        {/* Practice Tools Section */}
        <div className="mt-16 w-full">
            <h2 className="text-2xl font-semibold text-center mb-6">{T.practiceTools}</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 max-w-7xl mx-auto">
                 <Card className="flex flex-col text-center items-center justify-between p-8">
                    <div>
                        <BrainIcon className="w-16 h-16 text-indigo-highlight mx-auto mb-4" />
                        <h3 className="text-xl font-semibold mb-2">{T.sqlLogicGuide}</h3>
                        <p className="text-sm text-text-secondary mb-8">{T.sqlLogicGuideSubtitle}</p>
                    </div>
                    <Button onClick={onStartSqlLogicGuide} className="w-full text-lg py-3 bg-indigo-highlight hover:bg-indigo-highlight-hover text-white shadow-lg focus:ring-indigo-highlight">
                        {T.startSqlLogicGuide}
                    </Button>
                </Card>
                 <Card className="flex flex-col text-center items-center justify-between p-8">
                    <div>
                        <BriefcaseIcon className="w-16 h-16 text-indigo-highlight mx-auto mb-4" />
                        <h3 className="text-xl font-semibold mb-2">{T.businessConcepts}</h3>
                        <p className="text-sm text-text-secondary mb-8">{T.businessConceptsSubtitle}</p>
                    </div>
                    <Button onClick={onStartBusinessConcepts} className="w-full text-lg py-3 bg-indigo-highlight hover:bg-indigo-highlight-hover text-white shadow-lg focus:ring-indigo-highlight">
                        {T.startBusinessConcepts}
                    </Button>
                </Card>
                <Card className="flex flex-col text-center items-center justify-between p-8">
                    <div>
                        <FlashcardIcon className="w-16 h-16 text-indigo-highlight mx-auto mb-4" />
                        <h3 className="text-xl font-semibold mb-2">{T.practiceSyntax}</h3>
                        <p className="text-sm text-text-secondary mb-8">{T.practiceSyntaxSubtitle}</p>
                    </div>
                    <Button onClick={onStartFlashcards} className="w-full text-lg py-3 bg-indigo-highlight hover:bg-indigo-highlight-hover text-white shadow-lg focus:ring-indigo-highlight">
                        {language === 'es' ? 'Empezar a Practicar' : 'Start Practicing'}
                    </Button>
                </Card>
                <Card className="flex flex-col text-center items-center justify-between p-8">
                    <div>
                        <TrendingDownIcon className="w-16 h-16 text-indigo-highlight mx-auto mb-4" />
                        <h3 className="text-xl font-semibold mb-2">{T.costSavingTricks}</h3>
                        <p className="text-sm text-text-secondary mb-8">{T.costSavingTricksSubtitle}</p>
                    </div>
                    <Button onClick={onStartCostSavingTricks} className="w-full text-lg py-3 bg-indigo-highlight hover:bg-indigo-highlight-hover text-white shadow-lg focus:ring-indigo-highlight">
                        {T.startCostSavingTricks}
                    </Button>
                </Card>
            </div>
        </div>

        {/* My Statistics Section */}
        <div className="mt-16 w-full max-w-5xl mx-auto text-center">
            <h2 className="text-2xl font-semibold text-center mb-6">{T.myProgress}</h2>
            <Card className="flex flex-col text-center items-center p-8">
                <div>
                    <ChartIcon className="w-16 h-16 text-accent mx-auto mb-4" />
                    <p className="text-text-secondary mb-8">{T.myProgressSubtitle}</p>
                </div>
                <Button onClick={onShowDashboard} className="w-full md:w-1/2 text-lg py-3 bg-teal-highlight hover:bg-teal-highlight-hover text-white shadow-lg focus:ring-teal-highlight">
                    {T.viewDashboard}
                </Button>
            </Card>
        </div>

         {/* Subscription & Pricing Section */}
        <div className="mt-16 w-full max-w-5xl mx-auto text-center">
            <h2 className="text-xl font-semibold text-center mb-4">{T.subscriptionAndPricing}</h2>
             <div className="bg-surface rounded-lg p-6 flex items-center justify-center gap-4 flex-wrap">
                <Button onClick={onShowPricing} variant="secondary">
                    {T.viewPricing}
                </Button>
            </div>
        </div>
      </main>

      <footer className="w-full py-6 text-center text-text-secondary text-sm">
        <div className="flex items-center justify-center gap-1.5 mb-4">
          <span>{T.madeBy}</span>
          <HeartIcon className="w-4 h-4 text-danger animate-pulse" />
          <span>{T.byGina}</span>
        </div>
        {/* Developer tools */}
        <div className="border-t border-slate-700/50 pt-4 mt-4 max-w-xl mx-auto">
            <h3 className="text-xs text-slate-500 mb-2">{T.developerTools}</h3>
            <div className="flex items-center justify-center gap-4">
                {!user && (
                    <>
                        <Button onClick={() => onSignInTestUser('loggedIn')} variant="ghost" className="text-xs text-slate-500 hover:text-teal-highlight">
                            {T.signInLoggedIn}
                        </Button>
                        <Button onClick={() => onSignInTestUser('premium')} variant="ghost" className="text-xs text-slate-500 hover:text-teal-highlight">
                            {T.signInPremium}
                        </Button>
                        <Button onClick={() => onSignInTestUser('developer')} variant="ghost" className="text-xs text-slate-500 hover:text-teal-highlight">
                            {T.developerSignIn}
                        </Button>
                    </>
                )}
                {user?.uid === 'userdev-id' && (
                    <Button onClick={onShowAnalytics} variant="ghost" className="text-xs text-slate-500 hover:text-teal-highlight">
                        {T.analytics}
                    </Button>
                )}
            </div>
        </div>
      </footer>
    </div>
  );
};