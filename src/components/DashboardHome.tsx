import React from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Award,
  BookOpen,
  Calculator,
  CheckCircle2,
  Compass,
  Database,
  Flame,
  MessageSquare,
  Terminal,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { GlossaryTerm } from './GlossaryTerm';
import { ALL_SCENARIOS } from '../data/scenarios';
import { ERP_ORDER_QUEUE } from '../data/erpSandbox';
import { SAP_TRACKS } from '../data/sapLab';
import { COMPETENCY_META } from '../data/roadmap';
import { EASE_OUT_EXPO, ReadinessRing } from './MotionPrimitives';
import type { CompetencyKey, ModuleId } from '../types';

export function DashboardHome() {
  const { setActiveModule, readiness, progress, xpInfo, openAiMentorWithPrompt } = useApp();

  const scenariosCompleted = Object.keys(progress.completedScenarios).length;
  const erpDone = Object.values(progress.erpOrdersResolved).filter(Boolean).length;
  const sapStepsTotal = SAP_TRACKS.reduce((s, t) => s + t.steps.length, 0);
  const sapStepsDone = Object.values(progress.sapStepsCompleted).filter(Boolean).length;
  const roadmapDone = progress.roadmapDaysDone.length;

  const dayOneSteps: {
    step: string;
    title: string;
    desc: string;
    target: ModuleId;
    done: boolean;
  }[] = [
    {
      step: 'Step 1',
      title: 'Walk the End-to-End Supply Chain Flow',
      desc: 'Learn who does what from Supplier PO to Customer POD, plus a real 8AM–5PM coordinator schedule.',
      target: 'foundations',
      done: progress.foundationsVisitedStages.length >= 3,
    },
    {
      step: 'Step 2',
      title: 'Master EOQ, Safety Stock & Incoterms® 2020',
      desc: 'Practice interactive math calculators and spot Commercial Invoice / Bill of Lading traps.',
      target: 'labs',
      done: Object.values(progress.completedFormulaQuizzes).filter(Boolean).length >= 2,
    },
    {
      step: 'Step 3',
      title: 'Solve Your First Beginner Crisis (#1 Ocean / #2 Customs)',
      desc: 'Make live decisions with Hints on while watching OTIF, Cost, Lead Time, and Risk meters react.',
      target: 'scenarios',
      done: scenariosCompleted >= 1,
    },
    {
      step: 'Step 4',
      title: 'Run SAP S/4HANA & Clear the ERP Order Queue',
      desc: 'Execute ME51N → ME21N → MIGO → MIRO and VA01 → VF01 visually without needing a live SAP server.',
      target: 'sap',
      done: sapStepsDone >= 2 || erpDone >= 3,
    },
  ];

  const moduleCards: {
    id: ModuleId;
    code: string;
    title: string;
    description: string;
    stat: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    {
      id: 'foundations',
      code: 'Module 0',
      title: 'Day-1 Foundations Bootcamp',
      description: 'Interactive 5-stage supply chain flow, 8AM–5PM daily routine, and 85-term searchable glossary.',
      stat: `${progress.foundationsVisitedStages.length}/5 stages`,
      icon: Compass,
    },
    {
      id: 'labs',
      code: 'Module A',
      title: 'Concept & Formula Mastery Labs',
      description: 'EOQ, ROP, Safety Stock, Dim Weight, 20ft/40ft Containers, 11 Incoterms 2020, OTIF, TCO & Bullwhip.',
      stat: `${Object.values(progress.completedFormulaQuizzes).filter(Boolean).length}/15 quizzes`,
      icon: Calculator,
    },
    {
      id: 'scenarios',
      code: 'Module B',
      title: '20-Scenario Crisis Simulator',
      description: 'Branching operations cases tagged Beginner, Intermediate & Managerial with live KPI meters.',
      stat: `${scenariosCompleted}/${ALL_SCENARIOS.length} solved`,
      icon: Flame,
    },
    {
      id: 'erp',
      code: 'Module C',
      title: 'ERP / WMS / TMS Sandboxes',
      description: 'Audit 20 simulated customer orders for holds & clean a messy CSV inventory dataset.',
      stat: `${erpDone}/${ERP_ORDER_QUEUE.length} orders`,
      icon: Database,
    },
    {
      id: 'sap',
      code: 'Module D',
      title: 'SAP S/4HANA Practice Lab',
      description: 'Hands-on Fiori-style MM, SD, EWM, TM transaction sandboxes + T-code drills & error tickets.',
      stat: `${sapStepsDone}/${sapStepsTotal} steps`,
      icon: Terminal,
    },
    {
      id: 'interviews',
      code: 'Module E',
      title: 'Role-Specific Mock Interviews',
      description: 'Practice STAR behavioral, technical math, and SAP questions across 5 entry-level roles.',
      stat: `${Object.keys(progress.interviewScores).length}/15 answered`,
      icon: MessageSquare,
    },
    {
      id: 'readiness',
      code: 'Module F',
      title: 'Career Readiness & 30-Day Plan',
      description: 'Track mastery across 8 supply chain competencies, follow the 30-day checklist, and back up JSON.',
      stat: `${roadmapDone}/30 days`,
      icon: Award,
    },
  ];

  return (
    <div className="space-y-8">
      {/* Primary Hero Anchor: Soft Architectural Command Surface */}
      <section className="relative overflow-hidden rounded-2xl border border-slate-200/90 bg-gradient-to-br from-[#FCFDFD] via-[#F4F9F8] to-[#E5F1EE] p-6 shadow-[0_2px_4px_rgba(20,34,35,0.03),0_14px_34px_-16px_rgba(15,118,110,0.14)] lg:p-8">
        {/* Subtle decorative maritime route contour lines (atmospheric craft, low opacity) */}
        <svg
          aria-hidden="true"
          viewBox="0 0 600 260"
          fill="none"
          className="pointer-events-none absolute -right-12 -top-8 h-72 w-[460px] text-indigo-700/[0.06]"
        >
          <path
            d="M20 220 C140 160, 210 60, 380 95 C470 112, 530 65, 590 25"
            stroke="currentColor"
            strokeWidth="2"
            strokeDasharray="6 6"
          />
          <path
            d="M40 250 C190 190, 260 120, 420 145 C500 158, 550 115, 595 85"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <circle cx="380" cy="95" r="5" fill="currentColor" />
          <circle cx="192" cy="135" r="4" fill="currentColor" />
          <circle cx="515" cy="68" r="4" fill="currentColor" />
        </svg>

        <div className="relative z-10 grid gap-6 lg:grid-cols-12 lg:items-center">
          <div className="min-w-0 lg:col-span-8 space-y-3.5">
            <p className="text-xs font-semibold text-indigo-700">
              Zero-to-Job-Ready Supply Chain Simulator · 100% Offline Ready
            </p>
            <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Build real Day-1 operations muscle before your first shift
            </h2>
            <p className="max-w-2xl text-sm leading-relaxed text-slate-600">
              Designed for graduates with zero prior industry experience. Click any dashed term like{' '}
              <GlossaryTerm term="OTIF" />, <GlossaryTerm term="Incoterms CIF" />,{' '}
              <GlossaryTerm term="MIGO" />, or <GlossaryTerm term="ATP" /> for instant plain-English
              context, then practice realistic decisions with Guided Hints and Mentor Breakdowns.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setActiveModule(readiness.nextRecommendedAction.moduleTarget)}
                className="group inline-flex max-w-full items-center gap-2 rounded-xl bg-gradient-to-b from-indigo-500 to-indigo-600 px-4.5 py-2.5 text-left text-sm font-semibold text-white shadow-[0_6px_18px_-6px_rgba(15,118,110,0.6)] hover:from-indigo-600 hover:to-indigo-700 hover:shadow-[0_10px_24px_-6px_rgba(15,118,110,0.7)] sm:whitespace-nowrap"
              >
                <span>{readiness.nextRecommendedAction.title}</span>
                <ArrowRight className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5" />
              </button>
              <button
                type="button"
                onClick={() =>
                  openAiMentorWithPrompt(
                    'I am a fresh logistics graduate with zero prior industry experience. Give me a quick Day-1 orientation on the top 5 things I should master first.'
                  )
                }
                className="inline-flex max-w-full items-center gap-2 rounded-xl border border-slate-200/90 bg-white/90 px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-2xs backdrop-blur-xs hover:border-indigo-300 hover:bg-white hover:text-slate-900 sm:whitespace-nowrap"
              >
                <BookOpen className="h-4 w-4 shrink-0 text-indigo-600" />
                <span>Ask AI Director Mentor</span>
              </button>
            </div>
          </div>

          {/* Elevated Readiness Ring Card */}
          <div className="lg:col-span-4 rounded-2xl border border-slate-200/80 bg-white/90 p-5 shadow-[0_8px_24px_-12px_rgba(20,34,35,0.1)] backdrop-blur-xs">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-500">Career Readiness Score</span>
              <span className="font-mono font-semibold text-indigo-700 tabular-nums">
                Lvl {xpInfo.level} · {progress.xp} XP
              </span>
            </div>
            <div className="mt-4 flex items-center gap-4">
              <ReadinessRing percentage={readiness.overallScore} size={74} strokeWidth={7} />
              <div className="min-w-0">
                <p className="font-display text-base font-bold text-slate-900 leading-snug">
                  {readiness.levelTitle}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  <span className="font-semibold text-slate-800">Next Focus:</span>{' '}
                  {readiness.nextRecommendedAction.reason}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4-Metric Full-Width Operational Strip */}
      <section aria-label="Progress summary" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="surface-card rounded-2xl p-4.5">
          <p className="text-xs font-medium text-slate-500">Crisis Scenarios Solved</p>
          <p className="mt-1.5 font-mono text-2xl font-bold text-slate-900 tabular-nums">
            {scenariosCompleted} <span className="text-sm font-normal text-slate-400">/ 20</span>
          </p>
          <p className="mt-1 text-xs text-slate-500">Beginner, Intermediate & Managerial</p>
        </div>

        <div className="surface-card rounded-2xl p-4.5">
          <p className="text-xs font-medium text-slate-500">ERP Queue Audited</p>
          <p className="mt-1.5 font-mono text-2xl font-bold text-slate-900 tabular-nums">
            {erpDone} <span className="text-sm font-normal text-slate-400">/ 20 orders</span>
          </p>
          <p className="mt-1 text-xs text-slate-500">
            CSV Triage Lab: {progress.csvTriageCompleted ? 'Completed' : 'Pending'}
          </p>
        </div>

        <div className="surface-card rounded-2xl p-4.5">
          <p className="text-xs font-medium text-slate-500">SAP S/4HANA Workflows</p>
          <p className="mt-1.5 font-mono text-2xl font-bold text-slate-900 tabular-nums">
            {sapStepsDone} <span className="text-sm font-normal text-slate-400">/ {sapStepsTotal} steps</span>
          </p>
          <p className="mt-1 text-xs text-slate-500">MM, SD, EWM, TM & Tickets</p>
        </div>

        <div className="surface-card rounded-2xl p-4.5">
          <p className="text-xs font-medium text-slate-500">30-Day Study Plan</p>
          <p className="mt-1.5 font-mono text-2xl font-bold text-slate-900 tabular-nums">
            {roadmapDone} <span className="text-sm font-normal text-slate-400">/ 30 days</span>
          </p>
          <p className="mt-1 text-xs text-slate-500">Saved locally in browser</p>
        </div>
      </section>

      {/* "Day 1 on the Job" Guided Path */}
      <section className="surface-card rounded-2xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
          <div>
            <h3 className="font-display text-lg font-bold text-slate-900">
              “Day 1 on the Job” Start Here Path
            </h3>
            <p className="text-xs text-slate-500">
              Follow these four milestones in order if you have never worked inside a supply chain team before.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActiveModule('readiness')}
            className="text-xs font-semibold text-indigo-700 hover:text-indigo-900 whitespace-nowrap"
          >
            View full 30-day plan →
          </button>
        </div>

        <div className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {dayOneSteps.map((item) => (
            <button
              key={item.step}
              type="button"
              onClick={() => setActiveModule(item.target)}
              className="group flex flex-col justify-between rounded-xl border border-slate-200/80 bg-slate-50/75 p-4 text-left hover:-translate-y-0.5 hover:border-indigo-300 hover:bg-white hover:shadow-[0_10px_24px_-12px_rgba(15,118,110,0.2)]"
            >
              <div>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono font-semibold text-indigo-700">{item.step}</span>
                  {item.done ? (
                    <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Complete
                    </span>
                  ) : (
                    <span className="text-slate-400">Start</span>
                  )}
                </div>
                <h4 className="mt-2 font-display text-sm font-bold text-slate-900 group-hover:text-indigo-700">
                  {item.title}
                </h4>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{item.desc}</p>
              </div>
              <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-indigo-600">
                Open module{' '}
                <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* All 7 Modules Directory + Live Competency Bars */}
      <div className="grid gap-6 lg:grid-cols-12">
        <section className="lg:col-span-8 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-lg font-bold text-slate-900">All 7 Training Modules</h3>
            <span className="text-xs text-slate-500">Click any workspace to launch</span>
          </div>

          <div className="grid gap-3.5 sm:grid-cols-2">
            {moduleCards.map((card) => {
              const Icon = card.icon;
              return (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => setActiveModule(card.id)}
                  className="surface-card surface-card-interactive group flex flex-col justify-between rounded-2xl p-4.5 text-left"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-2 font-semibold text-slate-700">
                        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-50 text-indigo-700 ring-1 ring-indigo-100 transition-colors group-hover:bg-indigo-600 group-hover:text-white">
                          <Icon className="h-3.5 w-3.5" />
                        </span>
                        {card.code}
                      </span>
                      <span className="font-mono tabular-nums text-slate-500">{card.stat}</span>
                    </div>
                    <h4 className="mt-3 font-display text-sm font-bold text-slate-900 group-hover:text-indigo-700">
                      {card.title}
                    </h4>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">
                      {card.description}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        <section className="surface-card lg:col-span-4 rounded-2xl p-5">
          <h3 className="font-display text-base font-bold text-slate-900">
            8 Core Job Competencies
          </h3>
          <p className="mt-0.5 text-xs text-slate-500">
            Automatically updated from labs, scenarios, ERP & SAP scores.
          </p>

          <div className="mt-4 space-y-3.5">
            {(Object.keys(COMPETENCY_META) as CompetencyKey[]).map((key) => {
              const score = readiness.competencies[key];
              const meta = COMPETENCY_META[key];
              return (
                <div key={key}>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-700">{meta.shortLabel}</span>
                    <span className="font-mono font-semibold text-slate-900 tabular-nums">
                      {score}%
                    </span>
                  </div>
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <motion.div
                      className={`h-full rounded-full ${
                        score >= 70
                          ? 'bg-emerald-600'
                          : score >= 35
                          ? 'bg-indigo-600'
                          : 'bg-slate-400'
                      }`}
                      initial={false}
                      animate={{ width: `${Math.max(3, score)}%` }}
                      transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
