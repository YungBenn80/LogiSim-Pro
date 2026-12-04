import type { ModuleId, UserProgressState } from '../types';

export const STORAGE_KEY = 'logisim_pro_progress_v1';

export const DEFAULT_PROGRESS_STATE: UserProgressState = {
  version: 1,
  xp: 0,
  onboardingCompleted: false,
  foundationsVisitedStages: [],
  glossaryBookmarked: [],
  completedFormulaQuizzes: {},
  completedTradeDrills: {},
  savedCalculations: [],
  completedScenarios: {},
  erpOrdersResolved: {},
  csvTriageCompleted: false,
  sapStepsCompleted: {},
  sapTicketsResolved: {},
  sapFlashBestScore: 0,
  interviewScores: {},
  roadmapDaysDone: [],
  aiSettings: {
    provider: 'offline',
    localBaseUrl: 'http://127.0.0.1:8080/v1',
    localModel: 'unsloth/qwen2.5-7b-instruct',
  },
};

export function loadProgressState(): UserProgressState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS_STATE;
    const parsed = JSON.parse(raw) as Partial<UserProgressState>;
    return {
      ...DEFAULT_PROGRESS_STATE,
      ...parsed,
      aiSettings: {
        ...DEFAULT_PROGRESS_STATE.aiSettings,
        ...(parsed.aiSettings ?? {}),
      },
    };
  } catch {
    return DEFAULT_PROGRESS_STATE;
  }
}

export function saveProgressState(state: UserProgressState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function getXpLevelInfo(xp: number): {
  level: number;
  title: string;
  currentLevelXp: number;
  nextLevelXp: number;
  progressPct: number;
} {
  const thresholds = [
    { level: 1, min: 0, title: 'Day-1 Trainee' },
    { level: 2, min: 200, title: 'Logistics Intern' },
    { level: 3, min: 500, title: 'Junior Coordinator' },
    { level: 4, min: 900, title: 'Operations Analyst' },
    { level: 5, min: 1400, title: 'SAP Logistics Specialist' },
    { level: 6, min: 2000, title: 'Supply Chain Lead' },
    { level: 7, min: 2800, title: 'Operations Director-Ready' },
  ];

  let active = thresholds[0];
  let next = thresholds[1];
  for (let i = 0; i < thresholds.length; i++) {
    if (xp >= thresholds[i].min) {
      active = thresholds[i];
      next = thresholds[i + 1] ?? {
        level: active.level + 1,
        min: active.min + 1000,
        title: active.title,
      };
    }
  }

  const span = Math.max(1, next.min - active.min);
  const progressPct = Math.min(100, Math.round(((xp - active.min) / span) * 100));

  return {
    level: active.level,
    title: active.title,
    currentLevelXp: xp - active.min,
    nextLevelXp: span,
    progressPct,
  };
}

export function resetModuleInState(
  state: UserProgressState,
  module: Exclude<ModuleId, 'dashboard'>
): UserProgressState {
  switch (module) {
    case 'foundations':
      return {
        ...state,
        foundationsVisitedStages: [],
        glossaryBookmarked: [],
      };
    case 'labs':
      return {
        ...state,
        completedFormulaQuizzes: {},
        completedTradeDrills: {},
        savedCalculations: [],
      };
    case 'scenarios':
      return {
        ...state,
        completedScenarios: {},
      };
    case 'erp':
      return {
        ...state,
        erpOrdersResolved: {},
        csvTriageCompleted: false,
      };
    case 'sap':
      return {
        ...state,
        sapStepsCompleted: {},
        sapTicketsResolved: {},
        sapFlashBestScore: 0,
      };
    case 'interviews':
      return {
        ...state,
        interviewScores: {},
      };
    case 'readiness':
      return {
        ...state,
        roadmapDaysDone: [],
      };
    default:
      return state;
  }
}

export function parseBackupJson(rawJson: string): UserProgressState | null {
  try {
    const parsed = JSON.parse(rawJson) as Partial<UserProgressState>;
    if (typeof parsed !== 'object' || parsed === null || typeof parsed.xp !== 'number') {
      return null;
    }
    return {
      ...DEFAULT_PROGRESS_STATE,
      ...parsed,
      aiSettings: {
        ...DEFAULT_PROGRESS_STATE.aiSettings,
        ...(parsed.aiSettings ?? {}),
      },
    };
  } catch {
    return null;
  }
}
