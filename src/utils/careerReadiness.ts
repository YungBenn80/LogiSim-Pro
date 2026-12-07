import { SUPPLY_CHAIN_STAGES } from '../data/foundations';
import { FORMULA_QUIZZES, TRADE_DOC_DRILLS } from '../data/labs';
import { ALL_SCENARIOS } from '../data/scenarios';
import { ERP_ORDER_QUEUE } from '../data/erpSandbox';
import { SAP_ERROR_TICKETS, SAP_TRACKS } from '../data/sapLab';
import { INTERVIEW_ROLES } from '../data/interviews';
import { ROADMAP_30_DAYS } from '../data/roadmap';
import type { DifficultyLevel, ModuleId, UserProgressState } from '../types';

export type ModuleStatus = 'Completed' | 'In Progress' | 'Not Started';

export interface ModuleProgressSummary {
  id: Exclude<ModuleId, 'dashboard'>;
  code: string;
  title: string;
  completedCount: number;
  totalCount: number;
  unitLabel: string;
  pct: number;
  status: ModuleStatus;
}

export interface CrisisTierSummary {
  tier: DifficultyLevel;
  solvedCount: number;
  totalCount: number;
  pct: number;
  directorReadyCount: number;
  averageScore: number | null;
}

export interface CareerReadinessDashboardData {
  overallReadinessPct: number;
  modulesAvgPct: number;
  completedModulesCount: number;
  inProgressModulesCount: number;
  totalModulesCount: number;
  crisisSolvedCount: number;
  crisisTotalCount: number;
  crisisPct: number;
  directorReadyCount: number;
  averageCrisisScore: number | null;
  modules: ModuleProgressSummary[];
  crisisTiers: CrisisTierSummary[];
  nextUnsolvedCrisis: {
    id: string;
    number: number;
    title: string;
    difficulty: DifficultyLevel;
  } | null;
}

function toPct(done: number, total: number): number {
  if (total <= 0) return 0;
  return Math.max(0, Math.min(100, Math.round((done / total) * 100)));
}

function getStatus(done: number, total: number): ModuleStatus {
  if (total > 0 && done >= total) return 'Completed';
  if (done > 0) return 'In Progress';
  return 'Not Started';
}

/**
 * Pure SVG radial stroke geometry helper with strict [0, 100] clamping.
 */
export function computeRadialArc(pct: number, radius: number): {
  circumference: number;
  dashOffset: number;
} {
  const clamped = Math.max(0, Math.min(100, pct));
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - clamped / 100);
  return { circumference, dashOffset };
}

/**
 * Computes real-time radial progress, module completion breakdowns, and
 * crisis scenario tier mastery from persisted learner progress.
 */
