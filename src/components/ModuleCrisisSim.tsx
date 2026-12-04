import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  DollarSign,
  FileText,
  Lightbulb,
  Mail,
  RotateCcw,
  ShieldAlert,
  Terminal,
  TrendingUp,
} from 'lucide-react';
import { ALL_SCENARIOS } from '../data/scenarios';
import { useApp } from '../context/AppContext';
import { GlossaryTerm } from './GlossaryTerm';
import { AnimatedTabs, TabPanelTransition } from './MotionPrimitives';
import type { CrisisScenario, DifficultyLevel, ScenarioOption } from '../types';

interface StageDecisionLog {
  stageTitle: string;
  option: ScenarioOption;
}

export function ModuleCrisisSim() {
  const { progress, recordScenarioCompletion, openAiMentorWithPrompt } = useApp();
  const [difficultyFilter, setDifficultyFilter] = useState<'All' | DifficultyLevel>('All');
  const [activeScenarioId, setActiveScenarioId] = useState<string | null>(null);

  // Active simulation runtime state
  const [stageIdx, setStageIdx] = useState(0);
  const [guidedHint, setGuidedHint] = useState(false);
  const [selectedOption, setSelectedOption] = useState<ScenarioOption | null>(null);
  const [decisionLogs, setDecisionLogs] = useState<StageDecisionLog[]>([]);
  const [finished, setFinished] = useState(false);

  const activeScenario: CrisisScenario | null = useMemo(
    () => ALL_SCENARIOS.find((s) => s.id === activeScenarioId) ?? null,
    [activeScenarioId]
  );

  const filteredScenarios = useMemo(() => {
    if (difficultyFilter === 'All') return ALL_SCENARIOS;
    return ALL_SCENARIOS.filter((s) => s.difficulty === difficultyFilter);
  }, [difficultyFilter]);

  const startScenario = (scenarioId: string) => {
    setActiveScenarioId(scenarioId);
    setStageIdx(0);
    setGuidedHint(false);
    setSelectedOption(null);
    setDecisionLogs([]);
    setFinished(false);
  };

  // Compute live KPI meters from baseline + all submitted decisions
  const liveKpis = useMemo(() => {
    if (!activeScenario) return null;
    const base = activeScenario.baselineKpis;
    let costImpact = 0;
    let otif = base.otif;
    let leadTimeDays = base.leadTimeDays;
    let complianceRisk = base.complianceRisk;

    for (const log of decisionLogs) {
      costImpact += log.option.kpiDelta.costImpact;
      otif += log.option.kpiDelta.otifDelta;
      leadTimeDays += log.option.kpiDelta.leadTimeDelta;
      complianceRisk += log.option.kpiDelta.complianceRisk;
    }

    return {
      costImpact,
      otif: Math.max(0, Math.min(100, otif)),
      leadTimeDays: Math.max(1, leadTimeDays),
      complianceRisk: Math.max(0, Math.min(100, complianceRisk)),
    };
  }, [activeScenario, decisionLogs]);

  const handleChooseOption = (opt: ScenarioOption) => {
    if (!activeScenario || selectedOption) return;
    const stage = activeScenario.stages[stageIdx];
    setSelectedOption(opt);
    setDecisionLogs((prev) => [...prev, { stageTitle: stage.stageTitle, option: opt }]);
  };

  const handleAdvance = () => {
    if (!activeScenario) return;
    if (stageIdx < activeScenario.stages.length - 1) {
      setStageIdx((i) => i + 1);
      setSelectedOption(null);
      setGuidedHint(false);
    } else {
      // Score scenario deterministically based on decision quality
      const totalStages = decisionLogs.length || 1;
      const earned = decisionLogs.reduce((sum, l) => {
        if (l.option.quality === 'optimal') return sum + 100;
        if (l.option.quality === 'acceptable') return sum + 68;
        return sum + 30;
      }, 0);
      const finalScore = Math.round(earned / totalStages);
      const rating: 'Director-Ready' | 'Solid Operator' | 'Needs Coaching' =
        finalScore >= 85 ? 'Director-Ready' : finalScore >= 60 ? 'Solid Operator' : 'Needs Coaching';
      recordScenarioCompletion(activeScenario.id, finalScore, rating);
      setFinished(true);
    }
  };

  // CATALOG VIEW
  if (!activeScenario) {
    const completedCount = Object.keys(progress.completedScenarios).length;
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-indigo-700">
              Module B · 20 Branching Supply Chain Scenarios
            </p>
            <h2 className="mt-0.5 font-display text-2xl font-bold text-slate-900">
              Real-World Crisis & Operations Simulator
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Start with Beginner scenarios (#1, #2, #4, #7, #9, #16, #19) and progress to Intermediate & Managerial cases.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span className="font-mono text-xs font-semibold text-slate-600 tabular-nums">
              {completedCount} / {ALL_SCENARIOS.length} Completed
            </span>
            <AnimatedTabs
              layoutId="crisis-difficulty-tabs"
              activeId={difficultyFilter}
              onChange={setDifficultyFilter}
              tabs={[
                { id: 'All', label: 'All' },
                { id: 'Beginner', label: 'Beginner' },
                { id: 'Intermediate', label: 'Intermediate' },
                { id: 'Managerial', label: 'Managerial' },
              ]}
            />
          </div>
        </div>

        <TabPanelTransition panelKey={difficultyFilter}>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredScenarios.map((scn) => {
            const record = progress.completedScenarios[scn.id];
            const diffColor =
              scn.difficulty === 'Beginner'
                ? 'text-emerald-700'
                : scn.difficulty === 'Intermediate'
                ? 'text-amber-700'
                : 'text-rose-700';

            return (
              <article
                key={scn.id}
                className="surface-card surface-card-interactive flex flex-col justify-between rounded-2xl p-5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono font-bold text-slate-800">
                        #{String(scn.number).padStart(2, '0')}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className={`font-semibold ${diffColor}`}>{scn.difficulty}</span>
                      <span aria-hidden="true">·</span>
                      <span>{scn.estimatedMinutes} min</span>
                    </div>
                    {record && (
                      <span className="inline-flex items-center gap-1 font-mono font-semibold text-emerald-700 tabular-nums">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {record.score}%
                      </span>
                    )}
                  </div>

                  <h3 className="mt-2 font-display text-base font-bold text-slate-900">
                    {scn.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{scn.summary}</p>
                  <p className="mt-2.5 text-[11px] font-medium text-slate-500">{scn.domain}</p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                  <span className="text-[11px] text-slate-500">
                    {scn.stages.length} decision stages
                  </span>
                  <button
                    type="button"
                    onClick={() => startScenario(scn.id)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-600 transition-colors whitespace-nowrap"
                  >
                    {record ? 'Replay Simulation' : 'Start Simulation'}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
        </TabPanelTransition>
      </div>
    );
  }

  // ACTIVE SCENARIO SIMULATION VIEW
  const stage = activeScenario.stages[stageIdx];
  const completionRecord = progress.completedScenarios[activeScenario.id];

  return (
    <div className="space-y-6">
      {/* Top Scenario Navigation Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setActiveScenarioId(null)}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 whitespace-nowrap"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to All 20 Scenarios
        </button>

        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
          <span className="font-mono font-bold text-slate-800">
            Scenario #{String(activeScenario.number).padStart(2, '0')}
          </span>
          <span aria-hidden="true">·</span>
          <span>{activeScenario.difficulty}</span>
          <span aria-hidden="true">·</span>
          <span>{activeScenario.domain}</span>
        </div>
      </div>

      {/* Live 4-KPI Operations Telemetry Strip */}
      {liveKpis && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>Net Cost Impact</span>
              <DollarSign className="h-4 w-4 text-slate-400" />
            </div>
            <p
              className={`mt-1 font-mono text-xl font-bold tabular-nums ${
                liveKpis.costImpact >= 0 ? 'text-emerald-700' : 'text-rose-700'
              }`}
            >
              {liveKpis.costImpact >= 0 ? '+' : '-'}${Math.abs(liveKpis.costImpact).toLocaleString()}
            </p>
            <p className="text-[11px] text-slate-500">
              Reserve: ${activeScenario.baselineKpis.budgetReserve.toLocaleString()}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>Service Level (OTIF)</span>
              <TrendingUp className="h-4 w-4 text-slate-400" />
            </div>
            <p
              className={`mt-1 font-mono text-xl font-bold tabular-nums ${
                liveKpis.otif >= 95
                  ? 'text-emerald-700'
                  : liveKpis.otif >= 88
                  ? 'text-amber-700'
                  : 'text-rose-700'
              }`}
            >
              {liveKpis.otif}%
            </p>
            <p className="text-[11px] text-slate-500">Target ≥ 95%</p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>Effective Lead Time</span>
              <Clock className="h-4 w-4 text-slate-400" />
            </div>
            <p className="mt-1 font-mono text-xl font-bold text-slate-900 tabular-nums">
              {liveKpis.leadTimeDays} days
            </p>
            <p className="text-[11px] text-slate-500">
              Baseline: {activeScenario.baselineKpis.leadTimeDays} days
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>Compliance Risk Index</span>
              <ShieldAlert className="h-4 w-4 text-slate-400" />
            </div>
            <p
              className={`mt-1 font-mono text-xl font-bold tabular-nums ${
                liveKpis.complianceRisk <= 15
                  ? 'text-emerald-700'
                  : liveKpis.complianceRisk <= 35
                  ? 'text-amber-700'
                  : 'text-rose-700'
              }`}
            >
              {liveKpis.complianceRisk} / 100
            </p>
            <p className="text-[11px] text-slate-500">Lower is safer</p>
          </div>
        </div>
      )}

      {/* COMPLETED DEBRIEF SCREEN OR ACTIVE STAGE */}
      <TabPanelTransition panelKey={finished ? 'debrief' : `stage-${stageIdx}`}>
      {finished ? (
        <div className="surface-card rounded-2xl p-6 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <p className="text-xs font-semibold text-emerald-700">
                Simulation Complete · +75 XP Recorded
              </p>
              <h2 className="mt-1 font-display text-2xl font-bold text-slate-900">
                {activeScenario.title} — Director Debrief
              </h2>
            </div>
            {completionRecord && (
              <div className="rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2.5 text-right">
                <p className="text-[11px] font-medium text-indigo-700">Final Rating</p>
                <p className="font-mono text-xl font-bold text-indigo-950 tabular-nums">
                  {completionRecord.score}% · {completionRecord.rating}
                </p>
              </div>
            )}
          </div>

          <div className="rounded-xl border border-indigo-100 bg-indigo-50/50 p-4 text-sm text-indigo-950">
            <span className="font-bold">Core Job Takeaway: </span>
            {activeScenario.keyTakeaway}
          </div>

          <div className="space-y-3">
            <h3 className="font-display text-sm font-bold text-slate-900">
              Step-by-Step Mentor Breakdown of Your Decisions
            </h3>
            {decisionLogs.map((log, i) => (
              <div key={i} className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-slate-900">{log.stageTitle}</span>
                  <span
                    className={`font-semibold ${
                      log.option.quality === 'optimal'
                        ? 'text-emerald-700'
                        : log.option.quality === 'acceptable'
                        ? 'text-amber-700'
                        : 'text-rose-700'
                    }`}
                  >
                    {log.option.quality === 'optimal'
                      ? 'Optimal Decision'
                      : log.option.quality === 'acceptable'
                      ? 'Acceptable Trade-Off'
                      : 'High-Risk Choice'}{' '}
                    · {log.option.rationaleTag}
                  </span>
                </div>
                <p className="text-xs font-medium text-slate-800">
                  Your choice: {log.option.label}
                </p>
                <p className="text-xs leading-relaxed text-slate-600">
                  <span className="font-semibold text-slate-800">Why: </span>
                  {log.option.mentorExplanation}
                </p>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => startScenario(activeScenario.id)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Replay Case
              </button>
              <button
                type="button"
                onClick={() =>
                  openAiMentorWithPrompt(
                    `In the scenario "${activeScenario.title}", explain the key trade-offs and how I should explain this situation in a logistics job interview.`
                  )
                }
                className="rounded-lg border border-indigo-200 bg-indigo-50 px-3.5 py-2 text-xs font-semibold text-indigo-800 hover:bg-indigo-100 whitespace-nowrap"
              >
                Discuss with AI Mentor
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                const next = ALL_SCENARIOS.find((s) => s.number === activeScenario.number + 1);
                if (next) startScenario(next.id);
                else setActiveScenarioId(null);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 whitespace-nowrap"
            >
              {activeScenario.number < ALL_SCENARIOS.length ? 'Next Scenario' : 'Return to Catalog'}
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      ) : (
        /* ACTIVE STAGE WORKSPACE */
        <div className="space-y-5">
          {/* Brief + Glossary Terms + Hint Toggle */}
          <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="font-mono text-xs font-semibold text-indigo-700">
                  Stage {stageIdx + 1} of {activeScenario.stages.length}
                </p>
                <h2 className="mt-1 font-display text-xl font-bold text-slate-900">
                  {activeScenario.title}: {stage.stageTitle}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setGuidedHint((h) => !h)}
                aria-expanded={guidedHint}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                  guidedHint
                    ? 'border-amber-300 bg-amber-50 text-amber-900'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Lightbulb className="h-3.5 w-3.5" />
                {guidedHint ? 'Hide Guided Hint' : 'Show Guided Hint'}
              </button>
            </div>

            <p className="text-sm leading-relaxed text-slate-700">{stage.situationBrief}</p>

            {/* Key Glossary Terms for this Scenario */}
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span>Key concepts:</span>
              {activeScenario.glossaryTerms.map((term, idx) => (
                <React.Fragment key={term}>
                  <GlossaryTerm term={term} />
                  {idx < activeScenario.glossaryTerms.length - 1 && (
                    <span aria-hidden="true">·</span>
                  )}
                </React.Fragment>
              ))}
            </div>

            {guidedHint && (
              <div className="rounded-lg border border-amber-200 bg-amber-50 p-3.5 text-xs leading-relaxed text-amber-950">
                <span className="font-bold">Director Hint: </span>
                {stage.hint}
              </div>
            )}

            {/* Realistic Incoming Emails, ERP Cards & Shipping Docs */}
            <div className="grid gap-4 pt-2 md:grid-cols-2">
              {stage.documents.map((doc, idx) => {
                const DocIcon =
                  doc.type === 'email'
                    ? Mail
                    : doc.type === 'erp'
                    ? Terminal
                    : FileText;
                return (
                  <div
                    key={idx}
                    className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3"
                  >
                    <div className="flex items-start gap-2.5 border-b border-slate-200 pb-2.5">
                      <DocIcon className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
                      <div className="min-w-0">
                        <h3 className="font-display text-xs font-bold text-slate-900">
                          {doc.title}
                        </h3>
                        <p className="text-[11px] text-slate-500">{doc.subtitle}</p>
                      </div>
                    </div>

                    <dl className="space-y-1.5 text-xs">
                      {doc.fields.map((f) => (
                        <div key={f.label} className="flex items-start justify-between gap-3">
                          <dt className="text-slate-500">{f.label}</dt>
                          <dd
                            className={`text-right font-mono font-semibold ${
                              f.highlight === 'critical'
                                ? 'text-rose-700'
                                : f.highlight === 'warning'
                                ? 'text-amber-700'
                                : 'text-slate-900'
                            }`}
                          >
                            {f.value}
                          </dd>
                        </div>
                      ))}
                    </dl>

                    {doc.body && (
                      <p className="border-t border-slate-200 pt-2.5 text-xs leading-relaxed text-slate-700">
                        {doc.body}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Decision Options */}
          <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-3">
            <h3 className="font-display text-sm font-bold text-slate-900">
              Choose Your Operational Action
            </h3>

            <div className="space-y-2.5">
              {stage.options.map((opt) => {
                const isPicked = selectedOption?.id === opt.id;
                let borderStyle =
                  'border-slate-200 bg-white hover:border-indigo-400 hover:bg-indigo-50/30';
                if (selectedOption) {
                  if (isPicked && opt.quality === 'optimal') {
                    borderStyle = 'border-emerald-500 bg-emerald-50/70';
                  } else if (isPicked && opt.quality === 'acceptable') {
                    borderStyle = 'border-amber-400 bg-amber-50/70';
                  } else if (isPicked) {
                    borderStyle = 'border-rose-400 bg-rose-50/70';
                  } else {
                    borderStyle = 'border-slate-200 bg-slate-50/50 opacity-60';
                  }
                }

                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={Boolean(selectedOption)}
                    onClick={() => handleChooseOption(opt)}
                    className={`w-full rounded-xl border p-4 text-left transition-all ${borderStyle}`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <span className="text-sm font-semibold text-slate-900">{opt.label}</span>
                      {selectedOption && isPicked && (
                        <span className="shrink-0 font-mono text-xs font-bold text-slate-700">
                          {opt.rationaleTag}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Immediate Step-by-Step Mentor Breakdown after Selection */}
            {selectedOption && (
              <div
                className={`mt-4 rounded-xl border p-4 space-y-2.5 ${
                  selectedOption.quality === 'optimal'
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-950'
                    : selectedOption.quality === 'acceptable'
                    ? 'border-amber-200 bg-amber-50 text-amber-950'
                    : 'border-rose-200 bg-rose-50 text-rose-950'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-sm font-bold">
                    {selectedOption.quality === 'optimal' ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    ) : (
                      <AlertTriangle className="h-4 w-4 text-amber-600" />
                    )}
                    {selectedOption.quality === 'optimal'
                      ? 'Strong Operational Call'
                      : selectedOption.quality === 'acceptable'
                      ? 'Workable, But Suboptimal Trade-Off'
                      : 'Risky Operational Call'}
                  </span>
                  <span className="font-mono text-xs font-semibold tabular-nums">
                    OTIF {selectedOption.kpiDelta.otifDelta >= 0 ? '+' : ''}
                    {selectedOption.kpiDelta.otifDelta}% · Cost{' '}
                    {selectedOption.kpiDelta.costImpact >= 0 ? '+' : '-'}$
                    {Math.abs(selectedOption.kpiDelta.costImpact).toLocaleString()}
                  </span>
                </div>

                <p className="text-xs font-semibold">{selectedOption.outcomeSummary}</p>
                <p className="text-xs leading-relaxed">
                  <span className="font-bold">Mentor Breakdown: </span>
                  {selectedOption.mentorExplanation}
                </p>

                <div className="pt-2 flex justify-end">
                  <button
                    type="button"
                    onClick={handleAdvance}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 whitespace-nowrap"
                  >
                    {stageIdx < activeScenario.stages.length - 1
                      ? 'Proceed to Next Stage'
                      : 'View Director Debrief'}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
      </TabPanelTransition>
    </div>
  );
}
