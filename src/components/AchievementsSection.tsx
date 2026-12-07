import React, { useId, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, CheckCircle2, Lock, Share2, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  evaluateAchievements,
  type AchievementAccent,
  type AchievementCrestType,
  type AchievementTier,
  type EvaluatedAchievement,
} from '../utils/achievements';
import {
  AnimatedNumber,
  AnimatedTabs,
  EASE_OUT_EXPO,
  TabPanelTransition,
} from './MotionPrimitives';

type AchievementFilter = 'all' | 'unlocked' | 'locked';

const ACCENT_PALETTES: Record<
  AchievementAccent,
  {
    gradStart: string;
    gradMid: string;
    gradEnd: string;
    rimStroke: string;
    statusText: string;
    barClass: string;
    cardHoverBorder: string;
    unlockedBorder: string;
  }
> = {
  amber: {
    gradStart: '#F59E0B',
    gradMid: '#D97706',
    gradEnd: '#92400E',
    rimStroke: '#FDE68A',
    statusText: 'text-amber-700 dark:text-amber-300',
    barClass: 'bg-amber-500 dark:bg-amber-400',
    cardHoverBorder: 'hover:border-amber-300/90 dark:hover:border-amber-500/45',
    unlockedBorder: 'border-amber-200/80 dark:border-amber-500/30',
  },
  teal: {
    gradStart: '#14B8A6',
    gradMid: '#0F766E',
    gradEnd: '#115E59',
    rimStroke: '#99F6E4',
    statusText: 'text-indigo-700 dark:text-teal-300',
    barClass: 'bg-indigo-600 dark:bg-teal-400',
    cardHoverBorder: 'hover:border-indigo-300/90 dark:hover:border-teal-400/50',
    unlockedBorder: 'border-indigo-200/80 dark:border-teal-500/30',
  },
  emerald: {
    gradStart: '#10B981',
    gradMid: '#059669',
    gradEnd: '#065F46',
    rimStroke: '#A7F3D0',
    statusText: 'text-emerald-700 dark:text-emerald-300',
    barClass: 'bg-emerald-600 dark:bg-emerald-400',
    cardHoverBorder: 'hover:border-emerald-300/90 dark:hover:border-emerald-400/50',
    unlockedBorder: 'border-emerald-200/80 dark:border-emerald-500/30',
  },
  indigo: {
    gradStart: '#6366F1',
    gradMid: '#4338CA',
    gradEnd: '#312E81',
    rimStroke: '#C7D2FE',
    statusText: 'text-sky-700 dark:text-sky-300',
    barClass: 'bg-sky-600 dark:bg-sky-400',
    cardHoverBorder: 'hover:border-sky-300/90 dark:hover:border-sky-400/50',
    unlockedBorder: 'border-sky-200/80 dark:border-sky-500/30',
  },
};

const TIER_TEXT_CLASSES: Record<AchievementTier, string> = {
  Bronze: 'text-amber-700/90 dark:text-amber-300/90',
  Silver: 'text-slate-600 dark:text-slate-300',
  Gold: 'text-amber-600 dark:text-amber-300',
  Platinum: 'text-indigo-700 dark:text-teal-300',
};

