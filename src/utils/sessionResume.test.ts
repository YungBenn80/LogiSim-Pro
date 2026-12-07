import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  clearModuleWorkspace,
  DEFAULT_SESSION_RESUME_STATE,
  formatRelativeResumeTime,
  reconstructScenarioDecisions,
  resolveLaunchModule,
  sanitizeSessionState,
} from './sessionResume';
import { ALL_SCENARIOS } from '../data/scenarios';

describe('Session Auto-Resume Engine', () => {
  it('sanitizes valid persisted workspace snapshots and rejects invalid values safely', () => {
    const clean = sanitizeSessionState({
      activeModule: 'sap',
      lastActivity: {
        module: 'sap',
        moduleBadge: 'Module D · SAP SD',
        title: 'VL01N — Create Outbound Delivery',
        detail: 'Step 2 of 4 · Draft saved',
        inProgress: true,
        updatedAt: '2026-12-06T20:00:00.000Z',
      },
      scrollYByModule: { sap: 420.7, invalidMod: 999 },
      sap: {
        activeTab: 'sd',
        stepIdxByTrack: { sd: 1 },
        formValues: { 'sd-2': { shippingPoint: '1710' } },
      },
      scenarios: {
        activeScenarioId: ALL_SCENARIOS[0].id,
        stageIdx: 1,
        decisionOptionIds: [ALL_SCENARIOS[0].stages[0].options[0].id],
      },
    });

    assert.equal(clean.activeModule, 'sap');
    assert.equal(clean.lastActivity?.title, 'VL01N — Create Outbound Delivery');
    assert.equal(clean.scrollYByModule.sap, 421);
    assert.equal('invalidMod' in clean.scrollYByModule, false);
    assert.equal(clean.sap.activeTab, 'sd');
    assert.equal(clean.sap.stepIdxByTrack.sd, 1);
    assert.equal(clean.sap.formValues['sd-2']?.shippingPoint, '1710');
    assert.equal(clean.scenarios.stageIdx, 1);

    const corrupted = sanitizeSessionState({ activeModule: 'not-a-module', labs: { activeLab: 'bad' } });
    assert.equal(corrupted.activeModule, 'dashboard');
    assert.equal(corrupted.labs.activeLab, 'inventory');
    assert.equal(sanitizeSessionState(null), DEFAULT_SESSION_RESUME_STATE);
  });

  it('automatically launches into the exact last visited non-dashboard module', () => {
    const midScenario = sanitizeSessionState({ activeModule: 'scenarios' });
    assert.equal(resolveLaunchModule(midScenario, true), 'scenarios');
    assert.equal(resolveLaunchModule(midScenario, false), 'scenarios');
    assert.equal(resolveLaunchModule(DEFAULT_SESSION_RESUME_STATE, false), 'dashboard');
  });

  it('reconstructs mid-flight crisis scenario decision logs accurately for live KPI restoration', () => {
    const scenario = ALL_SCENARIOS[0];
    const opt0 = scenario.stages[0].options[0];
    const opt1 = scenario.stages[1]?.options[1];
    const ids = opt1 ? [opt0.id, opt1.id] : [opt0.id];

    const logs = reconstructScenarioDecisions(scenario, ids);
    assert.equal(logs.length, ids.length);
    assert.equal(logs[0].stageTitle, scenario.stages[0].stageTitle);
    assert.equal(logs[0].option.id, opt0.id);

    const withUnknown = reconstructScenarioDecisions(scenario, ['unknown-id']);
    assert.equal(withUnknown.length, 0);
  });

  it('clears only the targeted module workspace and lastActivity on module reset', () => {
    const populated = sanitizeSessionState({
      activeModule: 'sap',
      lastActivity: {
        module: 'sap',
        moduleBadge: 'Module D · SAP MM',
        title: 'ME21N',
        detail: 'Step 2',
        inProgress: true,
        updatedAt: '2026-12-06T20:00:00.000Z',
      },
      scrollYByModule: { sap: 300, labs: 150 },
      sap: { activeTab: 'sd', stepIdxByTrack: { sd: 2 } },
      labs: { activeLab: 'freight' },
    });

    const clearedSap = clearModuleWorkspace(populated, 'sap');
    assert.equal(clearedSap.lastActivity, null);
    assert.equal(clearedSap.sap.activeTab, 'mm');
    assert.equal(clearedSap.scrollYByModule.sap, undefined);
    assert.equal(clearedSap.scrollYByModule.labs, 150);
    assert.equal(clearedSap.labs.activeLab, 'freight');
  });

  it('formats relative resume timestamps cleanly', () => {
    const now = Date.parse('2026-12-06T23:00:00.000Z');
    assert.equal(formatRelativeResumeTime('2026-12-06T22:59:35.000Z', now), 'just now');
    assert.equal(formatRelativeResumeTime('2026-12-06T22:45:00.000Z', now), '15m ago');
    assert.equal(formatRelativeResumeTime('2026-12-06T20:00:00.000Z', now), '3h ago');
    assert.equal(formatRelativeResumeTime('2026-12-05T21:00:00.000Z', now), 'yesterday');
  });
});
