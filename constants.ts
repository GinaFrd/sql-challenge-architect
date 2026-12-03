import { Type } from '@google/genai';
import type { Exercise, Language, CompanyType, Difficulty } from './types';

export const EXERCISES_PER_LEVEL = 50;

export const EXERCISE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING, description: 'A concise and descriptive title for the SQL exercise.' },
    description: { type: Type.STRING, description: 'A detailed description of the task the user needs to accomplish.' },
    utility: { type: Type.STRING, description: 'A brief explanation of the business utility or real-world application of this SQL query.' },
    tables: { type: Type.STRING, description: 'A JSON string representing the database tables. The string should be a valid JSON object where keys are table names and values are arrays of row objects. Example: `{"users":[{"id":1,"name":"Alice"}],"orders":[{"id":101,"user_id":1,"amount":50}]}`' },
    hints: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'An array of 2-3 helpful hints to guide the user towards the solution without giving it away.'
    },
    solution_query: { type: Type.STRING, description: 'The correct SQL query that solves the exercise.' },
    explanation: { type: Type.STRING, description: 'A clear explanation of how the solution query works and why it is correct.' },
    language: { type: Type.STRING, enum: ['en', 'es'], description: 'The language of the exercise text. Should match the requested language.' },
    companyType: { type: Type.STRING, description: 'The company type context for the exercise. Should match the requested company type.' },
    difficulty: { type: Type.STRING, enum: ['Beginner', 'Intermediate', 'Advanced'], description: 'The difficulty of the exercise. Should match the requested difficulty.' },
  },
  required: ['title', 'description', 'utility', 'tables', 'hints', 'solution_query', 'explanation', 'language', 'companyType', 'difficulty'],
};

export const VALIDATION_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    validation: { type: Type.STRING, enum: ['correct', 'incorrect'], description: "The result of the validation. Must be 'correct' if the user's query is functionally equivalent to the solution, otherwise 'incorrect'." },
    feedback: { type: Type.STRING, description: "Constructive feedback for the user. If correct, congratulate them. If incorrect, explain what's wrong with their query and suggest how to fix it, referencing the specific exercise context." },
  },
  required: ['validation', 'feedback'],
};

export const OPTIMIZATION_VALIDATION_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    isCorrect: { type: Type.BOOLEAN, description: "True if the user's query produces the EXACT same result set (rows and columns) as the Gold Standard Solution." },
    isOptimized: { type: Type.BOOLEAN, description: "True if the user's query is structurally more efficient or follows better practices than the inefficient query provided." },
    feedback: { type: Type.STRING, description: "Detailed feedback. If not correct, explain why the results differ from the expected solution. If not optimized, explain why the change didn't improve performance. If successful, explain why the new query is better." },
  },
  required: ['isCorrect', 'isOptimized', 'feedback'],
};

export const COST_OPTIMIZATION_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    isOptimized: { type: Type.BOOLEAN, description: "True if the query follows best practices for cost and performance (e.g., avoids SELECT *, filters early). False if improvements can be made." },
    analysis: { type: Type.STRING, description: "A concise analysis of the query's cost efficiency. If not optimized, explain specifically why (e.g., 'Using SELECT * scans all columns'). If optimized, explain what is good (e.g., 'Good job selecting only necessary columns')." },
    tips: { 
        type: Type.ARRAY, 
        items: { type: Type.STRING },
        description: "List of 1-2 specific, actionable tips to improve the query's cost or performance, if applicable. Empty if perfectly optimized." 
    }
  },
  required: ['isOptimized', 'analysis', 'tips'],
};

export const getExercisePrompt = (
    language: Language,
    companyType: CompanyType,
    difficulty: Difficulty,
    completedExercises: string[]
) => {
    const langInstruction = language === 'es' ? 'The exercise text (title, description, utility, hints, explanation) must be in Spanish.' : 'The exercise text (title, description, utility, hints, explanation) must be in English.';
    
    const exclusionList = completedExercises.length > 0 ? `Do not generate an exercise with any of the following titles: ${completedExercises.map(t => `"${t}"`).join(', ')}` : 'This is the first exercise, so there are no titles to exclude.';

    return `You are an expert SQL instructor. Your task is to generate a new, unique SQL exercise.
- **Language:** ${langInstruction}
- **Company Type Context:** ${companyType} (e.g., E-commerce, Finance, Logistics). The database schema, data, and problem should be realistic for this type of company.
- **Difficulty:** ${difficulty}.
  - **Beginner:** Simple \`SELECT\`, \`WHERE\`, \`ORDER BY\`, \`LIMIT\`, basic \`JOIN\`s, and aggregate functions (\`COUNT\`, \`SUM\`).
  - **Intermediate:** More complex \`JOIN\`s, \`GROUP BY\`, \`HAVING\`, subqueries, \`CASE\` statements.
  - **Advanced:** Window functions, CTEs (including recursive), complex subqueries, performance optimization concepts.
- **Exclusion List:** ${exclusionList}

**Your Task:**
1.  Create a realistic business scenario for the specified company type and difficulty.
2.  Design a small but plausible database schema (2-4 tables) with sample data. Provide this as a JSON string for the 'tables' property. The table and column names should be in English and use snake_case.
3.  Write a clear exercise \`title\`, \`description\`, \`utility\` for the user's task.
4.  Provide 2-3 useful \`hints\` to guide the user without giving it away the solution.
5.  Write the canonical \`solution_query\`.
6.  Write a clear \`explanation\` for how the solution query works.
7.  Return the result strictly in the specified JSON format. Ensure the \`tables\` field is a valid, stringified JSON object.
`;
};

