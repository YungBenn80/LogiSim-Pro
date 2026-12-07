import React, { useId, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, CheckCircle2, Share2, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  computeCareerReadinessDashboard,
  computeRadialArc,
  type CrisisTierSummary,
  type ModuleProgressSummary,
} from '../utils/careerReadiness';
import {
  AnimatedNumber,
  AnimatedTabs,
  EASE_OUT_EXPO,
  TabPanelTransition,
} from './MotionPrimitives';

type RingKey = 'overall' | 'modules' | 'crises';
type DetailTab = 'modules' | 'crises';

interface CareerReadinessWidgetProps {
  showReadinessLink?: boolean;
}

function MiniRadialProgress({
  pct,
  size = 28,
  strokeWidth = 3.5,
  colorClass,
}: {
  pct: number;
  size?: number;
  strokeWidth?: number;
  colorClass: string;
}) {
  const radius = (size - strokeWidth) / 2;
  const { circumference, dashOffset } = computeRadialArc(pct, radius);

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      className="-rotate-90 shrink-0"
      aria-hidden="true"
    >
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        className="text-slate-200 dark:text-[#213538]"
      />
      {pct > 0 && (
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: dashOffset }}
          transition={{ duration: 0.7, ease: EASE_OUT_EXPO }}
          className={colorClass}
        />
      )}
    </svg>
  );
}

function TierRadialGauge({ tier }: { tier: CrisisTierSummary }) {
  const size = 56;
  const strokeWidth = 5;
  const radius = (size - strokeWidth) / 2;
  const { circumference, dashOffset } = computeRadialArc(tier.pct, radius);

  const colorClass =
    tier.tier === 'Beginner'
      ? 'text-emerald-600 dark:text-emerald-400'
      : tier.tier === 'Intermediate'
      ? 'text-indigo-600 dark:text-teal-400'
      : 'text-amber-600 dark:text-amber-400';

  return (
    <div className="relative inline-flex items-center justify-center shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90" aria-hidden="true">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          className="text-slate-200 dark:text-[#213538]"
        />
        {tier.pct > 0 && (
          <motion.circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: dashOffset }}
            transition={{ duration: 0.75, ease: EASE_OUT_EXPO }}
            className={colorClass}
          />
        )}
      </svg>
      <span className="absolute font-mono text-xs font-bold text-slate-900 dark:text-white tabular-nums">
        {tier.pct}%
      </span>
    </div>
  );
}