export function computeCareerReadinessDashboard(
  progress: UserProgressState,
  overallReadinessScore: number
): CareerReadinessDashboardData {
  // 1. Module 0: Foundations (5 end-to-end stages)
  const foundationsTotal = SUPPLY_CHAIN_STAGES.length;
  const foundationsDone = Math.min(
    foundationsTotal,
    new Set(progress.foundationsVisitedStages).size
  );

  // 2. Module A: Formula Labs (15 quizzes + 3 trade document drills)
  const labsTotal = FORMULA_QUIZZES.length + TRADE_DOC_DRILLS.length;
  const labsDone = Math.min(
    labsTotal,
    Object.values(progress.completedFormulaQuizzes).filter(Boolean).length +
      Object.values(progress.completedTradeDrills).filter(Boolean).length
  );

  // 3. Module B: 20 Crisis Scenarios
  const crisisTotalCount = ALL_SCENARIOS.length;
  const solvedScenarioIds = new Set(Object.keys(progress.completedScenarios));
  const crisisSolvedCount = ALL_SCENARIOS.filter((s) => solvedScenarioIds.has(s.id)).length;

  // 4. Module C: ERP / WMS / TMS (20 orders + 1 CSV triage lab)
  const erpTotal = ERP_ORDER_QUEUE.length + 1;
  const erpDone = Math.min(
    erpTotal,
    Object.values(progress.erpOrdersResolved).filter(Boolean).length +
      (progress.csvTriageCompleted ? 1 : 0)
  );

  // 5. Module D: SAP S/4HANA (14 transaction steps + 4 support tickets)
  const sapStepsTotal = SAP_TRACKS.reduce((sum, track) => sum + track.steps.length, 0);
  const sapTotal = sapStepsTotal + SAP_ERROR_TICKETS.length;
  const sapDone = Math.min(
    sapTotal,
    Object.values(progress.sapStepsCompleted).filter(Boolean).length +
      Object.values(progress.sapTicketsResolved).filter(Boolean).length
  );

  // 6. Module E: Mock Interviews (15 questions across 5 roles)
  const interviewsTotal = INTERVIEW_ROLES.reduce((sum, role) => sum + role.questions.length, 0);
  const interviewsDone = Math.min(
    interviewsTotal,
    Object.keys(progress.interviewScores).length
  );

  // 7. Module F: 30-Day Study Plan
  const roadmapTotal = ROADMAP_30_DAYS.length;
  const roadmapDone = Math.min(roadmapTotal, new Set(progress.roadmapDaysDone).size);

  const modules: ModuleProgressSummary[] = [
    {
      id: 'foundations',
      code: 'Module 0',
      title: 'Day-1 Foundations',
      completedCount: foundationsDone,
      totalCount: foundationsTotal,
      unitLabel: 'stages',
      pct: toPct(foundationsDone, foundationsTotal),
      status: getStatus(foundationsDone, foundationsTotal),
    },
    {
      id: 'labs',
      code: 'Module A',
      title: 'Formula & Trade Labs',
      completedCount: labsDone,
      totalCount: labsTotal,
      unitLabel: 'drills',
      pct: toPct(labsDone, labsTotal),
      status: getStatus(labsDone, labsTotal),
    },
    {
      id: 'scenarios',
      code: 'Module B',
      title: 'Crisis Simulator',
      completedCount: crisisSolvedCount,
      totalCount: crisisTotalCount,
      unitLabel: 'cases',
      pct: toPct(crisisSolvedCount, crisisTotalCount),
      status: getStatus(crisisSolvedCount, crisisTotalCount),
    },
    {
      id: 'erp',
      code: 'Module C',
      title: 'ERP / WMS Sandboxes',
      completedCount: erpDone,
      totalCount: erpTotal,
      unitLabel: 'tasks',
      pct: toPct(erpDone, erpTotal),
      status: getStatus(erpDone, erpTotal),
    },
    {
      id: 'sap',
      code: 'Module D',
      title: 'SAP S/4HANA Lab',
      completedCount: sapDone,
      totalCount: sapTotal,
      unitLabel: 'steps',
      pct: toPct(sapDone, sapTotal),
      status: getStatus(sapDone, sapTotal),
    },
    {
      id: 'interviews',
      code: 'Module E',
      title: 'Mock Interviews',
      completedCount: interviewsDone,
      totalCount: interviewsTotal,
      unitLabel: 'questions',
      pct: toPct(interviewsDone, interviewsTotal),
      status: getStatus(interviewsDone, interviewsTotal),
    },
    {
      id: 'readiness',
      code: 'Module F',
      title: '30-Day Study Plan',
      completedCount: roadmapDone,
      totalCount: roadmapTotal,
      unitLabel: 'days',
      pct: toPct(roadmapDone, roadmapTotal),
      status: getStatus(roadmapDone, roadmapTotal),
    },
  ];

  const completedModulesCount = modules.filter((m) => m.status === 'Completed').length;
  const inProgressModulesCount = modules.filter((m) => m.status === 'In Progress').length;
  const modulesAvgPct = Math.round(
    modules.reduce((sum, m) => sum + m.pct, 0) / Math.max(1, modules.length)
  );

  // Crisis Tier Breakdown
  const tiers: DifficultyLevel[] = ['Beginner', 'Intermediate', 'Managerial'];
  const crisisTiers: CrisisTierSummary[] = tiers.map((tier) => {
    const tierCases = ALL_SCENARIOS.filter((s) => s.difficulty === tier);
    const solvedCases = tierCases
      .map((s) => progress.completedScenarios[s.id])
      .filter((entry): entry is NonNullable<typeof entry> => Boolean(entry));
    const directorReady = solvedCases.filter((e) => e.rating === 'Director-Ready').length;
    const avgScore =
      solvedCases.length > 0
        ? Math.round(solvedCases.reduce((acc, e) => acc + e.score, 0) / solvedCases.length)
        : null;

    return {
      tier,
      solvedCount: solvedCases.length,
      totalCount: tierCases.length,
      pct: toPct(solvedCases.length, tierCases.length),
      directorReadyCount: directorReady,
      averageScore: avgScore,
    };
  });

  const allSolvedEntries = ALL_SCENARIOS.map((s) => progress.completedScenarios[s.id]).filter(
    (entry): entry is NonNullable<typeof entry> => Boolean(entry)
  );
  const directorReadyCount = allSolvedEntries.filter(
    (e) => e.rating === 'Director-Ready'
  ).length;
  const averageCrisisScore =
    allSolvedEntries.length > 0
      ? Math.round(
          allSolvedEntries.reduce((acc, e) => acc + e.score, 0) / allSolvedEntries.length
        )
      : null;

  const firstUnsolved = ALL_SCENARIOS.find((s) => !solvedScenarioIds.has(s.id)) ?? null;

  return {
    overallReadinessPct: Math.max(0, Math.min(100, Math.round(overallReadinessScore))),
    modulesAvgPct,
    completedModulesCount,
    inProgressModulesCount,
    totalModulesCount: modules.length,
    crisisSolvedCount,
    crisisTotalCount,
    crisisPct: toPct(crisisSolvedCount, crisisTotalCount),
    directorReadyCount,
    averageCrisisScore,
    modules,
    crisisTiers,
    nextUnsolvedCrisis: firstUnsolved
      ? {
          id: firstUnsolved.id,
          number: firstUnsolved.number,
          title: firstUnsolved.title,
          difficulty: firstUnsolved.difficulty,
        }
      : null,
  };
}