export const getValidationPrompt = (
    language: string,
    exercise: Exercise,
    userQuery: string
) => {
    const langInstruction = language === 'es' ? 'Provide feedback in Spanish.' : 'Provide feedback in English.';
    
    return `You are an SQL expert reviewing a user's query for an exercise.
- **Language:** ${langInstruction}
- **Objective (Task):** ${exercise.description}
- **Database Schema:** ${JSON.stringify(exercise.tables)}
- **Gold Standard Solution:**
\`\`\`sql
${exercise.solution_query}
\`\`\`
- **User's Submitted Query:**
\`\`\`sql
${userQuery}
\`\`\`

**Your Task:**
1.  **Evaluate against the Objective:** Does the user's query actually solve the stated problem (Objective)?
2.  **Evaluate against the Solution:** Is the user's query functionally equivalent to the Gold Standard Solution? (It doesn't need to be identical text, but it must return the correct data set).
3.  **Feedback Generation:**
    - If the query is **CORRECT**: Congratulate the user.
    - If the query is **INCORRECT**: Explain *why* it fails to meet the objective. Compare it conceptually to the Gold Standard Solution. Be specific about what is missing or wrong (e.g., "You missed the WHERE clause to filter by date" or "You are selecting all columns instead of just names").

Return the result strictly in the specified JSON format.
`;
};

export const getOptimizationValidationPrompt = (
    language: string,
    inefficientQuery: string,
    solutionQuery: string,
    userQuery: string,
    tables: any
) => {
    const langInstruction = language === 'es' ? 'Provide feedback in Spanish.' : 'Provide feedback in English.';

    return `You are an SQL Performance Tuning Expert.
- **Language:** ${langInstruction}
- **Goal:** The user must rewrite the "Inefficient Query" to be more performant/optimized while producing the results expected by the "Gold Standard Solution".
- **Database Schema:** ${JSON.stringify(tables)}
- **Inefficient Query:**
\`\`\`sql
${inefficientQuery}
\`\`\`
- **Gold Standard Solution (Target):**
\`\`\`sql
${solutionQuery}
\`\`\`
- **User's Optimized Query:**
\`\`\`sql
${userQuery}
\`\`\`

**Your Task:**
1.  **Check Correctness:** Does the User's Query return the exact same data (rows and columns) as the **Gold Standard Solution**? (Note: The result set might differ from the Inefficient Query if the optimization involved selecting specific columns).
2.  **Check Optimization:** Is the User's Query structurally more efficient or follows better practices than the Inefficient Query?
3.  **Feedback:** Explain clearly why it is or isn't better.

Return the result strictly in the specified JSON format.
`;
};

export const getExplanationPrompt = (language: Language, userQuery: string) => {
  const langInstruction = language === 'es' ? 'Provide the explanation in Spanish.' : 'Provide the explanation in English.';

  return `You are an expert SQL instructor. The user has submitted a correct SQL query. Your task is to explain how their specific query works in a clear, step-by-step manner.
- **Language:** ${langInstruction}
- **User's Query to Explain:**
\`\`\`sql
${userQuery}
\`\`\`
- **Your Task:**
1.  Analyze the user's query.
2.  Provide a concise but thorough explanation of what the query does. Break it down logically (e.g., "First, you join...", "Then, you filter...", "Finally, you group...").
3.  Do not include any introductory or concluding pleasantries. Just provide the direct explanation of the query.
4.  Return the explanation as a single block of plain text.
`;
};

export const getCostOptimizationPrompt = (language: Language, userQuery: string, tableSchema: any) => {
    const langInstruction = language === 'es' ? 'Provide the analysis in Spanish.' : 'Provide the analysis in English.';
    
    return `You are a BigQuery and Cloud SQL Cost Optimization Expert. Analyze the user's query for potential cost and performance issues.
- **Language:** ${langInstruction}
- **Table Schema:** ${JSON.stringify(tableSchema)}
- **User's Query:**
\`\`\`sql
${userQuery}
\`\`\`

**Evaluation Criteria:**
1. **SELECT *:** Does the query select all columns unnecessarily? (In column-oriented stores like BigQuery, this increases cost).
2. **Filtering:** detailed filtering early is better.
3. **Sorting:** ORDER BY on large datasets without limits is expensive.
4. **Joins:** Are joins efficient?
5. **Aggregation:** Is aggregation done after filtering?

**Your Task:**
Return a JSON response analyzing if the query is optimized and providing 1-2 specific tips if it is not. Be strict but helpful.
`;
};

