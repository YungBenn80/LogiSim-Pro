import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_PROGRESS_STATE } from './storage';
import { calculateReadinessMetrics } from './mentorEngine';
import {
  buildCareerExportPayload,
  formatShareableSummaryText,
  sanitizeExportFilename,
} from './exportSummary';
import { SUPPLY_CHAIN_STAGES } from '../data/foundations';
import { FORMULA_QUIZZES, TRADE_DOC_DRILLS } from '../data/labs';
import { ALL_SCENARIOS } from '../data/scenarios';
import { ERP_ORDER_QUEUE } from '../data/erpSandbox';
import { SAP_ERROR_TICKETS, SAP_TRACKS } from '../data/sapLab';
import { INTERVIEW_ROLES } from '../data/interviews';
import { ROADMAP_30_DAYS } from '../data/roadmap';
import type { CompetencyKey, UserProgressState } from '../types';

function computeReadiness(progress: UserProgressState) {
  const scenariosByCompetency: Record<CompetencyKey, string[]> = {
    foundations: [],
    inventory: [],
    transportation: [],
    warehousing: [],
    procurement: [],
    globalTrade: [],
    analytics: [],
    sap: [],
  };
  for (const s of ALL_SCENARIOS) {
    scenariosByCompetency[s.competency].push(s.id);
  }
  return calculateReadinessMetrics(progress, {
    foundationsStages: SUPPLY_CHAIN_STAGES.length,
    formulaQuizzes: FORMULA_QUIZZES.length,
    tradeDrills: TRADE_DOC_DRILLS.length,
    scenariosByCompetency,
    erpOrders: ERP_ORDER_QUEUE.length,
    sapSteps: SAP_TRACKS.reduce((sum, t) => sum + t.steps.length, 0),
    sapTickets: SAP_ERROR_TICKETS.length,
    interviewQuestions: INTERVIEW_ROLES.reduce((sum, r) => sum + r.questions.length, 0),
    roadmapDays: ROADMAP_30_DAYS.length,
  });
}

test('sanitizeExportFilename normalizes names and strips unsafe characters', () => {
  assert.equal(
    sanitizeExportFilename('  Alex Rivera / MBA  ', 'summary-card', 'png', '2026-12-06'),
    'logisim-pro-alex-rivera-mba-summary-card-2026-12-06.png'
  );
  assert.equal(
    sanitizeExportFilename('   ', 'career-readiness-report', 'pdf', '2026-12-06'),
    'logisim-pro-career-readiness-report-2026-12-06.pdf'
  );
});

test('buildCareerExportPayload handles empty default progress cleanly', () => {
  const readiness = computeReadiness(DEFAULT_PROGRESS_STATE);
  const payload = buildCareerExportPayload(
    DEFAULT_PROGRESS_STATE,
    readiness,
    { level: 1 },
    { now: new Date('2026-12-06T12:00:00Z') }
  );

  assert.equal(payload.candidateName, 'Supply Chain Candidate');
  assert.equal(payload.generatedDateIso, '2026-12-06');
  assert.equal(payload.generatedDateLabel, 'Dec 6, 2026');
  assert.equal(payload.overallReadinessPct, 0);
  assert.equal(payload.unlockedAchievements.length, 0);
  assert.equal(payload.lockedAchievements.length, 8);
  assert.equal(payload.competencies.length, 8);
  assert.equal(payload.topCompetencies.length, 4);

  const shareText = formatShareableSummaryText(payload);
  assert.match(shareText, /Readiness Score: 0%/);
  assert.match(shareText, /Achievements Unlocked \(0\/8\)/);
});

test('buildCareerExportPayload reflects unlocked badges, SAP mastery, and custom identity', () => {
  const sapStepsCompleted: Record<string, boolean> = {};
  for (const track of SAP_TRACKS) {
    for (const step of track.steps) sapStepsCompleted[step.id] = true;
  }
  const sapTicketsResolved: Record<string, boolean> = {};
  for (const ticket of SAP_ERROR_TICKETS) sapTicketsResolved[ticket.id] = true;

  const progress: UserProgressState = {
    ...DEFAULT_PROGRESS_STATE,
    xp: 2150,
    foundationsVisitedStages: SUPPLY_CHAIN_STAGES.map((s) => s.id),
    completedScenarios: {
      [ALL_SCENARIOS[0].id]: {
        score: 95,
        rating: 'Director-Ready',
        completedAt: '2026-12-05T10:00:00Z',
      },
    },
    sapStepsCompleted,
    sapTicketsResolved,
  };

  const readiness = computeReadiness(progress);
  const payload = buildCareerExportPayload(
    progress,
    readiness,
    { level: 6 },
    {
      candidateName: 'Maya Chen',
      targetRole: 'Junior Logistics Coordinator',
      now: new Date('2026-12-06T12:00:00Z'),
    }
  );

  assert.equal(payload.candidateName, 'Maya Chen');
  assert.equal(payload.targetRole, 'Junior Logistics Coordinator');
  assert.equal(payload.unlockedAchievements.length, 3);
  assert.ok(payload.unlockedAchievements.some((a) => a.id === 'first-crisis-resolved'));
  assert.ok(payload.unlockedAchievements.some((a) => a.id === 'sap-master-certification'));
  assert.ok(payload.unlockedAchievements.some((a) => a.id === 'end-to-end-navigator'));
  assert.ok(payload.overallReadinessPct > 0);
  assert.ok(payload.topCompetencies[0].score >= payload.topCompetencies[3].score);

  const shareText = formatShareableSummaryText(payload);
  assert.match(shareText, /Candidate: Maya Chen \| Focus: Junior Logistics Coordinator/);
  assert.match(shareText, /First Crisis Resolved/);
  assert.match(shareText, /SAP Master Certification/);
});
