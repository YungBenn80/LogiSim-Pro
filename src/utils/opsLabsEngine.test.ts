import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  EXCEL_CHALLENGES,
  SQL_CHALLENGES,
  buildWeakSpotQueue,
  checkExcelChallenge,
  decodeSyncCode,
  encodeSyncCode,
  evaluateExcelFormula,
  executeLocalSql,
  gradeEscalationEmail,
} from './opsLabsEngine';
import { DEFAULT_PROGRESS_STATE } from './storage';
import { ALL_SCENARIOS } from '../data/scenarios';

describe('Excel Operations Formula Evaluator', () => {
  it('evaluates SUM, AVERAGE, SUMIF, VLOOKUP, XLOOKUP, IF, and arithmetic cleanly', () => {
    assert.equal(evaluateExcelFormula('=SUM(C2:C7)').value, 770);
    assert.equal(evaluateExcelFormula('=SUMIF(B2:B7, "Motors", C2:C7)').value, 200);
    assert.equal(evaluateExcelFormula('=VLOOKUP("SKU-104", A2:G7, 4, FALSE)').value, 55);
    assert.equal(evaluateExcelFormula('=XLOOKUP("SKU-103", A2:A7, E2:E7)').value, 21);
    assert.equal(evaluateExcelFormula('=IF(C3<F3, "EXPEDITE", "HOLD")').value, 'EXPEDITE');
    assert.equal(evaluateExcelFormula('=C2*D2').value, 5040);
    assert.equal(evaluateExcelFormula('=COUNTIF(G2:G7, "REORDER")').value, 3);
  });

  it('validates all 5 built-in Excel hiring-test challenge sample solutions', () => {
    for (const challenge of EXCEL_CHALLENGES) {
      assert.equal(
        checkExcelChallenge(challenge, challenge.sampleSolution),
        true,
        `Sample solution failed for ${challenge.id}`
      );
    }
  });

  it('returns clear errors on malformed or missing "=" formulas', () => {
    const res = evaluateExcelFormula('SUM(C2:C7)');
    assert.equal(res.ok, false);
    assert.ok(res.error);
  });
});

describe('Local Read-Only SQL Operations Evaluator', () => {
  it('validates all 4 built-in SQL hiring-test challenges', () => {
    for (const ch of SQL_CHALLENGES) {
      const res = executeLocalSql(ch.sampleSolution);
      assert.equal(res.ok, true, `SQL error on ${ch.id}: ${res.error}`);
      assert.equal(ch.verify(res), true, `Verification failed on ${ch.id}`);
    }
  });

  it('blocks write/destructive DDL statements in read-only mode', () => {
    const res = executeLocalSql('DROP TABLE purchase_orders');
    assert.equal(res.ok, false);
    assert.match(res.error ?? '', /read-only/i);
  });

  it('supports HAVING and LIMIT clauses on grouped queries', () => {
    const res = executeLocalSql(
      'SELECT supplier, SUM(qty) AS total_qty FROM purchase_orders GROUP BY supplier HAVING total_qty >= 450 ORDER BY total_qty DESC LIMIT 2'
    );
    assert.equal(res.ok, true);
    assert.equal(res.rows.length, 2);
    assert.equal(res.rows[0].supplier, 'Nordic Sensors');
  });
});

describe('Executive Escalation Email Grader', () => {
  it('awards Executive-Ready score for a tight, quantified, action-oriented 3-sentence brief', () => {
    const draft =
      'Container MSKU-4418920 carrying 1,000 Servo Motors ($45,000) is on Customs Hold in Long Beach due to an Incoterm discrepancy, putting 4% OTIF at risk. I have already contacted the supplier for an amended Commercial Invoice and alerted our customs broker to file the correction immediately. Next update by 3:00 PM today once CBP releases the entry.';
    const res = gradeEscalationEmail(draft);
    assert.equal(res.score, 100);
    assert.equal(res.grade, 'Executive-Ready');
  });

  it('flags vague one-liner drafts as Needs Tightening', () => {
    const res = gradeEscalationEmail('Hey there is a problem with a shipment please help.');
    assert.equal(res.grade, 'Needs Tightening');
    assert.ok(res.score < 70);
  });
});

describe('Spaced-Repetition Weak-Spot Queue', () => {
  it('prioritizes low-scoring scenarios (<85%) and unresolved SAP tickets first', () => {
    const firstScenarioId = ALL_SCENARIOS[0].id;
    const state = {
      ...DEFAULT_PROGRESS_STATE,
      completedScenarios: {
        [firstScenarioId]: { score: 62, rating: 'Needs Coaching' as const, completedAt: '2026-12-01T00:00:00Z' },
      },
    };
    const queue = buildWeakSpotQueue(state);
    assert.ok(queue.length >= 3);
    assert.equal(queue[0].category, 'Crisis Retry');
    assert.equal(queue[0].priority, 'high');
    assert.ok(queue.some((q) => q.category === 'SAP S/4HANA Ticket'));
  });
});

describe('Zero-Cost Device Transfer Sync Code', () => {
  it('round-trips progress state losslessly and rejects tampered codes', () => {
    const state = {
      ...DEFAULT_PROGRESS_STATE,
      xp: 840,
      onboardingCompleted: true,
      roadmapDaysDone: [1, 2, 3, 5],
    };
    const code = encodeSyncCode(state);
    assert.ok(code.startsWith('LSPRO1:'));
    const decoded = decodeSyncCode(code);
    assert.ok(decoded);
    assert.equal(decoded?.xp, 840);
    assert.deepEqual(decoded?.roadmapDaysDone, [1, 2, 3, 5]);

    assert.equal(decodeSyncCode('INVALID_CODE'), null);
    assert.equal(decodeSyncCode('LSPRO1:not_valid_base64!!!'), null);
  });
});
