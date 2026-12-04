import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Lightbulb,
  Play,
  RotateCcw,
  Terminal,
  Wrench,
  XCircle,
} from 'lucide-react';
import { SAP_ERROR_TICKETS, SAP_FLASH_CARDS, SAP_TRACKS } from '../data/sapLab';
import { useApp } from '../context/AppContext';
import { GlossaryTerm } from './GlossaryTerm';
import { AnimatedTabs, TabPanelTransition } from './MotionPrimitives';
import type { SapTrack } from '../types';

type SapTab = 'mm' | 'sd' | 'ewm' | 'tm' | 'drills';

export function ModuleSapLab() {
  const {
    progress,
    recordSapStepCompleted,
    recordSapTicketResolved,
    recordSapFlashScore,
  } = useApp();

  const [activeTab, setActiveTab] = useState<SapTab>('mm');
  const [guidedMode, setGuidedMode] = useState(true);
  const [stepIdxByTrack, setStepIdxByTrack] = useState<Record<string, number>>({
    mm: 0,
    sd: 0,
    ewm: 0,
    tm: 0,
  });
  const [formValues, setFormValues] = useState<Record<string, Record<string, string>>>({});
  const [stepStatus, setStepStatus] = useState<
    Record<string, { passed: boolean; message: string; docNo?: string }>
  >({});

  // Flash Drill state
  const [flashActive, setFlashActive] = useState(false);
  const [flashIdx, setFlashIdx] = useState(0);
  const [flashScore, setFlashScore] = useState(0);
  const [flashTimeLeft, setFlashTimeLeft] = useState(90);
  const [flashPicked, setFlashPicked] = useState<number | null>(null);
  const [flashFinished, setFlashFinished] = useState(false);

  // Error Ticket state
  const [ticketPicks, setTicketPicks] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!flashActive || flashFinished) return;
    if (flashTimeLeft <= 0) {
      setFlashFinished(true);
      setFlashActive(false);
      recordSapFlashScore(Math.round((flashScore / SAP_FLASH_CARDS.length) * 100));
      return;
    }
    const timer = window.setInterval(() => {
      setFlashTimeLeft((t) => t - 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [flashActive, flashFinished, flashTimeLeft, flashScore, recordSapFlashScore]);

  const currentTrack: SapTrack | undefined = SAP_TRACKS.find((t) => t.id === activeTab);
  const activeStepIdx = currentTrack ? stepIdxByTrack[currentTrack.id] ?? 0 : 0;
  const activeStep = currentTrack ? currentTrack.steps[activeStepIdx] : null;

  const handleFieldChange = (stepId: string, fieldKey: string, value: string) => {
    setFormValues((prev) => ({
      ...prev,
      [stepId]: { ...(prev[stepId] ?? {}), [fieldKey]: value },
    }));
  };

  const handleAutoFillGuided = () => {
    if (!activeStep) return;
    const filled: Record<string, string> = {};
    for (const f of activeStep.fields) {
      filled[f.key] = f.expectedValue;
    }
    setFormValues((prev) => ({ ...prev, [activeStep.id]: filled }));
  };

  const handleExecuteTransaction = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeStep) return;
    const vals = formValues[activeStep.id] ?? {};
    const mismatches: string[] = [];

    for (const f of activeStep.fields) {
      const actual = (vals[f.key] ?? '').trim().toLowerCase();
      const expected = f.expectedValue.trim().toLowerCase();
      if (!actual || actual !== expected) {
        mismatches.push(`${f.label} (expected: ${f.expectedValue})`);
      }
    }

    if (mismatches.length === 0) {
      recordSapStepCompleted(activeStep.id);
      setStepStatus((prev) => ({
        ...prev,
        [activeStep.id]: {
          passed: true,
          docNo: activeStep.docOutputPrefix,
          message: `Transaction ${activeStep.tcode} executed cleanly — ${activeStep.docOutputPrefix} generated.`,
        },
      }));
    } else {
      setStepStatus((prev) => ({
        ...prev,
        [activeStep.id]: {
          passed: false,
          message: `SAP Validation Error: Check ${mismatches.join('; ')}.`,
        },
      }));
    }
  };

  const startFlashDrill = () => {
    setFlashActive(true);
    setFlashIdx(0);
    setFlashScore(0);
    setFlashTimeLeft(90);
    setFlashPicked(null);
    setFlashFinished(false);
  };

  const handleFlashPick = (idx: number) => {
    if (flashPicked !== null) return;
    const card = SAP_FLASH_CARDS[flashIdx];
    const isCorrect = idx === card.correctIndex;
    setFlashPicked(idx);
    const nextScore = isCorrect ? flashScore + 1 : flashScore;
    if (isCorrect) setFlashScore(nextScore);
  };

  const handleFlashNext = () => {
    if (flashIdx < SAP_FLASH_CARDS.length - 1) {
      setFlashIdx((i) => i + 1);
      setFlashPicked(null);
    } else {
      setFlashFinished(true);
      setFlashActive(false);
      recordSapFlashScore(Math.round((flashScore / SAP_FLASH_CARDS.length) * 100));
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-indigo-700">
            Module D · SAP Fiori Horizon Practice Environment
          </p>
          <h2 className="mt-0.5 font-display text-2xl font-bold text-slate-900">
            SAP S/4HANA Logistics & Supply Chain Practice Lab
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Learn real SAP MM, SD, EWM, and TM transactions visually without needing a paid SAP server.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setGuidedMode((g) => !g)}
          className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
            guidedMode
              ? 'border-indigo-300 bg-indigo-50 text-indigo-800'
              : 'border-slate-200 bg-white text-slate-600'
          }`}
        >
          <Lightbulb className="h-3.5 w-3.5" />
          Guided Mode / Hints: {guidedMode ? 'ON' : 'OFF'}
        </button>
      </div>

      {/* 5-Track Gliding Selector */}
      <AnimatedTabs
        layoutId="sap-lab-tabs"
        activeId={activeTab}
        onChange={setActiveTab}
        className="w-full"
        tabs={[
          { id: 'mm', label: '1. SAP MM (ME51N → MIRO)' },
          { id: 'sd', label: '2. SAP SD (VA01 → VF01)' },
          { id: 'ewm', label: '3. SAP EWM (HU · Waves · PI01)' },
          { id: 'tm', label: '4. SAP TM (FU · Tender · FSD)' },
          { id: 'drills', label: '5. T-Code Drills & Error Tickets' },
        ]}
      />

      <TabPanelTransition panelKey={activeTab}>
      {/* SAP WORKFLOW TRACKS (MM, SD, EWM, TM) */}
      {currentTrack && activeStep && (
        <div className="space-y-6">
          {/* SAP Fiori Launchpad Stepper Strip */}
          <div className="surface-card rounded-2xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-display text-base font-bold text-slate-900">
                  {currentTrack.name} — {currentTrack.fullName}
                </h3>
                <p className="text-xs text-slate-600">{currentTrack.description}</p>
              </div>
              <span className="font-mono text-xs text-slate-500 tabular-nums">
                {currentTrack.steps.filter((s) => progress.sapStepsCompleted[s.id]).length}/
                {currentTrack.steps.length} Executed
              </span>
            </div>

            <div className="grid gap-3 md:grid-cols-4">
              {currentTrack.steps.map((step, idx) => {
                const isSelected = idx === activeStepIdx;
                const isDone = progress.sapStepsCompleted[step.id];
                return (
                  <button
                    key={step.id}
                    type="button"
                    onClick={() =>
                      setStepIdxByTrack((prev) => ({ ...prev, [currentTrack.id]: idx }))
                    }
                    className={`rounded-xl border p-3.5 text-left transition-all ${
                      isSelected
                        ? 'border-indigo-600 bg-indigo-50/70'
                        : 'border-slate-200 bg-slate-50/50 hover:bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-mono font-bold text-indigo-700">{step.tcode}</span>
                      {isDone ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      ) : (
                        <span className="text-[11px] text-slate-400">Step {idx + 1}</span>
                      )}
                    </div>
                    <p className="mt-1.5 font-display text-xs font-bold text-slate-900">
                      {step.title}
                    </p>
                    <p className="mt-0.5 truncate text-[11px] text-slate-500">{step.fioriApp}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Fiori Horizon Simulated Transaction Screen */}
          <TabPanelTransition panelKey={activeStep.id}>
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="surface-card lg:col-span-8 rounded-2xl overflow-hidden">
              {/* Simulated Fiori Top Shell */}
              <div className="flex items-center justify-between border-b border-white/10 bg-[#142325] px-5 py-3 text-white">
                <div className="flex items-center gap-2.5 text-xs">
                  <Terminal className="h-4 w-4 text-indigo-400" />
                  <span className="font-mono font-bold text-indigo-300">{activeStep.tcode}</span>
                  <span className="text-slate-400">|</span>
                  <span className="font-medium">{activeStep.fioriApp}</span>
                </div>
                <span className="font-mono text-[11px] text-slate-400">Client 800 · Training</span>
              </div>

              <form onSubmit={handleExecuteTransaction} className="p-6 space-y-5">
                <div>
                  <h4 className="font-display text-lg font-bold text-slate-900">
                    {activeStep.title}
                  </h4>
                  <p className="mt-1 text-sm text-slate-600">{activeStep.purpose}</p>
                  <p className="mt-2 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-700">
                    <span className="font-semibold text-slate-900">Beginner Context: </span>
                    {activeStep.beginnerNote}
                  </p>
                </div>

                {guidedMode && (
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-indigo-100 bg-indigo-50/60 p-3 text-xs text-indigo-950">
                    <span>
                      <span className="font-semibold">Guided Hint: </span>
                      {activeStep.hint}
                    </span>
                    <button
                      type="button"
                      onClick={handleAutoFillGuided}
                      className="rounded-md border border-indigo-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-indigo-700 hover:bg-indigo-50 whitespace-nowrap"
                    >
                      Auto-Fill Sample Data
                    </button>
                  </div>
                )}

                <div className="grid gap-4 sm:grid-cols-2">
                  {activeStep.fields.map((field) => {
                    const val = formValues[activeStep.id]?.[field.key] ?? '';
                    return (
                      <div key={field.key}>
                        <label
                          htmlFor={`sap-${activeStep.id}-${field.key}`}
                          className="block text-xs font-semibold text-slate-700"
                        >
                          {field.label}
                        </label>
                        {field.options ? (
                          <select
                            id={`sap-${activeStep.id}-${field.key}`}
                            value={val}
                            onChange={(e) =>
                              handleFieldChange(activeStep.id, field.key, e.target.value)
                            }
                            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none"
                          >
                            <option value="">-- Select Value --</option>
                            {field.options.map((opt) => (
                              <option key={opt} value={opt}>
                                {opt}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <input
                            id={`sap-${activeStep.id}-${field.key}`}
                            type="text"
                            value={val}
                            onChange={(e) =>
                              handleFieldChange(activeStep.id, field.key, e.target.value)
                            }
                            placeholder={field.placeholder}
                            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-xs text-slate-900 focus:border-indigo-500 focus:outline-none"
                          />
                        )}
                        <p className="mt-1 text-[11px] text-slate-500">{field.helperText}</p>
                      </div>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                  <div className="text-xs text-slate-500">
                    Click <GlossaryTerm term={activeStep.tcode} /> for glossary reference
                  </div>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 whitespace-nowrap"
                  >
                    <Play className="h-3.5 w-3.5" />
                    Execute {activeStep.tcode} (Post Document)
                  </button>
                </div>

                {/* SAP Execution Feedback & Mentor Breakdown */}
                {stepStatus[activeStep.id] && (
                  <div
                    className={`rounded-xl border p-4 text-xs leading-relaxed ${
                      stepStatus[activeStep.id].passed
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-950'
                        : 'border-rose-200 bg-rose-50 text-rose-950'
                    }`}
                  >
                    <p className="font-mono font-bold">{stepStatus[activeStep.id].message}</p>
                    {stepStatus[activeStep.id].passed && (
                      <>
                        <p className="mt-1.5">
                          <span className="font-semibold">Step-by-Step Mentor Breakdown: </span>
                          {activeStep.mentorBreakdown}
                        </p>
                        {activeStepIdx < currentTrack.steps.length - 1 && (
                          <div className="mt-3 flex justify-end">
                            <button
                              type="button"
                              onClick={() =>
                                setStepIdxByTrack((prev) => ({
                                  ...prev,
                                  [currentTrack.id]: activeStepIdx + 1,
                                }))
                              }
                              className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
                            >
                              Next SAP Step
                              <ArrowRight className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                )}
              </form>
            </div>

            {/* Right: Stock Types / Status Reference Panel */}
            <div className="lg:col-span-4 rounded-xl border border-slate-200 bg-white p-5 space-y-4">
              <h4 className="font-display text-sm font-bold text-slate-900">
                {currentTrack.name} Core Concepts & Statuses
              </h4>
              <div className="space-y-3">
                {currentTrack.stockOrStatusConcepts.map((c) => (
                  <div
                    key={c.label}
                    className="rounded-lg border border-slate-200 bg-slate-50 p-3"
                  >
                    <p className="font-mono text-xs font-bold text-slate-900">{c.label}</p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">{c.detail}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
          </TabPanelTransition>
        </div>
      )}

      {/* TAB 5: T-CODE FLASH DRILLS & ERROR TROUBLESHOOTING TICKETS */}
      {activeTab === 'drills' && (
        <div className="space-y-6">
          {/* Timed T-Code Flash Drill */}
          <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <h3 className="font-display text-lg font-bold text-slate-900">
                  Timed SAP T-Code Rapid Flash Drill (10 Questions · 90 Seconds)
                </h3>
                <p className="text-xs text-slate-500">
                  Build instant T-code recall for interviews. Best Score:{' '}
                  <strong className="font-mono text-indigo-700">{progress.sapFlashBestScore}%</strong>
                </p>
              </div>
              <div className="flex items-center gap-3">
                {flashActive && (
                  <span className="inline-flex items-center gap-1 font-mono text-sm font-bold text-amber-700 tabular-nums">
                    <Clock className="h-4 w-4" />
                    {flashTimeLeft}s
                  </span>
                )}
                <button
                  type="button"
                  onClick={startFlashDrill}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-600 whitespace-nowrap"
                >
                  {flashActive ? <RotateCcw className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                  {flashActive ? 'Restart Drill' : 'Start 90-Second Drill'}
                </button>
              </div>
            </div>

            {flashActive && !flashFinished && (
              <div className="space-y-4">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>
                    Question {flashIdx + 1} of {SAP_FLASH_CARDS.length} · Module{' '}
                    {SAP_FLASH_CARDS[flashIdx].module}
                  </span>
                  <span className="font-mono font-semibold text-slate-800">
                    Score: {flashScore}/{SAP_FLASH_CARDS.length}
                  </span>
                </div>
                <p className="font-display text-base font-bold text-slate-900">
                  {SAP_FLASH_CARDS[flashIdx].question}
                </p>

                <div className="grid gap-2.5 sm:grid-cols-2">
                  {SAP_FLASH_CARDS[flashIdx].options.map((opt, idx) => {
                    const isPicked = flashPicked === idx;
                    const isCorrect = idx === SAP_FLASH_CARDS[flashIdx].correctIndex;
                    let cls = 'border-slate-200 bg-white hover:border-indigo-400';
                    if (flashPicked !== null) {
                      if (isCorrect) cls = 'border-emerald-500 bg-emerald-50 text-emerald-950';
                      else if (isPicked) cls = 'border-rose-400 bg-rose-50 text-rose-950';
                      else cls = 'border-slate-200 bg-slate-50 opacity-60';
                    }
                    return (
                      <button
                        key={opt}
                        type="button"
                        disabled={flashPicked !== null}
                        onClick={() => handleFlashPick(idx)}
                        className={`rounded-lg border px-4 py-3 text-left font-mono text-sm font-bold transition-colors ${cls}`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>

                {flashPicked !== null && (
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3.5 text-xs">
                    <span className="text-slate-700">{SAP_FLASH_CARDS[flashIdx].explanation}</span>
                    <button
                      type="button"
                      onClick={handleFlashNext}
                      className="rounded-lg bg-indigo-600 px-3.5 py-1.5 font-semibold text-white hover:bg-indigo-700 whitespace-nowrap"
                    >
                      {flashIdx < SAP_FLASH_CARDS.length - 1 ? 'Next Card →' : 'Finish Drill'}
                    </button>
                  </div>
                )}
              </div>
            )}

            {flashFinished && (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-950">
                <p className="font-bold">
                  Flash Drill Complete! You scored {flashScore}/{SAP_FLASH_CARDS.length} (
                  {Math.round((flashScore / SAP_FLASH_CARDS.length) * 100)}%).
                </p>
              </div>
            )}
          </div>

          {/* Hands-On SAP Error Troubleshooting Tickets */}
          <div className="space-y-4">
            <div>
              <h3 className="font-display text-lg font-bold text-slate-900">
                Hands-On SAP Support & Error Troubleshooting Tickets (+40 XP Each)
              </h3>
              <p className="text-xs text-slate-500">
                Diagnose real SAP S/4HANA blocks (MIGO tolerance, VA01 ATP zero-stock, VL06O stuck delivery, MD04 Exception 10).
              </p>
            </div>

            <div className="grid gap-4 lg:grid-cols-2">
              {SAP_ERROR_TICKETS.map((ticket) => {
                const pickedId = ticketPicks[ticket.id];
                const pickedOpt = ticket.options.find((o) => o.id === pickedId);
                const resolved = progress.sapTicketsResolved[ticket.id];

                return (
                  <div
                    key={ticket.id}
                    className="rounded-xl border border-slate-200 bg-white p-5 space-y-4"
                  >
                    <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-3">
                      <div>
                        <p className="font-mono text-xs text-slate-500">
                          {ticket.ticketNumber} · {ticket.module} · {ticket.tcode}
                        </p>
                        <h4 className="mt-1 font-display text-sm font-bold text-rose-700 inline-flex items-center gap-1.5">
                          <AlertTriangle className="h-4 w-4 shrink-0" />
                          {ticket.errorCode}
                        </h4>
                      </div>
                      {resolved && (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 shrink-0">
                          <CheckCircle2 className="h-4 w-4" />
                          Resolved
                        </span>
                      )}
                    </div>

                    <p className="text-xs leading-relaxed text-slate-700">{ticket.symptom}</p>

                    <dl className="rounded-lg border border-slate-200 bg-slate-50 p-3 space-y-1.5 text-xs">
                      {ticket.screenData.map((row) => (
                        <div key={row.label} className="flex justify-between gap-3">
                          <dt className="text-slate-500">{row.label}</dt>
                          <dd className="font-mono font-semibold text-slate-900 text-right">
                            {row.value}
                          </dd>
                        </div>
                      ))}
                    </dl>

                    {guidedMode && !pickedOpt && (
                      <p className="text-[11px] text-indigo-700">
                        <span className="font-semibold">Hint: </span>
                        {ticket.hint}
                      </p>
                    )}

                    <div className="space-y-2">
                      {ticket.options.map((opt) => {
                        const isChosen = pickedId === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => {
                              setTicketPicks((prev) => ({ ...prev, [ticket.id]: opt.id }));
                              if (opt.isCorrect) recordSapTicketResolved(ticket.id);
                            }}
                            className={`flex w-full items-start gap-2 rounded-lg border p-3 text-left text-xs transition-colors ${
                              isChosen && opt.isCorrect
                                ? 'border-emerald-500 bg-emerald-50 text-emerald-950 font-semibold'
                                : isChosen
                                ? 'border-rose-400 bg-rose-50 text-rose-950'
                                : 'border-slate-200 bg-white text-slate-800 hover:border-indigo-300'
                            }`}
                          >
                            <Wrench className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                            <span>{opt.label}</span>
                          </button>
                        );
                      })}
                    </div>

                    {pickedOpt && (
                      <div
                        className={`rounded-lg border p-3 text-xs leading-relaxed ${
                          pickedOpt.isCorrect
                            ? 'border-emerald-200 bg-emerald-50 text-emerald-950'
                            : 'border-rose-200 bg-rose-50 text-rose-950'
                        }`}
                      >
                        <div className="flex items-center gap-1.5 font-bold">
                          {pickedOpt.isCorrect ? (
                            <>
                              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                              Ticket Closed Cleanly!
                            </>
                          ) : (
                            <>
                              <XCircle className="h-4 w-4 text-rose-600" />
                              Try Again — Mentor Diagnosis:
                            </>
                          )}
                        </div>
                        <p className="mt-1">{pickedOpt.mentorFeedback}</p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
      </TabPanelTransition>
    </div>
  );
}
