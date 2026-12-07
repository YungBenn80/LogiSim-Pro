import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type {
  AIMentorSettings,
  CompetencyKey,
  GlossaryEntry,
  ModuleId,
  SavedCalculation,
  UserProgressState,
} from '../types';
import {
  DEFAULT_PROGRESS_STATE,
  getXpLevelInfo,
  loadProgressState,
  parseBackupJson,
  resetModuleInState,
  saveProgressState,
} from '../utils/storage';
import { calculateReadinessMetrics, type ReadinessBreakdown } from '../utils/mentorEngine';
import { SUPPLY_CHAIN_STAGES } from '../data/foundations';
import { FORMULA_QUIZZES, TRADE_DOC_DRILLS } from '../data/labs';
import { ALL_SCENARIOS } from '../data/scenarios';
import { ERP_ORDER_QUEUE } from '../data/erpSandbox';
import { SAP_ERROR_TICKETS, SAP_TRACKS } from '../data/sapLab';
import { INTERVIEW_ROLES } from '../data/interviews';
import { ROADMAP_30_DAYS } from '../data/roadmap';
import { findGlossaryEntry } from '../data/glossary';
import {
  clearModuleWorkspace,
  DEFAULT_SESSION_RESUME_STATE,
  loadSessionResumeState,
  resolveLaunchModule,
  saveSessionResumeState,
  type ActivityResumeSummary,
  type SessionResumeState,
} from '../utils/sessionResume';

type WorkspaceModuleKey =
  | 'foundations'
  | 'labs'
  | 'scenarios'
  | 'erp'
  | 'sap'
  | 'interviews'
  | 'readiness';

