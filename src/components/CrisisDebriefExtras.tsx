import React, { useState } from 'react';
import {
  CheckCircle2,
  GitBranch,
  Mail,
  Sparkles,
  XCircle,
} from 'lucide-react';
import type { CrisisScenario, ScenarioOption } from '../types';
import { gradeEscalationEmail } from '../utils/opsLabsEngine';

interface CrisisDebriefExtrasProps {
  scenario: CrisisScenario;
  history: { stageTitle: string; option: ScenarioOption }[];
}

export function CrisisDebriefExtras({ scenario, history }: CrisisDebriefExtrasProps) {
  const [emailDraft, setEmailDraft] = useState('');
  const [showSample, setShowSample] = useState(false);

  const rubric = emailDraft.trim().length > 0 ? gradeEscalationEmail(emailDraft) : null;

  const sampleBrief = `Team — We experienced a disruption during "${scenario.title}" impacting ${scenario.domain} OTIF and cost exposure. I have already executed our containment plan (${history[0]?.option.rationaleTag ?? 'immediate operational mitigation'}) and aligned carrier/warehouse teams to protect SLA delivery. Next status update will be sent by 3:00 PM today once final confirmation clears.`;

  return (
    <div className="space-y-6">
      {/* 1. Decision Tree Post-Mortem: Chosen vs Optimal Alternate Branches */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-teal-600 dark:text-teal-400">
              <GitBranch className="w-3.5 h-3.5" />
              <span>After-Action Decision Tree Replay</span>
            </div>
            <h4 className="text-base font-bold text-slate-900 dark:text-white mt-0.5">
              Your Path vs. Optimal Alternate Branch
            </h4>
          </div>
        </div>

        <div className="space-y-3">
          {scenario.stages.map((stage, idx) => {
            const chosen = history[idx]?.option;
            const optimal = stage.options.find((o) => o.quality === 'optimal') ?? stage.options[0];
            if (!chosen) return null;
            const matchedOptimal = chosen.id === optimal.id;

            return (
              <div
                key={stage.stageTitle}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-4 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-900 dark:text-white">
                    Stage {idx + 1}: {stage.stageTitle}
                  </span>
                  <span
                    className={`text-[11px] font-semibold ${
                      matchedOptimal
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-amber-600 dark:text-amber-400'
                    }`}
                  >
                    {matchedOptimal ? 'Matched Optimal Branch ✓' : 'Alternate Branch Available'}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  {/* Chosen Branch */}
                  <div className="p-3 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-1.5">
                    <p className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
                      Your Decision ({chosen.quality})
                    </p>
                    <p className="font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                      {chosen.label}
                    </p>
                    <p className="font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                      OTIF {chosen.kpiDelta.otifDelta >= 0 ? '+' : ''}
                      {chosen.kpiDelta.otifDelta}% · Cost {chosen.kpiDelta.costImpact >= 0 ? '+$' : '-$'}
                      {Math.abs(chosen.kpiDelta.costImpact).toLocaleString()} · Risk{' '}
                      {chosen.kpiDelta.complianceRisk >= 0 ? '+' : ''}
                      {chosen.kpiDelta.complianceRisk}
                    </p>
                  </div>

                  {/* Optimal Branch Comparison */}
                  <div className="p-3 rounded-lg bg-emerald-50/60 dark:bg-emerald-950/25 border border-emerald-200 dark:border-emerald-800/70 space-y-1.5">
                    <p className="font-mono text-[10px] uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                      Director-Ready Optimal Branch
                    </p>
                    <p className="font-semibold text-emerald-950 dark:text-emerald-100 leading-snug">
                      {optimal.label}
                    </p>
                    <p className="font-mono text-[11px] text-emerald-700 dark:text-emerald-300 tabular-nums">
                      OTIF {optimal.kpiDelta.otifDelta >= 0 ? '+' : ''}
                      {optimal.kpiDelta.otifDelta}% · Cost {optimal.kpiDelta.costImpact >= 0 ? '+$' : '-$'}
                      {Math.abs(optimal.kpiDelta.costImpact).toLocaleString()} · Risk{' '}
                      {optimal.kpiDelta.complianceRisk >= 0 ? '+' : ''}
                      {optimal.kpiDelta.complianceRisk}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 2. Stakeholder Escalation Email Drafter */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-teal-600 dark:text-teal-400">
              <Mail className="w-3.5 h-3.5" />
              <span>Executive Communication Drill</span>
            </div>
            <h4 className="text-base font-bold text-slate-900 dark:text-white mt-0.5">
              Draft a 3-Sentence Stakeholder Escalation Update
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Practice briefing your Operations Director: (1) Quantified Impact & Root Cause, (2) Action Already Taken, (3) ETA or Decision Ask.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowSample((s) => !s)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap"
          >
            <Sparkles className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
            <span>{showSample ? 'Hide Example' : 'See VP-Ready Example'}</span>
          </button>
        </div>

        {showSample && (
          <div className="p-3.5 rounded-xl bg-teal-50/70 dark:bg-teal-950/30 border border-teal-200 dark:border-teal-800 text-xs text-teal-900 dark:text-teal-100 leading-relaxed">
            <p className="font-bold mb-1">Model 3-Sentence Executive Brief:</p>
            <p>{sampleBrief}</p>
          </div>
        )}

        <textarea
          value={emailDraft}
          onChange={(e) => setEmailDraft(e.target.value)}
          rows={4}
          placeholder="Example: Container #... is delayed 48 hrs risking $8,400 OTIF penalty. I have already rerouted 40% via air freight and notified the customer DC. Next update by 3:00 PM today upon carrier pickup confirmation."
          aria-label="Executive escalation email draft"
          className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-500"
        />

        {rubric && (
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-slate-900 dark:text-white">
                  Offline Rubric Score: {rubric.score}/100 ({rubric.grade})
                </span>
              </div>
              <span className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                {rubric.sentenceCount} sentences · {rubric.wordCount} words
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {rubric.checks.map((chk) => (
                <div
                  key={chk.label}
                  className={`p-2.5 rounded-lg border text-xs flex items-start gap-2 ${
                    chk.passed
                      ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {chk.passed ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                  ) : (
                    <XCircle className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                  )}
                  <div>
                    <p className="font-semibold">{chk.label}</p>
                    {!chk.passed && <p className="text-[11px] text-slate-500 mt-0.5">{chk.tip}</p>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
