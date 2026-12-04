import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildDeterministicMentorResponse,
  calculateReadinessMetrics,
  gradeInterviewResponseOffline,
  stripThinkingBlocks,
} from './mentorEngine';
import { DEFAULT_PROGRESS_STATE } from './storage';
import { ALL_SCENARIOS } from '../data/scenarios';
import { findGlossaryEntry, GLOSSARY_ENTRIES } from '../data/glossary';
import { ERP_ORDER_QUEUE, CSV_TRIAGE_DATASET } from '../data/erpSandbox';
import { SAP_ERROR_TICKETS, SAP_FLASH_CARDS, SAP_TRACKS } from '../data/sapLab';
import { INTERVIEW_ROLES } from '../data/interviews';
import { ROADMAP_30_DAYS } from '../data/roadmap';
import { INCOTERMS_2020, FORMULA_QUIZZES, TRADE_DOC_DRILLS } from '../data/labs';

test('stripThinkingBlocks cleanly strips complete and truncated <think> blocks', () => {
  const full = '<think>internal reasoning about EOQ</think>\nFinal answer: EOQ is 1,000 units.';
  assert.equal(stripThinkingBlocks(full), 'Final answer: EOQ is 1,000 units.');

  const truncated = 'Summary before\n<think>unfinished thought without closing tag';
  assert.equal(stripThinkingBlocks(truncated), 'Summary before');
});

test('gradeInterviewResponseOffline distinguishes strong STAR answers from weak drafts', () => {
  const q = INTERVIEW_ROLES[0].questions[0];
  const weak = gradeInterviewResponseOffline(q, 'I work hard.');
  const strong = gradeInterviewResponseOffline(
    q,
    'Situation: During my capstone logistics project, we faced two late deliveries. Task: I needed to hit our 100% deadline. Action: I prioritized and triaged orders by urgency and communicated proactive ETAs to stakeholders. Result: We achieved 98% on-time delivery and reduced delays by 25%.'
  );

  assert.ok(strong.score >= 80, `Expected strong score >= 80, got ${strong.score}`);
  assert.ok(weak.score < 35, `Expected weak score < 35, got ${weak.score}`);
  assert.equal(strong.hasQuantitativeMetric, true);
  assert.equal(strong.hasStarStructure, true);
});

test('buildDeterministicMentorResponse routes domain keywords accurately', () => {
  assert.match(buildDeterministicMentorResponse('Explain MIGO and MIRO'), /3-Way Match/i);
  assert.match(buildDeterministicMentorResponse('Difference between CIF and DDP'), /Incoterms/i);
  assert.match(buildDeterministicMentorResponse('How do I calculate EOQ?'), /Safety Stock/i);
});

test('Curriculum dataset completeness and referential integrity', () => {
  assert.equal(ALL_SCENARIOS.length, 20, 'Must include all 20 crisis scenarios');
  const scenarioNums = new Set(ALL_SCENARIOS.map((s) => s.number));
  assert.equal(scenarioNums.size, 20, 'Scenario numbers 1..20 must be unique');
  for (const s of ALL_SCENARIOS) {
    assert.ok(s.stages.length >= 2, `Scenario ${s.id} must have >= 2 stages`);
    for (const st of s.stages) {
      assert.ok(st.options.length >= 2, `Stage in ${s.id} must have >= 2 options`);
    }
  }

  assert.ok(GLOSSARY_ENTRIES.length >= 80, `Glossary must have >= 80 entries (has ${GLOSSARY_ENTRIES.length})`);
  const glossaryIds = new Set(GLOSSARY_ENTRIES.map((g) => g.id));
  assert.equal(glossaryIds.size, GLOSSARY_ENTRIES.length, 'Glossary IDs must be unique');

  assert.equal(INCOTERMS_2020.length, 11, 'Must include all 11 Incoterms 2020');
  assert.equal(FORMULA_QUIZZES.length, 15, 'Must include 15 formula quizzes across 5 labs');
  assert.equal(TRADE_DOC_DRILLS.length, 3, 'Must include 3 trade doc error drills');
  assert.equal(ERP_ORDER_QUEUE.length, 20, 'ERP Exception Queue must have 20 simulated orders');
  assert.ok(CSV_TRIAGE_DATASET.length >= 7, 'CSV triage dataset must have messy records');
  assert.equal(SAP_TRACKS.length, 4, 'Must include MM, SD, EWM, and TM SAP tracks');
  assert.equal(SAP_FLASH_CARDS.length, 10, 'Must include 10 SAP T-code flash cards');
  assert.equal(SAP_ERROR_TICKETS.length, 4, 'Must include 4 SAP error troubleshooting tickets');
  assert.equal(INTERVIEW_ROLES.length, 5, 'Must include all 5 mock interview roles');
  assert.equal(ROADMAP_30_DAYS.length, 30, 'Roadmap must cover all 30 days');
});

test('calculateReadinessMetrics recommends Foundations at 0% and advances sequentially', () => {
  const totals = {
    foundationsStages: 5,
    formulaQuizzes: 15,
    tradeDrills: 3,
    scenariosByCompetency: {
      foundations: [],
      inventory: ['scn-1'],
      transportation: ['scn-2'],
      warehousing: [],
      procurement: [],
      globalTrade: [],
      analytics: [],
      sap: [],
    },
    erpOrders: 20,
    sapSteps: 14,
    sapTickets: 4,
    interviewQuestions: 15,
    roadmapDays: 30,
  };

  const dayZero = calculateReadinessMetrics(DEFAULT_PROGRESS_STATE, totals);
  assert.equal(dayZero.overallScore, 0);
  assert.equal(dayZero.nextRecommendedAction.moduleTarget, 'foundations');

  const afterFoundations = calculateReadinessMetrics(
    {
      ...DEFAULT_PROGRESS_STATE,
      foundationsVisitedStages: ['s1', 's2', 's3', 's4'],
    },
    totals
  );
  assert.equal(afterFoundations.nextRecommendedAction.moduleTarget, 'labs');
});

test('findGlossaryEntry resolves exact acronyms without substring collisions like PO vs Spot Freight', () => {
  assert.equal(findGlossaryEntry('PO')?.id, 'po');
  assert.equal(findGlossaryEntry('COO')?.id, 'coo');
  assert.equal(findGlossaryEntry('OTIF')?.id, 'otif');
  assert.equal(findGlossaryEntry('Incoterms CIF')?.id, 'incoterms-cif');
  assert.equal(findGlossaryEntry('Incoterms FOB')?.id, 'incoterms-fob');
  assert.equal(findGlossaryEntry('MIGO')?.id, 'migo');
  assert.equal(findGlossaryEntry('ATP')?.id, 'atp');
  assert.equal(findGlossaryEntry('DOS')?.id, 'dos');
  assert.equal(findGlossaryEntry('Commercial Invoice')?.term.toLowerCase().includes('invoice'), true);
  assert.equal(findGlossaryEntry('Packing List')?.term.toLowerCase().includes('packing'), true);
});

