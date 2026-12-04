export type ModuleId =
  | 'dashboard'
  | 'foundations'
  | 'labs'
  | 'scenarios'
  | 'erp'
  | 'sap'
  | 'interviews'
  | 'readiness';

export type DifficultyLevel = 'Beginner' | 'Intermediate' | 'Managerial';

export type CompetencyKey =
  | 'foundations'
  | 'inventory'
  | 'transportation'
  | 'warehousing'
  | 'procurement'
  | 'globalTrade'
  | 'analytics'
  | 'sap';

export interface GlossaryEntry {
  id: string;
  term: string;
  fullName: string;
  category:
    | 'Inventory'
    | 'Transportation'
    | 'Global Trade'
    | 'Warehousing'
    | 'Procurement'
    | 'SAP S/4HANA'
    | 'Metrics & KPIs'
    | 'Documents';
  definition: string;
  whyItMatters: string;
  example: string;
}

export interface SupplyChainStage {
  id: string;
  order: number;
  title: string;
  shortLabel: string;
  actors: string[];
  documentsOut: string[];
  coordinatorActions: string[];
  commonFailures: string[];
  keyMetrics: string[];
  summary: string;
}

export interface DailyScheduleSlot {
  id: string;
  time: string;
  title: string;
  system: string;
  description: string;
  deliverable: string;
  glossaryTerms: string[];
}

export interface FormulaQuiz {
  id: string;
  labId: 'inventory' | 'freight' | 'trade' | 'warehouse' | 'procurement';
  question: string;
  hint: string;
  options: string[];
  correctIndex: number;
  mentorBreakdown: string;
  formulaUsed: string;
}

export interface IncotermSpec {
  code: string;
  name: string;
  mode: 'Any Mode' | 'Sea & Inland Waterway';
  costTransferStep: number; // 0..10 scale from Seller Factory to Buyer Warehouse
  riskTransferStep: number; // 0..10 scale
  sellerDuties: string;
  buyerDuties: string;
  exportClearance: 'Seller' | 'Buyer';
  importClearance: 'Seller' | 'Buyer';
  insuranceObligation: string;
  beginnerTip: string;
  commonTrap: string;
}

export interface TradeDocDrill {
  id: string;
  title: string;
  docType: 'Commercial Invoice' | 'Bill of Lading' | 'Packing List';
  fields: { label: string; value: string; fieldKey: string }[];
  referenceNote: string;
  errorFieldKey: string;
  hint: string;
  explanation: string;
}

export interface ScenarioKpiDelta {
  costImpact: number; // dollars (positive = cost saved or negative = extra cost)
  otifDelta: number; // percentage points
  leadTimeDelta: number; // days (negative = faster, positive = slower)
  complianceRisk: number; // points (positive = higher risk, negative = lower risk)
}

export interface ScenarioOption {
  id: string;
  label: string;
  rationaleTag: string;
  kpiDelta: ScenarioKpiDelta;
  quality: 'optimal' | 'acceptable' | 'risky';
  outcomeSummary: string;
  mentorExplanation: string;
  nextStageIndex?: number;
}

export interface ScenarioDocument {
  type: 'email' | 'erp' | 'shippingDoc';
  title: string;
  subtitle: string;
  fields: { label: string; value: string; highlight?: 'normal' | 'warning' | 'critical' }[];
  body?: string;
}

export interface ScenarioStage {
  stageTitle: string;
  situationBrief: string;
  hint: string;
  documents: ScenarioDocument[];
  options: ScenarioOption[];
}

export interface CrisisScenario {
  id: string;
  number: number;
  title: string;
  difficulty: DifficultyLevel;
  competency: CompetencyKey;
  domain: string;
  estimatedMinutes: number;
  summary: string;
  glossaryTerms: string[];
  baselineKpis: {
    otif: number;
    leadTimeDays: number;
    complianceRisk: number;
    budgetReserve: number;
  };
  stages: ScenarioStage[];
  keyTakeaway: string;
}

