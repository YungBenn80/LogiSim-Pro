import { SUPPLY_CHAIN_STAGES } from '../data/foundations';
import { FORMULA_QUIZZES, TRADE_DOC_DRILLS } from '../data/labs';
import { ALL_SCENARIOS } from '../data/scenarios';
import { SAP_ERROR_TICKETS, SAP_TRACKS } from '../data/sapLab';
import { ROADMAP_30_DAYS } from '../data/roadmap';
import type { ModuleId, UserProgressState } from '../types';

export type AchievementTier = 'Bronze' | 'Silver' | 'Gold' | 'Platinum';

export type AchievementCrestType =
  | 'crisis-shield'
  | 'sap-hex'
  | 'compass-star'
  | 'formula-prism'
  | 'erp-ledger'
  | 'director-crown'
  | 'interview-laurel'
  | 'streak-orbit';

export type AchievementAccent = 'teal' | 'emerald' | 'amber' | 'indigo';

export interface EvaluatedAchievement {
  id: string;
  title: string;
  category: string;
  description: string;
  requirementLabel: string;
  currentValue: number;
  targetValue: number;
  unitLabel: string;
  progressPct: number;
  unlocked: boolean;
  tier: AchievementTier;
  crest: AchievementCrestType;
  accent: AchievementAccent;
  targetModule: Exclude<ModuleId, 'dashboard'>;
  actionLabel: string;
}

export interface AchievementsSummary {
  unlockedCount: number;
  totalCount: number;
  completionPct: number;
  achievements: EvaluatedAchievement[];
  nextClosest: EvaluatedAchievement | null;
}

function clampPct(done: number, target: number): number {
  if (target <= 0) return 0;
  return Math.max(0, Math.min(100, Math.round((done / target) * 100)));
}

/**
 * Pure deterministic milestone evaluator deriving all visual Achievements
 * directly from persisted UserProgressState.
 */
