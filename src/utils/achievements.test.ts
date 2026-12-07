import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluateAchievements } from './achievements';
import { DEFAULT_PROGRESS_STATE } from './storage';
import { SUPPLY_CHAIN_STAGES } from '../data/foundations';
import { FORMULA_QUIZZES, TRADE_DOC_DRILLS } from '../data/labs';
import { ALL_SCENARIOS } from '../data/scenarios';
import { ERP_ORDER_QUEUE } from '../data/erpSandbox';
import { SAP_ERROR_TICKETS, SAP_TRACKS } from '../data/sapLab';
import { INTERVIEW_ROLES } from '../data/interviews';
import { ROADMAP_30_DAYS } from '../data/roadmap';
import type { UserProgressState } from '../types';

test('evaluateAchievements starts with 0/8 unlocked on default progress', () => {
  const result = evaluateAchievements(DEFAULT_PROGRESS_STATE);
  assert.equal(result.unlockedCount, 0);
  assert.equal(result.totalCount, 8);
  assert.equal(result.completionPct, 0);
  assert.ok(result.nextClosest !== null);
  assert.equal(result.achievements.every((a) => !a.unlocked), true);
});

test('evaluateAchievements unlocks First Crisis Resolved and End-to-End Navigator while tracking SAP progress', () => {
  const partial: UserProgressState = {
    ...DEFAULT_PROGRESS_STATE,
    foundationsVisitedStages: SUPPLY_CHAIN_STAGES.map((s) => s.id),
    completedScenarios: {
      [ALL_SCENARIOS[0].id]: {
        score: 94,
        rating: 'Director-Ready',
        completedAt: '2026-12-06T10:00:00Z',
      },
    },
    sapStepsCompleted: {
      'mm-1': true,
      'mm-2': true,
      'mm-3': true,
      'mm-4': true,
    },
    // 5 interviews answered, but low average (60%) should NOT unlock Offer-Ready Candidate
    interviewScores: { q1: 60, q2: 60, q3: 60, q4: 60, q5: 60 },
  };

  const result = evaluateAchievements(partial);
  assert.equal(result.unlockedCount, 2);

  const firstCrisis = result.achievements.find((a) => a.id === 'first-crisis-resolved')!;
  const navigator = result.achievements.find((a) => a.id === 'end-to-end-navigator')!;
  const sapMaster = result.achievements.find((a) => a.id === 'sap-master-certification')!;
  const interviewBadge = result.achievements.find((a) => a.id === 'offer-ready-candidate')!;

  assert.equal(firstCrisis.unlocked, true);
  assert.equal(navigator.unlocked, true);
  assert.equal(sapMaster.unlocked, false);
  assert.equal(sapMaster.currentValue, 4);
  assert.equal(interviewBadge.unlocked, false);
  assert.ok(interviewBadge.requirementLabel.includes('60%'));
});

test('evaluateAchievements unlocks SAP Master Certification and all 8 badges on full completion', () => {
  const completedQuizzes = Object.fromEntries(FORMULA_QUIZZES.map((q) => [q.id, true]));
  const completedDrills = Object.fromEntries(TRADE_DOC_DRILLS.map((d) => [d.id, true]));
  const completedScenarios = Object.fromEntries(
    ALL_SCENARIOS.slice(0, 6).map((s) => [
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
    INTERVIEW_ROLES.flatMap((r) => r.questions)
      .slice(0, 6)
      .map((q) => [q.id, 90])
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

  const result = evaluateAchievements(full);
  assert.equal(result.unlockedCount, 8);
  assert.equal(result.completionPct, 100);
  assert.equal(result.nextClosest, null);

  const sapMaster = result.achievements.find((a) => a.id === 'sap-master-certification')!;
  assert.equal(sapMaster.unlocked, true);
  assert.equal(sapMaster.progressPct, 100);
});
