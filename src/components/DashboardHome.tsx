import React, { useMemo, useState } from 'react';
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
  History,
  MessageSquare,
  Target,
  Terminal,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { GlossaryTerm } from './GlossaryTerm';
import { ALL_SCENARIOS } from '../data/scenarios';
import { ERP_ORDER_QUEUE } from '../data/erpSandbox';
import { SAP_TRACKS } from '../data/sapLab';
import { COMPETENCY_META } from '../data/roadmap';
import {
  AnimatedNumber,
  AnimatedTabs,
  EASE_OUT_EXPO,
  ReadinessRing,
  StaggerGroup,
  StaggerItem,
  TabPanelTransition,
} from './MotionPrimitives';
import { SCENE_ASSETS } from './SupplyChainVisuals';
import { CareerReadinessWidget } from './CareerReadinessWidget';
import { AchievementsSection } from './AchievementsSection';
import { buildWeakSpotQueue, type WeakSpotItem } from '../utils/opsLabsEngine';
import { formatRelativeResumeTime } from '../utils/sessionResume';
import type { CompetencyKey, ModuleId } from '../types';

type DashboardTab = 'overview' | 'badges' | 'modules';

export function DashboardHome() {
  const {
    setActiveModule,
    setPendingScenarioId,
    setPendingLabTab,
    setPendingSapTab,
    readiness,
    progress,
    xpInfo,
    openAiMentorWithPrompt,
    sessionResume,
    resumeLastActivity,
  } = useApp();

  const lastActivity = sessionResume.lastActivity;

  const [activeView, setActiveView] = useState<DashboardTab>('overview');
  const weakSpotQueue = useMemo(() => buildWeakSpotQueue(progress), [progress]);

  const handleLaunchWeakSpot = (item: WeakSpotItem) => {
    if (item.scenarioId) setPendingScenarioId(item.scenarioId);
    if (item.labTab) setPendingLabTab(item.labTab);
    if (item.sapTab) setPendingSapTab(item.sapTab);
    setActiveModule(item.targetModule);
  };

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
      description: 'EOQ, ROP, Safety Stock, Demand Forecasting, Turnover, Dim Weight, 11 Incoterms 2020, OTIF & TCO.',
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
      {/* Primary Hero Anchor: Soft Architectural Command Surface with Bespoke Supply Chain Visual */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.32, ease: EASE_OUT_EXPO }}
        className="relative overflow-hidden rounded-2xl border border-slate-200/90 bg-gradient-to-br from-[#FCFDFD] via-[#F4F9F8] to-[#E5F1EE] p-6 shadow-[0_2px_4px_rgba(20,34,35,0.03),0_14px_34px_-16px_rgba(15,118,110,0.14)] dark:border-[#243B3F] dark:from-[#122225] dark:via-[#111E21] dark:to-[#0E2627] dark:shadow-[0_18px_42px_-16px_rgba(0,0,0,0.65)] lg:p-7"
      >
        <div className="grid gap-6 lg:grid-cols-12 lg:items-stretch">
          <div className="min-w-0 lg:col-span-7 flex flex-col justify-between space-y-5">
            <div className="space-y-3">
              <p className="text-xs font-semibold text-indigo-700 dark:text-teal-300">
                Zero-to-Job-Ready Supply Chain Simulator · 100% Offline Ready
              </p>
              <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
                Build real Day-1 operations muscle before your first shift
              </h2>
              <p className="max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                Designed for graduates with zero prior industry experience. Click any dashed term like{' '}
                <GlossaryTerm term="OTIF" />, <GlossaryTerm term="Incoterms CIF" />,{' '}
                <GlossaryTerm term="MIGO" />, or <GlossaryTerm term="ATP" /> for instant plain-English
                context, then practice realistic visual labs and simulations.
              </p>
              {lastActivity && (
                <div
                  data-testid="dashboard-continue-card"
                  className="flex flex-col gap-3 rounded-xl border border-teal-300/80 bg-white/95 p-3.5 shadow-2xs dark:border-teal-700/70 dark:bg-[#0D1E21]/95 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-teal-600/12 text-teal-700 dark:bg-teal-400/15 dark:text-teal-300">
                      <History className="h-4.5 w-4.5" aria-hidden="true" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-2 text-[11px] font-semibold uppercase tracking-wide text-teal-700 dark:text-teal-300">
                        <span>{lastActivity.inProgress ? 'Continue In-Progress Work' : 'Last Activity'}</span>
                        <span className="font-normal normal-case text-slate-500 dark:text-slate-400">
                          · {lastActivity.moduleBadge} · {formatRelativeResumeTime(lastActivity.updatedAt)}
                        </span>
                      </div>
                      <p className="truncate text-sm font-bold text-slate-900 dark:text-white">
                        {lastActivity.title}
                      </p>
                      {lastActivity.detail && (
                        <p className="truncate text-xs text-slate-600 dark:text-slate-300">
                          {lastActivity.detail}
                        </p>
                      )}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={resumeLastActivity}
                    className="group inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-teal-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-teal-700 dark:bg-teal-500 dark:text-slate-950 dark:hover:bg-teal-400"
                  >
                    <span>Resume Now</span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                  </button>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setActiveModule(readiness.nextRecommendedAction.moduleTarget)}
                  className="group inline-flex max-w-full items-center gap-2 rounded-xl bg-gradient-to-b from-indigo-500 to-indigo-600 px-4.5 py-2.5 text-left text-sm font-semibold text-white shadow-[0_6px_18px_-6px_rgba(15,118,110,0.6)] hover:from-indigo-600 hover:to-indigo-700 hover:shadow-[0_10px_24px_-6px_rgba(15,118,110,0.7)] sm:whitespace-nowrap"
                >
                  <span>{readiness.nextRecommendedAction.title}</span>
                  <ArrowRight className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-1" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    openAiMentorWithPrompt(
                      'I am a fresh logistics graduate with zero prior industry experience. Give me a quick Day-1 orientation on the top 5 things I should master first.'
                    )
                  }
                  className="inline-flex max-w-full items-center gap-2 rounded-xl border border-slate-200/90 bg-white/90 px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-2xs backdrop-blur-xs hover:border-indigo-300 hover:bg-white hover:text-slate-900 dark:border-[#2B4448] dark:bg-[#16272A]/90 dark:text-slate-200 dark:hover:border-teal-500/50 dark:hover:bg-[#1B3034] dark:hover:text-white sm:whitespace-nowrap"
                >
                  <BookOpen className="h-4 w-4 shrink-0 text-indigo-600 dark:text-teal-400" />
                  <span>Ask AI Director Mentor</span>
                </button>
              </div>
            </div>

            {/* Compact Readiness Strip inside Left Column */}
            <div className="flex flex-wrap items-center gap-4 rounded-xl border border-slate-200/80 bg-white/85 px-4 py-3 backdrop-blur-xs dark:border-[#253C40] dark:bg-[#0D1A1C]/80">
              <ReadinessRing percentage={readiness.overallScore} size={58} strokeWidth={6} />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-display font-bold text-slate-900 dark:text-white">
                    {readiness.levelTitle}
                  </span>
                  <span className="font-mono font-semibold text-indigo-700 dark:text-teal-300 tabular-nums">
                    Lvl {xpInfo.level} · <AnimatedNumber value={progress.xp} suffix=" XP" />
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
                  <span className="font-semibold text-slate-800 dark:text-slate-100">Next Focus:</span>{' '}
                  {readiness.nextRecommendedAction.reason}
                </p>
              </div>
            </div>
          </div>

          {/* Right Column: Bespoke Isometric Supply Chain Network Visual */}
          <div className="group lg:col-span-5 relative min-h-[220px] overflow-hidden rounded-xl border border-slate-200/80 bg-[#142325] dark:border-[#2A4246]">
            <img
              src={SCENE_ASSETS.hero.src}
              alt={SCENE_ASSETS.hero.alt}
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.035]"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0D1A1C]/85 via-[#0D1A1C]/15 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-4 text-white">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-teal-200">
                Live Operations Network
              </p>
              <p className="mt-0.5 font-display text-sm font-bold leading-snug">
                Port · Warehouse · Intermodal Freight · Air Cargo
              </p>
            </div>
          </div>
        </div>
      </motion.section>

      {/* Dashboard Focused Sub-View Switcher (keeps overview scannable & crisp) */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <AnimatedTabs
          layoutId="dashboard-subview-tabs"
          activeId={activeView}
          onChange={setActiveView}
          tabs={[
            { id: 'overview', label: 'Overview & Review Queue' },
            { id: 'badges', label: 'Milestones & Badges' },
            { id: 'modules', label: 'All 7 Modules & Skills' },
          ]}
        />
      </div>

      <TabPanelTransition panelKey={activeView}>
      {activeView === 'overview' && (
      <div className="space-y-7">
      {/* 4-Metric Full-Width Operational Strip with Staggered Lift */}
      <StaggerGroup
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
        stagger={0.055}
        delay={0.04}
      >
        <StaggerItem>
          <div className="surface-card surface-card-interactive rounded-2xl p-4.5">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Crisis Scenarios Solved</p>
            <p className="mt-1.5 font-mono text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
              <AnimatedNumber value={scenariosCompleted} />{' '}
              <span className="text-sm font-normal text-slate-400 dark:text-slate-500">/ 20</span>
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Beginner, Intermediate &amp; Managerial</p>
          </div>
        </StaggerItem>

        <StaggerItem>
          <div className="surface-card surface-card-interactive rounded-2xl p-4.5">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">ERP Queue Audited</p>
            <p className="mt-1.5 font-mono text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
              <AnimatedNumber value={erpDone} />{' '}
              <span className="text-sm font-normal text-slate-400 dark:text-slate-500">/ 20 orders</span>
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              CSV Triage Lab: {progress.csvTriageCompleted ? 'Completed' : 'Pending'}
            </p>
          </div>
        </StaggerItem>

        <StaggerItem>
          <div className="surface-card surface-card-interactive rounded-2xl p-4.5">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">SAP S/4HANA Workflows</p>
            <p className="mt-1.5 font-mono text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
              <AnimatedNumber value={sapStepsDone} />{' '}
              <span className="text-sm font-normal text-slate-400 dark:text-slate-500">/ {sapStepsTotal} steps</span>
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">MM, SD, EWM, TM &amp; Tickets</p>
          </div>
        </StaggerItem>

        <StaggerItem>
          <div className="surface-card surface-card-interactive rounded-2xl p-4.5">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">30-Day Study Plan</p>
            <p className="mt-1.5 font-mono text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
              <AnimatedNumber value={roadmapDone} />{' '}
              <span className="text-sm font-normal text-slate-400 dark:text-slate-500">/ 30 days</span>
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Saved locally in browser</p>
          </div>
        </StaggerItem>
      </StaggerGroup>

      {/* Interactive Career Readiness Dashboard Radial Progress Widget */}
      <CareerReadinessWidget showReadinessLink={true} />

      {/* Spaced-Repetition Weak-Spot Review Queue */}
      {weakSpotQueue.length > 0 && (
        <section className="surface-card rounded-2xl p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3.5 dark:border-[#213538]">
            <div>
              <div className="flex items-center gap-1.5 text-xs font-semibold text-teal-700 dark:text-teal-300">
                <Target className="h-3.5 w-3.5" />
                <span>Spaced-Repetition Focus Queue</span>
              </div>
              <h3 className="mt-0.5 font-display text-lg font-bold text-slate-900 dark:text-white">
                High-Impact Weak Spots to Sharpen Next
              </h3>
            </div>
            <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {weakSpotQueue.length} targeted drills
            </span>
          </div>

          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {weakSpotQueue.map((item) => (
              <div
                key={item.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200/80 bg-slate-50/75 p-4 space-y-3 dark:border-[#243B3F] dark:bg-[#152528]"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="font-semibold text-indigo-700 dark:text-teal-300">
                      {item.category}
                    </span>
                    <span
                      className={`font-mono font-semibold uppercase ${
                        item.priority === 'high'
                          ? 'text-rose-600 dark:text-rose-400'
                          : 'text-slate-400'
                      }`}
                    >
                      {item.priority === 'high' ? 'Priority' : 'Next'}
                    </span>
                  </div>
                  <h4 className="font-display text-sm font-bold text-slate-900 dark:text-white leading-snug">
                    {item.title}
                  </h4>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {item.reason}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleLaunchWeakSpot(item)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700 hover:text-teal-900 dark:text-teal-300 dark:hover:text-teal-200 cursor-pointer whitespace-nowrap"
                >
                  <span>{item.actionLabel}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* "Day 1 on the Job" Guided Path */}
      <section className="surface-card rounded-2xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4 dark:border-[#213538]">
          <div>
            <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              “Day 1 on the Job” Start Here Path
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Follow these four milestones in order if you have never worked inside a supply chain team before.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActiveModule('readiness')}
            className="text-xs font-semibold text-indigo-700 hover:text-indigo-900 dark:text-teal-300 dark:hover:text-teal-200 whitespace-nowrap"
          >
            View full 30-day plan →
          </button>
        </div>

        <StaggerGroup className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-4" stagger={0.05}>
          {dayOneSteps.map((item) => (
            <StaggerItem key={item.step}>
              <button
                type="button"
                onClick={() => setActiveModule(item.target)}
                className="group flex h-full w-full flex-col justify-between rounded-xl border border-slate-200/80 bg-slate-50/75 p-4 text-left hover:-translate-y-1 hover:border-indigo-300 hover:bg-white hover:shadow-[0_12px_26px_-12px_rgba(15,118,110,0.22)] dark:border-[#243B3F] dark:bg-[#17282B]/80 dark:hover:border-teal-500/50 dark:hover:bg-[#1B3034]"
              >
                <div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono font-semibold text-indigo-700 dark:text-teal-300">
                      {item.step}
                    </span>
                    {item.done ? (
                      <span className="inline-flex items-center gap-1 font-medium text-emerald-700 dark:text-emerald-400">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Complete
                      </span>
                    ) : (
                      <span className="text-slate-400 dark:text-slate-500">Start</span>
                    )}
                  </div>
                  <h4 className="mt-2 font-display text-sm font-bold text-slate-900 group-hover:text-indigo-700 dark:text-slate-100 dark:group-hover:text-teal-300">
                    {item.title}
                  </h4>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {item.desc}
                  </p>
                </div>
                <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-teal-400">
                  Open module{' '}
                  <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                </span>
              </button>
            </StaggerItem>
          ))}
        </StaggerGroup>
      </section>
      </div>
      )}

      {activeView === 'badges' && (
        <AchievementsSection />
      )}

      {activeView === 'modules' && (
      /* All 7 Modules Directory + Live Competency Bars */
      <div className="grid gap-6 lg:grid-cols-12">
        <section className="lg:col-span-8 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              All 7 Training Modules
            </h3>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Click any workspace to launch
            </span>
          </div>

          <StaggerGroup className="grid gap-3.5 sm:grid-cols-2" stagger={0.04}>
            {moduleCards.map((card) => {
              const Icon = card.icon;
              return (
                <StaggerItem key={card.id}>
                  <button
                    type="button"
                    onClick={() => setActiveModule(card.id)}
                    className="surface-card surface-card-interactive group flex h-full w-full flex-col justify-between rounded-2xl p-4.5 text-left"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <span className="inline-flex items-center gap-2 font-semibold text-slate-700 dark:text-slate-200">
                          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-50 text-indigo-700 ring-1 ring-indigo-100 transition-all duration-200 group-hover:scale-105 group-hover:bg-indigo-600 group-hover:text-white dark:bg-teal-950/80 dark:text-teal-300 dark:ring-teal-800/70 dark:group-hover:bg-teal-600 dark:group-hover:text-white">
                            <Icon className="h-3.5 w-3.5" />
                          </span>
                          {card.code}
                        </span>
                        <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                          {card.stat}
                        </span>
                      </div>
                      <h4 className="mt-3 font-display text-sm font-bold text-slate-900 group-hover:text-indigo-700 dark:text-slate-100 dark:group-hover:text-teal-300">
                        {card.title}
                      </h4>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                        {card.description}
                      </p>
                    </div>
                  </button>
                </StaggerItem>
              );
            })}
          </StaggerGroup>
        </section>

        <section className="surface-card lg:col-span-4 rounded-2xl p-5">
          <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
            8 Core Job Competencies
          </h3>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Automatically updated from labs, scenarios, ERP &amp; SAP scores.
          </p>

          <div className="mt-4 space-y-3.5">
            {(Object.keys(COMPETENCY_META) as CompetencyKey[]).map((key, idx) => {
              const score = readiness.competencies[key];
              const meta = COMPETENCY_META[key];
              return (
                <div key={key}>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-700 dark:text-slate-300">
                      {meta.shortLabel}
                    </span>
                    <span className="font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                      {score}%
                    </span>
                  </div>
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-[#1E3135]">
                    <motion.div
                      className={`h-full rounded-full ${
                        score >= 70
                          ? 'bg-emerald-500'
                          : score >= 35
                          ? 'bg-indigo-600 dark:bg-teal-400'
                          : 'bg-slate-400 dark:bg-slate-500'
                      }`}
                      initial={{ width: '0%' }}
                      animate={{ width: `${Math.max(3, score)}%` }}
                      transition={{ duration: 0.55, delay: idx * 0.04, ease: EASE_OUT_EXPO }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
      )}
      </TabPanelTransition>
    </div>
  );
}
