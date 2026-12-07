import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeCareerReadinessDashboard,
  computeRadialArc,
} from './careerReadiness';
import { DEFAULT_PROGRESS_STATE } from './storage';
import { SUPPLY_CHAIN_STAGES } from '../data/foundations';
import { ALL_SCENARIOS } from '../data/scenarios';
import { FORMULA_QUIZZES, TRADE_DOC_DRILLS } from '../data/labs';
import { ERP_ORDER_QUEUE } from '../data/erpSandbox';
import { SAP_ERROR_TICKETS, SAP_TRACKS } from '../data/sapLab';
import { INTERVIEW_ROLES } from '../data/interviews';
import { ROADMAP_30_DAYS } from '../data/roadmap';
import type { UserProgressState } from '../types';

test('computeRadialArc clamps values to [0, 100] and computes exact SVG strokeDashoffset', () => {
  const zero = computeRadialArc(-15, 100);
  assert.equal(zero.dashOffset, zero.circumference);

  const half = computeRadialArc(50, 100);
  assert.ok(Math.abs(half.dashOffset - half.circumference / 2) < 1e-9);

  const full = computeRadialArc(140, 100);
  assert.equal(full.dashOffset, 0);
});

test('computeCareerReadinessDashboard handles empty default state accurately', () => {
  const data = computeCareerReadinessDashboard(DEFAULT_PROGRESS_STATE, 0);

  assert.equal(data.overallReadinessPct, 0);
  assert.equal(data.modulesAvgPct, 0);
  assert.equal(data.completedModulesCount, 0);
  assert.equal(data.inProgressModulesCount, 0);
  assert.equal(data.totalModulesCount, 7);
  assert.equal(data.crisisSolvedCount, 0);
  assert.equal(data.crisisTotalCount, ALL_SCENARIOS.length);
  assert.equal(data.crisisPct, 0);
  assert.equal(data.averageCrisisScore, null);
  assert.equal(
    data.crisisTiers.reduce((sum, t) => sum + t.totalCount, 0),
    ALL_SCENARIOS.length
  );
  assert.equal(data.nextUnsolvedCrisis?.number, ALL_SCENARIOS[0].number);
});

test('computeCareerReadinessDashboard tracks partial modules and crisis tiers accurately', () => {
  const firstBeginner = ALL_SCENARIOS.find((s) => s.difficulty === 'Beginner')!;
  const firstIntermediate = ALL_SCENARIOS.find((s) => s.difficulty === 'Intermediate')!;

  const partial: UserProgressState = {
    ...DEFAULT_PROGRESS_STATE,
    foundationsVisitedStages: SUPPLY_CHAIN_STAGES.map((s) => s.id), // 5/5 -> Completed
    completedScenarios: {
      [firstBeginner.id]: {
        score: 96,
        rating: 'Director-Ready',
        completedAt: '2026-12-06T10:00:00Z',
      },
      [firstIntermediate.id]: {
        score: 80,
        rating: 'Solid Operator',
        completedAt: '2026-12-06T10:05:00Z',
      },
    },
    roadmapDaysDone: [1, 2, 3], // 3/30 -> In Progress
  };

  const data = computeCareerReadinessDashboard(partial, 34);

  assert.equal(data.overallReadinessPct, 34);
  assert.equal(data.completedModulesCount, 1);
  assert.equal(data.inProgressModulesCount, 2); // scenarios + readiness
  assert.equal(data.crisisSolvedCount, 2);
  assert.equal(data.crisisPct, Math.round((2 / ALL_SCENARIOS.length) * 100));
  assert.equal(data.directorReadyCount, 1);
  assert.equal(data.averageCrisisScore, 88);

  const foundationsMod = data.modules.find((m) => m.id === 'foundations')!;
  assert.equal(foundationsMod.status, 'Completed');
  assert.equal(foundationsMod.pct, 100);

  const beginnerTier = data.crisisTiers.find((t) => t.tier === 'Beginner')!;
  assert.equal(beginnerTier.solvedCount, 1);
  assert.equal(beginnerTier.directorReadyCount, 1);
  assert.equal(beginnerTier.averageScore, 96);

  assert.notEqual(data.nextUnsolvedCrisis?.id, firstBeginner.id);
});

test('computeCareerReadinessDashboard reaches 100% cleanly when all modules and crises are complete', () => {
  const completedQuizzes = Object.fromEntries(FORMULA_QUIZZES.map((q) => [q.id, true]));
  const completedDrills = Object.fromEntries(TRADE_DOC_DRILLS.map((d) => [d.id, true]));
  const completedScenarios = Object.fromEntries(
    ALL_SCENARIOS.map((s) => [
      s.id,
      { score: 95, rating: 'Director-Ready' as const, completedAt: '2026-12-06T10:00:00Z' },
    ])
  );
  const resolvedOrders = Object.fromEntries(ERP_ORDER_QUEUE.map((o) => [o.orderId, true]));
  const completedSapSteps = Object.fromEntries(
    SAP_TRACKS.flatMap((t) => t.steps).map((step) => [step.id, true])
  );
  const resolvedTickets = Object.fromEntries(SAP_ERROR_TICKETS.map((t) => [t.id, true]));
  const interviewScores = Object.fromEntries(
    INTERVIEW_ROLES.flatMap((r) => r.questions).map((q) => [q.id, 92])
  );

  const full: UserProgressState = {
    ...DEFAULT_PROGRESS_STATE,
    foundationsVisitedStages: SUPPLY_CHAIN_STAGES.map((s) => s.id),
    completedFormulaQuizzes: completedQuizzes,
    completedTradeDrills: completedDrills,
    completedScenarios,
    erpOrdersResolved: resolvedOrders,
    csvTriageCompleted: true,
    sapStepsCompleted: completedSapSteps,
    sapTicketsResolved: resolvedTickets,
    interviewScores,
    roadmapDaysDone: ROADMAP_30_DAYS.map((d) => d.day),
  };

  const data = computeCareerReadinessDashboard(full, 100);

  assert.equal(data.overallReadinessPct, 100);
  assert.equal(data.modulesAvgPct, 100);
  assert.equal(data.completedModulesCount, 7);
  assert.equal(data.crisisPct, 100);
  assert.equal(data.directorReadyCount, ALL_SCENARIOS.length);
  assert.equal(data.nextUnsolvedCrisis, null);
});