export function evaluateAchievements(progress: UserProgressState): AchievementsSummary {
  const validScenarioIds = new Set(ALL_SCENARIOS.map((s) => s.id));
  const solvedScenarioEntries = Object.entries(progress.completedScenarios)
    .filter(([id]) => validScenarioIds.has(id))
    .map(([, entry]) => entry);

  const scenariosSolved = solvedScenarioEntries.length;
  const directorReadyCount = solvedScenarioEntries.filter(
    (entry) => entry.rating === 'Director-Ready'
  ).length;

  const foundationsTotal = SUPPLY_CHAIN_STAGES.length; // 5
  const foundationsDone = Math.min(
    foundationsTotal,
    new Set(progress.foundationsVisitedStages).size
  );

  const labDrillsDone =
    Object.values(progress.completedFormulaQuizzes).filter(Boolean).length +
    Object.values(progress.completedTradeDrills).filter(Boolean).length;
  const labTarget = Math.min(10, FORMULA_QUIZZES.length + TRADE_DOC_DRILLS.length);

  const erpOrdersDone = Math.min(
    10,
    Object.values(progress.erpOrdersResolved).filter(Boolean).length
  );
  const erpMilestoneDone = erpOrdersDone + (progress.csvTriageCompleted ? 1 : 0);
  const erpMilestoneTarget = 11; // 10 audited orders + CSV Triage Lab

  const sapStepsTotal = SAP_TRACKS.reduce((sum, track) => sum + track.steps.length, 0);
  const sapTicketsTotal = SAP_ERROR_TICKETS.length;
  const sapMasterTarget = sapStepsTotal + sapTicketsTotal; // 14 + 4 = 18
  const sapStepsDone = Math.min(
    sapStepsTotal,
    Object.values(progress.sapStepsCompleted).filter(Boolean).length
  );
  const sapTicketsDone = Math.min(
    sapTicketsTotal,
    Object.values(progress.sapTicketsResolved).filter(Boolean).length
  );
  const sapMasterDone = sapStepsDone + sapTicketsDone;

  const interviewScoreValues = Object.values(progress.interviewScores);
  const interviewsAnswered = interviewScoreValues.length;
  const interviewsAvg =
    interviewsAnswered > 0
      ? Math.round(
          interviewScoreValues.reduce((sum, score) => sum + score, 0) / interviewsAnswered
        )
      : 0;
  const interviewTarget = 5;
  const interviewUnlocked = interviewsAnswered >= interviewTarget && interviewsAvg >= 80;
  const interviewProgressPct = interviewUnlocked
    ? 100
    : Math.min(95, clampPct(Math.min(interviewsAnswered, interviewTarget), interviewTarget));

  const roadmapTotal = ROADMAP_30_DAYS.length; // 30
  const roadmapDone = Math.min(roadmapTotal, new Set(progress.roadmapDaysDone).size);

  const achievements: EvaluatedAchievement[] = [
    {
      id: 'first-crisis-resolved',
      title: 'First Crisis Resolved',
      category: 'Crisis Operations',
      description: 'Successfully navigate your first branching supply chain disruption simulation.',
      requirementLabel: 'Solve 1 simulated crisis scenario',
      currentValue: Math.min(1, scenariosSolved),
      targetValue: 1,
      unitLabel: 'crisis',
      progressPct: clampPct(Math.min(1, scenariosSolved), 1),
      unlocked: scenariosSolved >= 1,
      tier: 'Bronze',
      crest: 'crisis-shield',
      accent: 'amber',
      targetModule: 'scenarios',
      actionLabel: 'Open Crisis Sim',
    },
    {
      id: 'sap-master-certification',
      title: 'SAP Master Certification',
      category: 'SAP S/4HANA',
      description: 'Execute every MM, SD, EWM, and TM workflow step and resolve all support tickets.',
      requirementLabel: `Complete all ${sapStepsTotal} SAP steps & ${sapTicketsTotal} tickets`,
      currentValue: sapMasterDone,
      targetValue: sapMasterTarget,
      unitLabel: 'SAP tasks',
      progressPct: clampPct(sapMasterDone, sapMasterTarget),
      unlocked: sapMasterDone >= sapMasterTarget,
      tier: 'Platinum',
      crest: 'sap-hex',
      accent: 'teal',
      targetModule: 'sap',
      actionLabel: 'Launch SAP Lab',
    },
    {
      id: 'end-to-end-navigator',
      title: 'End-to-End Navigator',
      category: 'Foundations',
      description: 'Map every physical handoff and shipping document from Supplier PO to Customer POD.',
      requirementLabel: `Inspect all ${foundationsTotal} supply chain stages`,
      currentValue: foundationsDone,
      targetValue: foundationsTotal,
      unitLabel: 'stages',
      progressPct: clampPct(foundationsDone, foundationsTotal),
      unlocked: foundationsDone >= foundationsTotal,
      tier: 'Bronze',
      crest: 'compass-star',
      accent: 'emerald',
      targetModule: 'foundations',
      actionLabel: 'Open Foundations',
    },
    {
      id: 'quantitative-analyst',
      title: 'Quantitative Formula Pro',
      category: 'Formula Labs',
      description: 'Demonstrate calculation fluency across EOQ, Safety Stock, Freight, and Incoterms.',
      requirementLabel: `Pass ${labTarget} formula quizzes & trade drills`,
      currentValue: Math.min(labTarget, labDrillsDone),
      targetValue: labTarget,
      unitLabel: 'drills',
      progressPct: clampPct(Math.min(labTarget, labDrillsDone), labTarget),
      unlocked: labDrillsDone >= labTarget,
      tier: 'Silver',
      crest: 'formula-prism',
      accent: 'indigo',
      targetModule: 'labs',
      actionLabel: 'Open Formula Labs',
    },
    {
      id: 'erp-exception-auditor',
      title: 'ERP Exception Auditor',
      category: 'ERP / WMS',
      description: 'Catch credit, HS-code, and cube-out order holds and sanitize a messy inventory CSV.',
      requirementLabel: 'Audit 10 ERP orders & finish CSV Triage Lab',
      currentValue: erpMilestoneDone,
      targetValue: erpMilestoneTarget,
      unitLabel: 'checks',
      progressPct: clampPct(erpMilestoneDone, erpMilestoneTarget),
      unlocked: erpMilestoneDone >= erpMilestoneTarget,
      tier: 'Silver',
      crest: 'erp-ledger',
      accent: 'teal',
      targetModule: 'erp',
      actionLabel: 'Open ERP Sandbox',
    },
    {
      id: 'director-ready-strategist',
      title: 'Director-Ready Strategist',
      category: 'Crisis Operations',
      description: 'Protect OTIF, budget, and compliance to earn top executive ratings under pressure.',
      requirementLabel: 'Earn 5 Director-Ready crisis ratings',
      currentValue: Math.min(5, directorReadyCount),
      targetValue: 5,
      unitLabel: 'ratings',
      progressPct: clampPct(Math.min(5, directorReadyCount), 5),
      unlocked: directorReadyCount >= 5,
      tier: 'Gold',
      crest: 'director-crown',
      accent: 'amber',
      targetModule: 'scenarios',
      actionLabel: 'Solve More Crises',
    },
    {
      id: 'offer-ready-candidate',
      title: 'Offer-Ready Candidate',
      category: 'Mock Interviews',
      description: 'Deliver high-scoring STAR behavioral, technical math, and SAP interview responses.',
      requirementLabel:
        interviewsAnswered >= interviewTarget && !interviewUnlocked
          ? `Raise avg score to 80%+ (currently ${interviewsAvg}%)`
          : 'Score 80%+ avg across 5 interview answers',
      currentValue: Math.min(interviewTarget, interviewsAnswered),
      targetValue: interviewTarget,
      unitLabel: 'answers',
      progressPct: interviewProgressPct,
      unlocked: interviewUnlocked,
      tier: 'Gold',
      crest: 'interview-laurel',
      accent: 'emerald',
      targetModule: 'interviews',
      actionLabel: 'Practice Interviews',
    },
    {
      id: 'thirty-day-discipline',
      title: '30-Day Readiness Finisher',
      category: 'Study Roadmap',
      description: 'Complete every milestone across the full 30-day job-readiness training roadmap.',
      requirementLabel: `Check off all ${roadmapTotal} study roadmap days`,
      currentValue: roadmapDone,
      targetValue: roadmapTotal,
      unitLabel: 'days',
      progressPct: clampPct(roadmapDone, roadmapTotal),
      unlocked: roadmapDone >= roadmapTotal,
      tier: 'Platinum',
      crest: 'streak-orbit',
      accent: 'indigo',
      targetModule: 'readiness',
      actionLabel: 'Open 30-Day Plan',
    },
  ];

  const unlockedCount = achievements.filter((a) => a.unlocked).length;
  const totalCount = achievements.length;

  const locked = achievements.filter((a) => !a.unlocked);
  const nextClosest =
    locked.length > 0
      ? locked.reduce((best, item) => (item.progressPct > best.progressPct ? item : best), locked[0])
      : null;

  return {
    unlockedCount,
    totalCount,
    completionPct: clampPct(unlockedCount, totalCount),
    achievements,
    nextClosest,
  };
}