export interface ErpOrderRecord {
  orderId: string;
  customer: string;
  origin: string;
  destination: string;
  incoterm: string;
  hsCode: string;
  weightKg: number;
  maxContainerKg: number;
  cubeM3: number;
  maxCubeM3: number;
  orderValueUsd: number;
  creditLimitUsd: number;
  creditStatus: 'Approved' | 'Over Limit' | 'Hold';
  shipDate: string;
  expectedAction: 'release' | 'hold_incoterm' | 'hold_weight_cube' | 'hold_hs_code' | 'hold_credit';
  hint: string;
  explanation: string;
}

export interface CsvTriageRow {
  rowId: string;
  sku: string;
  description: string;
  annualDemand: number;
  unitCost: number;
  leadTimeDays: number;
  dailyDemandStdDev: number;
  issueType: 'clean' | 'duplicate' | 'negative_lead_time' | 'demand_outlier' | 'missing_cost';
  fixedValues?: {
    annualDemand?: number;
    unitCost?: number;
    leadTimeDays?: number;
  };
  issueDescription: string;
}

export interface SapWorkflowStep {
  id: string;
  tcode: string;
  title: string;
  fioriApp: string;
  purpose: string;
  beginnerNote: string;
  fields: {
    key: string;
    label: string;
    placeholder: string;
    options?: string[];
    expectedValue: string;
    helperText: string;
  }[];
  docOutputPrefix: string;
  hint: string;
  mentorBreakdown: string;
}

export interface SapTrack {
  id: 'mm' | 'sd' | 'ewm' | 'tm';
  name: string;
  fullName: string;
  description: string;
  stockOrStatusConcepts: { label: string; detail: string }[];
  steps: SapWorkflowStep[];
}

export interface SapFlashCard {
  id: string;
  tcode: string;
  module: 'MM' | 'SD' | 'EWM' | 'TM';
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface SapErrorTicket {
  id: string;
  ticketNumber: string;
  tcode: string;
  module: 'MM' | 'SD' | 'EWM' | 'TM';
  errorCode: string;
  symptom: string;
  screenData: { label: string; value: string }[];
  hint: string;
  options: {
    id: string;
    label: string;
    isCorrect: boolean;
    mentorFeedback: string;
  }[];
}

export interface InterviewQuestion {
  id: string;
  roleId: string;
  type: 'Behavioral (STAR)' | 'Technical Math' | 'SAP Workflow' | 'Rapid-Fire';
  prompt: string;
  hint: string;
  starTemplate?: {
    situation: string;
    task: string;
    action: string;
    result: string;
  };
  keyConcepts: string[];
  modelAnswer: string;
  rubricNotes: string;
}

export interface InterviewRole {
  id: string;
  title: string;
  level: string;
  focusAreas: string[];
  summary: string;
  questions: InterviewQuestion[];
}

export interface RoadmapTask {
  day: number;
  week: 1 | 2 | 3 | 4;
  title: string;
  competency: CompetencyKey;
  moduleTarget: ModuleId;
  durationMins: number;
  description: string;
}

export interface AIMentorSettings {
  provider: 'offline' | 'local' | 'gemini';
  localBaseUrl: string;
  localModel: string;
}

export interface SavedCalculation {
  id: string;
  lab: string;
  title: string;
  summary: string;
  createdAt: string;
}

export interface UserProgressState {
  version: number;
  xp: number;
  onboardingCompleted: boolean;
  foundationsVisitedStages: string[];
  glossaryBookmarked: string[];
  completedFormulaQuizzes: Record<string, boolean>;
  completedTradeDrills: Record<string, boolean>;
  savedCalculations: SavedCalculation[];
  completedScenarios: Record<
    string,
    {
      score: number;
      rating: 'Director-Ready' | 'Solid Operator' | 'Needs Coaching';
      completedAt: string;
    }
  >;
  erpOrdersResolved: Record<string, boolean>;
  csvTriageCompleted: boolean;
  sapStepsCompleted: Record<string, boolean>;
  sapTicketsResolved: Record<string, boolean>;
  sapFlashBestScore: number;
  interviewScores: Record<string, number>;
  roadmapDaysDone: number[];
  aiSettings: AIMentorSettings;
}