export function CareerReadinessWidget({ showReadinessLink = true }: CareerReadinessWidgetProps) {
  const { progress, readiness, xpInfo, setActiveModule, setExportModalOpen } = useApp();
  const [activeRing, setActiveRing] = useState<RingKey>('overall');
  const [detailTab, setDetailTab] = useState<DetailTab>('modules');
  const uid = useId().replace(/:/g, '');

  const data = useMemo(
    () => computeCareerReadinessDashboard(progress, readiness.overallScore),
    [progress, readiness.overallScore]
  );

  const rings: {
    key: RingKey;
    label: string;
    shortLabel: string;
    pct: number;
    ratioText: string;
    subText: string;
    radius: number;
    strokeWidth: number;
    gradId: string;
    startColor: string;
    endColor: string;
    swatchClass: string;
    accentTextClass: string;
    tabTarget: DetailTab;
  }[] = [
    {
      key: 'overall',
      label: 'Overall Career Readiness',
      shortLabel: 'Overall Readiness',
      pct: data.overallReadinessPct,
      ratioText: `Lvl ${xpInfo.level} · ${progress.xp} XP`,
      subText: readiness.levelTitle,
      radius: 96,
      strokeWidth: 12,
      gradId: `cr-overall-${uid}`,
      startColor: '#0F766E',
      endColor: '#2DD4BF',
      swatchClass: 'bg-indigo-600 dark:bg-teal-400',
      accentTextClass: 'text-indigo-700 dark:text-teal-300',
      tabTarget: 'modules',
    },
    {
      key: 'modules',
      label: 'Training Modules Mastery',
      shortLabel: 'Modules Completed',
      pct: data.modulesAvgPct,
      ratioText: `${data.completedModulesCount}/${data.totalModulesCount} done`,
      subText:
        data.inProgressModulesCount > 0
          ? `${data.inProgressModulesCount} in progress`
          : '7 core learning tracks',
      radius: 77,
      strokeWidth: 11,
      gradId: `cr-modules-${uid}`,
      startColor: '#059669',
      endColor: '#34D399',
      swatchClass: 'bg-emerald-600 dark:bg-emerald-400',
      accentTextClass: 'text-emerald-700 dark:text-emerald-300',
      tabTarget: 'modules',
    },
    {
      key: 'crises',
      label: 'Crisis Scenarios Solved',
      shortLabel: 'Crisis Scenarios',
      pct: data.crisisPct,
      ratioText: `${data.crisisSolvedCount}/${data.crisisTotalCount} solved`,
      subText:
        data.directorReadyCount > 0
          ? `${data.directorReadyCount} Director-Ready`
          : 'Beginner to Managerial',
      radius: 59,
      strokeWidth: 10,
      gradId: `cr-crises-${uid}`,
      startColor: '#D97706',
      endColor: '#FBBF24',
      swatchClass: 'bg-amber-500 dark:bg-amber-400',
      accentTextClass: 'text-amber-700 dark:text-amber-300',
      tabTarget: 'crises',
    },
  ];

  const selectedRing = rings.find((r) => r.key === activeRing) ?? rings[0];

  const handleSelectRing = (ringKey: RingKey, tabTarget: DetailTab) => {
    setActiveRing(ringKey);
    if (ringKey !== 'overall') {
      setDetailTab(tabTarget);
    }
  };

  const renderModuleRow = (mod: ModuleProgressSummary) => {
    const colorClass =
      mod.status === 'Completed'
        ? 'text-emerald-600 dark:text-emerald-400'
        : mod.status === 'In Progress'
        ? 'text-indigo-600 dark:text-teal-400'
        : 'text-slate-400 dark:text-slate-500';

    return (
      <button
        key={mod.id}
        type="button"
        onClick={() => setActiveModule(mod.id)}
        className="group flex w-full items-center justify-between gap-3 py-2.5 px-2 -mx-2 rounded-xl text-left transition-colors hover:bg-slate-100/75 dark:hover:bg-[#192B2E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
      >
        <div className="flex min-w-0 items-center gap-3">
          <MiniRadialProgress pct={mod.pct} colorClass={colorClass} />
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-xs">
              <span className="font-mono font-semibold text-slate-500 dark:text-slate-400 whitespace-nowrap">
                {mod.code}
              </span>
              <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">
                ·
              </span>
              <span className="truncate font-display text-sm font-semibold text-slate-900 group-hover:text-indigo-700 dark:text-slate-100 dark:group-hover:text-teal-300">
                {mod.title}
              </span>
            </div>
            <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
              {mod.status === 'Completed' ? (
                <span className="inline-flex items-center gap-1 font-medium text-emerald-700 dark:text-emerald-400">
                  <CheckCircle2 className="h-3 w-3" />
                  Completed
                </span>
              ) : (
                <span>{mod.status}</span>
              )}
              <span aria-hidden="true"> · </span>
              <span className="font-mono tabular-nums">
                {mod.completedCount}/{mod.totalCount} {mod.unitLabel}
              </span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="font-mono text-xs font-bold text-slate-800 dark:text-slate-200 tabular-nums">
            {mod.pct}%
          </span>
          <ArrowRight className="h-3.5 w-3.5 text-slate-400 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-indigo-600 dark:group-hover:text-teal-300" />
        </div>
      </button>
    );
  };

  return (
    <section
      aria-labelledby="career-readiness-dashboard-heading"
      data-testid="career-readiness-dashboard"
      className="surface-card rounded-2xl p-6"
    >
      {/* Top Header Row */}
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-slate-100 pb-4 dark:border-[#213538]">
        <div>
          <p className="text-xs font-semibold text-indigo-700 dark:text-teal-300">
            Live Progress Telemetry · {readiness.levelTitle}
          </p>
          <h3
            id="career-readiness-dashboard-heading"
            className="mt-0.5 font-display text-lg font-bold text-slate-900 dark:text-white"
          >
            Career Readiness Dashboard
          </h3>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            {data.completedModulesCount} of {data.totalModulesCount} modules completed ·{' '}
            {data.crisisSolvedCount} of {data.crisisTotalCount} simulated crises solved
            {data.averageCrisisScore !== null && ` · Avg crisis score ${data.averageCrisisScore}%`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <AnimatedTabs
            layoutId={`cr-detail-tabs-${uid}`}
            activeId={detailTab}
            onChange={(tab) => {
              setDetailTab(tab);
              setActiveRing(tab === 'crises' ? 'crises' : 'modules');
            }}
            tabs={[
              {
                id: 'modules',
                label: `Modules (${data.completedModulesCount}/${data.totalModulesCount})`,
              },
              {
                id: 'crises',
                label: `Crisis Cases (${data.crisisSolvedCount}/${data.crisisTotalCount})`,
              },
            ]}
          />

          <button
            type="button"
            data-testid="btn-open-export-from-readiness"
            onClick={() => setExportModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-indigo-300 hover:text-indigo-700 whitespace-nowrap shrink-0 dark:border-[#2A4448] dark:bg-[#17282B] dark:text-slate-200 dark:hover:border-teal-400 dark:hover:text-teal-300"
          >
            <Share2 className="h-3.5 w-3.5 shrink-0" />
            <span>Export Card / PDF</span>
          </button>

          {showReadinessLink && (
            <button
              type="button"
              onClick={() => setActiveModule('readiness')}
              className="text-xs font-semibold text-indigo-700 hover:text-indigo-900 dark:text-teal-300 dark:hover:text-teal-200 whitespace-nowrap"
            >
              Full tracker →
            </button>
          )}
        </div>
      </div>

      {/* Main Two-Column Grid: Concentric Radial Progress Dial + Interactive Breakdown */}
      <div className="mt-6 grid gap-8 lg:grid-cols-12 lg:items-center">
        {/* Left: Concentric Multi-Ring Radial Visualization */}
        <div className="lg:col-span-5 flex flex-col items-center">
          <div className="relative flex h-[232px] w-[232px] items-center justify-center">
            <svg
              viewBox="0 0 232 232"
              className="h-full w-full"
              role="img"
              aria-label={`Career readiness radial progress: Overall ${data.overallReadinessPct}%, Modules ${data.modulesAvgPct}%, Crisis Scenarios ${data.crisisPct}%`}
            >
              <defs>
                {rings.map((ring) => (
                  <linearGradient
                    key={ring.gradId}
                    id={ring.gradId}
                    x1="0%"
                    y1="0%"
                    x2="100%"
                    y2="100%"
                  >
                    <stop offset="0%" stopColor={ring.startColor} />
                    <stop offset="100%" stopColor={ring.endColor} />
                  </linearGradient>
                ))}
              </defs>

              {/* Subtle precision perimeter quadrant ticks */}
              {[0, 90, 180, 270].map((angle) => (
                <line
                  key={angle}
                  x1="116"
                  y1="4"
                  x2="116"
                  y2="10"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  transform={`rotate(${angle} 116 116)`}
                  className="text-slate-300 dark:text-[#2B4347]"
                />
              ))}

              {/* Concentric Radial Rings */}
              <g transform="rotate(-90 116 116)">
                {rings.map((ring) => {
                  const { circumference, dashOffset } = computeRadialArc(ring.pct, ring.radius);
                  const isFocused = activeRing === ring.key;
                  const dimmed = activeRing !== 'overall' && !isFocused;

                  return (
                    <g
                      key={ring.key}
                      onClick={() => handleSelectRing(ring.key, ring.tabTarget)}
                      onMouseEnter={() => setActiveRing(ring.key)}
                      className="cursor-pointer transition-opacity duration-200"
                      style={{ opacity: dimmed ? 0.38 : 1 }}
                    >
                      {/* Background Track */}
                      <circle
                        cx="116"
                        cy="116"
                        r={ring.radius}
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={ring.strokeWidth}
                        className="text-slate-100 dark:text-[#1A2D30]"
                      />
                      {/* Animated Progress Arc */}
                      {ring.pct > 0 && (
                        <motion.circle
                          cx="116"
                          cy="116"
                          r={ring.radius}
                          fill="none"
                          stroke={`url(#${ring.gradId})`}
                          strokeWidth={isFocused ? ring.strokeWidth + 1.5 : ring.strokeWidth}
                          strokeLinecap="round"
                          strokeDasharray={circumference}
                          initial={{ strokeDashoffset: circumference }}
                          animate={{ strokeDashoffset: dashOffset }}
                          transition={{ duration: 0.85, ease: EASE_OUT_EXPO }}
                        />
                      )}
                    </g>
                  );
                })}
              </g>
            </svg>

            {/* Center Telemetry Readout */}
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-10 text-center">
              <span
                data-testid="radial-center-pct"
                className="font-mono text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white tabular-nums"
              >
                <AnimatedNumber value={selectedRing.pct} suffix="%" />
              </span>
              <span
                data-testid="radial-center-label"
                className={`mt-0.5 text-[11px] font-semibold ${selectedRing.accentTextClass}`}
              >
                {selectedRing.shortLabel}
              </span>
              <span className="mt-0.5 font-mono text-[10px] text-slate-500 dark:text-slate-400 tabular-nums">
                {selectedRing.ratioText}
              </span>
            </div>
          </div>

          {/* Interactive 3-Ring Legend Selector */}
          <div className="mt-5 grid w-full grid-cols-3 gap-2 border-t border-slate-100 pt-4 dark:border-[#213538]">
            {rings.map((ring) => {
              const isSelected = activeRing === ring.key;
              return (
                <button
                  key={ring.key}
                  type="button"
                  onClick={() => handleSelectRing(ring.key, ring.tabTarget)}
                  aria-pressed={isSelected}
                  className={`rounded-xl px-2.5 py-2 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                    isSelected
                      ? 'bg-slate-100/90 dark:bg-[#192D30]'
                      : 'hover:bg-slate-50 dark:hover:bg-[#142427]'
                  }`}
                >
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`h-2 w-2 rounded-full shrink-0 ${ring.swatchClass}`}
                      aria-hidden="true"
                    />
                    <span className="truncate text-[11px] font-medium text-slate-600 dark:text-slate-300">
                      {ring.key === 'overall'
                        ? 'Overall'
                        : ring.key === 'modules'
                        ? 'Modules'
                        : 'Crises'}
                    </span>
                  </div>
                  <div className="mt-1 font-mono text-sm font-bold text-slate-900 dark:text-white tabular-nums">
                    {ring.pct}%
                  </div>
                  <div className="truncate text-[10px] text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                    {ring.ratioText}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Interactive Breakdown Panel (Modules vs Crisis Scenarios) */}
        <div className="lg:col-span-7 min-w-0 lg:border-l lg:border-slate-100 lg:pl-7 dark:lg:border-[#213538]">
          <TabPanelTransition panelKey={detailTab}>
            {detailTab === 'modules' ? (
              <div>
                <div className="flex items-center justify-between gap-2 pb-2">
                  <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                    Module Completion Breakdown
                  </p>
                  <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                    Avg {data.modulesAvgPct}% across 7 modules
                  </span>
                </div>

                <div className="divide-y divide-slate-100 dark:divide-[#213538]">
                  {data.modules.map(renderModuleRow)}
                </div>
              </div>
            ) : (
              <div className="space-y-5">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                    Simulated Crisis Scenarios by Difficulty Tier
                  </p>
                  <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                    {data.directorReadyCount} Director-Ready ratings
                  </span>
                </div>

                <div className="divide-y divide-slate-100 dark:divide-[#213538]">
                  {data.crisisTiers.map((tier) => (
                    <div
                      key={tier.tier}
                      className="flex flex-wrap items-center justify-between gap-3 py-3.5 first:pt-1 sm:flex-nowrap"
                    >
                      <div className="flex min-w-0 flex-1 items-center gap-3.5">
                        <TierRadialGauge tier={tier} />
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                            <span className="font-display text-sm font-bold text-slate-900 dark:text-white whitespace-nowrap">
                              {tier.tier} Tier
                            </span>
                            <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">
                              ·
                            </span>
                            <span className="font-mono text-xs font-semibold text-slate-700 dark:text-slate-300 tabular-nums whitespace-nowrap">
                              {tier.solvedCount}/{tier.totalCount} solved
                            </span>
                          </div>
                          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                            {tier.solvedCount === 0
                              ? 'Not started yet — tackle your first simulation in this tier.'
                              : `${tier.directorReadyCount} Director-Ready · Avg decision score ${tier.averageScore}%`}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => setActiveModule('scenarios')}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-indigo-300 hover:text-indigo-700 dark:border-[#2A4448] dark:bg-[#17282B] dark:text-slate-200 dark:hover:border-teal-400 dark:hover:text-teal-300 whitespace-nowrap shrink-0"
                      >
                        Practice
                        <ArrowRight className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>

                {/* Next Recommended Unsolved Crisis Action Bar */}
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50/80 px-4 py-3.5 dark:border-[#243B3F] dark:bg-[#152528]">
                  <div className="min-w-0 flex-1">
                    {data.nextUnsolvedCrisis ? (
                      <>
                        <p className="text-[11px] font-semibold text-amber-700 dark:text-amber-300">
                          Next Unsolved Crisis · {data.nextUnsolvedCrisis.difficulty}
                        </p>
                        <p className="mt-0.5 truncate font-display text-sm font-bold text-slate-900 dark:text-white">
                          Case #{data.nextUnsolvedCrisis.number}: {data.nextUnsolvedCrisis.title}
                        </p>
                      </>
                    ) : (
                      <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-300">
                        <ShieldCheck className="h-4 w-4 shrink-0" />
                        <p className="font-display text-sm font-bold">
                          All 20 crisis scenarios completed — Director-Ready operational track!
                        </p>
                      </div>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveModule('scenarios')}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-b from-indigo-500 to-indigo-600 px-3.5 py-2 text-xs font-semibold text-white shadow-2xs hover:from-indigo-600 hover:to-indigo-700 whitespace-nowrap shrink-0"
                  >
                    {data.nextUnsolvedCrisis ? 'Launch Crisis Simulator' : 'Review All Cases'}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )}
          </TabPanelTransition>
        </div>
      </div>
    </section>
  );
}