interface AppContextValue {
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  activeModule: ModuleId;
  setActiveModule: (module: ModuleId) => void;
  foundationsTab: 'flow' | 'schedule' | 'glossary';
  setFoundationsTab: (tab: 'flow' | 'schedule' | 'glossary') => void;
  openGlossaryDirectory: () => void;
  progress: UserProgressState;
  readiness: ReadinessBreakdown;
  xpInfo: ReturnType<typeof getXpLevelInfo>;
  activeGlossaryEntry: GlossaryEntry | null;
  openGlossaryByTerm: (termOrId: string) => void;
  closeGlossaryModal: () => void;
  aiModalOpen: boolean;
  setAiModalOpen: (open: boolean) => void;
  aiPresetPrompt: string;
  openAiMentorWithPrompt: (prompt: string) => void;
  exportModalOpen: boolean;
  setExportModalOpen: (open: boolean) => void;
  commandPaletteOpen: boolean;
  setCommandPaletteOpen: (open: boolean) => void;
  pendingScenarioId: string | null;
  setPendingScenarioId: (id: string | null) => void;
  pendingLabTab: 'inventory' | 'freight' | 'trade' | 'warehouse' | 'procurement' | 'excel_sql' | null;
  setPendingLabTab: (tab: 'inventory' | 'freight' | 'trade' | 'warehouse' | 'procurement' | 'excel_sql' | null) => void;
  pendingSapTab: 'workflows' | 'flashcards' | 'tickets' | null;
  setPendingSapTab: (tab: 'workflows' | 'flashcards' | 'tickets' | null) => void;
  awardBonusXp: (amount: number) => void;
  tourOpen: boolean;
  setTourOpen: (open: boolean) => void;
  completeOnboarding: () => void;
  markFoundationStageVisited: (stageId: string) => void;
  toggleGlossaryBookmark: (entryId: string) => void;
  recordFormulaQuiz: (quizId: string, passed: boolean) => void;
  recordTradeDrill: (drillId: string, passed: boolean) => void;
  addSavedCalculation: (calc: Omit<SavedCalculation, 'id' | 'createdAt'>) => void;
  deleteSavedCalculation: (id: string) => void;
  recordScenarioCompletion: (
    scenarioId: string,
    score: number,
    rating: 'Director-Ready' | 'Solid Operator' | 'Needs Coaching'
  ) => void;
  recordErpOrderResult: (orderId: string, correct: boolean) => void;
  markCsvTriageCompleted: () => void;
  recordSapStepCompleted: (stepId: string) => void;
  recordSapTicketResolved: (ticketId: string) => void;
  recordSapFlashScore: (score: number) => void;
  recordInterviewScore: (questionId: string, score: number) => void;
  toggleRoadmapDay: (day: number) => void;
  updateAiSettings: (settings: AIMentorSettings) => void;
  resetModule: (module: Exclude<ModuleId, 'dashboard'>) => void;
  resetAllProgress: () => void;
  importProgressJson: (jsonStr: string) => boolean;
  exportProgressJson: () => string;
  sessionResume: SessionResumeState;
  resumedOnLaunch: ActivityResumeSummary | null;
  dismissResumedBanner: () => void;
  updateModuleWorkspace: <K extends WorkspaceModuleKey>(
    module: K,
    patch: Partial<SessionResumeState[K]>
  ) => void;
  setLastActivity: (activity: Omit<ActivityResumeSummary, 'updatedAt'>) => void;
  saveModuleScrollY: (module: ModuleId, scrollY: number) => void;
  resumeLastActivity: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

const SCENARIOS_BY_COMPETENCY: Record<CompetencyKey, string[]> = {
  foundations: [],
  inventory: [],
  transportation: [],
  warehousing: [],
  procurement: [],
  globalTrade: [],
  analytics: [],
  sap: [],
};
for (const scn of ALL_SCENARIOS) {
  SCENARIOS_BY_COMPETENCY[scn.competency].push(scn.id);
}

const TOTAL_SAP_STEPS = SAP_TRACKS.reduce((sum, t) => sum + t.steps.length, 0);
const TOTAL_INTERVIEW_QUESTIONS = INTERVIEW_ROLES.reduce((sum, r) => sum + r.questions.length, 0);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      const saved = window.localStorage.getItem('logisim_pro_theme_v1');
      if (saved === 'dark' || saved === 'light') return saved;
    } catch {
      // ignore storage errors
    }
    return 'light';
  });

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', theme === 'dark');
    root.style.colorScheme = theme;
    try {
      window.localStorage.setItem('logisim_pro_theme_v1', theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  const toggleTheme = () => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));

  const [progress, setProgress] = useState<UserProgressState>(() => loadProgressState());
  const [sessionResume, setSessionResume] = useState<SessionResumeState>(() =>
    loadSessionResumeState()
  );

  const [activeModule, setActiveModuleState] = useState<ModuleId>(() => {
    const initialProgress = loadProgressState();
    const initialSession = loadSessionResumeState();
    return resolveLaunchModule(initialSession, initialProgress.onboardingCompleted);
  });

  const [resumedOnLaunch, setResumedOnLaunch] = useState<ActivityResumeSummary | null>(() => {
    const initialProgress = loadProgressState();
    const initialSession = loadSessionResumeState();
    const launchModule = resolveLaunchModule(initialSession, initialProgress.onboardingCompleted);
    if (launchModule === 'dashboard') return null;
    if (initialSession.lastActivity && initialSession.lastActivity.module === launchModule) {
      return initialSession.lastActivity;
    }
    return {
      module: launchModule,
      moduleBadge: 'Resumed Session',
      title: `Returned to ${launchModule.charAt(0).toUpperCase()}${launchModule.slice(1)}`,
      detail: 'Picked up right where you left off',
      inProgress: true,
      updatedAt: new Date().toISOString(),
    };
  });

  const [foundationsTab, setFoundationsTabState] = useState<'flow' | 'schedule' | 'glossary'>(
    () => loadSessionResumeState().foundations.tab
  );
  const [activeGlossaryEntry, setActiveGlossaryEntry] = useState<GlossaryEntry | null>(null);
  const [aiModalOpen, setAiModalOpen] = useState(false);
  const [aiPresetPrompt, setAiPresetPrompt] = useState('');
  const [exportModalOpen, setExportModalOpen] = useState(false);
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [pendingScenarioId, setPendingScenarioId] = useState<string | null>(null);
  const [pendingLabTab, setPendingLabTab] = useState<
    'inventory' | 'freight' | 'trade' | 'warehouse' | 'procurement' | 'excel_sql' | null
  >(null);
  const [pendingSapTab, setPendingSapTab] = useState<'workflows' | 'flashcards' | 'tickets' | null>(null);

  const [tourOpen, setTourOpen] = useState<boolean>(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get('autostart') === '1') return false;
    } catch {
      // ignore
    }
    const initial = loadProgressState();
    return !initial.onboardingCompleted;
  });

  useEffect(() => {
    saveProgressState(progress);
  }, [progress]);

  useEffect(() => {
    saveSessionResumeState(sessionResume);
  }, [sessionResume]);

  const setActiveModule = useCallback((module: ModuleId) => {
    setActiveModuleState(module);
    setResumedOnLaunch(null);
    setSessionResume((prev) =>
      prev.activeModule === module ? prev : { ...prev, activeModule: module }
    );
  }, []);

  const setFoundationsTab = useCallback((tab: 'flow' | 'schedule' | 'glossary') => {
    setFoundationsTabState(tab);
    setSessionResume((prev) =>
      prev.foundations.tab === tab
        ? prev
        : { ...prev, foundations: { ...prev.foundations, tab } }
    );
  }, []);

  const dismissResumedBanner = useCallback(() => setResumedOnLaunch(null), []);

  const updateModuleWorkspace = useCallback(
    <K extends WorkspaceModuleKey>(module: K, patch: Partial<SessionResumeState[K]>) => {
      setSessionResume((prev) => {
        const current = prev[module];
        let changed = false;
        for (const [k, v] of Object.entries(patch)) {
          if ((current as unknown as Record<string, unknown>)[k] !== v) {
            changed = true;
            break;
          }
        }
        if (!changed) return prev;
        return {
          ...prev,
          [module]: {
            ...current,
            ...patch,
          },
        };
      });
    },
    []
  );

  const setLastActivity = useCallback((activity: Omit<ActivityResumeSummary, 'updatedAt'>) => {
    setSessionResume((prev) => {
      const cur = prev.lastActivity;
      if (
        cur &&
        cur.module === activity.module &&
        cur.moduleBadge === activity.moduleBadge &&
        cur.title === activity.title &&
        cur.detail === activity.detail &&
        cur.inProgress === activity.inProgress
      ) {
        return prev;
      }
      return {
        ...prev,
        lastActivity: {
          ...activity,
          updatedAt: new Date().toISOString(),
        },
      };
    });
  }, []);

  const saveModuleScrollY = useCallback((module: ModuleId, scrollY: number) => {
    const rounded = Math.max(0, Math.round(scrollY));
    setSessionResume((prev) => {
      if (prev.scrollYByModule[module] === rounded) return prev;
      return {
        ...prev,
        scrollYByModule: {
          ...prev.scrollYByModule,
          [module]: rounded,
        },
      };
    });
  }, []);

  const resumeLastActivity = useCallback(() => {
    setSessionResume((prev) => {
      if (!prev.lastActivity) return prev;
      setActiveModuleState(prev.lastActivity.module);
      setResumedOnLaunch(null);
      return prev.activeModule === prev.lastActivity.module
        ? prev
        : { ...prev, activeModule: prev.lastActivity.module };
    });
  }, []);

  const readiness = useMemo(
    () =>
      calculateReadinessMetrics(progress, {
        foundationsStages: SUPPLY_CHAIN_STAGES.length,
        formulaQuizzes: FORMULA_QUIZZES.length,
        tradeDrills: TRADE_DOC_DRILLS.length,
        scenariosByCompetency: SCENARIOS_BY_COMPETENCY,
        erpOrders: ERP_ORDER_QUEUE.length,
        sapSteps: TOTAL_SAP_STEPS,
        sapTickets: SAP_ERROR_TICKETS.length,
        interviewQuestions: TOTAL_INTERVIEW_QUESTIONS,
        roadmapDays: ROADMAP_30_DAYS.length,
      }),
    [progress]
  );

  const xpInfo = useMemo(() => getXpLevelInfo(progress.xp), [progress.xp]);

  const openGlossaryByTerm = (termOrId: string) => {
    const match = findGlossaryEntry(termOrId) ?? null;
    if (match) setActiveGlossaryEntry(match);
  };

  const closeGlossaryModal = () => setActiveGlossaryEntry(null);

  const openGlossaryDirectory = () => {
    setFoundationsTab('glossary');
    setActiveModule('foundations');
  };

  const openAiMentorWithPrompt = (prompt: string) => {
    setAiPresetPrompt(prompt);
    setAiModalOpen(true);
  };

  const completeOnboarding = () => {
    setTourOpen(false);
    setProgress((prev) => ({
      ...prev,
      onboardingCompleted: true,
      xp: prev.onboardingCompleted ? prev.xp : prev.xp + 25,
    }));
  };

  const markFoundationStageVisited = (stageId: string) => {
    setProgress((prev) => {
      if (prev.foundationsVisitedStages.includes(stageId)) return prev;
      return {
        ...prev,
        foundationsVisitedStages: [...prev.foundationsVisitedStages, stageId],
        xp: prev.xp + 20,
      };
    });
  };

  const toggleGlossaryBookmark = (entryId: string) => {
    setProgress((prev) => {
      const exists = prev.glossaryBookmarked.includes(entryId);
      return {
        ...prev,
        glossaryBookmarked: exists
          ? prev.glossaryBookmarked.filter((id) => id !== entryId)
          : [...prev.glossaryBookmarked, entryId],
        xp: exists ? prev.xp : prev.xp + 5,
      };
    });
  };

  const recordFormulaQuiz = (quizId: string, passed: boolean) => {
    setProgress((prev) => {
      const alreadyPassed = prev.completedFormulaQuizzes[quizId] === true;
      return {
        ...prev,
        completedFormulaQuizzes: {
          ...prev.completedFormulaQuizzes,
          [quizId]: alreadyPassed || passed,
        },
        xp: passed && !alreadyPassed ? prev.xp + 30 : prev.xp,
      };
    });
  };

  const recordTradeDrill = (drillId: string, passed: boolean) => {
    setProgress((prev) => {
      const alreadyPassed = prev.completedTradeDrills[drillId] === true;
      return {
        ...prev,
        completedTradeDrills: {
          ...prev.completedTradeDrills,
          [drillId]: alreadyPassed || passed,
        },
        xp: passed && !alreadyPassed ? prev.xp + 35 : prev.xp,
      };
    });
  };

  const addSavedCalculation = (calc: Omit<SavedCalculation, 'id' | 'createdAt'>) => {
    const newItem: SavedCalculation = {
      ...calc,
      id: `calc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      createdAt: new Date().toISOString(),
    };
    setProgress((prev) => ({
      ...prev,
      savedCalculations: [newItem, ...prev.savedCalculations].slice(0, 25),
      xp: prev.xp + 10,
    }));
  };

  const deleteSavedCalculation = (id: string) => {
    setProgress((prev) => ({
      ...prev,
      savedCalculations: prev.savedCalculations.filter((c) => c.id !== id),
    }));
  };

  const recordScenarioCompletion = (
    scenarioId: string,
    score: number,
    rating: 'Director-Ready' | 'Solid Operator' | 'Needs Coaching'
  ) => {
    setProgress((prev) => {
      const existing = prev.completedScenarios[scenarioId];
      const bestScore = Math.max(existing?.score ?? 0, score);
      const earnedXp = existing ? (score > existing.score ? 25 : 0) : 75;
      return {
        ...prev,
        completedScenarios: {
          ...prev.completedScenarios,
          [scenarioId]: {
            score: bestScore,
            rating: score >= (existing?.score ?? 0) ? rating : existing.rating,
            completedAt: new Date().toISOString(),
          },
        },
        xp: prev.xp + earnedXp,
      };
    });
  };

  const recordErpOrderResult = (orderId: string, correct: boolean) => {
    setProgress((prev) => {
      const alreadyCorrect = prev.erpOrdersResolved[orderId] === true;
      return {
        ...prev,
        erpOrdersResolved: {
          ...prev.erpOrdersResolved,
          [orderId]: alreadyCorrect || correct,
        },
        xp: correct && !alreadyCorrect ? prev.xp + 15 : prev.xp,
      };
    });
  };

  const markCsvTriageCompleted = () => {
    setProgress((prev) => ({
      ...prev,
      csvTriageCompleted: true,
      xp: prev.csvTriageCompleted ? prev.xp : prev.xp + 80,
    }));
  };

  const recordSapStepCompleted = (stepId: string) => {
    setProgress((prev) => {
      if (prev.sapStepsCompleted[stepId]) return prev;
      return {
        ...prev,
        sapStepsCompleted: { ...prev.sapStepsCompleted, [stepId]: true },
        xp: prev.xp + 35,
      };
    });
  };

  const recordSapTicketResolved = (ticketId: string) => {
    setProgress((prev) => {
      if (prev.sapTicketsResolved[ticketId]) return prev;
      return {
        ...prev,
        sapTicketsResolved: { ...prev.sapTicketsResolved, [ticketId]: true },
        xp: prev.xp + 40,
      };
    });
  };

  const recordSapFlashScore = (score: number) => {
    setProgress((prev) => ({
      ...prev,
      sapFlashBestScore: Math.max(prev.sapFlashBestScore, score),
      xp: score > prev.sapFlashBestScore ? prev.xp + 30 : prev.xp,
    }));
  };

  const recordInterviewScore = (questionId: string, score: number) => {
    setProgress((prev) => {
      const prevScore = prev.interviewScores[questionId] ?? 0;
      const gained = prevScore === 0 ? 45 : score > prevScore ? 15 : 0;
      return {
        ...prev,
        interviewScores: {
          ...prev.interviewScores,
          [questionId]: Math.max(prevScore, score),
        },
        xp: prev.xp + gained,
      };
    });
  };

  const toggleRoadmapDay = (day: number) => {
    setProgress((prev) => {
      const exists = prev.roadmapDaysDone.includes(day);
      return {
        ...prev,
        roadmapDaysDone: exists
          ? prev.roadmapDaysDone.filter((d) => d !== day)
          : [...prev.roadmapDaysDone, day].sort((a, b) => a - b),
        xp: exists ? prev.xp : prev.xp + 15,
      };
    });
  };

  const updateAiSettings = (aiSettings: AIMentorSettings) => {
    setProgress((prev) => ({ ...prev, aiSettings }));
  };

  const resetModule = (module: Exclude<ModuleId, 'dashboard'>) => {
    setProgress((prev) => resetModuleInState(prev, module));
    setSessionResume((prev) => clearModuleWorkspace(prev, module));
  };

  const resetAllProgress = () => {
    setProgress({ ...DEFAULT_PROGRESS_STATE, onboardingCompleted: true });
    setSessionResume({ ...DEFAULT_SESSION_RESUME_STATE, activeModule: 'dashboard' });
    setActiveModuleState('dashboard');
    setResumedOnLaunch(null);
  };

  const importProgressJson = (jsonStr: string): boolean => {
    const parsed = parseBackupJson(jsonStr);
    if (!parsed) return false;
    setProgress(parsed);
    return true;
  };

  const awardBonusXp = (amount: number) => {
    if (amount <= 0) return;
    setProgress((prev) => ({ ...prev, xp: prev.xp + amount }));
  };

  const exportProgressJson = () => JSON.stringify(progress, null, 2);

  return (
    <AppContext.Provider
      value={{
        theme,
        toggleTheme,
        activeModule,
        setActiveModule,
        foundationsTab,
        setFoundationsTab,
        openGlossaryDirectory,
        progress,
        readiness,
        xpInfo,
        activeGlossaryEntry,
        openGlossaryByTerm,
        closeGlossaryModal,
        aiModalOpen,
        setAiModalOpen,
        aiPresetPrompt,
        openAiMentorWithPrompt,
        exportModalOpen,
        setExportModalOpen,
        commandPaletteOpen,
        setCommandPaletteOpen,
        pendingScenarioId,
        setPendingScenarioId,
        pendingLabTab,
        setPendingLabTab,
        pendingSapTab,
        setPendingSapTab,
        awardBonusXp,
        tourOpen,
        setTourOpen,
        completeOnboarding,
        markFoundationStageVisited,
        toggleGlossaryBookmark,
        recordFormulaQuiz,
        recordTradeDrill,
        addSavedCalculation,
        deleteSavedCalculation,
        recordScenarioCompletion,
        recordErpOrderResult,
        markCsvTriageCompleted,
        recordSapStepCompleted,
        recordSapTicketResolved,
        recordSapFlashScore,
        recordInterviewScore,
        toggleRoadmapDay,
        updateAiSettings,
        resetModule,
        resetAllProgress,
        importProgressJson,
        exportProgressJson,
        sessionResume,
        resumedOnLaunch,
        dismissResumedBanner,
        updateModuleWorkspace,
        setLastActivity,
        saveModuleScrollY,
        resumeLastActivity,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