export const UI_TEXT = {
  en: {
    title: "SQL Trainer AI",
    subtitle: "Sharpen your SQL skills with AI-generated exercises tailored to your needs.",
    language: "Language",
    companyType: "Select a Company Type",
    companyTypes: {
      Ecommerce: "E-commerce",
      Services: "Services",
      Logistics: "Logistics",
      Finance: "Finance",
      Education: "Education",
      Technology: "Technology/SaaS",
      Government: "Government",
      Entertainment: "Entertainment/Media",
      Construction: "Construction",
    },
    difficulty: "Select a Difficulty",
    difficulties: {
      Beginner: "Beginner",
      Intermediate: "Intermediate",
      Advanced: "Advanced",
    },
    start: "Start Challenge",
    startNewChallenge: "Start New Challenge",
    continueProgress: "Continue Progress",
    resetProgress: "Reset All Progress",
    practiceSyntax: "Practice Syntax",
    practiceSyntaxSubtitle: "Review key SQL syntax and concepts with interactive flashcards to build a strong foundation.",
    businessConcepts: "Business Concepts",
    businessConceptsSubtitle: "Understand the 'why' behind the query. Learn how SQL drives business decisions.",
    costSavingTricks: "Cost-Saving Tricks",
    costSavingTricksSubtitle: "Learn how to write efficient, optimized queries to save money on platforms like BigQuery.",
    sqlLogicGuide: "SQL Logic Fundamentals",
    sqlLogicGuideSubtitle: "Learn to 'think' in SQL. Master the logic behind building correct queries before you start.",
    sqlLogicGuideTime: "~5 Minute Lesson",
    startSqlLogicGuide: "Start Learning",
    eureka: "Eureka! Next Step",
    startCostSavingTricks: "Learn Tricks",
    startBusinessConcepts: "Explore Concepts",
    myProgress: "My Statistics",
    myProgressSubtitle: "Visualize your progress, track stats, and review past mistakes to identify areas for improvement.",
    viewDashboard: "View Dashboard",
    analytics: "Analytics",
    practiceTools: "Practice Tools",
    realWorldScenarios: "Game Modes & Scenarios",
    realWorldScenariosSubtitle: "Realistic challenges to prepare you for job interviews and complex business problems.",
    subscriptionAndPricing: "Unlock Your Full Potential",
    unlockFullPotentialSubtitle: "Upgrade to Premium to access all Intermediate/Advanced exercises, Learning Paths, and special game modes.",
    viewPricing: "View Pricing Plans",
    // Welcome Screen
    welcomeTitle: "Master SQL for the Real World",
    welcomeSubtitle: "The only SQL trainer that adapts to your career goals and teaches you how to think like an expert.",
    startPracticing: "Start Practicing Now",
    feature1Title: "Real-World Scenarios",
    feature1Desc: "Practice with realistic interview questions and business problems you'll actually face on the job.",
    feature2Title: "Tailored Career Paths",
    feature2Desc: "Follow structured curricula designed specifically for Data Analysts, Engineers, and Scientists.",
    feature3Title: "AI-Powered Mentorship",
    feature3Desc: "Stuck? We don't just give you the answer. Our AI explains exactly why your query failed and how to fix it.",
    // Profile & Account
    myAccount: "My Account",
    myProfile: "My Profile",
    preferences: "Preferences",
    offlineMode: "Offline Mode",
    offlineModeDescription: "Practice without an internet connection. Uses strict local validation instead of AI feedback.",
    offlineModeUpgrade: "to enable this feature.",
    userInformation: "User Information",
    username: "Username",
    email: "Email",
    password: "Password",
    changePassword: "Change Password",
    featureComingSoon: "Feature coming soon",
    currentStatus: "Current Status",
    statusPremium: "Premium Plan",
    statusRegistered: "Registered User",
    close: "Close",
    becomePremiumTitle: "Go Premium!",
    becomePremiumDescription: "Unlock all features, including Intermediate/Advanced exercises and all Learning Paths.",
    becomePremiumAction: "Upgrade Now",
    notifications: "Notifications",
    manageNotifications: "Manage App Notifications",
    manageNotificationsDescription: "To manage notifications, please go to your device's system settings.",
    openSettings: "Open Settings",
    subscription: "Subscription",
    subscribeAction: "Subscribe or Change Plan",
    restoreSubscription: "Restore Subscription",
    cancelSubscription: "Cancel Subscription",
    accountActions: "Account Actions",
    deleteAccount: "Delete Account",
    legal: "Legal",
    termsOfUse: "Terms of Use",
    privacyPolicy: "Privacy Policy",
    // Learning Paths
    learningPaths: "Learning Paths",
    learningPathsSubtitle: "Follow a guided curriculum based on professional roles to master job-ready skills.",
    explorePaths: "Explore Learning Paths",
    backToPaths: "Back to Paths",
    startModule: "Start Module",
    continueModule: "Continue Module",
    completed: "Completed",
    moduleProgress: "Module Progress",
    restartModule: "Restart Module",
    // Practice Sandbox
    practiceSandbox: "Practice Sandbox",
    practiceSandboxSubtitle: "Create custom exercises by choosing an industry and difficulty level to practice at your own pace.",
    // Auth
    signIn: "Sign In",
    signInWithGoogle: "Sign In with Google",
    signOut: "Sign Out",
    welcome: "Welcome, {name}",
    developerSignIn: "Sign In as Dev",
    signInLoggedIn: "Sign In as Logged-In",
    signInPremium: "Sign In as Premium",
    developerTools: "Developer Tools",
    upgradeHeader: "Upgrade",
    upgradeChallengeBanner: "Unlock hints and detailed AI explanations.",
    // Auth Modal
    authModalTitle: "Continue Your Journey!",
    authModalMessage: "You've completed {count} exercises as a guest. To save your progress and unlock unlimited learning, please sign in.",
    authModalLearningPathMessage: "Please sign in to access Learning Paths and save your progress.",
    authModalDashboardMessage: "Please sign in to view your progress dashboard and track your stats.",
    authModalAction: "Sign In to Continue",
    // Paywall Modal & Pricing
    paywallModalTitle: "Trial Period Over",
    paywallModalMessage: "Your 30-day free trial for Intermediate and Advanced exercises has ended. Subscribe now to unlock all challenges and continue your learning journey!",
    subscribeButton: "Subscribe Now",
    pricingTitle: "Choose Your Plan",
    pricingSubtitle: "Unlock your full potential with our premium features.",
    currentPlan: "Current Plan",
    mostPopular: "Most Popular",
    contactSales: "Contact Sales",
    freePlanTitle: "Basic",
    freePlanDescription: "For beginners starting their SQL journey.",
    freePlanPrice: "$0",
    freePlanFrequency: "forever",
    freePlanFeatures: [
      "Unlimited Beginner exercises",
      "Access to the first module of each Learning Path",
      "Standard AI feedback"
    ],
    proPlanTitle: "Pro",
    proPlanDescription: "For serious learners aiming for mastery.",
    proPlanPrice: "$12",
    proPlanFrequency: "/ month",
    proPlanFeatures: [
      "Everything in Basic, plus:",
      "Unlimited Intermediate & Advanced exercises",
      "Full access to all Learning Paths and Case Studies",
      "Detailed, AI-powered query explanations",
      "Offline Mode for practice on the go",
      "Priority support"
    ],
    teamsPlanTitle: "Teams",
    teamsPlanDescription: "For organizations and study groups.",
    teamsPlanPrice: "Custom",
    teamsPlanFrequency: "/ user",
    teamsPlanFeatures: [
      "Everything in Pro, plus:",
      "Centralized billing",
      "Team progress dashboard",
      "User management console"
    ],
    getStarted: "Get Started",
    // ChallengeView
    solutionWarning: "Remember: viewing the solution will prevent your progress from being saved for this exercise.",
    newChallenge: "New Challenge",
    backToStart: "Back to Setup",
    back: "Back",
    restartChallenge: "Restart Challenge",
    saveProgress: "Save Progress",
    progressSaved: "Progress Saved!",
    submit: "Submit Query",
    showSolution: "Show Solution",
    hideSolution: "Hide Solution",
    nextExercise: "Next Exercise",
    correct: "Correct!",
    incorrect: "Incorrect. Try again!",
    task: "Your Task",
    utility: "Business Utility",
    schema: "DB Schema",
    hints: "Hints",
    solution: "Solution",
    explanation: "Explanation",
    yourQueryExplanation: "Your Query's Explanation",
    validating: "Validating your query...",
    generating: "Generating a new exercise...",
    progressLabel: "Progress",
    sqlEditor: "SQL Editor",
    insertTab: "Insert Tab",
    beautifySql: "Format",
    queryResult: "Query Result",
    executionError: "Error executing query:",
    seeMore: "See More",
    seeLess: "See Less",
    personalBest: "Personal Best",
    avgTime: "Average Time",
    totalTime: "Total Time",
    // Cost Optimization
    checkCost: "Check Cost",
    analyzingCost: "Analyzing...",
    costAnalysisTitle: "Cost & Performance Analysis",
    optimized: "Optimized",
    needsImprovement: "Needs Improvement",
    // Progression Modal
    progressionTitle: "Level Up!",
    progressionMessage: "You've mastered this level! Would you like to advance to {nextDifficulty}?",
    progressionConfirm: "Yes, let's go!",
    progressionCancel: "Not yet",
     // Module Completion Modal
    moduleCompletionTitle: "Module Completed!",
    moduleCompletionMessage: "Great job! You've finished this module. Keep up the momentum!",
    moduleCompletionConfirm: "Back to Learning Path",
    // Flashcard View
    flashcardTitle: "SQL Syntax Flashcards",
    businessConceptsTitle: "SQL Business Concepts",
    costSavingTricksTitle: "SQL Cost-Saving Tricks",
    flashcardDifficultyTitle: "Select a Difficulty Level",
    flipCard: "Flip Card",
    nextCard: "Next Card",
    backToMenu: "Back to Menu",
    changeDifficulty: "Change Difficulty",
    // Dashboard
    dashboardTitle: "Progress Dashboard",
    keyMetrics: "Key Metrics",
    totalCompleted: "Total Completed",
    successRate: "Success Rate",
    totalPracticeTime: "Total Practice Time",
    avgTimePerExercise: "Avg. Time / Exercise",
    skillMastery: "Skill Mastery",
    weeklyActivity: "Last 7 Days Activity",
    dailyActivity: "Daily Activity",
    recentMistakes: "Review Your Recent Mistakes",
    learningPathProgress: "Learning Path Progress",
    noLearningPathProgress: "You haven't started any learning paths yet. Explore them from the main menu!",
    noMistakes: "No recent mistakes to review. Great job!",
    noData: "Complete an exercise to see your stats!",
    loadingCharts: "Loading charts...",
    errorLoadingCharts: "Could not load charts",
    errorLoadingChartsDesc: "Please check your network connection and try again.",
    dashboardRankTitle: "Your SQL Rank",
    dashboardBestsTitle: "Personal Records",
    fastestSolve: "Fastest Solve",
    longestQuery: "Longest Correct Query",
    highestDifficulty: "Highest Difficulty Completed",
    characters: "chars",
    ranks: {
      Novice: 'Novice',
      Apprentice: 'Apprentice',
      Journeyman: 'Journeyman',
      Knight: 'Knight',
      Master: 'Master',
    },
    // Streak Notification
    streakNotificationMessage: "Don't lose your streak! Complete an exercise today to keep your progress going.",
    dismissNotification: "Dismiss",
    // Achievements
    achievements: "Achievements",
    achievementUnlocked: "Achievement Unlocked!",
    achievementLocked: "Locked",
    keepPracticing: "Keep practicing to unlock!",
    great: "Great!",
    // Analytics View
    analyticsTitle: "Conversion Analytics",
    analyticsSubtitle: "Metrics on guest-to-registered user conversion.",
    totalUsers: "Total Users",
    guestUsers: "Guest Users",
    registeredUsers: "Registered Users",
    hookRate: "Hook Rate",
    hookRateDesc: "% of users who complete 10 exercises.",
    conversionRate: "Conversion Rate",
    conversionRateDesc: "% of registered users who signed up after 10+ attempts.",
    avgTimeToReg: "Avg. Time to Registration",
    avgTimeToRegDesc: "Average time from first interaction to sign-up.",
    avgAttemptsToReg: "Avg. Attempts to Registration",
    avgAttemptsToRegDesc: "Average guest attempts before signing up.",
    noAnalytics: "Not enough user data to display analytics yet.",
    madeBy: "Made with",
    byGina: "by Gina",
     // Logic Guide Quiz
     quizTitle: "Final Exam: Become a Data Detective",
     startQuiz: "Start Final Exam",
     nextQuestion: "Next Question",
     prevQuestion: "Previous Question",
     submitQuiz: "Submit Answers",
     quizResultTitle: "Exam Results",
     yourScore: "Your Score: {score}/{total}",
     quizPassed: "Congratulations, Detective! You've earned your badge.",
     quizFailed: "Good effort! Review the concepts and try again.",
     dataDetective: "Data Detective",
     shareAchievement: "Share Achievement",
     tryAgain: "Try Again",
     question: "Question {current} of {total}",
     quizQuestions: [
      {
        question: "Which SQL keyword is like the 'Magic Stapler' for connecting two lists?",
        options: ["WHERE", "GROUP BY", "JOIN", "SELECT"],
        correctAnswer: 2
      },
      {
        question: "To filter individual items (the raw LEGOs) before any grouping, which keyword do you use?",
        options: ["HAVING", "WHERE", "GROUP BY", "ORDER BY"],
        correctAnswer: 1
      },
      {
        question: "You've grouped your data into 'baskets' with GROUP BY. Now you want to filter the baskets themselves based on a SUM(). Which keyword is your 'magnifying glass'?",
        options: ["WHERE", "FILTER", "JOIN", "HAVING"],
        correctAnswer: 3
      },
      {
        question: "What is the primary goal of `GROUP BY`?",
        options: ["To sort the final results", "To connect two tables", "To create summary 'baskets' from individual rows", "To filter individual rows"],
        correctAnswer: 2
      }
    ],
  },
  es: {
    title: "SQL Trainer AI",
    subtitle: "Mejora tus habilidades de SQL con ejercicios generados por IA a tu medida.",
    language: "Idioma",
    companyType: "Elige un Tipo de Empresa",
    companyTypes: {
      Ecommerce: "E-commerce",
      Services: "Servicios",
      Logistics: "Logística",
      Finance: "Finanzas",
      Education: "Educación",
      Technology: "Tecnología/SaaS",
      Government: "Gobierno",
      Entertainment: "Entretenimiento/Media",
      Construction: "Construcción",
    },
    difficulty: "Elige una Dificultad",
    difficulties: {
      Beginner: "Principiante",
      Intermediate: "Intermedio",
      Advanced: "Avanzado",
    },
    start: "Iniciar Desafío",
    startNewChallenge: "Iniciar Nuevo Desafío",
    continueProgress: "Continuar Progreso",
    resetProgress: "Reiniciar Progreso",
    practiceSyntax: "Practicar Sintaxis",
    practiceSyntaxSubtitle: "Repasa la sintaxis y los conceptos clave de SQL con tarjetas interactivas para construir una base sólida.",
    businessConcepts: "Conceptos de Negocio",
    businessConceptsSubtitle: "Entiende el 'porqué' detrás de la consulta. Aprende cómo SQL impulsa las decisiones de negocio.",
    costSavingTricks: "Trucos para Ahorrar Costos",
    costSavingTricksSubtitle: "Aprende a escribir consultas eficientes y optimizadas para ahorrar dinero en plataformas como BigQuery.",
    sqlLogicGuide: "Fundamentos de Lógica SQL",
    sqlLogicGuideSubtitle: "Aprende a 'pensar' en SQL. Domina la lógica para construir consultas correctas antes de empezar.",
    sqlLogicGuideTime: "Lección de ~5 Minutos",
    startSqlLogicGuide: "Empezar a Aprender",
    eureka: "¡Eureka! Siguiente Paso",
    startCostSavingTricks: "Aprender Trucos",
    startBusinessConcepts: "Explorar Conceptos",
    myProgress: "Mis Estadísticas",
    myProgressSubtitle: "Visualiza tu progreso, sigue tus estadísticas y revisa errores pasados para identificar áreas de mejora.",
    viewDashboard: "Ver Panel",
    analytics: "Análisis",
    practiceTools: "Herramientas de Práctica",
    realWorldScenarios: "Modos de Juego y Escenarios",
    realWorldScenariosSubtitle: "Desafíos realistas para prepararte para entrevistas de trabajo y problemas de negocio complejos.",
    subscriptionAndPricing: "Desbloquea Todo Tu Potencial",
    unlockFullPotentialSubtitle: "Actualiza a Premium para acceder a todos los ejercicios Intermedios/Avanzados, Rutas de Aprendizaje y modos de juego especiales.",
    viewPricing: "Ver Planes de Precios",
    // Welcome Screen
    welcomeTitle: "Domina SQL para el Mundo Real",
    welcomeSubtitle: "El único entrenador de SQL que se adapta a tus objetivos profesionales y te enseña a pensar como un experto.",
    startPracticing: "Empezar a Practicar",
    feature1Title: "Escenarios Reales",
    feature1Desc: "Practica con preguntas de entrevista realistas y problemas de negocio que enfrentarás en el trabajo.",
    feature2Title: "Rutas de Carrera a Medida",
    feature2Desc: "Sigue currículos estructurados diseñados específicamente para Analistas de Datos, Ingenieros y Científicos.",
    feature3Title: "Mentoria con IA",
    feature3Desc: "¿Te has atascado? No solo te damos la respuesta. Nuestra IA te explica exactamente por qué falló tu consulta y cómo solucionarlo.",
    // Profile & Account
    myAccount: "Mi Cuenta",
    myProfile: "Mi Perfil",
    preferences: "Preferencias",
    offlineMode: "Modo Sin Conexión",
    offlineModeDescription: "Practica sin conexión a internet. Usa una validación local estricta en lugar de la retroalimentación de la IA.",
    offlineModeUpgrade: "para habilitar esta función.",
    userInformation: "Información de Usuario",
    username: "Nombre de usuario",
    email: "Correo Electrónico",
    password: "Contraseña",
    changePassword: "Cambiar Contraseña",
    featureComingSoon: "Función próximamente disponible",
    currentStatus: "Estado Actual",
    statusPremium: "Plan Premium",
    statusRegistered: "Usuario Registrado",
    close: "Cerrar",
    becomePremiumTitle: "¡Hazte Premium!",
    becomePremiumDescription: "Desbloquea todas las funciones, incluyendo ejercicios Intermedios/Avanzados y todas las Rutas de Aprendizaje.",
    becomePremiumAction: "Actualizar Ahora",
    notifications: "Notificaciones",
    manageNotifications: "Gestionar Notificaciones de la App",
    manageNotificationsDescription: "Para gestionar las notificaciones, por favor ve a los ajustes del sistema de tu dispositivo.",
    openSettings: "Abrir Ajustes",
    subscription: "Suscripción",
    subscribeAction: "Suscribirse o Cambiar de Plan",
    restoreSubscription: "Restaurar Suscripción",
    cancelSubscription: "Cancelar Suscripción",
    accountActions: "Acciones de la Cuenta",
    deleteAccount: "Eliminar Cuenta",
    legal: "Legal",
    termsOfUse: "Términos de Uso",
    privacyPolicy: "Política de Privacidad",
    // Learning Paths
    learningPaths: "Rutas de Aprendizaje",
    learningPathsSubtitle: "Sigue un currículo guiado basado en roles profesionales para dominar habilidades listas para el trabajo.",
    explorePaths: "Explorar Rutas",
    backToPaths: "Volver a las Rutas",
    startModule: "Iniciar Módulo",
    continueModule: "Continuar Módulo",
    completed: "Completado",
    moduleProgress: "Progreso del Módulo",
    restartModule: "Reiniciar Módulo",
    // Practice Sandbox
    practiceSandbox: "Práctica Libre",
    practiceSandboxSubtitle: "Resuelve ejercicios personalizados eligiendo una industria y un nivel de dificultad para practicar a tu propio ritmo.",
    // Auth
    signIn: "Iniciar Sesión",
    signInWithGoogle: "Iniciar Sesión con Google",
    signOut: "Cerrar Sesión",
    welcome: "Bienvenido, {name}",
    developerSignIn: "Acceso Desarrollador",
    signInLoggedIn: "Acceso Usuario Logueado",
    signInPremium: "Acceso Usuario Premium",
    developerTools: "Herramientas de Desarrollador",
    upgradeHeader: "Upgrade",
    upgradeChallengeBanner: "Desbloquea pistas y explicaciones detalladas de la IA.",
    // Auth Modal
    authModalTitle: "¡Continúa Tu Viaje!",
    authModalMessage: "Has completado {count} ejercicios como invitado. Para guardar tu progreso y desbloquear el aprendizaje ilimitado, por favor, inicia sesión.",
    authModalLearningPathMessage: "Por favor, inicia sesión para acceder a las Rutas de Aprendizaje y guardar tu progreso.",
    authModalDashboardMessage: "Por favor, inicia sesión para ver tu panel de progreso y seguir tus estadísticas.",
    authModalAction: "Inicia Sesión para Continuar",
    // Paywall Modal & Pricing
    paywallModalTitle: "Período de Prueba Terminado",
    paywallModalMessage: "Tu prueba gratuita de 30 días para los ejercicios de nivel Intermedio y Avanzado ha finalizado. ¡Suscríbete ahora para desbloquear todos los desafíos y continuar tu viaje de aprendizaje!",
    subscribeButton: "Suscribirse Ahora",
    pricingTitle: "Elige Tu Plan",
    pricingSubtitle: "Desbloquea todo tu potencial con nuestras características premium.",
    currentPlan: "Plan Actual",
    mostPopular: "Más Popular",
    contactSales: "Contactar a Ventas",
    freePlanTitle: "Básico",
    freePlanDescription: "Para principiantes que comienzan su viaje en SQL.",
    freePlanPrice: "$0",
    freePlanFrequency: "para siempre",
    freePlanFeatures: [
      "Ejercicios de Principiante ilimitados",
      "Acceso al primer módulo de cada Ruta de Aprendizaje",
      "Feedback estándar de la IA"
    ],
    proPlanTitle: "Pro",
    proPlanDescription: "Para estudiantes serios que aspiran a la maestría.",
    proPlanPrice: "$12",
    proPlanFrequency: "/ mes",
    proPlanFeatures: [
      "Todo en Básico, más:",
      "Acceso ilimitado a todos los ejercicios (Principiante, Intermedio, Avanzado)",
      "Acceso completo a todas las Rutas de Aprendizaje y Casos de Estudio",
      "Explicaciones detalladas de consultas por IA",
      "Modo Sin Conexión para practicar en cualquier lugar",
      "Soporte prioritario"
    ],
    teamsPlanTitle: "Equipos",
    teamsPlanDescription: "Para organizaciones y grupos de estudio.",
    teamsPlanPrice: "Personalizado",
    teamsPlanFrequency: "/ usuario",
    teamsPlanFeatures: [
      "Todo en Pro, más:",
      "Facturación centralizada",
      "Panel de progreso del equipo",
      "Consola de gestión de usuarios"
    ],
    getStarted: "Comenzar",
    // ChallengeView
    solutionWarning: "Recuerda: si ves la solución, tu progreso para este ejercicio no se guardará.",
    newChallenge: "Nuevo Desafío",
    backToStart: "Volver al Inicio",
    back: "Volver atrás",
    restartChallenge: "Reiniciar Desafío",
    saveProgress: "Guardar Progreso",
    progressSaved: "¡Progreso Guardado!",
    submit: "Enviar Consulta",
    showSolution: "Mostrar Solución",
    hideSolution: "Ocultar Solución",
    nextExercise: "Siguiente Ejercicio",
    correct: "¡Correcto!",
    incorrect: "Incorrecto. ¡Inténtalo de nuevo!",
    task: "Tu Tarea",
    utility: "Utilidad de Negocio",
    schema: "Esquema BD",
    hints: "Pistas",
    solution: "Solución",
    explanation: "Explicación",
    yourQueryExplanation: "Explicación de Tu Consulta",
    validating: "Validando tu consulta...",
    generating: "Generando un nuevo ejercicio...",
    progressLabel: "Progreso",
    sqlEditor: "Editor SQL",
    insertTab: "Insertar Tabulador",
    beautifySql: "Embellecer",
    queryResult: "Resultado de la Consulta",
    executionError: "Error al ejecutar la consulta:",
    seeMore: "Ver Más",
    seeLess: "Ver Menos",
    personalBest: "Mejor Tiempo",
    avgTime: "Tiempo Promedio",
    totalTime: "Tiempo Total",
    // Cost Optimization
    checkCost: "Analizar Costos",
    analyzingCost: "Analizando...",
    costAnalysisTitle: "Análisis de Costos y Rendimiento",
    optimized: "Optimizado",
    needsImprovement: "Necesita Mejoras",
    // Progression Modal
    progressionTitle: "¡Subiste de Nivel!",
    progressionMessage: "¡Has dominado este nivel! ¿Te gustaría avanzar a {nextDifficulty}?",
    progressionConfirm: "¡Sí, vamos!",
    progressionCancel: "Todavía no",
    // Module Completion Modal
    moduleCompletionTitle: "¡Módulo Completado!",
    moduleCompletionMessage: "¡Buen trabajo! Has terminado este módulo. ¡Mantén el impulso!",
    moduleCompletionConfirm: "Volver a la Ruta",
    // Flashcard View
    flashcardTitle: "Tarjetas de Sintaxis SQL",
    businessConceptsTitle: "Conceptos de Negocio de SQL",
    costSavingTricksTitle: "Trucos para Ahorrar Costos en SQL",
    flashcardDifficultyTitle: "Selecciona un Nivel de Dificultad",
    flipCard: "Girar Tarjeta",
    nextCard: "Siguiente Tarjeta",
    backToMenu: "Volver al Menú",
    changeDifficulty: "Cambiar Dificultad",
    // Dashboard
    dashboardTitle: "Panel de Progreso",
    keyMetrics: "Métricas Clave",
    totalCompleted: "Total Completados",
    successRate: "Tasa de Aciertos",
    totalPracticeTime: "Tiempo Total de Práctica",
    avgTimePerExercise: "Tiempo Prom. / Ejercicio",
    skillMastery: "Maestría de Habilidades",
    weeklyActivity: "Actividad de los Últimos 7 Días",
    dailyActivity: "Actividad Diaria",
    recentMistakes: "Revisa Tus Errores Recientes",
    learningPathProgress: "Progreso de las Rutas de Aprendizaje",
    noLearningPathProgress: "Aún no has comenzado ninguna ruta de aprendizaje. ¡Explóralas desde el menú principal!",
    noMistakes: "No hay errores recientes para revisar. ¡Buen trabajo!",
    noData: "¡Completa un ejercicio para ver tus estadísticas!",
    loadingCharts: "Cargando gráficos...",
    errorLoadingCharts: "No se pudieron cargar los gráficos",
    errorLoadingChartsDesc: "Por favor, revisa tu conexión de red e inténtalo de nuevo.",
    dashboardRankTitle: "Tu Rango SQL",
    dashboardBestsTitle: "Récords Personales",
    fastestSolve: "Resolución Más Rápida",
    longestQuery: "Consulta Correcta Más Larga",
    highestDifficulty: "Mayor Dificultad Completada",
    characters: "caracteres",
    ranks: {
      Novice: 'Novato',
      Apprentice: 'Aprendiz',
      Journeyman: 'Oficial',
      Knight: 'Caballero',
      Master: 'Maestro',
    },
    // Streak Notification
    streakNotificationMessage: "¡No pierdas tu racha! Completa un ejercicio hoy para mantener tu progreso.",
    dismissNotification: "Descartar",
    // Achievements
    achievements: "Logros",
    achievementUnlocked: "¡Logro Desbloqueado!",
    achievementLocked: "Bloqueado",
    keepPracticing: "¡Sigue practicando para desbloquear!",
    great: "¡Genial!",
    // Analytics View
    analyticsTitle: "Análisis de Conversión",
    analyticsSubtitle: "Métricas sobre la conversión de usuarios invitados a registrados.",
    totalUsers: "Usuarios Totales",
    guestUsers: "Usuarios Invitados",
    registeredUsers: "Usuarios Registrados",
    hookRate: "Tasa de Enganche",
    hookRateDesc: "% de usuarios que completan 10 ejercicios.",
    conversionRate: "Tasa de Conversión",
    conversionRateDesc: "% de registrados que se unieron tras 10+ intentos.",
    avgTimeToReg: "Tiempo Prom. a Registro",
    avgTimeToRegDesc: "Tiempo promedio desde la 1ª interacción al registro.",
    avgAttemptsToReg: "Intentos Prom. a Registro",
    avgAttemptsToRegDesc: "Intentos promedio como invitado antes de registrarse.",
    noAnalytics: "Aún no hay suficientes datos de usuario para mostrar análisis.",
    madeBy: "Hecho con",
    byGina: "por Gina",
     // Logic Guide Quiz
     quizTitle: "Examen Final: Conviértete en Detective de Datos",
     startQuiz: "Comenzar Examen Final",
     nextQuestion: "Siguiente Pregunta",
     prevQuestion: "Pregunta Anterior",
     submitQuiz: "Enviar Respuestas",
     quizResultTitle: "Resultados del Examen",
     yourScore: "Tu Puntuación: {score}/{total}",
     quizPassed: "¡Felicidades, Detective! Te has ganado tu insignia.",
     quizFailed: "¡Buen intento! Repasa los conceptos e inténtalo de nuevo.",
     dataDetective: "Detective de Datos",
     shareAchievement: "Compartir Logro",
     tryAgain: "Intentar de Nuevo",
     question: "Pregunta {current} de {total}",
     quizQuestions: [
      {
        question: "¿Qué palabra clave de SQL es como la 'Grapadora Mágica' para conectar dos listas?",
        options: ["WHERE", "GROUP BY", "JOIN", "SELECT"],
        correctAnswer: 2
      },
      {
        question: "Para filtrar elementos individuales (los LEGOs crudos) antes de cualquier agrupación, ¿qué palabra clave usas?",
        options: ["HAVING", "WHERE", "GROUP BY", "ORDER BY"],
        correctAnswer: 1
      },
      {
        question: "Has agrupado tus datos en 'cestas' con GROUP BY. Ahora quieres filtrar las cestas mismas basándote en una función SUM(). ¿Qué palabra clave es tu 'lupa'?",
        options: ["WHERE", "FILTER", "JOIN", "HAVING"],
        correctAnswer: 3
      },
      {
        question: "¿Cuál es el objetivo principal de `GROUP BY`?",
        options: ["Ordenar los resultados finales", "Conectar dos tablas", "Crear 'cestas' de resumen a partir de filas individuales", "Filtrar filas individuales"],
        correctAnswer: 2
      }
    ],
  },
};