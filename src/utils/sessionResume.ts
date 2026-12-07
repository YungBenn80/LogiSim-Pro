import type {
  CrisisScenario,
  CsvTriageRow,
  DifficultyLevel,
  ModuleId,
  ScenarioOption,
} from '../types';

export const SESSION_STORAGE_KEY = 'logisim_pro_session_resume_v1';

export type LabTabId = 'inventory' | 'freight' | 'trade' | 'warehouse' | 'procurement' | 'excel_sql';
export type SapTabId = 'mm' | 'sd' | 'ewm' | 'tm' | 'drills';

export interface ActivityResumeSummary {
  module: Exclude<ModuleId, 'dashboard'>;
  moduleBadge: string;
  title: string;
  detail: string;
  inProgress: boolean;
  updatedAt: string;
}

export interface FoundationsWorkspace {
  tab: 'flow' | 'schedule' | 'glossary';
  selectedStageId: string;
}

export interface LabsWorkspace {
  activeLab: LabTabId;
  selectedIncotermCode: string;
  tradeDrillIdx: number;
  excelSqlSubMode: 'excel' | 'sql';
  activeExcelIdx: number;
  formulaInput: string;
  solvedExcel: Record<string, boolean>;
  activeSqlIdx: number;
  sqlInput: string;
  solvedSql: Record<string, boolean>;
}

export interface ScenariosWorkspace {
  simMode: 'scenarios' | 'shift';
  difficultyFilter: 'All' | DifficultyLevel;
  activeScenarioId: string | null;
  stageIdx: number;
  selectedOptionId: string | null;
  decisionOptionIds: string[];
  finished: boolean;
}

export interface ErpWorkspace {
  activeTab: 'queue' | 'csv';
  selectedOrderId: string;
  orderFeedback: Record<string, { chosen: string; correct: boolean }>;
  csvRows: CsvTriageRow[] | null;
  csvAnalyzed: boolean;
}

export interface SapWorkspace {
  activeTab: SapTabId;
  stepIdxByTrack: Record<string, number>;
  formValues: Record<string, Record<string, string>>;
  stepStatus: Record<string, { passed: boolean; message: string; docNo?: string }>;
  ticketPicks: Record<string, string>;
  examMode: boolean;
}

export interface InterviewsWorkspace {
  selectedRoleId: string;
  questionIdx: number;
  drafts: Record<string, string>;
  timedMode: boolean;
  timerPresetSecs: 90 | 180;
}

export interface ReadinessWorkspace {
  selectedWeek: 'all' | '1' | '2' | '3' | '4';
}

export interface SessionResumeState {
  version: number;
  activeModule: ModuleId;
  lastActivity: ActivityResumeSummary | null;
  scrollYByModule: Record<string, number>;
  foundations: FoundationsWorkspace;
  labs: LabsWorkspace;
  scenarios: ScenariosWorkspace;
  erp: ErpWorkspace;
  sap: SapWorkspace;
  interviews: InterviewsWorkspace;
  readiness: ReadinessWorkspace;
}

const VALID_MODULES: ReadonlySet<string> = new Set<ModuleId>([
  'dashboard',
  'foundations',
  'labs',
  'scenarios',
  'erp',
  'sap',
  'interviews',
  'readiness',
]);

const VALID_LAB_TABS: ReadonlySet<string> = new Set<LabTabId>([
  'inventory',
  'freight',
  'trade',
  'warehouse',
  'procurement',
  'excel_sql',
]);

const VALID_SAP_TABS: ReadonlySet<string> = new Set<SapTabId>(['mm', 'sd', 'ewm', 'tm', 'drills']);

