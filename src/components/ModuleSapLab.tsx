import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  FileCheck2,
  GraduationCap,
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
import {
  AnimatedReveal,
  AnimatedTabs,
  EASE_OUT_EXPO,
  SPRING_BOUNCY,
  StaggerGroup,
  StaggerItem,
  TabPanelTransition,
} from './MotionPrimitives';
import { SapDocumentFlowVisual } from './SupplyChainVisuals';
import type { SapTrack } from '../types';

type SapTab = 'mm' | 'sd' | 'ewm' | 'tm' | 'drills';

export function ModuleSapLab() {
  const {
    progress,
    recordSapStepCompleted,
    recordSapTicketResolved,
    recordSapFlashScore,
    pendingSapTab,
    setPendingSapTab,
    sessionResume,
    updateModuleWorkspace,
    setLastActivity,
  } = useApp();

  const savedSap = sessionResume.sap;
  const [activeTab, setActiveTab] = useState<SapTab>(() =>
    pendingSapTab
      ? pendingSapTab === 'tickets' || pendingSapTab === 'flashcards'
        ? 'drills'
        : 'mm'
      : savedSap.activeTab
  );
  const [guidedMode, setGuidedMode] = useState(true);
  const [examMode, setExamMode] = useState(() => savedSap.examMode);
  const [tcodeInput, setTcodeInput] = useState('');
  const [tcodeFeedback, setTcodeFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [stepIdxByTrack, setStepIdxByTrack] = useState<Record<string, number>>(() => ({
    mm: 0,
    sd: 0,
    ewm: 0,
    tm: 0,
    ...savedSap.stepIdxByTrack,
  }));

  useEffect(() => {
    if (pendingSapTab) {
      if (pendingSapTab === 'tickets' || pendingSapTab === 'flashcards') {
        setActiveTab('drills');
      } else {
        setActiveTab('mm');
      }
      setPendingSapTab(null);
    }
  }, [pendingSapTab, setPendingSapTab]);

  const handleTcodeCommand = (e: React.FormEvent) => {
    e.preventDefault();
    const raw = tcodeInput.trim().toUpperCase().replace(/^\/N/, '');
    if (!raw) return;

    if (raw === 'MD04' || raw === 'MMBE' || raw === 'VL06O' || raw === 'V_V2') {
      setActiveTab('drills');
      setTcodeFeedback({
        ok: true,
        text: `Opened T-Code ${raw} inside T-Code Drills & Support Tickets.`,
      });
      setTcodeInput('');
      return;
    }

    for (const track of SAP_TRACKS) {
      const idx = track.steps.findIndex(
        (s) => s.tcode.toUpperCase() === raw || s.tcode.toUpperCase().replace(/\s+/g, '') === raw
      );
      if (idx !== -1) {
        setActiveTab(track.id);
        setStepIdxByTrack((prev) => ({ ...prev, [track.id]: idx }));
        setTcodeFeedback({
          ok: true,
          text: `Executed OK-Code /n${track.steps[idx].tcode} → ${track.steps[idx].title}.`,
        });
        setTcodeInput('');
        return;
      }
    }

    setTcodeFeedback({
      ok: false,
      text: `Unknown T-Code "${raw}". Try ME51N, ME21N, MIGO, MIRO, VA01, VL01N, VL02N, VF01, /SCWM/PRDI, /SCWM/WAVE, or PI01.`,
    });
  };
  const [formValues, setFormValues] = useState<Record<string, Record<string, string>>>(() => ({
    ...savedSap.formValues,
  }));
  const [stepStatus, setStepStatus] = useState<
    Record<string, { passed: boolean; message: string; docNo?: string }>
  >(() => ({ ...savedSap.stepStatus }));

  // Flash Drill state
  const [flashActive, setFlashActive] = useState(false);
  const [flashIdx, setFlashIdx] = useState(0);
  const [flashScore, setFlashScore] = useState(0);
  const [flashTimeLeft, setFlashTimeLeft] = useState(90);
  const [flashPicked, setFlashPicked] = useState<number | null>(null);
  const [flashFinished, setFlashFinished] = useState(false);

  // Error Ticket state
  const [ticketPicks, setTicketPicks] = useState<Record<string, string>>(() => ({
    ...savedSap.ticketPicks,
  }));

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
  const activeStepIdx = currentTrack
    ? Math.min(Math.max(0, stepIdxByTrack[currentTrack.id] ?? 0), currentTrack.steps.length - 1)
    : 0;
  const activeStep = currentTrack ? currentTrack.steps[activeStepIdx] : null;

  useEffect(() => {
    updateModuleWorkspace('sap', {
      activeTab,
      stepIdxByTrack,
      formValues,
      stepStatus,
      ticketPicks,
      examMode,
    });

    if (currentTrack && activeStep) {
      const trackDone = currentTrack.steps.filter((s) => progress.sapStepsCompleted[s.id]).length;
      const hasDraft = Object.values(formValues[activeStep.id] ?? {}).some((v) => v.trim().length > 0);
      setLastActivity({
        module: 'sap',
        moduleBadge: `Module D · SAP ${currentTrack.name}`,
        title: `${activeStep.tcode} — ${activeStep.title}`,
        detail: `Step ${activeStepIdx + 1} of ${currentTrack.steps.length}${hasDraft && !progress.sapStepsCompleted[activeStep.id] ? ' · Draft saved' : ` · ${trackDone}/${currentTrack.steps.length} posted`}`,
        inProgress: trackDone < currentTrack.steps.length,
      });
    } else {
      const ticketsDone = Object.values(progress.sapTicketsResolved).filter(Boolean).length;
      setLastActivity({
        module: 'sap',
        moduleBadge: 'Module D · SAP S/4HANA',
        title: 'T-Code Flash Drills & Support Tickets',
        detail: `${ticketsDone}/${SAP_ERROR_TICKETS.length} error tickets resolved`,
        inProgress: ticketsDone < SAP_ERROR_TICKETS.length,
      });
    }
  }, [
    activeTab,
    stepIdxByTrack,
    formValues,
    stepStatus,
    ticketPicks,
    examMode,
    currentTrack,
    activeStep,
    activeStepIdx,
    progress.sapStepsCompleted,
    progress.sapTicketsResolved,
    updateModuleWorkspace,
    setLastActivity,
  ]);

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
          <p className="text-xs font-semibold text-indigo-700 dark:text-teal-300">
            Module D · SAP Fiori Horizon Practice Environment
          </p>
          <h2 className="mt-0.5 font-display text-2xl font-bold text-slate-900 dark:text-white">
            SAP S/4HANA Logistics & Supply Chain Practice Lab
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Learn real SAP MM, SD, EWM, and TM transactions visually without needing a paid SAP server.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setExamMode((em) => {
                const next = !em;
                if (next) setGuidedMode(false);
                return next;
              });
            }}
            aria-pressed={examMode}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              examMode
                ? 'border-rose-400 bg-rose-50 text-rose-800 dark:border-rose-500/60 dark:bg-rose-950/50 dark:text-rose-200'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-[#2A4448] dark:bg-[#17282B] dark:text-slate-300'
            }`}
          >
            <GraduationCap className="h-3.5 w-3.5" />
            Exam Mode (No Hints): {examMode ? 'ON' : 'OFF'}
          </button>

          <button
            type="button"
            onClick={() => {
              setGuidedMode((g) => {
                const next = !g;
                if (next) setExamMode(false);
                return next;
              });
            }}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              guidedMode && !examMode
                ? 'border-indigo-300 bg-indigo-50 text-indigo-800 dark:border-teal-500/50 dark:bg-teal-950/50 dark:text-teal-200'
                : 'border-slate-200 bg-white text-slate-600 dark:border-[#2A4448] dark:bg-[#17282B] dark:text-slate-300'
            }`}
          >
            <Lightbulb className="h-3.5 w-3.5" />
            Guided Hints: {guidedMode && !examMode ? 'ON' : 'OFF'}
          </button>
        </div>
      </div>

      {/* Authentic SAP GUI OK-Code Command Bar */}
      <form
        onSubmit={handleTcodeCommand}
        className="surface-card rounded-xl px-4 py-3 flex flex-col sm:flex-row sm:items-center gap-3"
      >
        <div className="flex items-center gap-2 shrink-0">
          <Terminal className="h-4 w-4 text-teal-600 dark:text-teal-400" />
          <span className="font-mono text-xs font-bold text-slate-700 dark:text-slate-200">
            SAP OK-Code
          </span>
        </div>
        <div className="flex-1 flex items-center gap-2">
          <input
            type="text"
            value={tcodeInput}
            onChange={(e) => setTcodeInput(e.target.value)}
            placeholder="Type T-Code directly (e.g. ME21N, MIGO, MIRO, VA01, VL02N, VF01, PI01) & press Enter..."
            aria-label="SAP OK-Code command bar"
            className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-mono text-xs uppercase text-slate-900 placeholder:normal-case focus:border-teal-500 focus:outline-none dark:border-[#2C464B] dark:bg-[#0D1A1C] dark:text-teal-200"
          />
          <button
            type="submit"
            className="rounded-lg bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-teal-600 transition-colors whitespace-nowrap cursor-pointer dark:bg-teal-600 dark:hover:bg-teal-500"
          >
            Execute T-Code
          </button>
        </div>
        {tcodeFeedback && (
          <span
            className={`text-xs font-medium ${
              tcodeFeedback.ok
                ? 'text-emerald-700 dark:text-emerald-400'
                : 'text-rose-600 dark:text-rose-400'
            }`}
          >
            {tcodeFeedback.text}
          </span>
        )}
      </form>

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
                <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                  {currentTrack.name} — {currentTrack.fullName}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  {currentTrack.description}
                </p>
              </div>
              <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                {currentTrack.steps.filter((s) => progress.sapStepsCompleted[s.id]).length}/
                {currentTrack.steps.length} Executed
              </span>
            </div>

            <SapDocumentFlowVisual
              track={currentTrack}
              activeStepIdx={activeStepIdx}
              completedSteps={progress.sapStepsCompleted}
              onSelectStep={(idx) =>
                setStepIdxByTrack((prev) => ({ ...prev, [currentTrack.id]: idx }))
              }
            />
          </div>

          {/* Fiori Horizon Simulated Transaction Screen */}
          <TabPanelTransition panelKey={activeStep.id}>
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="surface-card lg:col-span-8 rounded-2xl overflow-hidden">
              {/* Simulated Fiori Top Shell */}
              <div className="flex items-center justify-between border-b border-white/10 bg-[#142325] px-5 py-3 text-white dark:bg-[#0B1517]">
                <div className="flex items-center gap-2.5 text-xs">
                  <Terminal className="h-4 w-4 text-teal-400" />
                  <span className="font-mono font-bold text-teal-300">{activeStep.tcode}</span>
                  <span className="text-slate-400">|</span>
                  <span className="font-medium">{activeStep.fioriApp}</span>
                </div>
                <span className="font-mono text-[11px] text-slate-400">Client 800 · Training</span>
              </div>

              <form onSubmit={handleExecuteTransaction} className="p-6 space-y-5">
                <div>
                  <h4 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                    {activeStep.title}
                  </h4>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                    {activeStep.purpose}
                  </p>
                  <p className="mt-2 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-700 dark:border-[#243B3F] dark:bg-[#152528] dark:text-slate-300">
                    <span className="font-semibold text-slate-900 dark:text-white">
                      Beginner Context:{' '}
                    </span>
                    {activeStep.beginnerNote}
                  </p>
                </div>

                <AnimatedReveal show={guidedMode && !examMode}>
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-indigo-100 bg-indigo-50/60 p-3 text-xs text-indigo-950 dark:border-teal-800/60 dark:bg-teal-950/40 dark:text-teal-100">
                    <span>
                      <span className="font-semibold">Guided Hint: </span>
                      {activeStep.hint}
                    </span>
                    <button
                      type="button"
                      onClick={handleAutoFillGuided}
                      className="rounded-md border border-indigo-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-indigo-700 hover:bg-indigo-50 whitespace-nowrap dark:border-teal-700/60 dark:bg-[#152528] dark:text-teal-300 dark:hover:bg-[#1C3034]"
                    >
                      Auto-Fill Sample Data
                    </button>
                  </div>
                </AnimatedReveal>

                <div className="grid gap-4 sm:grid-cols-2">
                  {activeStep.fields.map((field) => {
                    const val = formValues[activeStep.id]?.[field.key] ?? '';
                    return (
                      <div key={field.key}>
                        <label
                          htmlFor={`sap-${activeStep.id}-${field.key}`}
                          className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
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
                            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-[#2C464B] dark:bg-[#0D1A1C] dark:text-slate-100 dark:focus:border-teal-400"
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
                            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-xs text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-[#2C464B] dark:bg-[#0D1A1C] dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-teal-400"
                          />
                        )}
                        {!examMode && (
                          <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                            {field.helperText}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 dark:border-[#213538]">
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    Click <GlossaryTerm term={activeStep.tcode} /> for glossary reference
                  </div>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 whitespace-nowrap dark:bg-teal-600 dark:hover:bg-teal-500"
                  >
                    <Play className="h-3.5 w-3.5" />
                    Execute {activeStep.tcode} (Post Document)
                  </button>
                </div>

                {/* SAP Execution Feedback & Mentor Breakdown */}
                <AnimatedReveal show={Boolean(stepStatus[activeStep.id])}>
                  {stepStatus[activeStep.id] && (
                    <div
                      className={`rounded-xl border p-4 text-xs leading-relaxed ${
                        stepStatus[activeStep.id].passed
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-950 dark:border-emerald-800/70 dark:bg-emerald-950/45 dark:text-emerald-100'
                          : 'border-rose-200 bg-rose-50 text-rose-950 dark:border-rose-800/70 dark:bg-rose-950/45 dark:text-rose-100'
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
                                className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-teal-600 dark:hover:bg-teal-500"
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
                </AnimatedReveal>
              </form>
            </div>

            {/* Right: Live Document Flow Chain + Stock Types Reference Panel */}
            <div className="lg:col-span-4 space-y-4">
              {/* Live Document Flow Ledger (VA03 / ME23N) */}
              <div className="surface-card rounded-2xl p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="font-display text-sm font-bold text-slate-900 dark:text-white inline-flex items-center gap-1.5">
                    <FileCheck2 className="h-4 w-4 text-teal-600 dark:text-teal-400" />
                    Live Document Flow
                  </h4>
                  <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                    {currentTrack.id === 'sd' ? 'VA03' : currentTrack.id === 'mm' ? 'ME23N' : 'MON'}
                  </span>
                </div>
                <ol className="space-y-2">
                  {currentTrack.steps.map((st, idx) => {
                    const posted = Boolean(progress.sapStepsCompleted[st.id]);
                    const isCurrent = idx === activeStepIdx;
                    return (
                      <li
                        key={st.id}
                        className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-xs ${
                          posted
                            ? 'border-emerald-200 bg-emerald-50/70 dark:border-emerald-800/70 dark:bg-emerald-950/35'
                            : isCurrent
                              ? 'border-teal-400 bg-teal-50/50 dark:border-teal-500/50 dark:bg-teal-950/30'
                              : 'border-slate-200 bg-slate-50/60 dark:border-[#243B3F] dark:bg-[#152528]'
                        }`}
                      >
                        <div className="min-w-0">
                          <p className="font-mono font-bold text-slate-900 dark:text-white truncate">
                            {idx + 1}. {st.tcode}
                          </p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                            {posted ? st.docOutputPrefix : 'Pending execution'}
                          </p>
                        </div>
                        {posted ? (
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                        ) : (
                          <span className="font-mono text-[10px] text-slate-400">OPEN</span>
                        )}
                      </li>
                    );
                  })}
                </ol>
              </div>

              <div className="surface-card rounded-2xl p-5 space-y-4">
                <h4 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                  {currentTrack.name} Core Concepts & Statuses
                </h4>
                <div className="space-y-3">
                  {currentTrack.stockOrStatusConcepts.map((c) => (
                    <div
                      key={c.label}
                      className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-[#243B3F] dark:bg-[#152528]"
                    >
                      <p className="font-mono text-xs font-bold text-slate-900 dark:text-white">
                        {c.label}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                        {c.detail}
                      </p>
                    </div>
                  ))}
                </div>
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
          <div className="surface-card rounded-2xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4 dark:border-[#213538]">
              <div>
                <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  Timed SAP T-Code Rapid Flash Drill (10 Questions · 90 Seconds)
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Build instant T-code recall for interviews. Best Score:{' '}
                  <strong className="font-mono text-indigo-700 dark:text-teal-300">
                    {progress.sapFlashBestScore}%
                  </strong>
                </p>
              </div>
              <div className="flex items-center gap-3">
                {flashActive && (
                  <span className="inline-flex items-center gap-1 font-mono text-sm font-bold text-amber-700 dark:text-amber-400 tabular-nums">
                    <Clock className="h-4 w-4" />
                    {flashTimeLeft}s
                  </span>
                )}
                <button
                  type="button"
                  onClick={startFlashDrill}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-600 whitespace-nowrap dark:bg-teal-600 dark:hover:bg-teal-500"
                >
                  {flashActive ? <RotateCcw className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                  {flashActive ? 'Restart Drill' : 'Start 90-Second Drill'}
                </button>
              </div>
            </div>

            {flashActive && !flashFinished && (
              <AnimatePresence mode="wait">
                <motion.div
                  key={flashIdx}
                  initial={{ opacity: 0, x: 24, scale: 0.985 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  exit={{ opacity: 0, x: -24, scale: 0.985 }}
                  transition={{ duration: 0.24, ease: EASE_OUT_EXPO }}
                  className="space-y-4"
                >
                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                    <span>
                      Question {flashIdx + 1} of {SAP_FLASH_CARDS.length} · Module{' '}
                      {SAP_FLASH_CARDS[flashIdx].module}
                    </span>
                    <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                      Score: {flashScore}/{SAP_FLASH_CARDS.length}
                    </span>
                  </div>
                  <p className="font-display text-base font-bold text-slate-900 dark:text-white">
                    {SAP_FLASH_CARDS[flashIdx].question}
                  </p>

                  <div className="grid gap-2.5 sm:grid-cols-2">
                    {SAP_FLASH_CARDS[flashIdx].options.map((opt, idx) => {
                      const isPicked = flashPicked === idx;
                      const isCorrect = idx === SAP_FLASH_CARDS[flashIdx].correctIndex;
                      let cls =
                        'border-slate-200 bg-white text-slate-900 hover:border-indigo-400 dark:border-[#2A4448] dark:bg-[#152528] dark:text-slate-100 dark:hover:border-teal-400';
                      if (flashPicked !== null) {
                        if (isCorrect) {
                          cls =
                            'border-emerald-500 bg-emerald-50 text-emerald-950 dark:border-emerald-500 dark:bg-emerald-950/50 dark:text-emerald-100';
                        } else if (isPicked) {
                          cls =
                            'border-rose-400 bg-rose-50 text-rose-950 dark:border-rose-500 dark:bg-rose-950/50 dark:text-rose-100';
                        } else {
                          cls =
                            'border-slate-200 bg-slate-50 opacity-60 dark:border-[#213538] dark:bg-[#0E1A1C]';
                        }
                      }
                      return (
                        <motion.button
                          key={opt}
                          type="button"
                          whileHover={flashPicked === null ? { y: -1 } : undefined}
                          whileTap={flashPicked === null ? { scale: 0.98 } : undefined}
                          transition={SPRING_BOUNCY}
                          disabled={flashPicked !== null}
                          onClick={() => handleFlashPick(idx)}
                          className={`rounded-lg border px-4 py-3 text-left font-mono text-sm font-bold transition-colors ${cls}`}
                        >
                          {opt}
                        </motion.button>
                      );
                    })}
                  </div>

                  <AnimatedReveal show={flashPicked !== null}>
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3.5 text-xs dark:border-[#243B3F] dark:bg-[#152528]">
                      <span className="text-slate-700 dark:text-slate-200">
                        {SAP_FLASH_CARDS[flashIdx].explanation}
                      </span>
                      <button
                        type="button"
                        onClick={handleFlashNext}
                        className="rounded-lg bg-indigo-600 px-3.5 py-1.5 font-semibold text-white hover:bg-indigo-700 whitespace-nowrap dark:bg-teal-600 dark:hover:bg-teal-500"
                      >
                        {flashIdx < SAP_FLASH_CARDS.length - 1 ? 'Next Card →' : 'Finish Drill'}
                      </button>
                    </div>
                  </AnimatedReveal>
                </motion.div>
              </AnimatePresence>
            )}

            <AnimatedReveal show={flashFinished}>
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-950 dark:border-emerald-800/70 dark:bg-emerald-950/45 dark:text-emerald-100">
                <p className="font-bold">
                  Flash Drill Complete! You scored {flashScore}/{SAP_FLASH_CARDS.length} (
                  {Math.round((flashScore / SAP_FLASH_CARDS.length) * 100)}%).
                </p>
              </div>
            </AnimatedReveal>
          </div>

          {/* Hands-On SAP Error Troubleshooting Tickets */}
          <div className="space-y-4">
            <div>
              <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Hands-On SAP Support & Error Troubleshooting Tickets (+40 XP Each)
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Diagnose real SAP S/4HANA blocks (MIGO tolerance, VA01 ATP zero-stock, VL06O stuck delivery, MD04 Exception 10).
              </p>
            </div>

            <StaggerGroup className="grid gap-4 lg:grid-cols-2" stagger={0.05}>
              {SAP_ERROR_TICKETS.map((ticket) => {
                const pickedId = ticketPicks[ticket.id];
                const pickedOpt = ticket.options.find((o) => o.id === pickedId);
                const resolved = progress.sapTicketsResolved[ticket.id];

                return (
                  <StaggerItem
                    key={ticket.id}
                    className="surface-card rounded-2xl p-5 space-y-4"
                  >
                    <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-3 dark:border-[#213538]">
                      <div>
                        <p className="font-mono text-xs text-slate-500 dark:text-slate-400">
                          {ticket.ticketNumber} · {ticket.module} · {ticket.tcode}
                        </p>
                        <h4 className="mt-1 font-display text-sm font-bold text-rose-700 dark:text-rose-400 inline-flex items-center gap-1.5">
                          <AlertTriangle className="h-4 w-4 shrink-0" />
                          {ticket.errorCode}
                        </h4>
                      </div>
                      {resolved && (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400 shrink-0">
                          <CheckCircle2 className="h-4 w-4" />
                          Resolved
                        </span>
                      )}
                    </div>

                    <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                      {ticket.symptom}
                    </p>

                    <dl className="rounded-lg border border-slate-200 bg-slate-50 p-3 space-y-1.5 text-xs dark:border-[#243B3F] dark:bg-[#152528]">
                      {ticket.screenData.map((row) => (
                        <div key={row.label} className="flex justify-between gap-3">
                          <dt className="text-slate-500 dark:text-slate-400">{row.label}</dt>
                          <dd className="font-mono font-semibold text-slate-900 dark:text-slate-100 text-right">
                            {row.value}
                          </dd>
                        </div>
                      ))}
                    </dl>

                    <AnimatedReveal show={guidedMode && !pickedOpt}>
                      <p className="text-[11px] text-indigo-700 dark:text-teal-300">
                        <span className="font-semibold">Hint: </span>
                        {ticket.hint}
                      </p>
                    </AnimatedReveal>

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
                                ? 'border-emerald-500 bg-emerald-50 text-emerald-950 font-semibold dark:border-emerald-500 dark:bg-emerald-950/50 dark:text-emerald-100'
                                : isChosen
                                ? 'border-rose-400 bg-rose-50 text-rose-950 dark:border-rose-500 dark:bg-rose-950/50 dark:text-rose-100'
                                : 'border-slate-200 bg-white text-slate-800 hover:border-indigo-300 dark:border-[#2A4448] dark:bg-[#152528] dark:text-slate-200 dark:hover:border-teal-400'
                            }`}
                          >
                            <Wrench className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400 dark:text-slate-500" />
                            <span>{opt.label}</span>
                          </button>
                        );
                      })}
                    </div>

                    <AnimatedReveal show={Boolean(pickedOpt)}>
                      {pickedOpt && (
                        <div
                          className={`rounded-lg border p-3 text-xs leading-relaxed ${
                            pickedOpt.isCorrect
                              ? 'border-emerald-200 bg-emerald-50 text-emerald-950 dark:border-emerald-800/70 dark:bg-emerald-950/45 dark:text-emerald-100'
                              : 'border-rose-200 bg-rose-50 text-rose-950 dark:border-rose-800/70 dark:bg-rose-950/45 dark:text-rose-100'
                          }`}
                        >
                          <div className="flex items-center gap-1.5 font-bold">
                            {pickedOpt.isCorrect ? (
                              <>
                                <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                                Ticket Closed Cleanly!
                              </>
                            ) : (
                              <>
                                <XCircle className="h-4 w-4 text-rose-600 dark:text-rose-400" />
                                Try Again — Mentor Diagnosis:
                              </>
                            )}
                          </div>
                          <p className="mt-1">{pickedOpt.mentorFeedback}</p>
                        </div>
                      )}
                    </AnimatedReveal>
                  </StaggerItem>
                );
              })}
            </StaggerGroup>
          </div>
        </div>
      )}
      </TabPanelTransition>
    </div>
  );
}