function AchievementCrest({
  crest,
  accent,
  unlocked,
}: {
  crest: AchievementCrestType;
  accent: AchievementAccent;
  unlocked: boolean;
}) {
  const uid = useId().replace(/:/g, '');
  const palette = ACCENT_PALETTES[accent];
  const plateGradId = `ach-plate-${crest}-${uid}`;
  const sheenGradId = `ach-sheen-${crest}-${uid}`;

  const motifStroke = unlocked ? '#FFFFFF' : 'currentColor';
  const motifSoftFill = unlocked ? 'rgba(255,255,255,0.22)' : 'none';

  const renderShape = () => {
    const fillAttr = unlocked ? `url(#${plateGradId})` : 'none';
    const strokeAttr = unlocked ? palette.rimStroke : 'currentColor';
    const strokeWidth = unlocked ? 1.8 : 1.5;
    const dashArray = unlocked ? undefined : '3.5 2.5';

    switch (crest) {
      case 'crisis-shield':
        return (
          <>
            <path
              d="M32 6L52 13.5V30.5C52 43.2 43.4 52.8 32 57.5C20.6 52.8 12 43.2 12 30.5V13.5L32 6Z"
              fill={fillAttr}
              stroke={strokeAttr}
              strokeWidth={strokeWidth}
              strokeDasharray={dashArray}
              strokeLinejoin="round"
            />
            {unlocked && (
              <path
                d="M32 10L48 16V30.2C48 40.5 41.2 48.4 32 52.6C22.8 48.4 16 40.5 16 30.2V16L32 10Z"
                fill={`url(#${sheenGradId})`}
              />
            )}
            {/* Lightning Crisis Bolt + Shield Check */}
            <path
              d="M34.5 18L24.5 32H31.5L29.5 45L40 30H33L34.5 18Z"
              fill={motifSoftFill}
              stroke={motifStroke}
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </>
        );

      case 'sap-hex':
        return (
          <>
            <polygon
              points="32,5 54,17.5 54,46.5 32,59 10,46.5 10,17.5"
              fill={fillAttr}
              stroke={strokeAttr}
              strokeWidth={strokeWidth}
              strokeDasharray={dashArray}
              strokeLinejoin="round"
            />
            <polygon
              points="32,11 49,20.5 49,43.5 32,53 15,43.5 15,20.5"
              fill={unlocked ? `url(#${sheenGradId})` : 'none'}
              stroke={unlocked ? 'rgba(255,255,255,0.45)' : 'currentColor'}
              strokeWidth="1"
              strokeOpacity={unlocked ? 1 : 0.45}
            />
            {/* Enterprise S/4HANA Interconnected Nodes + Certification Core */}
            <path
              d="M32 20L41 26V38L32 44L23 38V26L32 20Z"
              fill={motifSoftFill}
              stroke={motifStroke}
              strokeWidth="1.9"
              strokeLinejoin="round"
            />
            <path
              d="M27.5 32.5L30.8 35.8L37 29.2"
              fill="none"
              stroke={motifStroke}
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="32" cy="15.5" r="1.8" fill={motifStroke} />
            <circle cx="32" cy="48.5" r="1.8" fill={motifStroke} />
          </>
        );

      case 'compass-star':
        return (
          <>
            <polygon
              points="22,7 42,7 57,22 57,42 42,57 22,57 7,42 7,22"
              fill={fillAttr}
              stroke={strokeAttr}
              strokeWidth={strokeWidth}
              strokeDasharray={dashArray}
              strokeLinejoin="round"
            />
            {unlocked && (
              <circle
                cx="32"
                cy="32"
                r="20.5"
                fill={`url(#${sheenGradId})`}
                stroke="rgba(255,255,255,0.35)"
                strokeWidth="1"
              />
            )}
            {/* Navigational Compass Star */}
            <path
              d="M32 16L36 28L48 32L36 36L32 48L28 36L16 32L28 28L32 16Z"
              fill={motifSoftFill}
              stroke={motifStroke}
              strokeWidth="1.9"
              strokeLinejoin="round"
            />
            <circle cx="32" cy="32" r="2.8" fill={motifStroke} />
          </>
        );

      case 'formula-prism':
        return (
          <>
            <polygon
              points="32,5 58,32 32,59 6,32"
              fill={fillAttr}
              stroke={strokeAttr}
              strokeWidth={strokeWidth}
              strokeDasharray={dashArray}
              strokeLinejoin="round"
            />
            {unlocked && (
              <polygon
                points="32,10.5 52.5,32 32,53.5 11.5,32"
                fill={`url(#${sheenGradId})`}
                stroke="rgba(255,255,255,0.38)"
                strokeWidth="1"
              />
            )}
            {/* Quantitative Chart + Forecast Arc */}
            <path
              d="M22 39V33M28.5 39V28M35 39V30.5M41.5 39V23.5"
              stroke={motifStroke}
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <path
              d="M21 29.5L28.5 23.5L35 26.5L42.5 19.5"
              fill="none"
              stroke={motifStroke}
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </>
        );

      case 'erp-ledger':
        return (
          <>
            <path
              d="M15 8H49L56 15V49L49 56H15L8 49V15L15 8Z"
              fill={fillAttr}
              stroke={strokeAttr}
              strokeWidth={strokeWidth}
              strokeDasharray={dashArray}
              strokeLinejoin="round"
            />
            {unlocked && (
              <rect
                x="12.5"
                y="12.5"
                width="39"
                height="39"
                rx="6"
                fill={`url(#${sheenGradId})`}
                stroke="rgba(255,255,255,0.3)"
                strokeWidth="1"
              />
            )}
            {/* Audited Ledger Lines & Verification Check */}
            <rect
              x="20"
              y="19"
              width="24"
              height="26"
              rx="3"
              fill={motifSoftFill}
              stroke={motifStroke}
              strokeWidth="1.9"
            />
            <path
              d="M25 26H39M25 32H34M25 38H31"
              stroke={motifStroke}
              strokeWidth="1.9"
              strokeLinecap="round"
            />
            <path
              d="M35.5 37L38 39.5L43 34"
              fill="none"
              stroke={motifStroke}
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </>
        );

      case 'director-crown':
        return (
          <>
            <path
              d="M32 6L53 15V34C53 45.8 44 54.4 32 58C20 54.4 11 45.8 11 34V15L32 6Z"
              fill={fillAttr}
              stroke={strokeAttr}
              strokeWidth={strokeWidth}
              strokeDasharray={dashArray}
              strokeLinejoin="round"
            />
            {unlocked && (
              <path
                d="M32 10.5L48.5 17.5V33.6C48.5 43.2 41.4 50.2 32 53.4C22.6 50.2 15.5 43.2 15.5 33.6V17.5L32 10.5Z"
                fill={`url(#${sheenGradId})`}
              />
            )}
            {/* Executive 3-Peak Crown */}
            <path
              d="M20 40L22.5 24L29 31L32 21.5L35 31L41.5 24L44 40H20Z"
              fill={motifSoftFill}
              stroke={motifStroke}
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <line
              x1="21.5"
              y1="44.5"
              x2="42.5"
              y2="44.5"
              stroke={motifStroke}
              strokeWidth="2"
              strokeLinecap="round"
            />
          </>
        );

      case 'interview-laurel':
        return (
          <>
            <circle
              cx="32"
              cy="32"
              r="25"
              fill={fillAttr}
              stroke={strokeAttr}
              strokeWidth={strokeWidth}
              strokeDasharray={dashArray}
            />
            {unlocked && (
              <circle
                cx="32"
                cy="32"
                r="20.5"
                fill={`url(#${sheenGradId})`}
                stroke="rgba(255,255,255,0.38)"
                strokeWidth="1"
              />
            )}
            {/* Laurel Arcs + Star Core */}
            <path
              d="M21 43C16.5 37 16.5 27 21 21M43 43C47.5 37 47.5 27 43 21"
              fill="none"
              stroke={motifStroke}
              strokeWidth="2.1"
              strokeLinecap="round"
            />
            <path
              d="M32 21L34.7 27.6L41.8 28.2L36.4 32.8L38 39.8L32 36.1L26 39.8L27.6 32.8L22.2 28.2L29.3 27.6L32 21Z"
              fill={motifSoftFill}
              stroke={motifStroke}
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
          </>
        );

      case 'streak-orbit':
        return (
          <>
            <circle
              cx="32"
              cy="32"
              r="25"
              fill={fillAttr}
              stroke={strokeAttr}
              strokeWidth={strokeWidth}
              strokeDasharray={dashArray}
            />
            {unlocked && (
              <circle cx="32" cy="32" r="20.5" fill={`url(#${sheenGradId})`} />
            )}
            {/* Orbital 30-Day Discipline Rings */}
            <ellipse
              cx="32"
              cy="32"
              rx="16.5"
              ry="7.5"
              transform="rotate(-28 32 32)"
              fill="none"
              stroke={motifStroke}
              strokeWidth="1.8"
            />
            <ellipse
              cx="32"
              cy="32"
              rx="16.5"
              ry="7.5"
              transform="rotate(28 32 32)"
              fill="none"
              stroke={motifStroke}
              strokeWidth="1.8"
            />
            <circle cx="32" cy="32" r="4.2" fill={motifSoftFill} stroke={motifStroke} strokeWidth="1.9" />
            <circle cx="46" cy="24.5" r="2" fill={motifStroke} />
          </>
        );
    }
  };

  return (
    <div
      className={`relative flex h-14 w-14 shrink-0 items-center justify-center transition-transform duration-300 ease-out group-hover:scale-[1.06] ${
        unlocked ? '' : 'text-slate-400 dark:text-slate-500'
      }`}
    >
      <svg
        viewBox="0 0 64 64"
        className="h-14 w-14"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={plateGradId} x1="10%" y1="5%" x2="90%" y2="95%">
            <stop offset="0%" stopColor={palette.gradStart} />
            <stop offset="52%" stopColor={palette.gradMid} />
            <stop offset="100%" stopColor={palette.gradEnd} />
          </linearGradient>
          <linearGradient id={sheenGradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.28" />
            <stop offset="55%" stopColor="#FFFFFF" stopOpacity="0.04" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0.12" />
          </linearGradient>
        </defs>

        {renderShape()}
      </svg>

      {!unlocked && (
        <span
          aria-hidden="true"
          className="absolute -right-0.5 -bottom-0.5 flex h-5 w-5 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-400 shadow-2xs dark:border-[#2A4246] dark:bg-[#132225] dark:text-slate-400"
        >
          <Lock className="h-2.5 w-2.5" />
        </span>
      )}
    </div>
  );
}

function AchievementBadgeCard({
  item,
  onNavigate,
}: {
  item: EvaluatedAchievement;
  onNavigate: () => void;
}) {
  const palette = ACCENT_PALETTES[item.accent];

  return (
    <article
      data-testid={`achievement-card-${item.id}`}
      data-unlocked={item.unlocked ? 'true' : 'false'}
      className={`group flex h-full flex-col justify-between rounded-xl border p-4 transition-all duration-200 ${
        item.unlocked
          ? `${palette.unlockedBorder} ${palette.cardHoverBorder} bg-gradient-to-b from-white via-white to-slate-50/75 shadow-[0_2px_10px_-4px_rgba(20,34,35,0.08)] hover:-translate-y-0.5 dark:from-[#16272A] dark:via-[#142326] dark:to-[#101D20]`
          : 'border-slate-200/80 bg-slate-50/55 hover:border-slate-300/90 hover:bg-white/80 dark:border-[#213538] dark:bg-[#101C1F]/70 dark:hover:border-[#2E494E] dark:hover:bg-[#142326]/90'
      }`}
    >
      <div>
        {/* Crest Medallion + Unboxed Status & Tier Readout */}
        <div className="flex items-start justify-between gap-3">
          <AchievementCrest
            crest={item.crest}
            accent={item.accent}
            unlocked={item.unlocked}
          />

          <div className="min-w-0 text-right">
            {item.unlocked ? (
              <span
                className={`inline-flex items-center justify-end gap-1 text-xs font-semibold ${palette.statusText}`}
              >
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                Unlocked
              </span>
            ) : (
              <span className="inline-flex items-center justify-end gap-1 text-xs font-medium text-slate-400 dark:text-slate-500">
                <Lock className="h-3 w-3 shrink-0" />
                Locked
              </span>
            )}
            <p
              className={`mt-0.5 font-mono text-[11px] font-semibold ${
                item.unlocked
                  ? TIER_TEXT_CLASSES[item.tier]
                  : 'text-slate-400 dark:text-slate-500'
              }`}
            >
              {item.tier} Tier
            </p>
          </div>
        </div>

        {/* Badge Title & Description */}
        <div className="mt-3.5">
          <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            {item.category}
          </p>
          <h4
            className={`mt-0.5 font-display text-sm font-bold leading-snug ${
              item.unlocked
                ? 'text-slate-900 dark:text-white'
                : 'text-slate-700 dark:text-slate-200'
            }`}
          >
            {item.title}
          </h4>
          <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
            {item.description}
          </p>
        </div>
      </div>

      {/* Live Milestone Progress + Direct Unlock Action */}
      <div className="mt-4 border-t border-slate-100 pt-3 dark:border-[#1E3135]">
        <div className="flex items-center justify-between gap-2 text-[11px]">
          <span className="truncate font-mono text-slate-600 dark:text-slate-300 tabular-nums">
            {item.currentValue}/{item.targetValue} {item.unitLabel}
          </span>
          <span
            className={`font-mono font-bold tabular-nums shrink-0 ${
              item.unlocked ? palette.statusText : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            {item.progressPct}%
          </span>
        </div>

        <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-[#1E3135]">
          <motion.div
            className={`h-full rounded-full ${
              item.unlocked
                ? palette.barClass
                : item.progressPct > 0
                ? 'bg-indigo-500/85 dark:bg-teal-400/80'
                : 'bg-slate-300 dark:bg-slate-600'
            }`}
            initial={{ width: '0%' }}
            animate={{ width: `${item.progressPct > 0 ? Math.max(4, item.progressPct) : 0}%` }}
            transition={{ duration: 0.55, ease: EASE_OUT_EXPO }}
          />
        </div>

        <p className="mt-2 text-[11px] leading-snug text-slate-500 dark:text-slate-400">
          {item.requirementLabel}
        </p>

        <button
          type="button"
          onClick={onNavigate}
          aria-label={`${item.unlocked ? 'Review' : item.actionLabel} — ${item.title}`}
          className={`mt-2.5 inline-flex items-center gap-1 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded ${
            item.unlocked
              ? 'text-slate-600 hover:text-indigo-700 dark:text-slate-300 dark:hover:text-teal-300'
              : 'text-indigo-700 hover:text-indigo-900 dark:text-teal-300 dark:hover:text-teal-200'
          }`}
        >
          <span>{item.unlocked ? `Revisit ${item.category}` : item.actionLabel}</span>
          <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
        </button>
      </div>
    </article>
  );
}

export function AchievementsSection() {
  const { progress, setActiveModule, setExportModalOpen } = useApp();
  const [filter, setFilter] = useState<AchievementFilter>('all');
  const uid = useId().replace(/:/g, '');

  const summary = useMemo(() => evaluateAchievements(progress), [progress]);
  const lockedCount = summary.totalCount - summary.unlockedCount;

  const filteredAchievements = useMemo(() => {
    if (filter === 'unlocked') return summary.achievements.filter((a) => a.unlocked);
    if (filter === 'locked') return summary.achievements.filter((a) => !a.unlocked);
    return summary.achievements;
  }, [filter, summary.achievements]);

  return (
    <section
      aria-labelledby="achievements-section-heading"
      data-testid="achievements-section"
      className="surface-card rounded-2xl p-6"
    >
      {/* Header Row */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-100 pb-4 dark:border-[#213538]">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-indigo-700 dark:text-teal-300">
            Operational Milestones ·{' '}
            <span className="font-mono tabular-nums">
              <AnimatedNumber value={summary.unlockedCount} />/{summary.totalCount}
            </span>{' '}
            Badges Unlocked
          </p>
          <h3
            id="achievements-section-heading"
            className="mt-0.5 font-display text-lg font-bold text-slate-900 dark:text-white"
          >
            Achievements
          </h3>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            <span className="font-mono font-semibold text-slate-700 dark:text-slate-200 tabular-nums">
              {summary.completionPct}%
            </span>{' '}
            collection earned
            {summary.nextClosest ? (
              <>
                <span aria-hidden="true"> · </span>
                <span>
                  Closest unlock:{' '}
                  <span className="font-medium text-slate-700 dark:text-slate-200">
                    {summary.nextClosest.title}
                  </span>{' '}
                  <span className="font-mono tabular-nums">
                    ({summary.nextClosest.progressPct}%)
                  </span>
                </span>
              </>
            ) : (
              <>
                <span aria-hidden="true"> · </span>
                <span className="font-medium text-emerald-700 dark:text-emerald-300">
                  All operational certifications unlocked
                </span>
              </>
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <AnimatedTabs
            layoutId={`achievements-filter-${uid}`}
            activeId={filter}
            onChange={setFilter}
            tabs={[
              { id: 'all', label: `All (${summary.totalCount})` },
              { id: 'unlocked', label: `Unlocked (${summary.unlockedCount})` },
              { id: 'locked', label: `Locked (${lockedCount})` },
            ]}
          />
          <button
            type="button"
            data-testid="btn-open-export-from-achievements"
            onClick={() => setExportModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-indigo-300 hover:text-indigo-700 whitespace-nowrap shrink-0 dark:border-[#2A4448] dark:bg-[#17282B] dark:text-slate-200 dark:hover:border-teal-400 dark:hover:text-teal-300"
          >
            <Share2 className="h-3.5 w-3.5 shrink-0" />
            <span>Share Badges</span>
          </button>
        </div>
      </div>

      {/* Slim Collection Progress Bar */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-[200px] flex-1 items-center gap-3">
          <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100 dark:bg-[#1A2D30]">
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-indigo-600 via-teal-500 to-emerald-500 dark:from-teal-500 dark:to-emerald-400"
              initial={{ width: '0%' }}
              animate={{
                width: `${summary.completionPct > 0 ? Math.max(4, summary.completionPct) : 0}%`,
              }}
              transition={{ duration: 0.65, ease: EASE_OUT_EXPO }}
            />
          </div>
          <span className="font-mono text-xs font-bold text-slate-700 dark:text-slate-200 tabular-nums whitespace-nowrap">
            {summary.unlockedCount}/{summary.totalCount} earned
          </span>
        </div>

        {summary.nextClosest && (
          <button
            type="button"
            onClick={() => setActiveModule(summary.nextClosest!.targetModule)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-700 hover:text-indigo-900 dark:text-teal-300 dark:hover:text-teal-200 whitespace-nowrap"
          >
            <span>Unlock “{summary.nextClosest.title}”</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {/* Badge Grid or Filter Empty State */}
      <TabPanelTransition panelKey={filter} className="mt-5">
        {filteredAchievements.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/60 px-6 py-10 text-center dark:border-[#243B3F] dark:bg-[#101C1F]/60">
            {filter === 'unlocked' ? (
              <>
                <AchievementCrest crest="crisis-shield" accent="amber" unlocked={false} />
                <h4 className="mt-3 font-display text-sm font-bold text-slate-900 dark:text-white">
                  No badges unlocked yet
                </h4>
                <p className="mt-1 max-w-md text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  Resolve your first branching disruption in the Crisis Simulator or complete all 5
                  stages in Day-1 Foundations to earn your first visual medallion.
                </p>
                <button
                  type="button"
                  onClick={() => setActiveModule('scenarios')}
                  className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-b from-indigo-500 to-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-2xs hover:from-indigo-600 hover:to-indigo-700"
                >
                  <span>Solve Your First Crisis</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </>
            ) : (
              <>
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300">
                  <Sparkles className="h-5 w-5" />
                </span>
                <h4 className="mt-3 font-display text-sm font-bold text-slate-900 dark:text-white">
                  All 8 operational badges unlocked
                </h4>
                <p className="mt-1 max-w-md text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  You have earned every supply chain certification medallion across Foundations,
                  Formula Labs, Crisis Operations, ERP, SAP S/4HANA, Interviews, and the 30-Day Plan.
                </p>
              </>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {filteredAchievements.map((item) => (
              <AchievementBadgeCard
                key={item.id}
                item={item}
                onNavigate={() => setActiveModule(item.targetModule)}
              />
            ))}
          </div>
        )}
      </TabPanelTransition>
    </section>
  );
}