export const DEFAULT_SESSION_RESUME_STATE: SessionResumeState = {
  version: 1,
  activeModule: 'dashboard',
  lastActivity: null,
  scrollYByModule: {},
  foundations: {
    tab: 'flow',
    selectedStageId: '',
  },
  labs: {
    activeLab: 'inventory',
    selectedIncotermCode: 'CIF',
    tradeDrillIdx: 0,
    excelSqlSubMode: 'excel',
    activeExcelIdx: 0,
    formulaInput: '=SUM(C2:C7)',
    solvedExcel: {},
    activeSqlIdx: 0,
    sqlInput:
      "SELECT po_id, supplier, lead_days FROM purchase_orders WHERE status = 'Delayed' ORDER BY lead_days DESC",
    solvedSql: {},
  },
  scenarios: {
    simMode: 'scenarios',
    difficultyFilter: 'All',
    activeScenarioId: null,
    stageIdx: 0,
    selectedOptionId: null,
    decisionOptionIds: [],
    finished: false,
  },
  erp: {
    activeTab: 'queue',
    selectedOrderId: '',
    orderFeedback: {},
    csvRows: null,
    csvAnalyzed: false,
  },
  sap: {
    activeTab: 'mm',
    stepIdxByTrack: { mm: 0, sd: 0, ewm: 0, tm: 0 },
    formValues: {},
    stepStatus: {},
    ticketPicks: {},
    examMode: false,
  },
  interviews: {
    selectedRoleId: '',
    questionIdx: 0,
    drafts: {},
    timedMode: false,
    timerPresetSecs: 90,
  },
  readiness: {
    selectedWeek: 'all',
  },
};

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function sanitizeSessionState(raw: unknown): SessionResumeState {
  if (!isPlainObject(raw)) {
    return DEFAULT_SESSION_RESUME_STATE;
  }

  const activeModule: ModuleId =
    typeof raw.activeModule === 'string' && VALID_MODULES.has(raw.activeModule)
      ? (raw.activeModule as ModuleId)
      : 'dashboard';

  const rawLast = isPlainObject(raw.lastActivity) ? raw.lastActivity : null;
  const lastActivity: ActivityResumeSummary | null =
    rawLast &&
    typeof rawLast.module === 'string' &&
    VALID_MODULES.has(rawLast.module) &&
    rawLast.module !== 'dashboard' &&
    typeof rawLast.title === 'string' &&
    rawLast.title.trim().length > 0
      ? {
          module: rawLast.module as Exclude<ModuleId, 'dashboard'>,
          moduleBadge: typeof rawLast.moduleBadge === 'string' ? rawLast.moduleBadge : 'Resume',
          title: rawLast.title,
          detail: typeof rawLast.detail === 'string' ? rawLast.detail : '',
          inProgress: Boolean(rawLast.inProgress),
          updatedAt:
            typeof rawLast.updatedAt === 'string' ? rawLast.updatedAt : new Date().toISOString(),
        }
      : null;

  const rawScroll = isPlainObject(raw.scrollYByModule) ? raw.scrollYByModule : {};
  const scrollYByModule: Record<string, number> = {};
  for (const [k, v] of Object.entries(rawScroll)) {
    if (VALID_MODULES.has(k) && typeof v === 'number' && Number.isFinite(v) && v >= 0) {
      scrollYByModule[k] = Math.round(v);
    }
  }

  const rawFoundations = isPlainObject(raw.foundations) ? raw.foundations : {};
  const foundationsTab =
    rawFoundations.tab === 'flow' ||
    rawFoundations.tab === 'schedule' ||
    rawFoundations.tab === 'glossary'
      ? rawFoundations.tab
      : 'flow';

  const rawLabs = isPlainObject(raw.labs) ? raw.labs : {};
  const activeLab: LabTabId =
    typeof rawLabs.activeLab === 'string' && VALID_LAB_TABS.has(rawLabs.activeLab)
      ? (rawLabs.activeLab as LabTabId)
      : 'inventory';

  const rawScenarios = isPlainObject(raw.scenarios) ? raw.scenarios : {};
  const rawErp = isPlainObject(raw.erp) ? raw.erp : {};
  const rawSap = isPlainObject(raw.sap) ? raw.sap : {};
  const rawInterviews = isPlainObject(raw.interviews) ? raw.interviews : {};
  const rawReadiness = isPlainObject(raw.readiness) ? raw.readiness : {};

  return {
    version: 1,
    activeModule,
    lastActivity,
    scrollYByModule,
    foundations: {
      tab: foundationsTab,
      selectedStageId:
        typeof rawFoundations.selectedStageId === 'string' ? rawFoundations.selectedStageId : '',
    },
    labs: {
      activeLab,
      selectedIncotermCode:
        typeof rawLabs.selectedIncotermCode === 'string' && rawLabs.selectedIncotermCode
          ? rawLabs.selectedIncotermCode
          : DEFAULT_SESSION_RESUME_STATE.labs.selectedIncotermCode,
      tradeDrillIdx:
        typeof rawLabs.tradeDrillIdx === 'number' && rawLabs.tradeDrillIdx >= 0
          ? Math.floor(rawLabs.tradeDrillIdx)
          : 0,
      excelSqlSubMode: rawLabs.excelSqlSubMode === 'sql' ? 'sql' : 'excel',
      activeExcelIdx:
        typeof rawLabs.activeExcelIdx === 'number' && rawLabs.activeExcelIdx >= 0
          ? Math.floor(rawLabs.activeExcelIdx)
          : 0,
      formulaInput:
        typeof rawLabs.formulaInput === 'string'
          ? rawLabs.formulaInput
          : DEFAULT_SESSION_RESUME_STATE.labs.formulaInput,
      solvedExcel: isPlainObject(rawLabs.solvedExcel)
        ? (rawLabs.solvedExcel as Record<string, boolean>)
        : {},
      activeSqlIdx:
        typeof rawLabs.activeSqlIdx === 'number' && rawLabs.activeSqlIdx >= 0
          ? Math.floor(rawLabs.activeSqlIdx)
          : 0,
      sqlInput:
        typeof rawLabs.sqlInput === 'string'
          ? rawLabs.sqlInput
          : DEFAULT_SESSION_RESUME_STATE.labs.sqlInput,
      solvedSql: isPlainObject(rawLabs.solvedSql)
        ? (rawLabs.solvedSql as Record<string, boolean>)
        : {},
    },
    scenarios: {
      simMode: rawScenarios.simMode === 'shift' ? 'shift' : 'scenarios',
      difficultyFilter:
        rawScenarios.difficultyFilter === 'Beginner' ||
        rawScenarios.difficultyFilter === 'Intermediate' ||
        rawScenarios.difficultyFilter === 'Managerial'
          ? rawScenarios.difficultyFilter
          : 'All',
      activeScenarioId:
        typeof rawScenarios.activeScenarioId === 'string' && rawScenarios.activeScenarioId
          ? rawScenarios.activeScenarioId
          : null,
      stageIdx:
        typeof rawScenarios.stageIdx === 'number' && rawScenarios.stageIdx >= 0
          ? Math.floor(rawScenarios.stageIdx)
          : 0,
      selectedOptionId:
        typeof rawScenarios.selectedOptionId === 'string' && rawScenarios.selectedOptionId
          ? rawScenarios.selectedOptionId
          : null,
      decisionOptionIds: Array.isArray(rawScenarios.decisionOptionIds)
        ? rawScenarios.decisionOptionIds.filter((id): id is string => typeof id === 'string')
        : [],
      finished: Boolean(rawScenarios.finished),
    },
    erp: {
      activeTab: rawErp.activeTab === 'csv' ? 'csv' : 'queue',
      selectedOrderId:
        typeof rawErp.selectedOrderId === 'string' ? rawErp.selectedOrderId : '',
      orderFeedback: isPlainObject(rawErp.orderFeedback)
        ? (rawErp.orderFeedback as Record<string, { chosen: string; correct: boolean }>)
        : {},
      csvRows: Array.isArray(rawErp.csvRows) ? (rawErp.csvRows as CsvTriageRow[]) : null,
      csvAnalyzed: Boolean(rawErp.csvAnalyzed),
    },
    sap: {
      activeTab:
        typeof rawSap.activeTab === 'string' && VALID_SAP_TABS.has(rawSap.activeTab)
          ? (rawSap.activeTab as SapTabId)
          : 'mm',
      stepIdxByTrack: isPlainObject(rawSap.stepIdxByTrack)
        ? {
            mm: 0,
            sd: 0,
            ewm: 0,
            tm: 0,
            ...(rawSap.stepIdxByTrack as Record<string, number>),
          }
        : { mm: 0, sd: 0, ewm: 0, tm: 0 },
      formValues: isPlainObject(rawSap.formValues)
        ? (rawSap.formValues as Record<string, Record<string, string>>)
        : {},
      stepStatus: isPlainObject(rawSap.stepStatus)
        ? (rawSap.stepStatus as Record<string, { passed: boolean; message: string; docNo?: string }>)
        : {},
      ticketPicks: isPlainObject(rawSap.ticketPicks)
        ? (rawSap.ticketPicks as Record<string, string>)
        : {},
      examMode: Boolean(rawSap.examMode),
    },
    interviews: {
      selectedRoleId:
        typeof rawInterviews.selectedRoleId === 'string' ? rawInterviews.selectedRoleId : '',
      questionIdx:
        typeof rawInterviews.questionIdx === 'number' && rawInterviews.questionIdx >= 0
          ? Math.floor(rawInterviews.questionIdx)
          : 0,
      drafts: isPlainObject(rawInterviews.drafts)
        ? (rawInterviews.drafts as Record<string, string>)
        : {},
      timedMode: Boolean(rawInterviews.timedMode),
      timerPresetSecs: rawInterviews.timerPresetSecs === 180 ? 180 : 90,
    },
    readiness: {
      selectedWeek:
        rawReadiness.selectedWeek === '1' ||
        rawReadiness.selectedWeek === '2' ||
        rawReadiness.selectedWeek === '3' ||
        rawReadiness.selectedWeek === '4'
          ? rawReadiness.selectedWeek
          : 'all',
    },
  };
}

