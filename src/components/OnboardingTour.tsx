import React, { useState } from 'react';
import { ArrowRight, BookOpen, Calculator, Flame, Terminal, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { LogiSimLogo } from './LogiSimLogo';
import { ModalShell, TabPanelTransition } from './MotionPrimitives';

const TOUR_STEPS = [
  {
    step: '01',
    icon: BookOpen,
    title: 'Welcome to LogiSim Pro — Built for Zero Prior Experience',
    body: 'This simulator trains you step-by-step on the exact daily workflows, math formulas, freight documents, and SAP S/4HANA screens hiring managers expect on Day 1.',
    tip: 'Click any dashed teal term (like OTIF, MIGO, or Incoterms CIF) anywhere in the app to open a plain-English job definition and example.',
  },
  {
    step: '02',
    icon: Calculator,
    title: 'Master Core Math & Documents Before Jumping Into Crises',
    body: 'Start in Module 0 (End-to-End Supply Chain Flow + 85-Term Glossary) and Module A (EOQ, Safety Stock, Demand Forecasting, Inventory Turnover, Dim Weight, 11 Incoterms 2020, OTIF, and TCO calculators).',
    tip: 'Every calculator, SAP screen, and crisis case includes a Guided Mode / Show Hint toggle so you never feel stuck.',
  },
  {
    step: '03',
    icon: Flame,
    title: 'Solve 20 Realistic Supply Chain Crises & ERP Queues',
    body: 'Progress smoothly from Beginner to Intermediate to Managerial across 20 branching operational crises, a 20-order ERP Exception Queue, and a messy CSV Data Triage Lab.',
    tip: 'Watch your Cost Impact, OTIF, Lead Time, and Compliance Risk meters react live after every decision.',
  },
  {
    step: '04',
    icon: Terminal,
    title: 'Practice SAP S/4HANA & Role-Specific Mock Interviews Offline',
    body: 'Run hands-on SAP MM (ME51N–MIRO), SD (VA01–VF01), EWM, and TM exercises without needing a live SAP server, then practice STAR & technical mock interviews for 5 entry-level roles.',
    tip: '100% of your progress saves automatically to localStorage with JSON export/import backup in Module F.',
  },
];

export function OnboardingTour() {
  const { tourOpen, completeOnboarding, setActiveModule } = useApp();
  const [stepIdx, setStepIdx] = useState(0);

  const current = TOUR_STEPS[stepIdx];
  const Icon = current.icon;
  const isLast = stepIdx === TOUR_STEPS.length - 1;

  const handleFinish = (goToFoundations = false) => {
    setStepIdx(0);
    completeOnboarding();
    if (goToFoundations) {
      setActiveModule('foundations');
    }
  };

  return (
    <ModalShell
      open={tourOpen}
      onClose={() => handleFinish(false)}
      labelledBy="onboarding-title"
      maxWidthClass="max-w-xl"
    >
      <div className="p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            {stepIdx === 0 ? (
              <LogiSimLogo size="lg" />
            ) : (
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700 border border-indigo-100 dark:border-teal-800/70 dark:bg-teal-950/70 dark:text-teal-300">
                <Icon className="h-5 w-5" />
              </div>
            )}
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Guided Onboarding · Step {stepIdx + 1} of {TOUR_STEPS.length}
              </p>
              <h2
                id="onboarding-title"
                className="font-display text-lg font-bold text-slate-900 dark:text-white"
              >
                {current.title}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={() => handleFinish(false)}
            aria-label="Dismiss onboarding tour"
            className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-[#1C3034] dark:hover:text-slate-200"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <TabPanelTransition panelKey={stepIdx}>
          <p className="mt-4 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
            {current.body}
          </p>

          <div className="mt-4 rounded-xl border border-slate-200/80 bg-slate-50 p-3.5 text-xs leading-relaxed text-slate-700 dark:border-[#263E42] dark:bg-[#17282B] dark:text-slate-200">
            <span className="font-semibold text-slate-900 dark:text-white">Beginner Tip: </span>
            {current.tip}
          </div>
        </TabPanelTransition>

        {/* Step progress bar */}
        <div className="mt-5 flex items-center gap-1.5">
          {TOUR_STEPS.map((s, idx) => (
            <button
              key={s.step}
              type="button"
              onClick={() => setStepIdx(idx)}
              aria-label={`Go to onboarding step ${idx + 1}`}
              className={`h-1.5 flex-1 rounded-full transition-colors ${
                idx <= stepIdx ? 'bg-indigo-600 dark:bg-teal-400' : 'bg-slate-200 dark:bg-[#23393D]'
              }`}
            />
          ))}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 dark:border-[#23393D]">
          <button
            type="button"
            onClick={() => handleFinish(false)}
            className="text-xs font-medium text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 whitespace-nowrap"
          >
            Skip Tour
          </button>

          <div className="flex items-center gap-2">
            {stepIdx > 0 && (
              <button
                type="button"
                onClick={() => setStepIdx((i) => i - 1)}
                className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-[#2A4246] dark:bg-[#182B2E] dark:text-slate-200 dark:hover:bg-[#1F363A] whitespace-nowrap"
              >
                Back
              </button>
            )}

            {isLast ? (
              <>
                <button
                  type="button"
                  onClick={() => handleFinish(false)}
                  className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-[#2A4246] dark:bg-[#182B2E] dark:text-slate-200 dark:hover:bg-[#1F363A] whitespace-nowrap"
                >
                  Open Dashboard
                </button>
                <button
                  type="button"
                  onClick={() => handleFinish(true)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-b from-indigo-500 to-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-[0_6px_16px_-6px_rgba(15,118,110,0.6)] hover:from-indigo-600 hover:to-indigo-700 whitespace-nowrap"
                >
                  Start Day-1 Bootcamp
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setStepIdx((i) => i + 1)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-b from-indigo-500 to-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-[0_6px_16px_-6px_rgba(15,118,110,0.6)] hover:from-indigo-600 hover:to-indigo-700 whitespace-nowrap"
              >
                Next Step
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </ModalShell>
  );
}