export function loadSessionResumeState(): SessionResumeState {
  try {
    if (typeof window === 'undefined') return DEFAULT_SESSION_RESUME_STATE;
    const raw = window.localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return DEFAULT_SESSION_RESUME_STATE;
    return sanitizeSessionState(JSON.parse(raw));
  } catch {
    return DEFAULT_SESSION_RESUME_STATE;
  }
}

export function saveSessionResumeState(state: SessionResumeState): void {
  try {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function resolveLaunchModule(
  session: SessionResumeState,
  onboardingCompleted: boolean
): ModuleId {
  if (!onboardingCompleted && session.activeModule === 'dashboard') {
    return 'dashboard';
  }
  if (session.activeModule !== 'dashboard') {
    return session.activeModule;
  }
  return 'dashboard';
}

export function reconstructScenarioDecisions(
  scenario: CrisisScenario | null,
  decisionOptionIds: string[]
): { stageTitle: string; option: ScenarioOption }[] {
  if (!scenario || !Array.isArray(decisionOptionIds) || decisionOptionIds.length === 0) {
    return [];
  }
  const logs: { stageTitle: string; option: ScenarioOption }[] = [];
  for (let i = 0; i < decisionOptionIds.length && i < scenario.stages.length; i += 1) {
    const stage = scenario.stages[i];
    const opt = stage.options.find((o) => o.id === decisionOptionIds[i]);
    if (opt) {
      logs.push({ stageTitle: stage.stageTitle, option: opt });
    }
  }
  return logs;
}

export function clearModuleWorkspace(
  state: SessionResumeState,
  module: Exclude<ModuleId, 'dashboard'>
): SessionResumeState {
  const nextLastActivity =
    state.lastActivity?.module === module ? null : state.lastActivity;
  const nextScroll = { ...state.scrollYByModule };
  delete nextScroll[module];

  return {
    ...state,
    lastActivity: nextLastActivity,
    scrollYByModule: nextScroll,
    [module]: DEFAULT_SESSION_RESUME_STATE[module],
  };
}

export function formatRelativeResumeTime(isoTimestamp: string, nowMs = Date.now()): string {
  const parsed = Date.parse(isoTimestamp);
  if (!Number.isFinite(parsed)) return 'recently';
  const diffSec = Math.max(0, Math.floor((nowMs - parsed) / 1000));
  if (diffSec < 60) return 'just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays === 1) return 'yesterday';
  return `${diffDays}d ago`;
}
